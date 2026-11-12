// Tables and spreadsheets: the single table strategy by row count, spreadsheet tab templates,
// vivid conditional color scale, in-cell data bar and filter debounce.

import { vividColor } from '../fundamentos/paleta.mjs';

// The single table strategy (replaces three ladders that disagreed). Up to 300 rows: native table
// cut at 12 visible rows with its own scroll; up to 2000: native with content-visibility; up to
// 100k: virtualized; above: server slices for remote data or a canvas grid for local data.
// Editing goes to AG Grid and pivots to AntV S2; below 600 px the table becomes cards.
export function tableStrategy({ linhas, edicao = false, pivo = false, dadosLocais = false, larguraTela = 1280 }) {
  const forma = larguraTela < 600 ? 'cartoes' : 'tabela';
  if (pivo) return { estrategia: 'pivo-canvas', biblioteca: '@antv/s2', forma };
  if (edicao) return { estrategia: 'grade-com-formula', biblioteca: 'ag-grid-react', forma };
  if (linhas <= 300) return { estrategia: 'nativa-com-corte', biblioteca: '<table>', forma, linhasVisiveis: 12, maxHeightPx: 380 };
  if (linhas <= 2000) return { estrategia: 'nativa', biblioteca: '<table> com content-visibility e @tanstack/react-table', forma };
  if (linhas <= 100000) return { estrategia: 'virtualizada', biblioteca: '@tanstack/react-table + @tanstack/react-virtual', forma, linhasNoDom: 60 };
  return dadosLocais
    ? { estrategia: 'canvas', biblioteca: '@glideapps/glide-data-grid', forma }
    : { estrategia: 'fatias-do-servidor', biblioteca: 'paginação por cursor com @tanstack/react-query', forma };
}

// CSV export uses ';' as separator for Portuguese spreadsheets.
export const CSV_SEPARADOR = ';';

export const ABAS = {
  campanhas: ['Resumo', '<uma aba por canal>', 'Dicionário'],
  'palavras-chave': ['Keywords', 'Pontuação', 'Plano'],
  backlog: ['Backlog', 'Calendário', 'Capacidade'],
  'auditoria-on-page': ['Auditoria', 'Recomendações', 'Resumo'],
  'links-internos': ['Páginas', 'Links sugeridos', 'Resumo'],
  'decisao-ferramenta': ['Decisão', 'Critérios'],
};

// Three-point conditional color scale (min, mid, max) interpolated in OKLCH.
// Returns a function value -> { css, hex } and the CSS stops for a legend.
export function conditionalScale({ min, meio, max, matizes = [25, 75, 150], luz = 0.68, inverter = false }) {
  const [hMin, hMeio, hMax] = inverter ? [...matizes].reverse() : matizes;
  const meioV = meio ?? (min + max) / 2;
  const cor = (v) => {
    const x = Math.max(min, Math.min(max, v));
    const [a, b, t] = x <= meioV ? [hMin, hMeio, (x - min) / (meioV - min || 1)] : [hMeio, hMax, (x - meioV) / (max - meioV || 1)];
    const h = a + (b - a) * t;
    const c = vividColor(luz, h, 0.9);
    return { css: c.css, hex: c.hex };
  };
  return { cor, legenda: [cor(min).css, cor(meioV).css, cor(max).css] };
}

// Data bar: width percentage plus a gradient fill, for in-cell bars in HTML tables.
export function dataBar(valor, maximo, corCss = 'oklch(0.72 0.2 285)') {
  const pct = maximo > 0 ? Math.max(0, Math.min(100, (valor / maximo) * 100)) : 0;
  return { pct: Number(pct.toFixed(1)), css: `linear-gradient(90deg, ${corCss} ${pct}%, transparent ${pct}%)` };
}

// Table filter debounce and summary threshold: 120 ms after the last key; summary only for
// sections above 600 words; at most 2 levels of reveal.
export const FILTRO_TABELA_MS = 120;
