import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSkills } from '../src/avaliacao-skills.mjs';

test('mediana, dispersão, custo desconhecido fora da soma e parada pelo teto', async () => {
  const custos = [1, 2, null, 4, 3, 6, 9, 9];
  let i = 0;
  const rodar = async ({ semLeitura }) => {
    const custoUsd = custos[i++];
    return { veredito: 'avancou', custoUsd, tokens: semLeitura.length ? 200 : 100, ms: 10 };
  };
  const r = await evaluateSkills({ arquivos: ['a.md'], repeticoes: 3, rodar });
  // com: 1, desconhecido, 3 ; sem: 2, 4, 6
  assert.equal(r.custoConhecidoUsd, 16);
  assert.equal(r.semCusto, 1);
  assert.deepEqual(r.bracos.com.custoUsd, { mediana: 2, min: 1, max: 3, n: 2 });
  assert.deepEqual(r.bracos.sem.custoUsd, { mediana: 4, min: 2, max: 6, n: 3 });
  assert.equal(r.diferenca.custoUsd, 2);
  assert.equal(r.diferenca.tokens, 100);

  const comTeto = (lista, tetoUsd) => { let n = 0; return evaluateSkills({ arquivos: ['a.md'], tetoUsd, rodar: async () => ({ custoUsd: lista[n++] }) }); };
  const exato = await comTeto([1, 1], 1);
  assert.deepEqual([exato.corridas.length, exato.semRodar], [1, 5]);
  const desconhecido = await comTeto([1, null, 1], 15);
  assert.deepEqual([desconhecido.corridas.length, desconhecido.semRodar], [2, 4]);
  assert.match(desconhecido.motivoParada, /desconhecido/);
});
