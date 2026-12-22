import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appendFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { abrirBase, pastaDaBase } from '../src/base.mjs';
import { runEvolution } from '../src/execucao.mjs';
import { lessonPrint } from '../src/algoritmos/qualidade/licoes.mjs';
import { base, camera, runnerFalso, tmp } from './apoio/laco.mjs';
import { projeto } from './apoio/projetos.mjs';
import { lento } from './apoio/lento.mjs';

test('base: só acréscimo, linha quebrada vira aviso e acima do teto as mais antigas saem', () => {
  const avisos = [];
  const b = abrirBase(tmp(), { teto: 200, aviso: (m) => avisos.push(m) });
  b.registrarCorrida({ wave: 1 });
  appendFileSync(join(b.pasta, 'corridas.jsonl'), '{quebrada');
  b.registrarCorrida({ wave: 2 });
  assert.deepEqual(b.lerCorridas().map((l) => l.wave), [1, 2]);
  assert.equal(avisos.length, 1);
  for (let wave = 3; wave <= 40; wave++) b.registrarCorrida({ wave });
  const ondas = b.lerCorridas().map((l) => l.wave);
  assert.ok(statSync(join(b.pasta, 'corridas.jsonl')).size <= 200);
  assert.ok(ondas.at(-1) === 40 && !ondas.includes(1));
});

test('trava presa por outra corrida: a linha entra mesmo assim, com aviso', lento, () => {
  const avisos = [];
  const b = abrirBase(tmp(), { aviso: (m) => avisos.push(m) });
  mkdirSync(join(b.pasta, 'corridas.jsonl.trava'));
  b.registrarCorrida({ wave: 1 });
  assert.deepEqual([b.lerCorridas().length, avisos.length], [1, 1]);
});

test('corrida pausada e retomada registra cada wave uma vez, na base ao lado da pasta de saída', async () => {
  const pasta = tmp();
  const repo = projeto({ 'package.json': { name: 'site', dependencies: { next: '16.0.0' } }, 'app/page.tsx': 'export default () => null;\n' });
  const primeiro = runnerFalso();
  const r = await runEvolution(base({ repo, pasta, ateWave: 2, isolar: false, runner: primeiro, capturar: camera() }));
  const b = abrirBase(pastaDaBase(pasta));
  assert.deepEqual(b.lerCorridas().map((l) => l.wave), [1, 2]);
  assert.deepEqual(b.lerCorridas()[0].stack, ['next@16']);
  await runEvolution({ retomar: r.pasta, executar: true, ateWave: 3, runner: runnerFalso({ marcas: primeiro.marcas }), capturar: camera() });
  assert.deepEqual(b.lerCorridas().map((l) => l.wave), [1, 2, 3]);
  const licoes = b.lerLicoes();
  assert.equal(licoes.length, new Set(licoes.map((l) => l.chave + lessonPrint(l))).size);
  // A lesson that changed without changing state gets a new line.
  const arquivo = join(pasta, 'licoes.json');
  const antiga = { chave: 'manual', tipo: 'build', estado: 'hipotese', texto: 't' };
  b.registrarLicao({ ...antiga, host: 'exemplo.com' });
  writeFileSync(arquivo, JSON.stringify([...JSON.parse(readFileSync(arquivo, 'utf8')), { ...antiga, vigente: false }]));
  await runEvolution({ retomar: r.pasta, executar: true, ateWave: 4, runner: runnerFalso({ marcas: primeiro.marcas }), capturar: camera() });
  assert.equal(b.lerLicoes().filter((l) => l.chave === 'manual').at(-1).vigente, false);
});
