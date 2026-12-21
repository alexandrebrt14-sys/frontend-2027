// Browser adapters without a browser: signatures, options and the error path when Playwright is
// missing. The smoke test at the end opens a real Chromium only with FRONTEND2027_NAVEGADOR_REAL=1
// and PLAYWRIGHT_MODULE pointing to an installed node_modules/playwright.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { normalizeUrl, queueLinks, pinRoutes, pickReserve, compactCapture, captureSite, captureStates, scrollToEnd, INSPECIONAR } from '../src/adaptadores/site.mjs';
import { MEDIR, loadPlaywright, captureAndMeasure } from '../src/adaptadores/navegador.mjs';
import { scoreStates, mergeStatesIntoMetrics, auditRenderedExuberance, techniquesOnScreen } from '../src/algoritmos/index.mjs';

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
      assert.equal(tela.navegacao.ok, true);
      assert.ok(tela.inspecao && tela.inspecao.cssLeitura);
      assert.equal(tela.inspecao.desempenho.tipo, 'laboratorio');
      assert.equal(tela.inspecao.desempenho.inpMs, null);
      assert.ok(tela.inspecao.desempenho.cls === null || Number.isFinite(tela.inspecao.desempenho.cls));
      assert.ok(tela.captura && existsSync(tela.captura));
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

// A page served inside a portal, as brasilgeo.ai/leadlovers2026/design/frontend2027/ on 12/11/2026:
// sticky header and sticky table of contents outside <main>, tiny text in the header, the words
// "ticker" and "marquee" in the host's stylesheet and a hidden element named ticker, a `cursor: none`
// rule nobody applies, and one real pinned narrative (sticky visual of 100vh) inside <main>.
const HTML_HOST = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Portal com cabeçalho fixo</title>
<style>
  .ticker-do-portal { display: none; }
  .marquee-antigo { animation: none; }
  .cursor-antigo { cursor: none; }
  body { margin: 0; font-family: system-ui, sans-serif; background: #ffffff; color: #111827; }
  header.portal { position: sticky; top: 0; z-index: 2; height: 56px; display: flex; align-items: center; gap: 16px; padding: 0 16px; background: #0b0b14; color: #ffffff; }
  header.portal small { font-size: 9.6px; }
  header.portal nav a { color: #ffffff; font-size: 10.92px; margin-right: 8px; }
  .layout { display: grid; grid-template-columns: 220px 1fr; gap: 24px; padding: 24px; }
  aside.sumario { position: sticky; top: 72px; align-self: start; max-height: calc(100vh - 96px); overflow: auto; font-size: 13px; }
  main h1 { font-size: 40px; margin: 0 0 16px; }
  main p { font-size: 17px; line-height: 1.6; text-align: justify; max-width: 640px; }
  .pista { height: 300vh; position: relative; margin: 32px 0; }
  .pista .visual { position: sticky; top: 0; height: 100vh; border-radius: 24px; background: linear-gradient(135deg, oklch(0.72 0.27 330), oklch(0.55 0.2 260)); }
  footer.portal { padding: 24px; font-size: 11px; color: #555555; }
</style>
</head>
<body>
<header class="portal"><strong>Portal</strong><small>v2.1</small><nav aria-label="portal"><a href="#a">Início</a><a href="#b">Design</a></nav></header>
<div class="ticker-do-portal">Cotação do dia</div>
<div class="layout">
  <aside class="sumario"><ul><li><a href="#s1">Página medida</a></li><li><a href="#s2">Narrativa</a></li><li><a href="#s3">Fecho</a></li></ul></aside>
  <main>
    <h1 id="s1">Página medida</h1>
    <p>O texto da página fica dentro de main e tem dezessete pixels, acima do piso de doze. O cabeçalho do portal, fora de main, usa textos de 9,6 e 10,92 pixels que a página não controla.</p>
    <section class="pista" id="s2"><div class="visual"></div></section>
    <p id="s3">Depois da pista, o texto continua com o mesmo corpo e a mesma medida de linha.</p>
  </main>
</div>
<footer class="portal">Rodapé do host com texto de 11 px.</footer>
</body>
</html>`;

// A page with a real marquee (no class names it: the animation moves X in a loop) and a custom cursor
// (body hides the system cursor; a small fixed element follows the pointer). The 24 px fixed element
// inside <main> is far below 40% of the viewport, so it is not a pinned narrative.
const HTML_LETREIRO = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Letreiro e cursor</title>
<style>
  body { margin: 0; cursor: none; font-family: system-ui, sans-serif; background: #0b0b14; color: #f4f4ff; }
  main { padding: 32px; }
  h1 { font-size: 64px; margin: 0 0 24px; }
  .faixa-logos { overflow: hidden; width: 100%; }
  .faixa-logos ul { display: flex; gap: 48px; width: max-content; margin: 0; padding: 16px 0; list-style: none; font-size: 24px; animation: correr 20s linear infinite; }
  @keyframes correr { to { transform: translateX(-50%); } }
  .ponteiro-proprio { position: fixed; top: 10px; left: 10px; width: 24px; height: 24px; border-radius: 50%; background: oklch(0.72 0.27 330); pointer-events: none; }
</style>
</head>
<body>
<main>
  <h1>Letreiro</h1>
  <div class="faixa-logos"><ul><li>Linear</li><li>Stripe</li><li>Vercel</li><li>Mercury</li><li>Linear</li><li>Stripe</li><li>Vercel</li><li>Mercury</li></ul></div>
  <div class="ponteiro-proprio"></div>
</main>
</body>
</html>`;

test('medição real: sticky de cabeçalho e sumário não contam, sticky alto no main conta, "ticker" no CSS não é letreiro e texto pequeno do host vira aviso', { skip: !REAL && 'defina FRONTEND2027_NAVEGADOR_REAL=1 e PLAYWRIGHT_MODULE', timeout: 120000 }, async () => {
  const raiz = join(tmpdir(), `fe2027-host-${process.pid}-${Date.now()}`);
  mkdirSync(raiz, { recursive: true });
  try {
    const host = join(raiz, 'host.html');
    const letreiro = join(raiz, 'letreiro.html');
    writeFileSync(host, HTML_HOST);
    writeFileSync(letreiro, HTML_LETREIRO);

    const [{ metricas: m }] = await captureAndMeasure(host, { larguras: [1440], pasta: join(raiz, 'saida') });
    // (a) only the 100vh sticky visual inside <main> is a pinned block: the header and the sidebar are chrome.
    assert.equal(m.tecnicas.fixos, 1, JSON.stringify(m.tecnicas));
    assert.ok(techniquesOnScreen(m.tecnicas, { perfil: 'leitura' }).includes('narrativa-fixa'));
    // (b) the words in the stylesheet and the hidden element named ticker are not a marquee.
    assert.equal(m.tecnicas.letreiro, false);
    // (d) `cursor: none` in an unused rule is not a custom cursor.
    assert.equal(m.tecnicas.cursor, false);
    // (c) smallest text inside <main> is the paragraph; the header's 9.6 px goes to the outside field.
    assert.equal(m.textoMenorPx, 17);
    assert.equal(m.textoMenorPxFora, 9.6);
    const auditoria = auditRenderedExuberance(m);
    assert.deepEqual(auditoria.avisos, ['cabeçalho ou rodapé do host com texto de 9.6 px: fora do alcance da página']);
    assert.ok(!auditoria.problemas.some((p) => p.includes('texto de')), auditoria.problemas.join(' | '));

    const [{ metricas: l }] = await captureAndMeasure(letreiro, { larguras: [1440], pasta: join(raiz, 'saida') });
    // The real marquee is seen by its running animation, not by its class; the body's cursor counts.
    assert.equal(l.tecnicas.letreiro, true, JSON.stringify(l.tecnicas));
    assert.equal(l.tecnicas.cursor, true);
    assert.equal(l.tecnicas.fixos, 0, 'o ponteiro fixo de 24 px não é narrativa');
    assert.equal(l.textoMenorPxFora, null, 'sem texto fora de main');
    const presentes = techniquesOnScreen(l.tecnicas, { perfil: 'landing' });
    assert.ok(presentes.includes('letreiro') && presentes.includes('cursor-reativo') && !presentes.includes('narrativa-fixa'), presentes.join(','));
  } finally {
    rmSync(raiz, { recursive: true, force: true });
  }
});

// Site-level reads for AI agents, with an injected fetch: no network in tests.
import { readAgentSignals } from '../src/adaptadores/site.mjs';

const resposta = (status, tipo, corpo = '') => ({ ok: status >= 200 && status < 300, status, headers: { get: (k) => (k.toLowerCase() === 'content-type' ? tipo : null) }, text: async () => corpo, body: { cancel: async () => {} } });

test('readAgentSignals lê robots.txt e a negociação de Markdown, e separa ausência de falha de leitura', async () => {
  const pedidos = [];
  const fetchFn = async (url, init) => { pedidos.push([url, init.headers.Accept ?? null]); return url.endsWith('/robots.txt') ? resposta(200, 'text/plain', 'User-agent: *\nAllow: /') : resposta(200, 'text/markdown; charset=utf-8', '# Oi'); };
  const r = await readAgentSignals('https://exemplo.com.br/pagina', { fetchFn });
  assert.equal(r.robots.lido, true);
  assert.match(r.robots.texto, /User-agent/);
  assert.equal(r.markdown.servido, true);
  assert.deepEqual(pedidos.map((p) => p[1]), [null, 'text/markdown']);
  const semArquivo = await readAgentSignals('https://exemplo.com.br/', { fetchFn: async (url) => (url.endsWith('/robots.txt') ? resposta(404, 'text/html') : resposta(200, 'text/html')) });
  assert.equal(semArquivo.robots.lido, true);
  assert.equal(semArquivo.robots.texto, '');
  assert.equal(semArquivo.markdown.servido, false);
  const spa = await readAgentSignals('https://exemplo.com.br/', { fetchFn: async () => resposta(200, 'text/html; charset=utf-8', '<!doctype html>') });
  assert.equal(spa.robots.texto, '');
  const fora = await readAgentSignals('https://exemplo.com.br/', { fetchFn: async () => { throw new Error('rede'); } });
  assert.equal(fora.robots.lido, false);
  assert.equal(fora.markdown.lido, false);
  const erro = await readAgentSignals('https://exemplo.com.br/', { fetchFn: async () => resposta(503, 'text/plain') });
  assert.equal(erro.robots.lido, false);
});

test('laço de páginas: uma identidade por URL, rotas fixas na origem medida, reserva fora da amostra e brutas sem caminhos de imagem', () => {
  assert.equal(normalizeUrl('https://SITE.com#topo'), normalizeUrl('https://site.com/'));
  assert.equal(normalizeUrl('/a/?q=1#x', 'https://site.com/'), 'https://site.com/a?q=1');
  assert.equal(normalizeUrl('https://outro.com/', 'https://site.com/'), null);
  const links = ['https://site.com', 'https://site.com/a/', 'https://site.com/a', 'https://site.com/logout', 'https://site.com/b'];
  const fila = queueLinks([], links, 'https://site.com/', new Set(['https://site.com/']));
  assert.deepEqual(fila.map((f) => f.chave), ['https://site.com/a', 'https://site.com/b']);
  assert.equal(fila[0].href, 'https://site.com/a/');
  assert.deepEqual(pinRoutes(['https://site.com/a'], 'http://127.0.0.1:4000/').map((f) => f.chave), ['http://127.0.0.1:4000/a']);
  assert.equal(pickReserve(links, ['https://site.com/', 'https://site.com/a'], 'https://site.com/').chave, 'https://site.com/b');
  const b = compactCapture({ url: 'u', data: 'd', paginas: [{ url: 'u', telas: [{ largura: 390, captura: 'x.png', metricas: { largura: 390 } }] }] });
  assert.deepEqual(b.paginas[0].telas[0], { largura: 390, metricas: { largura: 390 } });
});
