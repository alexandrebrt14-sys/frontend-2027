// Addendum 2, crash and resume: what a killed run leaves behind and how --retomar picks it up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { runEvolution } from '../src/execucao.mjs';
import { capturaFraca } from './apoio/capturas.mjs';
import { projetoNext } from './apoio/projetos.mjs';
import { gitReal } from './apoio/git.mjs';
import { tmp, OK, runnerFalso, camera, base, json, repoComGit, head, eventosDe, retratar } from './apoio/laco.mjs';
import { lento } from './apoio/lento.mjs';

test('Adendo 2: queda depois do agente e da publicação: a retomada não paga nem publica de novo', async () => {
  const pasta = tmp();
  const corrida = join(pasta, 'c1');
  let voltar = null;
  const capturar = async (_, destino) => {
    if (destino.endsWith('wave-2') && !voltar) voltar = retratar([join(corrida, 'estado.json'), join(corrida, 'historico.json')]);
    return capturaFraca;
  };
  const primeiro = runnerFalso();
  await runEvolution(base({ repo: projetoNext(), pasta, corrida: 'c1', ateWave: 2, runner: primeiro, capturar }));
  voltar();
  const segundo = runnerFalso({ marcas: primeiro.marcas });
  const r = await runEvolution({ retomar: corrida, executar: true, ateWave: 2, runner: segundo, capturar });
  assert.deepEqual(segundo.chamadas.agente, []);
  assert.ok(!segundo.chamadas.shell.includes('previa'), segundo.chamadas.shell.join(', '));
  assert.deepEqual(r.historico.map((h) => h.wave), [1, 2]);
  assert.equal(r.historico[1].publicado, true);
});

test('Adendo 2: reversão interrompida é terminada na retomada, sem chamar o agente', lento, async () => {
  const repo = repoComGit();
  const partida = head(repo);
  const pasta = tmp();
  const corrida = join(pasta, 'c1');
  let builds = 0;
  let voltar = null;
  let worktree = null;
  const primeiro = runnerFalso({
    git: gitReal,
    agente: (_, alvo) => { worktree = alvo; writeFileSync(join(alvo, 'quebra.txt'), 'quebra\n'); },
    shell: (cmd) => {
      if (cmd !== 'build') return OK;
      // The fourth build checks the revert: the mark of the revert is still open.
      if (++builds === 4) voltar = retratar([join(corrida, 'estado.json'), join(corrida, 'historico.json')]);
      return { ok: builds > 3, saida: '', erro: 'erro' };
    },
  });
  await runEvolution(base({ repo, pasta, corrida: 'c1', ateWave: 1, runner: primeiro, capturar: camera() }));
  voltar();
  // Killed before the reset took: the broken work is still on the branch.
  writeFileSync(join(worktree, 'quebra.txt'), 'quebra\n');
  gitReal(['add', '-A'], worktree);
  gitReal(['commit', '-q', '-m', 'broken'], worktree);
  const segundo = runnerFalso({ git: gitReal });
  const r = await runEvolution({ retomar: corrida, executar: true, ateWave: 1, runner: segundo, capturar: camera() });
  assert.deepEqual(segundo.chamadas.agente, []);
  assert.equal(head(worktree), partida);
  assert.ok(!existsSync(join(worktree, 'quebra.txt')));
  assert.deepEqual({ revertido: r.historico[0].revertido, confirmada: r.historico[0].reversao.confirmada }, { revertido: true, confirmada: true });
});

test('Adendo 2 K: queda antes de o isolamento ser gravado: a retomada volta para a worktree da corrida', lento, async () => {
  const repo = repoComGit();
  const partida = head(repo);
  const pasta = tmp();
  const corrida = join(pasta, 'c1');
  let voltar = null;
  const primeiro = runnerFalso({
    git: gitReal,
    // The preparation runs after the worktree exists and before the state knows about it.
    shell: (cmd) => { if (cmd === 'preparar') voltar = retratar([join(corrida, 'estado.json'), join(corrida, 'plano.json'), join(corrida, 'historico.json')]); },
  });
  const r = await runEvolution(base({ repo, pasta, corrida: 'c1', preparar: 'preparar', ateWave: 1, runner: primeiro, capturar: camera() }));
  voltar();
  assert.ok(!json(join(corrida, 'estado.json')).isolamento?.pasta, 'o retrato é de antes de gravar o isolamento');
  const segundo = runnerFalso({ git: gitReal });
  const r2 = await runEvolution({ retomar: corrida, executar: true, ateWave: 1, runner: segundo, capturar: camera() });
  assert.equal(r2.isolamento.modo, 'worktree');
  assert.equal(resolve(r2.isolamento.pasta), resolve(r.isolamento.pasta));
  assert.ok(segundo.chamadas.agente.length > 0 && segundo.chamadas.agente.every((c) => resolve(c.pasta) === resolve(r.isolamento.pasta)));
  assert.deepEqual([head(repo), gitReal(['status', '--porcelain'], repo).saida], [partida, '']);
});

test('Adendo 2 M: a retomada encerra o processo do agente anterior antes de chamar outro', lento, async () => {
  const anterior = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore', detached: process.platform !== 'win32' });
  const saiu = new Promise((ok) => anterior.once('exit', () => ok(true)));
  try {
    const pasta = tmp();
    const corrida = join(pasta, 'c1');
    let voltar = null;
    const primeiro = runnerFalso({
      agente: async (_, __, extra) => {
        await extra.aoIniciar(anterior.pid);
        voltar = retratar([join(corrida, 'estado.json')]);
      },
    });
    await runEvolution(base({ repo: projetoNext(), pasta, corrida: 'c1', ateWave: 1, runner: primeiro, capturar: camera() }));
    voltar();
    let mortoNaChamada = null;
    const segundo = runnerFalso({
      marcas: primeiro.marcas,
      agente: async () => {
        let relogio;
        mortoNaChamada = await Promise.race([saiu, new Promise((ok) => { relogio = setTimeout(ok, 5000, false); })]);
        clearTimeout(relogio);
      },
    });
    const r = await runEvolution({ retomar: corrida, executar: true, ateWave: 1, runner: segundo, capturar: camera() });
    assert.equal(mortoNaChamada, true);
    assert.ok(eventosDe(r.pasta).some((e) => e.etapa === 'retomada' && e.motivo === `processo do agente anterior encerrado (pid ${anterior.pid})`));
  } finally {
    if (anterior.exitCode === null && anterior.signalCode === null) anterior.kill('SIGKILL');
  }
});
