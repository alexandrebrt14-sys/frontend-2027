import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { exploratoryCalibration } from '../src/calibracao-exploratoria.mjs';

test('calibrar exploratório: a ordem é sorteada e desfeita, e o teto para as chamadas', async () => {
  const pasta = mkdtempSync(join(tmpdir(), 'explora-'));
  const itens = ['aprovado', 'recusado'].flatMap((rotulo) => Array.from({ length: 6 }, (_, i) => {
    writeFileSync(join(pasta, `${rotulo}-${i}.webp`), rotulo);
    return { arquivo: `${rotulo}-${i}.webp`, rotulo };
  }));
  const arquivo = join(pasta, 'exploratorio.json');
  writeFileSync(arquivo, JSON.stringify(itens));
  const juizFalso = (escolher) => async (_, prompt, cwd) => ({
    ok: true, custoUsd: 0.1,
    saida: JSON.stringify({ preferida: escolher(cwd), criterios: [], motivo: 'teste' }),
  });
  const rodar = (escolher, extra) => exploratoryCalibration({ arquivo, juiz: 'claude', raiz: pasta, saida: join(pasta, 'saida'), leitor: juizFalso(escolher), ...extra });
  const certo = await rodar((cwd) => (readFileSync(join(cwd, 'A.webp'), 'utf8') === 'aprovado' ? 'A' : 'B'));
  assert.deepEqual([certo.acertos, certo.total, certo.proporcao, certo.acimaDoAcaso], [21, 21, 1, true]);
  const sempreA = await rodar(() => 'A');
  assert.ok(sempreA.acertos >= 10 && sempreA.acertos <= 11 && !sempreA.acimaDoAcaso);
  const comTeto = await rodar(() => 'A', { tetoUsd: 0.25 });
  // US$ 0,25 and US$ 0,10 per call: the third one would not fit.
  assert.deepEqual([comTeto.total, comTeto.semRodar], [2, 19]);
  assert.match(comTeto.parada, /teto/);
});
