// Runs the waves away from the owner's working tree: a git worktree on its own branch. Commit and
// revert only happen where nothing of the owner can be lost. Every git call goes through the injected
// git(args, cwd) -> { ok, saida, erro }; this module never starts a process by itself.
import { existsSync, lstatSync, mkdirSync, readlinkSync, rmdirSync, statSync, symlinkSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const AVISO_LINK = 'node_modules compartilhado com a árvore do dono: instalar pacote pelo executor altera a pasta dele; use --preparar para isolar';
const SEM_REVERSAO = 'corrida no lugar: o orquestrador não reverte a árvore do dono';
const COMMIT_DO_EXECUTOR = 'corrida no lugar: o commit fica com o executor';
const FORA_DA_WORKTREE = 'a pasta isolada deixou de ser uma worktree: nada foi executado';

async function rodar(git, args, cwd) {
  try {
    const r = await git(args, cwd);
    return { ok: !!r?.ok, saida: String(r?.saida ?? ''), erro: String(r?.erro ?? '') };
  } catch (e) {
    return { ok: false, saida: '', erro: String(e?.message ?? e) };
  }
}

// git prints progress lines before the reason ("Preparing worktree ..."), so prefer fatal/error.
function primeiraLinha(r) {
  const linhas = `${r.erro}\n${r.saida}`.split('\n').map((l) => l.trim()).filter(Boolean);
  return linhas.find((l) => /^(fatal|error):/i.test(l)) ?? linhas[0] ?? 'git falhou sem mensagem';
}

// The orchestrator only rewrites a worktree of its own. In place (the owner's explicit choice) it never
// commits, resets or cleans: a clean tree at the start gives no exclusivity over what the owner edits later.
const permitido = (isolamento) => isolamento?.modo === 'worktree';

// A worktree has a `.git` file. Finding a `.git` directory first means the commands would land in a
// main checkout (the owner's, when the run folder lives inside it).
function caiuForaDaWorktree(isolamento) {
  if (isolamento.modo !== 'worktree' || !existsSync(isolamento.pasta)) return false;
  for (let dir = resolve(isolamento.pasta); ; dir = dirname(dir)) {
    const ponto = join(dir, '.git');
    if (existsSync(ponto)) return statSync(ponto).isDirectory();
    if (dirname(dir) === dir) return false;
  }
}

// Target of the node_modules link inside the worktree, or null when there is no link.
function linkDeDependencias(isolamento) {
  if (isolamento.modo !== 'worktree') return null;
  const caminho = join(isolamento.pasta, 'node_modules');
  try { return lstatSync(caminho).isSymbolicLink() ? { caminho, alvo: readlinkSync(caminho) } : null; } catch { return null; }
}

function desfazerLink(caminho) {
  try { unlinkSync(caminho); } catch { rmdirSync(caminho); } // both remove the link only, never its target
}

// Git on Windows walks into a junction as if it were a folder, so the files behind it count too.
const eLinkNaoRastreado = (linha) => /^\?\? "?(.*\/)?node_modules(\/|"?$)/.test(linha);

function ligarDependencias(repo, pasta) {
  const origem = resolve(repo, 'node_modules');
  const destino = join(pasta, 'node_modules');
  if (!existsSync(origem) || existsSync(destino)) return { como: 'nenhuma' };
  try {
    symlinkSync(origem, destino, 'junction');
    return { como: 'link', aviso: AVISO_LINK };
  } catch (e) {
    return { como: 'nenhuma', aviso: `não foi possível ligar o node_modules: ${e.message}` };
  }
}

// `destino`, when given, is the exact folder of the worktree; otherwise it is `<raiz>/<corrida>`.
export async function abrirIsolamento({ repo, corrida, git, raiz = null, destino: pastaPedida = null, isolar = true, preparar = null, shell = null, log = () => {} }) {
  // 'no-lugar' exists only by the owner's choice (isolar === false). When the isolation was wanted and could
  // not be opened the answer is 'indisponivel', with no folder to run in: the caller must not fall back to
  // the owner's tree by itself.
  const semIsolamento = (motivo, base = null, limpaNaPartida = null) => (isolar === false
    ? { modo: 'no-lugar', pasta: repo, branch: null, base, limpaNaPartida, escolhaDoDono: true, dependencias: null, motivo: 'isolamento desligado pelo dono' }
    : { modo: 'indisponivel', pasta: null, branch: null, base, limpaNaPartida, escolhaDoDono: false, dependencias: null, motivo });
  const noLugar = semIsolamento;
  const semGit = () => noLugar('repositório sem git ou git indisponível');
  if (!git) return semGit();
  const dentro = await rodar(git, ['rev-parse', '--is-inside-work-tree'], repo);
  if (!dentro.ok || dentro.saida.trim() === 'false') return semGit();
  const cabeca = await rodar(git, ['rev-parse', 'HEAD'], repo);
  if (!cabeca.ok) return noLugar('repositório sem commit');
  const base = cabeca.saida.trim();
  // Explicit untracked mode: a repository configured to hide untracked files must not look clean.
  const situacao = await rodar(git, ['status', '--porcelain', '--untracked-files=normal'], repo);
  const limpa = situacao.ok ? situacao.saida.trim() === '' : null;
  if (isolar === false) return noLugar('isolamento desligado pelo dono', base, limpa);

  // `repo` may be a folder inside the repository: the run works in the same folder of the worktree.
  const prefixo = await rodar(git, ['rev-parse', '--show-prefix'], repo);
  const sub = prefixo.ok ? prefixo.saida.trim().replace(/\/$/, '') : '';
  if (sub && !(await rodar(git, ['cat-file', '-e', `${base}:${sub}`], repo)).ok) {
    return noLugar('a pasta indicada ainda não está no último commit', base, limpa);
  }
  const destino = pastaPedida ? resolve(pastaPedida) : resolve(raiz, corrida);
  const branch = `frontend-2027/${corrida}`;
  try { mkdirSync(dirname(destino), { recursive: true }); } catch { /* git reports the failure below */ }
  // Idempotent per run: a resumed run (a crash between the creation and the saved state, for instance
  // during `preparar`) finds its own worktree or its own branch and uses them again.
  const naBranch = async (pasta) => (await rodar(git, ['rev-parse', '--abbrev-ref', 'HEAD'], pasta)).saida.trim() === branch;
  const ehWorktree = (pasta) => { try { return statSync(join(pasta, '.git')).isFile(); } catch { return false; } };
  const existeBranch = async () => (await rodar(git, ['rev-parse', '--verify', '--quiet', `refs/heads/${branch}`], repo)).ok;
  let reaproveitada = false;
  if (ehWorktree(destino) && await naBranch(destino)) {
    reaproveitada = true;
  } else {
    const temBranch = await existeBranch();
    const criada = await rodar(git, temBranch ? ['worktree', 'add', destino, branch] : ['worktree', 'add', destino, '-b', branch, base], repo);
    reaproveitada = temBranch;
    // A failing post-checkout hook makes git exit non-zero with the worktree already in place: what counts is
    // whether the folder is a worktree on the run's branch.
    if (!criada.ok && !(ehWorktree(destino) && await naBranch(destino))) {
      const sobras = [existsSync(destino) ? `a pasta ${destino}` : null, await existeBranch() ? `a branch ${branch}` : null].filter(Boolean);
      return noLugar(`${primeiraLinha(criada)}${sobras.length ? ` (sobrou ${sobras.join(' e ')})` : ''}`, base, limpa);
    }
    if (!criada.ok) log(`O git avisou ao criar a worktree, mas ela está pronta na branch ${branch}: ${primeiraLinha(criada)}`);
  }
  if (reaproveitada) log(`Worktree da corrida reaproveitada em ${destino} (branch ${branch}).`);
  const pasta = sub ? join(destino, sub) : destino;
  if (limpa === false) log('A árvore do dono tem mudanças não commitadas: a corrida parte do último commit e elas ficam de fora, intactas.');

  let dependencias;
  if (reaproveitada && existsSync(join(pasta, 'node_modules'))) {
    dependencias = { como: 'reaproveitadas' };
  } else if (preparar) {
    let ok = false;
    try { ok = !!(await shell?.(preparar, pasta))?.ok; } catch { /* reported as ok: false */ }
    dependencias = { como: 'comando', ok };
  } else {
    dependencias = ligarDependencias(repo, pasta);
  }
  return { modo: 'worktree', pasta, branch, base, limpaNaPartida: limpa, escolhaDoDono: false, dependencias, reaproveitada, motivo: null };
}

export async function cabecaDe({ isolamento, git }) {
  if (!git || !isolamento) return null;
  const r = await rodar(git, ['rev-parse', 'HEAD'], isolamento.pasta);
  return r.ok ? r.saida.trim() || null : null;
}

export async function commitDaWave({ isolamento, git, mensagem }) {
  const nao = (motivo, sha = null) => ({ feito: false, sha, motivo });
  if (!permitido(isolamento)) return nao(COMMIT_DO_EXECUTOR);
  if (!git) return nao('git indisponível');
  if (caiuForaDaWorktree(isolamento)) return nao(FORA_DA_WORKTREE);
  const pasta = isolamento.pasta;
  const situacao = await rodar(git, ['status', '--porcelain', '--untracked-files=normal'], pasta);
  if (!situacao.ok) return nao(primeiraLinha(situacao));
  const link = linkDeDependencias(isolamento);
  const linhas = situacao.saida.split('\n').map((l) => l.trimEnd()).filter(Boolean);
  const mudancas = linhas.filter((l) => !(link && eLinkNaoRastreado(l)));
  if (!mudancas.length) return nao('nada a commitar', await cabecaDe({ isolamento, git }));
  // The link shows up only when the ignore rules miss it (on Linux `node_modules/` does not match a
  // symlink). Excluding an ignored path makes `git add` fail, hence the condition.
  const solto = mudancas.length < linhas.length;
  const somado = await rodar(git, solto ? ['add', '-A', '--', ':/', ':(exclude)node_modules'] : ['add', '-A'], pasta);
  if (!somado.ok) return nao(primeiraLinha(somado));
  const feito = await rodar(git, ['commit', '-m', mensagem], pasta);
  if (!feito.ok) return nao(primeiraLinha(feito));
  return { feito: true, sha: await cabecaDe({ isolamento, git }), motivo: null };
}

export async function reverterPara({ isolamento, git, sha, build = null }) {
  const nao = (motivo) => ({ feita: false, confirmada: false, sha: null, motivo, build: null });
  if (!git || !permitido(isolamento)) return nao(SEM_REVERSAO);
  if (typeof sha !== 'string' || !sha || sha.startsWith('-')) return nao('sem SHA de partida para reverter');
  if (caiuForaDaWorktree(isolamento)) return nao(FORA_DA_WORKTREE);
  const pasta = isolamento.pasta;
  // The link leaves the worktree while git rewrites it, so no git command can reach the owner's node_modules.
  const link = linkDeDependencias(isolamento);
  if (link) desfazerLink(link.caminho);
  let volta;
  let limpeza = null;
  try {
    volta = await rodar(git, ['reset', '--hard', sha], pasta);
    // `:/` cleans the whole worktree even when the run works in one of its folders.
    if (volta.ok && isolamento.modo === 'worktree') limpeza = await rodar(git, ['clean', '-fd', '-e', 'node_modules', '--', ':/'], pasta);
  } finally {
    if (link && !existsSync(link.caminho)) {
      try { mkdirSync(pasta, { recursive: true }); symlinkSync(link.alvo, link.caminho, 'junction'); } catch { /* the build check below shows it */ }
    }
  }
  if (!volta.ok) return nao(primeiraLinha(volta));
  const head = await cabecaDe({ isolamento, git });
  const certo = !!head && head.toLowerCase().startsWith(sha.toLowerCase());
  let buildOk = null;
  if (build) {
    try { buildOk = !!(await build())?.ok; } catch { buildOk = false; }
  }
  const motivo = !certo ? 'o HEAD não voltou ao SHA pedido'
    : limpeza && !limpeza.ok ? `a limpeza dos arquivos novos falhou: ${primeiraLinha(limpeza)}`
      : buildOk === false ? 'o build falhou depois da reversão' : null;
  return { feita: true, confirmada: motivo === null, sha: head, motivo, build: buildOk };
}

// Paths are relative to the repository root, as git reports them.
export async function arquivosDaWave({ isolamento, git, desde }) {
  if (!git || !isolamento) return [];
  const pasta = isolamento.pasta;
  const partes = (r) => (r.ok ? r.saida.split(/[\0\n]/).map((p) => p.replace(/\r$/, '')).filter(Boolean) : []);
  const mudados = desde && !String(desde).startsWith('-') ? partes(await rodar(git, ['diff', '--name-only', '-z', desde, '--'], pasta)) : [];
  const link = linkDeDependencias(isolamento);
  const novos = partes(await rodar(git, ['status', '--porcelain', '-z', '--untracked-files=all'], pasta))
    .filter((l) => l.startsWith('?? ') && !(link && eLinkNaoRastreado(l)))
    .map((l) => l.slice(3));
  return [...new Set([...mudados, ...novos])];
}
