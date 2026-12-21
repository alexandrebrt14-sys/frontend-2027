// Runs the waves away from the owner's working tree: a git worktree on its own branch. Commit and
// revert only happen where nothing of the owner can be lost. Every git call goes through the injected
// git(args, cwd) -> { ok, saida, erro }; this module never starts a process by itself.
import { existsSync, lstatSync, mkdirSync, readlinkSync, rmdirSync, statSync, symlinkSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const AVISO_LINK = 'node_modules compartilhado com a árvore do dono: instalar pacote pelo executor altera a pasta dele; use --preparar para isolar';
const SEM_REVERSAO = 'sem reversão segura: a corrida não tem worktree própria, ou a árvore do dono não estava limpa';
const COMMIT_DO_EXECUTOR = 'árvore do dono não estava limpa: commit fica com o executor';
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

// In place, commit and revert only run when the owner chose to work in place AND the tree was clean at the
// start. A run that fell back to in place (no git, worktree refused) never rewrites the owner's tree.
const permitido = (isolamento) => isolamento?.modo === 'worktree' || (isolamento?.modo === 'no-lugar' && isolamento.escolhaDoDono === true && isolamento.limpaNaPartida === true);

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
  const noLugar = (motivo, base = null, limpaNaPartida = null, escolhaDoDono = false) => ({ modo: 'no-lugar', pasta: repo, branch: null, base, limpaNaPartida, escolhaDoDono, dependencias: null, motivo });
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
  if (isolar === false) return noLugar('isolamento desligado pelo dono', base, limpa, true);

  // `repo` may be a folder inside the repository: the run works in the same folder of the worktree.
  const prefixo = await rodar(git, ['rev-parse', '--show-prefix'], repo);
  const sub = prefixo.ok ? prefixo.saida.trim().replace(/\/$/, '') : '';
  if (sub && !(await rodar(git, ['cat-file', '-e', `${base}:${sub}`], repo)).ok) {
    return noLugar('a pasta indicada ainda não está no último commit', base, limpa);
  }
  const destino = pastaPedida ? resolve(pastaPedida) : resolve(raiz, corrida);
  const branch = `frontend-2027/${corrida}`;
  try { mkdirSync(dirname(destino), { recursive: true }); } catch { /* git reports the failure below */ }
  const criada = await rodar(git, ['worktree', 'add', destino, '-b', branch, base], repo);
  if (!criada.ok) return noLugar(primeiraLinha(criada), base, limpa);
  const pasta = sub ? join(destino, sub) : destino;
  if (limpa === false) log('A árvore do dono tem mudanças não commitadas: a corrida parte do último commit e elas ficam de fora, intactas.');

  let dependencias;
  if (preparar) {
    let ok = false;
    try { ok = !!(await shell?.(preparar, pasta))?.ok; } catch { /* reported as ok: false */ }
    dependencias = { como: 'comando', ok };
  } else {
    dependencias = ligarDependencias(repo, pasta);
  }
  return { modo: 'worktree', pasta, branch, base, limpaNaPartida: limpa, escolhaDoDono: false, dependencias, motivo: null };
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
