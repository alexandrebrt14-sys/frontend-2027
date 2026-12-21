// Isolation of a run from the owner's working tree, with real git in temporary folders (paths with a
// space on purpose). The central case is E1: a revert must never touch what the owner has not committed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { abrirIsolamento, commitDaWave, reverterPara, cabecaDe, arquivosDaWave } from '../src/adaptadores/isolamento.mjs';

const CORRIDA = '20261221-100000-ab12';

const git = (args, cwd) => {
  try {
    const saida = execFileSync('git', ['-c', 'user.name=Teste', '-c', 'user.email=teste@example.invalid', '-c', 'core.autocrlf=false', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { ok: true, saida, erro: '' };
  } catch (e) {
    return { ok: false, saida: String(e.stdout ?? ''), erro: String(e.stderr || e.message) };
  }
};
const exigir = (args, cwd) => { const r = git(args, cwd); assert.ok(r.ok, r.erro); return r.saida; };
const escrever = (pasta, nome, texto) => writeFileSync(join(pasta, nome), texto);
const hash = (arquivo) => createHash('sha256').update(readFileSync(arquivo)).digest('hex');

function projeto({ ignorar = 'node_modules/\n', modulos = false } = {}) {
  const base = mkdtempSync(join(tmpdir(), 'isolamento com espaco '));
  const repo = join(base, 'repo do dono');
  mkdirSync(join(repo, 'web'), { recursive: true });
  exigir(['init', '-q'], repo);
  escrever(repo, '.gitignore', ignorar);
  escrever(repo, 'pagina.html', 'original\n');
  escrever(repo, 'estilo.css', 'original\n');
  escrever(repo, 'web/app.js', 'original\n');
  exigir(['add', '-A'], repo);
  exigir(['commit', '-q', '-m', 'inicial'], repo);
  if (modulos) {
    mkdirSync(join(repo, 'node_modules', 'pacote'), { recursive: true });
    escrever(repo, 'node_modules/pacote/index.js', 'export default 1;\n');
  }
  return { base, repo, raiz: join(base, 'alvo') };
}
const abrir = (p, extra = {}) => abrirIsolamento({ repo: p.repo, corrida: CORRIDA, git, raiz: p.raiz, ...extra });
const retratoDoDono = (repo, nomes) => ({
  sha: exigir(['rev-parse', 'HEAD'], repo),
  branch: exigir(['rev-parse', '--abbrev-ref', 'HEAD'], repo),
  status: exigir(['status', '--porcelain'], repo),
  arquivos: nomes.map((n) => hash(join(repo, n))),
});

test('abrirIsolamento: worktree na branch da corrida a partir do HEAD, sem o que o dono não commitou', async () => {
  const p = projeto();
  escrever(p.repo, 'pagina.html', 'edição do dono\n');
  const avisos = [];
  const iso = await abrir(p, { log: (m) => avisos.push(m) });
  assert.equal(iso.modo, 'worktree');
  assert.equal(iso.pasta, join(p.raiz, CORRIDA));
  assert.equal(iso.branch, `frontend-2027/${CORRIDA}`);
  assert.equal(iso.base, exigir(['rev-parse', 'HEAD'], p.repo).trim());
  assert.equal(iso.limpaNaPartida, false);
  assert.deepEqual(iso.dependencias, { como: 'nenhuma' });
  assert.equal(iso.motivo, null);
  assert.equal(exigir(['rev-parse', '--abbrev-ref', 'HEAD'], iso.pasta).trim(), iso.branch);
  assert.equal(readFileSync(join(iso.pasta, 'pagina.html'), 'utf8'), 'original\n');
  assert.equal(avisos.length, 1);
});

test('E1: commit e reversão na worktree deixam a árvore do dono idêntica, inclusive a edição feita durante a corrida', async () => {
  const p = projeto({ modulos: true });
  escrever(p.repo, 'pagina.html', 'edição não commitada\n');
  escrever(p.repo, 'preparado.txt', 'no índice\n');
  exigir(['add', 'preparado.txt'], p.repo);
  escrever(p.repo, 'solto.txt', 'não rastreado\n');
  const nomes = ['pagina.html', 'preparado.txt', 'solto.txt'];
  const antes = retratoDoDono(p.repo, nomes);

  const iso = await abrir(p);
  escrever(p.repo, 'estilo.css', 'edição do dono durante a corrida\n');
  const durante = retratoDoDono(p.repo, [...nomes, 'estilo.css']);

  const shaAntes = await cabecaDe({ isolamento: iso, git });
  escrever(iso.pasta, 'pagina.html', 'wave 1\n');
  escrever(iso.pasta, 'novo.js', 'wave 1\n');
  const commit = await commitDaWave({ isolamento: iso, git, mensagem: 'wave 1: cor' });
  assert.equal(commit.feito, true);
  assert.notEqual(commit.sha, shaAntes);
  escrever(iso.pasta, 'sobra.txt', 'não commitado pelo executor\n');
  const volta = await reverterPara({ isolamento: iso, git, sha: shaAntes, build: async () => ({ ok: true }) });

  assert.deepEqual(volta, { feita: true, confirmada: true, sha: shaAntes, motivo: null, build: true });
  assert.ok(!existsSync(join(iso.pasta, 'novo.js')) && !existsSync(join(iso.pasta, 'sobra.txt')));
  assert.equal(readFileSync(join(iso.pasta, 'pagina.html'), 'utf8'), 'original\n');
  const depois = retratoDoDono(p.repo, [...nomes, 'estilo.css']);
  assert.deepEqual(depois, durante);
  assert.equal(depois.sha, antes.sha);
  assert.equal(depois.branch, antes.branch);
  assert.deepEqual(depois.arquivos.slice(0, 3), antes.arquivos);
  assert.equal(depois.status.replace(' M estilo.css\n', ''), antes.status);
});

for (const [caso, ignorar] of [['ignorado', 'node_modules/\n'], ['fora do .gitignore', '*.log\n']]) {
  test(`node_modules ${caso}: ligado na worktree, fora do commit e preservado na origem depois da reversão`, async () => {
    const p = projeto({ modulos: true, ignorar });
    const iso = await abrir(p);
    assert.equal(iso.dependencias.como, 'link');
    assert.match(iso.dependencias.aviso, /node_modules compartilhado/);
    const visto = join(iso.pasta, 'node_modules', 'pacote', 'index.js');
    assert.ok(existsSync(visto));
    const nada = await commitDaWave({ isolamento: iso, git, mensagem: 'vazio' });
    assert.deepEqual(nada, { feito: false, sha: iso.base, motivo: 'nada a commitar' });
    escrever(iso.pasta, 'novo.js', 'x\n');
    assert.deepEqual(await arquivosDaWave({ isolamento: iso, git, desde: iso.base }), ['novo.js']);
    assert.equal((await commitDaWave({ isolamento: iso, git, mensagem: 'wave 1' })).feito, true);
    assert.equal(exigir(['ls-files', 'node_modules'], iso.pasta), '');
    escrever(iso.pasta, 'sobra.txt', 'x\n');
    assert.equal((await reverterPara({ isolamento: iso, git, sha: iso.base })).confirmada, true);
    assert.ok(existsSync(visto), 'o link continua na worktree');
    assert.equal(readFileSync(join(p.repo, 'node_modules', 'pacote', 'index.js'), 'utf8'), 'export default 1;\n');
  });
}

test('executor que commita o node_modules por conta própria: a reversão não apaga a pasta da origem', async () => {
  const p = projeto({ modulos: true, ignorar: '*.log\n' });
  const iso = await abrir(p);
  escrever(iso.pasta, 'novo.js', 'x\n');
  exigir(['add', '-A'], iso.pasta);
  exigir(['commit', '-q', '-m', 'do executor'], iso.pasta);
  assert.equal((await reverterPara({ isolamento: iso, git, sha: iso.base })).confirmada, true);
  assert.equal(readFileSync(join(p.repo, 'node_modules', 'pacote', 'index.js'), 'utf8'), 'export default 1;\n');
});

test('preparar: roda o comando do dono na worktree e não cria link', async () => {
  const p = projeto({ modulos: true });
  const chamadas = [];
  const iso = await abrir(p, { preparar: 'npm ci', shell: async (cmd, pasta) => { chamadas.push([cmd, pasta]); return { ok: false }; } });
  assert.deepEqual(iso.dependencias, { como: 'comando', ok: false });
  assert.deepEqual(chamadas, [['npm ci', iso.pasta]]);
  assert.ok(!existsSync(join(iso.pasta, 'node_modules')));
});

test('repo apontando uma subpasta: a corrida trabalha na mesma subpasta e a limpeza alcança a worktree inteira', async () => {
  const p = projeto();
  const iso = await abrirIsolamento({ repo: join(p.repo, 'web'), corrida: CORRIDA, git, raiz: p.raiz });
  assert.equal(iso.pasta, join(p.raiz, CORRIDA, 'web'));
  assert.ok(existsSync(join(iso.pasta, 'app.js')));
  escrever(join(p.raiz, CORRIDA), 'na-raiz.txt', 'x\n');
  assert.equal((await reverterPara({ isolamento: iso, git, sha: iso.base })).confirmada, true);
  assert.ok(!existsSync(join(p.raiz, CORRIDA, 'na-raiz.txt')));
});

test('reverterPara: SHA curto confirma; build quebrado ou HEAD diferente não confirmam', async () => {
  const p = projeto();
  const iso = await abrir(p);
  const curto = await reverterPara({ isolamento: iso, git, sha: iso.base.slice(0, 7) });
  assert.equal(curto.confirmada, true);
  assert.equal(curto.build, null);
  const quebrado = await reverterPara({ isolamento: iso, git, sha: iso.base, build: async () => ({ ok: false }) });
  assert.equal(quebrado.confirmada, false);
  assert.equal(quebrado.build, false);
  const mentiroso = (args) => ({ ok: true, saida: args[0] === 'rev-parse' ? 'f'.repeat(40) : '', erro: '' });
  const errado = await reverterPara({ isolamento: iso, git: mentiroso, sha: iso.base });
  assert.equal(errado.feita, true);
  assert.equal(errado.confirmada, false);
});

test('no lugar ou sem isolamento, reverterPara e commitDaWave não executam nenhum comando git', async () => {
  let chamadas = 0;
  const contador = () => { chamadas++; return { ok: true, saida: '', erro: '' }; };
  // A clean tree at the start gives no exclusivity: in place the orchestrator never rewrites anything.
  for (const isolamento of [
    { modo: 'no-lugar', pasta: tmpdir(), limpaNaPartida: true, escolhaDoDono: true },
    { modo: 'no-lugar', pasta: tmpdir(), limpaNaPartida: false, escolhaDoDono: true },
    { modo: 'indisponivel', pasta: null, limpaNaPartida: null, escolhaDoDono: false },
  ]) {
    const volta = await reverterPara({ isolamento, git: contador, sha: 'abc1234' });
    assert.deepEqual({ feita: volta.feita, confirmada: volta.confirmada }, { feita: false, confirmada: false });
    assert.match(volta.motivo, /corrida no lugar/);
    const commit = await commitDaWave({ isolamento, git: contador, mensagem: 'x' });
    assert.deepEqual({ feito: commit.feito, motivo: commit.motivo }, { feito: false, motivo: 'corrida no lugar: o commit fica com o executor' });
  }
  assert.equal(chamadas, 0);
});

test('pasta isolada que deixou de ser worktree dentro do repositório do dono: nada é executado', async () => {
  const p = projeto();
  const iso = await abrir({ ...p, raiz: join(p.repo, 'web', 'alvo') });
  rmSync(join(iso.pasta, '.git'));
  escrever(p.repo, 'pagina.html', 'edição do dono\n');
  const volta = await reverterPara({ isolamento: iso, git, sha: iso.base });
  assert.equal(volta.feita, false);
  assert.equal((await commitDaWave({ isolamento: iso, git, mensagem: 'x' })).feito, false);
  assert.equal(readFileSync(join(p.repo, 'pagina.html'), 'utf8'), 'edição do dono\n');
});

test('no lugar por escolha do dono: a corrida usa o próprio repositório e o orquestrador não commita nem reverte', async () => {
  const p = projeto();
  const iso = await abrir(p, { isolar: false });
  assert.deepEqual({ modo: iso.modo, pasta: iso.pasta, limpa: iso.limpaNaPartida, escolha: iso.escolhaDoDono, motivo: iso.motivo }, { modo: 'no-lugar', pasta: p.repo, limpa: true, escolha: true, motivo: 'isolamento desligado pelo dono' });
  escrever(p.repo, 'pagina.html', 'wave\n');
  assert.equal((await commitDaWave({ isolamento: iso, git, mensagem: 'wave 1' })).feito, false);
  const volta = await reverterPara({ isolamento: iso, git, sha: iso.base });
  assert.deepEqual({ feita: volta.feita, confirmada: volta.confirmada }, { feita: false, confirmada: false });
  assert.equal(readFileSync(join(p.repo, 'pagina.html'), 'utf8'), 'wave\n', 'a edição continua na árvore do dono');
  assert.equal(exigir(['rev-parse', 'HEAD'], p.repo).trim(), iso.base, 'nenhum commit do orquestrador');
});

test('sem git, git que falha ou worktree recusada: isolamento indisponível, sem pasta para rodar; com isolar false, no lugar', async () => {
  const pasta = mkdtempSync(join(tmpdir(), 'sem git '));
  for (const g of [undefined, () => ({ ok: false, saida: '', erro: 'ENOENT' }), async () => { throw new Error('ENOENT'); }]) {
    const iso = await abrirIsolamento({ repo: pasta, corrida: CORRIDA, git: g, raiz: join(pasta, 'alvo') });
    assert.deepEqual(iso, { modo: 'indisponivel', pasta: null, branch: null, base: null, limpaNaPartida: null, escolhaDoDono: false, dependencias: null, motivo: 'repositório sem git ou git indisponível' });
    assert.equal(await cabecaDe({ isolamento: iso, git: g }), null);
    assert.deepEqual(await arquivosDaWave({ isolamento: iso, git: g, desde: 'abc' }), []);
    const escolhido = await abrirIsolamento({ repo: pasta, corrida: CORRIDA, git: g, raiz: join(pasta, 'alvo'), isolar: false });
    assert.deepEqual({ modo: escolhido.modo, pasta: escolhido.pasta, escolha: escolhido.escolhaDoDono }, { modo: 'no-lugar', pasta, escolha: true });
  }
  // A destination that already holds something else is refused by git; nothing of the run is left behind.
  const p = projeto();
  mkdirSync(join(p.raiz, CORRIDA), { recursive: true });
  escrever(join(p.raiz, CORRIDA), 'ocupada.txt', 'de outra coisa\n');
  const recusada = await abrir(p);
  assert.deepEqual({ modo: recusada.modo, pasta: recusada.pasta }, { modo: 'indisponivel', pasta: null });
  assert.match(recusada.motivo, /^fatal: .*already exists.*\(sobrou a pasta /);
  // The run's own branch left by a crash is used again instead of refused.
  const q = projeto();
  exigir(['branch', `frontend-2027/${CORRIDA}`], q.repo);
  const retomada = await abrir(q);
  assert.deepEqual({ modo: retomada.modo, branch: retomada.branch, reaproveitada: retomada.reaproveitada }, { modo: 'worktree', branch: `frontend-2027/${CORRIDA}`, reaproveitada: true });
  const deNovo = await abrir(q);
  assert.deepEqual({ modo: deNovo.modo, pasta: deNovo.pasta, reaproveitada: deNovo.reaproveitada }, { modo: 'worktree', pasta: retomada.pasta, reaproveitada: true });
});

test('arquivosDaWave: modificado, commitado e não rastreado, com espaço e acento no nome', async () => {
  const p = projeto();
  const iso = await abrir(p);
  escrever(iso.pasta, 'pagina.html', 'commitado na wave\n');
  await commitDaWave({ isolamento: iso, git, mensagem: 'wave 1' });
  escrever(iso.pasta, 'estilo.css', 'modificado\n');
  mkdirSync(join(iso.pasta, 'nova pasta'));
  escrever(iso.pasta, 'nova pasta/seção.html', 'novo\n');
  const lista = await arquivosDaWave({ isolamento: iso, git, desde: iso.base });
  assert.deepEqual(lista.sort(), ['estilo.css', 'nova pasta/seção.html', 'pagina.html']);
});
