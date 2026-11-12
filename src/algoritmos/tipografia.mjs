// Fluid modular type scale using clamp(), between a mobile and a desktop viewport.

export const RAZOES = {
  'segunda-menor': 1.067,
  'segunda-maior': 1.125,
  'terca-menor': 1.2,
  'terca-maior': 1.25,
  'quarta-justa': 1.333,
  'quinta-justa': 1.5,
};

export function fluidScale({
  base = [16, 18],
  razao = ['terca-menor', 'terca-maior'],
  viewport = [390, 1280],
  passos = [-2, -1, 0, 1, 2, 3, 4, 5],
  minimo = 12,
} = {}) {
  const [rMin, rMax] = razao.map((r) => (typeof r === 'number' ? r : RAZOES[r]));
  if (!rMin || !rMax) throw new Error('Razão tipográfica desconhecida');
  const [vMin, vMax] = viewport;
  return passos.map((passo) => {
    const pMin = Math.max(minimo, base[0] * rMin ** passo);
    const pMax = Math.max(minimo, base[1] * rMax ** passo);
    const inclinacao = (pMax - pMin) / (vMax - vMin);
    const interceptoRem = (pMin - inclinacao * vMin) / 16;
    const vw = inclinacao * 100;
    const r = (n) => Number(n.toFixed(4));
    return {
      passo,
      minPx: Number(pMin.toFixed(2)),
      maxPx: Number(pMax.toFixed(2)),
      css: `clamp(${r(pMin / 16)}rem, ${r(interceptoRem)}rem + ${r(vw)}vw, ${r(pMax / 16)}rem)`,
    };
  });
}

// Line-height that tightens as size grows; keeps body text near 1.5.
export function lineHeightFor(px) {
  return Number(Math.min(1.6, Math.max(1.1, 1.75 - px / 64)).toFixed(2));
}
