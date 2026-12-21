import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarizeTrace } from '../../src/algoritmos/qualidade/rastro.mjs';

const NADA = { entrada: null, cacheLido: null, cacheGravado: null, saida: null };

test('rastro vazio: zero chamadas e todo o resto null', () => {
  for (const eventos of [[], undefined, [null]]) {
    assert.deepEqual(summarizeTrace(eventos), { porWave: [], total: { chamadas: 0, ms: null, custoUsd: null, tokens: NADA }, custoPorWaveQueAvancou: null, semCusto: 0 });
  }
});

test('tudo null continua null, nunca zero', () => {
  const r = summarizeTrace([
    { wave: 1, etapa: 'agente', ms: null, custoUsd: null, tokens: NADA },
    { wave: 1, etapa: 'reparo' },
    { wave: 1, etapa: 'veredito', veredito: 'pronta' },
  ]);
  assert.deepEqual(r.total, { chamadas: 2, ms: null, custoUsd: null, tokens: NADA });
  assert.equal(r.porWave[0].custoUsd, null);
  assert.equal(r.custoPorWaveQueAvancou, null);
  assert.equal(r.semCusto, 2);
});

test('mistura de chamadas com e sem custo: soma só o informado, por wave e no total', () => {
  const r = summarizeTrace([
    { wave: 1, etapa: 'agente', ms: 100, custoUsd: 1.5, tokens: { entrada: 10, cacheLido: 0, cacheGravado: null, saida: 5 } },
    { wave: 1, etapa: 'build', ms: 9000, custoUsd: 99 },
    { wave: 1, etapa: 'reparo', ms: 50, custoUsd: null, tokens: { entrada: 1, saida: 2 } },
    { wave: 1, etapa: 'revisor', ms: 25, custoUsd: 0.5 },
    { wave: 1, etapa: 'veredito', veredito: 'parada' },
    { wave: 1, etapa: 'veredito', veredito: 'avancou' },
    { wave: 2, etapa: 'agente', ms: 10, custoUsd: 2 },
    { wave: 2, etapa: 'veredito', veredito: 'regrediu' },
    { wave: 3, etapa: 'veredito', veredito: 'pronta' },
    { wave: null, etapa: 'mapa', ms: 3 },
  ]);
  assert.deepEqual(r.porWave[0], { wave: 1, chamadas: 3, ms: 175, custoUsd: 2, tokens: { entrada: 11, cacheLido: 0, cacheGravado: null, saida: 7 }, veredito: 'avancou' });
  assert.deepEqual(r.porWave.map((w) => [w.wave, w.chamadas, w.custoUsd, w.veredito]), [[1, 3, 2, 'avancou'], [2, 1, 2, 'regrediu'], [3, 0, null, 'pronta']]);
  assert.deepEqual({ chamadas: r.total.chamadas, ms: r.total.ms, custoUsd: r.total.custoUsd }, { chamadas: 4, ms: 185, custoUsd: 4 });
  assert.equal(r.custoPorWaveQueAvancou, 2);
  assert.equal(r.semCusto, 1);
});

test('custo zero informado é zero, e sem wave que avançou não há custo por wave', () => {
  const r = summarizeTrace([{ wave: 1, etapa: 'agente', custoUsd: 0 }, { wave: 1, etapa: 'veredito', veredito: 'parada' }]);
  assert.equal(r.total.custoUsd, 0);
  assert.equal(r.semCusto, 0);
  assert.equal(r.custoPorWaveQueAvancou, null);
});
