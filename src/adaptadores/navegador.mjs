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
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight * 3) continue;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) === 0) continue;
    const area = Math.min(r.width, larguraTela) * Math.min(r.height, innerHeight);
    const somar = (cor, peso) => { if (cor && !/rgba\([^)]*,\s*0\)$/.test(cor) && cor !== 'transparent') vistos.set(cor, (vistos.get(cor) ?? 0) + peso); };
    somar(s.backgroundColor, area);
    if (s.backgroundImage && s.backgroundImage !== 'none') for (const c of s.backgroundImage.match(/rgba?\([^)]*\)|oklch\([^)]*\)/g) ?? []) somar(c, area / 3);
    const temTexto = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (temTexto) {
      const px = parseFloat(s.fontSize);
      fontes.add(px);
      if (!principal || principal.contains(el)) textoMenorPx = Math.min(textoMenorPx, px);
      else textoMenorPxFora = Math.min(textoMenorPxFora, px);
      somar(s.color, Math.min(area, px * px * 20));
    }
    if (s.boxShadow !== 'none' || s.filter.includes('drop-shadow')) sombras++;
    if (s.backdropFilter && s.backdropFilter !== 'none') vidros++;
    if (s.transform !== 'none') transformados++;
    if (s.transform.includes('matrix3d') || s.perspective !== 'none' || s.transformStyle === 'preserve-3d') transform3d++;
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
  const secoes = [...document.querySelectorAll('section, article')].filter((s) => visivel(s) && s.querySelector('h1, h2, h3')).length;
  const palavras = (texto.trim().match(/\S+/g) ?? []).length;
  const midiaVisivel = [...document.querySelectorAll('img, video, canvas, svg, picture')].filter((m) => { const r = m.getBoundingClientRect(); return r.width >= 120 && r.height >= 80; }).length;
  const lum = (cor) => { const m = String(cor).match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/); if (!m) return null; const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(+m[1]) + 0.7152 * f(+m[2]) + 0.0722 * f(+m[3]); };
  const fundoDe = (el) => { let e = el; for (let k = 0; e && k < 10; k++) { const bg = getComputedStyle(e).backgroundColor; if (bg && bg !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(bg)) return bg; e = e.parentElement; } return 'rgb(255, 255, 255)'; };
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
  const composicao = { sobrepostos, titulos: titulos.length, titulosLongos, paragrafos: paragrafos.length, justificados, hifenizados, medidaMedianaPx, paragrafoPx, fonteDeSistema, familiaTitulo, familiaTexto, textoCortado, blocosRolando, secoes, palavras, midiaVisivel, contrasteBaixo, textosMedidos };
  // Vanguard techniques on screen (guide 44, fundamentos/assinatura.mjs): fixed WebGL scene, Rive,
  // video, pinned narrative, virtual scroll, scroll theme, variable type, split text, transitions,
  // snap, custom cursor, preloader, marquee, masks, sound and keyboard hints.
  const vgScripts = [...document.scripts].map((s) => s.src).join(' ');
  const vgCodigo = vgScripts + ' ' + [...document.querySelectorAll('script:not([src])')].map((s) => s.textContent).join('\n').slice(0, 1e6);
  let vgCss = '';
  for (const f of document.styleSheets) { try { for (const r of f.cssRules) vgCss += r.cssText + '\n'; } catch { /* folha de outra origem */ } }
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
  const vgLetreiroAnimado = animacoes.some((a) => { try { return a.playState === 'running' && !(window.CSSTransition && a instanceof CSSTransition) && vgVisivel(a.effect?.target) && vgMoveX(a.effect.getKeyframes()); } catch { return false; } });
  const vgLetreiroPorClasse = [...document.querySelectorAll('[class*="marquee" i], [class*="ticker" i], [class*="letreiro" i]')].some(vgVisivel);
  const vgSecoes = [...document.querySelectorAll('section, article')].filter((s) => s.getBoundingClientRect().height > 200);
  const vgPrimeira = vgSecoes[0];
  const vgUltima = vgSecoes[vgSecoes.length - 1];
  const vgLuz = (el) => lum(fundoDe(el));
  const tecnicas = {
    cenaFixa: canvas.some((c) => { try { return c.getContext('2d') === null && vgPreso(c); } catch { return false; } }),
    rive: !!window.rive || /rive/i.test(vgScripts) || !!document.querySelector('[data-rive], rive-player, canvas[class*="rive" i]'),
    videos: [...document.querySelectorAll('video')].filter((v) => v.getBoundingClientRect().width >= 200).length,
    fixos: vgFixos,
    rolagemVirtual: !!(window.lenis || window.Lenis) || /lenis|locomotive-scroll/i.test(vgCodigo + document.documentElement.className) || (document.documentElement.scrollHeight <= innerHeight + 10 && vgTodos.length > 200 && canvas.length > 0),
    temaPorRolagem: !!(vgPrimeira && vgUltima && vgPrimeira !== vgUltima && vgLuz(vgPrimeira) !== null && vgLuz(vgUltima) !== null && Math.abs(vgLuz(vgPrimeira) - vgLuz(vgUltima)) > 0.4),
    fontesVariaveis,
    textoDividido: document.querySelectorAll('[class*="word" i], [class*="char" i], [class*="split" i], [class*="line" i]').length,
    viewTransitions: /view-transition|startViewTransition/.test(vgCss + vgCodigo),
    snap: /scroll-snap-type/.test(vgCss),
    // Custom cursor: the body hides the system cursor, or a visible fixed element named cursor lets
    // the pointer pass through it. A `cursor: none` left in a stylesheet does not count.
    cursor: getComputedStyle(document.body).cursor === 'none' || [...document.querySelectorAll('[class*="cursor" i]')].some((el) => { const s = getComputedStyle(el); return vgVisivel(el) && s.position === 'fixed' && s.pointerEvents === 'none'; }),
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
  const fps = semFps ? null : await new Promise((ok) => {
    let n = 0;
    const t0 = performance.now();
    const passo = (t) => { n++; if (t - t0 < 1000) requestAnimationFrame(passo); else ok((n * 1000) / (t - t0)); };
    requestAnimationFrame(passo);
  });
  return {
    largura: larguraTela,
    cores: [...vistos].map(([cor, area]) => ({ cor, area })),
    fontesPx: [...fontes],
    sombras, vidros, transform3d, transformados,
    animacoes: animacoes.length,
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
    overflowHorizontal: document.documentElement.scrollWidth > larguraTela + 1,
    textoMenorPx: Number.isFinite(textoMenorPx) ? textoMenorPx : null,
    textoMenorPxFora: Number.isFinite(textoMenorPxFora) ? textoMenorPxFora : null,
    fps: fps === null ? null : Math.round(fps),
  };
};

// Captures and measures a page (file path or URL) at each width. Returns [{ largura, captura, metricas }].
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
      await pagina.goto(url, { waitUntil: 'networkidle' });
      await pagina.evaluate(() => document.fonts && document.fonts.ready);
      await pagina.waitForTimeout(700);
      const captura = join(pasta, `${basename(alvo).replace(/\W+/g, '-').replace(/-html$/, '')}-${largura}.png`);
      await pagina.screenshot({ path: captura, fullPage: true });
      const metricas = await pagina.evaluate(MEDIR);
      resultado.push({ largura, captura, metricas });
      await pagina.close();
    }
  } finally {
    await navegador.close();
  }
  return resultado;
}
