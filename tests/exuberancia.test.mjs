import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  maxChroma, vividColor, vividScale, harmony, vividPalette, meshGradient, glow, vividPaletteToCss, inSrgbGamut,
  displayScale, sizeContrast, displayScaleToCss, trackingFor,
  springSamples, springEasing, MOLAS, durationFor, choreograph, scrollRevealCss,
  bentoLayout, bentoCss, densityScore,
  chartForQuestion, renderTechnique, lttb, tableStrategy, graphEngine, sigmaSettings, nodeSize, echartsTheme,
  auditExuberance, validateBriefing, buildBriefingPrompt, PARTES_BRIEFING,
  CAMPOS_FICHA, validateSceneSpec, frameBudget, stageLayout, parallelTiming, workerPool, laneLayout, immersionRoute,
} from '../src/algoritmos/index.mjs';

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

test('bento denso coloca a prioridade no topo esquerdo e mede densidade', () => {
  const itens = [
    { id: 'receita', tipo: 'kpi-hero', prioridade: 10 },
    ...Array.from({ length: 8 }, (_, i) => ({ id: `k${i}`, tipo: 'kpi-sparkline', prioridade: 5 })),
    { id: 'serie', tipo: 'grafico-largo', prioridade: 8 },
    { id: 'mapa', tipo: 'mapa', prioridade: 3 },
  ];
  const layout = bentoLayout(itens);
  assert.deepEqual([layout.posicoes[0].coluna, layout.posicoes[0].linha], [1, 1]);
  assert.ok(layout.preenchimento > 0.7, `preenchimento ${layout.preenchimento}`);
  assert.match(bentoCss(layout), /grid-template-columns: repeat\(12/);
  assert.ok(['denso', 'denso-maximo'].includes(densityScore(layout).nivel), densityScore(layout).nivel);
  assert.equal(bentoLayout(itens, { larguraTela: 390 }).colunas, 4);
});

test('gráfico pela pergunta e técnica pelo volume', () => {
  assert.equal(chartForQuestion('Como a receita evoluiu mês a mês?').forma, 'linha');
  assert.equal(chartForQuestion('Qual canal tem o maior ranking?').forma, 'barra-horizontal-ordenada');
  assert.equal(chartForQuestion('Estamos perto da meta?').forma, 'bullet');
  assert.equal(renderTechnique(2000).tecnica, 'svg');
  assert.equal(renderTechnique(50000).tecnica, 'canvas');
  assert.equal(renderTechnique(500000).tecnica, 'webgl-ou-progressivo');
  const serie = Array.from({ length: 1000 }, (_, i) => [i, Math.sin(i / 20)]);
  const reduzida = lttb(serie, 100);
  assert.equal(reduzida.length, 100);
  assert.deepEqual(reduzida[0], serie[0]);
  assert.deepEqual(reduzida.at(-1), serie.at(-1));
});

test('tabela, grafo e tema do ECharts', () => {
  assert.equal(tableStrategy({ linhas: 500 }).estrategia, 'tabela-nativa');
  assert.equal(tableStrategy({ linhas: 50000 }).estrategia, 'virtualizar');
  assert.equal(tableStrategy({ linhas: 2e6 }).estrategia, 'canvas');
  assert.equal(graphEngine(200).motor, 'svg-react');
  assert.equal(graphEngine(20000).motor, 'webgl');
  assert.equal(graphEngine(300000).motor, 'gpu');
  assert.equal(sigmaSettings(6000).renderer.labelRenderedSizeThreshold, 9);
  assert.equal(sigmaSettings(3000).forceAtlas2.barnesHutOptimize, true);
  assert.equal(nodeSize(100, 100), 14);
  const tema = echartsTheme(vividPalette());
  assert.ok(tema.color.length >= 5);
});

test('auditoria de exuberância separa peça potente de peça morna e aponta cara de IA', () => {
  const morna = '<div class="text-center"><h1 class="text-3xl">Eleve seu negócio</h1><p style="font-family: Inter, sans-serif;">Texto</p></div>';
  const r1 = auditExuberance(morna);
  assert.equal(r1.abaixoDoAlvo, true);
  assert.ok(r1.caraDeIa.conteudo);
  assert.ok(r1.sugestoes.length >= 4);
  const potente = `<style>
  @property --giro { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
  :root { --a: oklch(0.72 0.27 330); --b: oklch(0.8 0.22 150); --c: oklch(0.7 0.25 260); --d: oklch(0.75 0.2 60); --e: oklch(0.6 0.3 20); --f: oklch(0.7 0.2 200); }
  .heroi { font-size: 10rem; background: conic-gradient(var(--a), var(--b)), radial-gradient(var(--c), transparent), linear-gradient(var(--d), var(--e)); container-type: inline-size; }
  .vidro { backdrop-filter: blur(20px); box-shadow: 0 0 40px var(--a), 0 0 80px var(--b); transform: perspective(800px) rotateX(8deg); mix-blend-mode: screen; }
  @keyframes pulso { to { opacity: .6 } } .bloco { animation: pulso 2s; animation-timeline: view(); }
  .x { color: color-mix(in oklch, var(--a), white); } @layer base {} .y:has(.z) {} @supports (anchor-name: --a) {}
  </style><canvas id="webgl"></canvas><div class="echarts"></div><svg></svg>
  <p>R$ 1,2 mi 38% 412 9,8k 71% 12 ms 3,4 s 88% 1.204 77 54% 19 22 31 40 52 63 74 85 96 107 118 129 140 151 162 173 184 195 206 217 228 239 250 261 272</p>`;
  const r2 = auditExuberance(potente);
  assert.ok(r2.pontuacao >= 80, `pontuação ${r2.pontuacao} ${JSON.stringify(r2.dimensoes)}`);
  assert.equal(r2.nivel, 'exuberante');
});

test('briefing em sete partes troca acessibilidade por ousadia e monta o contêiner', () => {
  assert.ok(PARTES_BRIEFING.includes('ousadia'));
  assert.ok(!PARTES_BRIEFING.includes('acessibilidade'));
  const v = validateBriefing({ objetivo: 'Comparar planos', estados: ['vazio'], referencias: ['revista'] });
  assert.equal(v.completo, false);
  assert.ok(v.sugestoes.some((s) => s.includes('carregando')));
  assert.ok(v.sugestoes.some((s) => s.includes('3 a 5')));
  const prompt = buildBriefingPrompt({ objetivo: 'Comparar planos', publico: 'diretoria' });
  assert.match(prompt, /^## Assunto e tarefa/);
  assert.match(prompt, /## Crítica antes de devolver/);
});

test('cena da máquina: ficha de dez campos, orçamento de quadro e roteamento', () => {
  assert.equal(CAMPOS_FICHA.length, 10);
  assert.equal(validateSceneSpec({}).faltas.length, 10);
  assert.equal(frameBudget(120).quadroMs, 8.3);
  assert.equal(stageLayout(1200).arranjo, 'horizontal');
  assert.equal(stageLayout(800).arranjo, 'grade-3-2');
  assert.deepEqual(parallelTiming([100, 221, 39]), { paredeParalela: 221, somaSequencial: 360, ganho: 1.63 });
  assert.equal(workerPool(4).teto, 8);
  assert.equal(laneLayout(9).forma, 'gantt-agregado');
  assert.equal(immersionRoute('braço com física e VR').caminho, 'webxr-r3f');
});
