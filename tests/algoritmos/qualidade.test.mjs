import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  auditCss,
  auditExuberance,
  auditSvg,
  transition,
} from '../../src/algoritmos/index.mjs';
import { auditButtonCss } from '../../src/algoritmos/index.mjs';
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
