// Site capture (outside the zero-dependency core): opens a page or portal in Chromium, follows
// same-origin links (navigation first) and inspects each page: rendered metrics at each width, plus
// stack, structure, data, motion, modern CSS and speed. The result feeds src/diagnostico.mjs.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadPlaywright, MEDIR } from './navegador.mjs';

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

export async function captureSite(url, { maxPaginas = 5, larguras = [390, 1440], pasta = 'saida/diagnostico', env = process.env } = {}) {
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
        const captura = join(pasta, `${nome}-${largura}.png`);
        await pagina.screenshot({ path: captura, fullPage: largura >= 1000 }).catch(() => {});
        registro.telas.push({ largura, captura, metricas: await pagina.evaluate(MEDIR).catch(() => ({ largura })) });
        if (largura === maior) {
          registro.inspecao = await pagina.evaluate(INSPECIONAR).catch(() => null);
          for (const l of [...(registro.inspecao?.navLinks ?? []), ...(registro.inspecao?.links ?? [])]) {
            if (!vistas.has(l) && !fila.includes(l) && !ARQUIVO.test(l)) fila.push(l);
          }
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
