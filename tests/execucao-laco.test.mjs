// The loop under a real run: one test per proven defect (codes of the demand: E1 to E6 and D8). The
// runner is injected; only git is real, in temporary folders, where the defect is about the owner's tree.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { runEvolution, lerLicoes } from '../src/execucao.mjs';
import { capturaFraca } from './apoio/capturas.mjs';
import { projeto, projetoNext } from './apoio/projetos.mjs';
import { gitFalso, gitReal, SHA_FALSO } from './apoio/git.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'laco-'));
const URL_SITE = 'https://exemplo.com/';
const OK = { ok: true, saida: '', erro: '' };
const waveDo = (prompt) => Number(prompt.match(/^# Wave (\d)/)?.[1] ?? 0);

// The served page carries every sentinel the agent was asked to write, whatever the starting SHA.
const runnerFalso = ({ agente, shell, git } = {}) => {
  const chamadas = { agente: [], shell: [] };
  const marcas = [];
  const runner = {
    chamadas,
    agente: async (nome, prompt, pasta) => {
      chamadas.agente.push({ prompt, pasta, wave: waveDo(prompt) });
      const marca = prompt.match(/name="frontend-2027-wave" content="([^"]+)"/)?.[1];
      if (marca) marcas.push(marca);
      return (await agente?.(prompt, pasta)) ?? OK;
    },
    leitor: async () => OK,
    shell: async (cmd, pasta) => { chamadas.shell.push(cmd); return (await shell?.(cmd, pasta)) ?? OK; },
    esperar: async () => {},
    buscar: async () => marcas.map((m) => `<meta name="frontend-2027-wave" content="${m}">`).join(' '),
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
  const runner = runnerFalso({
    git: gitReal,
    agente: (_, pasta) => { writeFileSync(join(pasta, 'app/page.tsx'), 'quebrado\n'); writeFileSync(join(pasta, 'novo.tsx'), 'novo\n'); },
    shell: (cmd) => (cmd === 'build' ? { ok: false, saida: '', erro: 'Type error em app/page.tsx' } : OK),
  });
  const r = await runEvolution(base({ repo, pasta: tmp(), runner, capturar: camera() }));
  assert.deepEqual(retrato(), antes);
  assert.equal(r.isolamento.modo, 'worktree');
  assert.notEqual(resolve(r.isolamento.pasta), resolve(repo));
  assert.ok(runner.chamadas.agente.length > 0 && runner.chamadas.agente.every((c) => resolve(c.pasta) !== resolve(repo)));
  assert.equal(r.historico[0].reversao.feita, true);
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
  const r = await runEvolution(base({ repo: projetoNext(), pasta, runner, capturar }));
  assert.equal(runner.chamadas.agente.length, 2);
  assert.deepEqual(runner.chamadas.shell, []);
  assert.deepEqual(capturar.rotulos, ['inicial']);
  assert.equal(r.historico.length, 1);
  assert.deepEqual({ estado: r.historico[0].estado, veredito: r.historico[0].revisao.veredito }, { estado: 'nao-executada', veredito: 'não executada' });
  assert.ok(lerLicoes(pasta).some((l) => l.tipo === 'agente'));
  assert.deepEqual({ estado: r.estado, wave: r.retomada.wave }, { estado: 'pausada', wave: 1 });
  assert.ok(r.retomada.comando.includes('--retomar') && r.retomada.comando.includes(r.pasta));
});

test('E3: estouro de prazo duas vezes é a mesma falha, mesmo com mensagens diferentes, e pausa', async () => {
  let n = 0;
  const runner = runnerFalso({ agente: () => ({ ok: false, estourouPrazo: true, saida: '', erro: ['parou lendo', 'parou escrevendo'][n++ % 2] }) });
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), runner, capturar: camera() }));
  assert.equal(runner.chamadas.agente.length, 2);
  assert.equal(r.estado, 'pausada');
});

test('E3: agente que falha uma vez e passa na segunda tentativa leva a wave até o fim', async () => {
  let n = 0;
  const runner = runnerFalso({ agente: () => (n++ === 0 ? { ok: false, saida: '', erro: 'falha passageira' } : OK) });
  const r = await runEvolution(base({ repo: projetoNext(), pasta: tmp(), runner, capturar: camera() }));
  assert.equal(r.estado, 'concluida');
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
      if (waveDo(prompt) !== 2) return;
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
