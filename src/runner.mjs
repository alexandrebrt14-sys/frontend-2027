// Process side of the evolution loop: the command line of each agent, asynchronous execution with a
// deadline that ends the whole process tree, and the reading of the structured output of the agent CLIs.
// Nothing here knows about waves; runEvolution receives the runner by parameter.
import { spawn, spawnSync } from 'node:child_process';
import { accessSync, constants, statSync } from 'node:fs';
import { delimiter, extname, join, resolve } from 'node:path';

// Protect the machine (memory counts as cost): three hours per agent call and 64 MB of output, with no
// CLI option to raise either one.
export const TIMEOUT_AGENTE_MS = 3 * 60 * 60 * 1000;
export const TIMEOUT_SHELL_MS = 60 * 60 * 1000;
export const MAX_BUFFER = 64 * 1024 * 1024;

const WINDOWS = process.platform === 'win32';
const ESPERA_SIGKILL_MS = 2000;
// How long the pipes may stay open after the process itself has ended (a leftover child holding them).
const FOLGA_DOS_CANOS_MS = 2000;

// ---------- command lines ----------

export function comandoDoAgente(agente, repo, { leitura = false, modelo = null, tetoUsd = null, permitidos = null } = {}) {
  if (agente === 'claude') {
    const args = ['-p', '--permission-mode', leitura ? 'plan' : 'acceptEdits', '--output-format', 'json',
      ...(modelo ? ['--model', modelo] : []), ...(tetoUsd ? ['--max-budget-usd', String(tetoUsd)] : []),
      // The owner's list, fixed before the target repository is read. Only the writing mode takes it.
      ...(!leitura && permitidos?.length ? ['--allowedTools', ...permitidos] : [])];
    return { comando: 'claude', args, cwd: repo };
  }
  if (agente === 'codex') {
    const args = ['exec', '-C', repo, '-s', leitura ? 'read-only' : 'workspace-write', '--json', ...(modelo ? ['-m', modelo] : []), '-'];
    return { comando: 'codex', args, cwd: repo };
  }
  throw new Error(`Agente desconhecido: ${agente} (use claude ou codex)`);
}

export const AGENTES = {
  claude: (repo, o) => comandoDoAgente('claude', repo, o),
  codex: (repo, o) => comandoDoAgente('codex', repo, o),
};
// Read-only mode of each agent, for the optional reviewer: "Quem escreve não corrige a própria prova".
export const LEITORES = {
  claude: (repo, o) => comandoDoAgente('claude', repo, { ...o, leitura: true }),
  codex: (repo, o) => comandoDoAgente('codex', repo, { ...o, leitura: true }),
};

// ---------- execution ----------

// Windows variable names are case-insensitive, but a copied env object is not.
const variavel = (env, nome) => {
  if (!WINDOWS) return env[nome];
  const chave = Object.keys(env).find((k) => k.toUpperCase() === nome);
  return chave === undefined ? undefined : env[chave];
};

const executavel = (caminho) => {
  try {
    if (!statSync(caminho).isFile()) return false;
    if (!WINDOWS) accessSync(caminho, constants.X_OK);
    return true;
  } catch { return false; }
};

// PATH lookup, with PATHEXT on Windows: an extensionless file there is a POSIX script, not a program.
function resolverComando(comando, env, cwd) {
  const extensoes = WINDOWS ? (variavel(env, 'PATHEXT') || '.COM;.EXE;.BAT;.CMD').split(';').filter(Boolean) : [];
  const jaTem = extensoes.some((e) => e.toLowerCase() === extname(comando).toLowerCase());
  const sufixos = !WINDOWS || jaTem ? [''] : extensoes.map((e) => e.toLowerCase());
  const comCaminho = comando.includes('/') || (WINDOWS && comando.includes('\\'));
  const pastas = comCaminho ? [''] : (variavel(env, 'PATH') ?? '').split(delimiter).filter(Boolean).map((p) => p.replace(/^"(.*)"$/, '$1'));
  for (const p of pastas) {
    for (const s of sufixos) {
      const candidato = resolve(cwd ?? process.cwd(), p ? join(p, comando + s) : comando + s);
      if (executavel(candidato)) return candidato;
    }
  }
  return null;
}

// Quoting for a batch file. The text is parsed twice by cmd.exe (the /c line, then `%*` inside the
// file) and once by the C runtime of the final program. A quote is written as "" (not \") so cmd never
// leaves its quoted state and & | < > ^ stay literal; %cd:~,% expands to nothing and keeps a % from
// opening a variable reference. Backslashes are doubled only before a quote.
const citarParaCmd = (valor) => `"${String(valor)
  .replace(/(\\*)"/g, '$1$1""')
  .replace(/(\\+)$/, '$1$1')
  .replace(/%/g, '%%cd:~,%')}"`;

function prepararLancamento(comando, args, { cwd, env, shell }) {
  if (shell) return { arquivo: comando, args: [], opcoes: { shell: true } };
  const caminho = resolverComando(comando, env, cwd);
  if (!caminho) return { erro: `Comando não encontrado: ${comando}` };
  if (!WINDOWS || !/\.(cmd|bat)$/i.test(caminho)) return { arquivo: caminho, args, opcoes: {} };
  if ([caminho, ...args].some((a) => /[\r\n\0]/.test(String(a)))) return { erro: `Argumento com quebra de linha não pode ser passado a ${comando} (arquivo .cmd ou .bat)` };
  const linha = [caminho, ...args].map(citarParaCmd).join(' ');
  return { arquivo: variavel(env, 'COMSPEC') || 'cmd.exe', args: ['/d', '/v:off', '/s', '/c', `"${linha}"`], opcoes: { windowsVerbatimArguments: true } };
}

// Keeps the last `teto` bytes of a stream.
function caudaDe(teto) {
  const partes = [];
  let total = 0;
  return {
    somar(parte) {
      partes.push(parte);
      total += parte.length;
      while (partes.length > 1 && total - partes[0].length >= teto) total -= partes.shift().length;
    },
    texto() {
      const tudo = Buffer.concat(partes);
      return tudo.subarray(Math.max(0, tudo.length - teto)).toString('utf8');
    },
  };
}

// POSIX children lead their own process group, so a Ctrl+C on the terminal no longer reaches them:
// forward the signals while any of them is alive. Windows console children get it directly.
const vivos = new Set();
const SINAIS = ['SIGINT', 'SIGTERM', 'SIGHUP'];
const repassadores = new Map(SINAIS.map((sinal) => [sinal, () => {
  for (const pid of vivos) { try { process.kill(-pid, 'SIGKILL'); } catch { /* already gone */ } }
  desligarRepasse();
  if (process.listenerCount(sinal) === 0) process.kill(process.pid, sinal);
}]));
function desligarRepasse() { for (const [sinal, f] of repassadores) process.removeListener(sinal, f); }
function acompanhar(pid) {
  if (WINDOWS || !pid) return;
  if (vivos.size === 0) for (const [sinal, f] of repassadores) process.on(sinal, f);
  vivos.add(pid);
}
function largar(pid) {
  if (WINDOWS || !vivos.delete(pid)) return;
  if (vivos.size === 0) desligarRepasse();
}

export function encerrarArvore(pid) {
  if (!Number.isInteger(pid) || pid <= 1 || pid === process.pid) return false;
  if (WINDOWS) {
    const taskkill = join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'taskkill.exe');
    return spawnSync(taskkill, ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true }).status === 0;
  }
  // SIGKILL at once: after a deadline there is nothing to save, and a grace period would let a process
  // that ignores SIGTERM keep writing while the orchestrator already moved on.
  try { process.kill(-pid, 'SIGKILL'); } catch { return false; }
  return true;
}

// What a previous run left alive, after the orchestrator itself was killed (a closed terminal). The pid
// on record is the process the runner started; on Windows that is often a cmd.exe wrapper of a .cmd
// shim, which dies with the orchestrator and leaves the real agent as an orphan that `taskkill /T` no
// longer reaches. So: end the recorded process tree when it is alive, then every process whose parent
// is that pid and that was created since the recorded start (the creation date guards a reused pid).
// POSIX: the agent leads its own process group, which outlives the leader, so the group is killed.
// Returns the pids it asked to end.
export function encerrarRestos(pid, desde = null) {
  if (!Number.isInteger(pid) || pid <= 1 || pid === process.pid) return [];
  if (!WINDOWS) {
    try { process.kill(-pid, 'SIGKILL'); return [pid]; } catch { return []; }
  }
  const encerrados = [];
  if (encerrarArvore(pid)) encerrados.push(pid);
  const r = spawnSync(POWERSHELL(), argumentosDaConsulta(pid), { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  for (const n of filhosCriadosDesde(r.stdout, desde)) if (encerrarArvore(n)) encerrados.push(n);
  return encerrados;
}

const POWERSHELL = () => join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
const argumentosDaConsulta = (pid) => ['-NoProfile', '-NonInteractive', '-Command',
  `Get-CimInstance Win32_Process -Filter 'ParentProcessId=${pid}' | ForEach-Object { '{0} {1}' -f $_.ProcessId, $_.CreationDate.ToUniversalTime().ToString('o') }`];
// Lines "<pid> <creation date>": only processes created since `desde` (a reused parent pid has older children).
function filhosCriadosDesde(saida, desde) {
  const inicio = desde ? Date.parse(desde) - 5000 : null;
  const pids = [];
  for (const linha of String(saida ?? '').split(/\r?\n/)) {
    const [filho, criado] = linha.trim().split(' ');
    const n = Number(filho);
    if (!Number.isInteger(n) || n <= 1 || n === process.pid) continue;
    if (inicio !== null && !(Date.parse(criado) >= inicio)) continue;
    pids.push(n);
  }
  return pids;
}

// The same second pass after a deadline, without holding the caller: the query takes a few seconds on
// Windows, and the tree itself is already dead when it starts.
function encerrarRestosDepois(pid, desde) {
  if (!WINDOWS || !Number.isInteger(pid) || pid <= 1) return;
  try {
    const consulta = spawn(POWERSHELL(), argumentosDaConsulta(pid), { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
    let saida = '';
    consulta.stdout.on('data', (d) => { saida += d; });
    consulta.on('error', () => {});
    consulta.on('close', () => { for (const n of filhosCriadosDesde(saida, desde)) encerrarArvore(n); });
  } catch { /* best effort: the first pass already ended the tree */ }
}

export async function executar({ comando, args = [], cwd, input = '', env = process.env, timeoutMs = TIMEOUT_AGENTE_MS, maxBuffer = MAX_BUFFER, shell = false, aoIniciar = null }) {
  const inicio = Date.now();
  const falha = (erro) => ({ ok: false, codigo: null, sinal: null, estourouPrazo: false, saida: '', erro, ms: Date.now() - inicio, pid: null });
  let filho;
  try {
    const l = prepararLancamento(comando, args, { cwd, env, shell });
    if (l.erro) return falha(l.erro);
    filho = spawn(l.arquivo, l.args, { cwd, env, windowsHide: true, detached: !WINDOWS, ...l.opcoes });
  } catch (e) {
    return falha(`Não foi possível iniciar ${comando}: ${e.message}`);
  }
  return new Promise((entregar) => {
    const saida = caudaDe(maxBuffer);
    const erro = caudaDe(maxBuffer);
    let estourouPrazo = false;
    let codigo = null;
    let sinal = null;
    let erroDeInicio = null;
    let folga = null;
    let terminou = false;
    const fim = () => {
      if (terminou) return;
      terminou = true;
      clearTimeout(prazo);
      clearTimeout(folga);
      largar(filho.pid);
      filho.stdin?.destroy();
      filho.stdout?.destroy();
      filho.stderr?.destroy();
      let texto = erro.texto();
      if (erroDeInicio) texto = `Não foi possível iniciar ${comando}: ${erroDeInicio.message}`;
      if (estourouPrazo) texto = `${texto}${texto && !texto.endsWith('\n') ? '\n' : ''}Prazo de ${timeoutMs} ms esgotado: o processo foi encerrado.`;
      entregar({ ok: codigo === 0 && !estourouPrazo && !erroDeInicio, codigo, sinal, estourouPrazo, saida: saida.texto(), erro: texto, ms: Date.now() - inicio, pid: filho.pid ?? null });
    };
    const aguardarCanos = () => { folga ??= setTimeout(fim, FOLGA_DOS_CANOS_MS); };
    const prazo = setTimeout(() => {
      estourouPrazo = true;
      if (!encerrarArvore(filho.pid)) filho.kill('SIGKILL');
      // taskkill works on a snapshot: a child created while the tree was dying escapes it. With the parent
      // dead nothing new can be born, so a second pass by parent pid closes the gap.
      encerrarRestosDepois(filho.pid, new Date(inicio).toISOString());
      // POSIX needs the SIGKILL turn to happen before giving up on the pipes.
      folga ??= setTimeout(fim, ESPERA_SIGKILL_MS + FOLGA_DOS_CANOS_MS);
    }, timeoutMs);
    acompanhar(filho.pid);
    // The caller records the pid before the call ends, so a resumed run can end a previous agent by PID.
    if (aoIniciar && filho.pid) { try { aoIniciar(filho.pid); } catch { /* a recording failure never stops the call */ } }
    filho.stdout?.on('data', (d) => saida.somar(d));
    filho.stderr?.on('data', (d) => erro.somar(d));
    // A process that ends without reading its input must not take the orchestrator down (EPIPE).
    filho.stdin?.on('error', () => {});
    filho.on('error', (e) => { erroDeInicio = e; if (filho.pid === undefined) fim(); });
    filho.on('exit', (c, s) => { codigo = c; sinal = s; clearTimeout(prazo); aguardarCanos(); });
    filho.on('close', (c, s) => { if (!erroDeInicio) { codigo = c; sinal = s; } fim(); });
    filho.stdin?.end(input);
  });
}

// A command that stays alive (the owner's local server) until `parar()`, which ends its whole tree by pid.
export function iniciarProcesso({ comando, cwd, env = process.env }) {
  const desde = new Date().toISOString();
  const filho = spawn(comando, { cwd, env, shell: true, windowsHide: true, detached: !WINDOWS, stdio: 'ignore' });
  let terminou = false;
  const saida = new Promise((ok) => {
    const fim = () => { terminou = true; ok(); };
    filho.on('error', fim);
    filho.on('exit', fim);
  });
  acompanhar(filho.pid);
  return {
    pid: filho.pid ?? null,
    terminou: () => terminou,
    // Resolves once the started process is gone (POSIX only signals the group), never waiting more than 5 s.
    async parar() {
      largar(filho.pid);
      if (!filho.pid) return;
      // A wrapper that already ended may have left the server behind: then look for it by parent pid.
      if (terminou) encerrarRestos(filho.pid, desde);
      else if (!encerrarArvore(filho.pid)) filho.kill('SIGKILL');
      let prazo;
      await Promise.race([saida, new Promise((ok) => { prazo = setTimeout(ok, ESPERA_SIGKILL_MS + FOLGA_DOS_CANOS_MS + 1000); })]);
      clearTimeout(prazo);
    },
  };
}

// ---------- structured output of the agent CLIs ----------

const numero = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const objeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const tentarJson = (texto) => { try { const v = JSON.parse(texto); return objeto(v) ? v : null; } catch { return null; } };
const usoOuNulo = (uso) => (Object.values(uso).some((v) => v !== null) ? uso : null);
const semJson = (texto) => ({ texto, erroDeclarado: null, uso: null, custoUsd: null, modelo: null, turnos: null, negadas: null, mensagem: null });

// A session may also bill a small helper model: the main one is the entry that cost or wrote the most.
function modeloPrincipal(modelUsage) {
  if (!objeto(modelUsage)) return null;
  const peso = (u) => (objeto(u) ? numero(u.costUSD) ?? numero(u.outputTokens) ?? numero(u.output_tokens) ?? 0 : 0);
  return Object.entries(modelUsage).sort((a, b) => peso(b[1]) - peso(a[1]))[0]?.[0] ?? null;
}

function lerClaude(bruto) {
  const linhas = bruto.split('\n').map((l) => l.trim()).filter((l) => l.startsWith('{'));
  const j = tentarJson(bruto.trim()) ?? linhas.reverse().map(tentarJson).find((o) => o?.type === 'result') ?? null;
  if (!j || !(j.type === 'result' || 'result' in j || 'is_error' in j)) return semJson(bruto);
  const texto = typeof j.result === 'string' ? j.result : '';
  const erroDeclarado = typeof j.is_error === 'boolean' ? j.is_error : null;
  const u = objeto(j.usage) ? j.usage : {};
  return {
    texto,
    erroDeclarado,
    uso: usoOuNulo({ entrada: numero(u.input_tokens), cacheLido: numero(u.cache_read_input_tokens), cacheGravado: numero(u.cache_creation_input_tokens), saida: numero(u.output_tokens) }),
    custoUsd: numero(j.total_cost_usd),
    modelo: modeloPrincipal(j.modelUsage),
    turnos: numero(j.num_turns),
    negadas: Array.isArray(j.permission_denials) ? j.permission_denials.length : null,
    // `subtype` says "success" even on API failures, so it only names the error when nothing else does.
    mensagem: erroDeclarado ? texto || (Array.isArray(j.errors) ? j.errors.join('; ') : '') || `erro declarado pelo claude (${j.subtype ?? 'sem detalhe'})` : null,
  };
}

function lerCodex(bruto) {
  const eventos = bruto.split('\n').map((l) => tentarJson(l.trim())).filter((e) => typeof e?.type === 'string');
  if (!eventos.length) return semJson(bruto);
  const falhas = eventos.filter((e) => e.type === 'turn.failed' || e.type === 'error');
  const completos = eventos.filter((e) => e.type === 'turn.completed');
  const somar = (campo) => {
    const valores = completos.map((e) => numero(e.usage?.[campo])).filter((v) => v !== null);
    return valores.length ? valores.reduce((a, b) => a + b, 0) : null;
  };
  const resposta = eventos.filter((e) => e.type === 'item.completed' && e.item?.type === 'agent_message').at(-1);
  const ultima = falhas.at(-1);
  return {
    texto: typeof resposta?.item.text === 'string' ? resposta.item.text : '',
    erroDeclarado: falhas.length ? true : completos.length ? false : null,
    uso: usoOuNulo({ entrada: somar('input_tokens'), cacheLido: somar('cached_input_tokens'), cacheGravado: null, saida: somar('output_tokens') }),
    custoUsd: null,
    modelo: null,
    turnos: null,
    negadas: null,
    mensagem: ultima ? String(ultima.error?.message ?? ultima.message ?? 'erro declarado pelo codex') : null,
  };
}

const analisar = (agente, stdout) => {
  const bruto = String(stdout ?? '');
  if (agente === 'claude') return lerClaude(bruto);
  if (agente === 'codex') return lerCodex(bruto);
  return semJson(bruto);
};

export function lerSaidaDoAgente(agente, stdout) {
  const { mensagem, ...saida } = analisar(agente, stdout);
  return saida;
}

// ---------- runner ----------

// Inherited variables that would point git at another repository, work tree or index than the folder
// the command runs in (a run started from a git hook or script inherits them).
const REDIRECIONAM_O_GIT = ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR', 'GIT_OBJECT_DIRECTORY', 'GIT_NAMESPACE', 'GIT_ALTERNATE_OBJECT_DIRECTORIES'];

// Deploy credentials the executor and the build never need: publishing is the orchestrator's step, by the
// owner's command. A text planted in the target repository or in a build log cannot publish with a token
// that is not in the environment.
export const SEGREDOS_DA_PUBLICACAO = ['VERCEL_TOKEN', 'CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_API_KEY', 'NETLIFY_AUTH_TOKEN', 'FIREBASE_TOKEN', 'FLY_API_TOKEN', 'RENDER_API_KEY', 'SUPABASE_ACCESS_TOKEN', 'AWS_SECRET_ACCESS_KEY', 'AWS_SESSION_TOKEN'];
// A fixed list never keeps up with every provider: any name that looks like a credential leaves too.
const PARECE_SEGREDO = /TOKEN|SECRET|SEGREDO|PASSWORD|PASSWD|SENHA|API_?KEY|ACCESS_?KEY|PRIVATE_?KEY|CHAVE|CREDENTIAL|CREDENCIA/i;
// What the agent CLI itself needs to talk to its own provider stays.
export const CHAVES_DO_AGENTE = ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'CLAUDE_CODE_OAUTH_TOKEN', 'OPENAI_API_KEY', 'CODEX_API_KEY'];
const semVariaveis = (env, nomes) => { const fora = new Set(nomes.map((n) => String(n).toUpperCase())); return Object.fromEntries(Object.entries(env).filter(([nome]) => !fora.has(nome.toUpperCase()))); };

// Names (never values) of what the executor, the build and git run without, and of what looked like a
// credential and stayed.
export function ambienteDoExecutor(env, { segredos = [], manter = [] } = {}) {
  const fica = new Set([...CHAVES_DO_AGENTE, ...manter].map((n) => String(n).toUpperCase()));
  const sai = new Set([...SEGREDOS_DA_PUBLICACAO, ...segredos].map((n) => String(n).toUpperCase()));
  const retiradas = [];
  const mantidas = [];
  const limpo = {};
  for (const [nome, valor] of Object.entries(env)) {
    const chave = nome.toUpperCase();
    const suspeita = sai.has(chave) || PARECE_SEGREDO.test(nome);
    // An explicit name in `segredos` wins over `manter`; the pattern alone does not.
    if (sai.has(chave) && !manter.some((m) => String(m).toUpperCase() === chave) ? true : suspeita && !fica.has(chave)) { retiradas.push(nome); continue; }
    if (suspeita) mantidas.push(nome);
    limpo[nome] = valor;
  }
  return { env: limpo, retiradas: retiradas.sort(), mantidas: mantidas.sort() };
}

export function criarRunner({ modelo = null, tetoUsd = null, env = process.env, git = 'git', permitidos = null, segredos = [], manter = [] } = {}) {
  const ambiente = ambienteDoExecutor(env, { segredos, manter });
  const envDoExecutor = ambiente.env;
  // Hooks of the target repository run inside git: they get the executor's environment, never the owner's.
  const envDoGit = semVariaveis(envDoExecutor, REDIRECIONAM_O_GIT);
  // A call may bring its own model (the readers do); `modelo: null` there means the agent's default.
  const chamar = async (agente, prompt, repo, leitura, { aoIniciar = null, modelo: doLeitor } = {}) => {
    const usado = doLeitor === undefined ? modelo : doLeitor;
    const c = comandoDoAgente(agente, repo, { leitura, modelo: usado, tetoUsd, permitidos });
    const p = await executar({ ...c, input: prompt, env: envDoExecutor, timeoutMs: TIMEOUT_AGENTE_MS, aoIniciar });
    const lido = analisar(agente, p.saida);
    const erro = p.erro.slice(-2000);
    return {
      // claude -p --output-format json always ends with a result object: without it (or with is_error) the
      // call did not finish, whatever the exit code says. The success shape of codex --json is not proven
      // yet, so there only a declared failure counts.
      ok: p.ok && (agente === 'claude' ? lido.erroDeclarado === false : lido.erroDeclarado !== true),
      saida: lido.texto.slice(-4000),
      erro: lido.erroDeclarado === true ? [lido.mensagem.slice(0, 1000), erro].filter(Boolean).join('\n')
        : agente === 'claude' && p.ok && lido.erroDeclarado === null ? ['O claude terminou sem o JSON de resultado.', erro].filter(Boolean).join('\n') : erro,
      codigo: p.codigo,
      estourouPrazo: p.estourouPrazo,
      ms: p.ms,
      uso: lido.uso,
      custoUsd: lido.custoUsd,
      modelo: lido.modelo ?? usado,
      turnos: lido.turnos,
      negadas: lido.negadas,
    };
  };
  return {
    agente: (agente, prompt, repo, opcoes) => chamar(agente, prompt, repo, false, opcoes),
    leitor: (agente, prompt, repo, opcoes) => chamar(agente, prompt, repo, true, opcoes),
    // `completo` is for the owner's own commands that publish or install (preview, production, --preparar):
    // they get the whole environment. Build and anything else run without the deploy credentials.
    async shell(comando, repo, { completo = false } = {}) {
      const p = await executar({ comando, cwd: repo, env: completo ? env : envDoExecutor, timeoutMs: TIMEOUT_SHELL_MS, shell: true });
      return { ok: p.ok, saida: p.saida.slice(-3000), erro: p.erro.slice(-2000), codigo: p.codigo, estourouPrazo: p.estourouPrazo, ms: p.ms };
    },
    // The owner's local server: same environment as the build, without the deploy credentials.
    iniciar: (comando, repo) => iniciarProcesso({ comando, cwd: repo, env: envDoExecutor }),
    async git(args, cwd) {
      const p = await executar({ comando: git, args, cwd, env: envDoGit, timeoutMs: TIMEOUT_SHELL_MS });
      return { ok: p.ok, saida: p.saida, erro: p.erro, codigo: p.codigo };
    },
    esperar: (ms) => new Promise((ok) => setTimeout(ok, ms)),
    buscar: async (url) => (await fetch(url, { redirect: 'follow' })).text(),
    ambiente: { retiradas: ambiente.retiradas, mantidas: ambiente.mantidas },
  };
}

export const runnerPadrao = criarRunner();
