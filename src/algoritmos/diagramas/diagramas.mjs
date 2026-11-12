// Technical diagrams: catalog limits per type, tool choice by the boundary test, and a flow editor that
// refuses invalid connections and reports incomplete paths.

import { graphEngine } from './grafos.mjs';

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
  if (nos > 300) return { ferramenta: 'motor-de-grafo', ...graphEngine(nos) };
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
