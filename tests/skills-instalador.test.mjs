// The installer only ever runs against a temporary home: never against the real skills folders.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lento } from './apoio/lento.mjs';

const script = fileURLToPath(new URL('../scripts/instalar-skills.mjs', import.meta.url));

test('instalação reescreve links, guarda a cópia alterada e a simulação não grava', lento, (t) => {
  const home = mkdtempSync(join(tmpdir(), 'f27-skills-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const rodar = (...args) => execFileSync(process.execPath, [script, '--destino', 'claude,codex', ...args], { encoding: 'utf8', env: { ...process.env, FRONTEND_2027_HOME: home } });
  const skill = join(home, '.claude', 'skills', 'frontend-exuberante', 'SKILL.md');

  rodar('--simular');
  assert.deepEqual(readdirSync(home), []);

  rodar();
  assert.ok(existsSync(join(home, '.codex', 'skills', 'frontend-exuberante', '.frontend-2027.json')));
  const instaladas = join(home, '.claude', 'skills');
  let reescritos = 0;
  for (const rel of readdirSync(instaladas, { recursive: true }).filter((f) => f.endsWith('.md'))) {
    for (const [, l] of readFileSync(join(instaladas, rel), 'utf8').matchAll(/\]\(<?([^)>#\s]+)[^)]*\)/g)) {
      if (/^https?:/.test(l)) continue;
      if (/\/(orientacoes|pesquisa)\//.test(l) && !l.startsWith('..')) reescritos += 1;
      assert.ok(existsSync(resolve(instaladas, rel, '..', l)), `${rel}: ${l}`);
    }
  }
  assert.ok(reescritos >= 10, `links reescritos: ${reescritos}`);

  appendFileSync(skill, '\nanotação do dono\n');
  assert.match(rodar('--simular'), /diferente: frontend-exuberante/);
  assert.match(readFileSync(skill, 'utf8'), /anotação do dono/);
  assert.equal(existsSync(join(home, '.claude', 'skills-anteriores')), false);

  assert.match(rodar(), /guardada a cópia antiga de frontend-exuberante/);
  const anteriores = join(home, '.claude', 'skills-anteriores');
  const [data] = readdirSync(anteriores);
  assert.match(readFileSync(join(anteriores, data, 'frontend-exuberante', 'SKILL.md'), 'utf8'), /anotação do dono/);
  assert.doesNotMatch(readFileSync(skill, 'utf8'), /anotação do dono/);
});

// A throwaway clone with one skill, so the test can ship a "new version" of it.
function cloneFalso(t) {
  const raiz = mkdtempSync(join(tmpdir(), 'f27-clone-'));
  t.after(() => rmSync(raiz, { recursive: true, force: true }));
  for (const p of ['scripts', 'skills/demo', 'destino']) mkdirSync(join(raiz, p), { recursive: true });
  copyFileSync(script, join(raiz, 'scripts', 'instalar-skills.mjs'));
  writeFileSync(join(raiz, 'skills', 'demo', 'SKILL.md'), 'versão 1\n');
  const rodar = () => execFileSync(process.execPath, [join(raiz, 'scripts', 'instalar-skills.mjs'), '--destino', join(raiz, 'destino')], { encoding: 'utf8' });
  return { raiz, rodar };
}

test('arquivo que o dono acrescentou é guardado quando a versão nova traz o mesmo nome', (t) => {
  const { raiz, rodar } = cloneFalso(t);
  rodar();
  writeFileSync(join(raiz, 'destino', 'demo', 'exemplos.md'), 'do dono\n');
  rodar();
  writeFileSync(join(raiz, 'skills', 'demo', 'exemplos.md'), 'do repositório\n');
  assert.match(rodar(), /guardada a cópia antiga de demo/);
  const [data] = readdirSync(join(raiz, 'skills-anteriores'));
  assert.equal(readFileSync(join(raiz, 'skills-anteriores', data, 'demo', 'exemplos.md'), 'utf8'), 'do dono\n');
});

test('link simbólico no destino faz a skill ser pulada', (t) => {
  const { raiz, rodar } = cloneFalso(t);
  const fora = join(raiz, 'fora.md');
  writeFileSync(fora, 'do dono\n');
  mkdirSync(join(raiz, 'destino', 'demo'));
  try {
    symlinkSync(fora, join(raiz, 'destino', 'demo', 'SKILL.md'), 'file');
  } catch (erro) {
    if (erro.code !== 'EPERM') throw erro;
    t.skip('a máquina não deixa criar link simbólico');
    return;
  }
  assert.match(rodar(), /pulada: demo, porque .*SKILL\.md é um link simbólico/);
  assert.equal(readFileSync(fora, 'utf8'), 'do dono\n');
  assert.deepEqual(readdirSync(join(raiz, 'destino', 'demo')), ['SKILL.md']);
});

test('--destino desconhecido sem separador de caminho é erro', (t) => {
  const home = mkdtempSync(join(tmpdir(), 'f27-skills-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  assert.throws(() => execFileSync(process.execPath, [script, '--destino', 'codxe'], { cwd: home, stdio: 'pipe', env: { ...process.env, FRONTEND_2027_HOME: home } }), /use claude, codex ou um caminho|Use claude, codex ou um caminho/);
  assert.deepEqual(readdirSync(home), []);
});
