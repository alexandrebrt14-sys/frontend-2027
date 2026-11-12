// Icon rules from the leadlovers2026 icons guide: stroke by size, delivery by count, sprite gate,
// SVGO settings that keep sprites intact, label matrix, brand icon file family, maskable safe zone,
// emoji policy per channel and two-tone area.

// Stroke on a 24-unit grid that renders at the wanted real width: stroke = realPx * 24 / sizePx.
// Course ladder: 1.5 px real at 16 to 20 px, 2 px real at 24 px; the exuberant extension goes
// to 2.5 px at 96 px and 3 px at 128 px.
export function strokeForSize(tamanhoPx, realPx) {
  const real = realPx ?? (tamanhoPx >= 128 ? 3 : tamanhoPx >= 96 ? 2.5 : tamanhoPx >= 24 ? 2 : 1.5);
  return Number(((real * 24) / tamanhoPx).toFixed(3));
}

// Delivery by count: up to about 10 symbols that change state go inline; dozens of repeats go
// to a sprite; logos and illustrations go in <img>; list markers use CSS mask; icon fonts only legacy.
export function iconDelivery({ simbolos = 1, repeticoes = 1, mudaEstado = false, tipo = 'icone' }) {
  if (tipo === 'logotipo' || tipo === 'ilustracao') return 'img';
  if (tipo === 'marcador') return 'mascara-css';
  if (mudaEstado && simbolos <= 10) return 'inline';
  if (repeticoes >= 12 || simbolos > 10) return 'sprite';
  return 'inline';
}

// Sprite gate: every <use href="#id"> needs a <symbol id="id">, ids carry a prefix, the sprite is
// not display:none and href stays on the same origin.
export function spriteGate(html, sprite, { prefixo = 'i-' } = {}) {
  const simbolos = new Set([...sprite.matchAll(/<symbol\b[^>]*\bid=["']([^"']+)["']/g)].map((m) => m[1]));
  const problemas = [];
  for (const id of simbolos) if (!id.startsWith(prefixo)) problemas.push(`símbolo sem prefixo: ${id}`);
  for (const m of html.matchAll(/<use\b[^>]*\bhref=["']([^"']+)["']/g)) {
    const href = m[1];
    if (/^https?:/i.test(href)) problemas.push(`href fora da mesma origem: ${href}`);
    const id = href.split('#')[1];
    if (id && !simbolos.has(id)) problemas.push(`<use> sem <symbol>: #${id}`);
  }
  if (/<svg\b[^>]*style=["'][^"']*display\s*:\s*none/i.test(sprite)) problemas.push('sprite com display:none');
  return { ok: !problemas.length, problemas, simbolos: simbolos.size };
}

// SVGO settings that keep a sprite intact; count <symbol> before and after to prove it.
export const SVGO_SPRITE = {
  multipass: true,
  plugins: [{ name: 'preset-default', params: { overrides: { cleanupIds: false, removeHiddenElems: false } } }],
};

export function symbolsKept(antes, depois) {
  const contar = (s) => (s.match(/<symbol\b/g) || []).length;
  return { antes: contar(antes), depois: contar(depois), ok: contar(antes) === contar(depois) };
}

// Label matrix by frequency of use and familiarity of the symbol.
export function iconLabel({ frequente, familiar }) {
  if (familiar && frequente) return 'icone-sozinho';
  if (familiar || frequente) return 'icone-com-rotulo';
  return 'texto';
}

// Brand icon file family per destination.
export const ARQUIVOS_ICONE_MARCA = [
  { arquivo: 'favicon.ico', tamanhos: [16, 32, 48], destino: 'navegador legado' },
  { arquivo: 'icon.svg', tamanhos: ['vetor'], destino: 'navegador moderno' },
  { arquivo: 'apple-touch-icon.png', tamanhos: [180], destino: 'iOS' },
  { arquivo: 'icon-192.png', tamanhos: [192], destino: 'manifesto' },
  { arquivo: 'icon-512.png', tamanhos: [512], destino: 'manifesto' },
  { arquivo: 'icon-maskable-512.png', tamanhos: [512], destino: 'Android com máscara' },
  { arquivo: 'icon-1024.png', tamanhos: [1024], destino: 'loja e mídia' },
];

// Maskable safe zone: the drawing must fit in a circle of radius 40% of the width.
export function maskableSafe(caixa, lado = 512) {
  const c = lado / 2;
  const r = lado * 0.4;
  const cantos = [[caixa.x, caixa.y], [caixa.x + caixa.largura, caixa.y], [caixa.x, caixa.y + caixa.altura], [caixa.x + caixa.largura, caixa.y + caixa.altura]];
  const fora = cantos.filter(([x, y]) => Math.hypot(x - c, y - c) > r);
  return { cabe: !fora.length, raio: r };
}

// Emoji policy per channel, plus three writing rules: at the end of the sentence, never as a
// bullet, never repeated.
export const EMOJI_POR_CANAL = {
  'whatsapp-relacionamento': true,
  'instagram-legenda': true,
  'assunto-de-email': false,
  'corpo-de-email-transacional': false,
  'pagina-e-interface': false,
  'anuncio-pago': false,
};

export function emojiCheck(texto) {
  const emojis = [...texto.matchAll(/\p{Extended_Pictographic}/gu)];
  const problemas = [];
  if (texto.split('\n').some((l) => /^\s*\p{Extended_Pictographic}/u.test(l))) problemas.push('emoji como marcador');
  if (emojis.length > 1) problemas.push('emoji repetido');
  if (emojis.length === 1 && !/\p{Extended_Pictographic}\s*[.!?]?\s*$/u.test(texto.trim())) problemas.push('emoji fora do fim da frase');
  return { ok: !problemas.length, problemas };
}

// Filled means selected: outline is neutral, filled marks selection. Two-tone keeps the primary
// color in up to 40% of the area.
export function twoToneCheck(areaPrimaria, areaTotal) {
  const fracao = areaTotal > 0 ? areaPrimaria / areaTotal : 0;
  return { fracao: Number(fracao.toFixed(2)), ok: fracao <= 0.4 };
}
