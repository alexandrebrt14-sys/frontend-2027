import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { agreement } from '../../src/algoritmos/qualidade/calibracao.mjs';

test('agreement: concordância, kappa e Wilson conferidos à mão; pares sem dado ficam fora', () => {
  // (dono, juiz) x quantidade: 3 antes/antes, 3 depois/depois, 1 empate/nao-mexer,
  // 1 antes/depois, 1 depois/empate, 1 empate/antes. n = 10, acertos = 7, po = 0.7.
  // Dono: antes 4, depois 4, empate 2. Juiz: antes 4, depois 4, empate 2.
  // pe = (4*4 + 4*4 + 2*2) / 100 = 0.36; kappa = (0.7 - 0.36) / (1 - 0.36) = 0.53125.
  // Wilson, z = 1.95996, z² = 3.84146: centro = (0.7 + 0.19207) / 1.38415 = 0.64449;
  // meia largura = 1.95996 * sqrt(0.021 + 0.0096036) / 1.38415 = 0.24771; limites 0.3968 e 0.8922.
  const par = (escolha, juiz) => ({ escolha, juiz });
  const pares = [
    ...Array(3).fill(par('antes', 'antes')), ...Array(3).fill(par('depois', 'depois')),
    par('empate', 'nao-mexer'), par('antes', 'depois'), par('depois', 'empate'), par('empate', 'antes'),
    par(null, 'antes'), par('antes', null),
  ];
  const r = agreement(pares, 'juiz');
  assert.equal(r.n, 10);
  assert.equal(r.semDado, 2);
  assert.equal(r.concordancia, 0.7);
  assert.equal(r.kappa, 0.53125);
  assert.deepEqual(r.intervalo.map((v) => v.toFixed(4)), ['0.3968', '0.8922']);
  assert.deepEqual(agreement(pares, 'nota'), { n: 0, concordancia: null, kappa: null, intervalo: null, semDado: 12 });
});

test('marcar.html: sem recurso externo, três botões de escolha e entrada do JSON', () => {
  const html = readFileSync(new URL('../../avaliacoes/preferencias/marcar.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /https?:\/\//);
  for (const id of ['preferir-esquerda', 'preferir-empate', 'preferir-direita']) assert.match(html, new RegExp(`<button[^>]*id="${id}"`));
  assert.match(html, /<input type="file"[^>]*accept="\.json/);
  assert.doesNotThrow(() => new Function(html.match(/<script>([\s\S]*)<\/script>/)[1]));
});
