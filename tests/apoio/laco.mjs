// Shared helpers of the loop tests (execucao-laco*.test.mjs): the fake runner and camera, the base
// options and real git repositories in temporary folders. Not a test file.
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { capturaFraca, capturaForte } from './capturas.mjs';
import { projeto } from './projetos.mjs';
import { gitFalso, gitReal } from './git.mjs';
import { sentinelas } from './sentinelas.mjs';

export const tmp = () => mkdtempSync(join(tmpdir(), 'laco-'));
export const URL_SITE = 'https://exemplo.com/';
export const OK = { ok: true, saida: '', erro: '' };
export const waveDo = (prompt) => Number(prompt.match(/^# Wave (\d)/)?.[1] ?? 0);

// `git: null` is a runner without git. `marcas` shares the served sentinels with an earlier runner, as the
// page on the air survives a resumed run.
export const runnerFalso = ({ agente, leitor, shell, git = gitFalso(), marcas } = {}) => {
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
export const camera = ({ falhaEm = null } = {}) => {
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

export const base = (extra) => ({ url: URL_SITE, executar: true, build: 'build', previa: 'previa', semente: 1, capturasDaBase: 1, ...extra });
export const json = (arquivo) => JSON.parse(readFileSync(arquivo, 'utf8'));

// A real repository with one commit, outside the run folder.
export const repoComGit = () => {
  const repo = projeto({ 'package.json': { name: 'site', scripts: { build: 'x' } }, 'app/page.tsx': 'export default () => null;\n', 'notas.txt': 'original\n' }, 'laco-repo-');
  for (const args of [['init', '-q'], ['add', '-A'], ['commit', '-q', '-m', 'start']]) {
    const r = gitReal(args, repo);
    assert.ok(r.ok, r.erro);
  }
  return repo;
};
export const head = (pasta) => gitReal(['rev-parse', 'HEAD'], pasta).saida.trim();
export const ultimoCommit = (pasta) => gitReal(['log', '-1', '--format=%s'], pasta).saida.trim();

// A measure clearly above capturaFraca, on the same pages, so two waves never score the same.
export const forte = { ...capturaForte, paginas: capturaFraca.paginas.map((p) => ({ ...capturaForte.paginas[0], url: p.url })) };
export const eventosDe = (pasta) => readFileSync(join(pasta, 'eventos.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
// What is on disk at a given moment is what a process killed there leaves behind.
export const retratar = (arquivos) => {
  const retrato = arquivos.map((a) => [a, existsSync(a) ? readFileSync(a, 'utf8') : null]);
  return () => { for (const [a, texto] of retrato) { if (texto === null) rmSync(a, { force: true }); else writeFileSync(a, texto); } };
};
