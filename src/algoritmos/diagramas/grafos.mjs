// Graphs and networks: engine by node count, Sigma and ForceAtlas2 settings, node size by degree.

// Graph engine by node count (chapters 19 and 35).
export function graphEngine(nos) {
  if (nos <= 300) return { motor: 'svg-react', bibliotecas: ['@xyflow/react'], layoutEmWorker: false };
  if (nos <= 3000) return { motor: 'canvas-2d', bibliotecas: ['d3-force + canvas'], layoutEmWorker: true };
  if (nos <= 8000) return { motor: 'canvas', bibliotecas: ['cytoscape', 'vis-network'], layoutEmWorker: true };
  if (nos <= 100000) return { motor: 'webgl', bibliotecas: ['sigma', 'graphology', 'graphology-layout-forceatlas2'], layoutEmWorker: true };
  return { motor: 'gpu', bibliotecas: ['@cosmos.gl/graph'], layoutEmWorker: true, observacao: 'força e desenho na placa de vídeo, até 1 milhão de nós' };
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
