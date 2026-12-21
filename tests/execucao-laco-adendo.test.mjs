// Addendum: what the review of the loop found ("Adendo A" to "Adendo I").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync, utimesSync } from 'node:fs';
import { join } from 'node:path';
import { runEvolution, lerLicoes } from '../src/execucao.mjs';
import { capturaFraca } from './apoio/capturas.mjs';
import { projeto, projetoNext } from './apoio/projetos.mjs';
import { gitFalso } from './apoio/git.mjs';
import { tmp, URL_SITE, OK, runnerFalso, camera, base, json, eventosDe, retratar, forte } from './apoio/laco.mjs';

test('Adendo A: cada corrida tem a sua sentinela; a página da corrida anterior não conta como chegada', async () => {
  const repo = projetoNext();
  const pasta = tmp();
  const um = await runEvolution(base({ repo, pasta, corrida: 'corrida-aaaa', ateWave: 1, runner: runnerFalso(), capturar: camera() }));
  const segundo = runnerFalso();
  segundo.buscar = async () => `<meta name="frontend-2027-wave" content="${um.historico[0].sentinela}">`;
  const dois = await runEvolution(base({ repo, pasta, corrida: 'run-A1', ateWave: 1, runner: segundo, capturar: camera() }));
  // Last four characters of the run id, anything outside [a-z0-9] turned into 0.
  assert.deepEqual([um.historico[0].sentinela, dois.historico[0].sentinela], ['1-abcdef1-aaaa', '1-abcdef1-n001']);
  assert.equal(dois.historico[0].publicacao.chegou, false);
  assert.equal(dois.historico[0].medida, 'publicação não chegou em 10 min');
});

test('Adendo B: no lugar nada é revertido, então a falha do agente pausa', async () => {
  const repo = projetoNext();
  let n = 0;
  const runner = runnerFalso({
    git: null,
    agente: (_, alvo) => { writeFileSync(join(alvo, 'parcial.txt'), 'pela metade\n'); return { ok: false, saida: '', erro: ['erro de rede', 'erro de disco'][n++ % 2] }; },
  });
  const r = await runEvolution(base({ repo, pasta: tmp(), isolar: false, runner, capturar: camera() }));
  assert.deepEqual({ estado: r.estado, motivo: r.retomada.motivo }, { estado: 'pausada', motivo: 'o agente falhou e a pasta de trabalho não pôde ser devolvida ao commit de partida' });
  assert.ok(runner.chamadas.agente.every((c) => c.wave === 1));
  assert.ok(existsSync(join(repo, 'parcial.txt')), 'a árvore do dono fica como o agente deixou');
});

test('Adendo C: queda entre a medida e a conclusão: a retomada compara com a wave anterior e não repete lição', async () => {
  const repo = projetoNext();
  const capturar = async (_, destino) => (destino.endsWith('wave-1') ? forte : capturaFraca);
  const opcoes = (extra) => base({ repo, corrida: 'c1', revisor: 'codex', ateWave: 2, capturar, ...extra });
  const licoes = (pasta) => lerLicoes(pasta).filter((l) => l.tipo === 'premissa' || l.tipo === 'regressao').map((l) => `${l.tipo} ${l.ocorrencias}x ${l.texto}`).sort();
  // The same run without the interruption says what the lessons must be.
  const inteira = tmp();
  await runEvolution(opcoes({ pasta: inteira, runner: runnerFalso() }));
  assert.ok(licoes(inteira).length > 0);

  const pasta = tmp();
  let leituras = 0;
  let voltar = null;
  const primeiro = runnerFalso({
    leitor: () => { if (++leituras === 2) voltar = retratar([join(pasta, 'c1', 'estado.json'), join(pasta, 'c1', 'historico.json'), join(pasta, 'licoes.json')]); },
  });
  const antes = await runEvolution(opcoes({ pasta, runner: primeiro }));
  const notaDaWave1 = antes.historico[0].revisao.depois;
  assert.notEqual(notaDaWave1, antes.historico[1].revisao.depois);
  voltar();
  const r = await runEvolution({ retomar: join(pasta, 'c1'), executar: true, ateWave: 2, runner: runnerFalso({ marcas: primeiro.marcas }), capturar });
  assert.equal(r.historico[1].revisao.antes, notaDaWave1);
  assert.deepEqual(licoes(pasta), licoes(inteira));
});

test('Adendo D: retomada antes da publicação final roda o build de novo e só publica com ele verde', async () => {
  const retomarCom = async (buildOk) => {
    const primeiro = runnerFalso();
    const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), previa: null, publicar: 'publicar', ateWave: 6, runner: primeiro, capturar: camera() }));
    assert.deepEqual({ estado: r.estado, waves: r.historico.length }, { estado: 'pausada', waves: 6 });
    assert.ok(!primeiro.chamadas.shell.includes('publicar'));
    const segundo = runnerFalso({ marcas: primeiro.marcas, shell: (cmd) => (cmd === 'build' ? { ok: buildOk, saida: '', erro: buildOk ? '' : 'erro' } : OK) });
    const fim = await runEvolution({ retomar: r.pasta, executar: true, runner: segundo, capturar: camera() });
    return { fim, shell: segundo.chamadas.shell };
  };
  const quebrado = await retomarCom(false);
  assert.ok(!quebrado.shell.includes('publicar'));
  assert.equal(quebrado.fim.estado, 'pausada');
  assert.deepEqual(quebrado.fim.publicacaoFinal, { ok: false, chegada: { chegou: false }, aviso: 'Build quebrado antes da publicação final; produção não executada.' });
  const verde = await retomarCom(true);
  assert.deepEqual(verde.shell, ['build', 'publicar']);
  assert.equal(verde.fim.publicacaoFinal.ok, true);
  assert.equal(verde.fim.estado, 'concluida');
});

test('Adendo E: reparo cujo agente falha não ganha commit nem build', async () => {
  let builds = 0;
  const runner = runnerFalso({
    agente: (prompt) => (prompt.startsWith('O build quebrou') ? { ok: false, saida: '', erro: 'agente caiu' } : OK),
    // Fails once; the next build is the one that checks the revert.
    shell: (cmd) => (cmd === 'build' ? { ok: ++builds > 1, saida: '', erro: 'erro em app/page.tsx' } : OK),
  });
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), ateWave: 1, runner, capturar: camera() }));
  assert.equal(runner.chamadas.agente.length, 3, 'a wave e os dois reparos');
  assert.equal(builds, 2, 'o build que quebrou e a conferência da reversão');
  assert.equal(eventosDe(r.pasta).filter((e) => e.etapa === 'commit').length, 1, 'só o commit da wave');
  assert.equal(r.historico[0].revertido, true);
});

const parecer = (conselho) => JSON.stringify({ veredito: 'confirma', criterios: [], conselho: [conselho] });

test('Adendo F: queda depois do parecer: o revisor não é chamado de novo e o parecer vem do arquivo', async () => {
  const pasta = tmp();
  const repo = projetoNext();
  let leituras = 0;
  let resumo = null;
  const primeiro = runnerFalso({
    leitor: (_, alvo) => {
      if (++leituras !== 2) return { ok: true, saida: parecer('Parecer da wave 1.'), erro: '' };
      // A folder where the summary goes makes the run die right after the review of wave 2 is written.
      resumo = join(alvo, 'RESUMO-WAVE-2.md');
      rmSync(resumo, { force: true });
      mkdirSync(resumo);
      return { ok: true, saida: parecer('PARECER-ORIGINAL da wave 2.'), erro: '' };
    },
  });
  await assert.rejects(runEvolution(base({ repo, pasta, corrida: 'c1', revisor: 'codex', runner: primeiro, capturar: camera() })));
  assert.ok(existsSync(join(pasta, 'c1', 'REVISAO-WAVE-2.md')));
  rmSync(resumo, { recursive: true, force: true });
  const segundo = runnerFalso({ marcas: primeiro.marcas, leitor: () => ({ ok: true, saida: parecer('Parecer da wave 3.'), erro: '' }) });
  const r = await runEvolution({ retomar: join(pasta, 'c1'), executar: true, ateWave: 3, runner: segundo, capturar: camera() });
  assert.deepEqual(segundo.chamadas.agente.map((c) => c.wave), [3]);
  assert.equal(segundo.chamadas.leitor.length, 1, 'só a wave 3 é revisada');
  assert.match(segundo.chamadas.agente[0].prompt, /PARECER-ORIGINAL/);
  assert.equal(r.historico.length, 3);
});

test('Adendo G: corrida nova não reaproveita a pasta de outra, em ensaio nem em execução', async () => {
  const pasta = tmp();
  const ensaio = { url: URL_SITE, pasta, corrida: 'c1', semente: 1, capturar: camera() };
  const um = await runEvolution(ensaio);
  const relatorio = readFileSync(join(um.pasta, 'relatorio.json'), 'utf8');
  const ocupada = /A pasta da corrida já existe: .*c1\. Use --retomar para continuar, ou outro id de corrida\./;
  await assert.rejects(runEvolution(ensaio), ocupada);
  const runner = runnerFalso();
  await assert.rejects(runEvolution(base({ repo: projetoNext(), pasta, corrida: 'c1', runner, capturar: camera() })), ocupada);
  assert.equal(runner.chamadas.agente.length, 0);
  assert.equal(readFileSync(join(um.pasta, 'relatorio.json'), 'utf8'), relatorio);
});

test('Adendo G: historico.json truncado não derruba a retomada', async () => {
  const primeiro = runnerFalso();
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), ateWave: 1, runner: primeiro, capturar: camera() }));
  writeFileSync(join(r.pasta, 'historico.json'), '[{"wave": 1, "tit');
  const r2 = await runEvolution({ retomar: r.pasta, executar: true, ateWave: 2, runner: runnerFalso({ marcas: primeiro.marcas }), capturar: camera() });
  assert.deepEqual(json(join(r.pasta, 'historico.json')).map((h) => h.wave), [2]);
  assert.equal(r2.estado, 'pausada');
  assert.ok(eventosDe(r.pasta).some((e) => e.etapa === 'retomada' && e.motivo === 'historico.json ilegível: histórico reconstruído vazio'));
});

test('Adendo H: pasta de host que é um projeto não tem capturas podadas; e o ensaio nunca poda', async () => {
  const antiga = new Date(Date.now() - 30 * 86400000);
  const comFoto = (arquivos, rel) => {
    const pasta = projeto(arquivos, 'laco-host-');
    const foto = join(pasta, rel);
    utimesSync(foto, antiga, antiga);
    return { pasta, foto };
  };
  // A run that executes, with a host folder that is a project: the old picture stays and the log says why.
  const projetoComoHost = comFoto({ 'package.json': { name: 'projeto' }, 'public/foto.png': 'x' }, join('public', 'foto.png'));
  const log = [];
  await runEvolution(base({ repo: projetoNext(), pasta: projetoComoHost.pasta, isolar: false, ateWave: 1, runner: runnerFalso(), capturar: camera(), log: (m) => log.push(m) }));
  assert.ok(existsSync(projetoComoHost.foto));
  assert.ok(log.some((m) => m.startsWith('Poda de capturas pulada: ')));
  // A dry run in an ordinary host folder: the old capture of another run is not its to remove.
  const hostComum = comFoto({ 'antiga/inicial/tela.png': 'x' }, join('antiga', 'inicial', 'tela.png'));
  await runEvolution({ url: URL_SITE, pasta: hostComum.pasta, semente: 1, capturar: camera() });
  assert.ok(existsSync(hostComum.foto), 'o ensaio não apaga captura antiga');
  // The same folder in a run that executes: now the old capture goes.
  await runEvolution(base({ repo: projetoNext(), pasta: hostComum.pasta, isolar: false, ateWave: 1, runner: runnerFalso(), capturar: camera() }));
  assert.ok(!existsSync(hostComum.foto), 'a corrida que executa poda captura com mais de 10 dias');
});

test('Adendo I: sem como isolar, a execução para antes do agente em vez de cair na árvore do dono', async () => {
  const pasta = tmp();
  const runner = runnerFalso({ git: null });
  await assert.rejects(
    runEvolution(base({ repo: projetoNext(), pasta, corrida: 'c1', runner, capturar: camera() })),
    /Não foi possível isolar a corrida: .+\. Para trabalhar no próprio repositório, rode de novo com --no-lugar\./,
  );
  assert.equal(runner.chamadas.agente.length, 0);
  assert.equal(json(join(pasta, 'c1', 'estado.json')).estado, 'falhou');
  assert.ok(!existsSync(join(pasta, 'c1', 'corrida.lock')));
});

test('Adendo I: no lugar por escolha do dono, o orquestrador não escreve com git e três builds quebrados pausam', async () => {
  const git = gitFalso();
  const runner = runnerFalso({ git, shell: (cmd) => (cmd === 'build' ? { ok: false, saida: '', erro: 'erro em app/page.tsx' } : OK) });
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), isolar: false, runner, capturar: camera() }));
  assert.equal(r.isolamento.modo, 'no-lugar');
  assert.deepEqual({ estado: r.estado, motivo: r.retomada.motivo }, { estado: 'pausada', motivo: 'build quebrado e reversão não confirmada' });
  assert.deepEqual(git.chamadas.filter((c) => /^(add|commit|reset|clean|worktree)\b/.test(c)), []);
});
