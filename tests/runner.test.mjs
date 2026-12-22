// Runner: real processes with process.execPath and temporary scripts; no network and no agent CLI.
import { test } from 'node:test';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync, chmodSync } from 'node:fs';
import { join, delimiter } from 'node:path';
import { tmpdir } from 'node:os';
import { comandoDoAgente, AGENTES, LEITORES, executar, encerrarArvore, lerSaidaDoAgente, criarRunner, runnerPadrao, TIMEOUT_AGENTE_MS, TIMEOUT_SHELL_MS, MAX_BUFFER, encerrarRestos } from '../src/runner.mjs';
import { lento } from './apoio/lento.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'runner-'));
const script = (pasta, nome, codigo) => { const arquivo = join(pasta, nome); writeFileSync(arquivo, codigo); return arquivo; };
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
const no = (args, opcoes = {}) => executar({ comando: process.execPath, args, timeoutMs: 30000, ...opcoes });
const comPath = (pasta) => ({ ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k.toUpperCase() !== 'PATH')), PATH: [pasta, process.env.PATH].join(delimiter) });
// Ends only the process the test itself opened, by the PID it wrote down.
const matar = (arquivoPid) => { try { process.kill(Number(readFileSync(arquivoPid, 'utf8')), 'SIGKILL'); } catch { /* already gone */ } };

const CLAUDE_OK = {
  type: 'result', subtype: 'success', is_error: false, result: 'wave entregue', total_cost_usd: 0.42, duration_ms: 1000, num_turns: 7,
  usage: { input_tokens: 10, cache_creation_input_tokens: 20, cache_read_input_tokens: 30, output_tokens: 40 },
  modelUsage: { 'claude-opus-5-6': {}, 'claude-haiku-5-5': {} }, permission_denials: [{}, {}],
};
const jsonl = (...eventos) => eventos.map((e) => JSON.stringify(e)).join('\n');

test('claude: sucesso traz texto, uso, custo, modelo, turnos e negadas', () => {
  assert.deepEqual(lerSaidaDoAgente('claude', JSON.stringify(CLAUDE_OK)), {
    texto: 'wave entregue', erroDeclarado: false, uso: { entrada: 10, cacheLido: 30, cacheGravado: 20, saida: 40 }, custoUsd: 0.42, modelo: 'claude-opus-5-6', turnos: 7, negadas: 2,
  });
});

test('claude: is_error true com subtype success é erro', () => {
  const r = lerSaidaDoAgente('claude', `aviso solto\n${JSON.stringify({ type: 'result', subtype: 'success', is_error: true, result: 'API Error: limit' })}\n`);
  assert.equal(r.erroDeclarado, true);
  assert.equal(r.texto, 'API Error: limit');
});

test('claude: campos ausentes ficam null, nunca zero; sem JSON volta o stdout cru', () => {
  assert.deepEqual(lerSaidaDoAgente('claude', '{"type":"result"}'), { texto: '', erroDeclarado: null, uso: null, custoUsd: null, modelo: null, turnos: null, negadas: null });
  assert.deepEqual(lerSaidaDoAgente('claude', '{"is_error":false,"usage":{"output_tokens":0}}').uso, { entrada: null, cacheLido: null, cacheGravado: null, saida: 0 });
  for (const cru of ['{"type":"result", cortado', 'texto comum', '', '[1,2]', '{"outra":1}']) {
    for (const agente of ['claude', 'codex']) {
      const r = lerSaidaDoAgente(agente, cru);
      assert.deepEqual({ texto: r.texto, erroDeclarado: r.erroDeclarado, uso: r.uso, custoUsd: r.custoUsd }, { texto: cru, erroDeclarado: null, uso: null, custoUsd: null }, `${agente}: ${cru}`);
    }
  }
  assert.equal(lerSaidaDoAgente('claude', undefined).texto, '');
});

test('codex: falha de modelo declara erro; sucesso soma o uso dos turnos e pega a última mensagem', () => {
  const falha = lerSaidaDoAgente('codex', jsonl({ type: 'thread.started' }, { type: 'turn.started' }, { type: 'item.completed', item: { type: 'error', message: 'x' } }, { type: 'error', message: 'model not found' }, { type: 'turn.failed', error: { message: 'model not found' } }));
  assert.deepEqual({ erroDeclarado: falha.erroDeclarado, uso: falha.uso, custoUsd: falha.custoUsd }, { erroDeclarado: true, uso: null, custoUsd: null });
  const ok = lerSaidaDoAgente('codex', jsonl(
    { type: 'item.completed', item: { type: 'agent_message', text: 'primeira' } },
    { type: 'turn.completed', usage: { input_tokens: 5, cached_input_tokens: 2, output_tokens: 3 } },
    { type: 'item.completed', item: { type: 'agent_message', text: 'final' } },
    { type: 'turn.completed', usage: { input_tokens: 7, output_tokens: 1 } },
  ) + '\nlinha cortada {');
  assert.deepEqual(ok, { texto: 'final', erroDeclarado: false, uso: { entrada: 12, cacheLido: 2, cacheGravado: null, saida: 4 }, custoUsd: null, modelo: null, turnos: null, negadas: null });
  assert.equal(lerSaidaDoAgente('codex', jsonl({ type: 'turn.started' })).erroDeclarado, null);
});

test('comando de cada agente: escrita, leitura, modelo e teto', () => {
  assert.deepEqual(comandoDoAgente('claude', 'r'), { comando: 'claude', args: ['-p', '--permission-mode', 'acceptEdits', '--output-format', 'json'], cwd: 'r' });
  assert.deepEqual(comandoDoAgente('claude', 'r', { leitura: true, modelo: 'opus', tetoUsd: 5 }).args, ['-p', '--permission-mode', 'plan', '--output-format', 'json', '--model', 'opus', '--max-budget-usd', '5']);
  assert.deepEqual(comandoDoAgente('codex', 'pasta com espaco'), { comando: 'codex', args: ['exec', '-C', 'pasta com espaco', '-s', 'workspace-write', '--json', '-'], cwd: 'pasta com espaco' });
  assert.deepEqual(comandoDoAgente('codex', 'r', { leitura: true, modelo: 'm', tetoUsd: 5 }).args, ['exec', '-C', 'r', '-s', 'read-only', '--json', '-m', 'm', '-']);
  assert.deepEqual(AGENTES.claude('r'), comandoDoAgente('claude', 'r'));
  assert.deepEqual(LEITORES.codex('r', { modelo: 'm' }), comandoDoAgente('codex', 'r', { leitura: true, modelo: 'm' }));
  assert.throws(() => comandoDoAgente('outro', 'r'), /Agente desconhecido: outro \(use claude ou codex\)/);
});

test('limites fixos do runner', () => {
  assert.equal(TIMEOUT_AGENTE_MS, 3 * 60 * 60 * 1000);
  assert.equal(TIMEOUT_SHELL_MS, 60 * 60 * 1000);
  assert.equal(MAX_BUFFER, 64 * 1024 * 1024);
  assert.deepEqual(Object.keys(runnerPadrao), ['agente', 'leitor', 'shell', 'iniciar', 'git', 'esperar', 'buscar', 'ambiente']);
});

test('executar: sucesso com entrada pelo stdin, e código diferente de zero', async () => {
  const pasta = tmp();
  const eco = script(pasta, 'eco.mjs', 'process.stdin.pipe(process.stdout); process.stderr.write("nota");');
  const ok = await no([eco], { input: 'olá, ção', cwd: pasta });
  assert.deepEqual({ ok: ok.ok, codigo: ok.codigo, saida: ok.saida, erro: ok.erro, estourouPrazo: ok.estourouPrazo }, { ok: true, codigo: 0, saida: 'olá, ção', erro: 'nota', estourouPrazo: false });
  assert.ok(ok.pid > 0 && ok.ms >= 0);
  const ruim = await no(['-e', 'process.exit(3)'], { input: 'x'.repeat(2 * 1024 * 1024) });
  assert.deepEqual({ ok: ruim.ok, codigo: ruim.codigo }, { ok: false, codigo: 3 });
});

test('executar: o teto de saída guarda o fim', async () => {
  const r = await no(['-e', 'process.stdout.write("a".repeat(300000) + "FIM")'], { maxBuffer: 1000 });
  assert.equal(r.saida.length, 1000);
  assert.ok(r.saida.endsWith('aFIM'));
});

test('executar: comando inexistente resolve com erro, sem lançar', async () => {
  const r = await executar({ comando: 'comando-que-nao-existe-f27', timeoutMs: 5000 });
  assert.deepEqual({ ok: r.ok, codigo: r.codigo, estourouPrazo: r.estourouPrazo }, { ok: false, codigo: null, estourouPrazo: false });
  assert.match(r.erro, /Comando não encontrado: comando-que-nao-existe-f27/);
  const semPasta = await no(['-e', ''], { cwd: join(tmp(), 'nao-existe') });
  assert.equal(semPasta.ok, false);
  assert.match(semPasta.erro, /Não foi possível iniciar/);
});

const ARGUMENTOS = ['pasta com espaco', 'diz "oi" & fim', '100% de %PATH%', 'barra final com espaco\\', '', 'a^b|c<d>e', '!x! (y), z;', 'barra\\"aspas'];
const IMPRIME = 'process.stdout.write(JSON.stringify(process.argv.slice(2)));';

test('executar: argumento com espaço e aspas chega inteiro ao executável', async () => {
  const pasta = join(tmp(), 'pasta com espaco');
  mkdirSync(pasta);
  const r = await no([script(pasta, 'args.mjs', IMPRIME), ...ARGUMENTOS], { cwd: pasta });
  assert.deepEqual(JSON.parse(r.saida), ARGUMENTOS);
});

test('executar: .cmd no PATH recebe os argumentos inteiros', { skip: process.platform !== 'win32' }, async () => {
  const pasta = join(tmp(), 'pasta com espaco');
  mkdirSync(pasta);
  script(pasta, 'args.mjs', IMPRIME);
  script(pasta, 'eco-args.cmd', `@echo off\r\n"${process.execPath}" "%~dp0args.mjs" %*\r\n`);
  const porNome = await executar({ comando: 'eco-args', args: ARGUMENTOS, env: comPath(pasta), timeoutMs: 30000 });
  assert.equal(porNome.ok, true, porNome.erro);
  assert.deepEqual(JSON.parse(porNome.saida), ARGUMENTOS);
  const porCaminho = await executar({ comando: join(pasta, 'eco-args.cmd'), args: ['com espaco', 'com "aspas"'], timeoutMs: 30000 });
  assert.deepEqual(JSON.parse(porCaminho.saida), ['com espaco', 'com "aspas"']);
  const quebra = await executar({ comando: join(pasta, 'eco-args.cmd'), args: ['a\nb'], timeoutMs: 30000 });
  assert.equal(quebra.ok, false);
  assert.match(quebra.erro, /quebra de linha/);
});

// The grandchild is detached on Windows on purpose: a plain Node child dies with its parent there (job
// object), which would hide a kill that misses the tree. On POSIX it stays in the group of the parent.
const PAI = `import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const [, , filho, marca, pid, modo, espera] = process.argv;
const c = spawn(process.execPath, [filho, marca, espera ?? '2000'], { stdio: 'inherit', detached: modo === 'sai' || process.platform === 'win32' });
writeFileSync(pid, String(c.pid));
if (modo === 'sai') c.unref(); else setInterval(() => {}, 1000);
`;
const FILHO = `import { writeFileSync } from 'node:fs';
const marca = process.argv[2];
writeFileSync(marca + '.inicio', 'x');
setTimeout(() => writeFileSync(marca, 'x'), Number(process.argv[3] ?? 2000));
`;

const estaVivo = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };

for (const shell of [false, true]) {
  test(`prazo encerra pai e filho do filho (shell: ${shell})`, lento, async () => {
    // A busy machine may not even start the grandchild before a short deadline: then the scenario proves
    // nothing, and it runs again with a longer one. The proof is the grandchild's own process being gone.
    for (const prazo of [1000, 3000, 8000]) {
      const pasta = tmp();
      const marca = join(pasta, 'marca.txt');
      const pid = join(pasta, 'filho.pid');
      const args = [script(pasta, 'pai.mjs', PAI), script(pasta, 'filho.mjs', FILHO), marca, pid, 'fica', '60000'];
      try {
        const r = shell
          ? await executar({ comando: [process.execPath, ...args].map((a) => `"${a}"`).join(' '), shell: true, timeoutMs: prazo })
          : await no(args, { timeoutMs: prazo });
        assert.deepEqual({ ok: r.ok, estourouPrazo: r.estourouPrazo }, { ok: false, estourouPrazo: true });
        // Without the kill the parent never ends: the bound only proves the call came back.
        assert.ok(r.ms < prazo + 8000, `voltou em ${r.ms} ms com prazo de ${prazo} ms`);
        if (!existsSync(`${marca}.inicio`)) continue;
        const neto = Number(readFileSync(pid, 'utf8'));
        // Dead at once on the usual path; a child born while the tree was dying goes in the second pass.
        let vivo = estaVivo(neto);
        for (let i = 0; i < 160 && vivo; i++) { await dormir(50); vivo = estaVivo(neto); }
        assert.ok(!vivo, `o filho do filho (pid ${neto}) seguiu vivo depois do prazo`);
        assert.ok(!existsSync(marca), 'o filho do filho chegou a gravar a marca');
        return;
      } finally {
        matar(pid);
      }
    }
    assert.fail('o filho do filho nunca chegou a rodar antes do prazo, nem com 8 s');
  });
}

test('processo que termina deixando um filho com a saída aberta não segura a chamada até o prazo', lento, async () => {
  const pasta = tmp();
  const pid = join(pasta, 'filho.pid');
  const filho = script(pasta, 'longo.mjs', 'setTimeout(() => {}, 20000);');
  try {
    const r = await no([script(pasta, 'pai.mjs', PAI), filho, join(pasta, 'marca'), pid, 'sai']);
    assert.deepEqual({ ok: r.ok, estourouPrazo: r.estourouPrazo }, { ok: true, estourouPrazo: false });
    assert.ok(r.ms < 10000, `voltou em ${r.ms} ms`);
  } finally {
    matar(pid);
  }
});

// A closed terminal kills the orchestrator and, with it, the wrapper the runner started; the real agent
// stays alive as an orphan. encerrarRestos reaches it through the recorded pid.
test('encerrarRestos: encerra o filho órfão de um processo gravado que já morreu', lento, async () => {
  const pasta = tmp();
  const arquivoPid = join(pasta, 'orfao.pid');
  const orfao = script(pasta, 'orfao.mjs', 'setInterval(() => {}, 1000);');
  const pai = script(pasta, 'pai-que-morre.mjs', `import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const c = spawn(process.execPath, [process.argv[2]], { stdio: 'ignore', detached: process.platform === 'win32' });
writeFileSync(process.argv[3], String(c.pid));
c.unref();
setInterval(() => {}, 1000);
`);
  const desde = new Date().toISOString();
  const processoPai = spawn(process.execPath, [pai, orfao, arquivoPid], { stdio: 'ignore', detached: process.platform !== 'win32' });
  let pidOrfao = null;
  const vivo = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
  try {
    for (let i = 0; i < 100 && !existsSync(arquivoPid); i++) await dormir(50);
    await dormir(50);
    pidOrfao = Number(readFileSync(arquivoPid, 'utf8'));
    assert.ok(vivo(pidOrfao), 'o órfão está rodando');
    // Only the recorded process dies, like a wrapper that goes away with the orchestrator.
    process.kill(processoPai.pid, 'SIGKILL');
    for (let i = 0; i < 40 && vivo(processoPai.pid); i++) await dormir(50);
    assert.ok(vivo(pidOrfao), 'matar só o pai deixa o filho vivo');
    const encerrados = encerrarRestos(processoPai.pid, desde);
    for (let i = 0; i < 60 && vivo(pidOrfao); i++) await dormir(50);
    assert.ok(!vivo(pidOrfao), `o órfão ${pidOrfao} continuou vivo (encerrados: ${encerrados.join(', ')})`);
  } finally {
    for (const pid of [pidOrfao, processoPai.pid]) { try { if (pid) process.kill(pid, 'SIGKILL'); } catch { /* already gone */ } }
  }
});

test('encerrarArvore recusa PID inválido e o próprio processo', () => {
  for (const pid of [0, 1, -5, 1.5, null, undefined, process.pid]) assert.equal(encerrarArvore(pid), false, String(pid));
});

// A fake CLI on the PATH: a .cmd shim on Windows, a shebang script elsewhere.
const cliFalso = (pasta, nome, codigo) => {
  script(pasta, `${nome}.mjs`, codigo);
  if (process.platform === 'win32') script(pasta, `${nome}.cmd`, `@echo off\r\n"${process.execPath}" "%~dp0${nome}.mjs" %*\r\n`);
  else chmodSync(script(pasta, nome, `#!/bin/sh\nexec "${process.execPath}" "$(dirname "$0")/${nome}.mjs" "$@"\n`), 0o755);
};

test('criarRunner: agente e leitor juntam processo e saída estruturada', async () => {
  const pasta = tmp();
  const repo = join(tmp(), 'pasta com espaco');
  mkdirSync(repo);
  cliFalso(pasta, 'claude', `let p = ''; process.stdin.on('data', (d) => { p += d; }).on('end', () => {
  const falhar = p.startsWith('falhe');
  if (falhar) process.stderr.write('detalhe do stderr');
  process.stdout.write(JSON.stringify({ type: 'result', subtype: 'success', is_error: falhar, result: falhar ? 'API Error: limit' : p + ' | ' + process.argv.slice(2).join(' '), total_cost_usd: 0.1 }));
});`);
  cliFalso(pasta, 'codex', `process.stdin.resume().on('end', () => { console.log(JSON.stringify({ type: 'item.completed', item: { type: 'agent_message', text: process.argv[4] } })); });`);
  const runner = criarRunner({ env: comPath(pasta), modelo: 'pedido' });
  const ok = await runner.agente('claude', 'faça', repo);
  assert.deepEqual({ ok: ok.ok, codigo: ok.codigo, custoUsd: ok.custoUsd, modelo: ok.modelo, uso: ok.uso, turnos: ok.turnos, negadas: ok.negadas, erro: ok.erro }, { ok: true, codigo: 0, custoUsd: 0.1, modelo: 'pedido', uso: null, turnos: null, negadas: null, erro: '' });
  assert.equal(ok.saida, 'faça | -p --permission-mode acceptEdits --output-format json --model pedido');
  assert.match((await runner.leitor('claude', 'revise', repo)).saida, /--permission-mode plan/);
  const falha = await runner.agente('claude', 'falhe', repo);
  assert.deepEqual({ ok: falha.ok, codigo: falha.codigo }, { ok: false, codigo: 0 });
  assert.equal(falha.erro, 'API Error: limit\ndetalhe do stderr');
  const codex = await runner.agente('codex', 'x', repo);
  assert.equal(codex.saida, repo);
});

test('criarRunner: shell roda a linha do dono e git devolve o stdout inteiro, sem shell', async () => {
  const runner = criarRunner();
  const pasta = tmp();
  script(pasta, 'longo.mjs', 'process.stdout.write("x".repeat(5000)); process.exit(Number(process.argv[2]));');
  const s = await runner.shell(`node longo.mjs 2`, pasta);
  assert.deepEqual({ ok: s.ok, codigo: s.codigo, tamanho: s.saida.length, estourouPrazo: s.estourouPrazo }, { ok: false, codigo: 2, tamanho: 3000, estourouPrazo: false });
  const g = await runner.git(['-c', 'alias.longo=!node longo.mjs 0', 'longo'], pasta);
  assert.deepEqual({ ok: g.ok, codigo: g.codigo, tamanho: g.saida.length }, { ok: true, codigo: 0, tamanho: 5000 });
  assert.equal((await runner.git(['rev-parse', '--verify', 'HEAD'], pasta)).ok, false);
});

// ---------- environment of each process (wave 1b, addendum 2) ----------
// Safety rule: the env is built here with fake values, only a few system names are copied from the
// machine, and the child processes answer with the NAMES that are defined, never with a value.

const FALSO = 'valor-de-teste';
const RETIRADAS = ['VERCEL_TOKEN', 'AWS_SECRET_ACCESS_KEY', 'FERRAMENTA_TOKEN', 'FERRAMENTA_SECRET', 'FERRAMENTA_PASSWORD', 'FERRAMENTA_API_KEY', 'FERRAMENTA_ACCESS_KEY', 'FERRAMENTA_PRIVATE_KEY', 'FERRAMENTA_CREDENTIAL', 'CHAVE_DO_DONO'];
const DO_CLI = ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'CLAUDE_CODE_OAUTH_TOKEN', 'OPENAI_API_KEY', 'CODEX_API_KEY'];
const PRESERVADAS = [...DO_CLI, 'MANTIDA_TOKEN', 'VAR_COMUM'];
const NOMES = [...RETIRADAS, ...PRESERVADAS];
const DO_SISTEMA = ['SYSTEMROOT', 'WINDIR', 'COMSPEC', 'PATHEXT', 'TEMP', 'TMP', 'TMPDIR'];
const envFalso = (...pastas) => ({
  ...Object.fromEntries(Object.entries(process.env).filter(([k]) => DO_SISTEMA.includes(k.toUpperCase()))),
  PATH: [...pastas, join(process.execPath, '..'), process.env.PATH].join(delimiter),
  ...Object.fromEntries(NOMES.map((n) => [n, FALSO])),
});
const DEFINIDAS = `${JSON.stringify(NOMES)}.filter((n) => n in process.env).join(',')`;
const doRunner = (env) => criarRunner({ env, segredos: ['CHAVE_DO_DONO'], manter: ['MANTIDA_TOKEN'] });

test('ambiente: agente e leitor não recebem credencial de publicação; as chaves do CLI e --manter ficam', async () => {
  const bin = tmp();
  cliFalso(bin, 'claude', `process.stdin.resume().on('end', () => process.stdout.write(JSON.stringify({ type: 'result', is_error: false, result: ${DEFINIDAS} })));`);
  const runner = doRunner(envFalso(bin));
  for (const papel of ['agente', 'leitor']) {
    const r = await runner[papel]('claude', 'x', tmp());
    assert.equal(r.ok, true, r.erro);
    assert.deepEqual(r.saida.split(','), PRESERVADAS, papel);
  }
  const { retiradas, mantidas } = runner.ambiente;
  for (const nome of RETIRADAS) assert.ok(retiradas.includes(nome), nome);
  for (const nome of PRESERVADAS) assert.ok(!retiradas.includes(nome), nome);
  assert.ok(mantidas.includes('MANTIDA_TOKEN'));
  assert.ok(!JSON.stringify(runner.ambiente).includes(FALSO), 'só nomes');
});

test('ambiente: o build roda sem as credenciais; só o shell completo (publicação e preparo) as recebe', async () => {
  const pasta = tmp();
  script(pasta, 'sonda.mjs', `process.stdout.write(${DEFINIDAS});`);
  const runner = doRunner(envFalso());
  const build = await runner.shell('node sonda.mjs', pasta);
  assert.equal(build.ok, true, build.erro);
  assert.deepEqual(build.saida.split(','), PRESERVADAS);
  const completo = await runner.shell('node sonda.mjs', pasta, { completo: true });
  assert.deepEqual(completo.saida.split(','), NOMES);
});

test('ambiente: o gancho de git do repositório alvo não vê credencial nem GIT_DIR herdado', async () => {
  const repo = tmp();
  const env = { ...envFalso(), GIT_DIR: FALSO, GIT_NAMESPACE: FALSO };
  const runner = doRunner(env);
  const git = (...args) => runner.git(['-c', 'user.name=Teste', '-c', 'user.email=teste@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=.git/hooks', ...args], repo);
  assert.equal((await git('init', '-q')).ok, true);
  // The hook writes names only; for the git variables it compares with the fake value, since git sets
  // some of them by itself.
  const gancho = script(join(repo, '.git', 'hooks'), 'pre-commit', `#!/bin/sh
: > nomes.txt
for n in ${NOMES.join(' ')}; do eval "test -n \\"\\\${$n+x}\\"" && echo $n >> nomes.txt; done
for n in GIT_DIR GIT_NAMESPACE; do eval "test \\"\\$$n\\" = ${FALSO}" && echo $n >> nomes.txt; done
exit 0
`);
  chmodSync(gancho, 0o755);
  const r = await git('commit', '-q', '--allow-empty', '-m', 'x');
  assert.equal(r.ok, true, r.erro);
  assert.deepEqual(readFileSync(join(repo, 'nomes.txt'), 'utf8').split(/\r?\n/).filter(Boolean), PRESERVADAS);
});

test('--permitir chega ao claude que escreve, e não ao leitor nem ao codex', async () => {
  const permitidos = ['Bash(npm run build)', 'WebFetch'];
  const { args } = comandoDoAgente('claude', 'r', { permitidos });
  assert.deepEqual(args.slice(args.indexOf('--allowedTools')), ['--allowedTools', ...permitidos]);
  assert.ok(!comandoDoAgente('claude', 'r', { permitidos, leitura: true }).args.includes('--allowedTools'));
  assert.ok(!comandoDoAgente('codex', 'r', { permitidos }).args.includes('--allowedTools'));
  const bin = tmp();
  cliFalso(bin, 'claude', `process.stdin.resume().on('end', () => process.stdout.write(JSON.stringify({ type: 'result', is_error: false, result: JSON.stringify(process.argv.slice(2)) })));`);
  const runner = criarRunner({ env: envFalso(bin), permitidos });
  const agente = JSON.parse((await runner.agente('claude', 'x', tmp())).saida);
  assert.deepEqual(agente.slice(agente.indexOf('--allowedTools')), ['--allowedTools', ...permitidos]);
  assert.ok(!(await runner.leitor('claude', 'x', tmp())).saida.includes('--allowedTools'));
});
