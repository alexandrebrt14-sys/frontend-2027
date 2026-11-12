// Site capture (outside the zero-dependency core): opens a page or portal in Chromium, follows
// same-origin links (navigation first) and inspects each page: rendered metrics at each width, plus
// stack, structure, data, motion, modern CSS and speed. The result feeds src/diagnostico.mjs.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadPlaywright, MEDIR, aguardarAssentar } from './navegador.mjs';

// Runs inside the page: what the site is made of.
export const INSPECIONAR = () => {
  const q = (sel) => document.querySelectorAll(sel).length;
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
  for (const folha of document.styleSheets) {
    try { for (const r of folha.cssRules) cssTexto += `${r.cssText}\n`; } catch { /* cross-origin sheet */ }
  }
  cssTexto += [...document.querySelectorAll('style')].map((x) => x.textContent).join('\n');
  const PADROES = {
    container: /@container/, has: /:has\(/, oklch: /oklch\(/, colorMix: /color-mix\(/, layer: /@layer/, property: /@property/,
    subgrid: /subgrid/, viewTransition: /view-transition/, scrollTimeline: /animation-timeline|scroll-timeline|view-timeline/,
    scope: /@scope/, anchor: /anchor-name|position-anchor/, textWrap: /text-wrap(-style)?:\s*(balance|pretty)/,
  };
  const cssModerno = Object.fromEntries(Object.entries(PADROES).map(([k, r]) => [k, r.test(cssTexto)]));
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
  const cls = window.__feCls ?? 0;
  const h1 = document.querySelector('h1');
  const origem = location.origin;
  const mesmos = (sel) => [...new Set([...document.querySelectorAll(sel)].map((a) => a.href.split('#')[0]).filter((h) => h.startsWith(origem)))];
  return {
    url: location.href,
    titulo: document.title,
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
      imagensModernas: imgs.filter((i) => /\.(webp|avif)(\?|$)/i.test(i.currentSrc || i.src)).length,
      videos: q('video'),
    },
    dados: { canvas: q('canvas'), svgsGrafico, svgs: q('svg') },
    tipografia: { familias: [...fontes].filter(Boolean).slice(0, 12), h1Px: h1 ? parseFloat(getComputedStyle(h1).fontSize) : null },
    movimento: { transicoes, keyframes: (cssTexto.match(/@keyframes/g) ?? []).length },
    cssModerno,
    desempenho: {
      carregamentoMs: nav ? Math.round(nav.loadEventEnd || nav.duration) : null,
      lcpMs: lcp && Math.round(lcp),
      cls: Number(cls.toFixed(3)),
      bytes,
      bytesJs,
      requisicoes: recursos.length,
    },
    links: mesmos('a[href]'),
    navLinks: mesmos('nav a[href], header a[href]'),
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
// centre and a short description. Null when nothing visible matches.
const ACHAR = ({ seletor, marca, limite = 60 }) => {
  const visivel = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    const s = getComputedStyle(el);
    return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;
  };
  const lista = [...document.querySelectorAll(seletor)].slice(0, limite).filter(visivel);
  const naTela = (el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; };
  const el = lista.find(naTela) ?? lista[0];
  if (!el) return null;
  let rolou = false;
  if (!naTela(el)) { el.scrollIntoView({ block: 'center', behavior: 'instant' }); rolou = true; }
  const r = el.getBoundingClientRect();
  el.setAttribute('data-fe-alvo', marca);
  const classe = (el.getAttribute('class') ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.');
  const texto = (el.innerText ?? el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, rolou, alvo: `${el.tagName.toLowerCase()}${classe ? `.${classe}` : ''}${texto ? ` "${texto}"` : ''}` };
};

const ANIMACOES_EM_CURSO = () => (document.getAnimations ? document.getAnimations().filter((a) => a.playState === 'running').length : 0);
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
  const restaurar = [];

  const achar = (seletor, marca) => pagina.evaluate(ACHAR, { seletor, marca });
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
      const p = await achar(SELETORES.gatilhoMenu, 'gatilho-menu');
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
        await pagina.screenshot({ path: capturaPath, fullPage: false }).catch(() => {});
        estados.push({ estado, alvo: prep.alvo, metricas, capturaPath, detalhes: prep.detalhes ?? {}, duracaoMs: Date.now() - ti });
      }
    } catch { /* state absent or page refused the action: not an error */ }
    while (restaurar.length) await Promise.resolve().then(restaurar.pop()).catch(() => {});
    await pagina.evaluate(LIMPAR_MARCAS).catch(() => {});
  }
  await pagina.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })).catch(() => {});
  return { largura, repouso: base, estados, pulados, duracaoMs: Date.now() - t0 };
}

export async function captureSite(url, { maxPaginas = 5, larguras = [390, 1440], pasta = 'saida/diagnostico', env = process.env, rolar = true, estados = true, tetoEstadosMs = 6000, tetoRolagemMs = 4000 } = {}) {
  const { chromium } = await loadPlaywright(env);
  mkdirSync(pasta, { recursive: true });
  const navegador = await chromium.launch();
  const paginas = [];
  const fila = [url.split('#')[0]];
  const vistas = new Set();
  const maior = Math.max(...larguras);
  try {
    while (fila.length && paginas.length < maxPaginas) {
      const alvo = fila.shift();
      if (vistas.has(alvo)) continue;
      vistas.add(alvo);
      const registro = { url: alvo, telas: [] };
      if (estados) registro.estados = [];
      let gastoEstadosMs = 0;
      for (const largura of [...larguras].sort((a, b) => b - a)) {
        const pagina = await navegador.newPage({ viewport: { width: largura, height: largura < 600 ? 844 : 900 } });
        await pagina.addInitScript(() => {
          try {
            window.__feLcp = null;
            window.__feCls = 0;
            new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__feLcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
            new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__feCls += e.value; }).observe({ type: 'layout-shift', buffered: true });
          } catch { /* engine without these entries */ }
        });
        try {
          await pagina.goto(alvo, { waitUntil: 'networkidle', timeout: 45000 });
        } catch {
          await pagina.goto(alvo, { waitUntil: 'load', timeout: 45000 }).catch(() => {});
        }
        await pagina.waitForTimeout(900);
        const nome = new URL(alvo).pathname.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'inicio';
        const tela = { largura };
        if (rolar) {
          tela.rolagem = await scrollToEnd(pagina, { tetoMs: tetoRolagemMs }).catch(() => null);
          if (largura === maior) registro.rolagem = tela.rolagem;
        }
        // Measure first (see captureAndMeasure): the full-page capture stretches the viewport and fires every observer.
        await aguardarAssentar(pagina);
        tela.metricas = await pagina.evaluate(MEDIR).catch(() => ({ largura }));
        const captura = join(pasta, `${nome}-${largura}.png`);
        // Scroll-driven reveals (animation-timeline: view()) keep everything below the fold at opacity 0
        // while the page sits at the top, so a full-page capture would show blank blocks where the cards
        // are. For the capture only, the scroll timelines are frozen at their end state; the measurement
        // that follows runs with the style removed, on what the first screens paint.
        const congelar = largura >= 1000 ? await pagina.addStyleTag({ content: '* { animation-timeline: auto !important; }' }).catch(() => null) : null;
        if (congelar) await pagina.waitForTimeout(120);
        await pagina.screenshot({ path: captura, fullPage: largura >= 1000 }).catch(() => {});
        if (congelar) await congelar.evaluate((el) => el.remove()).catch(() => {});
        tela.captura = captura;
        registro.telas.push(tela);
        if (largura === maior) {
          registro.inspecao = await pagina.evaluate(INSPECIONAR).catch(() => null);
          for (const l of [...(registro.inspecao?.navLinks ?? []), ...(registro.inspecao?.links ?? [])]) {
            if (!vistas.has(l) && !fila.includes(l) && !ARQUIVO.test(l)) fila.push(l);
          }
        }
        if (estados) {
          const r = await captureStates(pagina, { largura, pasta, nome, repouso: tela.metricas, tetoMs: Math.max(0, tetoEstadosMs - gastoEstadosMs) }).catch(() => null);
          if (r) { gastoEstadosMs += r.duracaoMs; registro.estados.push(r); }
        }
        await pagina.close();
      }
      paginas.push(registro);
    }
  } finally {
    await navegador.close();
  }
  return { url, data: new Date().toISOString(), paginas };
}
