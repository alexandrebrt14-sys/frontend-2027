// Which shell calls of the loop ask for the whole environment: the owner's preparation and publication
// do, the build of the target repository does not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEvolution } from '../src/execucao.mjs';
import { base, camera, tmp, runnerFalso, OK } from './apoio/laco.mjs';
import { projetoNext } from './apoio/projetos.mjs';

test('ambiente: --preparar, prévia e publicação pedem o ambiente inteiro; o build não', async () => {
  const runner = runnerFalso();
  const vistos = new Map();
  runner.shell = async (cmd, pasta, opcoes) => {
    vistos.set(cmd, (vistos.get(cmd) ?? new Set()).add(Boolean(opcoes?.completo)));
    return OK;
  };
  await runEvolution(base({ repo: projetoNext(), pasta: tmp(), preparar: 'preparar', publicar: 'publicar', runner, capturar: camera() }));
  const pedidos = Object.fromEntries([...vistos].map(([cmd, v]) => [cmd, [...v]]));
  assert.deepEqual(pedidos, { preparar: [true], build: [false], previa: [true], publicar: [true] });
});
