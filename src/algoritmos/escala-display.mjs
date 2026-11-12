// Display typography for the "exuberante" profile: dramatic ratios, giant hero sizes,
// tight tracking that grows with size, and the size contrast score between hero and body.

export const RAZOES_DRAMATICAS = {
  'quinta-justa': 1.5,
  'sexta-menor': 1.6,
  aurea: 1.618,
  'sexta-maior': 1.667,
  oitava: 2,
};

const r4 = (n) => Number(n.toFixed(4));

// Fluid clamp() from px at the small viewport to px at the large one.
export function fluidClamp(minPx, maxPx, [vMin, vMax] = [390, 1440]) {
  const inclinacao = (maxPx - minPx) / (vMax - vMin);
  const intercepto = (minPx - inclinacao * vMin) / 16;
  return `clamp(${r4(minPx / 16)}rem, ${r4(intercepto)}rem + ${r4(inclinacao * 100)}vw, ${r4(maxPx / 16)}rem)`;
}

// Steps from body (0) up to hero. On desktop the hero lands near heroMaxPx; on mobile it is
// scaled to fit the narrow viewport but keeps at least 5x the body size.
export function displayScale({
  corpo = [16, 18],
  razao = 'aurea',
  passos = 6,
  heroMaxPx = 168,
  viewport = [390, 1440],
} = {}) {
  const k = typeof razao === 'number' ? razao : RAZOES_DRAMATICAS[razao];
  if (!k) throw new Error('Razão desconhecida');
  const nomes = ['corpo', 'lead', 'h4', 'h3', 'h2', 'h1', 'display', 'hero', 'mega'];
  const saida = [];
  for (let i = 0; i <= passos; i++) {
    let maxPx = corpo[1] * k ** i;
    let minPx = corpo[0] * Math.max(1.2, k * 0.8) ** i;
    if (i === passos) {
      maxPx = Math.max(maxPx, heroMaxPx);
      minPx = Math.max(minPx, corpo[0] * 5);
    }
    // Steps below the hero stay at most 62% of it, so the hero always stands alone.
    maxPx = Math.min(maxPx, i === passos ? heroMaxPx : heroMaxPx * 0.62);
    minPx = Math.min(minPx, viewport[0] * 0.24);
    saida.push({
      passo: i,
      nome: i === passos ? 'hero' : nomes[i] ?? `nivel-${i}`,
      minPx: Number(minPx.toFixed(1)),
      maxPx: Number(maxPx.toFixed(1)),
      css: fluidClamp(minPx, maxPx, viewport),
      entrelinha: lineHeightDisplay(maxPx),
      espacamento: trackingFor(maxPx),
      peso: weightFor(maxPx),
    });
  }
  return saida;
}

// Big type wants tight leading: 1.5 at body size down to 0.88 at 160 px and above.
export function lineHeightDisplay(px) {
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

// Size contrast between the largest heading and the body. The exuberant profile wants >= 6.
export function sizeContrast(heroPx, corpoPx = 18) {
  const razao = heroPx / corpoPx;
  const nivel = razao >= 8 ? 'dramatico' : razao >= 6 ? 'potente' : razao >= 4 ? 'moderado' : 'timido';
  return { razao: Number(razao.toFixed(2)), nivel };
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
