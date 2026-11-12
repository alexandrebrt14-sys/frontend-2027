import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  contrastRatio, passesContrast, hexToRgb, oklchToHex, inSrgbGamut,
  tonalScale, themePairs, categoricalSeries, paletteToCss,
  fluidScale, lineHeightFor, durationMs, transition, staggerDelays,
  auditSvg, auditCss, auditTokenPairs,
} from '../src/algoritmos/index.mjs';

test('contraste WCAG: preto sobre branco é 21:1', () => {
  assert.equal(Number(contrastRatio('#000', '#fff').toFixed(1)), 21);
  assert.equal(Number(contrastRatio('#777777', '#ffffff').toFixed(2)), 4.48);
  assert.equal(passesContrast('#767676', '#ffffff'), true);
  assert.throws(() => hexToRgb('#zzz'));
});

test('OKLCH: branco, preto e redução de croma fora do gamut', () => {
  assert.equal(oklchToHex(1, 0, 0), '#ffffff');
  assert.equal(oklchToHex(0, 0, 0), '#000000');
  assert.equal(inSrgbGamut(0.7, 0.4, 150), false);
  assert.match(oklchToHex(0.7, 0.4, 150), /^#[0-9a-f]{6}$/);
});

test('paleta tonal escurece do 50 ao 950 e tem pares AA nos dois temas', () => {
  const escala = tonalScale(250);
  const passos = Object.keys(escala);
  assert.equal(passos.length, 11);
  assert.ok(contrastRatio(escala[50], '#000') > contrastRatio(escala[950], '#000'));
  const pares = themePairs(escala);
  assert.ok(pares.claro.razao >= 4.5);
  assert.ok(pares.escuro.razao >= 4.5);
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
  assert.deepEqual(staggerDelays(3), [0, 40, 80]);
  assert.ok(staggerDelays(50).at(-1) <= 400);
});

test('auditoria de SVG aprova peça correta e reprova texto sem fill e letra pequena', () => {
  const bom = '<svg viewBox="0 0 390 200" role="img"><title>Fluxo</title><text x="0" y="20" fill="#111" font-size="14">Início</text></svg>';
  assert.equal(auditSvg(bom).aprovado, true);
  const ruim = '<svg viewBox="0 0 1200 600"><text font-size="16">A</text></svg>';
  const r = auditSvg(ruim);
  assert.equal(r.aprovado, false);
  assert.ok(r.problemas.some((p) => p.includes('sem fill')));
  assert.ok(r.problemas.some((p) => p.includes('letra efetiva')));
  assert.ok(r.problemas.some((p) => p.includes('<title>')));
  const viaCss = '<svg viewBox="0 0 390 100" role="img" aria-label="x"><style>text { fill: var(--t); }</style><text>B</text></svg>';
  assert.equal(auditSvg(viaCss).aprovado, true);
});

test('auditoria de CSS pega hex solto, falta de tema escuro e de reduced-motion', () => {
  const ruim = '.a { color: #333; transition: opacity 600ms; }';
  const r = auditCss(ruim);
  assert.equal(r.aprovado, false);
  assert.equal(r.problemas.length, 4);
  const bom = `:root { --t: #111; }
@media (prefers-color-scheme: dark) { :root { --t: #eee; } }
.a { color: var(--t); transition: opacity 200ms; }
@media (prefers-reduced-motion: reduce) { .a { transition: none; } }`;
  assert.deepEqual(auditCss(bom).problemas, []);
  assert.equal(auditCss('<p>Olá 🚀</p>').aprovado, false);
});

test('pares de tokens são medidos por tema', () => {
  const tokens = { claro: { '--texto': '#111827', '--fundo': '#ffffff' }, escuro: { '--texto': '#4b5563', '--fundo': '#111827' } };
  const r = auditTokenPairs(tokens, { claro: [['--texto', '--fundo']], escuro: [['--texto', '--fundo']] });
  assert.equal(r.aprovado, false);
  assert.equal(r.problemas.length, 1);
  assert.match(r.problemas[0], /^escuro/);
});
