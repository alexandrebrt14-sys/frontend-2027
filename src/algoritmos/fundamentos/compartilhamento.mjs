// Share thumbnail and favicon (owner's rule, 12/11/2026): every improved page ships its own share image
// in high definition and a complete, sharp favicon set. The thumbnail is drawn as SVG at 1200 x 630 and
// rendered at 2x (2400 x 1260, JPEG, quality 88) by the browser adapter; the favicon set follows
// ARQUIVOS_ICONE_MARCA. scoreSharePreview reads the `compartilhamento` block of MEDIR.
import { ARQUIVOS_ICONE_MARCA } from './icones.mjs';

export const THUMB = { largura: 1200, altura: 630, densidade: 2, formato: 'jpeg', qualidade: 88, pesoMaxKb: 600, margem: 64 };

const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Greedy line breaking by an average glyph width (0.5 em for display serif and grotesque faces).
export function quebrarLinhas(texto, { px, larguraMax, maxLinhas = 3, em = 0.5 }) {
  const porLinha = Math.max(8, Math.floor(larguraMax / (px * em)));
  const linhas = [];
  let atual = '';
  for (const palavra of String(texto).split(/\s+/).filter(Boolean)) {
    const tentativa = atual ? `${atual} ${palavra}` : palavra;
    if (tentativa.length > porLinha && atual) { linhas.push(atual); atual = palavra; } else atual = tentativa;
  }
  if (atual) linhas.push(atual);
  return linhas.length > maxLinhas ? null : linhas;
}

// Largest title size (96 down to 52 px) that fits in at most three lines inside the safe area.
export function tituloQueCabe(titulo, { larguraMax = THUMB.largura - 2 * THUMB.margem - 40, maxPx = 96, minPx = 52 } = {}) {
  for (let px = maxPx; px >= minPx; px -= 4) {
    const linhas = quebrarLinhas(titulo, { px, larguraMax });
    if (linhas) return { px, linhas };
  }
  return { px: minPx, linhas: quebrarLinhas(titulo, { px: minPx, larguraMax, maxLinhas: 99 }).slice(0, 3) };
}

// The thumbnail as SVG (1200 x 630): mesh of the brand accents, display title sized to fit, subtitle,
// up to three figures and the brand label. Colors in oklch; fonts by family name, so the renderer must
// load them (the browser adapter injects the page's @font-face).
export function thumbSvg({ titulo, subtitulo = '', rotulo = '', marca = '', numeros = [], cores = {}, fontes = {} } = {}) {
  const { largura: W, altura: H, margem: M } = THUMB;
  const c = { fundo: 'oklch(0.18 0.03 338)', tinta: 'oklch(0.98 0.01 338)', acento: 'oklch(0.66 0.26 338)', acento2: 'oklch(0.64 0.2 278)', acento3: 'oklch(0.72 0.19 150)', ...cores };
  const f = { display: 'Newsreader Variable, Georgia, serif', texto: 'Inter Variable, Inter, system-ui, sans-serif', ...fontes };
  const t = tituloQueCabe(titulo);
  const lh = Math.round(t.px * 1.02);
  const yTitulo = 190;
  const ySub = yTitulo + (t.linhas.length - 1) * lh + 62;
  const sub = subtitulo ? quebrarLinhas(subtitulo, { px: 30, larguraMax: W - 2 * M - 120, maxLinhas: 2 }) ?? [subtitulo.slice(0, 70)] : [];
  const nums = numeros.slice(0, 3);
  const larguraNum = nums.length ? Math.floor((W - 2 * M - (nums.length - 1) * 16) / nums.length) : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<radialGradient id="g1" cx="0.86" cy="0.12" r="0.75"><stop offset="0" stop-color="${c.acento}" stop-opacity="0.95"/><stop offset="1" stop-color="${c.acento}" stop-opacity="0"/></radialGradient>
<radialGradient id="g2" cx="0.08" cy="1" r="0.7"><stop offset="0" stop-color="${c.acento2}" stop-opacity="0.85"/><stop offset="1" stop-color="${c.acento2}" stop-opacity="0"/></radialGradient>
<radialGradient id="g3" cx="0.62" cy="0.95" r="0.45"><stop offset="0" stop-color="${c.acento3}" stop-opacity="0.55"/><stop offset="1" stop-color="${c.acento3}" stop-opacity="0"/></radialGradient>
<pattern id="grade" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${c.tinta}" stroke-opacity="0.06" stroke-width="1"/></pattern>
</defs>
<rect width="${W}" height="${H}" fill="${c.fundo}"/>
<rect width="${W}" height="${H}" fill="url(#g1)"/><rect width="${W}" height="${H}" fill="url(#g2)"/><rect width="${W}" height="${H}" fill="url(#g3)"/>
<rect width="${W}" height="${H}" fill="url(#grade)"/>
${rotulo ? `<text x="${M}" y="${M + 30}" font-family="${esc(f.texto)}" font-size="26" font-weight="650" fill="${c.tinta}" fill-opacity="0.86">${esc(rotulo)}</text>` : ''}
<text font-family="${esc(f.display)}" font-size="${t.px}" font-weight="700" letter-spacing="${(-t.px * 0.025).toFixed(1)}" fill="${c.tinta}">${t.linhas.map((l, i) => `<tspan x="${M}" y="${yTitulo + i * lh}">${esc(l)}</tspan>`).join('')}</text>
${sub.length ? `<text font-family="${esc(f.texto)}" font-size="30" font-weight="450" fill="${c.tinta}" fill-opacity="0.9">${sub.map((l, i) => `<tspan x="${M}" y="${ySub + i * 40}">${esc(l)}</tspan>`).join('')}</text>` : ''}
${nums.map((n, i) => { const x = M + i * (larguraNum + 16); return `<g><rect x="${x}" y="${H - M - 96}" width="${larguraNum}" height="96" rx="18" fill="${c.tinta}" fill-opacity="0.1" stroke="${c.tinta}" stroke-opacity="0.22"/><text x="${x + 22}" y="${H - M - 44}" font-family="${esc(f.display)}" font-size="44" font-weight="700" fill="${c.tinta}">${esc(n.valor)}</text><text x="${x + 22}" y="${H - M - 16}" font-family="${esc(f.texto)}" font-size="19" fill="${c.tinta}" fill-opacity="0.8">${esc(n.rotulo)}</text></g>`; }).join('\n')}
${marca ? `<text x="${W - M}" y="${M + 30}" text-anchor="end" font-family="${esc(f.texto)}" font-size="24" font-weight="700" fill="${c.tinta}">${esc(marca)}</text>` : ''}
</svg>`;
}

// Meta tags of the thumbnail; width and height are the file's pixels (2x).
export function thumbTags({ url, alt, tipo = 'image/jpeg', densidade = THUMB.densidade } = {}) {
  const w = THUMB.largura * densidade;
  const h = THUMB.altura * densidade;
  return [
    `<meta property="og:image" content="${esc(url)}">`,
    `<meta property="og:image:secure_url" content="${esc(url)}">`,
    `<meta property="og:image:type" content="${tipo}">`,
    `<meta property="og:image:width" content="${w}">`,
    `<meta property="og:image:height" content="${h}">`,
    `<meta property="og:image:alt" content="${esc(alt)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:image" content="${esc(url)}">`,
    `<meta name="twitter:image:alt" content="${esc(alt)}">`,
  ].join('\n');
}

// The favicon set: files (ARQUIVOS_ICONE_MARCA), the <link> tags and what to fix in the current set.
export function faviconPlan({ base = '/', svg = 'favicon.svg', manifesto = 'manifest.json', corTema = null, existentes = {} } = {}) {
  const arquivos = ARQUIVOS_ICONE_MARCA.map((a) => ({ ...a }));
  const links = [
    `<link rel="icon" href="${base}${svg}" type="image/svg+xml">`,
    `<link rel="icon" href="${base}favicon-32.png" sizes="32x32" type="image/png">`,
    `<link rel="icon" href="${base}favicon-16.png" sizes="16x16" type="image/png">`,
    `<link rel="apple-touch-icon" href="${base}apple-touch-icon.png" sizes="180x180">`,
    `<link rel="manifest" href="${base}${manifesto}">`,
    ...(corTema ? [`<meta name="theme-color" content="${esc(corTema)}">`] : []),
  ];
  const corrigir = [];
  if (existentes.svgRaster) corrigir.push('favicon.svg só embrulha um PNG: redesenhe a marca em vetor (paths), com variante escura por @media (prefers-color-scheme: dark) dentro do SVG');
  if (existentes.svg === false) corrigir.push('sem favicon em SVG: acrescente icon.svg vetorial');
  if (existentes.appleTouch === false) corrigir.push('sem apple-touch-icon de 180 px');
  if (existentes.png === false) corrigir.push('sem favicon em PNG de 32 px para os navegadores que não leem SVG');
  if (existentes.manifesto === false) corrigir.push('sem manifesto com ícones de 192, 512 e maskable');
  return { arquivos, links: links.join('\n'), corrigir };
}

// Score of the share preview and favicon set, from the `compartilhamento` block measured by MEDIR:
// { ogImage, ogLargura, ogAltura, ogAlt, ogTipo, twitterCard, ogGenerico, faviconSvg, faviconSvgRaster,
//   faviconPng, appleTouch, manifesto }.
export function scoreSharePreview(c) {
  if (!c) return { medido: false, pontos: 1, problemas: [] };
  const problemas = [];
  const pena = [];
  const add = (peso, texto) => { pena.push(peso); problemas.push(texto); };
  if (!c.ogImage) add(0.4, 'sem thumb de compartilhamento (og:image): thumbSvg em 1200 x 630, renderizado em 2x');
  else {
    if ((c.ogLargura ?? 0) < 1200 || (c.ogAltura ?? 0) < 630) add(0.25, `thumb de ${c.ogLargura ?? '?'} x ${c.ogAltura ?? '?'} px: mínimo 1200 x 630, ideal 2400 x 1260`);
    else if ((c.ogLargura ?? 0) < 2400) add(0.1, `thumb de ${c.ogLargura} x ${c.ogAltura} px: em telas de alta densidade a prévia fica mole; 2400 x 1260 em JPEG 88 cabe em 600 KB`);
    if (c.ogGenerico) add(0.15, 'thumb genérico do site: cada página aprimorada leva o seu (título, número e marca)');
    if (!c.ogAlt) add(0.05, 'thumb sem og:image:alt');
    if (c.twitterCard !== 'summary_large_image') add(0.05, 'twitter:card diferente de summary_large_image');
  }
  if (c.faviconSvgRaster) add(0.15, 'favicon SVG com imagem raster embutida: perde definição ampliado; redesenhe em vetor');
  if (!c.faviconSvg) add(0.1, 'sem favicon em SVG');
  if (!c.faviconPng) add(0.05, 'sem favicon PNG de 32 px');
  if (!c.appleTouch) add(0.1, 'sem apple-touch-icon de 180 px');
  if (!c.manifesto) add(0.05, 'sem manifesto com ícones de 192, 512 e maskable');
  return { medido: true, pontos: Number(Math.max(0, 1 - pena.reduce((s, x) => s + x, 0)).toFixed(2)), problemas };
}
