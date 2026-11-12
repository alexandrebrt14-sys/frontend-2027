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

// Display scale. Two types: 'heroi' (a one-line piece of up to 3 words: the hero reaches heroMaxPx
// on desktop and keeps at least 5x the body on mobile) and 'leitura' (a page people read: the title
// stays inside the references' range, 48 to 96 px, and no other step passes 48 px, so no heading
// wraps past two lines in a column of 60 to 75 characters). The column width, when given, caps the
// hero at a quarter of it. The other steps stay at most 62% of the hero so it always stands alone.
export function displayScale({ corpo = [16, 18], razao: r = 'aurea', passos = 6, heroMaxPx, viewport = [390, 1440], tipo = 'heroi', coluna } = {}) {
  const k = razao(r);
  const nomes = ['corpo', 'lead', 'h4', 'h3', 'h2', 'h1', 'display', 'mega'];
  const leitura = tipo === 'leitura';
  let teto = heroMaxPx ?? (leitura ? 96 : 168);
  if (leitura) teto = Math.min(Math.max(teto, 48), 96);
  if (coluna) teto = Math.min(teto, Math.round(coluna / 4));
  const tetoOutros = leitura ? Math.min(48, teto * 0.62) : teto * 0.62;
  const saida = [];
  for (let i = 0; i <= passos; i++) {
    let maxPx = corpo[1] * k ** i;
    let minPx = corpo[0] * Math.max(1.2, k * 0.8) ** i;
    if (i === passos) {
      maxPx = Math.max(maxPx, teto);
      minPx = Math.max(minPx, corpo[0] * (leitura ? 2.2 : 5));
    }
    maxPx = Math.min(maxPx, i === passos ? teto : tetoOutros);
    minPx = Math.min(minPx, viewport[0] * (leitura ? 0.11 : 0.24), maxPx);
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

// Brand type: a system font alone is never the answer (the references all carry their own family).
// Open families that ship as variable fonts through @fontsource-variable, with the tone each lends.
export const FONTES_DISPLAY = [
  { familia: 'Inter Variable', pacote: '@fontsource-variable/inter', tom: 'produto', eixo: 'wght', ousadia: 1, nota: 'neutra e precisa; nunca sozinha: pareie com uma display ou uma serif' },
  { familia: 'Geist', pacote: 'geist', tom: 'tecnologico', eixo: 'wght', ousadia: 1, nota: 'a família da Vercel, com Geist Mono para números e código' },
  { familia: 'Manrope Variable', pacote: '@fontsource-variable/manrope', tom: 'produto', eixo: 'wght', ousadia: 2, nota: 'geométrica suave, boa em títulos médios (Supabase)' },
  { familia: 'Sora Variable', pacote: '@fontsource-variable/sora', tom: 'tecnologico', eixo: 'wght', ousadia: 2, nota: 'display geométrica com personalidade em pesos altos' },
  { familia: 'Space Grotesk Variable', pacote: '@fontsource-variable/space-grotesk', tom: 'tecnologico', eixo: 'wght', ousadia: 3, nota: 'grotesca com caráter; títulos curtos e números' },
  { familia: 'Bricolage Grotesque Variable', pacote: '@fontsource-variable/bricolage-grotesque', tom: 'editorial', eixo: 'opsz, wdth, wght', ousadia: 3, nota: 'eixo de largura e tamanho óptico: um herói condensado e um corpo aberto na mesma família' },
  { familia: 'Newsreader Variable', pacote: '@fontsource-variable/newsreader', tom: 'editorial', eixo: 'opsz, wght', ousadia: 2, nota: 'serif editorial com tamanho óptico; herói serif com texto em sans (o par da Anthropic)' },
  { familia: 'Instrument Serif', pacote: '@fontsource/instrument-serif', tom: 'editorial', eixo: 'nenhum', ousadia: 3, nota: 'serif de display elegante, só para títulos' },
  { familia: 'Fraunces Variable', pacote: '@fontsource-variable/fraunces', tom: 'editorial', eixo: 'opsz, wght, SOFT, WONK', ousadia: 3, nota: 'serif com eixos de maciez e caráter: ousadia alta' },
  { familia: 'JetBrains Mono Variable', pacote: '@fontsource-variable/jetbrains-mono', tom: 'mono', eixo: 'wght', ousadia: 1, nota: 'mono para código e números tabulares' },
];

// Chooses a display family, a text family and a mono family by tone and boldness. Families already
// available in the project (`disponiveis`, e.g. the host's self-hosted fonts) win when they fit the
// tone, so the page loads nothing new. Inter alone never comes back: it always gets a display partner.
export function fontPairing({ tom = 'tecnologico', ousadia = 2, disponiveis = [] } = {}) {
  const nivel = Math.min(3, Math.max(1, ousadia));
  const temLocal = (nome) => disponiveis.some((d) => d.toLowerCase().replace(/ variable$/, '') === nome.toLowerCase().replace(/ variable$/, ''));
  const candidatasDisplay = FONTES_DISPLAY.filter((f) => f.tom === tom && f.tom !== 'mono' && f.ousadia <= nivel);
  const display = candidatasDisplay.find((f) => temLocal(f.familia)) ?? [...candidatasDisplay].sort((a, b) => b.ousadia - a.ousadia)[0] ?? FONTES_DISPLAY.find((f) => f.familia === 'Sora Variable');
  const textoCandidatas = FONTES_DISPLAY.filter((f) => f.tom === 'produto' && f.familia !== display.familia);
  const texto = textoCandidatas.find((f) => temLocal(f.familia)) ?? textoCandidatas[0];
  const mono = FONTES_DISPLAY.find((f) => f.tom === 'mono');
  const carregar = [display, texto, mono].filter((f) => !temLocal(f.familia)).map((f) => f.pacote);
  return {
    display: display.familia,
    texto: texto.familia,
    mono: mono.familia,
    carregar,
    css: `--fonte-display: "${display.familia}", ${tom === 'editorial' ? 'Georgia, serif' : 'system-ui, sans-serif'};\n--fonte-texto: "${texto.familia}", system-ui, sans-serif;\n--fonte-mono: "${mono.familia}", ui-monospace, monospace;`,
    motivo: `${display.familia} para títulos (${display.nota}); ${texto.familia} para texto; ${mono.familia} para código e números. ${carregar.length ? `Instale: ${carregar.join(', ')}.` : 'Tudo já disponível no projeto.'}`,
  };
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
