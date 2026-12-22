// Exit codes of the command line: a wrong call ends with 1, so a script that drives it can tell. No
// network: every case fails before any capture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { lento } from './apoio/lento.mjs';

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

// The child gets a small env built here: the run may log variable names, never values of this machine.
const DO_SISTEMA = ['PATH', 'SYSTEMROOT', 'WINDIR', 'COMSPEC', 'PATHEXT', 'TEMP', 'TMP', 'TMPDIR'];
const envLimpo = (extra = {}) => ({ ...Object.fromEntries(Object.entries(process.env).filter(([k]) => DO_SISTEMA.includes(k.toUpperCase()))), ...extra });
const CLI = join(raiz, 'src', 'cli.mjs');
const rodar = (args, opcoes = {}) => spawnSync(process.execPath, [CLI, ...args], { cwd: raiz, encoding: 'utf8', timeout: 60000, env: envLimpo(), ...opcoes });

test('corrida pausada sai com 2; toda revertida ou não executada sai com 1; concluída, 0', lento, () => {
  // Resuming a finished run only reads its report back: no network, no agent.
  const retomar = (relatorio) => {
    const pasta = mkdtempSync(join(tmpdir(), 'cli-'));
    writeFileSync(join(pasta, 'estado.json'), JSON.stringify({ estado: 'concluida' }));
    writeFileSync(join(pasta, 'relatorio.json'), JSON.stringify({ pasta, executado: true, ...relatorio }));
    return rodar(['evoluir', '--retomar', pasta, '--json']);
  };
  const vereditos = (...v) => v.map((veredito, i) => ({ wave: i + 1, veredito }));
  const casos = [
    [{ estado: 'pausada', vereditos: vereditos('revertida'), retomada: { motivo: 'x', wave: 1, comando: 'y' } }, 2],
    [{ estado: 'concluida', vereditos: vereditos('revertida', 'não executada') }, 1],
    [{ estado: 'concluida', vereditos: vereditos('revertida', 'pronta') }, 0],
  ];
  for (const [relatorio, status] of casos) {
    const r = retomar(relatorio);
    assert.equal(r.status, status, `${relatorio.estado} ${relatorio.vereditos.map((v) => v.veredito)}: ${r.stderr.slice(0, 300)}`);
  }
});

test('gerar: cada etapa paga é gravada na hora e a falha deixa parcial.json', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'cli-gerar-'));
  // A stand-in for the motor, loaded ahead of it: PYTHON points to node and nothing else runs.
  const falso = join(pasta, 'motor-falso.cjs');
  writeFileSync(falso, `const fs = require('node:fs');
if ((process.argv[1] ?? '').endsWith('motor.py')) {
  const [, , alias, , saida] = process.argv;
  if (alias !== 'claude_fable') process.exit(1);
  fs.writeFileSync(saida, 'plano pago');
  fs.writeFileSync(saida + '.meta.json', JSON.stringify({ cost_usd: 0.01, model: alias }));
  process.exit(0);
}
`);
  const env = envLimpo({ PYTHON: process.execPath, NODE_OPTIONS: `--require "${falso.replaceAll('\\', '/')}"` });
  const saida = join(pasta, 'saida');
  const r = rodar(['gerar', 'diagramas', '--brief', 'Fluxo de compra', '--saida', saida], { env });
  assert.equal(r.status, 1, r.stdout.slice(0, 300));
  assert.equal(readFileSync(join(saida, 'etapa-planejar.md'), 'utf8'), 'plano pago', r.stderr.slice(0, 500));
  assert.equal(JSON.parse(readFileSync(join(saida, 'parcial.json'), 'utf8')).custoTotal, 0.01);
});
