// Legible SVG: declared size to px, transform scale, effective size on screen, font fix factor and label wrapping.

export function fontFixFactor(menorEfetivoPx, minimoPx = 12) {
  if (menorEfetivoPx >= minimoPx) return 1;
  return Math.ceil((minimoPx / menorEfetivoPx) * 100) / 100;
}

export function fixFontSize(declaradoPx, fator) {
  return Math.ceil(declaradoPx * fator * 10) / 10;
}

// Declared size to px: pt * 4/3, rem * 16, em and % by the inherited size, named sizes, default 16.
const NOMES = { 'xx-small': 9, 'x-small': 10, small: 13, medium: 16, large: 18, 'x-large': 24, 'xx-large': 32 };

export function resolveFontPx(valor, herdadoPx = 16) {
  if (valor == null || valor === '') return herdadoPx;
  const v = String(valor).trim().toLowerCase();
  if (NOMES[v]) return NOMES[v];
  const m = v.match(/^([\d.]+)\s*(px|pt|rem|em|%)?$/);
  if (!m) return herdadoPx;
  const n = Number(m[1]);
  switch (m[2]) {
    case 'pt': return (n * 4) / 3;
    case 'rem': return n * 16;
    case 'em': return n * herdadoPx;
    case '%': return (n / 100) * herdadoPx;
    default: return n;
  }
}

// Transform scale of an ancestor: scale(sx, sy) -> sqrt(|sx*sy|); matrix(a,b,c,d,e,f) -> sqrt(|ad-bc|).
export function transformScale(transform = '') {
  let escala = 1;
  for (const m of transform.matchAll(/(scale|matrix)\(([^)]*)\)/g)) {
    const n = m[2].split(/[\s,]+/).filter(Boolean).map(Number);
    if (m[1] === 'scale') escala *= Math.sqrt(Math.abs(n[0] * (n[1] ?? n[0])));
    else escala *= Math.sqrt(Math.abs(n[0] * n[3] - n[1] * n[2]));
  }
  return escala;
}

// Effective size on screen: declared px * transform chain * viewBox scale at the screen width.
export function effectiveFontPx({ declarado, herdadoPx = 16, transforms = [], larguraViewBox, larguraTela = 390 }) {
  const px = resolveFontPx(declarado, herdadoPx);
  const t = transforms.reduce((s, tr) => s * transformScale(tr), 1);
  const escalaTela = larguraViewBox ? Math.min(1, larguraTela / larguraViewBox) : 1;
  return Number((px * t * escalaTela).toFixed(2));
}

// Label wrapping inside a box (extension): characters per line ~ (width - 2*padding) / (font * 0.55);
// height grows (lines - 1) * 1.2 * font.
export function wrapLabel(texto, { larguraCaixa, fonte = 14, respiro = 12, alturaBase = 40 }) {
  const porLinha = Math.max(4, Math.floor((larguraCaixa - 2 * respiro) / (fonte * 0.55)));
  const linhas = [];
  let atual = '';
  for (const p of texto.split(/\s+/)) {
    if (!atual) atual = p;
    else if ((atual + ' ' + p).length <= porLinha) atual += ` ${p}`;
    else {
      linhas.push(atual);
      atual = p;
    }
  }
  if (atual) linhas.push(atual);
  return { linhas, caracteresPorLinha: porLinha, altura: Math.round(alturaBase + (linhas.length - 1) * 1.2 * fonte) };
}
