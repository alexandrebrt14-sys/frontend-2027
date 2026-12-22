import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { buildPairs } from '../src/pares.mjs';

test('pares: corrida vira pares com nomes únicos, no formato de calibrar, sem repetir', () => {
  const corrida = mkdtempSync(join(tmpdir(), 'pares-'));
  const gravar = (nome, v) => writeFileSync(join(corrida, nome), JSON.stringify(v));
  // Same file names in both folders, as in a real run.
  const diagnostico = (rotulo, origem, bytes) => {
    mkdirSync(join(corrida, rotulo), { recursive: true });
    const provasCaptura = [1440, 390].map((largura, i) => {
      const arquivo = join(corrida, rotulo, `inicio-${largura}.png`);
      writeFileSync(arquivo, bytes[i]);
      return { pagina: `${origem}/`, largura, arquivo };
    });
    gravar(`diagnostico-${rotulo}.json`, { provasCaptura });
  };
  diagnostico('inicial', 'https://exemplo.invalid', ['a', 'b']);
  diagnostico('wave-1', 'http://127.0.0.1:4000', ['c', 'd']);
  gravar('historico.json', [{ wave: 1, revisao: { veredito: 'inconclusiva', antes: 37, depois: 57, ruido: { geral: 2 } }, juiz: { estado: 'ok', preferida: 'antes' } }, { wave: 2, revisao: { veredito: 'sem medida' } }]);
  const saida = join(corrida, 'saida');
  assert.equal(buildPairs({ corrida, saida }).novos, 2);
  assert.equal(buildPairs({ corrida, saida }).novos, 0);
  const pares = JSON.parse(readFileSync(join(saida, 'pares.json'), 'utf8'));
  assert.equal(pares.length, 2);
  assert.equal(new Set(pares.flatMap((p) => [basename(p.antes), basename(p.depois)])).size, 4);
  assert.ok(pares.every((p) => existsSync(join(saida, p.antes)) && existsSync(join(saida, p.depois))));
  assert.deepEqual(pares.map((p) => [p.largura, p.escolha, p.nota, p.juiz]), [[1440, null, 'depois', 'antes'], [390, null, 'depois', null]]);
  assert.deepEqual([pares[0].notaAntes, pares[0].notaDepois], [37, 57]);
  assert.match(pares[0].hash.antes, /^sha256:[0-9a-f]{64}$/);

  // Another image already holds the name: it stays as it is.
  const outra = join(corrida, 'saida-2');
  mkdirSync(join(outra, 'imagens'), { recursive: true });
  writeFileSync(join(outra, pares[0].antes), 'de outro par');
  buildPairs({ corrida, saida: outra });
  assert.equal(readFileSync(join(outra, pares[0].antes), 'utf8'), 'de outro par');

  // A diagnosis pointing outside the run exports nothing.
  const fora = join(mkdtempSync(join(tmpdir(), 'fora-')), 'alheia.png');
  writeFileSync(fora, 'x');
  gravar('diagnostico-wave-1.json', { provasCaptura: [{ pagina: 'https://exemplo.invalid/', largura: 1440, arquivo: fora }] });
  const r = buildPairs({ corrida, saida: join(corrida, 'saida-3') });
  assert.deepEqual([r.novos, r.foraDaCorrida], [0, 1]);
});
