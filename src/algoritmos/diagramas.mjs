// Diagram rules from the leadlovers2026 diagrams guide: font fix factor for legible SVG, unit
// resolution, transform scale, label wrapping, catalog limits per diagram type, tool choice by the
// boundary test, and a flow editor that refuses invalid connections and reports incomplete paths.

// Font fix factor (section "SVG legível: o que a oficina calcula"): factor = ceil(12 / smallest * 100) / 100,
// and each declared size becomes ceil(declared * factor * 10) / 10.
export function fontFixFactor(menorEfetivoPx, minimoPx = 12) {
  if (menorEfetivoPx >= minimoPx) return 1;
  return Math.ceil((minimoPx / menorEfetivoPx) * 100) / 100;
}

export function fixFontSize(declaradoPx, fator) {
  return Math.ceil(declaradoPx * fator * 10) / 10;
}

// Declared size to px: pt * 4/3, rem * 16, em and % by the inherited size, named sizes, default 16.
const NOMES = { 'xx-small': 9, 'x-small': 10, small: 13, medium: 16, large: 18, 'x-large': 24, 'xx-large': 32 };

export function resolveFontPx(valor, herdadoPx = 16) {
  if (valor == null || valor === '') return herdadoPx;
  const v = String(valor).trim().toLowerCase();
  if (NOMES[v]) return NOMES[v];
  const m = v.match(/^([\d.]+)\s*(px|pt|rem|em|%)?$/);
  if (!m) return herdadoPx;
  const n = Number(m[1]);
  switch (m[2]) {
    case 'pt': return (n * 4) / 3;
    case 'rem': return n * 16;
    case 'em': return n * herdadoPx;
    case '%': return (n / 100) * herdadoPx;
    default: return n;
  }
}

// Transform scale of an ancestor: scale(sx, sy) -> sqrt(|sx*sy|); matrix(a,b,c,d,e,f) -> sqrt(|ad-bc|).
export function transformScale(transform = '') {
  let escala = 1;
  for (const m of transform.matchAll(/(scale|matrix)\(([^)]*)\)/g)) {
    const n = m[2].split(/[\s,]+/).filter(Boolean).map(Number);
    if (m[1] === 'scale') escala *= Math.sqrt(Math.abs(n[0] * (n[1] ?? n[0])));
    else escala *= Math.sqrt(Math.abs(n[0] * n[3] - n[1] * n[2]));
  }
  return escala;
}

// Effective size on screen: declared px * transform chain * viewBox scale at the screen width.
export function effectiveFontPx({ declarado, herdadoPx = 16, transforms = [], larguraViewBox, larguraTela = 390 }) {
  const px = resolveFontPx(declarado, herdadoPx);
  const t = transforms.reduce((s, tr) => s * transformScale(tr), 1);
  const escalaTela = larguraViewBox ? Math.min(1, larguraTela / larguraViewBox) : 1;
  return Number((px * t * escalaTela).toFixed(2));
}

// Label wrapping inside a box (extension): characters per line ~ (width - 2*padding) / (font * 0.55);
// height grows (lines - 1) * 1.2 * font.
export function wrapLabel(texto, { larguraCaixa, fonte = 14, respiro = 12, alturaBase = 40 }) {
  const porLinha = Math.max(4, Math.floor((larguraCaixa - 2 * respiro) / (fonte * 0.55)));
  const linhas = [];
  let atual = '';
  for (const p of texto.split(/\s+/)) {
    if (!atual) atual = p;
    else if ((atual + ' ' + p).length <= porLinha) atual += ` ${p}`;
    else {
      linhas.push(atual);
      atual = p;
    }
  }
  if (atual) linhas.push(atual);
  return { linhas, caracteresPorLinha: porLinha, altura: Math.round(alturaBase + (linhas.length - 1) * 1.2 * fonte) };
}

// Catalog limits (section "Escolha do tipo pelo catálogo de 36").
export const LIMITES_DIAGRAMA = {
  fluxograma: { caixas: 15, decisoesEncadeadas: 3 },
  raias: { raias: 5 },
  sequencia: { mensagens: 8 },
  organograma: { niveis: 4 },
  'arvore-decisao': { niveis: 3 },
  'mapa-do-site': { folhas: 30 },
  er: { tabelas: 15 },
  venn: { conjuntos: 3 },
  'c4-conteiner': { caixas: 10 },
  'grafo-forca': { nosMinimos: 20 },
};

export function diagramLimitCheck(tipo, contagem) {
  const limite = LIMITES_DIAGRAMA[tipo];
  if (!limite) return { ok: true, sugestoes: [] };
  const sugestoes = [];
  for (const [k, v] of Object.entries(limite)) {
    const n = contagem[k];
    if (n === undefined) continue;
    if (k === 'nosMinimos' ? n < v : n > v) {
      sugestoes.push(k === 'nosMinimos' ? `Grafo de força com ${n} nós; abaixo de ${v}, use um diagrama fixo.` : `${tipo} com ${n} ${k}; o teto é ${v}. Divida em dois diagramas ou troque o tipo.`);
    }
  }
  return { ok: !sugestoes.length, sugestoes };
}

// Tool choice (section "Escolha da família e da ferramenta"): the boundary test sends anything that
// is saved, re-edited or edited by someone else to an editor; up to a dozen elements stays in text
// (Mermaid); larger static diagrams go to D2 or Graphviz; above 100 pages or 100k nodes, a graph engine.
export function diagramTool({ elementos = 10, editavel = false, interativo = false, nos = 0 }) {
  if (editavel) return { ferramenta: 'editor', bibliotecas: ['@xyflow/react', 'excalidraw'], motivo: 'teste de fronteira: alguém salva, volta a editar ou mexe depois' };
  if (nos > 100000) return { ferramenta: 'motor-de-grafo', bibliotecas: ['@cosmos.gl/graph', 'sigma'] };
  if (interativo) return { ferramenta: 'grafo-interativo', bibliotecas: ['cytoscape', '@xyflow/react'] };
  if (elementos <= 12) return { ferramenta: 'mermaid', bibliotecas: ['mermaid (compilado no build)'] };
  return { ferramenta: 'd2-ou-graphviz', bibliotecas: ['d2 com ELK', 'graphviz dot'] };
}

// Flow editor connection refusal (section "Editor de fluxo que recusa conexão"): checks, in order,
// missing node, self-loop, forbidden type pair, duplicate and cycle; returns the reason as text.
export function refuseConnection(fluxo, de, para, { proibidos = [] } = {}) {
  const no = (id) => fluxo.nos.find((n) => n.id === id);
  if (!no(de) || !no(para)) return 'nó ausente';
  if (de === para) return 'autoligação';
  if (proibidos.some(([a, b]) => no(de).tipo === a && no(para).tipo === b)) return `ligação proibida de ${no(de).tipo} para ${no(para).tipo}`;
  if (fluxo.arestas.some((a) => a.de === de && a.para === para)) return 'ligação duplicada';
  const vistos = new Set();
  const pilha = [para];
  while (pilha.length) {
    const atual = pilha.pop();
    if (atual === de) return 'ciclo';
    if (vistos.has(atual)) continue;
    vistos.add(atual);
    for (const a of fluxo.arestas) if (a.de === atual) pilha.push(a.para);
  }
  return null;
}

// Incomplete path: nodes unreachable from the entry, and nodes without an exit (except the end).
export function incompletePath(fluxo, entrada, final) {
  const alcancados = new Set([entrada]);
  const fila = [entrada];
  while (fila.length) {
    const atual = fila.shift();
    for (const a of fluxo.arestas) if (a.de === atual && !alcancados.has(a.para)) {
      alcancados.add(a.para);
      fila.push(a.para);
    }
  }
  const inalcancaveis = fluxo.nos.map((n) => n.id).filter((id) => !alcancados.has(id));
  const semSaida = fluxo.nos.map((n) => n.id).filter((id) => id !== final && !fluxo.arestas.some((a) => a.de === id));
  return { completo: !inalcancaveis.length && !semSaida.length, inalcancaveis, semSaida };
}
