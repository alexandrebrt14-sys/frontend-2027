// Runs the waves away from the owner's working tree: a git worktree on its own branch. Commit and
// revert only happen where nothing of the owner can be lost. Every git call goes through the injected
// git(args, cwd) -> { ok, saida, erro }; this module never starts a process by itself.
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, rmdirSync, statSync, symlinkSync, unlinkSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { pidVivo } from '../estado.mjs';

const PREFIXO = 'frontend-2027/';
const DIAS_DE_PAUSA = 7;
// Git config key that follows the branch and says where its run folder is, without touching any tree.
const chaveDaCorrida = (branch) => `branch.${branch}.frontend2027Corrida`;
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
export async function abrirIsolamento({ repo, corrida, git, raiz = null, destino: pastaPedida = null, pastaCorrida = null, isolar = true, preparar = null, shell = null, log = () => {} }) {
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
  const branch = `${PREFIXO}${corrida}`;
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
  // The run folder is where estado.json and corrida.lock are: the cleanup of leftovers needs it.
  const pastaDaCorrida = pastaCorrida ?? (basename(destino) === 'alvo' ? dirname(destino) : null);
  if (pastaDaCorrida) await rodar(git, ['config', chaveDaCorrida(branch), resolve(pastaDaCorrida)], repo);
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

// ---------- leftovers of earlier runs: one worktree and one branch each ----------

const lerJson = (arquivo) => { try { return JSON.parse(readFileSync(arquivo, 'utf8')); } catch { return null; } };

function blocosDeWorktree(saida) {
  return saida.split(/\r?\n\r?\n/).map((bloco) => {
    const campos = {};
    for (const linha of bloco.split(/\r?\n/).filter(Boolean)) {
      const [chave, ...resto] = linha.split(' ');
      campos[chave] = resto.join(' ');
    }
    return campos;
  }).filter((c) => c.worktree);
}

// Unless the run folder is found and its state read, the state is unknown, whatever the age of the branch:
// a live run may have left no record, and a folder that is not there may sit on a disk that is offline.
const DESCONHECIDA = 'estado desconhecido';
function situacaoDaCorrida(pasta, corrida, { agora, vivo }) {
  const ausente = { estado: DESCONHECIDA, data: null, motivo: null };
  if (!pasta) return ausente;
  const lock = join(pasta, 'corrida.lock');
  // An unreadable lock is not evidence that the run is over.
  if (existsSync(lock)) {
    const dono = lerJson(lock);
    if (!dono || vivo(dono.pid)) return { estado: 'em andamento', data: null, motivo: 'corrida em andamento (corrida.lock vivo)' };
  }
  const arquivo = join(pasta, 'estado.json');
  if (!existsSync(arquivo)) return ausente;
  const salvo = lerJson(arquivo);
  if (!salvo) return { estado: 'ilegível', data: null, motivo: 'estado.json ilegível' };
  if (salvo.corrida !== corrida) return ausente;
  const quando = statSync(arquivo).mtime;
  const data = quando.toISOString();
  if (salvo.estado === 'concluida') return { estado: 'concluida', data, motivo: null };
  if (salvo.estado !== 'pausada') return { estado: String(salvo.estado), data, motivo: 'corrida interrompida, sem conclusão nem pausa gravada' };
  const antiga = agora.getTime() - quando.getTime() > DIAS_DE_PAUSA * 86400000;
  return { estado: 'pausada', data, motivo: antiga ? null : `pausada há ${DIAS_DE_PAUSA} dias ou menos` };
}

// Links inside a worktree that git does not track (the shared node_modules junction above all). Git on
// Windows walks into a junction when it removes a worktree, so they leave first. Links are never followed.
function linksSoltos(raiz, rastreados) {
  const achados = [];
  const andar = (pasta) => {
    for (const item of readdirSync(pasta, { withFileTypes: true })) {
      const caminho = join(pasta, item.name);
      if (item.isSymbolicLink()) {
        if (!rastreados.has(relative(raiz, caminho).replaceAll('\\', '/'))) achados.push({ caminho, alvo: readlinkSync(caminho) });
      } else if (item.isDirectory()) andar(caminho);
    }
  };
  andar(raiz);
  return achados;
}

async function mudancaPendente(git, caminho) {
  const r = await rodar(git, ['status', '--porcelain', '--untracked-files=normal'], caminho);
  if (!r.ok) return `não foi possível ler a worktree: ${primeiraLinha(r)}`;
  const linhas = r.saida.split('\n').map((l) => l.trimEnd()).filter(Boolean);
  const soLink = (l) => {
    if (!eLinkNaoRastreado(l)) return false;
    try { return lstatSync(join(caminho, l.slice(3).replace(/^"|"$/g, '').replace(/\/$/, ''))).isSymbolicLink(); } catch { return false; }
  };
  return linhas.some((l) => !soLink(l)) ? 'há mudança não commitada' : null;
}

// Read only. Every worktree and branch of this orchestrator (prefix `frontend-2027/`), except the main
// worktree; `motivo` null means it can be removed.
export async function listarRestos({ repo, git, agora = new Date(), vivo = pidVivo, incluirDesconhecidas = false, descartarTrabalho = false, somente = null }) {
  const lista = await rodar(git, ['worktree', 'list', '--porcelain'], repo);
  if (!lista.ok) return { ok: false, motivo: primeiraLinha(lista), restos: [] };
  const [principal, ...outras] = blocosDeWorktree(lista.saida);
  const nomes = await rodar(git, ['for-each-ref', '--format=%(refname:short)', `refs/heads/${PREFIXO}`], repo);
  if (!nomes.ok) return { ok: false, motivo: primeiraLinha(nomes), restos: [] };
  const daBranch = (b) => (b.branch ?? '').replace(/^refs\/heads\//, '');
  const nossas = outras.filter((b) => daBranch(b).startsWith(PREFIXO));
  const soltas = nomes.saida.split('\n').map((l) => l.trim())
    .filter((n) => n.startsWith(PREFIXO) && n !== daBranch(principal ?? {}) && !nossas.some((b) => daBranch(b) === n));
  const restos = [];
  for (const bloco of [...nossas, ...soltas.map((n) => ({ branch: `refs/heads/${n}` }))].filter((b) => !somente || daBranch(b) === somente)) {
    const branch = daBranch(bloco);
    const caminho = bloco.worktree ? resolve(bloco.worktree) : null;
    const registrada = (await rodar(git, ['config', '--get', chaveDaCorrida(branch)], repo)).saida.trim();
    // Without the record, the default place (`<run folder>/alvo`) still tells, when the state is there.
    const padrao = caminho && basename(caminho) === 'alvo' && ['estado.json', 'corrida.lock'].some((a) => existsSync(join(dirname(caminho), a))) ? dirname(caminho) : null;
    const situacao = situacaoDaCorrida(registrada || padrao, branch.slice(PREFIXO.length), { agora, vivo });
    let { motivo, data } = situacao;
    const desconhecida = situacao.estado === DESCONHECIDA;
    if (!motivo && desconhecida && !incluirDesconhecidas) motivo = 'estado desconhecido, mantida';
    if (!motivo && 'locked' in bloco) motivo = 'worktree bloqueada pelo git';
    if (!motivo && caminho && existsSync(caminho)) motivo = await mudancaPendente(git, caminho);
    if (!data) data = (await rodar(git, ['log', '-1', '--format=%cI', `refs/heads/${branch}`], repo)).saida.trim() || null;
    // Another run branch does not count as keeping the work: it may leave in the same cleanup.
    const conta = await rodar(git, ['rev-list', '--count', `refs/heads/${branch}`, '--not', `--exclude=${PREFIXO}*`, '--branches'], repo);
    const commitsSoNela = conta.ok ? Number(conta.saida.trim()) : null;
    if (!motivo && desconhecida && commitsSoNela !== 0 && !descartarTrabalho) motivo = 'estado desconhecido e commits que só ela tem';
    const sha = (await rodar(git, ['rev-parse', '--verify', `refs/heads/${branch}`], repo)).saida.trim() || null;
    restos.push({ branch, caminho, estado: situacao.estado, data, sha, commitsSoNela, motivo });
  }
  return { ok: true, motivo: null, restos };
}

async function removerWorktree(git, repo, caminho) {
  let links = [];
  if (existsSync(caminho)) {
    const rastreados = await rodar(git, ['ls-files', '-z'], caminho);
    if (!rastreados.ok) return primeiraLinha(rastreados);
    try {
      links = linksSoltos(caminho, new Set(rastreados.saida.split('\0')));
      for (const l of links) desfazerLink(l.caminho);
    } catch (e) { return `não foi possível desfazer os links da worktree: ${e.message}`; }
  }
  const r = await rodar(git, ['worktree', 'remove', caminho], repo);
  if (r.ok) return null;
  for (const l of links) { try { symlinkSync(l.alvo, l.caminho, 'junction'); } catch { /* the failure below is what matters */ } }
  return primeiraLinha(r);
}

// Without `sim` nothing is touched. Branches stay unless `comBranches`, and a branch holding commits that
// no other branch has also needs `descartarTrabalho`.
export async function limparRestos({ repo, git, sim = false, comBranches = false, descartarTrabalho = false, incluirDesconhecidas = false, agora, vivo }) {
  const opcoes = { repo, git, agora, vivo, incluirDesconhecidas, descartarTrabalho };
  const achado = await listarRestos(opcoes);
  const restos = [];
  for (const r of achado.restos) {
    const item = { ...r, worktreeRemovida: false, branchRemovida: false };
    restos.push(item);
    if (!sim || r.motivo) continue;
    // Read again right before removing: a paused run may have been resumed while the others were examined.
    const agoraMesmo = (await listarRestos({ ...opcoes, somente: r.branch })).restos[0];
    if (!agoraMesmo || agoraMesmo.motivo || ['caminho', 'estado', 'data', 'sha'].some((c) => agoraMesmo[c] !== r[c])) {
      item.motivo = `mudou desde a listagem${agoraMesmo?.motivo ? ` (${agoraMesmo.motivo})` : ''}`;
      continue;
    }
    if (r.caminho) {
      const falha = await removerWorktree(git, repo, r.caminho);
      if (falha) { item.motivo = falha; continue; }
      item.worktreeRemovida = true;
    }
    if (comBranches && r.sha && (r.commitsSoNela === 0 || descartarTrabalho)) {
      // Fails when the tip moved since the listing.
      const apagada = await rodar(git, ['update-ref', '-d', `refs/heads/${r.branch}`, r.sha], repo);
      item.branchRemovida = apagada.ok;
      if (apagada.ok) await rodar(git, ['config', '--remove-section', `branch.${r.branch}`], repo);
      else item.motivo = primeiraLinha(apagada);
    }
  }
  return { ok: achado.ok, motivo: achado.motivo, sim, comBranches, descartarTrabalho, incluirDesconhecidas, restos };
}
