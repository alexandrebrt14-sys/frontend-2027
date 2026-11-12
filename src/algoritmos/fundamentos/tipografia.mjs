// Typography: one ratio table, one fluid clamp, the body scale and the dramatic display scale,
// with line height, tracking and weight that follow the size.

// Modular ratios, from quiet body scales to dramatic display scales.
export const RAZOES = {
  'segunda-menor': 1.067,
  'segunda-maior': 1.125,
  'terca-menor': 1.2,
  'terca-maior': 1.25,
  'quarta-justa': 1.333,
  'quinta-justa': 1.5,
  'sexta-menor': 1.6,
  aurea: 1.618,
  'sexta-maior': 1.667,
  oitava: 2,
};

const r4 = (n) => Number(n.toFixed(4));
const razao = (r) => {
  const k = typeof r === 'number' ? r : RAZOES[r];
  if (!k) throw new Error(`Razão tipográfica desconhecida: ${r}`);
  return k;
};

// clamp() that goes from minPx at the small viewport to maxPx at the large one.
export function fluidClamp(minPx, maxPx, [vMin, vMax] = [390, 1440]) {
  const inclinacao = (maxPx - minPx) / (vMax - vMin);
  const intercepto = (minPx - inclinacao * vMin) / 16;
  return `clamp(${r4(minPx / 16)}rem, ${r4(intercepto)}rem + ${r4(inclinacao * 100)}vw, ${r4(maxPx / 16)}rem)`;
}

// Line height that tightens as size grows: 1.5 at body size down to 0.88 at about 160 px.
export function lineHeightFor(px) {
  return Number(Math.max(0.88, Math.min(1.5, 1.62 - px * 0.0046)).toFixed(2));
}

// Negative tracking grows with size: 0 at 16 px, about -0.045em at 160 px.
export function trackingFor(px) {
  const em = px <= 16 ? 0 : -Math.min(0.05, ((px - 16) / 144) * 0.045);
  return `${Number(em.toFixed(3))}em`;
}

// Variable-font weight: heavier as the size grows, capped at 900.
export function weightFor(px) {
  return Math.min(900, Math.round((400 + Math.log2(Math.max(1, px / 16)) * 160) / 10) * 10);
}

// Body scale for reading pages: two ratios between a mobile and a desktop viewport.
export function fluidScale({
  base = [16, 18],
  razao: razoes = ['terca-menor', 'terca-maior'],
  viewport = [390, 1280],
  passos = [-2, -1, 0, 1, 2, 3, 4, 5],
  minimo = 12,
} = {}) {
  const [rMin, rMax] = razoes.map(razao);
  return passos.map((passo) => {
    const minPx = Math.max(minimo, base[0] * rMin ** passo);
    const maxPx = Math.max(minimo, base[1] * rMax ** passo);
    return { passo, minPx: Number(minPx.toFixed(2)), maxPx: Number(maxPx.toFixed(2)), css: fluidClamp(minPx, maxPx, viewport) };
  });
}

// Display scale for the exuberant profile: the hero reaches heroMaxPx on desktop and keeps at least
// 5x the body on mobile; the other steps stay at most 62% of the hero so it always stands alone.
export function displayScale({ corpo = [16, 18], razao: r = 'aurea', passos = 6, heroMaxPx = 168, viewport = [390, 1440] } = {}) {
  const k = razao(r);
  const nomes = ['corpo', 'lead', 'h4', 'h3', 'h2', 'h1', 'display', 'mega'];
  const saida = [];
  for (let i = 0; i <= passos; i++) {
    let maxPx = corpo[1] * k ** i;
    let minPx = corpo[0] * Math.max(1.2, k * 0.8) ** i;
    if (i === passos) {
      maxPx = Math.max(maxPx, heroMaxPx);
      minPx = Math.max(minPx, corpo[0] * 5);
    }
    maxPx = Math.min(maxPx, i === passos ? heroMaxPx : heroMaxPx * 0.62);
    minPx = Math.min(minPx, viewport[0] * 0.24);
    saida.push({
      passo: i,
      nome: i === passos ? 'hero' : nomes[i] ?? `nivel-${i}`,
      minPx: Number(minPx.toFixed(1)),
      maxPx: Number(maxPx.toFixed(1)),
      css: fluidClamp(minPx, maxPx, viewport),
      entrelinha: lineHeightFor(maxPx),
      espacamento: trackingFor(maxPx),
      peso: weightFor(maxPx),
    });
  }
  return saida;
}

// Size contrast between the largest heading and the body. The exuberant profile wants 6 or more.
export function sizeContrast(heroPx, corpoPx = 18) {
  const r = heroPx / corpoPx;
  const nivel = r >= 8 ? 'dramatico' : r >= 6 ? 'potente' : r >= 4 ? 'moderado' : 'timido';
  return { razao: Number(r.toFixed(2)), nivel };
}

export function displayScaleToCss(escala, prefixo = 'texto') {
  const linhas = escala.flatMap((e) => [
    `  --${prefixo}-${e.nome}: ${e.css};`,
    `  --${prefixo}-${e.nome}-entrelinha: ${e.entrelinha};`,
    `  --${prefixo}-${e.nome}-espacamento: ${e.espacamento};`,
    `  --${prefixo}-${e.nome}-peso: ${e.peso};`,
  ]);
  return `:root {\n${linhas.join('\n')}\n}\n`;
}
