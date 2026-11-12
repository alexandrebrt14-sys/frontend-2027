// Vivid color for the "exuberante" profile: max-chroma scales, hue harmonies, mesh gradients and glow.
// Pure functions; every color is emitted as OKLCH CSS plus an sRGB hex fallback.
import { inSrgbGamut, oklchToHex } from './cor.mjs';

const r3 = (n) => Number(n.toFixed(3));

// Largest chroma that still fits sRGB for a given lightness and hue (bisection).
export function maxChroma(L, h, teto = 0.4) {
  let lo = 0;
  let hi = teto;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inSrgbGamut(L, mid, h)) lo = mid;
    else hi = mid;
  }
  return lo;
}

export function oklchCss(L, C, h, alfa) {
  const base = `${r3(L)} ${r3(C)} ${Math.round(((h % 360) + 360) % 360)}`;
  return alfa === undefined ? `oklch(${base})` : `oklch(${base} / ${alfa})`;
}

export function vividColor(L, h, intensidade = 0.95) {
  const C = maxChroma(L, h) * intensidade;
  return { L: r3(L), C: r3(C), h: Math.round(h), css: oklchCss(L, C, h), hex: oklchToHex(L, C, h) };
}

const PASSOS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const LUZ = [0.97, 0.93, 0.87, 0.8, 0.72, 0.64, 0.56, 0.48, 0.4, 0.31, 0.23];

// Tonal scale pushed to the gamut edge at every step. Hue drifts slightly toward warm in the
// light end and cool in the dark end, which reads richer than a flat-hue ramp.
export function vividScale(matiz, { intensidade = 0.95, deriva = 8 } = {}) {
  const escala = {};
  PASSOS.forEach((passo, i) => {
    const t = i / (PASSOS.length - 1);
    const h = matiz + deriva * (0.5 - t);
    escala[passo] = vividColor(LUZ[i], h, intensidade);
  });
  return escala;
}

export const ESQUEMAS = {
  complementar: [0, 180],
  'complementar-dividido': [0, 150, 210],
  triade: [0, 120, 240],
  tetrade: [0, 90, 180, 270],
  analoga: [0, 30, 60],
  'analoga-ampla': [0, 40, 80, 120],
  neon: [0, 165, 300],
};

export function harmony(matiz, esquema = 'triade') {
  const deslocamentos = ESQUEMAS[esquema];
  if (!deslocamentos) throw new Error(`Esquema desconhecido: ${esquema}`);
  return deslocamentos.map((d) => (matiz + d) % 360);
}

// Full vivid palette: primary scale, accents at mid lightness, tinted neutrals and gradients.
export function vividPalette({ matiz = 285, esquema = 'triade', fundo = 'escuro' } = {}) {
  const matizes = harmony(matiz, esquema);
  const primaria = vividScale(matizes[0]);
  const acentos = matizes.map((h) => vividColor(fundo === 'escuro' ? 0.72 : 0.6, h));
  // Neutrals keep a whisper of the primary hue so the gray never looks dead.
  const neutros = {};
  PASSOS.forEach((passo, i) => {
    const C = 0.012 + 0.01 * Math.sin(Math.PI * (i / (PASSOS.length - 1)));
    neutros[passo] = { css: oklchCss(LUZ[i], C, matizes[0]), hex: oklchToHex(LUZ[i], C, matizes[0]) };
  });
  const superficie = fundo === 'escuro' ? neutros[950] : neutros[50];
  return {
    matizes,
    esquema,
    fundo,
    primaria,
    acentos,
    neutros,
    superficie,
    gradientes: {
      linear: linearGradient(acentos.map((a) => a.css), 135),
      conico: `conic-gradient(from 180deg at 50% 50%, ${[...acentos, acentos[0]].map((a) => a.css).join(', ')})`,
      malha: meshGradient(acentos.map((a) => a.css), { base: superficie.css }),
      texto: `${linearGradient(acentos.map((a) => a.css), 90)}`,
    },
  };
}

export function linearGradient(cores, angulo = 135) {
  return `linear-gradient(${angulo}deg in oklch, ${cores.join(', ')})`;
}

// Deterministic PRNG so the same seed always yields the same mesh.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// "Mesh" gradient approximated by stacked radial gradients over a base color.
export function meshGradient(cores, { semente = 7, base = 'oklch(0.2 0.02 285)', raio = 55 } = {}) {
  const rnd = mulberry32(semente);
  const camadas = cores.map((cor) => {
    const x = Math.round(10 + rnd() * 80);
    const y = Math.round(10 + rnd() * 80);
    return `radial-gradient(at ${x}% ${y}%, ${cor} 0px, transparent ${raio}%)`;
  });
  return `${camadas.join(', ')}, ${base}`;
}

// Layered colored glow; intensity 1 is a soft halo, 3 is neon.
export function glow(corCss, intensidade = 2) {
  const n = Math.max(1, Math.min(4, Math.round(intensidade)));
  const camadas = [];
  for (let i = 1; i <= n; i++) camadas.push(`0 0 ${8 * i * i}px color-mix(in oklch, ${corCss} ${Math.round(70 / i)}%, transparent)`);
  return camadas.join(', ');
}

// Emits CSS custom properties for the whole palette (light or dark surface).
export function vividPaletteToCss(paleta, prefixo = 'cor') {
  const linhas = [];
  for (const [passo, c] of Object.entries(paleta.primaria)) linhas.push(`  --${prefixo}-primaria-${passo}: ${c.css};`);
  paleta.acentos.forEach((c, i) => linhas.push(`  --${prefixo}-acento-${i + 1}: ${c.css};`));
  for (const [passo, c] of Object.entries(paleta.neutros)) linhas.push(`  --${prefixo}-neutro-${passo}: ${c.css};`);
  linhas.push(`  --${prefixo}-superficie: ${paleta.superficie.css};`);
  linhas.push(`  --gradiente-linear: ${paleta.gradientes.linear};`);
  linhas.push(`  --gradiente-conico: ${paleta.gradientes.conico};`);
  linhas.push(`  --gradiente-malha: ${paleta.gradientes.malha};`);
  linhas.push(`  --brilho-primario: ${glow(paleta.acentos[0].css, 2)};`);
  return `:root {\n${linhas.join('\n')}\n}\n`;
}
