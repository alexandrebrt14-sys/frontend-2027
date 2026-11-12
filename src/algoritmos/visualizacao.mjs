// Visualization decisions: chart form from the question, drawing technique from point volume,
// table strategy from row count, graph engine from node count, and an ECharts theme from a palette.

const PERGUNTAS = [
  { forma: 'linha', alternativas: ['area-empilhada', 'small-multiples'], termos: ['tempo', 'evolu', 'tendên', 'tendenc', 'mês a mês', 'por dia', 'semana', 'histór', 'série'] },
  { forma: 'barra-horizontal-ordenada', alternativas: ['lollipop', 'dot-plot'], termos: ['compar', 'ranking', 'maior', 'menor', 'top', 'qual canal', 'melhores', 'piores'] },
  { forma: 'barra-empilhada-100', alternativas: ['treemap', 'waffle'], termos: ['parte', 'composi', 'particip', 'fatia', 'share', 'mix', 'proporç'] },
  { forma: 'histograma', alternativas: ['box-plot', 'violino', 'beeswarm'], termos: ['distribu', 'dispers', 'faixa', 'frequênc', 'variab'] },
  { forma: 'dispersao', alternativas: ['bolhas', 'hexbin'], termos: ['correla', 'relação', 'relacao', 'versus', ' x ', 'impacto de'] },
  { forma: 'bullet', alternativas: ['barra-com-meta', 'progresso'], termos: ['meta', 'objetivo', 'alvo', 'atingi', 'orçado', 'orcado'] },
  { forma: 'sankey', alternativas: ['funil', 'alluvial'], termos: ['fluxo', 'funil', 'jornada', 'origem', 'destino', 'conversão', 'conversao'] },
  { forma: 'treemap', alternativas: ['sunburst', 'icicle'], termos: ['hierarq', 'categoria e sub', 'árvore', 'arvore', 'níveis'] },
  { forma: 'mapa-coropletico', alternativas: ['mapa-de-bolhas', 'hexmap'], termos: ['estado', 'região', 'regiao', 'cidade', 'país', 'pais', 'onde', 'geogr'] },
  { forma: 'heatmap-calendario', alternativas: ['heatmap'], termos: ['dia da semana', 'hora', 'sazonal', 'calendário', 'calendario'] },
  { forma: 'kpi-com-sparkline', alternativas: ['number-flow', 'delta'], termos: ['quanto', 'total', 'número', 'numero', 'kpi', 'agora', 'hoje'] },
];

export function chartForQuestion(pergunta) {
  const p = ` ${pergunta.toLowerCase()} `;
  let melhor = null;
  for (const regra of PERGUNTAS) {
    const pontos = regra.termos.filter((t) => p.includes(t)).length;
    if (pontos && (!melhor || pontos > melhor.pontos)) melhor = { ...regra, pontos };
  }
  if (!melhor) return { forma: 'tabela-ordenada', alternativas: ['barra-horizontal-ordenada'], motivo: 'pergunta sem padrão reconhecido' };
  return { forma: melhor.forma, alternativas: melhor.alternativas, motivo: `termos reconhecidos: ${melhor.pontos}` };
}

// Drawing technique by points per series (chapter 17: ECharts measured at 2k, 50k and 200k).
export const LIMITES_DESENHO = { svg: 2000, canvas: 200000 };

export function renderTechnique(pontos) {
  if (pontos <= LIMITES_DESENHO.svg) return { tecnica: 'svg', bibliotecas: ['echarts (renderer svg)', '@observablehq/plot', 'recharts', 'd3 (peça anotada)'] };
  if (pontos <= LIMITES_DESENHO.canvas) return { tecnica: 'canvas', bibliotecas: ['echarts (renderer canvas)', 'uplot (série ao vivo)', 'lightweight-charts (candlestick)'] };
  return { tecnica: 'webgl-ou-progressivo', bibliotecas: ['echarts (progressive + large)', 'deck.gl', 'echarts-gl'], observacao: 'acima de 200 mil pontos por série: renderização progressiva, WebGL ou LTTB antes de desenhar' };
}

// Largest-Triangle-Three-Buckets downsampling: keeps the visual shape of a long series.
export function lttb(dados, alvo) {
  const n = dados.length;
  if (alvo >= n || alvo < 3) return dados.slice();
  const amostra = [dados[0]];
  const balde = (n - 2) / (alvo - 2);
  let a = 0;
  for (let i = 0; i < alvo - 2; i++) {
    const iniProx = Math.floor((i + 1) * balde) + 1;
    const fimProx = Math.min(Math.floor((i + 2) * balde) + 1, n);
    let mx = 0;
    let my = 0;
    for (let j = iniProx; j < fimProx; j++) {
      mx += dados[j][0];
      my += dados[j][1];
    }
    const cnt = Math.max(1, fimProx - iniProx);
    mx /= cnt;
    my /= cnt;
    const ini = Math.floor(i * balde) + 1;
    const fim = Math.floor((i + 1) * balde) + 1;
    let maxArea = -1;
    let escolhido = ini;
    for (let j = ini; j < fim; j++) {
      const area = Math.abs((dados[a][0] - mx) * (dados[j][1] - dados[a][1]) - (dados[a][0] - dados[j][0]) * (my - dados[a][1]));
      if (area > maxArea) {
        maxArea = area;
        escolhido = j;
      }
    }
    amostra.push(dados[escolhido]);
    a = escolhido;
  }
  amostra.push(dados[n - 1]);
  return amostra;
}

// Table strategy by row count (chapter 18).
export function tableStrategy({ linhas, edicao = false, pivo = false }) {
  if (pivo) return { estrategia: 'pivo-canvas', biblioteca: '@antv/s2', motivo: 'pivô de milhões de células em menos de 4 s' };
  if (edicao) return { estrategia: 'grade-com-formula', biblioteca: 'ag-grid-react', motivo: 'edição, fórmula e agrupamento' };
  if (linhas <= 2000) return { estrategia: 'tabela-nativa', biblioteca: '<table> com @tanstack/react-table para ordenar e filtrar' };
  if (linhas <= 100000) return { estrategia: 'virtualizar', biblioteca: '@tanstack/react-table + @tanstack/react-virtual', linhasNoDom: 60 };
  return { estrategia: 'canvas', biblioteca: '@glideapps/glide-data-grid', motivo: 'milhões de células desenhadas em canvas' };
}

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

// ECharts theme object built from a vivid palette (see cor-vibrante.mjs).
export function echartsTheme(paleta, { fonte = 'Inter Variable, system-ui, sans-serif' } = {}) {
  const escuro = paleta.fundo === 'escuro';
  const texto = escuro ? paleta.neutros[100].hex : paleta.neutros[900].hex;
  const grade = escuro ? paleta.neutros[800].hex : paleta.neutros[200].hex;
  const cores = [...paleta.acentos.map((a) => a.hex), paleta.primaria[400].hex, paleta.primaria[600].hex, paleta.primaria[300].hex];
  return {
    color: cores,
    backgroundColor: 'transparent',
    textStyle: { fontFamily: fonte, color: texto },
    title: { textStyle: { fontSize: 20, fontWeight: 800, color: texto } },
    legend: { textStyle: { color: texto }, icon: 'roundRect' },
    tooltip: { backgroundColor: escuro ? paleta.neutros[900].hex : '#ffffff', borderWidth: 0, textStyle: { color: texto }, extraCssText: 'backdrop-filter: blur(12px); border-radius: 12px;' },
    categoryAxis: { axisLine: { lineStyle: { color: grade } }, splitLine: { show: false }, axisLabel: { color: texto } },
    valueAxis: { axisLine: { show: false }, splitLine: { lineStyle: { color: grade, type: 'dashed' } }, axisLabel: { color: texto } },
    line: { smooth: 0.35, symbol: 'none', lineStyle: { width: 3 }, areaStyle: { opacity: 0.18 } },
    bar: { itemStyle: { borderRadius: [6, 6, 0, 0] } },
    animationDuration: 900,
    animationEasing: 'cubicOut',
  };
}
