import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  auditCss,
  auditExuberance,
  auditSvg,
  transition,
} from '../../src/algoritmos/index.mjs';
import { auditButtonCss, auditRenderedExuberance, mergeStatesIntoMetrics, scoreStates } from '../../src/algoritmos/index.mjs';
test('auditoria de SVG aponta texto sem fill e letra pequena, sem cobrar title ou role', () => {
  const bom = '<svg viewBox="0 0 390 200"><text x="0" y="20" fill="#111" font-size="14">Início</text></svg>';
  assert.equal(auditSvg(bom).aprovado, true);
  const ruim = '<svg viewBox="0 0 1200 600"><text font-size="16">A</text></svg>';
  const r = auditSvg(ruim);
  assert.equal(r.aprovado, false);
  assert.ok(r.problemas.some((p) => p.includes('sem fill')));
  assert.ok(r.problemas.some((p) => p.includes('letra efetiva')));
  assert.ok(!r.problemas.some((p) => p.includes('<title>') || p.includes('role')));
  const viaCss = '<svg viewBox="0 0 390 100"><style>text { fill: var(--t); }</style><text>B</text></svg>';
  assert.equal(auditSvg(viaCss).aprovado, true);
});

test('auditoria de CSS só aponta hex solto e emoji; tema, duração e movimento reduzido ficam livres', () => {
  const r = auditCss('.a { color: #333; transition: opacity 1600ms; }');
  assert.equal(r.problemas.length, 1);
  assert.match(r.problemas[0], /hexadecimal fora de token/);
  assert.deepEqual(auditCss(':root { --t: oklch(0.7 0.25 330); } .a { color: var(--t); animation: girar 2400ms; }').problemas, []);
  assert.equal(auditCss('<p>Olá 🚀</p>').aprovado, false);
});

test('o eixo de movimento reconhece desenho nativo por quadro e ignora relógio, texto e JSON', () => {
  const eixo = (codigo) => auditExuberance(codigo).dimensoes.movimento;
  const desenho = 'function mover() { cursor.style.transform = posicao; requestAnimationFrame(mover); }';
  assert.ok(eixo(`<script type="module">${desenho}</script>`) > 0);
  assert.ok(eixo('requestAnimationFrame(() => ctx.drawImage(sprite, x, y))') > 0);
  assert.equal(eixo('<script>requestAnimationFrame(() => medir())</script>'), 0);
  assert.equal(eixo(`<article><code>${desenho}</code></article>`), 0);
  assert.equal(eixo(`<script type="application/json">${JSON.stringify(desenho)}</script>`), 0);
});

test('quadro animado só conta quando a função chamada por ele desenha', () => {
  const eixo = (codigo) => auditExuberance(codigo).dimensoes.movimento;
  assert.ok(eixo("const pintar = () => { el.setAttribute('cx', x) }; function passo() { pintar(); requestAnimationFrame(passo) }") > 0);
  assert.equal(eixo("function passo() { medir(); /* ctx.fillRect(0,0,1,1) */ log('ctx.fillText(a)'); requestAnimationFrame(passo) } function solta() { ctx.fillRect(0, 0, 1, 1) }"), 0);
});

test('quadro animado: comparação não é desenho, e milhares de chamadas repetidas seguem lidas', () => {
  const eixo = (codigo) => auditExuberance(codigo).dimensoes.movimento;
  assert.equal(eixo("requestAnimationFrame(() => el.style.opacity === '0')"), 0);
  assert.ok(eixo(`function tick() { el.style.opacity = '0' } ${'requestAnimationFrame(tick);'.repeat(5000)}`) > 0);
});

test('animação só de hover ou foco soma no movimento, e o campo ausente não derruba', () => {
  const eixo = (extra) => auditRenderedExuberance({ animacoes: 1, ...extra }).eixos.movimento;
  assert.ok(eixo({ animacoesEmEstado: 1.5 }) > eixo({}));
  assert.equal(eixo({ animacoesEmEstado: undefined }), eixo({}));
  const semEstado = auditRenderedExuberance({ animacoes: 1 });
  const ignorado = auditRenderedExuberance({ animacoes: 1, animacoesEmEstado: 1.5 }, { ignorar: semEstado.naoMedidas });
  assert.equal(ignorado.eixos.movimento, semEstado.eixos.movimento);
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

test('botão: varredura de CSS só sugere', () => {
  const r = auditButtonCss('.b:hover{background:#333}.b{transition:height .2s}.b:disabled{opacity:.5}.g{backdrop-filter:blur(8px)}.c{color:contrast-color(var(--x))}.i{animation:brilho 1.6s infinite}');
  assert.equal(r.ok, false);
  assert.equal(r.sugestoes.length, 6);
  assert.equal(auditButtonCss('.s{animation:girar .8s linear infinite}').ok, true);
});

// Interactive states: simulated MEDIR output in rest and after each action.
const REPOUSO = {
  largura: 1440,
  cores: [{ cor: 'rgb(255, 255, 255)', area: 1000000 }, { cor: 'rgb(37, 99, 235)', area: 6000 }, { cor: 'rgb(17, 24, 39)', area: 90000 }],
  fontesPx: [16, 48],
  sombras: 1, vidros: 0, transform3d: 0, transformados: 0,
  animacoes: 0, scrollTimeline: false, viewTransition: false, canvas: 0, webgl: 0, numerosVisiveis: 4,
};
const estado = (nome, extra, detalhes = {}) => ({ estado: nome, alvo: `alvo-${nome}`, metricas: { ...REPOUSO, ...extra }, capturaPath: `${nome}.png`, detalhes });

test('scoreStates separa estado que reage do que fica parado e resume menu, tema e sugestões', () => {
  const estados = [
    estado('hover-botao', { cores: [...REPOUSO.cores, { cor: 'rgb(217, 70, 239)', area: 6000 }], sombras: 2, transformados: 1, animacoesEmCurso: 1 }),
    estado('hover-cartao', { animacoesEmCurso: 0 }),
    estado('menu', { cores: [...REPOUSO.cores, { cor: 'rgb(250, 250, 250)', area: 300000 }], fontesPx: [16, 48, 56], animacoesEmCurso: 2 }, { aberto: true }),
    estado('foco', { animacoesEmCurso: 0 }),
    estado('tema-escuro', { cores: [{ cor: 'rgb(10, 10, 20)', area: 1000000 }, { cor: 'rgb(240, 240, 255)', area: 90000 }], animacoesEmCurso: 0 }, { mudou: true }),
    { estado: 'modal', alvo: null, metricas: null, capturaPath: null, detalhes: {} },
  ];
  const r = scoreStates(estados, REPOUSO);
  assert.deepEqual(r.resumo.medidos, ['hover-botao', 'hover-cartao', 'menu', 'foco', 'tema-escuro']);
  const botao = r.estados.find((e) => e.estado === 'hover-botao');
  assert.equal(botao.reage, true);
  assert.equal(botao.animou, true);
  assert.ok(botao.deltaCor > 0.2, `croma novo ${botao.deltaCor}`);
  assert.equal(botao.deltaProfundidade, 1);
  assert.equal(botao.deltaEscala, 0);
  const cartao = r.estados.find((e) => e.estado === 'hover-cartao');
  assert.deepEqual([cartao.reage, cartao.animou, cartao.deltaCor, cartao.deltaProfundidade], [false, false, 0, 0]);
  const menu = r.estados.find((e) => e.estado === 'menu');
  assert.equal(menu.deltaEscala, 8);
  assert.equal(menu.reage, true);
  assert.equal(r.resumo.reagemAoPonteiro, 1);
  assert.equal(r.resumo.menuAbre, true);
  assert.equal(r.resumo.temaEscuro, true);
  assert.equal(r.resumo.modalAbre, false);
  assert.equal(r.resumo.focoVisivel, false);
  assert.ok(r.resumo.sugestoes.some((s) => s.startsWith('o cartão não reage ao ponteiro')));
  assert.ok(r.resumo.sugestoes.some((s) => s.startsWith('o foco não muda nada')));
  assert.ok(!r.resumo.sugestoes.some((s) => s.includes('tema escuro') || s.includes('modal') || s.includes('menu não abre')));
  // The resting metrics can also travel inside the captureStates result.
  assert.deepEqual(scoreStates({ repouso: REPOUSO, estados }).resumo, r.resumo);
  assert.deepEqual(scoreStates([], REPOUSO), { estados: [], resumo: { medidos: [], reagemAoPonteiro: 0, menuAbre: false, temaEscuro: false, modalAbre: false, focoVisivel: false, sugestoes: [] } });
});

test('scoreStates sugere cor viva e transição quando o hover só muda cinza ou muda sem animar', () => {
  const cinza = scoreStates([estado('hover-botao', { cores: [...REPOUSO.cores, { cor: 'rgb(243, 244, 246)', area: 6000 }], animacoesEmCurso: 1 })], REPOUSO);
  assert.equal(cinza.estados[0].reage, true);
  assert.ok(cinza.resumo.sugestoes.some((s) => s.includes('só em cinza')));
  const seco = scoreStates([estado('hover-cartao', { sombras: 3, animacoesEmCurso: 0 })], REPOUSO);
  assert.equal(seco.estados[0].deltaProfundidade, 2);
  assert.ok(seco.resumo.sugestoes.some((s) => s.includes('sem transição')));
  const semTema = scoreStates([estado('tema-escuro', {}, { mudou: false })], REPOUSO);
  assert.equal(semTema.resumo.temaEscuro, false);
  assert.ok(semTema.resumo.sugestoes.some((s) => s.includes('ignora o tema escuro')));
});

test('mergeStatesIntoMetrics soma hover que reage ao movimento e sombra nova à profundidade, sem mutar a entrada', () => {
  const pontuados = scoreStates([
    estado('hover-botao', { cores: [...REPOUSO.cores, { cor: 'rgb(217, 70, 239)', area: 6000 }], sombras: 2, animacoesEmCurso: 1 }),
    estado('hover-cartao', { sombras: 2, vidros: 1, animacoesEmCurso: 0 }),
    estado('menu', { animacoesEmCurso: 1 }, { aberto: true }),
  ], REPOUSO);
  const antes = JSON.stringify(REPOUSO);
  const m = mergeStatesIntoMetrics(REPOUSO, pontuados);
  assert.equal(JSON.stringify(REPOUSO), antes);
  assert.equal(m.animacoes, 2 + 2);
  assert.equal(m.sombras, 1 + 1 + 3);
  assert.deepEqual(m.estados, { medidos: 3, reagemAoPonteiro: 2, animados: 2, profundidadeExtra: 4 });
  const a0 = auditRenderedExuberance(REPOUSO);
  const a1 = auditRenderedExuberance(m);
  assert.ok(a1.eixos.movimento > a0.eixos.movimento, `${a1.eixos.movimento} > ${a0.eixos.movimento}`);
  assert.ok(a1.eixos.profundidade > a0.eixos.profundidade);
  assert.ok(a1.pontuacao > a0.pontuacao);
  assert.deepEqual(mergeStatesIntoMetrics(REPOUSO, []).estados, { medidos: 0, reagemAoPonteiro: 0, animados: 0, profundidadeExtra: 0 });
  assert.equal(mergeStatesIntoMetrics(REPOUSO, pontuados.estados).animacoes, 4);
});

// The AI look measured on the rendered page (19/11/2026).
import { aiLookFromRender, SINAIS_CARA_DE_IA, FAIXAS_CARA_DE_IA } from '../../src/algoritmos/qualidade/cara-de-ia.mjs';

const LIMPO = { heroiCentralizado: false, seloAcimaDoTitulo: false, textoEmGradiente: 0, gradienteAzulVioleta: 0, trioDeCartoes: 0, emojis: 0, eyebrows: 0, copyGenerica: [] };

test('cara de IA na tela: sem sinais coletados não vira zero', () => {
  const r = aiLookFromRender([{ tipografia: { familias: ['Inter'] } }]);
  assert.equal(r.medido, false);
  assert.equal(r.contagem, null);
  assert.equal(r.sinais.length, 0);
});

test('cara de IA na tela: conta os sinais por página, pega a pior e situa nas faixas de Krebs', () => {
  const generica = { url: '/a', tipografia: { familias: ['Inter', 'ui-monospace', 'Material Symbols'] }, sinaisIa: { ...LIMPO, heroiCentralizado: true, seloAcimaDoTitulo: true, textoEmGradiente: 1, gradienteAzulVioleta: 2, trioDeCartoes: 1, copyGenerica: ['desbloqueie'] } };
  const propria = { url: '/b', tipografia: { familias: ['Fraunces', 'Inter'] }, sinaisIa: { ...LIMPO, heroiCentralizado: true } };
  const r = aiLookFromRender([generica, propria]);
  assert.equal(r.medido, true);
  assert.deepEqual(r.porPagina.map((p) => p.contagem), [6, 0]);
  assert.equal(r.contagem, 6);
  assert.equal(r.faixa, 'alta');
  assert.ok(r.sinais.every((s) => s.paginas === 1 && s.troca && s.fonte));
  assert.ok(r.sinais.some((s) => s.id === 'inter-sozinha'));
  assert.ok(!aiLookFromRender([propria]).sinais.length);
  assert.equal(aiLookFromRender([{ ...propria, sinaisIa: { ...LIMPO, emojis: 3, eyebrows: 3 } }]).faixa, 'media');
  assert.equal(new Set(SINAIS_CARA_DE_IA.map((s) => s.id)).size, SINAIS_CARA_DE_IA.length);
  assert.equal(FAIXAS_CARA_DE_IA.reduce((t, f) => t + f.paginas, 0), 1);
});
