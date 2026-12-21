// Exit codes of the command line: a wrong call ends with 1, so a script that drives it can tell. No
// network: every case fails before any capture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const cli = (...args) => spawnSync(process.execPath, ['src/cli.mjs', ...args], { cwd: raiz, encoding: 'utf8', timeout: 60000 });

test('comando inexistente sai com 1', () => {
  assert.equal(cli('comando-que-nao-existe').status, 1);
});

test('waves com número de wave que não existe sai com 1', () => {
  const r = cli('waves', 'x', '--wave', '99', '--json');
  assert.equal(r.status, 1, r.stdout.slice(0, 200));
});

test('evoluir com --ate-wave fora de 1 a 6 sai com 1 pelo uso inválido', () => {
  const r = cli('evoluir', '--ate-wave', '9', 'http://exemplo.invalid');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /ate-wave/);
});
