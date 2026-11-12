// Color math: hex parsing, WCAG contrast and OKLCH <-> sRGB conversion. Pure functions.

export function hexToRgb(hex) {
  let h = String(hex).trim().replace(/^#/, '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error(`Cor hexadecimal inválida: ${hex}`);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}

export function rgbToHex(rgb) {
  return '#' + rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0')).join('');
}

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function relativeLuminance(color) {
  const [r, g, b] = (typeof color === 'string' ? hexToRgb(color) : color).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a, b) {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

// level: 'texto' (4.5), 'texto-grande' or 'grafico' (3), 'aaa' (7)
export const LIMITES = { texto: 4.5, 'texto-grande': 3, grafico: 3, aaa: 7 };

export function passesContrast(a, b, nivel = 'texto') {
  const limite = LIMITES[nivel];
  if (!limite) throw new Error(`Nível desconhecido: ${nivel}`);
  return contrastRatio(a, b) >= limite;
}

// OKLCH (L 0..1, C >= 0, h in degrees) to linear sRGB, Björn Ottosson matrices.
function oklchToLinearRgb(L, C, h) {
  const rad = (h * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const EPS = 1e-6;
export function inSrgbGamut(L, C, h) {
  return oklchToLinearRgb(L, C, h).every((c) => c >= -EPS && c <= 1 + EPS);
}

// Reduces chroma by bisection until the color fits sRGB, keeping L and h.
export function oklchToHex(L, C, h) {
  let c = C;
  if (!inSrgbGamut(L, c, h)) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inSrgbGamut(L, mid, h)) lo = mid;
      else hi = mid;
    }
    c = lo;
  }
  return rgbToHex(oklchToLinearRgb(L, c, h).map(toGamma));
}
