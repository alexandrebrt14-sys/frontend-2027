// Charts: form from the question, drawing technique from volume, series reduction (LTTB and min/max),
// marks per pixel, series budget per form, stack or matrix, axis check and the ECharts theme.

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

// Min/max aggregation (dense series workshop): first, min, max and last of each block, in index
// order; the displayed peak equals the original peak.
export function minMaxAggregate(serie, bloco = 50) {
  const saida = [];
  for (let i = 0; i < serie.length; i += bloco) {
    const fatia = serie.slice(i, i + bloco).map((y, k) => [i + k, y]);
    const escolhidos = new Map();
    const porY = [...fatia].sort((a, b) => a[1] - b[1]);
    for (const p of [fatia[0], porY[0], porY[porY.length - 1], fatia[fatia.length - 1]]) escolhidos.set(p[0], p);
    saida.push(...[...escolhidos.values()].sort((a, b) => a[0] - b[0]));
  }
  return saida;
}

// Marks per pixel (section "Marcas por pixel").
export function marksPerPixel(forma, { marcas, larguraPx }) {
  if (forma === 'linha') return { ok: marcas <= larguraPx, sugestao: marcas > larguraPx ? 'agregue por extremos até 1 ponto por pixel' : null };
  if (forma === 'barra') {
    const largura = (larguraPx - 2 * (marcas - 1)) / marcas;
    if (marcas > 60 || largura < 3) return { ok: false, sugestao: 'acima de cerca de 60 barras, ou abaixo de 3 px por barra, vire linha ou histograma' };
    return { ok: true, larguraBarraPx: Number(largura.toFixed(1)) };
  }
  if (forma === 'dispersao') return { ok: true, marcadorMinPx: 8, modoLarge: marcas > 2000 };
  return { ok: true };
}

// Series budget per form (sections "Como escolher um gráfico" and catalog).
export const ORCAMENTO_FORMA = {
  'series-com-legenda': 4,
  'series-com-rotulo-direto': 5,
  'series-com-marcador': 8,
  barras: 15,
  'barras-por-grupo': 3,
  degraus: 8,
  fatias: 3,
  retas: 8,
  anotacoes: 4,
  'camadas-empilhadas': 5,
};

export function formBudgetCheck(contagem) {
  const excessos = Object.entries(contagem).filter(([k, v]) => ORCAMENTO_FORMA[k] !== undefined && v > ORCAMENTO_FORMA[k]).map(([k, v]) => `${k}: ${v} (teto ${ORCAMENTO_FORMA[k]})`);
  return { ok: !excessos.length, excessos };
}

// When a stack becomes a small-multiples matrix (section "Somar e empilhar sem enganar").
export function stackOrMatrix({ camadas, cruzam = false, menorSegmentoPx = 10, pergunta = '' }) {
  const motivos = [];
  if (camadas > 5) motivos.push('mais de 5 camadas');
  if (cruzam) motivos.push('camadas que se cruzam');
  if (menorSegmentoPx < 2) motivos.push('segmento menor que 2 px');
  if (/qual cresceu mais|qual subiu mais/i.test(pergunta)) motivos.push('a pergunta compara crescimento');
  return motivos.length ? { forma: 'matriz-small-multiples', motivos } : { forma: 'pilha', ordem: 'maior e mais estável embaixo, "Outros" no topo, cor pela entidade' };
}

// Axis check (section "Título, eixo e escala"): bars and areas start at zero; dual, inverted and
// irregular time axes are rejected, except the Pareto cumulative axis.
export function axisCheck({ forma, minEixo = 0, eixoDuplo = false, invertido = false, tempoIrregular = false, pareto = false }) {
  const problemas = [];
  if ((forma === 'barra' || forma === 'area') && minEixo !== 0) problemas.push('barra e área partem de zero');
  if (eixoDuplo && !pareto) problemas.push('eixo duplo');
  if (invertido) problemas.push('eixo invertido');
  if (tempoIrregular) problemas.push('tempo com espaçamento irregular');
  return { ok: !problemas.length, problemas };
}

// ECharts theme object built from a vivid palette (see fundamentos/paleta.mjs).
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
