// Browser adapters without a browser: signatures, options and the error path when Playwright is
// missing. The smoke test at the end opens a real Chromium only with FRONTEND2027_NAVEGADOR_REAL=1
// and PLAYWRIGHT_MODULE pointing to an installed node_modules/playwright.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { captureSite, captureStates, scrollToEnd, INSPECIONAR } from '../src/adaptadores/site.mjs';
import { MEDIR, loadPlaywright } from '../src/adaptadores/navegador.mjs';
import { scoreStates, mergeStatesIntoMetrics, auditRenderedExuberance } from '../src/algoritmos/index.mjs';

const temPlaywrightLocal = async () => { try { await import('playwright'); return true; } catch { return false; } };

test('o adaptador do site exporta captureStates, scrollToEnd e as funções de página', () => {
  assert.equal(typeof captureStates, 'function');
  assert.equal(typeof scrollToEnd, 'function');
  assert.equal(typeof captureSite, 'function');
  assert.equal(typeof INSPECIONAR, 'function');
  assert.equal(typeof MEDIR, 'function');
  assert.equal(captureStates.constructor.name, 'AsyncFunction');
  assert.equal(scrollToEnd.constructor.name, 'AsyncFunction');
  // MEDIR runs inside the page and must stay self-contained: no reference to module scope.
  assert.doesNotMatch(MEDIR.toString(), /\b(?:import|require)\s*\(/);
  assert.match(MEDIR.toString(), /semFps/);
});

test('captureSite aceita estados: false e rolar: false e, sem Playwright, só reclama do módulo ausente', async (t) => {
  if (await temPlaywrightLocal()) return t.skip('playwright resolvido no projeto: o teste sem navegador não se aplica');
  const sufixo = `${process.pid}-${Date.now()}`;
  const env = { PLAYWRIGHT_MODULE: join(tmpdir(), `fe2027-sem-playwright-${sufixo}`) };
  const pasta = join(tmpdir(), `fe2027-pasta-nunca-criada-${sufixo}`);
  await assert.rejects(
    captureSite('http://127.0.0.1:9/', { estados: false, rolar: false, env, pasta, maxPaginas: 1 }),
    (e) => e.code === 'ERR_MODULE_NOT_FOUND' || /Cannot find module|Playwright não encontrado/.test(e.message),
  );
  await assert.rejects(loadPlaywright({}), /Playwright não encontrado/);
  assert.equal(existsSync(pasta), false, 'nada é criado antes de o navegador existir');
});

const REAL = process.env.FRONTEND2027_NAVEGADOR_REAL === '1';

const PNG_1X1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64');

const HTML_FUMACA = `<!doctype html>
<html lang="pt-BR" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fumaça dos estados</title>
<style>
  :root { --acento: oklch(0.72 0.27 330); --base: oklch(0.55 0.2 260); }
  body { margin: 0; font-family: system-ui, sans-serif; background: #ffffff; color: #111827; }
  [data-theme=dark] body { background: #0b0b14; color: #f4f4ff; }
  header { display: flex; gap: 16px; align-items: center; padding: 16px; }
  .menu-toggle { display: none; padding: 8px 12px; }
  nav a { margin-right: 12px; font-size: 18px; color: inherit; }
  @media (max-width: 599px) {
    .menu-toggle { display: inline-block; }
    nav { display: none; }
    nav.open { display: block; padding: 16px; background: oklch(0.95 0.03 330); }
  }
  h1 { font-size: 96px; margin: 24px 16px; }
  input { font-size: 18px; padding: 10px; border: 2px solid #cbd5e1; margin: 0 16px; }
  input:focus { outline: none; border-color: var(--acento); box-shadow: 0 0 0 4px oklch(0.72 0.27 330 / 0.4); }
  .btn-primary { font-size: 20px; padding: 14px 28px; margin: 24px 16px; border: 0; border-radius: 12px; color: #fff; background: rgb(37, 99, 235);
    transition: transform 240ms cubic-bezier(.2,.8,.2,1), box-shadow 240ms, background 240ms; }
  .btn-primary:hover { background: rgb(217, 70, 239); box-shadow: 0 12px 32px rgba(217, 70, 239, 0.5); transform: translateY(-3px) scale(1.04); }
  .card { margin: 16px; padding: 24px; border-radius: 16px; background: #f8fafc; transition: box-shadow 220ms, transform 220ms; }
  .card:hover { box-shadow: 0 16px 40px rgba(37, 99, 235, 0.35); transform: translateY(-4px); }
  dialog { border: 0; border-radius: 16px; padding: 32px; box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45); }
  dialog::backdrop { backdrop-filter: blur(8px); background: rgba(10, 10, 20, 0.4); }
  .espaco { height: 7000px; background: linear-gradient(#fff, #eef); }
  @keyframes revelar { from { opacity: 0.2; transform: translateY(40px); } to { opacity: 1; transform: none; } }
  .galeria { display: flex; gap: 16px; padding: 16px; animation: revelar linear both; animation-timeline: view(); }
  .galeria img { width: 200px; height: 120px; background: #ddd; }
</style>
</head>
<body>
<header>
  <button class="menu-toggle" aria-expanded="false">Menu</button>
  <nav aria-label="menu principal"><a href="#a">Início</a><a href="#b">Cursos</a><a href="#c">Contato</a></nav>
</header>
<h1>Fumaça</h1>
<input placeholder="Seu e-mail">
<button class="btn-primary">Começar agora</button>
<button data-modal>Ver detalhes</button>
<article class="card"><h2>Cartão</h2><p>12 cursos, 3 trilhas, 98% de conclusão.</p></article>
<dialog><h2>Detalhes</h2><p>Conteúdo do modal.</p></dialog>
<div class="espaco"></div>
<section class="galeria">
  <img loading="lazy" src="img-1.png" width="200" height="120" alt="">
  <img loading="lazy" src="img-2.png" width="200" height="120" alt="">
  <img loading="lazy" src="img-3.png" width="200" height="120" alt="">
</section>
<script>
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('nav');
  toggle.addEventListener('click', () => { const aberto = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(aberto)); });
  document.querySelector('[data-modal]').addEventListener('click', () => document.querySelector('dialog').showModal());
</script>
</body>
</html>`;

test('fumaça: estados e rolagem num HTML local com hover, menu, foco, tema escuro, modal e imagens lazy', { skip: !REAL && 'defina FRONTEND2027_NAVEGADOR_REAL=1 e PLAYWRIGHT_MODULE', timeout: 180000 }, async () => {
  const raiz = join(tmpdir(), `fe2027-fumaca-${process.pid}-${Date.now()}`);
  mkdirSync(raiz, { recursive: true });
  try {
    writeFileSync(join(raiz, 'fumaca.html'), HTML_FUMACA);
    for (const n of [1, 2, 3]) writeFileSync(join(raiz, `img-${n}.png`), PNG_1X1);
    const url = pathToFileURL(join(raiz, 'fumaca.html')).href;

    const t0 = Date.now();
    const completo = await captureSite(url, { maxPaginas: 1, pasta: join(raiz, 'saida') });
    const duracaoCompleta = Date.now() - t0;
    const t1 = Date.now();
    const seco = await captureSite(url, { maxPaginas: 1, pasta: join(raiz, 'saida-seca'), rolar: false, estados: false });
    const duracaoSeca = Date.now() - t1;

    const pagina = completo.paginas[0];
    const tela390 = pagina.telas.find((x) => x.largura === 390);
    const tela1440 = pagina.telas.find((x) => x.largura === 1440);
    const seca390 = seco.paginas[0].telas.find((x) => x.largura === 390);

    // Scrolling: lazy images count as loaded afterwards, and the page height is known.
    assert.equal(seca390.rolagem, undefined);
    assert.equal(seco.paginas[0].estados, undefined);
    assert.equal(seca390.metricas.imagens, 3);
    assert.ok(seca390.metricas.imagensCarregadas < 3, `sem rolar, ${seca390.metricas.imagensCarregadas} de 3 já carregadas`);
    for (const tela of [tela390, tela1440]) {
      assert.ok(tela.rolagem.passos >= 3, `${tela.largura}: ${tela.rolagem.passos} passos`);
      assert.ok(tela.rolagem.alturaFinal >= 7000, `${tela.largura}: altura ${tela.rolagem.alturaFinal}`);
      assert.ok(tela.rolagem.duracaoMs <= 4800, `${tela.largura}: rolagem em ${tela.rolagem.duracaoMs} ms`);
      assert.equal(tela.metricas.imagensCarregadas, 3, `${tela.largura}: imagens carregadas depois da rolagem`);
      assert.ok(tela.metricas.alturaPagina >= 7000);
    }
    assert.deepEqual(pagina.rolagem, tela1440.rolagem);

    // States at 1440: hover on the primary button and the card react, focus and modal show depth, dark theme changes the background.
    const e1440 = pagina.estados.find((x) => x.largura === 1440);
    const e390 = pagina.estados.find((x) => x.largura === 390);
    assert.ok(e1440 && e390);
    const p1440 = scoreStates(e1440);
    const botao = p1440.estados.find((x) => x.estado === 'hover-botao');
    assert.ok(botao, 'estado hover-botao medido');
    assert.match(botao.alvo, /btn-primary/);
    assert.equal(botao.reage, true);
    assert.ok(botao.deltaCor >= 0.15, `croma novo no hover ${botao.deltaCor}`);
    assert.ok(botao.deltaProfundidade >= 1, `sombra no hover ${botao.deltaProfundidade}`);
    assert.equal(botao.animou, true);
    const cartao = p1440.estados.find((x) => x.estado === 'hover-cartao');
    assert.ok(cartao && cartao.reage && cartao.deltaProfundidade >= 1, JSON.stringify(cartao));
    const foco = p1440.estados.find((x) => x.estado === 'foco');
    assert.ok(foco && foco.detalhes.focado && foco.reage, JSON.stringify(foco));
    const tema = p1440.estados.find((x) => x.estado === 'tema-escuro');
    assert.ok(tema && tema.detalhes.mudou, JSON.stringify(tema));
    const modal = p1440.estados.find((x) => x.estado === 'modal');
    assert.ok(modal && modal.detalhes.aberto && modal.deltaProfundidade >= 1, JSON.stringify(modal));
    assert.equal(p1440.resumo.reagemAoPonteiro, 2);
    assert.equal(p1440.resumo.temaEscuro, true);
    assert.equal(p1440.resumo.modalAbre, true);
    assert.ok(!p1440.estados.some((x) => x.estado === 'menu'), 'menu só em 390 px');
    const menu = scoreStates(e390).estados.find((x) => x.estado === 'menu');
    assert.ok(menu && menu.detalhes.aberto, JSON.stringify(menu));
    assert.equal(scoreStates(e390).resumo.menuAbre, true);
    for (const e of [...e1440.estados, ...e390.estados]) assert.ok(existsSync(e.capturaPath), `captura ${e.capturaPath}`);
    assert.ok(e1440.duracaoMs + e390.duracaoMs <= 6500, `estados em ${e1440.duracaoMs} + ${e390.duracaoMs} ms`);

    // The merge lifts the rendered score of the resting screen.
    const antes = auditRenderedExuberance(tela1440.metricas);
    const depois = auditRenderedExuberance(mergeStatesIntoMetrics(tela1440.metricas, p1440));
    assert.ok(depois.eixos.movimento > antes.eixos.movimento);
    assert.ok(depois.eixos.profundidade > antes.eixos.profundidade);

    console.log(JSON.stringify({
      duracaoCompletaMs: duracaoCompleta,
      duracaoSecaMs: duracaoSeca,
      rolagem: { 1440: tela1440.rolagem, 390: tela390.rolagem },
      estados: { 1440: { duracaoMs: e1440.duracaoMs, medidos: p1440.resumo.medidos, pulados: e1440.pulados }, 390: { duracaoMs: e390.duracaoMs, medidos: scoreStates(e390).resumo.medidos, pulados: e390.pulados } },
      imagensCarregadas: { semRolar390: seca390.metricas.imagensCarregadas, comRolar390: tela390.metricas.imagensCarregadas, comRolar1440: tela1440.metricas.imagensCarregadas },
      scrollTimeline: { 390: tela390.metricas.scrollTimeline, 1440: tela1440.metricas.scrollTimeline },
      pontuacao: { antes: antes.pontuacao, depois: depois.pontuacao },
      sugestoes: p1440.resumo.sugestoes,
    }, null, 1));
  } finally {
    rmSync(raiz, { recursive: true, force: true });
  }
});
