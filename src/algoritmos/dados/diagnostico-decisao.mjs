// Decision-first analytics advisor. Briefing metadata is not proof of data correctness.
// Pure and bounded: no database, raw-row profiling, model, network or new dependency.
import { chartForQuestion, renderTechnique } from './graficos.mjs';

const object = (v) => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const list = (v, cap = 64) => Array.isArray(v) ? v.slice(0, cap).map(object) : [];
const text = (v) => typeof v === 'string' ? v.trim().slice(0, 2000) : '';
const known = (v) => text(v) || 'não informado';
const finite = (v) => typeof v === 'number' && Number.isFinite(v);
const nonnegative = (v) => finite(v) && v >= 0;
const normal = (v) => text(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ratio = (m) => ['taxa', 'proporcao', 'razao'].includes(normal(m.tipo));
const date = (v) => typeof v === 'string' && Number.isFinite(Date.parse(v)) ? Date.parse(v) : null;
const uniq = (v) => [...new Set(v)];
const strings = (v) => Array.isArray(v) ? v.filter((s) => typeof s === 'string').slice(0, 64) : [];
const INTENTS = new Set(['monitorar', 'comparar', 'distribuicao', 'relacao', 'funil', 'coorte', 'geografia', 'previsao', 'cenario', 'decompor']);

function context(input) {
  const c = object(input), dados = object(c.dados), decisao = object(c.decisao);
  const perguntas = list(c.perguntas, 32);
  if (!perguntas.length && text(decisao.pergunta)) perguntas.push({ id: 'principal', pergunta: decisao.pergunta, acao: decisao.acao });
  return { c, dados, decisao, persona: object(c.persona), metricas: list(dados.metricas), dimensoes: list(dados.dimensoes), perguntas };
}

function intent(q) {
  if (INTENTS.has(q.intencao)) return { id: q.intencao, origem: 'briefing' };
  const p = normal(q.pergunta);
  const rules = [
    ['previsao', /prever|previsao|proximos|forecast/], ['cenario', /cenario|simular|e se /],
    ['coorte', /coorte|retencao/], ['distribuicao', /distribui|percentil|variabilidade|cauda/],
    ['relacao', /correlacao|relacao|associacao|impacto de/], ['funil', /funil|etapa|conversao/],
    ['geografia', /regiao|cidade|geograf|onde/], ['decompor', /decompo|contribui|variacao do total/],
    ['comparar', /comparar|ranking|qual canal|maior|menor/], ['monitorar', /tempo|evolu|meta|total|quanto|agora/],
  ];
  return { id: rules.find(([, re]) => re.test(p))?.[0] ?? 'explorar', origem: 'heuristica-a-confirmar' };
}

export function diagnoseDecisionData(input = {}) {
  const { c, dados: d, decisao, persona, metricas, dimensoes, perguntas: qs } = context(input);
  const lacunas = [], evidencias = [];
  const add = (id, campo, motivo, tatica, fonte = 'D01', gravidade = 2) => lacunas.push({ id, campo, motivo, tatica, fonte, gravidade, estado: 'a-verificar' });
  const need = (value, field, question, source = 'D01') => {
    if (!text(value)) add(`ausente:${field}`, field, question, 'Obter a definição no briefing, no contrato da métrica ou na consulta que alimenta a tela.', source, 3);
    else evidencias.push({ campo: field, valor: text(value), origem: 'briefing', validacao: 'nao-verificada' });
  };
  need(persona.papel, 'persona.papel', 'Quem toma a decisão e qual parte do negócio está sob sua atuação?');
  need(decisao.pergunta, 'decisao.pergunta', 'Qual pergunta precisa de resposta para decidir?');
  need(decisao.acao, 'decisao.acao', 'Que ação muda conforme a leitura do painel?');
  need(decisao.horizonte, 'decisao.horizonte', 'Qual horizonte da decisão: turno, semana, trimestre ou outro?');
  need(decisao.cadencia, 'decisao.cadencia', 'Com que frequência o gestor decide e precisa de dados atualizados?');
  need(d.origem, 'dados.origem', 'Qual consulta, API ou modelo semântico fornece os dados?', 'D02');
  need(d.granularidade, 'dados.granularidade', 'O que uma linha representa antes de agrupar e relacionar tabelas?', 'D02');
  need(d.atualizadoEm, 'dados.atualizadoEm', 'Qual o instante da última atualização válida, com fuso?');
  const period = object(d.periodo), start = date(period.inicio), end = date(period.fim);
  if (start === null || end === null || start > end) add('periodo-invalido', 'dados.periodo', 'Período ausente, inválido ou invertido.', 'Informar início, fim, fuso e se o período está completo; comparar janelas equivalentes.', 'D05', 3);
  const updated = date(d.atualizadoEm), now = date(d.agora);
  if (text(d.atualizadoEm) && updated === null) add('atualizacao-invalida', 'dados.atualizadoEm', 'Data de atualização não interpretável.', 'Usar instante ISO com fuso e conferir a origem.');
  if (updated !== null && now !== null) {
    const delay = now - updated;
    evidencias.push({ campo: 'defasagemMs', valor: delay, origem: 'calculada-do-briefing', validacao: 'nao-verificada-na-origem' });
    if (delay < 0) add('atualizacao-futura', 'dados.atualizadoEm', 'Atualização informada está no futuro em relação a dados.agora.', 'Conferir relógio e fuso antes de mostrar selo de atualização.');
    if (nonnegative(d.slaMinutos) && delay > d.slaMinutos * 60000) add('dado-defasado', 'dados.slaMinutos', 'Defasagem excede a tolerância informada.', 'Exibir dado defasado com último instante válido; manter a leitura anterior identificada durante a atualização.');
  }
  if (!metricas.length) add('metricas-ausentes', 'dados.metricas', 'Nenhuma definição de métrica foi fornecida.', 'Mapear somente as métricas que mudam a decisão; não inventar KPIs pela aparência da página.', 'D02', 3);
  const ids = new Set();
  for (const [i, m] of metricas.entries()) {
    const field = `dados.metricas[${i}]`, id = text(m.id);
    if (!id || ids.has(id)) add('metrica-id', `${field}.id`, 'Identificador de métrica ausente ou duplicado.', 'Dar identidade estável à métrica e às suas referências nos visuais.', 'D02', 3);
    ids.add(id);
    for (const k of ['tipo', 'definicao', 'unidade', 'agregacao']) need(m[k], `${field}.${k}`, `Como ${id || 'a métrica'} define ${k}?`, 'D02');
    if (ratio(m)) {
      const calc = object(m.calculo);
      if (!text(calc.numerador) || !text(calc.denominador)) add('taxa-sem-base', `${field}.calculo`, 'Taxa sem numerador e denominador definidos.', 'Expor base elegível, janela e unidade; recalcular a razão após filtrar, preservando o contrato da população.', 'D06', 3);
      if (/^(soma|sum|media|mean|avg|average)$/.test(normal(m.agregacao))) add('taxa-nao-aditiva', `${field}.agregacao`, 'Soma ou média simples de taxas pode distorcer o agregado.', 'Quando as populações forem compatíveis e não sobrepostas, dividir a soma dos numeradores pela soma dos denominadores; caso contrário, definir agregação própria.', 'D06', 3);
      const base = object(m.resumo);
      add('base-e-incerteza', field, 'Taxa precisa mostrar o tamanho da base e a precisão adequada ao uso.', 'Expor contagens elegíveis por segmento; se houver amostragem ou inferência, informar método, tamanho efetivo e intervalo, sem assumir independência entre eventos repetidos.', 'D08');
      if (base.denominador !== undefined && (!nonnegative(base.denominador) || base.denominador === 0)) add('denominador-invalido', `${field}.resumo.denominador`, 'Denominador informado é zero, negativo ou não numérico.', 'Mostrar não calculável com motivo, sem converter em zero por cento.', 'D06', 3);
      if (base.numerador !== undefined && (!nonnegative(base.numerador) || (normal(m.tipo) === 'proporcao' && finite(base.denominador) && base.numerador > base.denominador))) add('numerador-invalido', `${field}.resumo`, 'Contagens informadas não respeitam o contrato desta métrica.', 'Conferir elegibilidade, duplicação e joins na origem; razão geral não precisa estar limitada a 100%.', 'D06', 3);
    }
    if (m.aditiva === false && /^(soma|sum)$/.test(normal(m.agregacao))) add('medida-nao-aditiva', `${field}.agregacao`, 'Medida declarada não aditiva está sendo somada.', 'Recalcular usuários distintos, saldo ou quantil no nível pedido; não somar subtotais incompatíveis.', 'D02', 3);
    if (m.meta !== undefined && (!finite(m.meta) || !['maior', 'menor', 'faixa'].includes(m.direcao))) add('meta-sem-semantica', `${field}.meta`, 'Meta precisa de valor finito e direção explícita.', 'Definir maior, menor ou faixa desejada e ligar o desvio a uma ação; não assumir que crescer é sempre bom.');
    const cmp = object(m.comparacao);
    if (cmp.periodoCompleto === false || cmp.mesmaPopulacao === false || cmp.comparavel === false) add('comparacao-incompativel', `${field}.comparacao`, 'Comparação declarada usa períodos ou populações incompatíveis.', 'Alinhar duração, elegibilidade, moeda e coorte; mostrar a diferença de base até a comparação ser refeita.', 'D05', 3);
    if (cmp.base === 0) add('delta-base-zero', `${field}.comparacao.base`, 'Variação relativa com base zero é indefinida.', 'Mostrar mudança absoluta e informar base zero; não fabricar crescimento percentual infinito.', 'D06');
    if (normal(m.agregacao) === 'media' && !m.distribuicao) add('media-sem-distribuicao', field, 'Média sem descrição da distribuição pode ocultar caudas e grupos.', 'Inspecionar tamanho, mediana, quantis e extremos antes de usar a média como retrato do grupo.', 'D07');
  }
  const dimIds = new Set(dimensoes.map((x) => text(x.id)));
  if (dimIds.has('') || dimIds.size !== dimensoes.length) add('dimensao-id', 'dados.dimensoes', 'Dimensão sem identificador único.', 'Definir identificadores estáveis e cardinalidade para filtros e detalhamento.', 'D02', 3);
  const quality = object(d.qualidade);
  if (!Object.keys(quality).length) add('qualidade-nao-medida', 'dados.qualidade', 'Qualidade dos dados não foi informada.', 'Medir ausentes, duplicados, inválidos, cobertura de joins e atraso na origem; ausência de informação não vale zero defeitos.', 'D07', 3);
  for (const k of ['ausentes', 'duplicados', 'invalidos']) if (quality[k] !== undefined && (!nonnegative(quality[k]) || quality[k] > 0)) add(`qualidade:${k}`, `dados.qualidade.${k}`, `Quantidade de ${k} requer investigação.`, 'Identificar a regra, a população afetada e o impacto nas métricas; sinalizar sem apagar registros automaticamente.', 'D07');
  const analysis = object(c.analise);
  for (const [i, q] of qs.entries()) {
    const field = `perguntas[${i}]`, kind = intent(q).id;
    if (!text(q.pergunta)) add('pergunta-vazia', field, 'Pergunta analítica sem texto.', 'Descrever a decisão antes de selecionar uma forma visual.', 'D01', 3);
    if (!text(q.metrica) || !ids.has(q.metrica)) add('metrica-nao-vinculada', `${field}.metrica`, 'Pergunta sem vínculo a uma métrica existente.', 'Vincular o identificador do contrato semântico; manter visual como proposta condicional.', 'D02', 3);
    if (strings(q.dimensoes).some((id) => !dimIds.has(id))) add('dimensao-desconhecida', `${field}.dimensoes`, 'Dimensão pedida não existe no briefing.', 'Confirmar disponibilidade no modelo; não inferir a coluna a partir do gráfico.', 'D02', 3);
    if (!text(q.acao) && !text(decisao.acao)) add('acao-ausente', `${field}.acao`, 'A leitura proposta não tem ação associada.', 'Explicitar que escolha muda ao observar cada cenário.');
    if (kind === 'relacao') {
      if (!text(q.metricaSecundaria) || !ids.has(q.metricaSecundaria) || q.metricaSecundaria === q.metrica) add('relacao-sem-par', `${field}.metricaSecundaria`, 'Dispersão requer duas medidas distintas e pareadas na mesma unidade de observação.', 'Vincular segunda métrica, chaves de pareamento e população; não inventar eixo a partir do texto.', 'D07', 3);
      add('causalidade-a-verificar', field, 'Associação visual não demonstra efeito causal.', 'Separar associação de hipótese causal; segmentar por confundidores e exigir desenho de identificação para recomendar intervenção causal.', 'D06');
    }
    if (['comparar', 'relacao'].includes(kind) && strings(q.dimensoes).length) add('agregacao-segmentos', field, 'A leitura agregada precisa ser confrontada com grupos e pesos.', 'Comparar sinal, tamanho e composição dos segmentos; investigar reversão de Simpson sem declarar que ela ocorreu.', 'D06');
    if (kind === 'monitorar') add('serie-contexto', field, 'Limite operacional, meta e anomalia estatística têm significados distintos.', 'Conferir sazonalidade, calendário, autocorrelação e mudança de coleta antes de rotular um pico como anomalia.', 'D13');
    if (kind === 'funil' || kind === 'coorte') add('populacao-janela', field, 'Etapas e retenção exigem população e janela compatíveis.', 'Definir evento de entrada, elegibilidade, ordem, janela e deduplicação; separar coorte incompleta de queda de conversão.', 'D06');
    if (kind === 'previsao') {
      const model = object(analysis.modelo);
      if (!strings(q.dimensoes).some((id) => dimensoes.some((d) => d.id === id && ['tempo', 'temporal', 'data'].includes(normal(d.tipo))))) add('previsao-sem-tempo', `${field}.dimensoes`, 'Previsão temporal sem dimensão de tempo identificada.', 'Informar timestamp, frequência, fuso, histórico e tratamento de períodos ausentes antes de desenhar a série.', 'D05', 3);
      if (model.validado !== true || !text(model.backtest) || !text(model.intervalo)) add('previsao-sem-prova', field, 'Previsão sem validação temporal, referência e intervalo documentados.', 'Comparar com baseline simples em janelas futuras ao treino, conferir cobertura do intervalo e erro por horizonte; mostrar apenas histórico até obter prova.', 'D05', 3);
    }
    if (kind === 'cenario' && !text(analysis.premissas)) add('cenario-sem-premissas', field, 'Simulação não tem premissas explícitas.', 'Definir variáveis controláveis, limites e relações assumidas; separar cenário de previsão observada.', 'D03', 3);
  }
  if (analysis.tipo === 'experimento') {
    for (const k of ['unidadeRandomizacao', 'checagemAmostra', 'efeitoMinimo', 'incerteza', 'multiplicidade']) if (!text(analysis[k])) add(`experimento:${k}`, `analise.${k}`, `Experimento sem ${k} documentado.`, 'Exibir estimativa do efeito, intervalo e impacto prático; verificar desenho, perdas, testes múltiplos e observação sequencial antes da decisão.', k === 'checagemAmostra' ? 'D09' : 'D08', 3);
  }
  const limites = ['O briefing informa contexto; nenhuma consulta, distribuição, relação causal ou qualidade do banco foi validada por este algoritmo.', 'Gráfico e screenshot não revelam granularidade, denominador, precisão ou origem; buscar essas provas no contrato e na consulta.'];
  if ((Array.isArray(d.metricas) && d.metricas.length > 64) || (Array.isArray(d.dimensoes) && d.dimensoes.length > 64) || (Array.isArray(c.perguntas) && c.perguntas.length > 32)) limites.push('Contexto parcial: teto local de 64 métricas, 64 dimensões e 32 perguntas; dividir por decisão antes de ampliar.');
  const prioridades = [...lacunas].sort((a, b) => b.gravidade - a.gravidade);
  return { versao: 1, estado: lacunas.some((l) => l.gravidade === 3) ? 'contexto-incompleto' : 'a-verificar', evidencias, lacunas,
    perguntas: uniq(prioridades.map((l) => l.motivo)), prioridades, limites };
}

const FORMS = {
  monitorar: ['kpi-com-sparkline', 'Valor, referência e desvio ligados ao mesmo período; tendência ao lado do sinal.'],
  comparar: ['barra-horizontal-ordenada', 'Comparar entidades numa escala comum; detalhar composição e tamanho das bases.'],
  distribuicao: ['histograma-com-quantis', 'Exibir forma, caudas e tamanho do grupo, com detalhes dos extremos.'],
  relacao: ['dispersao-por-segmento', 'Mostrar associação e heterogeneidade; não desenhar causalidade a partir da correlação.'],
  funil: ['barras-de-etapas-com-base', 'Mostrar contagem elegível, conversão e perdas por etapa com janela comum.'],
  coorte: ['matriz-de-coortes', 'Alinhar tempo desde a entrada e distinguir períodos ainda não observáveis.'],
  geografia: ['mapa-de-simbolos-proporcionais', 'Localizar volume quando o espaço altera a decisão; manter ranking comparável ao lado.'],
  previsao: ['serie-com-intervalo-preditivo', 'Separar histórico, previsão e intervalo, com erro do backtest por horizonte.'],
  cenario: ['sensibilidade-com-premissas', 'Explorar mudanças de premissas e limites, conservando um cenário base recuperável.'],
  decompor: ['cascata-de-contribuicoes', 'Explicar contribuição ao desvio somente quando a decomposição reconcilia com o total.'],
};

export function planDecisionDashboard(input = {}) {
  const { c, dados: d, decisao, persona, metricas, dimensoes, perguntas } = context(input);
  const diagnostico = diagnoseDecisionData(input);
  const prefs = object(c.preferencias), volume = object(d.volume);
  const nivel = ['executivo', 'tatico', 'operacional'].includes(persona.nivel) ? persona.nivel : 'nao-informado';
  const visuais = perguntas.map((q, i) => {
    if (!text(q.pergunta)) return null;
    const kind = intent(q), metric = metricas.find((m) => m.id === q.metrica), bindings = strings(q.dimensoes);
    const metricFields = [metric, metricas.find((m) => m.id === q.metricaSecundaria)].filter(Boolean).map((m) => `dados.metricas[${metricas.indexOf(m)}]`);
    const requires = diagnostico.lacunas.filter((l) => l.campo.startsWith(`perguntas[${i}]`) || (l.campo.startsWith('dados.') && (!l.campo.startsWith('dados.metricas[') || metricFields.some((f) => l.campo.startsWith(f)))) || l.campo.startsWith('analise.') || l.campo.startsWith('decisao.') || l.campo.startsWith('persona.'));
    let [forma, razao] = FORMS[kind.id] ?? [chartForQuestion(q.pergunta).forma, 'Escolha provisória pela pergunta; confirmar as variáveis e o objetivo no contexto.'];
    if (kind.id === 'geografia' && ratio(metric ?? {})) { forma = 'mapa-coropletico-com-base'; razao = 'Comparar intensidade normalizada; expor denominador e incerteza de regiões com base pequena.'; }
    if (kind.id === 'previsao' && requires.some((l) => l.id.startsWith('previsao-sem-'))) { forma = 'serie-historica'; razao = 'Exibir histórico enquanto falta evidência para uma camada preditiva; confirmar a dimensão temporal antes de desenhar.'; }
    if (kind.id === 'decompor' && metric?.aditiva !== true) { forma = 'comparacao-de-componentes'; razao = 'Sem aditividade comprovada, comparar componentes sem sugerir que somam o total.'; }
    const cards = bindings.map((id) => dimensoes.find((d) => d.id === id)).filter(Boolean);
    const high = cards.some((d) => nonnegative(d.cardinalidade) && d.cardinalidade > 50);
    return { id: text(q.id) || `pergunta-${i + 1}`, estado: 'proposta', condicional: requires.some((l) => l.gravidade === 3) || !metric,
      pergunta: text(q.pergunta), acao: known(q.acao || decisao.acao), intencao: kind, forma, razao, prioridade: [1, 2, 3].includes(q.prioridade) ? q.prioridade : 2,
      vinculos: { metrica: text(q.metrica) || null, metricaSecundaria: text(q.metricaSecundaria) || null, dimensoes: bindings, unidade: known(metric?.unidade), agregacao: known(metric?.agregacao), granularidade: known(d.granularidade) },
      personalizacao: { papel: known(persona.papel), nivel, experiencia: known(persona.experiencia), horizonte: known(decisao.horizonte), densidade: known(prefs.densidade), foco: nivel === 'executivo' ? 'desvio, magnitude, opções e impacto' : nivel === 'operacional' ? 'fila de exceções, detalhe e próximo passo' : nivel === 'tatico' ? 'segmentos, causas candidatas e alocação' : 'confirmar a profundidade necessária com o gestor' },
      narrativa: ['sinal: o que mudou e em relação a qual base', 'explicação: onde se concentra e quais hipóteses podem explicar', `ação: ${known(q.acao || decisao.acao)}`],
      interacoes: uniq(['filtros visíveis com limpar e desfazer', 'detalhar sem perder período e seleção', 'comparar com referência equivalente', ...(bindings.length ? ['seleção coordenada entre vistas pela mesma dimensão'] : []), ...(high ? ['busca e paginação; mostrar Outros sem perder o total nem esconder entidades selecionadas'] : []), ...(kind.id === 'cenario' ? ['restaurar cenário base e mostrar premissas alteradas'] : [])]),
      estados: ['carregando', 'vazio', 'sem resultado no filtro', 'erro recuperável', 'dado defasado', 'parcial', ...(ratio(metric ?? {}) ? ['denominador zero: não calculável'] : [])],
      prova: 'Conferir o valor e o denominador na consulta após filtrar; reproduzir seleção, detalhamento, voltar e limpar; verificar se o gestor identifica a ação sem perder o contexto.',
      pendencias: requires.map((l) => ({ campo: l.campo, motivo: l.motivo })), fontes: uniq(['D01', 'D02', 'D04', ...requires.map((l) => l.fonte)]),
    };
  }).filter(Boolean).sort((a, b) => a.prioridade - b.prioridade);
  const points = nonnegative(volume.pontos) ? volume.pontos : null;
  const measuredBytes = nonnegative(volume.bytes) ? volume.bytes : null;
  return { versao: 1, estado: 'proposta', diagnostico,
    estrategia: { decisao: known(decisao.pergunta), acao: known(decisao.acao), cadencia: known(decisao.cadencia), nivel,
      sequencia: ['sinal e comparação', 'segmento e explicação verificável', 'opções e próxima ação'],
      criterio: 'Cada visual precisa mudar uma leitura ou decisão; preservar densidade útil e consolidar vistas que respondem à mesma pergunta. Personalização muda prioridade e detalhe, sem alterar silenciosamente definições ou escalas.' },
    visuais,
    interacoes: ['Estado de filtros e período é compartilhado e visível.', 'Requisição antiga não sobrescreve seleção recente; atualizar sem perder contexto.', 'Detalhe e exportação usam a mesma população, unidade e filtros da vista.', 'Adaptação automática explica o motivo, mantém composição estável durante a tarefa e permite restaurar a visão anterior.'],
    aceite: ['Reconciliar métricas com a consulta de origem, inclusive após cruzar filtros.', 'Exercitar todos os estados e comparar rotas, larguras, dados e seleções equivalentes.', 'Testar a tarefa do gestor: localizar o sinal, explicar a base e escolher a próxima ação.', 'Informar incerteza, atualização e limites antes de apresentar recomendações como conclusões.'],
    waves: [
      { wave: 1, objetivo: 'Estabelecer objetivo, público, linguagem e semântica das métricas.', provas: ['Persona, horizonte, ação e contratos das métricas documentados; cor identifica entidade ou significado de forma consistente.'] },
      { wave: 2, objetivo: 'Organizar o caminho do resumo ao detalhe e à ação.', provas: ['Filtros, retorno e navegação preservam contexto; hierarquia acompanha a decisão.'] },
      { wave: 3, objetivo: 'Implementar as vistas adequadas ao contrato dos dados.', provas: ['Cada visual liga pergunta, métrica, base, comparação, interação e ação; propostas condicionais só recebem dados após confirmar o contrato.'] },
      { wave: 4, objetivo: 'Usar movimento para explicar atualização e relação entre vistas.', provas: ['Transição preserva objeto e seleção; atualização ao vivo não muda a leitura durante uma decisão sem indicação.'] },
      { wave: 5, objetivo: 'Validar reconciliação, estados, custo e decisão de ponta a ponta.', provas: ['Medir consulta, payload, renderização, memória, interação e recuperação no volume representativo.'] },
    ],
    custo: { pontos: points, bytesInformados: measuredBytes, renderer: points === null ? null : renderTechnique(points), estado: 'a-medir',
      alternativa: 'Agregar e filtrar na origem; carregar detalhes sob demanda; virtualizar tabelas extensas e conservar extremos ao reduzir séries.',
      medidas: ['latência da consulta', 'bytes transferidos', 'memória com volume representativo', 'tempo de interação e desenho', 'custo de atualização'],
      limite: 'Faixas do renderer são ponto de partida do repositório, não benchmark do destino. Sem volume não se estima RAM nem se escolhe GPU.' },
  };
}
