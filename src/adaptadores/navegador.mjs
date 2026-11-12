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
  let textoMenorPx = Infinity;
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
      textoMenorPx = Math.min(textoMenorPx, px);
      somar(s.color, Math.min(area, px * px * 20));
    }
    if (s.boxShadow !== 'none' || s.filter.includes('drop-shadow')) sombras++;
    if (s.backdropFilter && s.backdropFilter !== 'none') vidros++;
    if (s.transform !== 'none') transformados++;
    if (s.transform.includes('matrix3d') || s.perspective !== 'none' || s.transformStyle === 'preserve-3d') transform3d++;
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
    overflowHorizontal: document.documentElement.scrollWidth > larguraTela + 1,
    textoMenorPx: Number.isFinite(textoMenorPx) ? textoMenorPx : null,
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
