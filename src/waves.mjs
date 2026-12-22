// Wave planner: reads how a request was made (intent, scope, files named, existing stack, haste) and
// splits the work into execution waves, one frontend stage at a time. Each wave carries only the
// decisions, skill and guides it needs, fits a context budget, names what it receives and what it
// delivers, and ends with a short handoff, so the agent never loads the whole library at once.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { plan, loadTaxonomy, loadCategoryTriggers, normalizar, RAIZ } from './taxonomia.mjs';
import { refinementIntent, clarityWavePlan, CLARITY_GUIDE } from './algoritmos/qualidade/clareza.mjs';
import { planDecisionDashboard } from './algoritmos/dados/diagnostico-decisao.mjs';
import { isAgentFlowRequest } from './algoritmos/imersivo/sistema-vivo.mjs';
import { decisionDataToMarkdown } from './dados-decisao.mjs';
import { contextBudget, JANELA_PADRAO } from './algoritmos/codigo/orcamento.mjs';

const tem = (texto, termos) => termos.some((t) => new RegExp(`(^|[^a-z0-9])${t}`).test(texto));

const INTENCOES = [
  ['auditar', ['auditar', 'auditoria', 'avaliar', 'avalie', 'diagnost', 'revisar', 'revise', 'o que falta', 'dar nota']],
  ['refazer', ['refazer', 'refaca', 'redesenh', 'redesign', 'repaginar', 'modernizar', 'migrar', 'reconstruir', 'do zero']],
  ['ajustar', ['ajustar', 'ajuste', 'deixar', 'deixe', 'deixa', 'corrigir', 'corrija', 'trocar', 'troque', 'mudar', 'mude', 'melhorar', 'melhore', 'aprimorar', 'aprimore', 'refinar', 'polir', 'deixar mais', 'deixe mais', 'aumentar', 'diminuir']],
];

const ESCOPOS = [
  ['produto', ['painel', 'dashboard', 'app', 'aplicativo', 'portal', 'plataforma', 'sistema', 'admin', 'design system', 'produto', 'saas']],
  ['pagina', ['pagina', 'landing', 'home', 'site', 'hero', 'secao', 'artigo', 'lancamento']],
  ['peca', ['grafico', 'diagrama', 'infografico', 'post', 'carrossel', 'video', 'slide', 'apresentacao', 'capa', 'banner', 'logo', 'cena', 'ilustracao', 'imagem']],
  ['componente', ['botao', 'botoes', 'card', 'cartao', 'componente', 'modal', 'menu', 'tabela', 'formulario', 'icone', 'tooltip', 'aba', 'abas', 'cabecalho', 'rodape']],
];

const PRESSA = ['rapido', 'rapida', 'so ', 'apenas', 'simples', 'enxuto', 'pequeno', 'urgente'];

// Visual libraries worth naming when they already exist in the target (shared with the repository map).
export const BIBLIOTECAS = ['next', 'react', 'tailwindcss', 'three', '@react-three/fiber', 'echarts', 'gsap', 'motion', 'framer-motion', 'd3', '@xyflow/react', 'elkjs', 'sigma', 'maplibre-gl', '@rive-app/react-canvas', '@paper-design/shaders-react', 'react-resizable-panels', 'storybook', 'pixi.js', 'remotion', 'astro', 'vue', 'svelte'];

// "^16.4.1" and "~4.1.0" become "16.4.1" and "4.1.0"; ranges like "workspace:*" stay as written.
export const cleanVersion = (v) => String(v).replace(/^[\^~]/, '');

// Reads the target's package.json once: the parsed manifest, every dependency (runtime and dev) and
// the visual libraries present as name@version. Missing or unreadable manifest gives empty values.
export function readPackage(repo) {
  const vazio = { pkg: null, deps: {}, stack: [] };
  if (!repo || !existsSync(join(repo, 'package.json'))) return vazio;
  let pkg;
  try { pkg = JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8')); } catch { return vazio; }
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  return { pkg, deps, stack: BIBLIOTECAS.filter((b) => deps[b]).map((b) => `${b}@${cleanVersion(deps[b])}`) };
}

// What the request says about itself: intent, scope, files it names, existing stack, haste.
export function readContext(pedido, { repo = null, modo = 'auto' } = {}) {
  const texto = normalizar(pedido);
  const intencao = INTENCOES.find(([, t]) => tem(texto, t))?.[0] ?? 'criar';
  // Scope by the earliest noun: "landing com painel" is a page, "painel com landing" a product.
  const posicao = (termos) => Math.min(...termos.map((t) => { const i = texto.search(new RegExp(`(^|[^a-z0-9])${t}`)); return i < 0 ? Infinity : i; }));
  const escopo = ESCOPOS.map(([id, t]) => [id, posicao(t)]).filter(([, i]) => i < Infinity).sort((a, b) => a[1] - b[1])[0]?.[0] ?? 'pagina';
  const arquivos = [...new Set(pedido.match(/[\w./\\-]+\.(?:html?|css|tsx?|jsx?|mjs|svg|md|json|vue|svelte|astro)\b/g) ?? [])];
  const { stack } = readPackage(repo);
  const limpeza = refinementIntent(pedido, { modo }) === 'limpeza';
  return { intencao: limpeza && intencao === 'criar' ? 'ajustar' : intencao, escopo, arquivos, stack, enxuto: tem(texto, PRESSA) || escopo === 'componente', ...(limpeza ? { refinamento: 'limpeza' } : {}) };
}

const ETAPAS = {
  direcao: { titulo: 'Direção', entrega: 'briefing.md: sete partes, referências com papel e direção de arte em três decisões', pronto: 'a ousadia está escrita numa frase e as referências dizem o que emprestam' },
  fundamentos: { titulo: 'Sistema visual', entrega: 'tokens.css com @theme: paleta no limite do gamut, escala display e espaço', pronto: 'nenhuma cor ou tamanho solto; o herói tem 120 px ou mais' },
  layout: { titulo: 'Estrutura e navegação', entrega: 'esqueleto da tela com grade, navegação e botões já nos tokens', pronto: 'abre em 390 e 1440 px sem rolagem horizontal' },
  dados: { titulo: 'Dados e painéis', entrega: 'gráficos, KPIs e tabelas com o tema ECharts tirado da paleta', pronto: 'cada gráfico responde a uma pergunta e todo número tem denominador' },
  diagramas: { titulo: 'Diagramas e formatos', entrega: 'diagramas e formatos visuais em SVG ou código, nos tokens', pronto: 'viewBox, fill e letra efetiva conferidos' },
  imersivo: { titulo: 'Cena imersiva', entrega: 'cena com tier escolhido, orçamento de quadro e carregamento sob demanda', pronto: 'ficha de dez campos preenchida e 60 quadros por segundo no tier base' },
  midia: { titulo: 'Imagem e vídeo', entrega: 'prompts, especificações e peças de imagem ou vídeo', pronto: 'formato, duração e corte definidos por canal' },
  codigo: { titulo: 'Código e stack', entrega: 'componentes na stack escolhida, rodando localmente', pronto: 'build sem erro e dependências pelo que se usa' },
  qualidade: { titulo: 'Auditoria e reforço', entrega: 'relatório de exuberância do código e da tela renderizada, com uma rodada de reforço', pronto: 'pontuação 80 ou mais, ou a rodada de reforço aplicada' },
};

// Approximate tokens of a text file (UTF-8 bytes / 4).
export const tokensOf = (arquivo, raiz = RAIZ) => {
  const caminho = resolve(raiz, arquivo);
  return existsSync(caminho) ? Math.ceil(statSync(caminho).size / 4) : 0;
};

// Reading every run loads before any wave: project rules, orchestrator skill and the approved style.
const LEITURA_FIXA = ['AGENTS.md', 'skills/frontend-exuberante/SKILL.md', 'skills/direcao-de-arte/estilo-aprovado.md'];
export const itemDeLeitura = (arquivo, extras = {}) => ({ arquivo, tokens: tokensOf(arquivo), ...extras });
export const leituraFixa = () => LEITURA_FIXA.map((a) => itemDeLeitura(a));

// One line for `fora` when what is mandatory alone (fixed reading, skill, guides a rule puts back)
// passes the window: the wave still goes out and the executor reads by section.
export function acimaDaJanela(janela, obrigatorios) {
  const itens = [...new Set([...LEITURA_FIXA, ...obrigatorios])].map((a) => itemDeLeitura(a));
  const r = contextBudget({ janela, fixos: itens });
  if (r.cabe) return [];
  const limite = janela - r.reservaDeTrabalho;
  return [{ arquivo: 'leitura obrigatória', motivo: `leitura obrigatória acima da janela: ${r.fixo.toLocaleString('pt-BR')} de ${limite.toLocaleString('pt-BR')} tokens; leia por seção` }];
}

// Words of a guide's file name, for matching it against a request, decisions or findings.
export const assuntoDoGuia = (arquivo) => stemsOf(arquivo.split('/').pop().replace(/^\d+-|\.md$/g, '').replace(/-/g, ' '));

// Shares the candidate guides among the wave blocks of one stage before any cut: each block gets at least
// one, main guides go first, and what does not fit is listed in `fora` of the block it matched best.
function repartirGuias({ blocos, candidatos, reservas, fixos, janela, radicais }) {
  const temas = blocos.map((bloco) => new Set(stemsOf(bloco.map((s) => s.decisao).join(' '))));
  const peso = (a, i) => assuntoDoGuia(a).reduce((n, r) => n + (radicais.includes(r) ? 2 : 0) + (i == null ? 0 : temas[i].has(r) ? 1 : 0), 0);
  const listas = blocos.map(() => []);
  const orcar = (i, extra = []) => contextBudget({ janela, fixos, daWave: [...listas[i], ...extra] });
  const afinidade = (g, indices) => [...indices].sort((a, b) => listas[a].length - listas[b].length || peso(g.arquivo, b) - peso(g.arquivo, a) || a - b)[0];
  const fila = [...candidatos].sort((a, b) => Number(b.principal) - Number(a.principal) || peso(b.arquivo) - peso(a.arquivo));
  const todos = blocos.map((_, i) => i);
  for (const g of fila) {
    const cabem = todos.filter((i) => !orcar(i, [g]).fora.length);
    listas[afinidade(g, cabem.length ? cabem : todos)].push(g);
  }
  // A block left without a guide borrows one: an unused one of the domain, or one another block reads.
  for (const i of todos) {
    if (orcar(i).ler.length) continue;
    const outro = [...reservas, ...fila].find((g) => !orcar(i, [g]).fora.some((f) => f.arquivo === g.arquivo));
    if (outro) listas[i].push(outro);
  }
  return todos.map((i) => orcar(i));
}

// Chunks of at most n; a leftover of one item never opens a wave alone (the parts are rebalanced).
const fatiar = (lista, n) => {
  const partes = Array.from({ length: Math.ceil(lista.length / n) || 1 }, (_, i) => lista.slice(i * n, i * n + n));
  // A one-decision tail is rebalanced across the parts (7 with n = 6 becomes 4 + 3), so no wave
  // carries a single decision and none goes over n.
  if (partes.length > 1 && partes.at(-1).length <= 1) {
    const k = partes.length;
    const tam = Math.ceil(lista.length / k);
    return Array.from({ length: k }, (_, i) => lista.slice(i * tam, i * tam + tam)).filter((p) => p.length);
  }
  return partes;
};

const VAZIAS = new Set(['deixar', 'deixe', 'mais', 'menos', 'para', 'como', 'sobre', 'todo', 'toda', 'todos', 'cada', 'fazer', 'faca', 'criar', 'crie', 'quero', 'preciso', 'ajustar', 'ajuste', 'melhorar', 'melhore', 'corrigir', 'mudar', 'trocar', 'pagina', 'arquivo', 'apenas', 'simples', 'rapido', 'dizer', 'falta', 'auditar', 'com', 'sem', 'que']);
// Light Portuguese stemming (plural and final vowel off, 5 letters), so "botoes" meets "botao".
const radical = (w) => w.replace(/(oes|aes|ais|eis|ns|s)$/, '').replace(/(ao|a|o|e)$/, '').slice(0, 5);
const palavrasDe = (texto) => normalizar(texto).replace(/[\w./-]+\.\w+/g, ' ').split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !VAZIAS.has(w));
export const stemsOf = (texto) => [...new Set(palavrasDe(texto).map(radical).filter((r) => r.length >= 3))];

// Splits the plan into waves sized for one agent context. Options: janela (tokens of reading
// window of each wave, fixed reading included), maxDecisoes per wave, repo (folder with package.json of the target project).
export function planWaves(pedido, { janela = JANELA_PADRAO, maxDecisoes, repo = null, modo = 'auto', contextoDados = null, taxonomia = loadTaxonomy(), categorias = loadCategoryTriggers() } = {}) {
  const contexto = readContext(pedido, { repo, modo });
  const fixos = leituraFixa();
  const leituraFixaTokens = fixos.reduce((n, f) => n + f.tokens, 0);
  const passa = (arquivos) => !contextBudget({ janela, fixos, daWave: arquivos.map((a) => itemDeLeitura(a)) }).cabe;
  if (contexto.refinamento === 'limpeza') {
    const fases = contexto.escopo === 'componente' ? [2, 5] : [1, 2, 3, 4, 5];
    const skill = 'skills/frontend-exuberante/SKILL.md';
    const tokens = tokensOf(skill) + tokensOf(CLARITY_GUIDE);
    const excede = passa([skill, CLARITY_GUIDE]);
    const waves = fases.map((fase, i) => {
      const s = clarityWavePlan(fase);
      return { wave: i + 1, fase, dominio: s.dominio, titulo: s.titulo, objetivo: s.entrega,
        recebe: i ? ['mapa sistêmico, alterações e provas da wave anterior'] : ['pedido, tarefa principal, rotas e estados, identidade a preservar e consumidores do componente'],
        decisoes: s.decisoes, carregar: { skill, ler: [CLARITY_GUIDE] }, fora: acimaDaJanela(janela, [skill, CLARITY_GUIDE]), tokens, excedeJanela: excede,
        entrega: s.entrega, pronto: s.criterio, comandos: [],
      };
    });
    return { pedido, contexto, categoria: null, janela, leituraFixa: leituraFixaTokens, waves, dadosDecisao: contextoDados || /painel|dashboard|metrica|analytics/.test(normalizar(pedido)) ? planDecisionDashboard(contextoDados ?? {}) : null, regras: [
      'Mapear o conjunto antes de editar: objetivo, públicos, tarefas, rotas, estados, componentes compartilhados e exceções. Registrar em MAPA-SISTEMICO.md e reutilizar entre waves.',
      'Uma wave por vez, com resumo de passagem. Para cada intervenção: evidência, manter/fundir/rebaixar/mover/retirar, motivo, consumidores afetados e prova antes/depois.',
      'A limpeza tem prioridade sobre sugestões automáticas de adicionar efeitos ou componentes. Densidade útil, informação única, funções de negócio e assinatura da marca permanecem.',
      'Inspecionar consumidores e rotas vizinhas para entender o impacto; editar apenas dentro do escopo pedido.',
      'Comparar as mesmas tarefas, estados e larguras; menos elementos ou maior nota de exuberância não provam melhoria.',
      ...(contexto.stack.length ? [`Respeite a stack que já existe: ${contexto.stack.join(', ')}.`] : []),
    ] };
  }
  if (contextoDados || (contexto.escopo === 'produto' && /painel|dashboard|analytics/.test(normalizar(pedido)))) {
    const dadosDecisao = planDecisionDashboard(contextoDados ?? {});
    const skill = 'skills/dados-e-paineis/SKILL.md', guia = 'orientacoes/dados/50-dashboards-decisao-contextual.md';
    const fases = contexto.escopo === 'componente' ? [2, 3, 5] : [1, 2, 3, 4, 5];
    const tokens = tokensOf(skill) + tokensOf(guia);
    const excede = passa([skill, guia]);
    const waves = fases.map((fase, i) => {
      const s = dadosDecisao.waves.find((w) => w.wave === fase);
      return { wave: i + 1, fase, dominio: ['fundamentos', 'layout', 'dados', 'fundamentos', 'qualidade'][fase - 1], titulo: s.objetivo,
        objetivo: s.objetivo, recebe: i ? ['contratos, contexto, implementação e provas da wave anterior'] : ['decisão do gestor, briefing e sistema existente'],
        decisoes: [{ decisao: s.objetivo, funcao: 'planDecisionDashboard', cli: null }], carregar: { skill, ler: [guia] }, fora: acimaDaJanela(janela, [skill, guia]),
        tokens, excedeJanela: excede, entrega: s.provas.join(' '), pronto: s.provas.join(' '), comandos: [],
      };
    });
    return { pedido, contexto, categoria: 'paineis-densos', janela, leituraFixa: leituraFixaTokens, waves, dadosDecisao, regras: [
      'Uma wave por vez; preservar contratos, filtros e estados no resumo de passagem.',
      'A pergunta e a ação do gestor governam a forma; não sortear gráficos ou impor quota de visuais.',
      'Contexto informado não valida a consulta. Reconciliar métricas, comparar bases equivalentes e testar a decisão com dados representativos.',
      'Personalizar prioridade e profundidade, sem trocar semântica ou escalas silenciosamente; conservar densidade útil.',
      'Medir consulta, payload, memória e interação; carregar detalhes sob demanda e respeitar o escopo pedido.',
      ...(contexto.stack.length ? [`Respeite a stack que já existe: ${contexto.stack.join(', ')}.`] : []),
    ] };
  }
  const p = plan(pedido, { taxonomia, categorias });
  const limite = maxDecisoes ?? (contexto.enxuto ? 3 : 6);
  const { inicio, base, fim } = taxonomia.sempre;
  const pedidoNorm = normalizar(pedido);
  const palavras = pedidoNorm.trim().split(/\s+/).filter((w) => w.length > 4);
  const radicais = stemsOf(pedido);
  const focado = contexto.intencao === 'ajustar' || contexto.enxuto;
  const casa = (s) => { const r = new Set(stemsOf(`${s.decisao} ${(s.funcao ?? '').replace(/([A-Z])/g, ' $1')}`)); return radicais.some((x) => r.has(x)); };

  // Which stages enter, by intent and scope.
  let dominios = [...p.dominios];
  const pedidosExplicitamente = new Set(Object.entries(p.notas).filter(([, n]) => n > 0).map(([id]) => id));
  if (contexto.intencao === 'ajustar' || contexto.intencao === 'auditar') {
    dominios = dominios.filter((id) => id === fim || pedidosExplicitamente.has(id) || (id === 'layout' && pedidosExplicitamente.size === 0));
  }
  // A focused request stays on its strongest stage: "corrigir a tabela do painel" is data, not palette.
  const focadoNoPedido = contexto.intencao === 'ajustar' || contexto.enxuto;
  if (focadoNoPedido) {
    const notasMeio = dominios.filter((id) => id !== inicio && id !== fim).map((id) => p.notas[id] ?? 0);
    const maior = Math.max(0, ...notasMeio);
    if (maior > 0) dominios = dominios.filter((id) => id === inicio || id === fim || (p.notas[id] ?? 0) === maior);
  }
  if (contexto.escopo === 'componente' && !pedidosExplicitamente.has(inicio)) dominios = dominios.filter((id) => id !== inicio);
  if (contexto.stack.length && !pedidosExplicitamente.has('codigo')) dominios = dominios.filter((id) => id !== 'codigo');

  const passosDe = (id) => {
    let passos = p.passos.filter((s) => s.dominio === id);
    if (!passos.length) passos = taxonomia.dominios[id].decisoes.map((d, i) => ({ dominio: id, ordemNoDominio: i + 1, decisao: d.decisao, funcao: d.funcao ?? null, cli: d.cli ? `node src/cli.mjs ${d.cli}` : null }));
    if (id === inicio && contexto.intencao === 'ajustar') passos = passos.filter((s) => s.funcao === 'iterationRound');
    if (id === inicio && contexto.escopo === 'componente') passos = passos.slice(0, 1);
    if (id === base && !pedidosExplicitamente.has(base) && contexto.escopo !== 'produto') passos = passos.slice(0, 3);
    if (id === 'imersivo' && !isAgentFlowRequest(pedido)) passos = passos.filter((s) => !['agentFlowTimeline', 'agentFlowStoryboard'].includes(s.funcao));
    // Focused requests keep only the decisions that talk about what was asked (plus the main audit).
    if (focado && id !== inicio) {
      const relevantes = passos.filter((s) => casa(s) || (id === fim && s.funcao === 'auditExuberance'));
      if (relevantes.length) passos = relevantes;
    }
    if (focado && contexto.escopo === 'componente' && id === 'dados' && !contextoDados) passos = passos.filter((s) => !['diagnoseDecisionData', 'planDecisionDashboard'].includes(s.funcao));
    return passos;
  };

  // Candidate guides of a stage, and the unused ones a block without a guide can borrow.
  const leituraDe = (id) => {
    const orient = taxonomia.dominios[id].orientacoes ?? [];
    const principais = orient.filter((o) => o.papel === 'principal').map((o) => o.arquivo);
    const extras = orient.filter((o) => o.papel !== 'principal' && palavras.some((w) => normalizar(o.arquivo).includes(w.slice(0, 6)))).map((o) => o.arquivo);
    let escolhidos = [...principais, ...extras];
    let reservas = orient.map((o) => o.arquivo).filter((a) => !escolhidos.includes(a));
    const cortados = [];
    if (focado) {
      // Focused: only the guides whose name talks about what was asked; the main guide otherwise.
      const doAssunto = orient.map((o) => o.arquivo).filter((a) => assuntoDoGuia(a).some((r) => radicais.includes(r)));
      escolhidos = doAssunto.length ? doAssunto.slice(0, 2) : principais.slice(0, 1);
      reservas = [];
      // Every guide the focus dropped is named; unrelated complementary ones share one line.
      const alheios = [];
      for (const a of orient.map((o) => o.arquivo).filter((x) => !escolhidos.includes(x))) {
        if (doAssunto.includes(a)) cortados.push({ arquivo: a, motivo: 'pedido focado: limite de dois guias' });
        else if (principais.includes(a)) cortados.push({ arquivo: a, motivo: 'pedido focado: fora do assunto' });
        else alheios.push(a);
      }
      cortados.sort((a, b) => Number(principais.includes(b.arquivo)) - Number(principais.includes(a.arquivo)));
      if (alheios.length) cortados.push({ arquivo: `orientacoes/${alheios[0].split('/')[1]}/ (${alheios.length} complementares)`, motivo: 'pedido focado: fora do assunto' });
    }
    const item = (a) => itemDeLeitura(a, { principal: principais.includes(a) });
    return { candidatos: escolhidos.map(item), reservas: reservas.map(item), cortados };
  };

  const auditoria = contexto.intencao === 'auditar';
  const ordem = auditoria ? [fim, fim] : dominios;
  const waves = [];
  ordem.forEach((id, idxOrdem) => {
    const etapa = ETAPAS[id] ?? { titulo: taxonomia.dominios[id].titulo, entrega: 'entrega do domínio', pronto: 'decisões respondidas' };
    const diagnostico = auditoria && idxOrdem === 0;
    if (auditoria && idxOrdem === 1) {
      // Corrections are planned from the diagnosis, one focused request per weak axis.
      const alvo = contexto.arquivos[0] ?? '<arquivo>';
      waves.push({
        wave: waves.length + 1,
        dominio: null,
        titulo: 'Correções focadas',
        objetivo: 'reabrir só as etapas que o diagnóstico apontou, uma por vez',
        recebe: [`${waves.at(-1).entrega} (wave ${waves.at(-1).wave})`],
        decisoes: [{ decisao: `Para cada eixo fraco do diagnóstico, gere waves focadas: node src/cli.mjs waves "ajustar <eixo> em ${alvo}"`, funcao: 'planWaves', cli: null }],
        carregar: { skill: null, ler: [] },
        fora: [],
        tokens: 0,
        excedeJanela: false,
        entrega: 'as correções aplicadas, uma wave focada por eixo',
        pronto: 'cada sugestão do diagnóstico foi tratada ou descartada com motivo',
        comandos: [`node src/cli.mjs waves "ajustar <eixo> em ${alvo}"`],
      });
    }
    const passos = passosDe(id);
    const blocos = id === fim ? [passos] : fatiar(passos, limite);
    // Reading material: the guides are shared among the blocks first, then each block is budgeted.
    const skill = `skills/${taxonomia.dominios[id].skill}/SKILL.md`;
    const jaNaWave = fixos.some((f) => f.arquivo === skill) ? fixos : [...fixos, itemDeLeitura(skill)];
    const { candidatos, reservas, cortados } = leituraDe(id);
    const orcamentos = repartirGuias({ blocos, candidatos, reservas, fixos: jaNaWave, janela, radicais });
    orcamentos[0].fora.push(...cortados);
    for (const o of orcamentos) o.fora.unshift(...acimaDaJanela(janela, [skill]));
    blocos.forEach((bloco, b) => {
      const { ler: guias, fora } = orcamentos[b];
      const tokens = [...new Set([skill, ...guias])].reduce((s, a) => s + tokensOf(a), 0);
      const anterior = waves.at(-1);
      const categoria = categorias.find((c) => c.nome === p.categoria && c.dominio === id) ? p.categoria : null;
      waves.push({
        wave: waves.length + 1,
        dominio: id,
        titulo: `${diagnostico ? 'Diagnóstico' : etapa.titulo}${blocos.length > 1 ? ` (${b + 1}/${blocos.length})` : ''}`,
        objetivo: diagnostico ? `medir o que existe${contexto.arquivos.length ? ` em ${contexto.arquivos.join(', ')}` : ''} e decidir quais etapas reabrir` : etapa.entrega,
        recebe: anterior ? [`${anterior.entrega} (wave ${anterior.wave})`, 'resumo de passagem da wave anterior'] : [contexto.arquivos.length ? `os arquivos citados: ${contexto.arquivos.join(', ')}` : 'o pedido'],
        decisoes: bloco.map((s) => ({ decisao: s.decisao, funcao: s.funcao, cli: s.cli })),
        carregar: { skill, ler: guias },
        fora,
        tokens,
        excedeJanela: passa([skill, ...guias]),
        entrega: diagnostico ? 'diagnóstico com pontuação por eixo e lista de etapas a reabrir' : etapa.entrega,
        pronto: diagnostico ? 'cada sugestão do diagnóstico aponta para uma etapa' : etapa.pronto,
        comandos: [
          ...bloco.filter((s) => s.cli).map((s) => s.cli),
          ...(categoria ? [`node src/cli.mjs gerar ${categoria} --brief briefing.md --simular`] : []),
          ...(id === fim ? ['node src/cli.mjs exuberancia <artefato>', 'node src/cli.mjs tela <artefato.html>'] : []),
        ],
      });
    });
  });

  // Creating a page or a product ends joining the parts: build and check of the served page.
  if (contexto.intencao === 'criar' && ['pagina', 'produto'].includes(contexto.escopo)) {
    const skill = `skills/${taxonomia.dominios.codigo.skill}/SKILL.md`;
    const guia = 'orientacoes/qualidade/56-duas-leituras-tela-e-arquivo.md';
    const anterior = waves.at(-1);
    waves.push({
      wave: waves.length + 1,
      dominio: 'codigo',
      titulo: 'Integração',
      objetivo: 'juntar as partes das waves anteriores, rodar o build e conferir a página servida',
      recebe: [...(anterior ? [`${anterior.entrega} (wave ${anterior.wave})`] : []), 'arquivos e resumos de passagem das waves anteriores'],
      decisoes: [
        { decisao: 'Juntar as partes numa só página, sem duplicar tokens, componentes ou dependências, e rodar o build do projeto', funcao: null, cli: null },
        { decisao: 'Abrir a página servida em 390 e 1440 px e conferir que o que cada wave entregou está nela', funcao: null, cli: 'node src/cli.mjs tela <artefato.html>' },
      ],
      carregar: { skill, ler: [guia] },
      fora: [...acimaDaJanela(janela, [skill, guia]), ...taxonomia.dominios.codigo.orientacoes.filter((o) => o.papel === 'principal').map((o) => ({ arquivo: o.arquivo, motivo: 'a integração não reabre a escolha de stack' }))],
      tokens: tokensOf(skill) + tokensOf(guia),
      excedeJanela: passa([skill, guia]),
      entrega: 'página montada, build rodado e página servida conferida',
      pronto: 'build sem erro e a página servida mostra o que as waves entregaram',
      comandos: ['node src/cli.mjs tela <artefato.html>'],
    });
  }

  return {
    pedido,
    contexto,
    categoria: p.categoria,
    janela,
    leituraFixa: leituraFixaTokens,
    waves,
    dadosDecisao: contextoDados || dominios.includes('dados') ? planDecisionDashboard(contextoDados ?? {}) : null,
    regras: [
      'Execute uma wave por vez e carregue só o que ela lista; nada das waves seguintes.',
      'Ao fechar a wave, grave a entrega e um resumo de passagem de até 10 linhas (decisões tomadas, valores escolhidos, arquivos tocados).',
      'A wave seguinte lê o resumo e a entrega, não os guias anteriores; libere o contexto entre waves (/clear ou subagente novo).',
      ...(contexto.stack.length ? [`Respeite a stack que já existe: ${contexto.stack.join(', ')}.`] : []),
    ],
  };
}

export function wavesToMarkdown(r, { so = null } = {}) {
  const c = r.contexto;
  const lista = so ? r.waves.filter((w) => w.wave === so) : r.waves;
  const linhas = [
    `# Waves: ${r.pedido}`,
    '',
    `Leitura do pedido: ${c.intencao}, escopo ${c.escopo}${c.enxuto ? ', enxuto' : ''}${c.arquivos.length ? `, arquivos ${c.arquivos.join(', ')}` : ''}${c.stack.length ? `, stack ${c.stack.join(', ')}` : ''}`,
    `Categoria do pipeline: \`${r.categoria}\` · ${r.waves.length} waves · janela de ${r.janela.toLocaleString('pt-BR')} tokens por wave (${r.leituraFixa.toLocaleString('pt-BR')} de leitura fixa)`,
    '',
    ...(so ? [] : ['| Wave | Etapa | Decisões | Tokens de leitura | Entrega |', '|---|---|---|---|---|', ...r.waves.map((w) => `| ${w.wave} | ${w.titulo} | ${w.decisoes.length} | ${w.tokens.toLocaleString('pt-BR')}${w.excedeJanela ? ' (passa da janela: leia por seção)' : ''} | ${w.entrega} |`), '']),
  ];
  for (const w of lista) {
    linhas.push(
      `## Wave ${w.wave}: ${w.titulo}`,
      '',
      `Objetivo: ${w.objetivo}`,
      `Recebe: ${w.recebe.join('; ')}`,
      ...(r.dadosDecisao ? [decisionDataToMarkdown(r.dadosDecisao, { wave: w.fase ?? ({ direcao: 1, fundamentos: 1, layout: 2, dados: 3, diagramas: 3, imersivo: 4, codigo: 5, qualidade: 5 }[w.dominio] ?? 5), limite: 4 })] : []),
      w.carregar.skill ? `Carregar: \`${w.carregar.skill}\`${w.carregar.ler.map((a) => `, \`${a}\``).join('')} (cerca de ${w.tokens.toLocaleString('pt-BR')} tokens)` : 'Carregar: só o diagnóstico da wave anterior',
      ...(w.fora?.length ? ['Ficou fora da leitura:', ...w.fora.map((f) => `- \`${f.arquivo}\`: ${f.motivo}`)] : []),
      '',
      ...w.decisoes.map((d, i) => `${i + 1}. ${d.decisao}${d.funcao ? ` — \`${d.funcao}\`` : ''}${d.cli ? ` — \`${d.cli}\`` : ''}`),
      '',
      ...(w.comandos.length ? ['Comandos:', ...w.comandos.map((x) => `- \`${x}\``), ''] : []),
      `Entrega: ${w.entrega}`,
      `Pronto quando: ${w.pronto}`,
      '',
    );
  }
  if (!so) linhas.push('## Regras de execução', '', ...r.regras.map((x) => `- ${x}`), '');
  return linhas.join('\n');
}
