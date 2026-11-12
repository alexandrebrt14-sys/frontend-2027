// Layout grids: dense dashboard bento packed on 12 columns with a density score, and the card grid
// that follows the container width.

export const PEGADAS = {
  kpi: [2, 1],
  'kpi-sparkline': [3, 1],
  'kpi-hero': [4, 2],
  grafico: [6, 3],
  'grafico-largo': [8, 3],
  'grafico-alto': [4, 4],
  'small-multiples': [12, 3],
  tabela: [6, 4],
  'tabela-larga': [12, 4],
  mapa: [6, 4],
  heatmap: [6, 3],
  lista: [3, 3],
  feed: [3, 4],
};

// Greedy skyline packing: tiles sorted by priority fill the first free slot, top-left first,
// so the most important numbers land where the eye starts (Z and F reading patterns).
export function bentoLayout(itens, { colunas = 12, larguraTela = 1440 } = {}) {
  const fator = larguraTela < 768 ? 'celular' : larguraTela < 1200 ? 'tablet' : 'desktop';
  const cols = fator === 'celular' ? 4 : fator === 'tablet' ? 8 : colunas;
  const ordenados = [...itens].map((it, i) => ({ ...it, _i: i })).sort((a, b) => (b.prioridade ?? 0) - (a.prioridade ?? 0) || a._i - b._i);
  const ocupado = [];
  const livre = (x, y, w, h) => {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (ocupado[yy]?.[xx]) return false;
    return true;
  };
  const marcar = (x, y, w, h) => {
    for (let yy = y; yy < y + h; yy++) {
      ocupado[yy] ??= [];
      for (let xx = x; xx < x + w; xx++) ocupado[yy][xx] = true;
    }
  };
  const posicoes = [];
  for (const it of ordenados) {
    const [w0, h] = it.pegada ?? PEGADAS[it.tipo] ?? [3, 2];
    const w = Math.min(cols, fator === 'celular' ? Math.max(2, Math.ceil((w0 / colunas) * cols * 1.5)) : Math.ceil((w0 / colunas) * cols));
    let colocado = false;
    for (let y = 0; !colocado; y++) {
      for (let x = 0; x + w <= cols; x++) {
        if (livre(x, y, w, h)) {
          marcar(x, y, w, h);
          posicoes.push({ id: it.id, tipo: it.tipo, coluna: x + 1, linha: y + 1, largura: w, altura: h });
          colocado = true;
          break;
        }
      }
    }
  }
  const linhas = ocupado.length;
  const celulas = posicoes.reduce((s, p) => s + p.largura * p.altura, 0);
  return { colunas: cols, linhas, preenchimento: Number((celulas / (cols * linhas)).toFixed(2)), posicoes };
}

export function bentoCss(layout, { seletor = '.painel', alturaLinha = 88, vao = 12 } = {}) {
  const regras = layout.posicoes.map((p) => `${seletor} [data-id="${p.id}"] { grid-column: ${p.coluna} / span ${p.largura}; grid-row: ${p.linha} / span ${p.altura}; }`);
  return `${seletor} {\n  display: grid;\n  grid-template-columns: repeat(${layout.colunas}, minmax(0, 1fr));\n  grid-auto-rows: ${alturaLinha}px;\n  gap: ${vao}px;\n}\n${regras.join('\n')}\n`;
}

// Markup that honors the CSS contract of bentoCss: one child per tile with the data-id the rules
// target, in reading order (row, then column). `render(item)` returns the inner HTML of each tile.
// Using this instead of hand-written grid-area names is what keeps the tiles from collapsing onto
// each other when the names and the CSS drift apart.
export function bentoHtml(layout, render, { tag = 'ul', classe = 'painel', filho } = {}) {
  const item = filho ?? (tag === 'ul' || tag === 'ol' ? 'li' : 'div');
  const ordem = [...layout.posicoes].sort((a, b) => a.linha - b.linha || a.coluna - b.coluna);
  const filhos = ordem.map((p) => `  <${item} data-id="${p.id}">${render(p)}</${item}>`);
  return `<${tag} class="${classe}">\n${filhos.join('\n')}\n</${tag}>`;
}

// Data marks a tile type typically carries (a KPI with sparkline: 1 number + ~30 points).
const MARCAS = { kpi: 2, 'kpi-sparkline': 32, 'kpi-hero': 40, grafico: 120, 'grafico-largo': 200, 'grafico-alto': 120, 'small-multiples': 480, tabela: 160, 'tabela-larga': 320, mapa: 300, heatmap: 365, lista: 20, feed: 24 };

// Density: marks per 1000 px² in the first viewport. Exuberant dashboards aim for >= 0.25.
export function densityScore(layout, { larguraTela = 1440, alturaTela = 900, alturaLinha = 88, vao = 12 } = {}) {
  const linhasVisiveis = Math.floor(alturaTela / (alturaLinha + vao));
  const visiveis = layout.posicoes.filter((p) => p.linha <= linhasVisiveis);
  const marcas = visiveis.reduce((s, p) => s + (MARCAS[p.tipo] ?? 20), 0);
  const indice = marcas / ((larguraTela * alturaTela) / 1000);
  const numeros = visiveis.filter((p) => p.tipo.startsWith('kpi')).length;
  return {
    marcasNaDobra: marcas,
    numerosNaDobra: numeros,
    indice: Number(indice.toFixed(3)),
    nivel: indice >= 0.4 ? 'denso-maximo' : indice >= 0.25 ? 'denso' : indice >= 0.12 ? 'medio' : 'rarefeito',
  };
}

// Container bento (dense sites workshop): 6 columns with cards of 2 and a highlight of 4;
// up to 640 px of container, 2 columns (highlight 2); up to 400 px, 1 column.
export function containerBento(larguraConteiner) {
  if (larguraConteiner <= 400) return { colunas: 1, cartao: 1, destaque: 1 };
  if (larguraConteiner <= 640) return { colunas: 2, cartao: 1, destaque: 2 };
  return { colunas: 6, cartao: 2, destaque: 4 };
}
