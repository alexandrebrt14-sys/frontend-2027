// Site capture (outside the zero-dependency core): opens a page or portal in Chromium, follows
// same-origin links (navigation first) and inspects each page: rendered metrics at each width, plus
// stack, structure, data, motion, modern CSS and speed. The result feeds src/diagnostico.mjs.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { clsSessionValue } from '../algoritmos/qualidade/diagnostico.mjs';
import { DETECCAO_PLATAFORMA, PLATAFORMA_RENOMEADOS } from '../algoritmos/fundamentos/plataforma.mjs';
import { loadPlaywright, MEDIR, aguardarAssentar } from './navegador.mjs';

// Runs inside the page: what the site is made of. `plataforma` and `renomeados` arrive as arguments
// (patterns from fundamentos/plataforma.mjs), so the catalog stays the single source of truth.
export const INSPECIONAR = ({ plataforma = {}, renomeados = [] } = {}) => {
  const q = (sel) => document.querySelectorAll(sel).length;
  // A block that throws on one element becomes a warning with its name; the rest of the page is read.
  const falhasDeInspecao = [];
  const falhou = (bloco, e) => falhasDeInspecao.push({ bloco, erro: String(e?.message ?? e).slice(0, 160) });
  // The destination of a link, the only way it is read: inside <svg>, `href` is an SVGAnimatedString.
  const destinoDe = (a) => {
    const h = typeof a.href === 'string' ? a.href : (a.href?.baseVal ?? a.getAttribute('href'));
    if (h == null) return null;
    try { return new URL(h, document.baseURI).href; } catch { return h; }
  };
  const scripts = [...document.scripts].map((x) => x.src).join(' ');
  const html = document.documentElement.outerHTML.slice(0, 400000);
  const stack = {
    next: !!(window.__NEXT_DATA__ || window.next || /\/_next\//.test(scripts)),
    react: !!(window.React || window.__NEXT_DATA__ || document.querySelector('[data-reactroot]') || Object.keys(document.body).some((k) => k.startsWith('__react'))),
    vue: !!(window.Vue || document.querySelector('[data-v-app]')),
    svelte: /svelte-/.test(html),
    astro: !!document.querySelector('astro-island'),
    tailwind: (html.match(/class="[^"]*\b(?:px|py|mt|mb|gap|text|bg|rounded)-[\w/[\]-]+/g) ?? []).length > 20,
    echarts: !!(window.echarts || document.querySelector('[_echarts_instance_]')),
    chartjs: !!window.Chart,
    d3: !!window.d3,
    three: !!window.THREE || /three(\.module)?(\.min)?\.js/.test(scripts),
    gsap: !!window.gsap,
    lottie: !!(window.lottie || document.querySelector('lottie-player, dotlottie-player')),
    mermaid: !!window.mermaid || !!document.querySelector('.mermaid'),
  };
  let cssTexto = '';
  let inacessiveis = 0;
  for (const folha of document.styleSheets) {
    try { for (const r of folha.cssRules) cssTexto += `${r.cssText}\n`; } catch { inacessiveis++; }
  }
  cssTexto += [...document.querySelectorAll('style')].map((x) => x.textContent).join('\n');
  const PADROES = {
    container: /@container/, has: /:has\(/, oklch: /oklch\(/, colorMix: /color-mix\(/, layer: /@layer/, property: /@property/,
    subgrid: /subgrid/, viewTransition: /view-transition/, scrollTimeline: /animation-timeline|scroll-timeline|view-timeline/,
    scope: /@scope/, anchor: /anchor-name|position-anchor/, textWrap: /text-wrap(-style)?:\s*(balance|pretty)/,
  };
  const cssModerno = Object.fromEntries(Object.entries(PADROES).map(([k, r]) => [k, r.test(cssTexto)]));
  const casa = (padrao) => { try { return new RegExp(padrao, 'i').test(cssTexto); } catch { return false; } };
  const recursosPlataforma = Object.fromEntries(Object.entries(plataforma).map(([id, d]) => {
    if (d.css) return [id, casa(d.css)];
    try { return [id, Boolean(d.html && document.querySelector(d.html))]; } catch { return [id, false]; }
  }));
  const renomeadosVistos = renomeados.filter((x) => casa(x.css) && !(x.semCss && casa(x.semCss))).map((x) => x.id);
  const fontes = new Set();
  let transicoes = 0;
  for (const el of [...document.querySelectorAll('body *')].slice(0, 4000)) {
    const s = getComputedStyle(el);
    fontes.add(s.fontFamily.split(',')[0].replace(/["']/g, '').trim());
    if (parseFloat(s.transitionDuration) > 0) transicoes++;
  }
  const svgsGrafico = [...document.querySelectorAll('svg')].filter((v) => v.querySelectorAll('rect, path, circle, line').length > 20).length;
  const imgs = [...document.images];
  const nav = performance.getEntriesByType('navigation')[0];
  const recursos = performance.getEntriesByType('resource');
  const bytes = recursos.reduce((t, r) => t + (r.transferSize || 0), 0) + (nav?.transferSize || 0);
  const bytesJs = recursos.filter((r) => r.initiatorType === 'script').reduce((t, r) => t + (r.transferSize || 0), 0);
  const lcp = window.__feLcp ?? null;
  const cls = window.__feCls ?? null;
  const origem = location.origin;
  const mesmos = (sel) => [...new Set([...document.querySelectorAll(sel)].map((a) => destinoDe(a)?.split('#')[0] ?? '').filter((h) => { try { return new URL(h).origin === origem && /^https?:/.test(h); } catch { return false; } }))];
  // Bounded inventory, without form values. Counts are observations, not permission to remove UI.
  let truncado = false;
  const visivel = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (e.checkVisibility ? e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : getComputedStyle(e).visibility !== 'hidden'); };
  const inventario = (sel, teto) => { const all = [...document.querySelectorAll(sel)].filter(visivel); if (all.length > teto) truncado = true; return all.slice(0, teto); };
  const naTela = (e) => { const r = e.getBoundingClientRect(); return visivel(e) && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const elementos = [...document.querySelectorAll('body *')];
  let sistema = null;
  try {
    // What can be reported as lost (actions, destinations, forms, fields) is complete up to a high ceiling,
    // once per destination and label. Past it the list says `cortado`, so an absence is not read as a loss.
    const TETO_DE_FUNCAO = 2000;
    const totais = {};
    const completo = (nome, lista) => { if (lista.length <= TETO_DE_FUNCAO) return lista; totais[nome] = lista.length; return lista.slice(0, TETO_DE_FUNCAO); };
    const semRepetir = (itens) => {
      const vistos = new Map();
      // A primary action keeps one entry per region: the competing-actions heuristic groups by region.
      for (const x of itens) { const k = JSON.stringify([x.destino, x.rotulo, x.primaria ? x.regiao : null]); if (!vistos.has(k)) vistos.set(k, x); }
      return [...vistos.values()];
    };
    const todos = (sel) => inventario(sel, Infinity);
    const alvo = (e) => e.id ? `#${CSS.escape(e.id)}` : `${e.tagName.toLowerCase()}${e.classList.length ? '.' + [...e.classList].slice(0, 2).map((c) => CSS.escape(c)).join('.') : ''}`;
    const texto = (e) => (e.innerText || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
    const regiao = (e) => { const s = e.closest('section, article, header, footer, nav, main'); return s ? alvo(s) : 'body'; };
    const hash = (v) => { let n = 2166136261; for (let i = 0; i < v.length; i++) n = Math.imul(n ^ v.charCodeAt(i), 16777619); return (n >>> 0).toString(16); };
    const acoes = completo('acoes', semRepetir(todos('button, [role=button], a[href]').map((e) => ({ alvo: alvo(e), regiao: regiao(e), rotulo: texto(e).slice(0, 100), destino: destinoDe(e),
      primaria: (e.hasAttribute('data-primary') && e.getAttribute('data-primary') !== 'false') || e.dataset.variant === 'primary' || /(?:^|[-_\s])primary(?:$|[-_\s])/.test(e.className) }))));
    const secoes = inventario('main section, main article, body > section, body > article', 100).filter((e) => !e.querySelector('section, article')).map((e) => {
      const t = texto(e); if (t.length > 12000) truncado = true;
      return { alvo: alvo(e), titulo: texto(e.querySelector('h2,h3') ?? e).slice(0, 100), caracteres: t.length, assinatura: t.length <= 12000 ? hash(t) : null };
    });
    const componentes = inventario('[data-component]', 160).map((e) => { const s = getComputedStyle(e); return { alvo: alvo(e), papel: e.dataset.component, variante: e.dataset.variant ?? 'padrao', estilo: [s.fontFamily, s.fontSize, s.fontWeight, s.color, s.backgroundColor, s.borderRadius, s.boxShadow].join('|') }; });
    const navegacao = completo('navegacao', semRepetir(todos('header nav a[href], body > nav a[href]').map((e) => ({ alvo: alvo(e), rotulo: texto(e).slice(0, 100), destino: destinoDe(e), regiao: e.closest('nav')?.getAttribute('aria-label') ?? 'principal' }))));
    if (elementos.length > 4000) truncado = true;
    const fixos = elementos.slice(0, 4000).filter((e) => ['fixed', 'sticky'].includes(getComputedStyle(e).position) && naTela(e));
    const externos = fixos.filter((e) => !fixos.some((pai) => pai !== e && pai.contains(e)));
    if (externos.length > 20) truncado = true;
    const retangulos = externos.slice(0, 20).map((e) => { const r = e.getBoundingClientRect(); return { x: Math.max(0, r.left), y: Math.max(0, r.top), direita: Math.min(innerWidth, r.right), baixo: Math.min(innerHeight, r.bottom) }; });
    // Rectangle union avoids counting nested or overlapping bars twice.
    const xs = [...new Set(retangulos.flatMap((r) => [r.x, r.direita]))].sort((a, b) => a - b);
    let areaFixa = 0;
    for (let i = 1; i < xs.length; i++) {
      const ys = retangulos.filter((r) => r.x < xs[i] && r.direita > xs[i - 1]).map((r) => [r.y, r.baixo]).sort((a, b) => a[0] - b[0]);
      let total = 0, fim = 0;
      for (const [inicio, baixo] of ys) { total += Math.max(0, baixo - Math.max(inicio, fim)); fim = Math.max(fim, baixo); }
      areaFixa += total * (xs[i] - xs[i - 1]);
    }
    const animacoes = document.getAnimations();
    const continuos = new Set(animacoes.filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity && a.effect.target instanceof Element && naTela(a.effect.target)).map((a) => a.effect.target)).size;
    const caminho = (url) => { try { const u = new URL(url, location.href); return u.origin === location.origin ? u.pathname + u.search + u.hash : u.href; } catch { return url; } };
    const funcoes = completo('funcoes', [...new Set([
      ...todos('form').map((e) => `form:${e.id || caminho(e.action)}:${e.method}`),
      ...todos('input:not([type=hidden]), select, textarea').map((e) => `campo:${e.name || e.id || e.type || e.tagName}`),
      ...todos('table, canvas, video').map((e, i) => `${e.tagName.toLowerCase()}:${e.id || i}`),
    ])]);
    sistema = { versao: 1, tema: document.documentElement.dataset.theme ?? document.documentElement.getAttribute('data-color-mode') ?? 'padrao', acoes, secoes, componentes, navegacao, funcoes,
      movimentos: { continuos }, camadas: { quantidade: externos.length, fracaoViewport: areaFixa / (innerWidth * innerHeight) }, truncado,
      ...(Object.keys(totais).length ? { cortado: true, totais } : {}) };
  } catch (e) { falhou('inventario', e); }
  let agentes = null;
  try {
    // What an AI agent reads and operates: named actions and fields, structured data, regions, Markdown
    // alternate and WebMCP (API in this browser or forms annotated with tool* attributes, provisional).
    const nomeDe = (e) => (e.innerText || e.getAttribute('aria-label') || e.getAttribute('title') || e.querySelector('img[alt]')?.alt || '').replace(/\s+/g, ' ').trim();
    const acoesAgente = [...document.querySelectorAll('button, [role=button], a[href]')].filter(visivel).slice(0, 300);
    const camposAgente = [...document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea')].filter(visivel).slice(0, 120);
    const tiposLd = [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => {
      try { const j = JSON.parse(s.textContent); const lista = Array.isArray(j) ? j : j['@graph'] ?? [j]; return lista.flatMap((x) => [].concat(x?.['@type'] ?? [])); } catch { return ['inválido']; }
    });
    agentes = {
      acoes: acoesAgente.length, acoesNomeadas: acoesAgente.filter((e) => nomeDe(e).length > 1).length,
      campos: camposAgente.length, camposNomeados: camposAgente.filter((e) => e.name || e.labels?.length || e.getAttribute('aria-label')).length,
      formularios: q('form'),
      jsonLd: [...new Set(tiposLd.map(String))].slice(0, 12),
      marcos: { main: q('main') > 0, nav: q('nav') > 0, header: q('header') > 0, footer: q('footer') > 0 },
      markdownAlternativo: Boolean(document.querySelector('link[rel="alternate"][type="text/markdown"]')),
      webmcp: { api: 'modelContext' in navigator, formulariosAnotados: [...document.querySelectorAll('form')].filter((f) => [...f.attributes].some((a) => /^tool/i.test(a.name))).length },
    };
  } catch (e) { falhou('agentes', e); }
  let sinaisIa = null;
  try {
    // The AI look on the rendered page (qualidade/cara-de-ia.mjs reads it): centered hero with a pill
    // badge above the title, gradient text, blue-violet gradients, three equal cards with an icon on top,
    // emoji as icons, uppercase eyebrows in series and generic landing copy. Bounded scans only.
    const rgbs = (texto) => [...String(texto).matchAll(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/g)].map((m) => m.slice(1, 4).map(Number));
    const matizSat = ([r, g, b]) => { const [x, y, z] = [r / 255, g / 255, b / 255]; const max = Math.max(x, y, z); const min = Math.min(x, y, z); const d = max - min; if (!d) return [0, 0]; const h = max === x ? ((y - z) / d) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4; return [(h * 60 + 360) % 360, d / (1 - Math.abs(max + min - 1) || 1)]; };
    // Tones of the gradient stops: rgb() by HSL hue, oklch() by its own hue (Tailwind 4 keeps oklch).
    const tons = (img) => [
      ...rgbs(img).map(matizSat).filter(([, s]) => s > 0.35).map(([h]) => (h >= 200 && h < 250 ? 'azul' : h >= 250 && h <= 300 ? 'violeta' : null)),
      ...[...String(img).matchAll(/oklch\(\s*[\d.]+%?\s+([\d.]+)\s+([\d.]+)/g)].filter((m) => Number(m[1]) > 0.1).map((m) => { const h = Number(m[2]); return h >= 230 && h < 285 ? 'azul' : h >= 285 && h <= 320 ? 'violeta' : null; }),
    ];
    const azulVioleta = (img) => { const t = tons(img); return t.includes('azul') && t.includes('violeta'); };
    const amostra = elementos.slice(0, 2500);
    const h1Ia = document.querySelector('h1');
    const rH1 = h1Ia?.getBoundingClientRect();
    // Centered by alignment, or by geometry of the text itself (a full-width block H1 is centered as a
    // box even when its text sits on the left, so the box alone is not evidence).
    const rTextoH1 = (() => { if (!h1Ia) return null; const rg = document.createRange(); rg.selectNodeContents(h1Ia); return rg.getBoundingClientRect(); })();
    const heroiCentralizado = Boolean(h1Ia && visivel(h1Ia) && rH1.top < innerHeight && (getComputedStyle(h1Ia).textAlign === 'center' || (rTextoH1.width < innerWidth * 0.85 && rTextoH1.left > 48 && Math.abs(rTextoH1.left + rTextoH1.width / 2 - innerWidth / 2) < 16)));
    const seloAcimaDoTitulo = Boolean(rH1) && amostra.some((e) => {
      if (e === h1Ia || e.contains(h1Ia) || !visivel(e)) return false;
      const r = e.getBoundingClientRect();
      const t = (e.innerText || '').trim();
      return r.bottom <= rH1.top + 4 && r.bottom >= rH1.top - 140 && r.height <= 44 && r.height >= 16 && t.length >= 2 && t.length <= 48 && parseFloat(getComputedStyle(e).borderTopLeftRadius) >= r.height / 2 - 1 && r.left < rH1.right && r.right > rH1.left;
    });
    const titulos = [...document.querySelectorAll('h1, h2')].filter(visivel).slice(0, 60);
    const textoEmGradiente = titulos.filter((e) => { const s = getComputedStyle(e); return /text/.test(s.backgroundClip || s.webkitBackgroundClip || '') && /gradient/.test(s.backgroundImage); }).length;
    const gradienteAzulVioleta = amostra.filter((e) => { const img = getComputedStyle(e).backgroundImage; return img.includes('gradient') && azulVioleta(img); }).length;
    let trioDeCartoes = 0;
    for (const pai of amostra) {
      if (trioDeCartoes >= 5) break;
      const filhos = [...pai.children].filter(visivel);
      if (filhos.length !== 3 && filhos.length !== 6) continue;
      const rs = filhos.map((f) => f.getBoundingClientRect());
      if (rs[0].width < 140 || rs.some((r) => Math.abs(r.width - rs[0].width) > 2 || Math.abs(r.height - rs[0].height) > 12)) continue;
      const comIconeNoTopo = filhos.every((f, k) => { const ic = f.querySelector('svg, img, i[class*=icon]'); return ic && ic.getBoundingClientRect().top - rs[k].top < rs[k].height * 0.4 && f.querySelector('h2, h3, h4, strong'); });
      if (comIconeNoTopo) trioDeCartoes++;
    }
    const emojis = [...document.querySelectorAll('h1, h2, h3, h4, li, button, a')].slice(0, 600).filter((e) => /\p{Extended_Pictographic}/u.test((e.innerText || '').slice(0, 4))).length;
    const eyebrows = titulos.filter((e) => { const p = e.previousElementSibling; if (!p || !visivel(p)) return false; const s = getComputedStyle(p); const fs = parseFloat(s.fontSize); return s.textTransform === 'uppercase' && fs <= 15 && parseFloat(s.letterSpacing) >= fs * 0.08 && (p.innerText || '').trim().length <= 40; }).length;
    const GENERICO = /\b(desbloqueie|eleve|potencialize|revolucione|turbine|transforme (?:seu|sua)|leve (?:seu|sua) [\wç]+ ao próximo nível|o futuro (?:do|da|de)|tudo em um|unlock|elevate|supercharge|seamless|next level|game[- ]changer|all-in-one|revolutionize)\b/gi;
    const copyGenerica = [...new Set([...document.querySelectorAll('h1, h2, button, a')].slice(0, 300).flatMap((e) => ((e.innerText || '').match(GENERICO) ?? []).map((m) => m.toLowerCase())))].slice(0, 8);
    sinaisIa = { heroiCentralizado, seloAcimaDoTitulo, textoEmGradiente, gradienteAzulVioleta, trioDeCartoes, emojis, eyebrows, copyGenerica };
  } catch (e) { falhou('cara-de-ia', e); }
  let aplicado = null, h1 = null, folhaDePonteiro = null;
  try {
    // Applied, not declared (bank of 21/12/2026): a CSS feature, an animation or a library only counts
    // when it reaches an element the visitor sees, weighted by area. Same visibility rule as MEDIR.
    const MIN_AREA = 256;
    const tela = innerWidth * innerHeight;
    // Occlusion: same logic as the copy in MEDIR (navegador.mjs); change both together. Page code cannot
    // import. An opaque element painted over another hides it, judged on five points inside the window.
    const MIN_FRACAO = 0.25;
    const TETO_CONFERIDOS = 1500;
    folhaDePonteiro = new CSSStyleSheet();
    folhaDePonteiro.replaceSync('*, *::before, *::after { pointer-events: auto !important; }');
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
      if (conferidos < TETO_CONFERIDOS && el.getRootNode() === document && getComputedStyle(el).pointerEvents !== 'none') {
        conferidos++;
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
    const areaVista = (el, { animaOpacidade = false } = {}) => {
      if (!(el instanceof Element)) return 0;
      let { left, top, right, bottom } = el.getBoundingClientRect();
      for (let e = el; e; e = e.parentElement) {
        const s = getComputedStyle(e);
        if (s.display === 'none' || (e === el && s.visibility === 'hidden') || (!animaOpacidade && Number(s.opacity) === 0 && s.animationName === 'none')) return 0;
        if (e !== el && e !== document.body && e !== document.documentElement && /hidden|clip/.test(`${s.overflowX} ${s.overflowY}`)) {
          const c = e.getBoundingClientRect();
          left = Math.max(left, c.left); top = Math.max(top, c.top); right = Math.min(right, c.right); bottom = Math.min(bottom, c.bottom);
        }
      }
      left = Math.max(left, -scrollX); top = Math.max(top, -scrollY);
      right = Math.min(right, Math.max(innerWidth, document.documentElement.scrollWidth) - scrollX);
      let area = Math.max(0, right - left) * Math.max(0, bottom - top);
      if (area < MIN_AREA) return 0;
      const c = naJanela(left, top, right, bottom);
      if (!c) { naoConferidos.add(el); return area; }
      const f = fracaoEm(el, c);
      if (f !== null) area -= (c.right - c.left) * (c.bottom - c.top) * (1 - f);
      return area >= MIN_AREA ? area : 0;
    };
    // Full weight at 2% of the screen (a card, a small chart); several small elements add up.
    const peso = (area) => Number(Math.min(1, area / (tela * 0.02)).toFixed(3));
    const somaDe = (lista) => lista.reduce((t, el) => t + peso(areaVista(el)), 0);

    // Style rules that are in force (matching @media and @supports), with the grouping they sit in.
    const regras = [];
    const quadrosDefinidos = new Set();
    const propriedadesRegistradas = [];
    let transicaoDeDocumento = false;
    const andar = (lista, ctx) => {
      for (const r of lista) {
        const tipo = r.constructor.name;
        if (r.selectorText !== undefined) {
          let sel = r.selectorText;
          if (ctx.pai) sel = sel.includes('&') ? sel.replaceAll('&', `:is(${ctx.pai})`) : `:is(${ctx.pai}) ${sel}`;
          if (ctx.escopo) sel = sel.includes(':scope') ? sel.replaceAll(':scope', `:is(${ctx.escopo})`) : `:is(${ctx.escopo}) ${sel}`;
          regras.push({ sel, css: r.style?.cssText ?? '', ctx });
          if (r.cssRules?.length) andar(r.cssRules, { ...ctx, pai: sel, escopo: null });
        } else if (tipo === 'CSSNestedDeclarations') regras.push({ sel: ctx.pai ?? ctx.escopo ?? '*', css: r.style?.cssText ?? '', ctx });
        else if (tipo === 'CSSKeyframesRule') quadrosDefinidos.add(r.name);
        else if (tipo === 'CSSPropertyRule') propriedadesRegistradas.push(r.name);
        else if (/^@view-transition/.test(r.cssText)) transicaoDeDocumento = true;
        else if (r.styleSheet) { try { andar(r.styleSheet.cssRules, ctx); } catch { /* importada de outra origem */ } }
        else if (r.cssRules) {
          if (tipo === 'CSSMediaRule' && !matchMedia(r.media.mediaText).matches) continue;
          if (tipo === 'CSSSupportsRule' && !CSS.supports(r.conditionText)) continue;
          andar(r.cssRules, { ...ctx, container: ctx.container || tipo === 'CSSContainerRule', layer: ctx.layer || tipo === 'CSSLayerBlockRule', scope: ctx.scope || tipo === 'CSSScopeRule', escopo: tipo === 'CSSScopeRule' ? r.start ?? ctx.escopo : ctx.escopo });
        }
      }
    };
    for (const folha of [...document.styleSheets, ...(document.adoptedStyleSheets ?? [])]) { try { andar(folha.cssRules, {}); } catch { /* folha de outra origem */ } }
    // From here on the hit test also sees pointer-events: none elements; removed after the last use.
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, folhaDePonteiro];
    const casados = new Map();
    const elementosDe = (seletor) => {
      if (!casados.has(seletor)) {
        const limpo = seletor.replace(/::[\w-]+(\([^)]*\))?|:(before|after|hover|active|focus-visible|focus-within|focus)\b/g, '').trim();
        let achados = [];
        try { achados = [...document.querySelectorAll(!limpo || /[>+~,]$/.test(limpo) ? `${limpo} *` : limpo)].slice(0, 200); } catch { /* seletor que o DOM não consulta */ }
        casados.set(seletor, achados.map((el) => [el, areaVista(el)]).filter(([, a]) => a > 0));
      }
      return casados.get(seletor);
    };
    const vivas = regras.map((r) => ({ ...r, els: elementosDe(r.sel), decls: r.css.split(/;\s*/).filter(Boolean) })).filter((r) => r.els.length);
    // A custom property counts when something applied reads it (directly or through another one).
    const lidas = new Set();
    const ler = (t) => { for (const m of t.matchAll(/var\(\s*(--[\w-]+)/g)) lidas.add(m[1]); };
    for (const r of vivas) for (const d of r.decls) if (!d.startsWith('--')) ler(d);
    for (const el of document.querySelectorAll('[style*="var("]')) if (areaVista(el)) ler(el.getAttribute('style'));
    for (let antes = -1; antes !== lidas.size;) { antes = lidas.size; for (const r of vivas) for (const d of r.decls) if (d.startsWith('--') && lidas.has(d.split(':')[0])) ler(d); }
    const areaDe = Object.fromEntries(Object.keys(PADROES).map((k) => [k, new Map()]));
    const marcar = (k, el, a) => areaDe[k].set(el, a);
    for (const r of vivas) {
      const css = r.decls.filter((d) => !d.startsWith('--') || lidas.has(d.split(':')[0])).join('; ');
      for (const [el, a] of r.els) {
        if (r.ctx.container) { let c = el.parentElement; while (c && getComputedStyle(c).containerType === 'normal') c = c.parentElement; if (c) marcar('container', el, a); }
        if (r.ctx.layer) marcar('layer', el, a);
        if (r.ctx.scope) marcar('scope', el, a);
        if (PADROES.has.test(r.sel)) marcar('has', el, a);
        for (const k of ['oklch', 'colorMix', 'subgrid', 'textWrap']) if (PADROES[k].test(css)) marcar(k, el, a);
        if (/view-transition-name:\s*(?!none)/.test(css)) marcar('viewTransition', el, a);
        if (/(anchor-name|position-anchor):\s*(?!none)/.test(css)) marcar('anchor', el, a);
        if (/(animation-timeline|scroll-timeline(-name)?|view-timeline(-name)?):\s*(?!auto|none)/.test(css) && (!/animation-timeline/.test(css) || getComputedStyle(el).animationName.split(', ').some((n) => quadrosDefinidos.has(n)))) marcar('scrollTimeline', el, a);
        for (const nome of propriedadesRegistradas) if (lidas.has(nome) && css.includes(`var(${nome}`)) marcar('property', el, a);
      }
    }
    if (transicaoDeDocumento) marcar('viewTransition', document.body, tela);
    const cssAplicado = Object.fromEntries(Object.entries(areaDe).map(([k, m]) => [k, peso([...m.values()].reduce((t, a) => t + a, 0))]));
    // @keyframes running on, or named by, something visible (pseudo-elements come from getAnimations).
    const usados = new Map();
    const usar = (nome, el) => { if (quadrosDefinidos.has(nome)) usados.set(nome, Math.max(usados.get(nome) ?? 0, peso(areaVista(el, { animaOpacidade: true })))); };
    for (const el of document.querySelectorAll('body, body *')) { const n = getComputedStyle(el).animationName; if (n !== 'none') for (const nome of n.split(', ')) usar(nome, el); }
    for (const a of document.getAnimations()) if (a.animationName) usar(a.animationName, a.effect?.target);
    const webgl = (c) => { try { return c.getContext('2d') === null; } catch { return false; } };
    const telas3d = [...document.querySelectorAll('canvas')].filter((c) => /^three/i.test(c.dataset.engine ?? '') || (stack.three && webgl(c)));
    const desenhos = [...document.querySelectorAll('svg')];
    const limitar1 = (x) => Number(Math.min(1, x).toFixed(3));
    aplicado = {
      css: cssAplicado,
      keyframes: Number([...usados.values()].reduce((t, w) => t + w, 0).toFixed(3)),
      keyframesUsados: [...usados.values()].filter(Boolean).length,
      keyframesDeclarados: quadrosDefinidos.size,
      // What each library drew: GSAP marks its targets (_gsap), D3 binds data to the SVG nodes.
      bibliotecas: {
        gsap: limitar1(somaDe([...document.querySelectorAll('body *')].filter((el) => el._gsap))),
        three: limitar1(somaDe(telas3d)),
        d3: limitar1(somaDe(desenhos.filter((v) => v.__data__ !== undefined || [...v.querySelectorAll('*')].some((n) => n.__data__ !== undefined)))),
        echarts: limitar1(somaDe([...document.querySelectorAll('[_echarts_instance_]')].filter((e) => e.querySelector('canvas, svg')))),
      },
      canvas: Number(somaDe([...document.querySelectorAll('canvas')]).toFixed(3)),
      svgsGrafico: Number(somaDe(desenhos.filter((v) => v.querySelectorAll('rect, path, circle, line').length > 20)).toFixed(3)),
    };
    h1 = [...document.querySelectorAll('h1')].find((e) => areaVista(e, { animaOpacidade: true }) > 0) ?? null;
    aplicado.conferencia = { conferidos, naoConferidos: naoConferidos.size, cobertos: cobertos.size };
  } catch (e) { falhou('aplicado', e); }
  if (folhaDePonteiro) document.adoptedStyleSheets = document.adoptedStyleSheets.filter((f) => f !== folhaDePonteiro);
  function linksDaPagina() {
    try { return { links: mesmos('a[href]'), navLinks: mesmos('nav a[href], header a[href]') }; } catch (e) { falhou('links', e); return { links: [], navLinks: [] }; }
  }
  return {
    url: location.href,
    titulo: document.title,
    aplicado,
    sistema,
    stack: Object.keys(stack).filter((k) => stack[k]),
    estrutura: {
      navs: q('nav'),
      headerFixo: [...document.querySelectorAll('header, nav')].some((e) => ['sticky', 'fixed'].includes(getComputedStyle(e).position)),
      links: q('a[href]'),
      botoes: q('button, [role=button], a[class*=btn], a[class*=button]'),
      formularios: q('form'),
      campos: q('input, select, textarea'),
      tabelas: q('table'),
      linhasDeTabela: q('tr'),
      secoes: q('section'),
      cartoes: q('[class*=card]'),
      imagens: imgs.length,
      imagensModernas: imgs.filter((i) => /\.(webp|avif|jxl)(\?|$)/i.test(i.currentSrc || i.src)).length,
      imagensFormatoConhecido: imgs.filter((i) => /\.(webp|avif|jxl|png|jpe?g|gif)(\?|$)/i.test(i.currentSrc || i.src)).length,
      videos: q('video'),
    },
    dados: { canvas: q('canvas'), svgsGrafico, svgs: q('svg') },
    tipografia: { familias: [...fontes].filter(Boolean).slice(0, 12), h1Px: h1 ? parseFloat(getComputedStyle(h1).fontSize) : null },
    movimento: { transicoes, keyframes: (cssTexto.match(/@keyframes/g) ?? []).length },
    cssModerno,
    plataforma: { recursos: recursosPlataforma, renomeados: renomeadosVistos, cssParcial: inacessiveis > 0 },
    agentes,
    sinaisIa,
    cssLeitura: { folhas: document.styleSheets.length, inacessiveis },
    midia: {
      quebradas: imgs.filter((i) => i.complete && i.naturalWidth === 0 && (i.currentSrc || i.getAttribute('src'))).length,
      superdimensionadas: imgs.filter((i) => { const w = i.getBoundingClientRect().width; return w > 0 && i.naturalWidth > w * (devicePixelRatio || 1) * 2; }).length,
    },
    desempenho: {
      tipo: 'laboratorio',
      carregamentoMs: nav ? Math.round(nav.loadEventEnd || nav.duration) : null,
      lcpMs: lcp && Math.round(lcp),
      cls: cls === null ? null : Number(cls.toFixed(3)),
      inpMs: null,
      recursosSemTamanho: recursos.filter((r) => !r.transferSize && !r.decodedBodySize).length,
      bytesCompletos: recursos.every((r) => r.transferSize > 0 || r.decodedBodySize > 0),
      bytes,
      bytesJs,
      requisicoes: recursos.length,
    },
    ...linksDaPagina(),
    ...(falhasDeInspecao.length ? { falhasDeInspecao } : {}),
  };
};

const ARQUIVO = /\.(pdf|zip|png|jpe?g|webp|avif|gif|svg|mp4|webm|xml|json|txt)$/i;

// Scrolls one viewport at a time until the page stops growing (lazy images, infinite lists and
// scroll-driven animations get their chance), then returns to the top. Stops at `maxPassos` or when
// the time budget runs out, and reports what happened: { passos, alturaFinal, duracaoMs, completa }.
// Steps of 60% of the viewport, so every element crosses the screen and reveal-on-scroll observers
// (opacity 0 until intersecting) fire for all of them; a full-viewport jump skips elements and the
// capture shows blank blocks. Back at the top, waits for the reveal animations to settle.
export async function scrollToEnd(pagina, { passoMs = 150, maxPassos = 60, tetoMs = 4000 } = {}) {
  const t0 = Date.now();
  let passos = 0;
  let completa = false;
  let altura = await pagina.evaluate(() => document.documentElement.scrollHeight).catch(() => 0);
  while (passos < maxPassos && Date.now() - t0 < tetoMs) {
    const r = await pagina.evaluate(() => {
      window.scrollTo({ top: window.scrollY + Math.max(200, Math.round(window.innerHeight * 0.6)), left: 0, behavior: 'instant' });
      return { altura: document.documentElement.scrollHeight, fim: Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight };
    }).catch(() => null);
    if (!r) break;
    passos++;
    await pagina.waitForTimeout(passoMs);
    const nova = await pagina.evaluate(() => document.documentElement.scrollHeight).catch(() => r.altura);
    const cresceu = nova > altura;
    altura = Math.max(altura, nova);
    if (r.fim && !cresceu) { completa = true; break; }
  }
  await pagina.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })).catch(() => {});
  await pagina.waitForTimeout(Math.max(passoMs, 500));
  return { passos, alturaFinal: altura, duracaoMs: Date.now() - t0, completa };
}

// Runs inside the page: finds the first visible element for a selector, marks it with
// data-fe-alvo so later steps can reach it, scrolls it into view when needed and returns its
// centre and a short description. Null when nothing visible matches. "On screen" also means free:
// the element (or a child) is what sits at its centre, so a target under a sticky header or a fixed
// bar is scrolled to the middle first. After a scroll it waits two frames: a reveal driven by the
// scroll (animation-timeline: view() with clip-path) only updates on the next frame. Both cases sent
// the click elsewhere on brasilgeo.ai frontend2027 (30/11/2026): the twin-table summaries under the
// sticky chapter map looked like a menu that did not open.
// With `doMenu`, a trigger only counts when it belongs to the menu: inside the marked menu, controlling
// a block with links, announcing itself as a menu, or a summary whose details holds the links. A
// twin-table summary or a theme switch is not a menu. No free candidate gives null (state absent).
const ACHAR = async ({ seletor, marca, limite = 60, doMenu = false }) => {
  const visivel = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    const s = getComputedStyle(el);
    return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;
  };
  const comLinks = (bloco) => Boolean(bloco) && bloco.querySelectorAll('a[href]').length >= 3;
  const doMenuMarcado = (el) => {
    if (document.querySelector('[data-fe-alvo=menu]')?.contains(el)) return true;
    const controla = el.getAttribute('aria-controls');
    if (controla && comLinks(document.getElementById(controla))) return true;
    if (/menu|navega/i.test(`${el.getAttribute('aria-label') ?? ''} ${typeof el.className === 'string' ? el.className : ''}`)) return true;
    return el.tagName === 'SUMMARY' && comLinks(el.parentElement);
  };
  const lista = [...document.querySelectorAll(seletor)].slice(0, limite).filter(visivel).filter((el) => !doMenu || doMenuMarcado(el));
  const centro = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + Math.min(r.height, innerHeight) / 2 }; };
  const livre = (el) => { const c = centro(el); if (c.y < 0 || c.y > innerHeight || c.x < 0 || c.x > innerWidth) return false; const topo = document.elementFromPoint(c.x, c.y); return Boolean(topo) && (topo === el || el.contains(topo)); };
  const quadros = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  let el = lista.find(livre) ?? null;
  let rolou = false;
  for (const candidato of el ? [] : lista.slice(0, 6)) {
    candidato.scrollIntoView({ block: 'center', behavior: 'instant' });
    rolou = true;
    await quadros();
    if (livre(candidato)) { el = candidato; break; }
  }
  if (!el) return null;
  const { x, y } = centro(el);
  el.setAttribute('data-fe-alvo', marca);
  const classe = (el.getAttribute('class') ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.');
  const texto = (el.innerText ?? el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
  return { x, y, rolou, alvo: `${el.tagName.toLowerCase()}${classe ? `.${classe}` : ''}${texto ? ` "${texto}"` : ''}` };
};

// Only what the action can have started: finite animations and transitions on a box worth seeing.
const ANIMACOES_EM_CURSO = () => (document.getAnimations ? document.getAnimations().filter((a) => {
  if (a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity) return false;
  const r = a.effect?.target?.getBoundingClientRect?.();
  return Boolean(r) && r.width * r.height >= 256;
}).length : 0);
const LIMPAR_MARCAS = () => { for (const el of document.querySelectorAll('[data-fe-alvo]')) el.removeAttribute('data-fe-alvo'); };
const LINKS_VISIVEIS_NO_MENU = () => {
  const menu = document.querySelector('[data-fe-alvo=menu]');
  if (!menu) return 0;
  return [...menu.querySelectorAll('a, button')].filter((a) => { const r = a.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(a).visibility !== 'hidden'; }).length;
};

const SELETORES = {
  botao: 'button, [role=button], a[class*=btn], a[class*=button]',
  cartao: '[class*=card], article',
  menu: 'nav, [aria-label*=menu]',
  gatilhoMenu: 'button[aria-expanded], .menu-toggle, [class*=hamburger], [class*=toggle], summary',
  campo: 'input, select, textarea, button',
  gatilhoModal: '[data-modal], [aria-haspopup=dialog]',
  modal: 'dialog[open], [role=dialog]',
};

// Measures the page in each interactive state after the resting one: pointer over the first primary
// button and over the first card, menu opened at 390 px, focus on the first field, dark theme and the
// first dialog when there is an obvious trigger. Each state returns { estado, alvo, metricas,
// capturaPath, detalhes, duracaoMs } with a viewport-only screenshot; a missing state is skipped,
// never an error. `tetoMs` caps the whole run; states left out are listed in `pulados`.
export async function captureStates(pagina, { largura, pasta = 'saida/diagnostico', nome = 'pagina', repouso = null, tetoMs = 6000, esperaMs = 400 } = {}) {
  const t0 = Date.now();
  mkdirSync(pasta, { recursive: true });
  const medir = () => pagina.evaluate(MEDIR, { semFps: true });
  const base = repouso ?? await medir().catch(() => null);
  const estados = [];
  const pulados = [];
  const erros = [];
  const ausentes = [];
  const restaurar = [];

  const achar = (seletor, marca, extra = {}) => pagina.evaluate(ACHAR, { seletor, marca, ...extra });
  const passar = async (ponto) => {
    await pagina.mouse.move(ponto.x, ponto.y);
    const emCurso = await pagina.evaluate(ANIMACOES_EM_CURSO).catch(() => 0);
    await pagina.waitForTimeout(esperaMs);
    return emCurso;
  };
  const clicar = async (ponto) => {
    await pagina.mouse.click(ponto.x, ponto.y);
    const emCurso = await pagina.evaluate(ANIMACOES_EM_CURSO).catch(() => 0);
    await pagina.waitForTimeout(esperaMs);
    return emCurso;
  };

  // Each entry prepares the state and returns { alvo, detalhes, animacoesEmCurso } or null when absent.
  const ROTEIRO = [
    ['hover-botao', async () => {
      const p = await achar(SELETORES.botao, 'hover-botao');
      if (!p) return null;
      const animacoesEmCurso = await passar(p);
      restaurar.push(() => pagina.mouse.move(0, 0));
      return { alvo: p.alvo, detalhes: { rolou: p.rolou }, animacoesEmCurso };
    }],
    ['hover-cartao', async () => {
      const p = await achar(SELETORES.cartao, 'hover-cartao');
      if (!p) return null;
      const animacoesEmCurso = await passar(p);
      restaurar.push(() => pagina.mouse.move(0, 0));
      return { alvo: p.alvo, detalhes: { rolou: p.rolou }, animacoesEmCurso };
    }],
    ['menu', async () => {
      if (largura >= 600) return null;
      const menuAchado = await pagina.evaluate(({ seletor, marca }) => { const el = document.querySelector(seletor); if (!el) return false; el.setAttribute('data-fe-alvo', marca); return true; }, { seletor: SELETORES.menu, marca: 'menu' });
      if (!menuAchado) return null;
      const antes = await pagina.evaluate(LINKS_VISIVEIS_NO_MENU).catch(() => 0);
      const p = await achar(SELETORES.gatilhoMenu, 'gatilho-menu', { doMenu: true });
      if (!p) return null;
      const animacoesEmCurso = await clicar(p);
      const depois = await pagina.evaluate(LINKS_VISIVEIS_NO_MENU).catch(() => 0);
      const expandido = await pagina.evaluate(() => { const g = document.querySelector('[data-fe-alvo=gatilho-menu]'); return g?.getAttribute('aria-expanded') === 'true' || g?.closest('details')?.open === true; }).catch(() => false);
      restaurar.push(async () => {
        await pagina.keyboard.press('Escape').catch(() => {});
        const aindaAberto = await pagina.evaluate(() => { const g = document.querySelector('[data-fe-alvo=gatilho-menu]'); const d = g?.closest('details'); if (d) { d.open = false; return false; } return g?.getAttribute('aria-expanded') === 'true'; }).catch(() => false);
        if (aindaAberto) await pagina.mouse.click(p.x, p.y).catch(() => {});
      });
      return { alvo: p.alvo, detalhes: { aberto: depois > antes || expandido, linksAntes: antes, linksDepois: depois }, animacoesEmCurso };
    }],
    ['foco', async () => {
      const p = await achar(SELETORES.campo, 'foco');
      if (!p) return null;
      await pagina.evaluate(() => document.querySelector('[data-fe-alvo=foco]')?.focus({ preventScroll: true }));
      const animacoesEmCurso = await pagina.evaluate(ANIMACOES_EM_CURSO).catch(() => 0);
      await pagina.waitForTimeout(Math.min(esperaMs, 300));
      const focado = await pagina.evaluate(() => document.activeElement?.hasAttribute('data-fe-alvo') === true).catch(() => false);
      restaurar.push(() => pagina.evaluate(() => document.activeElement?.blur?.()));
      return { alvo: p.alvo, detalhes: { focado, rolou: p.rolou }, animacoesEmCurso };
    }],
    ['tema-escuro', async () => {
      const antes = await pagina.evaluate(() => ({ fundo: getComputedStyle(document.body).backgroundColor, tema: document.documentElement.dataset.theme ?? null }));
      await pagina.emulateMedia({ colorScheme: 'dark' });
      if (antes.tema !== null) await pagina.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
      await pagina.waitForTimeout(Math.min(esperaMs, 300));
      const depois = await pagina.evaluate(() => getComputedStyle(document.body).backgroundColor);
      restaurar.push(async () => {
        await pagina.emulateMedia({ colorScheme: null }).catch(() => pagina.emulateMedia({ colorScheme: 'light' }).catch(() => {}));
        if (antes.tema !== null) await pagina.evaluate((t) => { document.documentElement.dataset.theme = t; }, antes.tema).catch(() => {});
      });
      return { alvo: antes.tema !== null ? 'html[data-theme]' : 'prefers-color-scheme', detalhes: { mudou: depois !== antes.fundo, fundoAntes: antes.fundo, fundoDepois: depois }, animacoesEmCurso: 0 };
    }],
    ['modal', async () => {
      const p = await achar(SELETORES.gatilhoModal, 'gatilho-modal');
      if (!p) return null;
      const animacoesEmCurso = await clicar(p);
      const aberto = await pagina.evaluate((sel) => [...document.querySelectorAll(sel)].some((d) => { const r = d.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(d).visibility !== 'hidden'; }), SELETORES.modal).catch(() => false);
      restaurar.push(async () => {
        await pagina.keyboard.press('Escape').catch(() => {});
        await pagina.evaluate(() => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); }).catch(() => {});
      });
      return { alvo: p.alvo, detalhes: { aberto }, animacoesEmCurso };
    }],
  ];

  for (const [estado, preparar] of ROTEIRO) {
    if (Date.now() - t0 >= tetoMs) { pulados.push(estado); continue; }
    const ti = Date.now();
    try {
      const prep = await preparar();
      if (prep) {
        const metricas = await medir().catch(() => null);
        if (metricas) metricas.animacoesEmCurso = prep.animacoesEmCurso ?? 0;
        const capturaPath = join(pasta, `${nome}-${largura}-${estado}.png`);
        const capturada = await pagina.screenshot({ path: capturaPath, fullPage: false }).then(() => true).catch((e) => { erros.push({ estado, motivo: `Captura: ${e.message}` }); return false; });
        estados.push({ estado, alvo: prep.alvo, metricas, capturaPath: capturada ? capturaPath : null, detalhes: prep.detalhes ?? {}, duracaoMs: Date.now() - ti });
      } else ausentes.push(estado);
    } catch (error) { erros.push({ estado, motivo: String(error.message).slice(0, 160) }); }
    while (restaurar.length) await Promise.resolve().then(restaurar.pop()).catch(() => {});
    await pagina.evaluate(LIMPAR_MARCAS).catch(() => {});
  }
  await pagina.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })).catch(() => {});
  return { largura, repouso: base, estados, pulados, ausentes, erros, duracaoMs: Date.now() - t0 };
}

// Site-level reads for AI agents (two requests per site): robots.txt and the page asked as Markdown.
// A 404 robots.txt is a read (no rules, everything allowed); an HTML answer is a SPA fallback, also
// no rules; a network error, timeout or 5xx stays "sem leitura". `fetchFn` is injectable for tests.
export async function readAgentSignals(url, { fetchFn = globalThis.fetch, tetoMs = 8000 } = {}) {
  const origem = new URL(url).origin;
  const pedir = (alvo, headers = {}) => fetchFn(alvo, { headers: { 'User-Agent': 'frontend-2027-diagnostico', ...headers }, redirect: 'follow', signal: AbortSignal.timeout(tetoMs) });
  let robots;
  try {
    const r = await pedir(`${origem}/robots.txt`);
    const tipo = r.headers.get('content-type') ?? '';
    if (r.status === 404 || (r.ok && /html/i.test(tipo))) robots = { lido: true, status: r.status, texto: '', nota: r.ok ? 'o servidor devolve HTML no lugar do robots.txt' : 'sem robots.txt' };
    else if (r.ok) robots = { lido: true, status: r.status, texto: (await r.text()).slice(0, 50000) };
    else robots = { lido: false, status: r.status };
  } catch (e) { robots = { lido: false, status: null, erro: String(e.message).slice(0, 120) }; }
  let markdown;
  try {
    const r = await pedir(url, { Accept: 'text/markdown' });
    const tipo = (r.headers.get('content-type') ?? '').split(';')[0].trim();
    markdown = { lido: r.status < 500, status: r.status, tipo, servido: /markdown/i.test(tipo) };
    await r.body?.cancel?.().catch?.(() => {});
  } catch { markdown = { lido: false, status: null, servido: false }; }
  return { robots, markdown };
}

// Page identity: no fragment, no trailing slash (the root keeps it), host in lower case (URL does it).
// With `base`, anything outside its origin is null.
export function normalizeUrl(u, base) {
  try {
    const x = new URL(u, base);
    if (base !== undefined) {
      const b = new URL(base);
      if (x.protocol !== b.protocol || x.host !== b.host) return null;
    }
    x.hash = '';
    if (x.pathname.startsWith('/')) x.pathname = x.pathname.replace(/\/+$/, '') || '/';
    return x.href;
  } catch { return null; }
}

const FORA_DA_CAPTURA = /\/(logout|signout|sair|delete|excluir)(\/|$)/i;

// Adds the same-origin pages of `links` to the queue ({ chave, href }), once per identity. The href is
// kept for navigation: a directory served without redirect needs its trailing slash.
export function queueLinks(fila, links, base, vistas = new Set()) {
  for (const l of links) {
    const chave = normalizeUrl(l, base);
    if (!chave || fila.length >= 100 || vistas.has(chave) || fila.some((f) => f.chave === chave)) continue;
    const { pathname } = new URL(chave);
    if (!ARQUIVO.test(pathname) && !FORA_DA_CAPTURA.test(pathname)) fila.push({ chave, href: String(l).split('#')[0] });
  }
  return fila;
}

// Fixed routes of a baseline, moved to the origin now being measured (preview host, local server port).
export function pinRoutes(rotas, url) {
  const alvo = new URL(url);
  const fila = rotas.map((r) => {
    const x = new URL(r, alvo);
    const chave = normalizeUrl(/^https?:$/.test(alvo.protocol) ? new URL(x.pathname + x.search, alvo.origin).href : x.href);
    return { chave, href: chave };
  });
  return fila.filter((f, i) => fila.findIndex((g) => g.chave === f.chave) === i);
}

// The reserve page: the first internal link that no captured page covers.
export function pickReserve(links, capturadas, base) {
  return queueLinks([], links, base, new Set(capturadas))[0] ?? null;
}

// The capture without screenshot paths and timings of the collection: same shape, so it can be scored
// again by another version of the formula.
export function compactCapture({ url, data, ambiente = null, agentesSite = null, paginas = [] }) {
  return JSON.parse(JSON.stringify({ url, data, ambiente, agentesSite, paginas }, (k, v) => (['captura', 'capturaPath', 'capturaTransformada', 'recortes', 'avisoRecorte', 'duracaoMs'].includes(k) ? undefined : v)));
}

// Viewport-sized shots of the top, middle and end of the page, for who judges by eye. A page shorter than
// two windows only has the positions that do not repeat each other. Returns the page to the top.
async function capturarRecortes(pagina, base) {
  const recortes = {};
  let aviso = null;
  try {
    const { altura, janela } = await pagina.evaluate(() => ({ altura: document.documentElement.scrollHeight, janela: window.innerHeight }));
    const resto = altura - janela;
    const posicoes = [['topo', 0], ...(altura >= 2 * janela ? [['meio', Math.round(resto / 2)]] : []), ...(resto > 0 ? [['fim', resto]] : [])];
    for (const [nome, y] of posicoes) {
      await pagina.evaluate((top) => window.scrollTo({ top, left: 0, behavior: 'instant' }), y);
      await pagina.waitForTimeout(250);
      const arquivo = `${base}-recorte-${nome}.png`;
      await pagina.screenshot({ path: arquivo, fullPage: false });
      recortes[nome] = arquivo;
    }
  } catch (e) {
    aviso = `Recorte: ${String(e.message).slice(0, 160)}`;
  }
  await pagina.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })).catch(() => {});
  return { recortes, aviso };
}

export async function captureSite(url, { maxPaginas = 5, larguras = [390, 1440], pasta = 'saida/diagnostico', env = process.env, rolar = true, estados = true, tetoEstadosMs = 6000, tetoRolagemMs = 4000, agentes = true, fetchFn = globalThis.fetch, rotas = null, reserva = false, paralelo = 1 } = {}) {
  if (!Number.isInteger(maxPaginas) || maxPaginas < 1 || maxPaginas > 20) throw new Error('Use de 1 a 20 páginas por captura.');
  if (!larguras.length || larguras.length > 5 || larguras.some((n) => !Number.isInteger(n) || n < 240 || n > 3840)) throw new Error('Use de 1 a 5 larguras entre 240 e 3840 px.');
  larguras = [...new Set(larguras)];
  const { chromium } = await loadPlaywright(env);
  mkdirSync(pasta, { recursive: true });
  const navegador = await chromium.launch();
  // Navigation uses the address as given or as linked; identity is the normalized one.
  const entrada = normalizeUrl(url) ?? url;
  const fila = rotas?.length ? pinRoutes(rotas, url) : [{ chave: entrada, href: url.split('#')[0] }];
  const limite = rotas?.length ? Math.min(fila.length, 20) : maxPaginas;
  const paginas = [];
  const daReserva = [];
  const sobras = [];
  const vistas = new Set();
  const finais = new Set();
  const maior = Math.max(...larguras);
  const chaveInicial = fila[0]?.chave;

  const capturarPagina = async ({ chave, href: alvo }, doRegistro) => {
    const registro = { url: chave, telas: [] };
    const links = [];
    if (estados) registro.estados = [];
    for (const largura of [...doRegistro].sort((a, b) => b - a)) {
      const pagina = await navegador.newPage({ viewport: { width: largura, height: largura < 600 ? 844 : 900 } });
      const tela = { largura, recursosFalhos: [], errosRuntime: [], erros: [] };
      const recurso = (u) => { try { const x = new URL(u); return x.origin + x.pathname; } catch { return 'recurso'; } };
      // Beside the text list, what each failure was: a missing image is a defect of the page, a missing
      // stylesheet spoils the measure. The longer ceiling keeps missing files from hiding a script.
      tela.falhasDeRecurso = [];
      const origemDe = (u) => { try { return new URL(u).origin; } catch { return null; } };
      const falha = (pedido, status) => {
        if (tela.falhasDeRecurso.length < 100) tela.falhasDeRecurso.push({ url: recurso(pedido.url()), tipo: pedido.resourceType(), status, mesmaOrigem: origemDe(pedido.url()) === origemDe(alvo) });
      };
      pagina.on('requestfailed', (r) => { falha(r, null); if (tela.recursosFalhos.length < 20) tela.recursosFalhos.push(recurso(r.url())); });
      pagina.on('response', (r) => {
        if (r.status() < 400) return;
        falha(r.request(), r.status());
        if (tela.recursosFalhos.length < 20) tela.recursosFalhos.push(`${r.status()} ${recurso(r.url())}`);
      });
      pagina.on('pageerror', (e) => { if (tela.errosRuntime.length < 20) tela.errosRuntime.push(String(e.message).slice(0, 180)); });
      await pagina.addInitScript({ content: `window.__feClsSessionValue = ${clsSessionValue.toString()};` });
      await pagina.addInitScript(() => {
        window.__feLcp = null;
        window.__feCls = null;
        try {
          new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__feLcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
        } catch { /* unsupported stays null */ }
        try {
          const shifts = [];
          new PerformanceObserver((l) => {
            for (const e of l.getEntries()) shifts.push({ startTime: e.startTime, value: e.value, hadRecentInput: e.hadRecentInput });
            window.__feCls = window.__feClsSessionValue(shifts);
          }).observe({ type: 'layout-shift', buffered: true });
          window.__feCls = 0;
        } catch { /* unsupported stays null */ }
      });
      try {
        const resposta = await pagina.goto(alvo, { waitUntil: 'domcontentloaded', timeout: 30000 });
        tela.navegacao = { ok: resposta ? resposta.ok() : new URL(alvo).protocol === 'file:', status: resposta?.status() ?? null, urlFinal: pagina.url() };
      } catch (error) {
        tela.navegacao = { ok: false, status: null, urlFinal: pagina.url() };
        tela.erros.push(`Navegação: ${String(error.message).slice(0, 160)}`);
      }
      if (!tela.navegacao.ok) { registro.telas.push(tela); await pagina.close(); continue; }
      await pagina.waitForTimeout(900);
      const nome = `${new URL(alvo).pathname.replace(/\W+/g, '-').slice(0, 70) || 'inicio'}-${createHash('sha256').update(alvo).digest('hex').slice(0, 10)}`;
      if (rolar) {
        tela.rolagem = await scrollToEnd(pagina, { tetoMs: tetoRolagemMs }).catch(() => null);
        if (largura === maior) registro.rolagem = tela.rolagem;
      }
      // Measure first (see captureAndMeasure): the full-page capture stretches the viewport and fires every observer.
      await aguardarAssentar(pagina);
      tela.metricas = await pagina.evaluate(MEDIR).catch((e) => { tela.erros.push(`Medição: ${e.message}`); return null; });
      tela.inspecao = await pagina.evaluate(INSPECIONAR, { plataforma: DETECCAO_PLATAFORMA, renomeados: PLATAFORMA_RENOMEADOS }).catch((e) => { tela.erros.push(`Inspeção: ${e.message}`); return null; });
      for (const f of tela.inspecao?.falhasDeInspecao ?? []) tela.erros.push(`Inspeção (${f.bloco}): ${f.erro}`);
      const captura = join(pasta, `${nome}-${largura}.png`);
      // Scroll-driven reveals (animation-timeline: view()) keep everything below the fold at opacity 0
      // while the page sits at the top, so a full-page capture would show blank blocks where the cards
      // are. For the capture only, the scroll timelines are frozen at their end state; the measurement
      // that follows runs with the style removed, on what the first screens paint.
      const congelar = largura >= 1000 ? await pagina.addStyleTag({ content: '* { animation-timeline: auto !important; }' }).catch(() => null) : null;
      if (congelar) await pagina.waitForTimeout(120);
      const capturada = await pagina.screenshot({ path: captura, fullPage: largura >= 1000 }).then(() => true).catch((e) => { tela.erros.push(`Captura: ${e.message}`); return false; });
      if (congelar) await congelar.evaluate((el) => el.remove()).catch(() => {});
      tela.captura = capturada ? captura : null;
      tela.capturaTransformada = Boolean(congelar);
      // Only the entry page of the main pass (not the reserve), so the cost does not grow with the site.
      if (chave === chaveInicial && doRegistro === larguras && (largura === 390 || largura === 1440)) {
        const { recortes, aviso } = await capturarRecortes(pagina, join(pasta, `${nome}-${largura}`));
        if (Object.keys(recortes).length) tela.recortes = recortes;
        if (aviso) tela.avisoRecorte = aviso;
      }
      registro.telas.push(tela);
      if (largura === maior || !registro.inspecao) {
        registro.inspecao = tela.inspecao;
        links.push(...(registro.inspecao?.navLinks ?? []), ...(registro.inspecao?.links ?? []));
      }
      if (estados) {
        const r = await captureStates(pagina, { largura, pasta, nome, repouso: tela.metricas, tetoMs: tetoEstadosMs / doRegistro.length }).catch((e) => ({ largura, estados: [], pulados: [], erros: [{ estado: 'captura', motivo: e.message }] }));
        registro.estados.push(r);
      }
      await pagina.close();
    }
    return { registro, links };
  };
  const finalDe = (registro) => {
    const ok = registro.telas.find((t) => t.navegacao?.ok);
    return ok ? normalizeUrl(ok.navegacao.urlFinal) : null;
  };

  try {
    // One page at a time by default: speed is measured in the same pass, and a second tab loading at the
    // same time would change it. `paralelo` > 1 trades that for time; the order of the pages is kept.
    while (fila.length && paginas.length < limite) {
      const lote = fila.splice(0, Math.max(1, Math.min(paralelo, limite - paginas.length)));
      for (const f of lote) vistas.add(f.chave);
      for (const { registro, links } of await Promise.all(lote.map((f) => capturarPagina(f, larguras)))) {
        const final = finalDe(registro);
        if (final) vistas.add(final);
        if (final && finais.has(final)) continue;
        if (final) finais.add(final);
        paginas.push(registro);
        sobras.push(...links);
        if (!rotas?.length) queueLinks(fila, links, url, vistas);
      }
    }
    if (reserva) {
      const extra = pickReserve(sobras, [...paginas.map((p) => p.url), ...finais], url);
      if (extra) daReserva.push((await capturarPagina(extra, [1440])).registro);
      daReserva.push((await capturarPagina({ chave: entrada, href: url.split('#')[0] }, [1024])).registro);
    }
  } finally {
    await navegador.close();
  }
  const agentesSite = agentes && /^https?:/.test(url) && paginas.some((p) => p.inspecao) ? await readAgentSignals(url, { fetchFn }).catch(() => null) : null;
  const data = new Date().toISOString();
  const saida = { url: entrada, data, paginas, agentesSite, ambiente: { navegador: 'chromium', versao: navegador.version(), larguras: [...larguras].sort((a, b) => a - b), rolar, estados, tetoEstadosMs, tetoRolagemMs }, cobertura: { pendentes: fila.slice(0, 100).map((f) => f.chave), maxPaginas }, rotas: paginas.map((p) => p.url) };
  return { ...saida, ...(reserva ? { reserva: { paginas: daReserva } } : {}), brutas: compactCapture(saida) };
}
