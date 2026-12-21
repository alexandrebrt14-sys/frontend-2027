// The loop under a real run: one test per proven defect (codes of the demand: E1 to E6 and D8). The
// runner is injected, isolated by a fake git unless the test says otherwise; git is real, in temporary
// folders, where the defect is about files and trees. "Adendo" tests cover the review of the loop.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, existsSync, readFileSync, writeFileSync, mkdirSync, rmSync, utimesSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { runEvolution, lerLicoes } from '../src/execucao.mjs';
import { capturaFraca, capturaForte } from './apoio/capturas.mjs';
import { projeto, projetoNext } from './apoio/projetos.mjs';
import { gitFalso, gitReal, SHA_FALSO } from './apoio/git.mjs';
import { sentinelas } from './apoio/sentinelas.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'laco-'));
const URL_SITE = 'https://exemplo.com/';
const OK = { ok: true, saida: '', erro: '' };
const waveDo = (prompt) => Number(prompt.match(/^# Wave (\d)/)?.[1] ?? 0);

// `git: null` is a runner without git. `marcas` shares the served sentinels with an earlier runner, as the
// page on the air survives a resumed run.
const runnerFalso = ({ agente, leitor, shell, git = gitFalso(), marcas } = {}) => {
  const chamadas = { agente: [], leitor: [], shell: [] };
  const pagina = sentinelas(marcas);
  const runner = {
    chamadas,
    marcas: pagina.marcas,
    agente: async (nome, prompt, pasta, extra) => {
      chamadas.agente.push({ prompt, pasta, wave: waveDo(prompt) });
      pagina.ver(prompt);
      return (await agente?.(prompt, pasta, extra)) ?? OK;
    },
    leitor: async (nome, prompt, pasta) => { chamadas.leitor.push(prompt); return (await leitor?.(prompt, pasta)) ?? OK; },
    shell: async (cmd, pasta) => { chamadas.shell.push(cmd); return (await shell?.(cmd, pasta)) ?? OK; },
    esperar: async () => {},
    buscar: pagina.buscar,
  };
  if (git) runner.git = git;
  return runner;
};

// Captures by label (the folder runEvolution asks for), with an optional failure on one of them.
const camera = ({ falhaEm = null } = {}) => {
  const rotulos = [];
  const capturar = async (_, destino) => {
    const rotulo = destino.split(/[\\/]/).at(-1);
    rotulos.push(rotulo);
    if (rotulo === falhaEm) throw new Error('captura indisponível');
    return capturaFraca;
  };
  capturar.rotulos = rotulos;
  return capturar;
};

const base = (extra) => ({ url: URL_SITE, executar: true, build: 'build', previa: 'previa', semente: 1, ...extra });
const json = (arquivo) => JSON.parse(readFileSync(arquivo, 'utf8'));

// A real repository with one commit, outside the run folder.
const repoComGit = () => {
  const repo = projeto({ 'package.json': { name: 'site', scripts: { build: 'x' } }, 'app/page.tsx': 'export default () => null;\n', 'notas.txt': 'original\n' }, 'laco-repo-');
  for (const args of [['init', '-q'], ['add', '-A'], ['commit', '-q', '-m', 'start']]) {
    const r = gitReal(args, repo);
    assert.ok(r.ok, r.erro);
  }
  return repo;
};
const head = (pasta) => gitReal(['rev-parse', 'HEAD'], pasta).saida.trim();
const ultimoCommit = (pasta) => gitReal(['log', '-1', '--format=%s'], pasta).saida.trim();

test('E1: build sempre quebrado não toca na árvore do dono (commit, edição, arquivo preparado e não rastreado)', async () => {
  const repo = repoComGit();
  writeFileSync(join(repo, 'notas.txt'), 'edição do dono sem commit\n');
  writeFileSync(join(repo, 'preparado.txt'), 'preparado\n');
  assert.ok(gitReal(['add', 'preparado.txt'], repo).ok);
  writeFileSync(join(repo, 'solto.txt'), 'não rastreado\n');
  const retrato = () => ({
    head: head(repo),
    branch: gitReal(['rev-parse', '--abbrev-ref', 'HEAD'], repo).saida,
    status: gitReal(['status', '--porcelain'], repo).saida,
    hashes: ['notas.txt', 'preparado.txt', 'solto.txt', 'app/page.tsx'].map((f) => (existsSync(join(repo, f)) ? createHash('sha256').update(readFileSync(join(repo, f))).digest('hex') : 'apagado')),
  });
  const antes = retrato();
  const commits = [];
  const runner = runnerFalso({
    git: gitReal,
    agente: (_, pasta) => { writeFileSync(join(pasta, 'app/page.tsx'), 'quebrado\n'); writeFileSync(join(pasta, 'novo.tsx'), 'novo\n'); },
    shell: (cmd, pasta) => {
      if (cmd !== 'build') return OK;
      commits.push(ultimoCommit(pasta));
      return { ok: false, saida: '', erro: 'Type error em app/page.tsx' };
    },
  });
  const r = await runEvolution(base({ repo, pasta: tmp(), runner, capturar: camera() }));
  assert.deepEqual(retrato(), antes);
  assert.equal(r.isolamento.modo, 'worktree');
  assert.notEqual(resolve(r.isolamento.pasta), resolve(repo));
  assert.ok(runner.chamadas.agente.length > 0 && runner.chamadas.agente.every((c) => resolve(c.pasta) !== resolve(repo)));
  assert.equal(r.historico[0].reversao.feita, true);
  assert.match(commits[0], /^wave 1: /);
});

test('E2: reversão que responde ok e deixa outro SHA não é dada como feita; a corrida pausa', async () => {
  let builds = 0;
  const git = gitFalso({ aposReset: 'b'.repeat(40) });
  // The fourth build (the one that checks the revert) passes: only the SHA can deny the confirmation.
  const runner = runnerFalso({ git, shell: (cmd) => (cmd === 'build' ? { ok: ++builds > 3, saida: '', erro: 'erro em app/page.tsx' } : OK) });
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), runner, capturar: camera() }));
  assert.ok(git.chamadas.includes(`reset --hard ${SHA_FALSO}`));
  assert.equal(r.historico[0].reversao.confirmada, false);
  assert.equal(r.historico[0].revertido, false);
  assert.equal(r.estado, 'pausada');
  assert.equal(r.retomada.motivo, 'build quebrado e reversão não confirmada');
  assert.equal(json(join(r.pasta, 'estado.json')).estado, 'pausada');
  assert.ok(runner.chamadas.agente.every((c) => c.wave !== 2 && !c.prompt.startsWith('Reverta')));
});

test('E3: agente que falha sempre ganha uma nova tentativa e nada segue: sem build, sem prévia, sem medida; corrida pausada', async () => {
  const runner = runnerFalso({ agente: () => ({ ok: false, saida: '', erro: 'API Error: 429 limite de uso' }) });
  const capturar = camera();
  const pasta = tmp();
  const r = await runEvolution(base({ repo: projetoNext(), pasta, publicar: 'publicar', runner, capturar }));
  assert.equal(runner.chamadas.agente.length, 2);
  // Nothing runs after a paused wave, production included.
  assert.deepEqual(runner.chamadas.shell, []);
  assert.ok(r.retomada.motivo.startsWith('o agente falhou duas vezes na wave 1: '), r.retomada.motivo);
  assert.ok(!existsSync(join(r.pasta, 'corrida.lock')));
  assert.deepEqual(capturar.rotulos, ['inicial']);
  assert.equal(r.historico.length, 1);
  assert.deepEqual({ estado: r.historico[0].estado, veredito: r.historico[0].revisao.veredito }, { estado: 'nao-executada', veredito: 'não executada' });
  assert.ok(lerLicoes(pasta).some((l) => l.tipo === 'agente'));
  assert.deepEqual({ estado: r.estado, wave: r.retomada.wave }, { estado: 'pausada', wave: 1 });
  assert.ok(r.retomada.comando.includes('--retomar') && r.retomada.comando.includes(r.pasta));
});

test('E3: duas falhas diferentes também pausam, e o prazo estourado entra no motivo como prazo', async () => {
  let n = 0;
  const falhas = [{ ok: false, saida: '', erro: 'erro de rede' }, { ok: false, estourouPrazo: true, saida: '', erro: 'parou lendo' }];
  const runner = runnerFalso({ agente: () => falhas[n++ % 2] });
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), runner, capturar: camera() }));
  assert.equal(runner.chamadas.agente.length, 2);
  assert.deepEqual({ estado: r.estado, wave: r.retomada.wave, motivo: r.retomada.motivo }, { estado: 'pausada', wave: 1, motivo: 'o agente falhou duas vezes na wave 1: prazo' });
});

test('E3: agente que falha uma vez e passa na segunda tentativa leva a wave até o fim', async () => {
  let n = 0;
  const runner = runnerFalso({ agente: () => (n++ === 0 ? { ok: false, saida: '', erro: 'falha passageira' } : OK) });
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), runner, capturar: camera() }));
  assert.equal(r.estado, 'concluida');
  assert.ok(!existsSync(join(r.pasta, 'corrida.lock')), 'corrida concluída libera a trava');
  assert.equal(runner.chamadas.agente.length, 7);
  assert.equal(r.historico.length, 6);
  assert.deepEqual({ build: r.historico[0].build, publicado: r.historico[0].publicado, estado: r.historico[0].estado === 'nao-executada' }, { build: true, publicado: true, estado: false });
});

test('E4: prévia que falha não é medida e não gera lição de aposta nem de regressão', async () => {
  const runner = runnerFalso({ shell: (cmd) => (cmd === 'previa' ? { ok: false, saida: '', erro: 'deploy recusado' } : OK) });
  const capturar = camera();
  const pasta = tmp();
  const r = await runEvolution(base({ repo: projetoNext(), pasta, runner, capturar }));
  assert.ok(r.historico.every((h) => h.publicado === false && h.medida === 'sem medida: publicação falhou' && h.revisao.veredito === 'sem medida'));
  assert.deepEqual(capturar.rotulos.filter((x) => x.startsWith('wave-')), []);
  const tipos = lerLicoes(pasta).map((l) => l.tipo);
  assert.ok(tipos.includes('publicacao'));
  assert.ok(!tipos.includes('premissa') && !tipos.includes('regressao'), tipos.join(', '));
});

test('E6a: captura que lança na wave 3 deixa só essa wave sem medida e as seguintes rodam', async () => {
  const pasta = tmp();
  const r = await runEvolution(base({ repo: projetoNext(), pasta, runner: runnerFalso(), capturar: camera({ falhaEm: 'wave-3' }) }));
  assert.equal(r.estado, 'concluida');
  assert.equal(r.historico.length, 6);
  assert.deepEqual({ medida: r.historico[2].medida, veredito: r.historico[2].revisao.veredito }, { medida: 'sem medida: captura falhou', veredito: 'sem medida' });
  assert.ok(r.historico[3].revisao.areas && r.historico[4].revisao.areas);
  assert.ok(lerLicoes(pasta).some((l) => l.tipo === 'captura'));
});

test('E6b: --ate-wave 2 pausa e a retomada continua da wave 3 sem refazer as waves 1 e 2', async () => {
  const repo = projetoNext();
  const primeiro = runnerFalso();
  const r = await runEvolution(base({ repo, pasta: tmp(), ateWave: 2, runner: primeiro, capturar: camera() }));
  assert.deepEqual({ estado: r.estado, motivo: r.retomada.motivo, registros: r.historico.length }, { estado: 'pausada', motivo: 'pausa pedida: --ate-wave 2', registros: 2 });
  assert.deepEqual(primeiro.chamadas.agente.map((c) => c.wave), [1, 2]);
  assert.ok(!existsSync(join(r.pasta, 'corrida.lock')), 'corrida pausada libera a trava');
  const segundo = runnerFalso();
  const capturar = camera();
  const r2 = await runEvolution({ retomar: r.pasta, executar: true, runner: segundo, capturar });
  assert.equal(r2.estado, 'concluida');
  assert.equal(resolve(r2.pasta), resolve(r.pasta));
  assert.deepEqual(segundo.chamadas.agente.map((c) => c.wave), [3, 4, 5, 6]);
  assert.ok(!capturar.rotulos.includes('inicial'));
  assert.equal(json(join(r.pasta, 'historico.json')).length, 6);
});

test('E6c: duas corridas com a mesma pasta de host gravam em pastas diferentes e a primeira fica intacta', async () => {
  const pasta = tmp();
  const um = await runEvolution({ url: URL_SITE, pasta, semente: 1, capturar: camera() });
  const relatorio = readFileSync(join(um.pasta, 'relatorio.json'), 'utf8');
  const dois = await runEvolution({ url: URL_SITE, pasta, semente: 2, capturar: camera() });
  assert.notEqual(resolve(um.pasta), resolve(dois.pasta));
  assert.deepEqual([um, dois].map((r) => resolve(dirname(r.pasta))), [resolve(pasta), resolve(pasta)]);
  assert.equal(readFileSync(join(um.pasta, 'relatorio.json'), 'utf8'), relatorio);
});

test('E6d: trava de um processo vivo recusa a segunda corrida na mesma pasta, sem chamar o agente', async () => {
  const pasta = tmp();
  const trava = join(pasta, 'c1', 'corrida.lock');
  mkdirSync(dirname(trava), { recursive: true });
  // The parent of the test process: alive and not our own pid.
  const conteudo = JSON.stringify({ pid: process.ppid, desde: '2026-12-21T10:00:00.000Z' });
  writeFileSync(trava, conteudo);
  const runner = runnerFalso();
  await assert.rejects(
    runEvolution(base({ repo: projetoNext(), pasta, corrida: 'c1', runner, capturar: camera() })),
    new RegExp(`Já existe uma corrida em andamento nesta pasta \\(pid ${process.ppid}, desde `),
  );
  assert.equal(runner.chamadas.agente.length, 0);
  assert.equal(readFileSync(trava, 'utf8'), conteudo);
});

test('E6e: queda no meio do agente: a retomada devolve a worktree ao SHA de partida e chama o agente de novo', async () => {
  const repo = repoComGit();
  const pasta = tmp();
  let partida = null;
  let queda = null;
  let worktree = null;
  const primeiro = runnerFalso({
    git: gitReal,
    agente: (prompt, alvo) => {
      if (waveDo(prompt) === 1) writeFileSync(join(alvo, 'um.txt'), 'wave 1\n');
      if (waveDo(prompt) !== 2) return;
      assert.match(ultimoCommit(alvo), /^wave 1: /);
      worktree = alvo;
      partida = head(alvo);
      // What is on disk in the middle of the call is what a killed process leaves behind.
      const corrida = join(pasta, 'c1');
      queda = ['estado.json', 'historico.json'].map((f) => [join(corrida, f), readFileSync(join(corrida, f), 'utf8')]);
      writeFileSync(join(alvo, 'metade.txt'), 'commit pela metade\n');
      gitReal(['add', '-A'], alvo);
      gitReal(['commit', '-q', '-m', 'half'], alvo);
    },
  });
  await runEvolution(base({ repo, pasta, corrida: 'c1', ateWave: 2, runner: primeiro, capturar: camera() }));
  assert.ok(partida, 'a wave 2 foi chamada depois do commit da wave 1');
  for (const [arquivo, texto] of queda) writeFileSync(arquivo, texto);
  writeFileSync(join(worktree, 'sobra.txt'), 'sobra sem commit\n');
  let visto = null;
  const segundo = runnerFalso({
    git: gitReal,
    agente: (prompt, alvo) => { if (waveDo(prompt) === 2) visto = { head: head(alvo), metade: existsSync(join(alvo, 'metade.txt')), sobra: existsSync(join(alvo, 'sobra.txt')) }; },
  });
  await runEvolution({ retomar: join(pasta, 'c1'), executar: true, ateWave: 2, runner: segundo, capturar: camera() });
  assert.deepEqual(segundo.chamadas.agente.map((c) => c.wave), [2]);
  assert.deepEqual(visto, { head: partida, metade: false, sobra: false });
});

test('D8: cada chamada de agente vira um evento com tokens e custo, e o total soma só o que foi informado', async () => {
  const uso = { entrada: 100, cacheLido: 10, cacheGravado: null, saida: 50 };
  const runner = runnerFalso({ agente: (prompt) => (waveDo(prompt) % 2 === 1 ? { ...OK, uso, custoUsd: 0.5, modelo: 'modelo-x', ms: 1000 } : { ...OK, uso: null, custoUsd: null, modelo: null, ms: 1000 }) });
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), runner, capturar: camera() }));
  const eventos = readFileSync(join(r.pasta, 'eventos.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  const agentes = eventos.filter((e) => e.etapa === 'agente');
  assert.equal(agentes.length, 6);
  assert.deepEqual({ wave: agentes[0].wave, tokens: agentes[0].tokens, custo: agentes[0].custoUsd, modelo: agentes[0].modelo }, { wave: 1, tokens: uso, custo: 0.5, modelo: 'modelo-x' });
  assert.deepEqual({ custo: agentes[1].custoUsd, entrada: agentes[1].tokens?.entrada ?? null }, { custo: null, entrada: null });
  assert.deepEqual({ chamadas: r.rastro.total.chamadas, custo: r.rastro.total.custoUsd, tokens: r.rastro.total.tokens, semCusto: r.rastro.semCusto }, { chamadas: 6, custo: 1.5, tokens: { entrada: 300, cacheLido: 30, cacheGravado: null, saida: 150 }, semCusto: 3 });
  // Nothing informed stays null, never zero.
  const sem = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), runner: runnerFalso(), capturar: camera() }));
  assert.deepEqual({ custo: sem.rastro.total.custoUsd, entrada: sem.rastro.total.tokens.entrada }, { custo: null, entrada: null });
});

// ---------- addendum: what the review of the loop found ----------

// A measure clearly above capturaFraca, on the same pages, so two waves never score the same.
const forte = { ...capturaForte, paginas: capturaFraca.paginas.map((p) => ({ ...capturaForte.paginas[0], url: p.url })) };
const eventosDe = (pasta) => readFileSync(join(pasta, 'eventos.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
// What is on disk at a given moment is what a process killed there leaves behind.
const retratar = (arquivos) => {
  const retrato = arquivos.map((a) => [a, existsSync(a) ? readFileSync(a, 'utf8') : null]);
  return () => { for (const [a, texto] of retrato) { if (texto === null) rmSync(a, { force: true }); else writeFileSync(a, texto); } };
};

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

test('Adendo 2 B2: falha dupla pausa na mesma wave, sem sujeira, e a retomada recomeça por ela', async () => {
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

test('Adendo F: queda depois do parecer: o revisor não é chamado de novo e o parecer vem do arquivo', async () => {
  const pasta = tmp();
  const repo = projetoNext();
  let leituras = 0;
  let resumo = null;
  const primeiro = runnerFalso({
    leitor: (_, alvo) => {
      if (++leituras !== 2) return { ok: true, saida: 'Parecer da wave 1.', erro: '' };
      // A folder where the summary goes makes the run die right after the review of wave 2 is written.
      resumo = join(alvo, 'RESUMO-WAVE-2.md');
      rmSync(resumo, { force: true });
      mkdirSync(resumo);
      return { ok: true, saida: 'PARECER-ORIGINAL da wave 2.', erro: '' };
    },
  });
  await assert.rejects(runEvolution(base({ repo, pasta, corrida: 'c1', revisor: 'codex', runner: primeiro, capturar: camera() })));
  assert.ok(existsSync(join(pasta, 'c1', 'REVISAO-WAVE-2.md')));
  rmSync(resumo, { recursive: true, force: true });
  const segundo = runnerFalso({ marcas: primeiro.marcas, leitor: () => ({ ok: true, saida: 'Parecer da wave 3.', erro: '' }) });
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

test('Adendo H: pasta de host que é um projeto não tem capturas podadas', async () => {
  const pasta = projeto({ 'package.json': { name: 'projeto' }, 'public/foto.png': 'x' }, 'laco-host-');
  const foto = join(pasta, 'public', 'foto.png');
  const antiga = new Date(Date.now() - 30 * 86400000);
  utimesSync(foto, antiga, antiga);
  const log = [];
  await runEvolution({ url: URL_SITE, pasta, semente: 1, capturar: camera(), log: (m) => log.push(m) });
  assert.ok(existsSync(foto));
  assert.ok(log.some((m) => m.startsWith('Poda de capturas pulada: ')));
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

// ---------- addendum 2: found by the independent reviewer ----------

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

test('Adendo 2: reversão interrompida é terminada na retomada, sem chamar o agente', async () => {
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

test('Adendo 2 K: queda antes de o isolamento ser gravado: a retomada volta para a worktree da corrida', async () => {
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

test('Adendo 2 L: commit recusado pausa com o trabalho na worktree e a retomada commita sem refazer o agente', async () => {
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

test('Adendo 2 M: a retomada encerra o processo do agente anterior antes de chamar outro', async () => {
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

test('Adendo 2 O: wave em que o agente não muda nada fica marcada; a que muda um arquivo, não', async () => {
  const runner = runnerFalso({ git: gitReal, agente: (prompt, alvo) => { if (waveDo(prompt) === 2) writeFileSync(join(alvo, 'mudou.txt'), 'mudou\n'); } });
  const pasta = tmp();
  const r = await runEvolution(base({ repo: repoComGit(), pasta, ateWave: 2, runner, capturar: camera() }));
  assert.equal(r.historico[0].semMudanca, true);
  assert.ok(!r.historico[1].semMudanca);
  const semMudanca = lerLicoes(pasta).filter((l) => l.texto.endsWith('o agente terminou sem mudar nenhum arquivo'));
  assert.deepEqual(semMudanca.map((l) => [l.tipo, l.texto]), [['agente', 'wave 1: o agente terminou sem mudar nenhum arquivo']]);
  assert.match(ultimoCommit(r.isolamento.pasta), /^wave 2: /);
});
