// Addendum 2: found by the independent reviewer. Pauses and marks of a wave; the crash and resume
// cases are in execucao-laco-retomada.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { runEvolution, lerLicoes } from '../src/execucao.mjs';
import { projetoNext } from './apoio/projetos.mjs';
import { gitReal } from './apoio/git.mjs';
import { tmp, OK, waveDo, runnerFalso, camera, base, json, repoComGit, head, ultimoCommit } from './apoio/laco.mjs';
import { lento } from './apoio/lento.mjs';

test('Adendo 2 B2: falha dupla pausa na mesma wave, sem sujeira, e a retomada recomeça por ela', lento, async () => {
  const repo = repoComGit();
  const retratos = [];
  let chamada = 0;
  const olhar = (alvo) => ({ head: head(alvo), novo: existsSync(join(alvo, 'parcial.txt')), pagina: readFileSync(join(alvo, 'app/page.tsx'), 'utf8') });
  let worktree = null;
  const runner = runnerFalso({
    git: gitReal,
    agente: (_, alvo) => {
      worktree = alvo;
      retratos.push(olhar(alvo));
      writeFileSync(join(alvo, 'parcial.txt'), 'pela metade\n');
      writeFileSync(join(alvo, 'app/page.tsx'), 'pela metade\n');
      return { ok: false, saida: '', erro: ['erro de rede', 'erro de disco'][chamada++] };
    },
  });
  const r = await runEvolution(base({ repo, pasta: tmp(), runner, capturar: camera() }));
  assert.deepEqual({ estado: r.estado, wave: r.retomada.wave, motivo: r.retomada.motivo }, { estado: 'pausada', wave: 1, motivo: 'o agente falhou duas vezes na wave 1: erro de disco' });
  assert.deepEqual(json(join(r.pasta, 'estado.json')).wavesConcluidas, []);
  assert.deepEqual(runner.chamadas.agente.map((c) => c.wave), [1, 1]);
  assert.deepEqual(retratos[1], retratos[0], 'a nova tentativa parte do ponto de partida');
  assert.deepEqual(olhar(worktree), retratos[0], 'a pausa deixa a worktree no ponto de partida');
  const segundo = runnerFalso({ git: gitReal });
  await runEvolution({ retomar: r.pasta, executar: true, ateWave: 1, runner: segundo, capturar: camera() });
  assert.deepEqual(segundo.chamadas.agente.map((c) => c.wave), [1]);
});

test('Adendo 2 L: commit recusado pausa com o trabalho na worktree e a retomada commita sem refazer o agente', lento, async () => {
  const repo = repoComGit();
  const gancho = join(repo, '.git', 'hooks', 'pre-commit');
  writeFileSync(gancho, '#!/bin/sh\necho recusado >&2\nexit 1\n', { mode: 0o755 });
  let worktree = null;
  const primeiro = runnerFalso({ git: gitReal, agente: (_, alvo) => { worktree = alvo; writeFileSync(join(alvo, 'feito.txt'), 'trabalho da wave 1\n'); } });
  const r = await runEvolution(base({ repo, pasta: tmp(), ateWave: 2, runner: primeiro, capturar: camera() }));
  assert.equal(r.estado, 'pausada');
  assert.ok(r.retomada.motivo.startsWith('o commit da wave 1 foi recusado: '), r.retomada.motivo);
  assert.deepEqual(primeiro.chamadas.agente.map((c) => c.wave), [1]);
  assert.ok(existsSync(join(worktree, 'feito.txt')));
  rmSync(gancho);
  const segundo = runnerFalso({ git: gitReal });
  await runEvolution({ retomar: r.pasta, executar: true, ateWave: 1, runner: segundo, capturar: camera() });
  assert.deepEqual(segundo.chamadas.agente, []);
  assert.match(ultimoCommit(worktree), /^wave 1: /);
  assert.equal(gitReal(['status', '--porcelain', '--', 'feito.txt'], worktree).saida, '');
});

test('Adendo 2 N: publicação final que falha deixa a corrida pausada e a retomada publica uma vez', async () => {
  const falha = (cmd) => (cmd === 'publicar' ? { ok: false, saida: '', erro: 'deploy recusado' } : OK);
  const primeiro = runnerFalso({ shell: falha });
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), previa: null, publicar: 'publicar', runner: primeiro, capturar: camera() }));
  assert.equal(r.estado, 'pausada');
  assert.ok(r.retomada.motivo.startsWith('publicação final não concluída: '), r.retomada.motivo);
  assert.ok(existsSync(join(r.pasta, 'VISTORIA-FINAL.json')) && existsSync(join(r.pasta, 'relatorio.json')));
  const segundo = runnerFalso({ marcas: primeiro.marcas });
  const fim = await runEvolution({ retomar: r.pasta, executar: true, runner: segundo, capturar: camera() });
  assert.deepEqual(segundo.chamadas.agente, []);
  assert.deepEqual(segundo.chamadas.shell, ['build', 'publicar']);
  assert.deepEqual({ estado: fim.estado, ok: fim.publicacaoFinal.ok }, { estado: 'concluida', ok: true });
});

test('Adendo 2 O: wave em que o agente não muda nada fica marcada; a que muda um arquivo, não', lento, async () => {
  const runner = runnerFalso({ git: gitReal, agente: (prompt, alvo) => { if (waveDo(prompt) === 2) writeFileSync(join(alvo, 'mudou.txt'), 'mudou\n'); } });
  const pasta = tmp();
  const r = await runEvolution(base({ repo: repoComGit(), pasta, ateWave: 2, runner, capturar: camera() }));
  assert.equal(r.historico[0].semMudanca, true);
  assert.ok(!r.historico[1].semMudanca);
  const semMudanca = lerLicoes(pasta).filter((l) => l.texto.endsWith('o agente terminou sem mudar nenhum arquivo'));
  assert.deepEqual(semMudanca.map((l) => [l.tipo, l.texto]), [['agente', 'wave 1: o agente terminou sem mudar nenhum arquivo']]);
  assert.match(ultimoCommit(r.isolamento.pasta), /^wave 2: /);
});
