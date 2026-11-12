// Palettes: tonal and vivid scales, harmonies, gradients and glow, categorical series, status and series hues,
// neighbor distance check and the gallery palette. Every color comes out as OKLCH CSS and hex.

import { oklchToHex, contrastRatio, maxChroma, oklchCss, deltaEOK, hexToRgb, rgbToHex } from './cor.mjs';

const r3 = (n) => Number(n.toFixed(3));

const PASSOS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

// Lightness per step; chroma peaks mid-scale and tapers at the ends.
const LUZ = [0.975, 0.94, 0.88, 0.8, 0.71, 0.62, 0.53, 0.45, 0.37, 0.29, 0.22];

export function tonalScale(matiz, cromaMax = 0.16) {
  const escala = {};
  PASSOS.forEach((passo, i) => {
    const t = i / (PASSOS.length - 1);
    const croma = cromaMax * Math.sin(Math.PI * (0.15 + 0.7 * t));
    escala[passo] = oklchToHex(LUZ[i], croma, matiz);
  });
  return escala;
}

// Categorical series: hues spread by golden angle, same lightness, checked against background.
export function categoricalSeries(n, fundo = '#ffffff', { luz = 0.58, croma = 0.14, inicio = 250, alvo = 3 } = {}) {
  const series = [];
  for (let i = 0; i < n; i++) {
    const matiz = (inicio + i * 137.508) % 360;
    let L = luz;
    let cor = oklchToHex(L, croma, matiz);
    const escuro = contrastRatio(fundo, '#000000') < contrastRatio(fundo, '#ffffff');
    for (let k = 0; k < 20 && contrastRatio(cor, fundo) < alvo; k++) {
      L += escuro ? 0.02 : -0.02;
      cor = oklchToHex(L, croma, matiz);
    }
    series.push({ cor, matiz: Math.round(matiz), razao: Number(contrastRatio(cor, fundo).toFixed(2)) });
  }
  return series;
}

export function paletteToCss(nome, escala) {
  const linhas = Object.entries(escala).map(([passo, hex]) => `  --${nome}-${passo}: ${hex};`);
  return `:root {\n${linhas.join('\n')}\n}\n`;
}

export function vividColor(L, h, intensidade = 0.95) {
  const C = maxChroma(L, h) * intensidade;
  return { L: r3(L), C: r3(C), h: Math.round(h), css: oklchCss(L, C, h), hex: oklchToHex(L, C, h) };
}

const PASSOS_VIVOS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

const LUZ_VIVA = [0.97, 0.93, 0.87, 0.8, 0.72, 0.64, 0.56, 0.48, 0.4, 0.31, 0.23];

// Tonal scale pushed to the gamut edge at every step. Hue drifts slightly toward warm in the
// light end and cool in the dark end, which reads richer than a flat-hue ramp.
export function vividScale(matiz, { intensidade = 0.95, deriva = 8 } = {}) {
  const escala = {};
  PASSOS_VIVOS.forEach((passo, i) => {
    const t = i / (PASSOS_VIVOS.length - 1);
    const h = matiz + deriva * (0.5 - t);
    escala[passo] = vividColor(LUZ_VIVA[i], h, intensidade);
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
  PASSOS_VIVOS.forEach((passo, i) => {
    const C = 0.012 + 0.01 * Math.sin(Math.PI * (i / (PASSOS_VIVOS.length - 1)));
    neutros[passo] = { css: oklchCss(LUZ_VIVA[i], C, matizes[0]), hex: oklchToHex(LUZ_VIVA[i], C, matizes[0]) };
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

// Neighbor check (sections "Gere e valide a sua própria paleta" and "A paleta categórica de oito"):
// floor 0.15 between neighbors, alert below 0.1.
export function paletteNeighbors(cores, { piso = 0.15, alerta = 0.1 } = {}) {
  const pares = [];
  for (let i = 0; i < cores.length - 1; i++) {
    const d = Number(deltaEOK(cores[i], cores[i + 1]).toFixed(3));
    pares.push({ de: cores[i], para: cores[i + 1], distancia: d, nivel: d < alerta ? 'alerta' : d < piso ? 'abaixo-do-piso' : 'ok' });
  }
  return { ok: pares.every((p) => p.nivel === 'ok'), pares };
}

// Four semantic states used across sheets and boards (success, warning, info, danger),
// pushed to the gamut edge for the exuberant profile.
export function statusPalette({ fundo = 'escuro' } = {}) {
  const L = fundo === 'escuro' ? 0.74 : 0.6;
  const papel = { sucesso: 150, alerta: 75, info: 245, perigo: 25 };
  return Object.fromEntries(Object.entries(papel).map(([k, h]) => [k, vividColor(L, h)]));
}

// Series identity (extension of chapter 23): same grid, type and title animation; only the hue
// changes, 45 degrees apart in OKLCH.
export function seriesHues(n, matizInicial = 285, passo = 45) {
  return Array.from({ length: n }, (_, i) => {
    const h = (matizInicial + passo * i) % 360;
    return { item: i + 1, matiz: h, css: `oklch(0.72 0.19 ${h})` };
  });
}

// Gallery palette (chapter 12): blueprint navy and grid, status colors used by roadmap and funnel.
export const PALETA_GALERIA = {
  blueprintFundo: '#0B3D91',
  blueprintGrade: '#7FB3FF',
  roxo: '#6B2BD9',
  rosa: '#FF3D7F',
  verde: '#00A86B',
  laranja: '#E65100',
  status: { planejado: '#6B2BD9', 'em-curso': '#FF3D7F', entregue: '#00A86B', 'em-risco': '#E65100' },
};

// Mix of two hex colors in sRGB (p = share of the first color, 0..1), like color-mix(in srgb, ...).
export function mixHex(a, b, p) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return rgbToHex(ca.map((v, i) => v * p + cb[i] * (1 - p)));
}

// Button states derived from the brand (buttons guide, "Derivar estados no próprio CSS"):
// hover = 86% brand with black on light themes and with white on dark themes; pressed = 74% (light)
// or 72% (dark); disabled = 40% brand over the page.
export function buttonStateTokens(marca, { tema = 'claro', pagina } = {}) {
  const escuro = tema === 'escuro';
  const alvo = escuro ? '#ffffff' : '#000000';
  const fundoPagina = pagina ?? (escuro ? '#0b0d12' : '#ffffff');
  const mistura = escuro ? 'white' : 'black';
  return {
    repouso: marca,
    hover: mixHex(marca, alvo, 0.86),
    pressionado: mixHex(marca, alvo, escuro ? 0.72 : 0.74),
    desabilitado: mixHex(marca, fundoPagina, 0.4),
    css: {
      hover: `color-mix(in srgb, var(--botao-fundo) 86%, ${mistura})`,
      pressionado: `color-mix(in srgb, var(--botao-fundo) ${escuro ? 72 : 74}%, ${mistura})`,
    },
  };
}

// Label over a saturated brand: white or near-black #16202c, whichever stands out more (what
// contrast-color() does), plus the hex for the @supports fallback.
export function readableLabel(fundo, { escuro = '#16202c', claro = '#ffffff', alvo = 4.5 } = {}) {
  const rClaro = contrastRatio(fundo, claro);
  const rEscuro = contrastRatio(fundo, escuro);
  const razao = Math.max(rClaro, rEscuro);
  return { cor: rClaro >= rEscuro ? claro : escuro, razao: Number(razao.toFixed(2)), destacado: razao >= alvo };
}

// Darkens (light theme) or lightens (dark theme) the brand in small steps until the label stands
// out: black mix from p = 1 down to 0.3 in steps of 0.02; white mix up to 0.9 in steps of 0.05.
export function brandForLabel(marca, rotulo = '#ffffff', { tema = 'claro', alvo = 4.5 } = {}) {
  if (tema === 'escuro') {
    for (let q = 0; q <= 0.9 + 1e-9; q += 0.05) {
      const cor = mixHex('#ffffff', marca, q);
      if (contrastRatio(cor, rotulo) >= alvo) return { cor, passos: Math.round(q / 0.05), destacado: true };
    }
    return { cor: mixHex('#ffffff', marca, 0.9), destacado: false };
  }
  for (let p = 1; p >= 0.3 - 1e-9; p -= 0.02) {
    const cor = mixHex(marca, '#000000', p);
    if (contrastRatio(cor, rotulo) >= alvo) return { cor, passos: Math.round((1 - p) / 0.02), destacado: true };
  }
  return { cor: mixHex(marca, '#000000', 0.3), destacado: false };
}
