import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ARQUIVOS_ICONE_MARCA,
  CAMADAS_PROFUNDIDADE,
  MOLAS,
  PONTOS_CAPTURA_ROLAGEM,
  REVISAO_TRES_PASSADAS,
  SVGO_SPRITE,
  actionPanelMotion,
  baselinePolicy,
  cascadeWinner,
  categoricalSeries,
  choreograph,
  containerBento,
  contrastRatio,
  deltaEOK,
  derivedStatesCost,
  designTokensToTheme,
  displayScale,
  displayScaleToCss,
  durationFor,
  durationMs,
  dynamicClasses,
  emojiCheck,
  explore3d,
  fluidScale,
  glow,
  harmony,
  hexToRgb,
  iconDelivery,
  iconLabel,
  inSrgbGamut,
  leakAudit,
  lineHeightFor,
  looseColors,
  marksPerPixel,
  maskableSafe,
  maxChroma,
  meshGradient,
  minMaxAggregate,
  oklchToHex,
  paletteNeighbors,
  paletteToCss,
  parallaxCss,
  rate,
  readingMapEnabled,
  resolveDtcg,
  scrollRevealCss,
  scrubDelay,
  scrubDelayForRole,
  scrubSettleSeconds,
  scrubStep,
  sizeContrast,
  skeletonPolicy,
  springEasing,
  springSamples,
  spriteGate,
  stagger,
  stateHome,
  strokeForSize,
  symbolsKept,
  tableStrategy,
  tonalScale,
  trackingFor,
  transition,
  twoToneCheck,
  vividColor,
  vividPalette,
  vividPaletteToCss,
  vividScale,
} from '../../src/algoritmos/index.mjs';
import {
  mixHex, buttonStateTokens, readableLabel, brandForLabel, buttonRadius, ESCALA_EXPRESSIVE, buttonTokensCss,
  MOVIMENTO_BOTAO, buttonMotionCheck, contrastRatio as razaoBotao,
} from '../../src/algoritmos/index.mjs';
test('contraste WCAG: preto sobre branco é 21:1', () => {
  assert.equal(Number(contrastRatio('#000', '#fff').toFixed(1)), 21);
  assert.equal(Number(contrastRatio('#777777', '#ffffff').toFixed(2)), 4.48);
  assert.throws(() => hexToRgb('#zzz'));
});

test('OKLCH: branco, preto e redução de croma fora do gamut', () => {
  assert.equal(oklchToHex(1, 0, 0), '#ffffff');
  assert.equal(oklchToHex(0, 0, 0), '#000000');
  assert.equal(inSrgbGamut(0.7, 0.4, 150), false);
  assert.match(oklchToHex(0.7, 0.4, 150), /^#[0-9a-f]{6}$/);
});

test('paleta tonal escurece do 50 ao 950', () => {
  const escala = tonalScale(250);
  const passos = Object.keys(escala);
  assert.equal(passos.length, 11);
  assert.ok(contrastRatio(escala[50], '#000') > contrastRatio(escala[950], '#000'));
  assert.match(paletteToCss('azul', escala), /--azul-500: #/);
});

test('séries categóricas atingem 3:1 contra fundo claro e escuro', () => {
  for (const fundo of ['#ffffff', '#111827']) {
    const series = categoricalSeries(8, fundo);
    assert.equal(series.length, 8);
    for (const s of series) assert.ok(s.razao >= 3, `${s.cor} sobre ${fundo} = ${s.razao}`);
  }
});

test('escala tipográfica fluida respeita o mínimo e gera clamp', () => {
  const escala = fluidScale();
  const base = escala.find((p) => p.passo === 0);
  assert.equal(base.minPx, 16);
  assert.equal(base.maxPx, 18);
  assert.match(base.css, /^clamp\(1rem, .+rem \+ .+vw, 1\.125rem\)$/);
  assert.ok(escala.every((p) => p.minPx >= 12));
  assert.equal(lineHeightFor(16), 1.5);
});

test('movimento fica entre 150 e 300 ms e saída é mais curta', () => {
  assert.equal(durationMs(), 150);
  assert.equal(durationMs({ distanciaPx: 10000 }), 300);
  assert.equal(durationMs({ distanciaPx: 10000, area: 'tela' }), 400);
  assert.ok(durationMs({ distanciaPx: 400, saida: true }) < durationMs({ distanciaPx: 400 }));
  assert.match(transition(['opacity', 'transform']), /^opacity \d+ms cubic-bezier/);
  assert.deepEqual(stagger(3), [0, 40, 80]);
  assert.ok(stagger(50).at(-1) <= 400);
});

test('cor vibrante chega à borda do gamut e continua dentro dele', () => {
  const c = maxChroma(0.65, 330);
  assert.ok(c > 0.2);
  assert.equal(inSrgbGamut(0.65, c, 330), true);
  assert.equal(inSrgbGamut(0.65, c + 0.01, 330), false);
  assert.match(vividColor(0.7, 150).css, /^oklch\(0\.7 0\.\d+ 150\)$/);
  const escala = vividScale(285);
  assert.equal(Object.keys(escala).length, 11);
  assert.ok(escala[500].C > 0.15);
});

test('harmonias e paleta completa com gradientes e brilho', () => {
  assert.deepEqual(harmony(300, 'triade'), [300, 60, 180]);
  assert.throws(() => harmony(0, 'inexistente'));
  const p = vividPalette({ matiz: 285, esquema: 'neon' });
  assert.equal(p.acentos.length, 3);
  assert.match(p.gradientes.malha, /radial-gradient/);
  assert.equal(meshGradient(['red', 'blue'], { semente: 3 }), meshGradient(['red', 'blue'], { semente: 3 }));
  assert.equal(glow('red', 3).split('), ').length, 3);
  assert.match(vividPaletteToCss(p), /--gradiente-malha:/);
});

test('escala display chega ao herói gigante com tracking negativo', () => {
  const e = displayScale();
  const hero = e.at(-1);
  assert.equal(hero.maxPx, 168);
  assert.ok(hero.minPx >= 80);
  assert.ok(hero.entrelinha < 1);
  assert.equal(trackingFor(16), '0em');
  assert.equal(sizeContrast(168, 18).nivel, 'dramatico');
  assert.match(displayScaleToCss(e), /--texto-hero: clamp\(/);
});

test('mola vira easing linear() e coreografia respeita o teto', () => {
  const elastica = springEasing(MOLAS.elastica);
  assert.match(elastica.css, /^linear\(0, /);
  assert.equal(elastica.ultrapassa, true);
  assert.equal(springSamples({ rigidez: 200, amortecimento: 40 }).ultrapassa, false);
  assert.equal(durationFor('assinatura', 0), 900);
  const plano = choreograph([{ nome: 'herói', papel: 'assinatura' }, { nome: 'cartões', itens: 12 }], { totalMaxMs: 2000 });
  assert.equal(plano.length, 13);
  assert.ok(Math.max(...plano.map((p) => p.inicioMs + p.duracaoMs)) <= 2001);
  assert.match(scrollRevealCss('.bloco'), /animation-timeline: view\(\)/);
});

test('profundidade na rolagem, 3D pela pergunta, painel de ação e ocupação', () => {
  assert.deepEqual(CAMADAS_PROFUNDIDADE.map((c) => c.velocidade), [0.2, 0.5, 1.0, 1.3, 1.6]);
  const css = parallaxCss();
  assert.match(css, /animation-timeline: view\(\)/);
  assert.match(css, /prof-fundo \{ from \{ transform: translateY\(-192px\)/);
  assert.deepEqual(PONTOS_CAPTURA_ROLAGEM, [0, 0.25, 0.5, 0.75, 1]);
  assert.equal(explore3d('como o espaço muda quando observo').formato, 'cena-interativa');
  assert.equal(explore3d('quero alterar o material').formato, 'modelo-editavel');
  assert.equal(explore3d('ver frente e verso').formato, 'sequencia-de-vistas');
  assert.deepEqual(actionPanelMotion().duracaoMs, [280, 420]);
  assert.equal(actionPanelMotion({ exuberante: false }).deslocamentoPx, 8);
  assert.deepEqual(rate(30, 40), { valor: 0.75, rotulo: '30/40', percentual: '75%', estado: 'ok', completo: false });
  assert.equal(rate(20, 20).completo, true);
  assert.equal(REVISAO_TRES_PASSADAS.length, 3);
});

test('gráficos: distância OKLab, agregação por extremos e marcas por pixel', () => {
  assert.equal(Number(deltaEOK('#000000', '#ffffff').toFixed(3)), 1);
  assert.deepEqual(paletteNeighbors(['#3b82f6', '#3a80f5', '#ef4444']).pares.map((p) => p.nivel), ['alerta', 'ok']);
  const serie = Array.from({ length: 200 }, (_, i) => (i === 137 ? 99 : Math.sin(i / 9)));
  const agregada = minMaxAggregate(serie);
  assert.ok(agregada.length <= 16);
  assert.equal(Math.max(...agregada.map((p) => p[1])), 99);
  assert.equal(marksPerPixel('linha', { marcas: 2000, larguraPx: 800 }).ok, false);
  assert.equal(marksPerPixel('barra', { marcas: 80, larguraPx: 1200 }).ok, false);
  assert.equal(marksPerPixel('dispersao', { marcas: 5000 }).modoLarge, true);
});

test('react: scrub exponencial, atraso e onde mora o estado', () => {
  let x = 0;
  for (let i = 0; i < 60; i++) x = scrubStep(x, 100, 1 / 60, 1);
  assert.ok(Math.abs(x - 95) < 0.5, `scrub em 1 s chegou a ${x}`);
  assert.equal(scrubStep(10, 100, 0.5, 0), 100);
  assert.equal(scrubSettleSeconds(100, 1), 1.766);
  assert.equal(scrubDelay(4), 0.5);
  assert.deepEqual(scrubDelayForRole('fundo'), [1.5, 2]);
  assert.equal(stateHome({ derivavel: true }).lugar, 'derivado');
  assert.equal(stateHome({ global: true }).lugar, 'zustand');
  assert.equal(stateHome({ naUrl: true }).lugar, 'url');
  assert.equal(tableStrategy({ linhas: 1500 }).estrategia, 'nativa');
  assert.equal(tableStrategy({ linhas: 300000 }).estrategia, 'fatias-do-servidor');
  assert.equal(leakAudit({ criados: 4, desfeitos: 3, ouvintesDepoisDeDezMontagens: 10 }).problemas.length, 2);
  assert.equal(readingMapEnabled(1), false);
});

test('tailwind: alias DTCG, DESIGN.md para @theme, cor solta e classe dinâmica', () => {
  const arvore = { primitive: { roxo: { $value: '#6B2BD9' } }, semantic: { action: { $value: '{primitive.roxo}' } } };
  assert.deepEqual(resolveDtcg(arvore), { 'primitive.roxo': '#6B2BD9', 'semantic.action': '#6B2BD9' });
  assert.throws(() => resolveDtcg({ a: { $value: '{b}' }, b: { $value: '{a}' } }), /Ciclo/);
  assert.throws(() => resolveDtcg({ a: { $value: '{nada}' } }), /ausente/);
  const tema = designTokensToTheme({ colors: { brandInk: '#111' }, typography: { display: { fontSize: '6rem', lineHeight: '0.9', fontWeight: '900' } }, rounded: { lg: '16px' } });
  assert.match(tema, /--color-brand-ink: #111;/);
  assert.match(tema, /--text-display--line-height: 0.9;/);
  assert.match(tema, /--radius-lg: 16px;/);
  assert.deepEqual(looseColors('.a{color:#6b2bd9}\n.b{color:#abc}\n:root{--x:#fff}', ['#6B2BD9']).map((a) => a.tipo), ['literal-igual-a-token', 'fora-do-tema']);
  assert.equal(dynamicClasses('<div className={`bg-${cor}-500`}>').ok, false);
  assert.equal(dynamicClasses('<div className={variantes[cor]}>').ok, true);
});

test('tailwind: cascata, Baseline, estados derivados, bento e esqueleto', () => {
  const ordem = ['base', 'componentes'];
  assert.equal(cascadeWinner([{ id: 'camada', camada: 'componentes', especificidade: [1, 0, 0] }, { id: 'solta', especificidade: [0, 0, 1] }], ordem).id, 'solta');
  assert.equal(cascadeWinner([{ id: 'base-imp', camada: 'base', important: true }, { id: 'comp-imp', camada: 'componentes', important: true }], ordem).id, 'base-imp');
  assert.equal(baselinePolicy({ selo: 'newly', dataRevisao: '2027-01-01' }).modo, '@supports com reserva');
  assert.equal(baselinePolicy({ selo: 'widely' }).entra, false);
  assert.deepEqual(derivedStatesCost(8, 4), { aMao: 32, comFuncao: 8, exemplo: 'color-mix(in oklch, var(--marca) 88%, white)' });
  assert.deepEqual(containerBento(900), { colunas: 6, cartao: 2, destaque: 4 });
  assert.equal(containerBento(500).colunas, 2);
  assert.equal(skeletonPolicy(500).forma, 'nada');
  assert.equal(skeletonPolicy(3000).forma, 'esqueleto');
});

test('ícones: traço, entrega, sprite e SVGO', () => {
  assert.equal(strokeForSize(16), 2.25);
  assert.equal(strokeForSize(20), 1.8);
  assert.equal(strokeForSize(24), 2);
  assert.equal(strokeForSize(128), 0.563);
  assert.equal(iconDelivery({ simbolos: 5, mudaEstado: true }), 'inline');
  assert.equal(iconDelivery({ simbolos: 40, repeticoes: 60 }), 'sprite');
  assert.equal(iconDelivery({ tipo: 'logotipo' }), 'img');
  const sprite = '<svg><symbol id="i-casa"></symbol><symbol id="seta"></symbol></svg>';
  const r = spriteGate('<use href="#i-casa"/><use href="#i-sumiu"/><use href="https://x.com/s.svg#i-casa"/>', sprite);
  assert.equal(r.ok, false);
  assert.equal(r.problemas.length, 3);
  assert.equal(SVGO_SPRITE.plugins[0].params.overrides.cleanupIds, false);
  assert.equal(symbolsKept('<symbol/><symbol/>', '<symbol/>').ok, false);
});

test('ícones: rótulo, arquivos de marca, maskable, emoji e duas tonalidades', () => {
  assert.equal(iconLabel({ frequente: true, familiar: true }), 'icone-sozinho');
  assert.equal(iconLabel({ frequente: false, familiar: false }), 'texto');
  assert.ok(ARQUIVOS_ICONE_MARCA.some((a) => a.arquivo === 'icon-maskable-512.png'));
  assert.equal(maskableSafe({ x: 150, y: 150, largura: 212, altura: 212 }).cabe, true);
  assert.equal(maskableSafe({ x: 0, y: 0, largura: 512, altura: 512 }).cabe, false);
  assert.equal(emojiCheck('Inscrições abertas até sexta 🎉').ok, true);
  assert.ok(emojiCheck('🎉 Inscrições abertas 🎉').problemas.includes('emoji repetido'));
  assert.deepEqual(twoToneCheck(30, 100), { fracao: 0.3, ok: true });
});

test('botão visual: estados derivados, rótulo legível e marca ajustada', () => {
  assert.equal(mixHex('#ffffff', '#000000', 0.5), '#808080');
  const e = buttonStateTokens('#6B2BD9');
  assert.equal(e.hover, '#5c25bb');
  assert.match(e.css.pressionado, /74%, black/);
  assert.match(buttonStateTokens('#6B2BD9', { tema: 'escuro' }).css.hover, /white/);
  assert.equal(readableLabel('#FFD400').cor, '#16202c');
  assert.equal(readableLabel('#6B2BD9').cor, '#ffffff');
  const ajuste = brandForLabel('#FF3D7F');
  assert.equal(ajuste.destacado, true);
  assert.ok(razaoBotao(ajuste.cor, '#ffffff') >= 4.5);
});

test('botão visual: raio, escala Expressive, tokens e movimento', () => {
  assert.equal(buttonRadius({ tom: 'amigavel' }).px, 999);
  assert.equal(buttonRadius({ tamanho: 'g' }).px, 12);
  assert.match(buttonRadius({ squircle: true }).squircle, /corner-shape: squircle/);
  assert.equal(ESCALA_EXPRESSIVE.XL.altura, 136);
  assert.match(buttonTokensCss(), /@supports \(color: contrast-color\(red\)\)/);
  assert.equal(MOVIMENTO_BOTAO.tetoMs, 500);
  assert.equal(buttonMotionCheck('pressao', 100), 'ok');
  assert.equal(buttonMotionCheck('hover', 600), 'acima-do-teto');
  assert.throws(() => buttonMotionCheck('voo', 100));
});

// Web platform 2026 (imported from the module file until the index is wired).
import {
  RECURSOS_PLATAFORMA_2026,
  platformAdoption,
  platformFeature,
  progressiveCss,
  randomScatterCss,
  staggerCss,
  textFitHero,
} from '../../src/algoritmos/fundamentos/plataforma.mjs';

test('plataforma: 23 itens completos, 4 de referência imersiva', () => {
  assert.equal(RECURSOS_PLATAFORMA_2026.length, 23);
  for (const r of RECURSOS_PLATAFORMA_2026) {
    for (const k of ['id', 'nome', 'permite', 'suporte', 'selo', 'url', 'reserva']) assert.ok(r[k], `${r.id}.${k}`);
    assert.ok(['widely', 'newly', 'limitado'].includes(r.selo));
    assert.ok(r.url.startsWith('https://'));
  }
  const imersivos = ['html-in-canvas', 'model-html', 'threejs-r186-splats', 'webgpu-linear'];
  for (const id of imersivos) assert.equal(platformFeature(id).dominio, 'imersivo');
});

test('platformFeature devolve o item e lança no id desconhecido', () => {
  assert.equal(platformFeature('text-fit').nome, 'CSS text-fit');
  assert.throws(() => platformFeature('nao-existe'), /desconhecido/);
});

test('progressiveCss põe a reserva antes do bloco @supports', () => {
  const css = progressiveCss('text-fit');
  assert.ok(css.indexOf('clamp(') < css.indexOf('@supports (text-fit: grow)'));
  assert.match(progressiveCss('html-in-canvas'), /sem bloco CSS/);
  assert.equal(platformAdoption('sibling-index').entra, true);
  assert.match(platformAdoption('random').modo, /melhoria progressiva/);
});

// Platform revision of 19/11/2026: detection in the served CSS and HTML, renamed syntax, opportunities.
import { DETECCAO_PLATAFORMA, PLATAFORMA_RENOMEADOS, REVISAO_PLATAFORMA, detectPlatform, platformOpportunities } from '../../src/algoritmos/fundamentos/plataforma.mjs';

test('detecção: todo padrão é expressão válida e aponta para um item do catálogo', () => {
  assert.equal(REVISAO_PLATAFORMA, '2026-11-19');
  for (const [id, d] of Object.entries(DETECCAO_PLATAFORMA)) {
    assert.ok(platformFeature(id), id);
    assert.ok(d.css || d.html, id);
    if (d.css) assert.doesNotThrow(() => new RegExp(d.css, 'i'), id);
  }
  for (const r of PLATAFORMA_RENOMEADOS) assert.ok(r.troca && r.fonte && new RegExp(r.css, 'i'), r.id);
});

test('detectPlatform reconhece recursos novos e sintaxe antiga sem confundir singular com plural', () => {
  const css = '.r { animation-timeline: view(); } .c { corner-shape: squircle; } .d { position-visibility: anchors-visible; } .g { display: masonry; }';
  const d = detectPlatform(css, { temSeletor: (s) => s === '[popover="hint"]' });
  assert.equal(d.recursos['scroll-driven'], true);
  assert.equal(d.recursos['corner-shape'], true);
  assert.equal(d.recursos['popover-hint'], true);
  assert.equal(d.recursos['anchor-visible'], false);
  assert.deepEqual(d.renomeados.sort(), ['anchors-plural', 'masonry-antigo']);
  // The recipe's own fallback (plural after singular) is not flagged.
  assert.deepEqual(detectPlatform(progressiveCss('anchor-visible')).renomeados, []);
  assert.equal(detectPlatform('.t { text-fit: grow; } .s { animation-delay: calc(sibling-index() * 60ms); }').recursos['sibling-index'], true);
});

test('platformOpportunities ordena pelo perfil, pula o que já está em uso e marca CSS parcial', () => {
  const pagina = detectPlatform('.r { animation-timeline: view(); }');
  const landing = platformOpportunities([pagina], { perfil: 'landing' });
  assert.ok(landing.usados.includes('scroll-driven'));
  assert.ok(!landing.oportunidades.some((o) => o.id === 'scroll-driven'));
  assert.equal(landing.oportunidades[0].id, 'text-fit');
  assert.equal(landing.oportunidades.length, 4);
  const painel = platformOpportunities([pagina], { perfil: 'painel', limite: 2 });
  assert.deepEqual(painel.oportunidades.map((o) => o.id), ['sibling-index', 'contrast-color']);
  const parcial = platformOpportunities([{ ...detectPlatform(''), cssParcial: true }], { perfil: 'aplicativo' });
  assert.ok(parcial.oportunidades.every((o) => o.confirmar === Boolean(DETECCAO_PLATAFORMA[o.id].css)));
  const renomeado = platformOpportunities([detectPlatform('.d { position-visibility: anchors-valid; }')]);
  assert.equal(renomeado.renomeados[0].id, 'anchors-plural');
  assert.ok(renomeado.linhas.some((l) => l.includes(renomeado.renomeados[0].troca)));
  assert.ok(platformOpportunities([], {}).oportunidades.every((o) => !['html-in-canvas', 'jpeg-xl', 'model-html'].includes(o.id)));
});

test('staggerCss, textFitHero e randomScatterCss trazem reserva determinística', () => {
  const s = staggerCss('.item', { passoMs: 80, max: 3 });
  assert.match(s, /\.item:nth-child\(3\) \{ animation-delay: 240ms/);
  assert.match(s, /calc\(sibling-index\(\) \* 80ms\)/);
  assert.match(textFitHero('h1'), /text-fit: grow/);
  const r = randomScatterCss('.c', { faixa: { rotacaoGraus: 6, deslocamentoPx: 10 } });
  assert.match(r, /random\(--r, -6deg, 6deg\)/);
  assert.match(r, /nth-child\(3n\)/);
});

import { fluidClamp, weightFor } from '../../src/algoritmos/fundamentos/tipografia.mjs';
import { linearGradient, mulberry32 } from '../../src/algoritmos/fundamentos/paleta.mjs';
import { oklchCss, relativeLuminance, rgbToHex } from '../../src/algoritmos/fundamentos/cor.mjs';
import { scrollProgressCss } from '../../src/algoritmos/fundamentos/rolagem.mjs';

test('fluidClamp e weightFor: a reta vai do mínimo ao máximo entre as duas larguras e o peso cresce até 900', () => {
  assert.equal(fluidClamp(16, 32, [400, 1200]), 'clamp(1rem, 0.5rem + 2vw, 2rem)');
  assert.deepEqual([8, 16, 32, 64, 4096].map(weightFor), [400, 400, 560, 720, 900]);
});

test('linearGradient: interpola em oklch no ângulo pedido e mantém a ordem das cores', () => {
  assert.equal(linearGradient(['red', 'blue']), 'linear-gradient(135deg in oklch, red, blue)');
  assert.equal(linearGradient(['red', 'lime', 'blue'], 90), 'linear-gradient(90deg in oklch, red, lime, blue)');
});

test('mulberry32: a mesma semente repete a sequência, outra semente muda, valores em [0, 1)', () => {
  const sequencia = (semente) => { const rnd = mulberry32(semente); return Array.from({ length: 50 }, rnd); };
  assert.deepEqual(sequencia(7), sequencia(7));
  assert.notDeepEqual(sequencia(7), sequencia(8));
  assert.equal(new Set(sequencia(7)).size, 50);
  assert.ok(sequencia(7).every((v) => v >= 0 && v < 1));
});

test('oklchCss, rgbToHex e relativeLuminance: notação, limites e pesos por canal', () => {
  assert.equal(oklchCss(0.12345, 0.25, -30), 'oklch(0.123 0.25 330)');
  assert.equal(oklchCss(0.7, 0.1, 300, 0.4), 'oklch(0.7 0.1 300 / 0.4)');
  assert.equal(rgbToHex([1, 0, 0.5]), '#ff0080');
  assert.equal(rgbToHex([-1, 2, 0]), '#00ff00');
  assert.ok(Math.abs(relativeLuminance('#ffffff') - 1) < 1e-9);
  assert.equal(relativeLuminance('#000000'), 0);
  assert.equal(relativeLuminance('#ff0000'), 0.2126);
  assert.equal(relativeLuminance([0, 1, 0]), 0.7152);
});

test('scrollProgressCss: barra no seletor pedido, presa à rolagem da raiz e crescendo de zero', () => {
  const css = scrollProgressCss('.barra');
  assert.match(css, /\.barra \{[^}]*animation-timeline: scroll\(root block\);/);
  assert.match(css, /from \{ transform: scaleX\(0\); \} to \{ transform: scaleX\(1\); \}/);
  assert.match(scrollProgressCss(), /\.progresso-leitura \{/);
});
