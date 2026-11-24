import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromaOf } from '../../src/algoritmos/qualidade/tela.mjs';
import { parseCssColor, oklchToHex, hexToOklab } from '../../src/algoritmos/fundamentos/cor.mjs';

// One color written in every notation the browser may report as computed.
const hex = oklchToHex(0.7, 0.15, 250);
const [L, a, b] = hexToOklab(hex);
const C = Math.hypot(a, b);
const H = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
// linear sRGB -> linear display-p3
const [lr, lg, lb] = [r, g, bl].map(lin);
const p3 = [
  0.8224621 * lr + 0.1775380 * lg,
  0.0331941 * lr + 0.9668058 * lg,
  0.0170827 * lr + 0.0723974 * lg + 0.9105199 * lb,
].map((v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));

test('a mesma cor em hex, rgb, oklch, oklab e color() dá a mesma croma', () => {
  const alvo = chromaOf(hex);
  assert.ok(alvo > 0.1);
  const formas = [
    `rgb(${r}, ${g}, ${bl})`,
    `rgb(${r} ${g} ${bl} / 0.9)`,
    `oklch(${L} ${C} ${H})`,
    `oklch(${(L * 100).toFixed(4)}% ${C} ${H}deg / 1)`,
    `oklab(${L} ${a} ${b})`,
    `color(srgb ${r / 255} ${g / 255} ${bl / 255})`,
    `color(display-p3 ${p3.map((v) => v.toFixed(5)).join(' ')})`,
  ];
  for (const f of formas) assert.ok(Math.abs(chromaOf(f) - alvo) < 0.01, `${f}: ${chromaOf(f)} vs ${alvo}`);
});

test('oklch fora do gamut sRGB não quebra e devolve croma finita dentro do gamut', () => {
  const c = chromaOf('oklch(0.7 0.4 150)');
  assert.ok(Number.isFinite(c) && c > 0.1 && c < 0.4);
  assert.ok(Number.isFinite(chromaOf('oklch(1.2 0.9 400)')));
  assert.ok(Number.isFinite(chromaOf('color(display-p3 0 1 0)')));
  assert.ok(chromaOf('color(srgb 1.5 -0.2 0.3)') > 0);
});

test('transparente e entrada inválida continuam nulos', () => {
  for (const x of ['rgba(0, 0, 0, 0)', 'oklch(0.7 0.2 250 / 0)', 'color(srgb 1 0 0 / 0)', 'transparent', '', 'banana', 'oklch(abc 0.1 20)', 'color(rec2020 1 0 0)', 'oklch(0.5 0.1)', null, undefined]) {
    assert.equal(chromaOf(x), null, String(x));
  }
  assert.equal(parseCssColor('oklch(0.5 0.1)'), null);
});

test('oklch com L em porcentagem e croma zero é cinza', () => {
  assert.ok(chromaOf('oklch(50% 0 0)') < 0.005);
});
