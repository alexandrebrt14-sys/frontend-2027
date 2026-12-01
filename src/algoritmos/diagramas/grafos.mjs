// Graphs and networks: engine by node count, Sigma and ForceAtlas2 settings, node size by degree.

// Graph engine by node count (chapters 19 and 35).
export function graphEngine(nos) {
  if (nos <= 300) return { motor: 'svg-react', bibliotecas: ['@xyflow/react'], layoutEmWorker: false };
  if (nos <= 3000) return { motor: 'canvas-2d', bibliotecas: ['d3-force + canvas'], layoutEmWorker: true };
  if (nos <= 8000) return { motor: 'canvas', bibliotecas: ['cytoscape', 'vis-network'], layoutEmWorker: true };
  if (nos <= 100000) return { motor: 'webgl', bibliotecas: ['sigma', 'graphology', 'graphology-layout-forceatlas2'], layoutEmWorker: true };
  return { motor: 'gpu', bibliotecas: ['@cosmos.gl/graph'], layoutEmWorker: true, observacao: 'força e desenho na placa de vídeo, até 1 milhão de nós' };
}

// Flow layout for node editors and simulators (guide of the new libraries, 01/12/2026): the person's own
// arrangement wins; a plain tree goes to dagre; layers, nesting and orthogonal edge routing go to ELK.
// Measured on 01/12/2026 with elk.bundled.js on a desktop: 30 ms for 60 nodes and 56 ms for 120, so ELK
// moves to a Web Worker above 60 nodes or whenever the layout reruns on every scenario change (a phone is
// several times slower). Above 300 nodes the editor becomes a network and graphEngine decides.
export const ELK_WORKER_ACIMA_DE_NOS = 60;

export function flowLayout({ nos = 0, arvore = false, aninhado = false, manual = false, refazAoMudar = false, direcao = 'RIGHT' } = {}) {
  if (nos > 300) {
    const { motor: motorDeGrafo, ...rede } = graphEngine(nos);
    return { motor: 'grafo', motorDeGrafo, ...rede, motivo: 'acima de 300 nós o editor vira rede: o motor sai de graphEngine' };
  }
  if (manual) return { motor: 'manual', bibliotecas: ['@xyflow/react'], worker: false, opcoes: null, motivo: 'a pessoa arruma os nós; o layout automático entra só na primeira abertura' };
  if (arvore && !aninhado) {
    return {
      motor: 'dagre',
      bibliotecas: ['@xyflow/react', '@dagrejs/dagre'],
      worker: false,
      opcoes: { rankdir: direcao === 'DOWN' ? 'TB' : 'LR', nodesep: 40, ranksep: 80 },
      motivo: 'árvore sem grupos: o dagre resolve com menos peso',
    };
  }
  return {
    motor: 'elk',
    bibliotecas: ['@xyflow/react', 'elkjs'],
    worker: refazAoMudar || nos > ELK_WORKER_ACIMA_DE_NOS,
    opcoes: {
      'elk.algorithm': 'layered',
      'elk.direction': direcao,
      'elk.edgeRouting': 'ORTHOGONAL',
      'elk.spacing.nodeNode': '40',
      'elk.layered.spacing.nodeNodeBetweenLayers': '80',
      ...(aninhado ? { 'elk.hierarchyHandling': 'INCLUDE_CHILDREN' } : {}),
    },
    motivo: aninhado ? 'grupos dentro de grupos pedem o ELK com hierarquia' : 'camadas e arestas ortogonais: o ELK calcula posição e traçado',
  };
}

// Sigma 3 renderer and ForceAtlas2 settings by graph order (chapter 35).
export function sigmaSettings(ordem) {
  return {
    renderer: {
      hideEdgesOnMove: ordem > 5000,
      hideLabelsOnMove: ordem > 5000,
      labelRenderedSizeThreshold: ordem <= 1000 ? 5 : ordem <= 5000 ? 6 : 9,
      labelDensity: ordem > 5000 ? 0.04 : 0.1,
    },
    forceAtlas2: { barnesHutOptimize: ordem > 2000, slowDown: ordem > 5000 ? 8 : 5 },
  };
}

// Node size by degree: sqrt(degree / maxDegree) between floor and ceiling.
export function nodeSize(grau, maiorGrau, { piso = 2.5, teto = 14 } = {}) {
  return Number((piso + (teto - piso) * Math.sqrt(grau / Math.max(1, maiorGrau))).toFixed(2));
}
