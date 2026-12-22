// Browser adapter (outside the zero-dependency core): opens a page in Chromium through Playwright,
// captures it at each width and measures what was painted. Playwright is optional: it is imported
// from the project, or from the path in PLAYWRIGHT_MODULE when another folder already has it.
import { mkdirSync, existsSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function loadPlaywright(env = process.env) {
  try {
    return await import('playwright');
  } catch {
    if (env.PLAYWRIGHT_MODULE) return import(pathToFileURL(resolve(env.PLAYWRIGHT_MODULE, 'index.mjs')).href).catch(() => import(pathToFileURL(resolve(env.PLAYWRIGHT_MODULE, 'index.js')).href));
    throw new Error('Playwright não encontrado. Instale com "npm i -D playwright && npx playwright install chromium" ou aponte PLAYWRIGHT_MODULE para uma pasta node_modules/playwright existente.');
  }
}

// Runs inside the page: collects computed colors with painted area, font sizes, depth and motion
// signals, canvas and WebGL, visible numbers, horizontal overflow, loaded images, page height and
// frame rate over 1 s. `semFps` skips the 1 s frame-rate sample (used by the per-state captures,
// which run several times on the same page and have their own time budget).
export const MEDIR = async ({ semFps = false } = {}) => {
  const vistos = new Map();
  const fontes = new Set();
  let sombras = 0;
  let vidros = 0;
  let transform3d = 0;
  let transformados = 0;
  let fontesVariaveis = 0;
  let mascaras = 0;
  let filtros = 0;
  let misturas = 0;
  // Smallest text is measured inside <main> when the page has one; the host's header, menu and
  // footer go to `textoMenorPxFora`, since the page author cannot fix them.
  const principal = document.querySelector('main');
  let textoMenorPx = Infinity;
  let textoMenorPxFora = Infinity;
  const larguraTela = innerWidth;
  // Same logic as the copy in INSPECIONAR (site.mjs): change both together. Page code cannot import.
  // Occlusion: an opaque element painted over another hides it. Five points of the part inside the
  // window are hit-tested; below MIN_FRACAO of them the element is covered, above it the area inside
  // the window is weighted by the share. What is outside the window keeps the rule without occlusion.
  // A temporary sheet lets elementsFromPoint see pointer-events: none elements; an element that still
  // refuses the pointer is left unchecked, never taken as covered.
  const MIN_FRACAO = 0.25;
  const TETO_CONFERIDOS = 1500;
  // Rechecks of the motion sample have a budget of their own, spent even after the first sweep used up.
  const TETO_RECONFERIDOS = 320;
  let reconferindo = false;
  let reconferidos = 0;
  const ownCursor = [...document.querySelectorAll('[class*="cursor" i]')].filter((el) => { const s = getComputedStyle(el); return s.position === 'fixed' && s.pointerEvents === 'none'; });
  const folhaDePonteiro = new CSSStyleSheet();
  folhaDePonteiro.replaceSync('*, *::before, *::after { pointer-events: auto !important; }');
  const ligarPonteiro = () => { document.adoptedStyleSheets = [...document.adoptedStyleSheets, folhaDePonteiro]; };
  const desligarPonteiro = () => { document.adoptedStyleSheets = document.adoptedStyleSheets.filter((f) => f !== folhaDePonteiro); };
  const fracoes = new Map();
  const naoConferidos = new Set();
  const cobertos = new Set();
  let conferidos = 0;
  const opacas = new Map();
  const corOpaca = (c) => { if (!c || c === 'transparent') return false; const a = c.match(/^rgba\([^)]*,\s*([\d.]+)\)$/)?.[1] ?? c.match(/\/\s*([\d.]+%?)\s*\)$/)?.[1]; return a === undefined || (a.endsWith('%') ? parseFloat(a) / 100 : Number(a)) >= 0.95; };
  // Opaque means sure to hide what is under it: solid background, full gradient, video or JPEG.
  const opaco = (el) => {
    if (opacas.has(el)) return opacas.get(el);
    let sim = false;
    if (el !== document.body && el !== document.documentElement) {
      const s = getComputedStyle(el);
      const fundo = s.backgroundImage ?? 'none';
      const gradienteCheio = /gradient\(/.test(fundo) && !/url\(|transparent/.test(fundo) && /^auto( auto)?$/.test(s.backgroundSize) && (fundo.match(/(rgba?|ok(?:lch|lab)|color)\([^()]*\)/g) ?? []).every(corOpaca);
      sim = !/text/.test(s.backgroundClip) && (corOpaca(s.backgroundColor) || gradienteCheio || el.tagName === 'VIDEO' || (el.tagName === 'IMG' && /\.jpe?g(\?|$)/i.test(el.currentSrc)));
      if (sim && (s.mixBlendMode !== 'normal' || (s.maskImage && s.maskImage !== 'none'))) sim = false;
      let alfa = 1;
      for (let e = el; sim && e; e = e.parentElement) alfa *= Number(getComputedStyle(e).opacity);
      if (alfa < 0.95) sim = false;
    }
    opacas.set(el, sim);
    return sim;
  };
  // Share of the sampled points where the element shows; null when it cannot be checked.
  const fracaoEm = (el, c) => {
    if (fracoes.has(el)) return fracoes.get(el);
    let f = null;
    if ((reconferindo ? reconferidos < TETO_RECONFERIDOS : conferidos < TETO_CONFERIDOS) && el.getRootNode() === document && getComputedStyle(el).pointerEvents !== 'none') {
      if (reconferindo) reconferidos++; else conferidos++;
      const pontos = [[0.5, 0.5], [0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8]];
      let vistosAqui = 0;
      for (const [px, py] of pontos) {
        const x = c.left + (c.right - c.left) * px;
        const y = c.top + (c.bottom - c.top) * py;
        const pilha = document.elementsFromPoint(x, y);
        let coberto = false;
        for (let i = 0; i < pilha.length; i++) {
          const topo = pilha[i];
          if (el === topo || el.contains(topo)) break;
          // An ancestor on top of the element means a negative z-index behind its background.
          if (topo.contains(el)) { coberto = pilha.indexOf(el) > i && opaco(topo); break; }
          if (!opaco(topo)) continue;
          const r = topo.getBoundingClientRect();
          if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) { coberto = true; break; }
        }
        if (!coberto) vistosAqui++;
      }
      f = vistosAqui / pontos.length;
      if (f < MIN_FRACAO) { f = 0; cobertos.add(el); }
    } else naoConferidos.add(el);
    fracoes.set(el, f);
    return f;
  };
  // Part of a box inside the window, or null when nothing of it can be hit-tested.
  const naJanela = (left, top, right, bottom) => {
    const c = { left: Math.max(left, 0), top: Math.max(top, 0), right: Math.min(right, innerWidth), bottom: Math.min(bottom, innerHeight) };
    return c.right - c.left >= 2 && c.bottom - c.top >= 2 ? c : null;
  };
  const coberto = (el) => { const r = el.getBoundingClientRect(); const c = naJanela(r.left, r.top, r.right, r.bottom); return !!c && fracaoEm(el, c) === 0; };
  ligarPonteiro();
  // What a visitor sees: painted area after the clipping of overflow:hidden ancestors, zero below
  // MIN_AREA, when hidden or fully transparent (unless the animation itself drives the opacity),
  // covered by something opaque, or when the box sits outside the document. `visto` repeats the raw
  // counters with this filter, each element weighted by its area, so ornament nobody sees does not
  // move the score.
  const MIN_AREA = 256;
  const areaVista = (el, { animaOpacidade = false } = {}) => {
    if (!(el instanceof Element)) return 0;
    let { left, top, right, bottom } = el.getBoundingClientRect();
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.display === 'none' || (e === el && s.visibility === 'hidden') || (!animaOpacidade && Number(s.opacity) === 0)) return 0;
      if (e !== el && e !== document.body && e !== document.documentElement && /hidden|clip/.test(`${s.overflowX} ${s.overflowY}`)) {
        const c = e.getBoundingClientRect();
        left = Math.max(left, c.left); top = Math.max(top, c.top); right = Math.min(right, c.right); bottom = Math.min(bottom, c.bottom);
      }
    }
    left = Math.max(left, -scrollX); top = Math.max(top, -scrollY);
    right = Math.min(right, Math.max(larguraTela, document.documentElement.scrollWidth) - scrollX);
    let area = Math.max(0, right - left) * Math.max(0, bottom - top);
    if (area < MIN_AREA) return 0;
    const c = naJanela(left, top, right, bottom);
    if (!c) { naoConferidos.add(el); return area; }
    const f = fracaoEm(el, c);
    if (f !== null) area -= (c.right - c.left) * (c.bottom - c.top) * (1 - f);
    return area >= MIN_AREA ? area : 0;
  };
  const tela = larguraTela * innerHeight;
  // Full weight: a button for effects (0.5% of the screen), a small chart for canvas (2%).
  const peso = (area, cheia = 0.005) => Math.min(1, area / (tela * cheia));
  const visto = { sombras: 0, vidros: 0, transform3d: 0, transformados: 0, animacoes: 0, scrollTimeline: false, viewTransition: false, canvas: 0, webgl: 0, ocultos: { sombras: 0, animacoes: 0, canvas: 0 } };
  const coresVistas = new Map();
  // Page transitions and scroll snap in force: on a visible element, or the @view-transition at-rule.
  const raizes = [document.documentElement, document.body];
  let comSnap = raizes.some((el) => !/^(none)?$/.test(getComputedStyle(el).scrollSnapType ?? ''));
  let comTransicao = [...document.styleSheets].some((f) => { try { return [...f.cssRules].some((r) => /^@view-transition/.test(r.cssText)); } catch { return false; } });
  const fontesVistas = new Set();
  const amostra = [];
  // What the browser applies: computed transform, the effective SVG matrix and where the box is.
  const transformacao = (el) => {
    const r = el.getBoundingClientRect();
    const m = el instanceof SVGGraphicsElement ? el.getCTM() : null;
    return [getComputedStyle(el).transform, m ? [m.a, m.b, m.c, m.d, m.e, m.f].map((v) => v.toFixed(2)) : '', (r.x + scrollX).toFixed(1), (r.y + scrollY).toFixed(1), r.width.toFixed(1), r.height.toFixed(1)].join('|');
  };
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight * 3) continue;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) === 0) continue;
    const area = Math.min(r.width, larguraTela) * Math.min(r.height, innerHeight);
    const naTela = areaVista(el);
    const w = peso(naTela);
    if (!semFps && naTela && amostra.length < 64 && r.top < innerHeight && r.right > 0 && r.left < larguraTela && (el.style?.transform || el.hasAttribute('transform'))) {
      amostra.push({ el, mudou: false });
    }
    const somar = (cor, quanto) => { if (cor && !/(rgba\([^)]*,\s*0\)|\/\s*0(\.0+)?%?\s*\))$/.test(cor) && cor !== 'transparent') { vistos.set(cor, (vistos.get(cor) ?? 0) + quanto); if (naTela) coresVistas.set(cor, (coresVistas.get(cor) ?? 0) + quanto); } };
    somar(s.backgroundColor, area);
    if (s.backgroundImage && s.backgroundImage !== 'none') for (const c of s.backgroundImage.match(/rgba?\([^)]*\)|ok(?:lch|lab)\([^)]*\)|color\([^)]*\)/g) ?? []) somar(c, area / 3);
    const temTexto = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (temTexto) {
      const px = parseFloat(s.fontSize);
      fontes.add(px);
      if (naTela) fontesVistas.add(px);
      if (!principal || principal.contains(el)) textoMenorPx = Math.min(textoMenorPx, px);
      else textoMenorPxFora = Math.min(textoMenorPxFora, px);
      somar(s.color, Math.min(area, px * px * 20));
    }
    if (s.boxShadow !== 'none' || s.filter.includes('drop-shadow')) { sombras++; visto.sombras += w; if (!naTela) visto.ocultos.sombras++; }
    if (s.backdropFilter && s.backdropFilter !== 'none') { vidros++; visto.vidros += w; }
    if (s.transform !== 'none') { transformados++; visto.transformados += w; }
    if (s.transform.includes('matrix3d') || s.perspective !== 'none' || s.transformStyle === 'preserve-3d') { transform3d++; visto.transform3d += w; }
    if (!naTela) continue;
    if (s.viewTransitionName && s.viewTransitionName !== 'none') comTransicao = true;
    if (s.scrollSnapType && s.scrollSnapType !== 'none') comSnap = true;
    if (s.fontVariationSettings && s.fontVariationSettings !== 'normal') fontesVariaveis++;
    if ((s.clipPath && s.clipPath !== 'none') || (s.maskImage && s.maskImage !== 'none')) mascaras++;
    if (s.filter !== 'none' && !s.filter.includes('drop-shadow')) filtros++;
    if (s.mixBlendMode && s.mixBlendMode !== 'normal') misturas++;
  }
  const canvas = [...document.querySelectorAll('canvas')];
  // A canvas that already holds a WebGL context refuses a 2D one; probing with 2D never fakes WebGL.
  const webgl = canvas.filter((c) => { try { return c.getContext('2d') === null; } catch { return false; } }).length;
  const animacoes = document.getAnimations ? document.getAnimations() : [];
  const scrollTimeline = animacoes.some((a) => a.timeline && a.timeline.constructor && /Scroll|View/.test(a.timeline.constructor.name));
  for (const c of canvas) {
    const w = peso(areaVista(c), 0.02);
    if (!w) { visto.ocultos.canvas++; continue; }
    visto.canvas += w;
    try { if (c.getContext('2d') === null) visto.webgl += w; } catch { /* sem contexto */ }
  }
  for (const a of animacoes) {
    let animaOpacidade = false;
    try { animaOpacidade = a.effect.getKeyframes().some((k) => 'opacity' in k); } catch { /* sem quadros */ }
    const w = peso(areaVista(a.effect?.target, { animaOpacidade }));
    if (!w) { visto.ocultos.animacoes++; continue; }
    visto.animacoes += w;
    if (a.timeline && /Scroll|View/.test(a.timeline.constructor?.name)) visto.scrollTimeline = true;
  }
  // @keyframes that only a :hover or :focus rule starts: half the weight of a running animation,
  // and only while the element the rule styles is visible at rest.
  const quadros = new Set();
  const regrasDeEstado = [];
  const ESTADO = /:(hover|focus-visible|focus-within|focus)\b/;
  const andarRegras = (lista, pai) => {
    for (const r of lista) {
      if (typeof CSSKeyframesRule !== 'undefined' && r instanceof CSSKeyframesRule) quadros.add(r.name);
      else if (r.selectorText !== undefined) {
        const sel = pai ? (r.selectorText.includes('&') ? r.selectorText.replaceAll('&', `:is(${pai})`) : `:is(${pai}) ${r.selectorText}`) : r.selectorText;
        const nome = r.style?.animationName;
        if (ESTADO.test(sel) && nome && nome !== 'none') regrasDeEstado.push({ sel, nomes: nome.split(', ') });
        if (r.cssRules?.length) andarRegras(r.cssRules, sel);
      } else if (r.styleSheet) { try { andarRegras(r.styleSheet.cssRules, pai); } catch { /* folha de outra origem */ } }
      else if (r.cssRules && !(r.media && !matchMedia(r.media.mediaText).matches)) andarRegras(r.cssRules, pai);
    }
  };
  for (const f of [...document.styleSheets, ...document.adoptedStyleSheets]) { try { andarRegras(f.cssRules); } catch { /* folha de outra origem */ } }
  const contados = new Map();
  const nomesEmEstado = new Set();
  visto.animacoesEmEstado = 0;
  for (const { sel, nomes } of regrasDeEstado) {
    // Commas inside :is() or :not() stay together.
    for (const parte of sel.split(/,(?![^(]*\))/).filter((p) => ESTADO.test(p))) {
      let base = parte.replace(/::?(before|after)\b|:(hover|focus-visible|focus-within|focus)\b/g, '').trim();
      if (!base || /[>+~]$/.test(base)) base = `${base} *`;
      let alvos = [];
      try { alvos = [...document.querySelectorAll(base)].slice(0, 200); } catch { /* seletor que o DOM não consulta */ }
      for (const el of alvos) {
        const emRepouso = getComputedStyle(el).animationName.split(', ');
        for (const nome of nomes) {
          if (!quadros.has(nome) || emRepouso.includes(nome) || contados.get(el)?.has(nome)) continue;
          const w = peso(areaVista(el));
          if (!w) continue;
          contados.set(el, (contados.get(el) ?? new Set()).add(nome));
          nomesEmEstado.add(nome);
          visto.animacoesEmEstado += w / 2;
        }
      }
    }
  }
  visto.quadrosEmEstado = nomesEmEstado.size;
  visto.viewTransition = 'startViewTransition' in document && [...document.querySelectorAll('[style*="view-transition-name"], [class*="vt-"]')].some((el) => areaVista(el) > 0);
  const texto = document.body.innerText;
  const numerosVisiveis = (texto.match(/\d[\d.,]*\s*(%|k|mi|bi|ms|s)?/g) ?? []).length;
  const imagens = [...document.images];
  const imagensCarregadas = imagens.filter((i) => i.complete && i.naturalWidth > 0).length;
  const alturaPagina = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight, innerHeight);

  // Composition: what the eye catches before any color: overlapping siblings, headings that wrap
  // past two lines, justified or hyphenated paragraphs, system fonts, clipped text, scrolling blocks,
  // page length per section, visible media and low text/background contrast (legibility as design).
  const SISTEMA = /^(-apple-system|BlinkMacSystemFont|system-ui|ui-sans-serif|ui-serif|ui-monospace|Segoe UI|Roboto|Helvetica( Neue)?|Arial|sans-serif|serif|monospace|Times New Roman|Georgia|Verdana|Tahoma)$/i;
  const visivel = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const familia = (el) => getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g, '').trim();
  const titulos = [...document.querySelectorAll('h1, h2, h3')].filter(visivel);
  // A heading made of block children (a mark and a subtitle) is measured by its first block, not by the stack.
  const linhasDe = (h) => { const alvo = [...h.children].find((c) => getComputedStyle(c).display === 'block') ?? h; const s = getComputedStyle(alvo); const lh = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.2; const caixa = alvo.getBoundingClientRect().height - (parseFloat(s.paddingTop) || 0) - (parseFloat(s.paddingBottom) || 0) - (parseFloat(s.borderTopWidth) || 0) - (parseFloat(s.borderBottomWidth) || 0); return Math.round(caixa / lh); };
  const titulosLongos = titulos.filter((h) => linhasDe(h) > 2).length;
  const paragrafos = [...document.querySelectorAll('p')].filter((p) => visivel(p) && p.textContent.trim().length > 40);
  const justificados = paragrafos.filter((p) => getComputedStyle(p).textAlign === 'justify').length;
  const hifenizados = paragrafos.filter((p) => getComputedStyle(p).hyphens === 'auto').length;
  const mediana = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
  const medidaMedianaPx = mediana(paragrafos.map((p) => Math.round(p.getBoundingClientRect().width)));
  const paragrafoPx = mediana(paragrafos.map((p) => parseFloat(getComputedStyle(p).fontSize)));
  const h1 = titulos.find((h) => h.tagName === 'H1') ?? titulos[0] ?? null;
  const familiaTitulo = h1 ? familia(h1) : null;
  const familiaTexto = paragrafos[0] ? familia(paragrafos[0]) : familia(document.body);
  const fonteDeSistema = (familiaTitulo ? SISTEMA.test(familiaTitulo) : true) && SISTEMA.test(familiaTexto);
  let sobrepostos = 0;
  let pais = 0;
  for (const pai of document.querySelectorAll('body *')) {
    // SVG internals overlap by design (bars over tracks, lines over areas) and never count.
    if (pai.children.length < 2 || pais > 1500 || pai.closest('svg')) continue;
    pais++;
    // Inline siblings (code, a, span in a line of text) wrap across lines and their boxes cross by nature.
    const filhos = [...pai.children].filter((c) => { if (!visivel(c)) return false; const s = getComputedStyle(c); return !/absolute|fixed|sticky/.test(s.position) && s.display !== 'inline' && s.display !== 'contents'; }).slice(0, 40);
    for (let i = 0; i < filhos.length && sobrepostos < 50; i++) {
      const a = filhos[i].getBoundingClientRect();
      for (let j = i + 1; j < filhos.length; j++) {
        const b = filhos[j].getBoundingClientRect();
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 8 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 8) sobrepostos++;
      }
    }
  }
  let textoCortado = 0;
  let blocosRolando = 0;
  for (const el of document.querySelectorAll('body *')) {
    if (el.scrollWidth <= el.clientWidth + 2 || !visivel(el)) continue;
    const ov = getComputedStyle(el).overflowX;
    if (ov === 'auto' || ov === 'scroll') blocosRolando++;
    else if ((ov === 'hidden' || ov === 'clip') && el.textContent.trim()) textoCortado++;
  }
  // Content sections: the ones that carry a heading, so portal chrome, menus and widgets never count.
  const listaSecoes = [...document.querySelectorAll('section, article')].filter((s) => visivel(s) && s.querySelector('h1, h2, h3') && !s.parentElement?.closest('section, article'));
  const secoes = listaSecoes.length;
  // Visual coverage (owner's rule, 12/11/2026: a visual element in every section). A section counts when
  // it holds a chart, diagram, scene or image of at least 160 x 100 px, or a group of three or more icons.
  const grande = (el) => { const r = el.getBoundingClientRect(); return r.width >= 160 && r.height >= 100; };
  const ehIcone = (el) => { const r = el.getBoundingClientRect(); return r.width >= 12 && r.width <= 48 && r.height >= 12 && r.height <= 48; };
  const descoberto = (el) => visivel(el) && !coberto(el);
  const todosSvg = [...document.querySelectorAll('svg')].filter(descoberto);
  const icones = todosSvg.filter(ehIcone).length;
  const graficos = [...document.querySelectorAll('svg, canvas')].filter((g) => descoberto(g) && grande(g) && (g.tagName === 'CANVAS' || g.querySelectorAll('rect, path, circle, line, polyline, polygon').length >= 5)).length;
  const secoesComVisual = listaSecoes.filter((s) => [...s.querySelectorAll('svg, canvas, img, video, picture, figure')].some((v) => grande(v) && descoberto(v)) || [...s.querySelectorAll('svg')].filter((v) => ehIcone(v) && descoberto(v)).length >= 3).length;
  const palavras = (texto.trim().match(/\S+/g) ?? []).length;
  const midiaVisivel = [...document.querySelectorAll('img, video, canvas, svg, picture')].filter((m) => { const r = m.getBoundingClientRect(); return r.width >= 120 && r.height >= 80 && !coberto(m); }).length;
  // Any computed notation (rgb, oklch, oklab, color(), color-mix) goes through a 1x1 canvas, which
  // Chromium resolves to sRGB bytes; null when the browser rejects the color or it is transparent.
  const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgbDe = (cor) => { if (!pixel) return null; pixel.clearRect(0, 0, 1, 1); pixel.fillStyle = '#010203'; pixel.fillStyle = String(cor); pixel.fillRect(0, 0, 1, 1); const d = pixel.getImageData(0, 0, 1, 1).data; return d[3] === 0 ? null : [d[0], d[1], d[2]]; };
  const lum = (cor) => { const v = rgbDe(cor); if (!v) return null; const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(v[0]) + 0.7152 * f(v[1]) + 0.0722 * f(v[2]); };
  const fundoDe = (el) => { let e = el; for (let k = 0; e && k < 10; k++) { const bg = getComputedStyle(e).backgroundColor; if (bg && bg !== 'transparent' && !/(rgba\([^)]*,\s*0\)|\/\s*0(\.0+)?%?\s*\))$/.test(bg)) return bg; e = e.parentElement; } return 'rgb(255, 255, 255)'; };
  let contrasteBaixo = 0;
  let textosMedidos = 0;
  for (const el of document.querySelectorAll('p, li, h1, h2, h3, h4, span, a, td, th, dt, dd, label, small, strong')) {
    if (textosMedidos > 800) break;
    if (!visivel(el) || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    textosMedidos++;
    const s = getComputedStyle(el);
    if (s.webkitTextFillColor === 'transparent' || s.color === 'transparent') continue;
    const l1 = lum(s.color); const l2 = lum(fundoDe(el));
    if (l1 === null || l2 === null) continue;
    const razao = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    if (razao < 2.5) contrasteBaixo++;
  }
  const composicao = { sobrepostos, titulos: titulos.length, titulosLongos, paragrafos: paragrafos.length, justificados, hifenizados, medidaMedianaPx, paragrafoPx, fonteDeSistema, familiaTitulo, familiaTexto, textoCortado, blocosRolando, secoes, secoesComVisual, icones, graficos, palavras, midiaVisivel, contrasteBaixo, textosMedidos };
  // Vanguard techniques on screen (guide 44, fundamentos/assinatura.mjs): fixed WebGL scene, Rive,
  // video, pinned narrative, virtual scroll, scroll theme, variable type, split text, transitions,
  // snap, custom cursor, preloader, marquee, masks, sound and keyboard hints.
  const vgScripts = [...document.scripts].map((s) => s.src).join(' ');
  const vgCodigo = vgScripts + ' ' + [...document.querySelectorAll('script:not([src])')].map((s) => s.textContent).join('\n').slice(0, 1e6);
  const vgHtml = document.body.innerHTML.slice(0, 3e5);
  const vgPreso = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') return true; } return false; };
  const vgTodos = [...document.querySelectorAll('body *')];
  const vgVisivel = (el) => { if (!(el instanceof Element)) return false; const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) !== 0; };
  // Pinned blocks of a narrative: sticky or fixed, inside <main> (or <body> without one), outside the
  // host's header, menu and sidebar, and at least 40% of the viewport tall. A sticky page header or a
  // sticky table of contents is chrome, not a narrative.
  const vgRaiz = principal ?? document.body;
  let vgFixos = 0;
  for (const el of [...vgRaiz.querySelectorAll('*')].slice(0, 8000)) {
    const p = getComputedStyle(el).position;
    if ((p !== 'sticky' && p !== 'fixed') || el.closest('header, nav, aside')) continue;
    if (el.getBoundingClientRect().height >= innerHeight * 0.4) vgFixos++;
  }
  // Marquee: a running animation (not a transition) whose keyframes change the X offset of a visible
  // element, or a visible element whose class names it. The word "ticker" in a stylesheet is not one.
  const vgX = (k) => { const m = String(k.transform ?? '').match(/translate(?:X|3d)?\(\s*(-?[\d.]+[a-z%]*)/i); if (m) return m[1]; const tr = String(k.translate ?? 'none').trim(); return tr && tr !== 'none' ? tr.split(/\s+/)[0] : null; };
  const vgMoveX = (kfs) => { const xs = kfs.map((k) => vgX(k) ?? '0'); if (kfs.length === 1) xs.push('0'); return new Set(xs.map((x) => (parseFloat(x) === 0 ? '0' : x))).size >= 2; };
  const vgLetreiroAnimado = animacoes.some((a) => { try { return a.playState === 'running' && !(window.CSSTransition && a instanceof CSSTransition) && vgVisivel(a.effect?.target) && !coberto(a.effect.target) && vgMoveX(a.effect.getKeyframes()); } catch { return false; } });
  const vgLetreiroPorClasse = [...document.querySelectorAll('[class*="marquee" i], [class*="ticker" i], [class*="letreiro" i]')].some((el) => vgVisivel(el) && !coberto(el));
  const vgSecoes = [...document.querySelectorAll('section, article')].filter((s) => s.getBoundingClientRect().height > 200);
  const vgPrimeira = vgSecoes[0];
  const vgUltima = vgSecoes[vgSecoes.length - 1];
  const vgLuz = (el) => lum(fundoDe(el));
  const tecnicas = {
    // A canvas scene behind the hero (2D or WebGL) also counts as the signature scene.
    cenaHeroi: canvas.some((c) => { const r = c.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && r.width * r.height >= innerWidth * innerHeight * 0.2 && !coberto(c) && !!c.closest('header, [class*="hero" i], [class*="heroi" i]'); }),
    cenaFixa: canvas.some((c) => { try { return areaVista(c) >= tela * 0.2 && c.getContext('2d') === null && vgPreso(c); } catch { return false; } }),
    // A library counts by what it drew: the global or the script name alone is not a scene.
    rive: ((!!window.rive || /rive/i.test(vgScripts)) && canvas.some((c) => areaVista(c) >= tela * 0.02)) || [...document.querySelectorAll('[data-rive], rive-player, canvas[class*="rive" i]')].some((el) => areaVista(el) > 0),
    videos: [...document.querySelectorAll('video')].filter((v) => v.getBoundingClientRect().width >= 200 && areaVista(v) > 0).length,
    fixos: vgFixos,
    rolagemVirtual: !!(window.lenis || window.Lenis) || /lenis|locomotive-scroll/i.test(vgCodigo + document.documentElement.className) || (document.documentElement.scrollHeight <= innerHeight + 10 && vgTodos.length > 200 && canvas.length > 0),
    temaPorRolagem: !!(vgPrimeira && vgUltima && vgPrimeira !== vgUltima && vgLuz(vgPrimeira) !== null && vgLuz(vgUltima) !== null && Math.abs(vgLuz(vgPrimeira) - vgLuz(vgUltima)) > 0.4),
    fontesVariaveis,
    textoDividido: [...document.querySelectorAll('[class*="word" i], [class*="char" i], [class*="split" i], [class*="line" i]')].filter(vgVisivel).length,
    viewTransitions: comTransicao || /startViewTransition/.test(vgCodigo),
    snap: comSnap,
    // Custom cursor: the body hides the system cursor, or a visible fixed element named cursor lets
    // the pointer pass through it. A `cursor: none` left in a stylesheet does not count.
    cursor: getComputedStyle(document.body).cursor === 'none' || ownCursor.some(vgVisivel),
    preloader: document.querySelectorAll('[class*="preload" i], [class*="loader" i], [id*="loader" i]').length,
    letreiro: vgLetreiroAnimado || vgLetreiroPorClasse,
    mascaras, filtros, misturas,
    som: document.querySelectorAll('audio').length > 0 || /AudioContext|howler/i.test(vgCodigo),
    atalhos: document.querySelectorAll('kbd').length,
    bibliotecas: Object.entries({
      three: !!window.THREE || /three(\.module)?(\.min)?\.js|react-three/i.test(vgScripts),
      gsap: !!window.gsap || /gsap|ScrollTrigger/i.test(vgCodigo),
      motion: /framer-motion|motion\.dev|__framer|data-framer/i.test(vgCodigo + vgHtml),
      lottie: !!window.lottie || /lottie/i.test(vgCodigo),
      lenis: !!(window.lenis || window.Lenis) || /lenis/i.test(vgCodigo),
    }).filter(([, v]) => v).map(([k]) => k),
  };
  desligarPonteiro();
  visto.ocultos.cobertos = cobertos.size;
  visto.conferencia = { conferidos, naoConferidos: naoConferidos.size };
  // Navigation, menus and buttons (layout/navegabilidade.mjs reads this block).
  const raizNav = document.querySelector('main') ?? document.body;
  const doSite = (el) => { const h = el.closest('header, nav, footer, [role="banner"], [role="navigation"]'); return !!h && !h.closest('main'); };
  const navClicaveis = [...raizNav.querySelectorAll('a, button, [role="button"]')].filter((el) => visivel(el) && !doSite(el));
  const pareceBotao = (el) => { const s = getComputedStyle(el); return el.tagName === 'BUTTON' || el.getAttribute('role') === 'button' || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent' && parseFloat(s.paddingLeft) >= 8) || /btn|botao|button|cta/i.test(String(el.className)); };
  const navBotoes = navClicaveis.filter(pareceBotao);
  const GENERICOS = /^(saiba mais|clique aqui|ver mais|leia mais|aqui|mais|veja mais|confira|acesse)$/i;
  const seletoresDeEstado = [];
  for (const f of document.styleSheets) { try { const andar = (lista) => { for (const r of lista) { if (r.cssRules && !r.selectorText) andar(r.cssRules); else if (r.selectorText && /:(hover|active|focus-visible)/.test(r.selectorText)) for (const sel of r.selectorText.split(',')) if (/:(hover|active|focus-visible)/.test(sel)) seletoresDeEstado.push(sel.replace(/:(hover|active|focus-visible|focus)(\([^)]*\))?/g, '').trim() || '*'); } }; andar(f.cssRules); } catch { /* folha de outra origem */ } }
  const comEstado = (el) => seletoresDeEstado.some((sel) => { try { return el.matches(sel) || !!el.closest(sel); } catch { return false; } });
  const cabecalho = document.querySelector('header');
  const posCab = cabecalho ? getComputedStyle(cabecalho).position : '';
  const ancorasInternas = [...document.querySelectorAll('a[href^="#"]')].filter((a) => a.getAttribute('href').length > 1);
  const listasDeAncoras = [...document.querySelectorAll('nav, ol, ul, aside')].filter((n) => n.querySelectorAll('a[href^="#"]').length >= 4);
  const navegacao = {
    largura: larguraTela,
    botoes: navBotoes.length,
    botoesPequenos: navBotoes.filter((b) => { const r = b.getBoundingClientRect(); return r.height < 40 || r.width < 40; }).length,
    rotulosGenericos: navClicaveis.filter((a) => GENERICOS.test(a.textContent.trim())).length,
    botoesSemEstado: navBotoes.filter((b) => !comEstado(b)).length,
    ctasHeroi: navBotoes.filter((b) => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight && !b.closest('nav'); }).length,
    menuFixo: (!!cabecalho && /fixed|sticky/.test(posCab)) || (() => { for (let e = document.elementFromPoint(innerWidth / 2, 8); e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (/fixed|sticky/.test(s.position) && e.getBoundingClientRect().height >= 32) return true; } return false; })(),
    menuCelular: larguraTela < 600 ? [...document.querySelectorAll('header button, [aria-controls], [popovertarget], .menu-toggle, .hamburger')].some(visivel) : null,
    sumario: listasDeAncoras.length > 0,
    scrollSpy: listasDeAncoras.some((n) => n.querySelector('[aria-current], .ativo, .is-active, .active, [data-ativo]')),
    progresso: [...document.querySelectorAll('[class*="progress" i], [class*="progresso" i], [class*="leitura" i], [class*="reading" i], progress, body > div, header > div')].some((p) => { const s = getComputedStyle(p); const r = p.getBoundingClientRect(); return (s.position === 'fixed' || s.position === 'sticky') && r.height > 0 && r.height <= 8 && (r.top <= 2 || r.bottom >= innerHeight - 2); }),
    voltarTopo: [...document.querySelectorAll('a[href="#"], a[href="#topo"], a[href="#top"], button')].some((b) => /topo|top|voltar ao in/i.test(`${b.className} ${b.getAttribute('aria-label') ?? ''} ${b.textContent}`) && getComputedStyle(b).position === 'fixed') || [...document.querySelectorAll('[class*="topo" i], [class*="to-top" i], [class*="back-to-top" i]')].some(visivel),
    breadcrumb: !!document.querySelector('[aria-label*="breadcrumb" i], [aria-label*="trilha" i], [class*="breadcrumb" i], [class*="migalha" i]'),
    buscaOuComandos: !!document.querySelector('input[type="search"], [role="search"], [class*="search" i], [class*="busca" i], kbd'),
    ancoras: ancorasInternas.length,
    linksQuebrados: [...document.querySelectorAll('a')].filter((a) => { const h = a.getAttribute('href'); return h === null || h === '' || h === '#'; }).filter(visivel).length,
    transicaoDePagina: comTransicao,
  };
  // Share thumbnail and favicon set (fundamentos/compartilhamento.mjs). Measured once, on the desktop
  // capture: the og:image is loaded for its real pixels and the SVG favicon is read to catch a PNG wrapped
  // in SVG.
  let compartilhamento = null;
  if (larguraTela >= 1000) {
    const meta = (sel) => document.querySelector(sel)?.getAttribute('content') ?? null;
    const ogImage = meta('meta[property="og:image"]');
    const dims = ogImage ? await new Promise((ok) => { const im = new Image(); const t = setTimeout(() => ok([null, null]), 4000); im.onload = () => { clearTimeout(t); ok([im.naturalWidth, im.naturalHeight]); }; im.onerror = () => { clearTimeout(t); ok([null, null]); }; im.src = ogImage; }) : [null, null];
    const icones = [...document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')];
    const svgLink = icones.find((l) => /\.svg(\?|$)/.test(l.getAttribute('href') ?? '') || l.getAttribute('type') === 'image/svg+xml');
    let faviconSvgRaster = false;
    if (svgLink) { try { const r = await fetch(svgLink.href); const txt = await r.text(); faviconSvgRaster = /<image[\s>]|data:image\/(png|jpe?g|webp)/i.test(txt) && !/<path[\s>]/i.test(txt); } catch { /* sem leitura */ } }
    compartilhamento = {
      ogImage, ogLargura: dims[0], ogAltura: dims[1], ogAlt: meta('meta[property="og:image:alt"]'), ogTipo: meta('meta[property="og:image:type"]'),
      twitterCard: meta('meta[name="twitter:card"]'),
      ogGenerico: !!ogImage && /\/(og-image|og-default|default-og|share)\.(jpe?g|png|webp)(\?|$)/i.test(ogImage),
      faviconSvg: !!svgLink, faviconSvgRaster,
      faviconPng: icones.some((l) => /\.png(\?|$)/.test(l.getAttribute('href') ?? '') && /icon/.test(l.rel)),
      appleTouch: icones.some((l) => l.rel === 'apple-touch-icon'),
      manifesto: icones.some((l) => l.rel === 'manifest'),
    };
  }
  const fps = semFps ? null : await new Promise((ok) => {
    let n = 0;
    for (const item of amostra) item.inicial = transformacao(item.el);
    // A change only counts while the element is still visible, by the same rule as the first reading;
    // a recheck that could not test occlusion does not confirm it.
    const aindaVisivel = (el) => {
      ligarPonteiro();
      fracoes.delete(el);
      opacas.clear();
      reconferindo = true;
      const area = areaVista(el);
      reconferindo = false;
      desligarPonteiro();
      return area > 0 && fracoes.get(el) !== null;
    };
    const t0 = performance.now();
    let proximaLeitura = t0 + 200;
    const passo = (t) => {
      n++;
      // Sample the candidates during the existing FPS window, a few reads apart.
      if (t >= proximaLeitura) {
        for (const item of amostra) {
          if (!item.mudou && item.el.isConnected) item.mudou = transformacao(item.el) !== item.inicial && aindaVisivel(item.el);
        }
        proximaLeitura = t + 200;
      }
      if (t - t0 < 1000) requestAnimationFrame(passo);
      else ok((n * 1000) / (t - t0));
    };
    requestAnimationFrame(passo);
  });
  return {
    largura: larguraTela,
    cores: [...vistos].map(([cor, area]) => ({ cor, area })),
    fontesPx: [...fontes],
    visto: { ...visto, cores: [...coresVistas].filter(([, area]) => area >= MIN_AREA).map(([cor, area]) => ({ cor, area })), fontesPx: [...fontesVistas] },
    sombras, vidros, transform3d, transformados,
    animacoes: animacoes.length,
    amostraDeMovimento: semFps ? null : { observados: amostra.length, mudaram: amostra.filter((s) => s.mudou).length },
    scrollTimeline,
    viewTransition: 'startViewTransition' in document && !!document.querySelector('[style*="view-transition-name"], [class*="vt-"]'),
    canvas: canvas.length,
    webgl,
    numerosVisiveis,
    imagens: imagens.length,
    imagensCarregadas,
    alturaPagina,
    composicao,
    tecnicas,
    navegacao,
    compartilhamento,
    overflowHorizontal: document.documentElement.scrollWidth > larguraTela + 1,
    textoMenorPx: Number.isFinite(textoMenorPx) ? textoMenorPx : null,
    textoMenorPxFora: Number.isFinite(textoMenorPxFora) ? textoMenorPxFora : null,
    fps: fps === null ? null : Math.round(fps),
  };
};

// Captures and measures a page (file path or URL) at each width. Returns [{ largura, captura, metricas }].
// Waits until the page stops mounting UI: no DOM mutation for `quietoMs` (default 500 ms), capped at
// `tetoMs` (3 s), then two animation frames. Scripts that build the hero scene, split titles into lines
// or mark the current chapter after load finish before the measurement.
export async function aguardarAssentar(pagina, { quietoMs = 500, tetoMs = 3000 } = {}) {
  await pagina.evaluate(({ quietoMs, tetoMs }) => new Promise((ok) => {
    let timer = null;
    const fim = () => { obs.disconnect(); clearTimeout(teto); requestAnimationFrame(() => requestAnimationFrame(ok)); };
    const obs = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(fim, quietoMs); });
    obs.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
    timer = setTimeout(fim, quietoMs);
    const teto = setTimeout(fim, tetoMs);
  }), { quietoMs, tetoMs }).catch(() => {});
}

export async function captureAndMeasure(alvo, { larguras = [390, 1440], pasta = 'saida/capturas', env = process.env } = {}) {
  const { chromium } = await loadPlaywright(env);
  const url = /^https?:\/\//.test(alvo) ? alvo : pathToFileURL(resolve(alvo)).href;
  if (!/^https?:/.test(alvo) && !existsSync(resolve(alvo))) throw new Error(`Arquivo não encontrado: ${alvo}`);
  mkdirSync(pasta, { recursive: true });
  const navegador = await chromium.launch();
  const resultado = [];
  try {
    for (const largura of larguras) {
      const pagina = await navegador.newPage({ viewport: { width: largura, height: largura < 600 ? 844 : 900 }, deviceScaleFactor: 1 });
      // Resources that failed while loading make the measurement unreliable (a local test server that
      // resets connections, a CDN hiccup): they are reported next to the metrics, never silently scored.
      const falhas = [];
      pagina.on('requestfailed', (r) => falhas.push(`${r.url()} (${r.failure()?.errorText ?? 'falhou'})`));
      pagina.on('response', (r) => { if (r.status() >= 400) falhas.push(`${r.url()} (${r.status()})`); });
      await pagina.goto(url, { waitUntil: 'networkidle' });
      await pagina.evaluate(() => document.fonts && document.fonts.ready);
      await pagina.waitForTimeout(700);
      const captura = join(pasta, `${basename(alvo).replace(/\W+/g, '-').replace(/-html$/, '')}-${largura}.png`);
      // Measure before the full-page capture: to shoot the whole page the browser stretches the viewport
      // to the full height, which fires every observer (scroll-spy, hero scene, reveals) and leaves the
      // page in a state no visitor sees. Two frames first, so scripts that run on load have settled.
      await aguardarAssentar(pagina);
      const metricas = await pagina.evaluate(MEDIR);
      await pagina.screenshot({ path: captura, fullPage: true });
      resultado.push({ largura, captura, metricas, recursosFalhos: [...new Set(falhas)] });
      await pagina.close();
    }
  } finally {
    await navegador.close();
  }
  return resultado;
}

// Renders a thumbnail SVG (1200 x 630) to JPEG at the given density (2x by default). `css` carries the
// @font-face rules the SVG's families need; without Playwright it throws, and the caller keeps the SVG.
// `fontes` ([{ familia, arquivo, peso }]) are embedded as data URLs: a page set with setContent has no
// origin, so the browser refuses file:// fonts and the thumbnail would fall back to system faces.
export async function renderThumb(svg, saida, { densidade = 2, qualidade = 88, css = '', fontes = [], env = process.env } = {}) {
  const { readFileSync } = await import('node:fs');
  const faces = fontes.map((f) => `@font-face { font-family: "${f.familia}"; font-weight: ${f.peso ?? '100 900'}; src: url(data:font/woff2;base64,${readFileSync(f.arquivo).toString('base64')}) format("woff2"); }`).join(' ');
  css = `${faces} ${css}`;
  const pw = await loadPlaywright(env);
  if (!pw) throw new Error('Playwright indisponível: defina PLAYWRIGHT_MODULE para renderizar o thumb');
  const navegador = await pw.chromium.launch();
  try {
    const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: densidade });
    await pagina.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css} html,body{margin:0;padding:0;background:#000} svg{display:block}</style></head><body>${svg}</body></html>`, { waitUntil: 'load' });
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.screenshot({ path: saida, type: 'jpeg', quality: qualidade, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  } finally {
    await navegador.close();
  }
  return { saida, largura: 1200 * densidade, altura: 630 * densidade };
}
