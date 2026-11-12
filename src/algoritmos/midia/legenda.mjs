// Captions: lit-word style in px, pages of 800 ms, SRT blocks, reading-speed check and the ASS style
// for burned captions (ASS units, not px).

// Lit-word caption style (chapter 13): 72 px, weight 800, baseline 320 px from bottom, 80 px sides,
// active word #FFD400 over white; pages grouped every 800 ms; SRT blocks up to 42 characters.
export const LEGENDA_ACESA = {
  tamanhoPx: 72,
  peso: 800,
  basePx: 320,
  lateralPx: 80,
  corAtiva: '#FFD400',
  corBase: '#FFFFFF',
  paginaMs: 800,
  maxCaracteresBloco: 42,
  maxLinhas: 2,
};

// Groups timed words into caption pages of up to paginaMs and returns which word is lit when.
export function captionPages(palavras, { paginaMs = LEGENDA_ACESA.paginaMs } = {}) {
  const paginas = [];
  let atual = null;
  for (const p of palavras) {
    if (!atual || p.inicioMs - atual.inicioMs >= paginaMs) {
      atual = { inicioMs: p.inicioMs, fimMs: p.fimMs, palavras: [] };
      paginas.push(atual);
    }
    atual.palavras.push(p);
    atual.fimMs = p.fimMs;
  }
  return paginas;
}

// SRT blocks of up to 42 characters (one line each), kept in timing order.
export function srtBlocks(palavras, maxCaracteres = LEGENDA_ACESA.maxCaracteresBloco) {
  const blocos = [];
  let atual = null;
  for (const p of palavras) {
    const texto = atual ? `${atual.texto} ${p.texto}` : p.texto;
    if (atual && texto.length <= maxCaracteres) {
      atual.texto = texto;
      atual.fimMs = p.fimMs;
    } else {
      atual = { texto: p.texto, inicioMs: p.inicioMs, fimMs: p.fimMs };
      blocos.push(atual);
    }
  }
  return blocos;
}

const ms = (n) => {
  const h = Math.floor(n / 3600000);
  const m = Math.floor((n % 3600000) / 60000);
  const s = Math.floor((n % 60000) / 1000);
  const r = Math.round(n % 1000);
  const p = (v, k = 2) => String(v).padStart(k, '0');
  return `${p(h)}:${p(m)}:${p(s)},${p(r, 3)}`;
};

export function toSrt(blocos) {
  return blocos.map((b, i) => `${i + 1}\n${ms(b.inicioMs)} --> ${ms(b.fimMs)}\n${b.texto}\n`).join('\n');
}

// Caption reading speed (chapter 26): up to 42 characters per line, 2 lines, 1 to 5 s on screen
// and at most 20 characters per second; anything faster or shorter than 1 s goes to manual review.
export function captionCheck(blocos) {
  return blocos.map((b, i) => {
    const seg = (b.fimMs - b.inicioMs) / 1000;
    const linhas = b.texto.split('\n');
    const cps = b.texto.replace(/\n/g, '').length / Math.max(0.001, seg);
    const problemas = [];
    if (linhas.length > 2) problemas.push('mais de 2 linhas');
    if (linhas.some((l) => l.length > 42)) problemas.push('linha acima de 42 caracteres');
    if (seg < 1) problemas.push('menos de 1 s na tela');
    if (seg > 5) problemas.push('mais de 5 s na tela');
    if (cps > 20) problemas.push(`${cps.toFixed(1)} caracteres por segundo`);
    return { bloco: i + 1, cps: Number(cps.toFixed(1)), revisar: problemas.length > 0, problemas };
  });
}

// Burned caption style per format in ASS units (default 384x288 canvas), not px. When the style
// is set in px, use LEGENDA_ACESA with original_size in ffmpeg (see ffmpegExport).
export const LEGENDA_ASS = { '16:9': { fontsize: 16, marginV: 24 }, vertical: { fontsize: 14, marginV: 80 } };
