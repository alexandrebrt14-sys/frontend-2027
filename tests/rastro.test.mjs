import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, appendFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { abrirRastro, lerRastro } from '../src/rastro.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'rastro-'));

test('rastro grava uma linha por evento, com hora, corrida e tentativa, só de acréscimo', () => {
  const pasta = join(tmp(), 'corrida');
  const rastro = abrirRastro(pasta, { corrida: 'c1', tentativa: 1, agora: () => new Date('2026-12-21T12:00:00Z') });
  const gravado = rastro.registrar({ wave: 1, etapa: 'agente', custoUsd: null });
  rastro.registrar({ wave: 1, etapa: 'build', ok: true });
  assert.deepEqual(gravado, { t: '2026-12-21T12:00:00.000Z', corrida: 'c1', tentativa: 1, wave: 1, etapa: 'agente', custoUsd: null });
  assert.equal(rastro.arquivo, join(pasta, 'eventos.jsonl'));
  assert.equal(readFileSync(rastro.arquivo, 'utf8').split('\n').length, 3);
  assert.deepEqual(lerRastro(rastro.arquivo)[0], gravado);
});

test('linha final cortada é ignorada e não engole o primeiro evento da retomada', () => {
  const pasta = tmp();
  const primeiro = abrirRastro(pasta, { corrida: 'c1', tentativa: 1 });
  primeiro.registrar({ etapa: 'mapa' });
  appendFileSync(primeiro.arquivo, 'null\n{"etapa":"agen');
  assert.deepEqual(lerRastro(primeiro.arquivo).map((e) => e.etapa), ['mapa']);
  abrirRastro(pasta, { corrida: 'c1', tentativa: 2 }).registrar({ etapa: 'retomada' });
  assert.deepEqual(lerRastro(primeiro.arquivo).map((e) => [e.etapa, e.tentativa]), [['mapa', 1], ['retomada', 2]]);
});

test('arquivo ausente devolve lista vazia', () => {
  assert.deepEqual(lerRastro(join(tmp(), 'nao-existe.jsonl')), []);
});
