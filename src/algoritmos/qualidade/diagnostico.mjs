// Evidence and next probes, separate from the project's visual preference score.
// Pure functions: no browser, network, model, writes or new dependencies.
import { oneLine } from '../codigo/fronteira.mjs';
const finite = (v) => typeof v === 'number' && Number.isFinite(v);
const route = (url) => { try { const u = new URL(url); return u.pathname + u.search; } catch { return url; } };
// Route identity between two diagnoses: with or without the trailing slash is the same page.
const samePage = (r) => String(r).replace(/(?<=.)\/+(?=$|\?)/, '');
const usable = (t) => t.metricas && Object.keys(t.metricas).some((k) => k !== 'largura') && t.navegacao?.ok !== false && (!('inspecao' in t) || Boolean(t.inspecao));

// A file the page points to and does not have is a defect of the page: the screen was measured as the
// person sees it. Anything else that failed (stylesheet, script, 5xx, timeout, abort, doubt) spoils it.
const TIPOS_AUXILIARES = new Set(['image', 'font', 'media', 'manifest', 'texttrack']);
const EXTENSAO_AUXILIAR = /\.(png|jpe?g|gif|webp|avif|svg|ico|bmp|woff2?|ttf|otf|eot|mp4|webm|ogv|ogg|mp3|m4a|wav|vtt|webmanifest)$/i;
const caminhoDe = (url) => { try { return new URL(url).pathname; } catch { return String(url ?? ''); } };
// Older captures hold only the text: "404 https://site/a.png", or the address alone when the request failed.
const comoFalha = (f) => {
  if (typeof f !== 'string') return f ?? {};
  const m = f.match(/^(\d{3})\s+(.*)$/);
  return m ? { status: Number(m[1]), url: m[2] } : { status: null, url: f };
};
export function classifyResourceFailure(falha) {
  const { status, url, tipo } = comoFalha(falha);
  if ((status !== 404 && status !== 410) || ['stylesheet', 'script', 'document'].includes(tipo)) return 'compromete-medida';
  return TIPOS_AUXILIARES.has(tipo) || EXTENSAO_AUXILIAR.test(caminhoDe(url)) ? 'recurso-ausente' : 'compromete-medida';
}
const falhasDaTela = (t) => (t.falhasDeRecurso ?? t.recursosFalhos ?? []).map(comoFalha);
const ausentesDaTela = (t) => falhasDaTela(t).filter((f) => classifyResourceFailure(f) === 'recurso-ausente');

// The local server changes port between measures, so a file of the site is named by its path.
function nomeDoRecurso(url, pagina) {
  try {
    const u = new URL(url);
    const local = ['127.0.0.1', 'localhost'].includes(u.hostname) || u.origin === new URL(pagina).origin;
    return oneLine(local ? u.pathname : u.origin + u.pathname, { max: 200 });
  } catch { return oneLine(url, { max: 200 }); }
}

// Missing files before and after; null when a side kept no raw capture to read them from.
export function compareResources(antes, depois) {
  if (!antes?.brutas?.paginas || !depois?.brutas?.paginas) return null;
  const quebrados = (d) => [...new Set(d.brutas.paginas.flatMap((p) => (p.telas ?? []).flatMap((t) => ausentesDaTela(t).map((f) => nomeDoRecurso(f.url, p.url)))))].sort();
  const quebradosAntes = quebrados(antes), quebradosDepois = quebrados(depois);
  return { quebradosAntes, quebradosDepois, novos: quebradosDepois.filter((r) => !quebradosAntes.includes(r)) };
}

// How many failures of a sample spoil its measure. A saved diagnosis without the count is read from its
// raw capture; with neither, every failure counts.
function comprometem(amostra, diag) {
  if (finite(amostra.comprometem)) return amostra.comprometem;
  if (!amostra.falhas) return 0;
  const tela = (diag.brutas?.paginas ?? []).filter((p) => p.url === amostra.pagina).flatMap((p) => p.telas ?? []).find((t) => t.largura === amostra.largura);
  return tela ? falhasDaTela(tela).length - ausentesDaTela(tela).length : amostra.falhas;
}

// Older captures may hold the same page twice (`/produto` and `/produto/`): one per canonical route, the
// first that was actually read. A failed navigation keeps the requested address.
function uniquePages(paginas = []) {
  const porRota = new Map();
  const lida = (p) => Boolean(p.inspecao && (p.telas ?? []).some(usable));
  for (const p of paginas) {
    const nav = p.telas?.[0]?.navegacao;
    const chave = samePage(route((nav?.ok !== false && nav?.urlFinal) || p.url));
    if (!porRota.has(chave) || (!lida(porRota.get(chave)) && lida(p))) porRota.set(chave, p);
  }
  return [...porRota.values()];
}

export function diagnosticCoverage(captura = {}) {
  const paginas = uniquePages(captura.paginas);
  const amostras = paginas.flatMap((p) => (p.telas ?? []).map((t) => ({
    pagina: p.url, rota: route(t.navegacao?.urlFinal ?? p.url), largura: t.largura,
    valida: Boolean(p.inspecao && usable(t)),
    estados: (p.estados ?? []).filter((s) => s.largura === t.largura).flatMap((s) => s.estados ?? []).map((s) => s.estado).sort(),
    falhas: falhasDaTela(t).length,
    comprometem: falhasDaTela(t).length - ausentesDaTela(t).length,
    rolagemCompleta: t.rolagem?.completa ?? null,
    avisos: t.erros ?? [],
  })));
  const validas = amostras.filter((a) => a.valida);
  const pendencias = [];
  if (!validas.length) pendencias.push('Nenhuma tela válida: confirmar URL, resposta HTTP e acesso antes de propor alterações.');
  if (validas.length < amostras.length) pendencias.push('Parte das telas falhou; a nota descreve somente a amostra válida.');
  if (amostras.some((a) => a.comprometem)) pendencias.push('Recursos falharam ao carregar; repetir a captura antes de atribuir o problema ao design.');
  if (amostras.some((a) => a.falhas > a.comprometem)) pendencias.push('A página aponta para arquivo que não existe; o defeito é da página e a medida vale.');
  if (amostras.some((a) => a.avisos.length)) pendencias.push('Há erro de coleta registrado; conferir a etapa antes de usar a medição.');
  if (amostras.some((a) => a.rolagemCompleta === false)) pendencias.push('A rolagem atingiu o teto; o fim da página ainda precisa de inspeção.');
  if (validas.length && !validas.some((a) => a.largura < 600)) pendencias.push('Celular não medido.');
  if (validas.length && !validas.some((a) => a.largura >= 1000)) pendencias.push('Desktop não medido.');
  if (validas.length && !validas.some((a) => a.estados.length)) pendencias.push('Estados interativos não medidos.');
  const pulados = paginas.flatMap((p) => (p.estados ?? []).flatMap((s) => (s.pulados ?? []).map((estado) => ({ pagina: p.url, largura: s.largura, estado }))));
  const errosEstados = paginas.flatMap((p) => (p.estados ?? []).flatMap((s) => s.erros ?? []));
  if (pulados.length || errosEstados.length) pendencias.push('Há estados não verificados por limite ou erro; ausência de captura não prova ausência do recurso.');
  const cssParcial = paginas.some((p) => p.inspecao?.cssLeitura?.inacessiveis > 0);
  if (cssParcial) pendencias.push('CSS externo inacessível por CSSOM; confirmar no código antes de concluir que uma técnica está ausente.');
  if (paginas.some((p) => (p.telas ?? []).some((t) => t.inspecao?.desempenho?.recursosSemTamanho > 0))) pendencias.push('Bytes de parte dos recursos não foram expostos; os totais são limites inferiores observáveis.');
  if (captura.cobertura?.pendentes?.length) pendencias.push(`${captura.cobertura.pendentes.length} rota(s) descoberta(s) ficaram fora do teto de captura.`);
  return {
    versao: 2, modo: 'laboratorio', ambiente: captura.ambiente ?? null,
    paginasSolicitadas: paginas.length, paginasMedidas: new Set(validas.map((a) => a.pagina)).size,
    telasSolicitadas: amostras.length, telasMedidas: validas.length,
    estado: !validas.length ? 'sem-evidencia' : pendencias.length ? 'parcial' : 'amostra-medida',
    rotas: [...new Set(amostras.map((a) => samePage(a.rota)))],
    amostras, pulados, errosEstados, cssParcial, pendencias,
    limites: ['A nota expressa a direção visual deste projeto; não mede conversão real.', 'LCP e CLS são observações de laboratório; INP de campo não foi medido.', 'A captura Chromium não demonstra comportamento em Firefox, Safari ou GPU do visitante.'],
  };
}

// Each probe has an observable acceptance criterion and a source ID in the research ledger.
export const DIAGNOSTIC_PROBES = [
  { id: 'direcao', wave: 1, dominio: 'direcao', titulo: 'Adequação e assinatura', quando: 'sempre', fonte: 'P01', prova: 'Comparar topo, meio e fim com briefing e referências de mesma finalidade.', criterio: 'Explicar a decisão que melhora a tarefa e a que diferencia a marca; variedade sozinha não prova qualidade.' },
  { id: 'tokens', wave: 1, dominio: 'fundamentos', titulo: 'Tokens e cascata', quando: 'sempre', fonte: 'C01', prova: 'Cruzar token de origem, regra vencedora e estilo computado em duas rotas.', criterio: 'Cada divergência aponta arquivo e seletor; preservar a biblioteca e estender o tema existente.' },
  { id: 'tipografia', wave: 1, dominio: 'fundamentos', titulo: 'Tipografia e conteúdo real', quando: 'sempre', fonte: 'V01', prova: 'Verificar fonte carregada, título longo e quebra em 390, 768 e 1440 px.', criterio: 'Título, números e texto em português cabem; fallback não provoca salto após carregar a fonte.' },
  { id: 'compartilhamento', wave: 1, dominio: 'fundamentos', titulo: 'Thumb e favicon', quando: 'sempre', fonte: 'R24', prova: 'Abrir as URLs reais da imagem social e dos ícones da rota.', criterio: 'Resposta válida, dimensões corretas e identidade da página; tag presente não prova imagem válida.' },
  { id: 'responsivo', wave: 2, dominio: 'layout', titulo: 'Contêineres e composição', quando: 'sempre', fonte: 'C01', prova: 'Inspecionar componente em coluna estreita, tablet e desktop; localizar a regra vencedora.', criterio: 'Sem corte ou sobreposição; a mudança de container query tem um responsável entre CSS e JavaScript.' },
  { id: 'jornada', wave: 2, dominio: 'layout', titulo: 'Jornada e retorno', quando: 'sempre', fonte: 'P02', prova: 'Definir tarefa principal, estado inicial, ação e resultado; percorrer navegação e voltar.', criterio: 'Destino e seleção permanecem coerentes em link direto, voltar e avançar; não enviar formulário real no diagnóstico.' },
  { id: 'estados', wave: 2, dominio: 'layout', titulo: 'Menu, diálogo e feedback', quando: 'sempre', fonte: 'P02', prova: 'Verificar abrir, fechar e reabrir menu ou diálogo; registrar antes e depois.', criterio: 'Mudança observável e restauração do estado inicial; falha e estado não tentado aparecem separados.' },
  { id: 'formularios', wave: 2, dominio: 'layout', titulo: 'Formulários e conversão', quando: 'formularios', fonte: 'P02', prova: 'Em fixture ou prévia, simular vazio, inválido, carregando, sucesso e erro recuperável.', criterio: 'Dados digitados e próximo passo permanecem claros; melhoria de conversão exige experimento, não contagem de CTAs.' },
  { id: 'graficos', wave: 3, dominio: 'dados', titulo: 'Gráficos pela pergunta', quando: 'dados', fonte: 'B01', prova: 'Conferir unidade, período, escala, legenda, resize e custo do renderer com dados reais.', criterio: 'A comparação correta é legível e a interação funciona; Canvas ou SVG é escolhido por medição do caso.' },
  { id: 'tabelas', wave: 3, dominio: 'dados', titulo: 'Tabelas e estados dos dados', quando: 'dados', fonte: 'P02', prova: 'Exercitar vazio, erro, filtro sem resultado, ordenação, paginação e volume alto em fixture.', criterio: 'Número, unidade e ordenação correspondem ao conjunto filtrado; a tabela conserva contexto após atualizar.' },
  { id: 'diagramas', wave: 3, dominio: 'diagramas', titulo: 'Diagramas e grafos', quando: 'dados', fonte: 'V06', prova: 'Medir zoom, arraste, seleção e atualização com a versão instalada e volume representativo.', criterio: 'Rótulos e relações continuam identificáveis; atualizar a seleção não redesenha toda a árvore sem necessidade.' },
  { id: 'midia', wave: 3, dominio: 'midia', titulo: 'Imagens, vídeo e conteúdo visual', quando: 'midia', fonte: 'V03', prova: 'Conferir dimensões intrínsecas/exibidas, poster, srcset, formatos e estado de mídia sem rede.', criterio: 'Mídia ocupa o espaço reservado e tem alternativa carregável; arquivo grande fica fora do git.' },
  { id: 'movimento', wave: 4, dominio: 'fundamentos', titulo: 'Movimento durante a tarefa', quando: 'sempre', fonte: 'V02', prova: 'Registrar início, meio e fim da transição, interrupção e reversão durante a interação.', criterio: 'Animação tem função visual e não disputa o mesmo comportamento com outro motor; retorno mantém a tela íntegra.' },
  { id: 'imersao', wave: 4, dominio: 'imersivo', titulo: 'GPU, profundidade e reserva', quando: 'imersivo', fonte: 'V04', prova: 'Medir cena ativa, memória, DPR e perda de contexto; testar reserva sem o recurso GPU.', criterio: 'Feature requerida existe no adapter; cena tem orçamento por quadro e libera recursos ao sair da rota.' },
  { id: 'plataforma', wave: 5, dominio: 'codigo', titulo: 'Compatibilidade efetiva', quando: 'sempre', fonte: 'V01', prova: 'Cruzar versão instalada, canal stable/beta e suporte ao valor exato com fallback testado.', criterio: 'Novidade resolve um problema observado; ausência de API nova é oportunidade, não defeito funcional.' },
  { id: 'arquitetura', wave: 5, dominio: 'codigo', titulo: 'Estado, hidratação e biblioteca', quando: 'sempre', fonte: 'P03', prova: 'Cruzar mapa de rotas e componentes com console, dados e comportamento renderizado.', criterio: 'Mudança preserva contratos do projeto e limites cliente/servidor; screenshot fiel não prova implementação correta.' },
  { id: 'agentes', wave: 5, dominio: 'codigo', titulo: 'Site para agentes de IA', quando: 'sempre', fonte: 'A06', prova: 'Ler robots.txt e pedir a rota com Accept: text/markdown; conferir JSON-LD, regiões, ações e campos nomeados e, quando houver, as ferramentas WebMCP registradas.', criterio: 'Robôs de busca das IAs liberados, conteúdo legível sem script e tarefa principal operável por nome; falha de leitura fica como sem leitura, nunca como ausência.' },
  { id: 'desempenho', wave: 5, dominio: 'qualidade', titulo: 'Custo e desempenho medidos', quando: 'sempre', fonte: 'B02', prova: 'Repetir rota e dispositivo sob condições iguais; investigar LCP, CLS, interação, bytes e memória.', criterio: 'Comparação distingue laboratório/campo e cache/rede; não chama ausência de timing de zero milissegundos.' },
  { id: 'regressao', wave: 5, dominio: 'qualidade', titulo: 'Regressão reproduzível', quando: 'sempre', fonte: 'P02', prova: 'Repetir URLs, larguras, estados, dados, tema e ambiente do diagnóstico inicial.', criterio: 'Amostra diferente fica inconclusiva; repetir antes de declarar avanço ou regressão.' },
];

export function diagnosticProbePlan(captura = {}, { mapa = null } = {}) {
  const ins = (captura.paginas ?? []).map((p) => p.inspecao).filter(Boolean);
  const flags = {
    sempre: true,
    formularios: ins.some((i) => i.estrutura?.formularios > 0),
    dados: ins.some((i) => i.estrutura?.tabelas > 0 || i.dados?.canvas > 0 || i.dados?.svgsGrafico > 0),
    midia: ins.some((i) => i.estrutura?.imagens > 0 || i.estrutura?.videos > 0),
    imersivo: ins.some((i) => i.dados?.canvas > 0 || i.stack?.includes('three')),
  };
  return DIAGNOSTIC_PROBES.map((p) => ({ ...p,
    estado: flags[p.quando] ? 'a-verificar' : 'condicional',
    motivo: flags[p.quando] ? 'Aplicável aos sinais coletados; requer a prova descrita.' : 'Ativar se o briefing ou o código confirmar esta superfície; não inferir ausência por captura parcial.',
    ...(p.id === 'tokens' && mapa ? { arquivo: mapa.designSystem?.tokens ?? mapa.tokens?.principal ?? null } : {}),
  }));
}

export function diagnosticFindings(captura = {}) {
  const findings = [];
  const add = (p, largura, area, wave, dominio, id, gap, recomendacao, evidencia, fontePesquisa) => findings.push({
    id, area, wave, dominio, gap, recomendacao, severidade: 2, esforco: 2, esforcoEstimado: true,
    fonte: 'tela', tipo: 'observacao', confianca: 'observada', funcoes: [], pagina: p.url,
    evidencias: [{ pagina: p.url, largura, ...evidencia }], fontePesquisa,
    criterio: 'Repetir a mesma ação e confirmar que o resultado esperado aparece na mesma rota e largura.',
  });
  for (const p of uniquePages(captura.paginas)) {
    for (const rodada of p.estados ?? []) for (const s of rodada.estados ?? []) {
      if (['menu', 'modal'].includes(s.estado) && s.detalhes?.aberto === false) add(p, rodada.largura, 'fluxos', 2, 'layout', `estado-${s.estado}`, `${s.estado} não abriu após acionar o gatilho observado`, 'Verificar seletor, handler e sobreposição; repetir abertura e fechamento antes de alterar a composição.', { estado: s.estado, alvo: s.alvo, observado: false, esperado: true }, 'P02');
    }
    for (const t of p.telas ?? []) {
      const i = t.inspecao;
      if (!i || !usable(t)) continue;
      if (i.midia?.quebradas > 0) add(p, t.largura, 'dados', 3, 'midia', 'midia-quebrada', `${i.midia.quebradas} imagem(ns) sem conteúdo decodificado`, 'Confirmar URL e formato de resposta; restaurar a mídia antes de avaliar a direção de arte.', { metrica: 'imagensQuebradas', valor: i.midia.quebradas }, 'V03');
      if (i.midia?.superdimensionadas > 0) add(p, t.largura, 'desempenho', 5, 'qualidade', 'midia-dimensoes', `${i.midia.superdimensionadas} imagem(ns) excedem duas vezes a largura exibida multiplicada pelo DPR`, 'Conferir srcset e sizes; medir bytes e preservar a nitidez no tamanho de exibição.', { metrica: 'imagensSuperdimensionadas', valor: i.midia.superdimensionadas }, 'B02');
      if (finite(i.desempenho?.lcpMs) && i.desempenho.lcpMs > 2500) add(p, t.largura, 'desempenho', 5, 'qualidade', 'lcp-por-tela', `LCP de laboratório de ${Math.round(i.desempenho.lcpMs)} ms em ${t.largura} px`, 'Identificar o elemento LCP e decompor espera, transferência e renderização; repetir a medida com a mesma condição de cache.', { metrica: 'lcpMs', valor: i.desempenho.lcpMs }, 'B02');
      const ausentes = [...new Set(ausentesDaTela(t).map((f) => nomeDoRecurso(f.url, p.url)))];
      if (ausentes.length) add(p, t.largura, 'cssModerno', 5, 'codigo', 'recurso-ausente', `${ausentes.length} arquivo(s) apontado(s) pela página não existe(m): ${ausentes.slice(0, 3).join(', ')}`, 'Criar o arquivo no caminho apontado ou corrigir a referência; conferir a resposta na página servida.', { metrica: 'recursosAusentes', valor: ausentes.length }, 'P03');
      if (t.errosRuntime?.length) add(p, t.largura, 'cssModerno', 5, 'codigo', 'runtime', `${t.errosRuntime.length} erro(s) JavaScript durante a captura`, 'Reproduzir o fluxo e localizar o primeiro erro causal no código e no bundle servido.', { metrica: 'errosRuntime', valor: t.errosRuntime.length }, 'P03');
    }
  }
  return findings;
}

export function compareDiagnosticSamples(antes, depois) {
  const a = antes?.cobertura, b = depois?.cobertura;
  const rotasNovas = [], rotasPerdidas = [], estadosNovos = [], estadosPerdidos = [];
  if (!a || !b) return { comparavel: true, motivos: ['Captura legada sem protocolo de cobertura; comparação heurística.'], rotasNovas, rotasPerdidas, estadosNovos, estadosPerdidos };
  const motivos = [];
  // When both sides list their routes, only the pages present in both are compared: a wave that creates
  // or removes a route lists it instead of making the whole comparison inconclusive.
  const comRotas = Array.isArray(a.rotas) && Array.isArray(b.rotas);
  if (comRotas) {
    rotasNovas.push(...b.rotas.filter((r) => !a.rotas.includes(r)));
    rotasPerdidas.push(...a.rotas.filter((r) => !b.rotas.includes(r)));
    if (a.rotas.length && b.rotas.length && rotasPerdidas.length === a.rotas.length) motivos.push('Nenhuma rota em comum entre as capturas.');
  }
  const comuns = (x) => (comRotas ? x.amostras.filter((s) => a.rotas.includes(samePage(s.rota)) && b.rotas.includes(samePage(s.rota))) : x.amostras);
  const key = (x) => JSON.stringify([samePage(x.rota), x.largura, x.rolagemCompleta]);
  const keys = (x) => [...new Set(comuns(x).filter((s) => s.valida).map(key))].sort();
  if (!a.telasMedidas || !b.telasMedidas) motivos.push('Há diagnóstico sem tela válida.');
  if (JSON.stringify(keys(a)) !== JSON.stringify(keys(b))) motivos.push('Rotas, larguras ou cobertura de rolagem diferentes.');
  // A state that appeared or vanished because the page changed is part of the change. One that the other
  // side has and this one skipped by limit was not collected (collection errors are checked below).
  const estadosDe = (x) => {
    const m = new Map();
    for (const s of comuns(x).filter((c) => c.valida)) m.set(JSON.stringify([samePage(s.rota), s.largura]), s);
    return m;
  };
  const antesPorTela = estadosDe(a), depoisPorTela = estadosDe(b);
  let naoColetado = false;
  for (const [chave, x] of antesPorTela) {
    const y = depoisPorTela.get(chave);
    if (!y) continue;
    const diferenca = (de, para, cobertura, saida) => {
      for (const estado of de.estados.filter((e) => !para.estados.includes(e))) {
        if ((cobertura.pulados ?? []).some((p) => p.pagina === para.pagina && p.largura === para.largura && p.estado === estado)) naoColetado = true;
        else saida.push({ rota: samePage(de.rota), largura: de.largura, estado });
      }
    };
    diferenca(x, y, b, estadosPerdidos);
    diferenca(y, x, a, estadosNovos);
  }
  if (naoColetado) motivos.push('Estado existente ficou sem captura pelo limite da coleta.');
  const contaminada = (d) => (x) => !x.valida || comprometem(x, d) > 0 || x.avisos.length > 0;
  if (comuns(a).some(contaminada(antes)) || comuns(b).some(contaminada(depois))) motivos.push('Uma amostra está incompleta ou contaminada por falha de recurso ou coleta.');
  if (JSON.stringify(a.ambiente) !== JSON.stringify(b.ambiente)) motivos.push('Ambiente de captura diferente.');
  // Consistency between pages only exists with two of them: a second route appearing is not a new denominator.
  const soUmaPagina = comRotas && Math.min(a.rotas.length, b.rotas.length) < 2;
  const measured = (d) => Object.keys(d.areas ?? {}).filter((k) => finite(d.areas[k].nota) && !(soUmaPagina && k === 'consistencia')).sort();
  if (JSON.stringify(measured(antes)) !== JSON.stringify(measured(depois))) motivos.push('Áreas medidas diferentes; o denominador da nota mudou.');
  if (a.errosEstados.length || b.errosEstados.length) motivos.push('Erro durante a captura de estado.');
  return { comparavel: motivos.length === 0, motivos, rotasNovas, rotasPerdidas, estadosNovos, estadosPerdidos };
}

// Layout Instability: maximum session window, with <1 s gaps and <5 s duration.
export function clsSessionValue(entries = []) {
  let start = 0, last = 0, value = 0, maximum = 0;
  for (const e of [...entries].filter((e) => !e.hadRecentInput && Number.isFinite(e.startTime) && Number.isFinite(e.value)).sort((a, b) => a.startTime - b.startTime)) {
    if (!value || e.startTime - last >= 1000 || e.startTime - start >= 5000) { start = e.startTime; value = 0; }
    value += e.value; last = e.startTime; maximum = Math.max(maximum, value);
  }
  return maximum;
}
