// The plan follows the measure: one test per delivery (replan, skip, smaller steps, keep the best, next cycle).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runEvolution } from '../src/execucao.mjs';
import { continuationPrompt } from '../src/algoritmos/qualidade/continuidade.mjs';
import { capturaFraca } from './apoio/capturas.mjs';
import { projetoNext } from './apoio/projetos.mjs';
import { gitReal } from './apoio/git.mjs';
import { tmp, waveDo, runnerFalso, camera, base, json, repoComGit, head, forte, eventosDe } from './apoio/laco.mjs';
import { lento } from './apoio/lento.mjs';

// The camera answers by label: `por(rotulo)` picks the capture of each moment.
const cameraPor = (por) => async (_, destino) => por(destino.split(/[\\/]/).at(-1));
const semRolagem = { ...capturaFraca, paginas: capturaFraca.paginas.map((p) => ({ ...p, telas: p.telas.map((t) => ({ ...t, metricas: { ...t.metricas, overflowHorizontal: false } })) })) };

test('replanejar: com medida nova, a wave seguinte muda lacunas e prompt e mantém áreas, ordem e título', async () => {
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), runner: runnerFalso(), capturar: cameraPor((x) => (x === 'inicial' ? capturaFraca : semRolagem)) }));
  const inicial = await runEvolution({ url: base().url, pasta: tmp(), semente: 1, capturar: camera() });
  const antes = json(join(inicial.pasta, 'plano.json')).waves[1];
  const depois = json(join(r.pasta, 'plano.json')).waves[1];
  assert.deepEqual([depois.wave, depois.titulo, depois.areas], [antes.wave, antes.titulo, antes.areas]);
  assert.ok(depois.achados.length < antes.achados.length);
  assert.notEqual(depois.prompt, antes.prompt);
  assert.match(readFileSync(join(r.pasta, 'wave-2.md'), 'utf8'), /^# Wave 2/);
  assert.ok(eventosDe(r.pasta).some((e) => e.etapa === 'replanejamento' && e.wave === 2));
});

test('pular: wave com as áreas na meta não chama o agente, conta como concluída e a rodada final roda', async () => {
  const runner = runnerFalso();
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), runner, capturar: cameraPor((x) => (x === 'inicial' ? capturaFraca : forte)) }));
  const puladas = r.historico.filter((h) => h.estado === 'pulada');
  assert.ok(puladas.length > 0);
  assert.ok(puladas.every((h) => h.revisao.veredito === 'pulada' && h.motivo && h.wave > 1 && h.wave < 6));
  assert.ok(puladas.every((h) => !runner.chamadas.agente.some((c) => c.wave === h.wave)));
  assert.ok(runner.chamadas.agente.some((c) => c.wave === 6));
  assert.equal(r.estado, 'concluida');
  assert.equal(json(join(r.pasta, 'estado.json')).wavesConcluidas.length, 6);
});

test('passos menores: depois de uma reversão, a wave seguinte recebe a instrução e metade das decisões', async () => {
  let builds = 0;
  const runner = runnerFalso({ shell: (cmd) => (cmd === 'build' ? { ok: ++builds > 3, saida: '', erro: 'erro em app/page.tsx' } : { ok: true, saida: '', erro: '' }) });
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), ateWave: 2, runner, capturar: camera() }));
  const cheio = await runEvolution({ url: base().url, pasta: tmp(), semente: 1, capturar: camera() });
  const principais = (pasta) => json(join(pasta, 'plano.json')).waves[1].decisoes.filter((d) => !d.extra).length;
  assert.equal(r.historico[0].revertido, true);
  assert.match(runner.chamadas.agente.at(-1).prompt, /## Passos menores/);
  assert.equal(principais(r.pasta), Math.ceil(principais(cheio.pasta) / 2));
});

test('--manter-melhor: wave que regrediu é desfeita com a reversão conferida e a seguinte parte da melhor versão', lento, async () => {
  const vistos = {};
  const runner = runnerFalso({
    git: gitReal,
    agente: (prompt, alvo) => {
      const wave = waveDo(prompt);
      vistos[wave] = { head: head(alvo), um: existsSync(join(alvo, 'wave-1.txt')) };
      writeFileSync(join(alvo, `wave-${wave}.txt`), 'trabalho\n');
    },
  });
  const r = await runEvolution(base({ repo: repoComGit(), pasta: tmp(), manterMelhor: true, ateWave: 2, runner, capturar: cameraPor((x) => (x.startsWith('wave-1') ? capturaFraca : forte)) }));
  const [um] = r.historico;
  assert.deepEqual([um.estado, um.revisao.veredito, um.reversao.confirmada], ['desfeita', 'desfeita', true]);
  assert.deepEqual(vistos[2], { head: vistos[1].head, um: false });
  assert.match(runner.chamadas.agente.at(-1).prompt, /tentado e desfeito/);
  assert.equal(json(join(r.pasta, 'estado.json')).atual, 'diagnostico-wave-2.json');
});

test('continuar: as waves do PROXIMO-CICLO.json rodam pelo laço e o fechamento grava o ciclo 3 com o que foi concluído', lento, async () => {
  const primeira = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), runner: runnerFalso(), capturar: camera() }));
  const ciclo = json(join(primeira.pasta, 'PROXIMO-CICLO.json'));
  assert.equal(ciclo.ciclo, 2);
  const runner = runnerFalso();
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), ciclo, runner, capturar: camera() }));
  assert.deepEqual(json(join(r.pasta, 'plano.json')).waves.map((w) => w.id), ciclo.waves.map((w) => w.id));
  assert.ok(runner.chamadas.agente[0].prompt.includes(ciclo.waves[0].id.startsWith('area-') ? 'objetivo sugerido' : 'Prova pedida'));
  const seguinte = json(join(r.pasta, 'PROXIMO-CICLO.json'));
  assert.equal(seguinte.ciclo, 3);
  assert.ok(ciclo.waves.every((w) => seguinte.concluidas.includes(w.id)));
  const ruim = join(tmp(), 'ruim.json');
  writeFileSync(ruim, JSON.stringify({ ...ciclo, waves: [...ciclo.waves, ciclo.waves[0]] }));
  assert.throws(() => execFileSync(process.execPath, ['src/cli.mjs', 'evoluir', '--continuar', ruim], { stdio: 'pipe' }), /de uma a cinco waves/);
});

test('desfeita cuja republicação falha: a medida fica incerta e a wave seguinte, na meta pelo diagnóstico antigo, não é pulada', async () => {
  let publicacoes = 0;
  // The fourth publication is the one that puts the previous version back.
  const runner = runnerFalso({ shell: (cmd) => ({ ok: !(cmd === 'publicar' && ++publicacoes === 4), saida: '', erro: 'deploy recusado' }) });
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), manterMelhor: true, producaoPorWave: true, publicar: 'publicar', ateWave: 4, runner, capturar: cameraPor((x) => (x === 'inicial' || x.startsWith('wave-3') ? capturaFraca : forte)) }));
  assert.deepEqual([r.historico[2].estado, r.historico[3].estado === 'pulada'], ['desfeita', false]);
});

test('continuar com três waves: o laço roda as três e o fechamento grava o ciclo seguinte', lento, async () => {
  const primeira = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), runner: runnerFalso(), capturar: camera() }));
  const ciclo = json(join(primeira.pasta, 'PROXIMO-CICLO.json'));
  const curto = { ...ciclo, waves: ciclo.waves.slice(0, 3) };
  assert.match(continuationPrompt({ ...primeira.vistoria }, curto), /exatamente três waves dinâmicas/);
  const runner = runnerFalso();
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), ciclo: curto, runner, capturar: camera() }));
  assert.equal(r.estado, 'concluida');
  assert.deepEqual(json(join(r.pasta, 'plano.json')).waves.map((w) => w.id), curto.waves.map((w) => w.id));
  assert.deepEqual(r.historico.map((h) => h.wave).filter((n) => n < 6), [1, 2, 3]);
});

test('reparo: passa no build e perde um destino, e a conferência da wave registra os arquivos e a perda', lento, async () => {
  const inventario = (destinos) => ({ ...capturaFraca, paginas: capturaFraca.paginas.map((p) => ({ ...p, telas: p.telas.map((t) => ({ ...t, inspecao: { sistema: { versao: 1, truncado: false, acoes: [], secoes: [], componentes: [], funcoes: [], navegacao: destinos.map((destino) => ({ destino, rotulo: destino })) } } })) })) });
  let builds = 0;
  const runner = runnerFalso({
    git: gitReal,
    agente: (prompt, alvo) => { writeFileSync(join(alvo, prompt.startsWith('O build quebrou') ? 'reparo.txt' : 'wave.txt'), 'x\n'); },
    shell: (cmd) => (cmd === 'build' ? { ok: ++builds > 1, saida: '', erro: 'erro em app/page.tsx' } : { ok: true, saida: '', erro: '' }),
  });
  const r = await runEvolution(base({ repo: repoComGit(), pasta: tmp(), ateWave: 1, runner, capturar: cameraPor((x) => inventario(x.startsWith('wave-') ? [] : ['/sobre'])) }));
  const [reparo] = r.historico[0].reparos;
  assert.equal(reparo.build, true);
  assert.deepEqual(reparo.conferencia.arquivos, ['reparo.txt']);
  assert.deepEqual(reparo.conferencia.fora, []);
  assert.equal(reparo.conferencia.funcoes.estado, 'conferidas');
  assert.ok(reparo.conferencia.funcoes.perdidas.some((p) => p.funcao === 'destino:/sobre'));
  assert.ok(r.historico[0].revisao.funcoes.perdidas.length > 0);

  // git failing during the check: inconclusive and said, with the build result untouched.
  builds = 0;
  const semPrefixo = (args, cwd) => { if (args.includes('--show-prefix')) throw new Error('git caiu'); return gitReal(args, cwd); };
  const cego = await runEvolution(base({ repo: repoComGit(), pasta: tmp(), ateWave: 1, runner: { ...runner, git: semPrefixo }, capturar: camera() }));
  assert.deepEqual([cego.historico[0].build, cego.historico[0].reparos[0].conferencia.estado], [true, 'inconclusiva']);
  assert.match(cego.historico[0].aviso, /inconclusiva/);
});
