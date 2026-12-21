// Runs the evolution of a site: repository map, diagnosis (and references), five sequential waves and
// the final round. Each wave goes to a coding agent (Claude Code or Codex) in the target repository, then
// build (two repair turns, then revert), preview or production publish by the chosen mode, a wait for the
// publication sentinel, a new diagnosis of the live URL and the before/after comparison with its verdict.
// Lessons per host persist in licoes.json. Without `executar` it only writes the prompts and lists the
// commands. The runner is injected so tests never spawn. Waves never run in parallel: they are incremental
// by design (tokens before layout, layout before motion) and all compete for the same CSS and pages.
// Each run has its own folder (state, trace, lock) and works on an isolated git worktree; a run that
// cannot go on safely pauses with a resume point instead of failing.
import { mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { diagnoseSite, planEvolution, compareDiagnoses, finalRound, premisesForWave, diagnosisToMarkdown, wavePrompt, reviewPrompt, summarySkeleton, parseSummary, renderSummary, synthesizeFindings, finalReportToMarkdown, freeChoicesForDiagnosis, newSeed } from './evolucao.mjs';
import { mapRepo, repoMapToMarkdown, readGit, filesChangedSince } from './adaptadores/repositorio.mjs';
import { inspectDelivery, planNextCycle, continuationPrompt, inspectionToMarkdown } from './algoritmos/qualidade/continuidade.mjs';
import { noiseOf } from './algoritmos/qualidade/premissas.mjs';
import { summarizeTrace } from './algoritmos/qualidade/rastro.mjs';
import { AGENTES, LEITORES, runnerPadrao } from './runner.mjs';
import { abrirRastro, lerRastro } from './rastro.mjs';
import { novaCorrida, abrirEstado, travar, marcarEfeito, efeitoPendente } from './estado.mjs';
import { abrirIsolamento, commitDaWave, reverterPara, cabecaDe } from './adaptadores/isolamento.mjs';

export { TIMEOUT_AGENTE_MS, MAX_BUFFER, AGENTES, LEITORES, runnerPadrao } from './runner.mjs';

// Also used after a manual five-wave execution: evidence remains explicit, never inferred from prose.
export function saveClosure(inicial, final, { pasta, repo = null, ciclo = 2, concluidas = [], ...evidencias } = {}) {
  mkdirSync(pasta, { recursive: true });
  const vistoria = inspectDelivery(inicial, final, { ...evidencias, comparacao: compareDiagnoses(inicial, final) });
  const proximoCiclo = planNextCycle(vistoria, { ciclo, concluidas });
  const promptContinuacao = continuationPrompt(vistoria, proximoCiclo, { repo });
  writeFileSync(join(pasta, 'VISTORIA-FINAL.json'), JSON.stringify(vistoria, null, 2));
  writeFileSync(join(pasta, 'VISTORIA-FINAL.md'), inspectionToMarkdown(vistoria));
  writeFileSync(join(pasta, 'PROXIMO-CICLO.json'), JSON.stringify(proximoCiclo, null, 2));
  writeFileSync(join(pasta, 'PROMPT-CONTINUACAO.md'), promptContinuacao);
  return { vistoria, proximoCiclo, promptContinuacao, arquivoPrompt: join(pasta, 'PROMPT-CONTINUACAO.md') };
}

const SEM_BUILD = 'sem comando de build; publicado sem compilar';
const SEM_PREVIA = 'sem medida: este modo não publica por wave';

// Polls the URL until the served HTML carries the wave sentinel, so the diagnosis never measures the
// previous deployment. The elapsed time counts by interval, so an injected `esperar` keeps tests fast.
export async function aguardarPublicacao(url, sentinela, { buscar, esperar, intervaloMs = 15000, tetoMs = 600000 } = {}) {
  const inicio = Date.now();
  let tentativas = 0;
  for (let decorrido = 0; ; decorrido += intervaloMs) {
    tentativas++;
    let html = '';
    try { html = String(await buscar(url)); } catch { html = ''; }
    if (html.includes(`content="${sentinela}"`) || html.includes(sentinela)) return { chegou: true, tentativas, ms: Date.now() - inicio };
    if (decorrido + intervaloMs >= tetoMs) return { chegou: false, tentativas, ms: Date.now() - inicio };
    await esperar(intervaloMs);
  }
}

// ---------- lessons per host: advice that persists between runs, never a gate ----------

export function lerLicoes(pasta) {
  const arquivo = join(pasta, 'licoes.json');
  if (!existsSync(arquivo)) return [];
  try { return JSON.parse(readFileSync(arquivo, 'utf8')).filter((l) => l.vigente !== false); } catch { return []; }
}

// Types: build (file and first error line), regressao (area, score before and after), captura (URL and
// error), agente (failed call), publicacao (failed publish command), biblioteca (dependency that does not run in that framework), outro. The same type and text
// repeated only refreshes the date and counts one more occurrence.
export function registrarLicao(pasta, { wave, tipo, texto, prova = '' }) {
  mkdirSync(pasta, { recursive: true });
  const arquivo = join(pasta, 'licoes.json');
  let todas = [];
  if (existsSync(arquivo)) { try { todas = JSON.parse(readFileSync(arquivo, 'utf8')); } catch { todas = []; } }
  const data = new Date().toISOString();
  let igual = todas.find((l) => l.tipo === tipo && l.texto === texto);
  if (igual) { igual.data = data; igual.ocorrencias = (igual.ocorrencias ?? 1) + 1; igual.vigente = true; if (prova) igual.prova = prova; }
  else { igual = { data, wave, tipo, texto, prova, vigente: true, ocorrencias: 1 }; todas.push(igual); }
  writeFileSync(arquivo, JSON.stringify(todas, null, 2));
  return igual;
}

// ---------- captures: never in git, never forever in saida/ ----------

// Removes PNG and JPG older than `dias` and, above `tetoMB` for the host folder, the oldest captures until
// it fits. JSON, Markdown and licoes.json are never touched.
export function podarCapturas(pasta, { dias = 10, tetoMB = 200, agora = Date.now() } = {}) {
  const resultado = { arquivos: 0, mb: 0 };
  if (!existsSync(pasta)) return resultado;
  const imagens = [];
  const pilha = [pasta];
  while (pilha.length) {
    const dir = pilha.pop();
    let entradas;
    try { entradas = readdirSync(dir, { withFileTypes: true }); } catch { continue; }
    for (const e of entradas) {
      const caminho = join(dir, e.name);
      // A folder with `.git` is the worktree of a run: its images are the site's, not captures.
      if (e.isDirectory()) { if (!existsSync(join(caminho, '.git'))) pilha.push(caminho); }
      else if (/\.(png|jpe?g)$/i.test(e.name)) { try { const s = statSync(caminho); imagens.push({ caminho, bytes: s.size, mtime: s.mtimeMs }); } catch { /* removed meanwhile */ } }
    }
  }
  const apagar = (img) => { try { unlinkSync(img.caminho); resultado.arquivos++; resultado.mb += img.bytes / (1024 * 1024); return true; } catch { return false; } };
  const limite = agora - dias * 86400000;
  const vivas = [];
  for (const img of imagens) { if (img.mtime < limite) apagar(img); else vivas.push(img); }
  let total = vivas.reduce((s, i) => s + i.bytes, 0);
  vivas.sort((a, b) => a.mtime - b.mtime);
  for (const img of vivas) { if (total <= tetoMB * 1024 * 1024) break; if (apagar(img)) total -= img.bytes; }
  resultado.mb = Number(resultado.mb.toFixed(2));
  return resultado;
}

const primeiraLinha = (t) => (t ?? '').split('\n').map((l) => l.trim()).find(Boolean)?.slice(0, 160) ?? 'erro sem mensagem';
const arquivoDoErro = (texto, tocados) => tocados.find((f) => (texto ?? '').includes(f)) ?? (texto ?? '').match(/[\w@./-]+\.(?:tsx?|jsx?|mjs|cjs|css|scss|astro|vue|svelte|html)/)?.[0] ?? 'arquivo não identificado';
const tipoDaLinha = (t) => (/build|compil|\btsc\b|erro de tipo|lint|\btype/i.test(t) ? 'build' : /bibliot|pacote|depend|import|instal|incompat|n[aã]o roda|vers[aã]o/i.test(t) ? 'biblioteca' : 'outro');

// ---------- the run: opening, preparation ----------

const lerJson = (arquivo) => JSON.parse(readFileSync(arquivo, 'utf8'));
const gravarJson = (arquivo, valor) => writeFileSync(arquivo, JSON.stringify(valor, null, 2));
const conteudoDe = (arquivo) => (existsSync(arquivo) ? readFileSync(arquivo, 'utf8') : null);

// Opens the run folder (new or resumed): options, lock, trace and state. Returns { pronto } when there is
// nothing left to do in a resumed run.
function abrirCorrida({ retomar, corrida, pasta, executar, ateWave, metadados, agora, runner, capturar, mapear, leitor, log, opcoes }) {
  let salvo = null;
  let dir = retomar;
  if (retomar) {
    salvo = abrirEstado(retomar).ler();
    if (!salvo) throw new Error(`Nada para retomar em ${retomar}: estado.json não encontrado.`);
    if (salvo.estado === 'concluida') return { pronto: lerJson(join(retomar, 'relatorio.json')) };
  }
  // A resumed run is always an execution, with the options it started with; `ateWave` is per call.
  const o = salvo ? { ...opcoes, ...salvo.opcoes, ateWave } : { ...opcoes, semente: opcoes.semente ?? newSeed(), ateWave };
  const executa = salvo ? true : executar;
  if (!AGENTES[o.agente]) throw new Error(`Agente desconhecido: ${o.agente} (use claude ou codex)`);
  if (o.revisor && !LEITORES[o.revisor]) throw new Error(`Revisor desconhecido: ${o.revisor} (use claude ou codex)`);
  if (o.revisor && o.revisor === o.agente) throw new Error('O revisor precisa ser um agente diferente do executor: "Quem escreve não corrige a própria prova".');
  if (executa && !o.repo) throw new Error('Para executar, informe --repo com a pasta do código do site.');
  const pastaDoHost = salvo ? dirname(retomar) : pasta ?? join('saida', 'evolucao', new URL(o.url).hostname);
  const id = salvo?.corrida ?? corrida ?? novaCorrida(agora());
  dir ??= join(pastaDoHost, id);
  mkdirSync(dir, { recursive: true });
  let trava = null;
  if (executa) {
    trava = travar(dir, { agora });
    if (!trava.ok) throw new Error(`Já existe uma corrida em andamento nesta pasta (pid ${trava.dono.pid}, desde ${trava.dono.desde}).`);
  }
  const armazem = abrirEstado(dir);
  // Read again under the lock: whoever held it may have moved the run forward.
  if (salvo) salvo = armazem.ler() ?? salvo;
  const tentativa = salvo ? (salvo.tentativa ?? 1) + 1 : 1;
  const estado = salvo
    ? { ...salvo, tentativa, falhasSeguidas: salvo.estado === 'pausada' ? 0 : salvo.falhasSeguidas, estado: 'rodando', motivo: null }
    : { esquema: 1, corrida: id, tentativa, estado: 'rodando', motivo: null, opcoes: o, metadados, isolamento: null, wavesConcluidas: [], proximaWave: 1, atual: null, passagem: null, parecer: null, falhasSeguidas: 0, ultimaFalha: null, efeitos: {} };
  return {
    o, runner, capturar, mapear, leitor, log, agora, dir, pastaDoHost, corrida: id, trava, armazem, estado,
    executar: executa,
    retomada: Boolean(salvo),
    motivoAnterior: salvo?.motivo ?? null,
    git: runner.git ? (args, cwd) => runner.git(args, cwd) : undefined,
    rastro: abrirRastro(dir, { corrida: id, tentativa, agora }),
    metadados: estado.metadados ?? null,
    etapa: 'abertura',
    waveAtual: 0,
  };
}

// The dry run keeps no state: there is nothing to resume.
function salvarEstado(ctx, mudancas = {}) {
  Object.assign(ctx.estado, mudancas);
  if (ctx.executar) ctx.armazem.gravar(ctx.estado);
}

function marcar(ctx, wave, efeito, fase, dados) {
  ctx.estado = marcarEfeito(ctx.estado, { wave, efeito, fase, dados });
  salvarEstado(ctx, { etapa: ctx.etapa, waveAtual: ctx.waveAtual });
}

const marcaDe = (ctx, wave, efeito) => ctx.estado.efeitos?.[`${wave}:${efeito}`];

function esquecerEfeitos(ctx, wave, efeitos = null) {
  ctx.estado.efeitos = Object.fromEntries(Object.entries(ctx.estado.efeitos ?? {}).filter(([chave]) => {
    const [w, efeito] = chave.split(':');
    return w !== String(wave) || (efeitos && !efeitos.includes(efeito));
  }));
}

const registrarEvento = (ctx, etapa, dados = {}) => ctx.rastro.registrar({ wave: ctx.waveAtual || null, etapa, ...dados });
const licao = (ctx, dados) => registrarLicao(ctx.pastaDoHost, { wave: ctx.waveAtual, ...dados });
// What the runner did not inform stays null, never zero.
const eventoDeChamada = (ctx, etapa, nome, r) => registrarEvento(ctx, etapa, {
  agente: nome, ok: r.ok !== false, ms: r.ms ?? null, codigo: r.codigo ?? null,
  modelo: r.modelo ?? ctx.o.modelo ?? null, tokens: r.uso ?? null, custoUsd: r.custoUsd ?? null,
});

async function rodarShell(ctx, etapa, comando) {
  ctx.etapa = etapa;
  const r = await ctx.runner.shell(comando, ctx.alvo);
  registrarEvento(ctx, etapa, { ok: r.ok, ms: r.ms ?? null, codigo: r.codigo ?? null });
  return r;
}

// Factual map of the target repository, read-only ("Conselheiro não executa").
async function mapearRepositorio(ctx) {
  const { repo } = ctx.o;
  const arquivo = join(ctx.dir, 'mapa-do-repo.json');
  if (ctx.retomada && existsSync(arquivo)) return lerJson(arquivo);
  if (!repo || !existsSync(repo)) return null;
  ctx.etapa = 'mapa';
  ctx.log(`Mapeando ${repo}`);
  const inicio = Date.now();
  const mapa = ctx.mapear(repo);
  if (mapa.parcial && ctx.leitor) mapa.leitura = String(await ctx.leitor(mapa.resumo)).split('\n').slice(0, 10).join('\n');
  gravarJson(arquivo, mapa);
  writeFileSync(join(ctx.dir, 'mapa-do-repo.md'), repoMapToMarkdown(mapa));
  registrarEvento(ctx, 'mapa', { ok: true, ms: Date.now() - inicio });
  return mapa;
}

// Modes: "previa" publishes a preview after each wave; "producao-por-wave" is the owner's explicit choice
// to publish production after each wave; "build-apenas" (default) builds between waves and publishes
// production once, after the final round, when `publicar` exists.
function definirModo(ctx) {
  const { o, mapa } = ctx;
  // Build may come from the map; production never does: publishing is the owner's explicit decision (--publicar).
  ctx.comandos = { build: o.build ?? mapa?.scripts?.build ?? null, previa: o.previa, publicar: o.publicar ?? null };
  ctx.buildOrigem = o.build ? 'dono' : mapa?.scripts?.build ? 'mapa' : null;
  ctx.publicarOrigem = o.publicar ? 'dono' : null;
  ctx.publicarSugerido = !o.publicar && mapa?.scripts?.publicar ? mapa.scripts.publicar : null;
  if (ctx.buildOrigem === 'mapa') ctx.log(`Build pelo mapa do repositório: ${ctx.comandos.build}`);
  if (ctx.publicarSugerido) ctx.log(`Publicação sugerida pelo mapa (só roda com --publicar): ${ctx.publicarSugerido}`);
  ctx.modo = o.producaoPorWave ? 'producao-por-wave' : o.previa ? 'previa' : 'build-apenas';
  ctx.publicaNaWave = ctx.modo === 'previa' || (ctx.modo === 'producao-por-wave' && Boolean(ctx.comandos.publicar));
  ctx.medeNaWave = ctx.modo !== 'build-apenas' || Boolean(o.urlRevisao);
  ctx.urlMedida = o.urlRevisao ?? o.url;
}

async function isolarAlvo(ctx) {
  ctx.alvo = ctx.o.repo;
  if (!ctx.executar) return;
  ctx.etapa = 'isolamento';
  let isolamento = ctx.estado.isolamento;
  if (!isolamento) {
    const { repo, raizWorktrees, isolar, preparar } = ctx.o;
    const shell = (comando, pasta) => ctx.runner.shell(comando, pasta);
    isolamento = await abrirIsolamento({ repo, corrida: ctx.corrida, git: ctx.git, ...(raizWorktrees ? { raiz: raizWorktrees } : { destino: join(ctx.dir, 'alvo') }), isolar, preparar, shell, log: ctx.log });
  } else if (isolamento.modo === 'worktree' && !existsSync(isolamento.pasta)) {
    throw new Error(`A worktree desta corrida não existe mais (${isolamento.pasta}); recrie-a a partir da branch ${isolamento.branch} para retomar.`);
  } else if (isolamento.modo === 'no-lugar' && isolamento.limpaNaPartida === true && ctx.git) {
    // The owner had the tree back during the interruption: whatever is loose now must not be committed or reset.
    const r = await ctx.git(['status', '--porcelain', '--untracked-files=normal'], isolamento.pasta);
    if (!r.ok || r.saida.split('\n').some((l) => l.trim() && !/RESUMO-WAVE-\d+\.md/.test(l))) isolamento = { ...isolamento, limpaNaPartida: false };
  }
  ctx.alvo = isolamento.pasta;
  salvarEstado(ctx, { isolamento });
}

async function diagnosticar(ctx, alvo, rotulo) {
  ctx.etapa = 'diagnostico';
  ctx.log(`Diagnosticando ${alvo} (${rotulo})`);
  const inicio = Date.now();
  const captura = await ctx.capturar(alvo, join(ctx.dir, rotulo));
  for (const p of (captura.paginas ?? []).filter((p) => !p.inspecao)) licao(ctx, { tipo: 'captura', texto: `página sem leitura: ${p.url}`, prova: p.erro ?? p.url });
  const d = diagnoseSite(captura, { modo: ctx.o.modoRefinamento, pedido: ctx.o.pedido, contextoDados: rotulo.startsWith('referencia-') ? null : ctx.o.contextoDados });
  d.provasCaptura = (captura.paginas ?? []).flatMap((p) => (p.telas ?? []).map((t) => ({ pagina: p.url, largura: t.largura, arquivo: t.captura ?? null, transformada: t.capturaTransformada ?? false })));
  gravarJson(join(ctx.dir, `diagnostico-${rotulo}.json`), d);
  writeFileSync(join(ctx.dir, `diagnostico-${rotulo}.md`), diagnosisToMarkdown(d));
  registrarEvento(ctx, 'diagnostico', { rotulo, ok: true, ms: Date.now() - inicio });
  return d;
}

// The latest measure of the site, remembered by file so a resumed run starts from it.
function medidaAtual(ctx, diagnostico, rotulo) {
  ctx.atual = diagnostico;
  salvarEstado(ctx, { atual: `diagnostico-${rotulo}.json` });
}

// References, initial diagnosis and plan; a resumed run reads them back instead of measuring again.
async function planejar(ctx) {
  const { o, mapa } = ctx;
  const referencias = o.referencias.slice(0, 3);
  const arquivoPlano = join(ctx.dir, 'plano.json');
  if (ctx.retomada && existsSync(arquivoPlano)) {
    ctx.plano = lerJson(arquivoPlano);
    ctx.refs = referencias.map((_, i) => lerJson(join(ctx.dir, `diagnostico-referencia-${i + 1}.json`)));
    ctx.inicial = lerJson(join(ctx.dir, 'diagnostico-inicial.json'));
    const atual = ctx.estado.atual;
    ctx.atual = atual && atual !== 'diagnostico-inicial.json' ? lerJson(join(ctx.dir, atual)) : ctx.inicial;
  } else {
    ctx.refs = [];
    for (const [i, r] of referencias.entries()) ctx.refs.push(await diagnosticar(ctx, r, `referencia-${i + 1}`));
    ctx.inicial = await diagnosticar(ctx, o.url, 'inicial');
    ctx.plano = planEvolution(ctx.inicial, { repo: o.repo, mapa, referencias: ctx.refs, ousadia: o.ousadia, semente: o.semente, objetivoCriativo: o.objetivoCriativo, orcamentoCriativoKb: o.orcamentoCriativoKb });
    gravarJson(arquivoPlano, ctx.plano);
    medidaAtual(ctx, ctx.inicial, 'inicial');
  }
  // Records of a wave that did not finish are dropped: the wave runs again and writes its own.
  const arquivoHistorico = join(ctx.dir, 'historico.json');
  ctx.historico = ctx.retomada && existsSync(arquivoHistorico) ? lerJson(arquivoHistorico).filter((h) => ctx.estado.wavesConcluidas.includes(h.wave)) : [];
  ctx.revertidas = ctx.historico.filter((h) => h.revertido).map((h) => ({ wave: h.wave, areas: ctx.plano.waves.find((w) => w.wave === h.wave)?.areas ?? [], licao: h.licao }));
}

// ---------- the steps of one wave ----------

// Premises from the latest measure, not from the initial one: floors and bets start from what is on the air.
function ajustarWave(ctx, w) {
  const { o, atual, inicial } = ctx;
  if (!w.final && w.premissas) { const premissas = premisesForWave(w, atual); w = { ...w, premissas, modo: premissas?.modo ?? w.modo }; }
  if (w.wave === 4 && w.escolhas && atual !== inicial) {
    const perfil = atual.perfil === 'desconhecido' ? inicial.perfil : atual.perfil;
    w = { ...w, escolhas: freeChoicesForDiagnosis(4, atual, { mapa: ctx.mapa, perfil, ousadia: o.ousadia, semente: o.semente, objetivoCriativo: o.objetivoCriativo, orcamentoCriativoKb: o.orcamentoCriativoKb }) };
  }
  return w;
}

const promptDaWave = (ctx, w, sentinela) => wavePrompt(w, { url: ctx.o.url, repo: ctx.alvo, diag: ctx.inicial, mapa: ctx.mapa, parecer: ctx.estado.parecer, passagem: ctx.estado.passagem, licoes: lerLicoes(ctx.pastaDoHost), sentinela });

function novoRegistro(ctx, w, shaAntes, sentinela) {
  return { wave: w.wave, titulo: w.titulo, prompt: join(ctx.dir, `wave-${w.wave}.md`), sentinela, shaAntes, passos: [], modo: w.modo ?? null, funcoes: (w.decisoes ?? []).filter((d) => !d.extra).map((d) => d.funcao).filter(Boolean) };
}

function gravarPrompt(ctx, w, sentinela) {
  writeFileSync(join(ctx.dir, `wave-${w.wave}.md`), promptDaWave(ctx, w, sentinela));
  writeFileSync(join(ctx.dir, `resumo-wave-${w.wave}.md`), summarySkeleton(w.wave, w.titulo));
}

const gravarHistorico = (ctx) => gravarJson(join(ctx.dir, 'historico.json'), ctx.historico);

// Dry run: writes the prompt and lists the commands the wave would run.
function ensaiarWave(ctx, w) {
  const { o, comandos, modo, publicaNaWave, medeNaWave } = ctx;
  const comandoDe = (tabela, nome) => { const c = tabela[nome](o.repo ?? '<repo>', { modelo: o.modelo, tetoUsd: o.tetoUsd }); return `${c.comando} ${c.args.join(' ')}`; };
  const shaAntes = o.repo ? readGit(o.repo)?.sha ?? null : null;
  const sentinela = `${w.wave}-${shaAntes ?? 'sem-sha'}`;
  gravarPrompt(ctx, w, sentinela);
  const registro = novoRegistro(ctx, w, shaAntes, sentinela);
  registro.passos.push(`${comandoDe(AGENTES, o.agente)} < ${registro.prompt}`);
  if (comandos.build) registro.passos.push(comandos.build);
  else if (publicaNaWave) registro.aviso = SEM_BUILD;
  if (modo === 'previa') registro.passos.push(o.previa);
  if (modo === 'producao-por-wave' && comandos.publicar) registro.passos.push(comandos.publicar);
  if (medeNaWave) registro.passos.push(`node src/cli.mjs diagnosticar ${ctx.urlMedida}`);
  else registro.medida = SEM_PREVIA;
  if (o.revisor && medeNaWave) registro.passos.push(`${comandoDe(LEITORES, o.revisor)} < ${join(ctx.dir, `revisao-wave-${w.wave}.md`)}`);
  ctx.historico.push(registro);
  gravarHistorico(ctx);
}

// One call of the executor between its two marks, so a resumed run knows whether it happened.
async function chamarExecutor(ctx, { wave, efeito, etapa, prompt, dados = {} }) {
  ctx.etapa = etapa;
  marcar(ctx, wave, efeito, 'antes', dados);
  const r = await ctx.runner.agente(ctx.o.agente, prompt, ctx.alvo);
  marcar(ctx, wave, efeito, 'depois', { ok: r.ok !== false });
  eventoDeChamada(ctx, etapa, ctx.o.agente, r);
  return r;
}

// Two failures with the same signature point at the medium (quota, credential, missing CLI), not the wave.
const assinaturaDaFalha = (r) => (r.estourouPrazo ? 'prazo' : (`${r.erro ?? ''}\n${r.saida ?? ''}`.split('\n').map((l) => l.trim()).find(Boolean) ?? '').toLowerCase().replace(/\d/g, '#').slice(0, 80));

// The wave call, with one new attempt when the agent does not finish.
async function passoAgente(ctx, w, registro, dados) {
  const prompt = readFileSync(registro.prompt, 'utf8');
  const assinaturas = [];
  for (let chamada = 1; chamada <= 2; chamada++) {
    registro.agente = await chamarExecutor(ctx, { wave: w.wave, efeito: 'agente', etapa: 'agente', prompt, dados });
    if (registro.agente.ok !== false) return { ok: true };
    const assinatura = assinaturaDaFalha(registro.agente);
    assinaturas.push(assinatura);
    licao(ctx, { tipo: 'agente', texto: `wave ${w.wave}: o agente não concluiu (${assinatura})`, prova: primeiraLinha(registro.agente.erro || registro.agente.saida) });
  }
  return { ok: false, assinaturas };
}

async function passoCommit(ctx, wave, mensagem) {
  ctx.etapa = 'commit';
  marcar(ctx, wave, 'commit', 'antes');
  const r = await commitDaWave({ isolamento: ctx.estado.isolamento, git: ctx.git, mensagem });
  marcar(ctx, wave, 'commit', 'depois', { sha: r.sha });
  registrarEvento(ctx, 'commit', { ok: r.feito, motivo: r.motivo });
}

// Build with two repairs: one with the error, a second with the touched files.
async function passoBuild(ctx, w, tocados) {
  const { build } = ctx.comandos;
  let b = await rodarShell(ctx, 'build', build);
  for (const tentativa of [1, 2]) {
    if (b.ok) break;
    const efeito = `reparo-${tentativa}`;
    // A repair that already ran before an interruption counts as spent.
    if (efeitoPendente(ctx.estado, w.wave, efeito) === 'concluido') continue;
    const erro = b.erro || b.saida;
    const lista = tocados();
    licao(ctx, { tipo: 'build', texto: `wave ${w.wave} quebrou o build${tentativa === 2 ? ' de novo' : ''} em ${arquivoDoErro(erro, lista)}: ${primeiraLinha(erro)}`, prova: primeiraLinha(erro) });
    const prompt = tentativa === 1
      ? `O build quebrou depois da wave ${w.wave}. Corrija a causa, sem desfazer a wave, e faça commit.\n\n${erro}`
      : `O build quebrou de novo depois da wave ${w.wave}. Arquivos tocados nesta wave:\n${lista.map((f) => `- ${f}`).join('\n') || '- (nenhum identificado)'}\n\nIsole o arquivo culpado, corrija só ele sem desfazer a wave e faça commit.\n\n${erro}`;
    await chamarExecutor(ctx, { wave: w.wave, efeito, etapa: 'reparo', prompt });
    await passoCommit(ctx, w.wave, `wave ${w.wave}: reparo ${tentativa} do build`);
    b = await rodarShell(ctx, 'build', build);
  }
  return b;
}

// Third build failure: the orchestrator reverts and checks; the executor is never asked to reset.
async function passoReversao(ctx, w, registro, texto) {
  ctx.etapa = 'reversao';
  marcar(ctx, w.wave, 'reversao', 'antes', { texto });
  const r = await reverterPara({ isolamento: ctx.estado.isolamento, git: ctx.git, sha: registro.shaAntes, build: () => ctx.runner.shell(ctx.comandos.build, ctx.alvo) });
  marcar(ctx, w.wave, 'reversao', 'depois', { feita: r.feita, confirmada: r.confirmada });
  registrarEvento(ctx, 'reversao', { ok: r.confirmada, motivo: r.motivo });
  Object.assign(registro, {
    build: false, publicado: false, revertido: r.confirmada, licao: texto,
    reversao: { feita: r.feita, confirmada: r.confirmada, sha: r.sha, motivo: r.motivo },
    revisao: { veredito: r.confirmada ? 'revertida' : 'reversão não confirmada' },
  });
  if (r.confirmada) ctx.revertidas.push({ wave: w.wave, areas: w.areas, licao: texto });
}

// Publish by mode: preview per wave, or production per wave only by the owner's explicit choice. Returns
// { ok, erro }; a publication of unknown outcome is checked on the served page before being repeated.
async function publicar(ctx, chave, comando, url, sentinela) {
  ctx.etapa = 'publicacao';
  const situacao = efeitoPendente(ctx.estado, chave, 'publicacao');
  if (situacao === 'concluido') return { ok: marcaDe(ctx, chave, 'publicacao').ok === true };
  if (situacao === 'incerto') {
    const chegada = await aguardarPublicacao(url, sentinela, { buscar: ctx.runner.buscar, esperar: ctx.runner.esperar, tetoMs: 0 });
    if (chegada.chegou) { marcar(ctx, chave, 'publicacao', 'depois', { ok: true }); return { ok: true }; }
  }
  marcar(ctx, chave, 'publicacao', 'antes', { sentinela });
  const r = await rodarShell(ctx, 'publicacao', comando);
  marcar(ctx, chave, 'publicacao', 'depois', { ok: r.ok });
  return r;
}

async function esperarSentinela(ctx, url, sentinela) {
  ctx.etapa = 'sentinela';
  const chegada = await aguardarPublicacao(url, sentinela, { buscar: ctx.runner.buscar, esperar: ctx.runner.esperar, intervaloMs: ctx.o.intervaloMs, tetoMs: ctx.o.tetoMs });
  registrarEvento(ctx, 'sentinela', { ok: chegada.chegou, ms: chegada.ms });
  return chegada;
}

function semMedida(registro, motivo) {
  registro.medida = motivo;
  registro.revisao = { veredito: 'sem medida' };
}

async function passoRevisor(ctx, w, registro, depois) {
  ctx.etapa = 'revisor';
  const { revisor } = ctx.o;
  const r = await ctx.runner.leitor(revisor, reviewPrompt(w, { comparacao: registro.revisao, diag: depois, resumo: conteudoDe(join(ctx.alvo, `RESUMO-WAVE-${w.wave}.md`)) }), ctx.alvo);
  eventoDeChamada(ctx, 'revisor', revisor, r);
  const parecer = (r.saida || r.erro || 'Revisor sem resposta.').trim().split('\n').slice(0, 20).join('\n');
  const arquivo = join(ctx.dir, `REVISAO-WAVE-${w.wave}.md`);
  writeFileSync(arquivo, `${parecer}\n`);
  ctx.estado.parecer = parecer;
  registro.parecer = arquivo;
  registro.revisor = revisor;
}

// Measure only after the publication arrived (sentinel in the served HTML); never "delta: 0" by mistake.
async function passoMedida(ctx, w, registro, publicou) {
  const chegada = publicou ? await esperarSentinela(ctx, ctx.urlMedida, registro.sentinela) : { chegou: true, tentativas: 0, ms: 0 };
  registro.publicacao = chegada;
  if (!chegada.chegou) return semMedida(registro, 'publicação não chegou em 10 min');
  let depois;
  try { depois = await diagnosticar(ctx, ctx.urlMedida, `wave-${w.wave}`); } catch (e) {
    licao(ctx, { tipo: 'captura', texto: `wave ${w.wave}: a captura falhou`, prova: `${ctx.urlMedida}: ${primeiraLinha(e.message)}` });
    return semMedida(registro, 'sem medida: captura falhou');
  }
  registro.revisao = compareDiagnoses(ctx.atual, depois, { areas: w.areas, metas: w.metasPorArea, premissas: w.premissas });
  // A drop inside the measured noise of the area (desempenho swings 5 points unchanged) is not a lesson.
  for (const a of registro.revisao.areas.filter((x) => x.delta <= -5 && -x.delta > noiseOf(x.area))) licao(ctx, { tipo: 'regressao', texto: `${a.titulo} caiu de ${a.antes} para ${a.depois} depois da wave ${w.wave}`, prova: `${a.antes} para ${a.depois}` });
  // A refuted bet: the area did not move with these functions; the next wave and the final round know it.
  for (const r of registro.revisao.premissas?.refutadas ?? []) licao(ctx, { tipo: 'premissa', texto: `a aposta em ${r.titulo} não se confirmou (esperado +${r.esperado}, medido ${r.medido > 0 ? '+' : ''}${r.medido}) com ${registro.funcoes.slice(0, 3).join(', ') || 'as decisões da wave'}`, prova: `${r.titulo}: ${r.medido > 0 ? '+' : ''}${r.medido}` });
  medidaAtual(ctx, depois, `wave-${w.wave}`);
  if (ctx.o.revisor) await passoRevisor(ctx, w, registro, depois);
}

// Complete the handoff summary: touched files (agent plus mtime, origin marked) and the measure. The
// executor's text is input, never judgement.
function passoResumo(ctx, w, registro, tocados) {
  ctx.etapa = 'resumo';
  const arquivoResumo = join(ctx.alvo, `RESUMO-WAVE-${w.wave}.md`);
  const lido = parseSummary(conteudoDe(arquivoResumo) ?? '');
  const doAgente = lido.arquivos;
  lido.arquivos = [...doAgente.map((a) => `${a} (agente)`), ...tocados().filter((f) => !doAgente.includes(f)).map((f) => `${f} (mtime)`)];
  const rev = registro.revisao;
  lido.medida = rev?.areas
    ? [`veredito ${rev.veredito}: nota geral de ${rev.antes} para ${rev.depois}${rev.motivoVeredito ? `; ${rev.motivoVeredito}` : ''}`, ...rev.areas.filter((a) => w.areas.includes(a.area)).map((a) => `${a.titulo}: ${a.antes} para ${a.depois}`), ...(rev.premissas?.linhas ?? []).map((l) => `aposta: ${l}`)].join('\n')
    : registro.medida ?? rev?.veredito ?? '';
  const completo = renderSummary(w.wave, lido, w.titulo);
  writeFileSync(arquivoResumo, completo);
  writeFileSync(join(ctx.dir, `resumo-wave-${w.wave}.md`), completo);
  registro.resumo = { decisoes: lido.decisoes.length, arquivos: lido.arquivos.length, naoFuncionou: lido.naoFuncionou };
  for (const linha of lido.naoFuncionou) licao(ctx, { tipo: tipoDaLinha(linha), texto: linha, prova: `RESUMO-WAVE-${w.wave}.md` });
  ctx.estado.passagem = { proxima: lido.proxima, naoFuncionou: lido.naoFuncionou };
}

// Records the wave and applies the pause rule. Returns the reason to pause, or null to go on.
function concluirWave(ctx, w, registro, { assinaturas = null, semReversao = false } = {}) {
  const { estado } = ctx;
  ctx.historico.push(registro);
  gravarHistorico(ctx);
  registrarEvento(ctx, 'veredito', { veredito: registro.revisao?.veredito ?? null, delta: registro.revisao?.delta ?? null, motivo: registro.medida ?? null });
  estado.falhasSeguidas = assinaturas ? estado.falhasSeguidas + 1 : 0;
  estado.ultimaFalha = assinaturas?.at(-1) ?? null;
  let motivo = null;
  if (semReversao) {
    motivo = 'build quebrado e reversão não confirmada';
    // If the reset ran, the work of the wave is gone and it starts over; otherwise the owner may fix the
    // tree and the resumed run goes on from the build.
    esquecerEfeitos(ctx, w.wave, registro.reversao.feita ? null : ['commit', 'reparo-1', 'reparo-2', 'reversao']);
  } else if (assinaturas && assinaturas[0] === assinaturas[1]) motivo = `o agente falhou duas vezes com o mesmo erro na wave ${w.wave}: ${assinaturas[0]}`;
  else if (assinaturas && estado.falhasSeguidas >= 2) motivo = 'o agente não concluiu duas waves seguidas';
  if (motivo) {
    if (assinaturas) esquecerEfeitos(ctx, w.wave);
    salvarEstado(ctx, { proximaWave: w.wave });
    return motivo;
  }
  salvarEstado(ctx, { wavesConcluidas: [...estado.wavesConcluidas, w.wave], proximaWave: w.wave + 1, etapa: 'entre-waves' });
  const { ateWave } = ctx.o;
  return ateWave != null && w.wave >= ateWave ? `pausa pedida: --ate-wave ${ateWave}` : null;
}

// One executed wave, from the prompt to the verdict. Steps already done before an interruption are not
// repeated. Returns the reason to pause, or null.
async function executarWave(ctx, w) {
  const isolamento = ctx.estado.isolamento;
  const marca = marcaDe(ctx, w.wave, 'agente');
  const situacao = efeitoPendente(ctx.estado, w.wave, 'agente');
  const agenteFeito = situacao === 'concluido' && marca.ok === true;
  const shaAntes = marca?.shaAntes ?? await cabecaDe({ isolamento, git: ctx.git }) ?? readGit(ctx.alvo)?.sha ?? null;
  const sentinela = `${w.wave}-${shaAntes?.slice(0, 7) ?? 'sem-sha'}`;
  const inicio = agenteFeito ? marca.inicio : Date.now();
  const registro = novoRegistro(ctx, w, shaAntes, sentinela);
  ctx.log(`Wave ${w.wave}: ${w.titulo}`);
  if (situacao === 'incerto') {
    registrarEvento(ctx, 'retomada', { motivo: 'resultado incerto do agente' });
    // Only the run's own worktree goes back to the starting point; in place nothing is touched.
    if (isolamento.modo === 'worktree') {
      const volta = await reverterPara({ isolamento, git: ctx.git, sha: shaAntes });
      registrarEvento(ctx, 'reversao', { ok: volta.confirmada, motivo: volta.motivo });
      if (!volta.confirmada) return `a worktree não voltou ao ponto de partida da wave ${w.wave}: ${volta.motivo}`;
    }
  }
  if (!agenteFeito) {
    gravarPrompt(ctx, w, sentinela);
    writeFileSync(join(ctx.alvo, `RESUMO-WAVE-${w.wave}.md`), summarySkeleton(w.wave, w.titulo));
    const r = await passoAgente(ctx, w, registro, { shaAntes, inicio });
    if (!r.ok) {
      Object.assign(registro, { estado: 'nao-executada', revisao: { veredito: 'não executada' } });
      return concluirWave(ctx, w, registro, { assinaturas: r.assinaturas });
    }
  } else registro.agente = { ok: true, saida: '', erro: '' };

  // Files the wave touched, by mtime. The threshold is anchored on the prompt file written just
  // before the wave, not on Date.now() alone: on Linux a file's mtime comes from the kernel's tick
  // clock, which lags the wall clock by a few ms, so a file the agent writes right after
  // `inicio` would otherwise carry an older stamp and be missed (CI of 12/11/2026).
  const marcaDaWave = () => { try { return Math.min(inicio, statSync(registro.prompt).mtimeMs); } catch { return inicio; } };
  const tocados = () => filesChangedSince(ctx.alvo, marcaDaWave() - 1).filter((f) => !/^RESUMO-WAVE-/.test(f));

  // A revert already started is finished first: the tree may no longer hold the work of the wave.
  let quebra = marcaDe(ctx, w.wave, 'reversao')?.texto ?? null;
  if (!quebra) {
    await passoCommit(ctx, w.wave, `wave ${w.wave}: ${w.titulo}`);
    // Publishing with a broken build never happens: the measured URL would lie.
    if (ctx.comandos.build) {
      const b = await passoBuild(ctx, w, tocados);
      if (b.ok) registro.build = true;
      else {
        const erro = b.erro || b.saida;
        quebra = `wave ${w.wave} quebrou o build em ${arquivoDoErro(erro, tocados())}: ${primeiraLinha(erro)}`;
        licao(ctx, { tipo: 'build', texto: quebra, prova: primeiraLinha(erro) });
      }
    } else if (ctx.publicaNaWave) registro.aviso = SEM_BUILD;
  }
  if (quebra) {
    await passoReversao(ctx, w, registro, quebra);
    return concluirWave(ctx, w, registro, { semReversao: !registro.reversao.confirmada });
  }

  let publicou = false;
  let falhaDaPublicacao = null;
  if (ctx.publicaNaWave) {
    const r = await publicar(ctx, w.wave, ctx.modo === 'previa' ? ctx.comandos.previa : ctx.comandos.publicar, ctx.urlMedida, sentinela);
    publicou = registro.publicado = r.ok;
    if (!r.ok) falhaDaPublicacao = primeiraLinha(r.erro || r.saida);
  }
  if (falhaDaPublicacao) {
    // Measuring now would read the previous deployment and teach false lessons.
    licao(ctx, { tipo: 'publicacao', texto: `wave ${w.wave}: a publicação falhou`, prova: falhaDaPublicacao });
    semMedida(registro, 'sem medida: publicação falhou');
  } else if (ctx.medeNaWave) await passoMedida(ctx, w, registro, publicou);
  else registro.medida = SEM_PREVIA;

  passoResumo(ctx, w, registro, tocados);
  return concluirWave(ctx, w, registro);
}

async function rodarWave(ctx, w) {
  ctx.waveAtual = w.wave;
  const ajustada = ajustarWave(ctx, w);
  if (ctx.executar) return executarWave(ctx, ajustada);
  ensaiarWave(ctx, ajustada);
  return null;
}

// The final round starts from what is really on the air and from what did not hold.
async function prepararRodadaFinal(ctx) {
  const { o, historico } = ctx;
  // A wave whose publication never arrived leaves the measure stale: wait once more for the last sentinel.
  const ultima = historico.at(-1);
  if (ctx.executar && ultima?.publicado && ultima.revisao?.veredito === 'sem medida') {
    const chegada = await esperarSentinela(ctx, ctx.urlMedida, ultima.sentinela);
    if (chegada.chegou) {
      try { medidaAtual(ctx, await diagnosticar(ctx, ctx.urlMedida, 'antes-da-rodada-final'), 'antes-da-rodada-final'); }
      catch (e) { licao(ctx, { tipo: 'captura', texto: 'captura antes da rodada final falhou', prova: `${ctx.urlMedida}: ${primeiraLinha(e.message)}` }); }
    }
  }
  // Bets that did not hold come back to the final round asking for another approach, never the same functions.
  const premissasRefutadas = historico.flatMap((h) => (h.revisao?.premissas?.refutadas ?? []).map((r) => ({ ...r, wave: h.wave, funcoes: h.funcoes ?? [] })));
  return finalRound(ctx.inicial, ctx.atual, { repo: o.repo, mapa: ctx.mapa, referencias: ctx.refs, wavesRevertidas: ctx.revertidas, premissasRefutadas });
}

// ---------- closing: pause or final report ----------

const ondeEstaOTrabalho = (isolamento) => (isolamento?.modo === 'worktree' ? `Trabalho na branch ${isolamento.branch} (worktree em ${isolamento.pasta})` : null);

// Fields every report has, paused or finished.
function cabecalhoDoRelatorio(ctx, estado) {
  const { o, mapa } = ctx;
  return {
    url: o.url,
    executado: ctx.executar,
    agente: o.agente,
    revisor: o.revisor,
    modo: ctx.modo,
    comandos: ctx.comandos,
    buildOrigem: ctx.buildOrigem,
    publicarOrigem: ctx.publicarOrigem,
    publicarSugerido: ctx.publicarSugerido,
    semente: o.semente,
    ousadia: o.ousadia,
    modelo: o.modelo,
    tetoUsd: o.tetoUsd,
    metadados: ctx.metadados,
    mapa: mapa ? { arquivo: 'mapa-do-repo.md', parcial: mapa.parcial, lacunas: mapa.lacunas.length, leitura: mapa.leitura ?? null } : null,
    referencias: ctx.refs.map((r) => ({ url: r.url, pontuacao: r.pontuacao })),
    inicial: ctx.inicial.pontuacao,
    vereditos: ctx.historico.map((h) => ({ wave: h.wave, veredito: h.revisao?.veredito ?? h.medida ?? null })),
    historico: ctx.historico,
    pasta: ctx.dir,
    pastaDoHost: ctx.pastaDoHost,
    corrida: ctx.corrida,
    estado,
    isolamento: ctx.executar ? ctx.estado.isolamento : null,
    trabalho: ondeEstaOTrabalho(ctx.estado.isolamento),
    rastro: summarizeTrace(lerRastro(ctx.rastro.arquivo)),
    eventos: ctx.rastro.arquivo,
  };
}

// Pausing is not failing: partial report, resume point and nothing published at the end.
function pausar(ctx, motivo) {
  const wave = ctx.estado.proximaWave;
  registrarEvento(ctx, 'pausa', { motivo });
  salvarEstado(ctx, { estado: 'pausada', motivo });
  const { isolamento } = ctx.estado;
  const relatorio = {
    ...cabecalhoDoRelatorio(ctx, 'pausada'),
    final: null,
    publicacaoFinal: null,
    licoes: lerLicoes(ctx.pastaDoHost),
    retomada: { wave, motivo, comando: `node src/cli.mjs evoluir --retomar ${ctx.dir}` },
    aviso: isolamento.modo === 'worktree'
      ? `A última versão com build verde continua disponível na branch ${isolamento.branch}.`
      : `A última versão com build verde continua disponível; confira a árvore em ${isolamento.pasta} antes de retomar.`,
  };
  gravarJson(join(ctx.dir, 'relatorio.json'), relatorio);
  ctx.log(`Corrida pausada: ${motivo}. ${relatorio.aviso} Para continuar: ${relatorio.retomada.comando}`);
  return relatorio;
}

// Production once, at the end, unless the owner chose production per wave.
async function publicarNoFim(ctx) {
  const { o, comandos } = ctx;
  if (!comandos.publicar || ctx.modo === 'producao-por-wave') return null;
  const aviso = comandos.build ? null : SEM_BUILD;
  if (!ctx.executar) return { passos: [comandos.publicar, `node src/cli.mjs diagnosticar ${o.url}`], aviso };
  const ultima = ctx.historico.at(-1);
  if (ultima?.build === false || ultima?.agente?.ok === false) return { ok: false, chegada: { chegou: false }, aviso: 'Última wave sem build ou execução concluída; publicação final não executada.' };
  const { ok } = await publicar(ctx, 'final', comandos.publicar, o.url, ultima.sentinela);
  const chegada = ok ? await esperarSentinela(ctx, o.url, ultima.sentinela) : { chegou: false, tentativas: 0, ms: 0 };
  // The dedicated final inspection captures the served result even when arrival fails.
  return { ok, chegada, aviso };
}

async function fechar(ctx, fechamento, podaInicio) {
  const { o, comandos, historico, executar } = ctx;
  ctx.waveAtual = fechamento?.wave ?? historico.at(-1)?.wave ?? 0;
  const publicacaoFinal = await publicarNoFim(ctx);
  // Never silently close with wave 5/6 or the initial screenshot. A missing sentinel means the
  // observed page is useful evidence, but not proof that our final delivery is online.
  const alvoFinal = comandos.publicar ? o.url : ctx.medeNaWave ? ctx.urlMedida : null;
  const entrega = { executado: executar, alvo: alvoFinal, capturaFinal: false, sentinela: historico.at(-1)?.sentinela ?? null, sentinelaConfirmada: false, motivo: null };
  if (executar && alvoFinal) {
    const ultima = historico.at(-1);
    const chegada = publicacaoFinal?.chegada ?? await esperarSentinela(ctx, alvoFinal, entrega.sentinela);
    entrega.sentinelaConfirmada = chegada.chegou && ultima?.build !== false && ultima?.agente?.ok !== false && (publicacaoFinal ? publicacaoFinal.ok === true : !ctx.publicaNaWave || ultima?.publicado === true);
    try { ctx.atual = await diagnosticar(ctx, alvoFinal, 'vistoria-final'); entrega.capturaFinal = true; }
    catch (error) { entrega.motivo = `Vistoria final sem captura: ${String(error.message).slice(0, 300)}`; licao(ctx, { tipo: 'captura', texto: entrega.motivo, prova: alvoFinal }); }
  } else entrega.motivo = executar ? 'Sem URL de prévia ou publicação para conferir a entrega.' : 'Ensaio: nenhuma entrega executada.';
  ctx.etapa = 'fechamento';
  const { inicial, atual, mapa } = ctx;
  const fechamentoRecursivo = saveClosure(inicial, atual, { pasta: ctx.dir, repo: o.repo, entrega, historico });
  const comparacao = compareDiagnoses(inicial, atual);
  if (!fechamentoRecursivo.vistoria.comparavel) Object.assign(comparacao, { veredito: 'inconclusiva', delta: null, resolvidos: [], amostra: { comparavel: false, motivos: fechamentoRecursivo.vistoria.motivos } });

  const podaFim = podarCapturas(ctx.pastaDoHost);
  const todasLicoes = lerLicoes(ctx.pastaDoHost);
  const lacunas = executar ? atual.achados : fechamento.achados;
  const sintese = synthesizeFindings(lacunas, { lacunasDoMapa: atual.refinamento === 'limpeza' || atual.analiseContextual ? [] : mapa?.lacunas ?? [] });
  registrarEvento(ctx, 'fim', { ok: true });
  const relatorio = {
    ...cabecalhoDoRelatorio(ctx, 'concluida'),
    final: fechamentoRecursivo.vistoria.notas.final,
    dadosDecisao: atual.dadosDecisao,
    comparacao,
    ...fechamentoRecursivo,
    lacunas,
    proximosPassos: sintese.proximosPassos,
    gapsRestantes: (executar ? atual.achados.filter((a) => a.severidade >= 2) : fechamento.achados).map((a) => a.gap),
    licoes: todasLicoes,
    licoesRepetidas: todasLicoes.filter((l) => l.tipo === 'regressao' && (l.ocorrencias ?? 1) >= 2),
    publicacaoFinal,
    poda: { arquivos: podaInicio.arquivos + podaFim.arquivos, mb: Number((podaInicio.mb + podaFim.mb).toFixed(2)) },
  };
  gravarJson(join(ctx.dir, 'relatorio.json'), relatorio);
  // Right under the title: the report ends with the continuation prompt.
  const [titulo, ...corpo] = finalReportToMarkdown(relatorio).split('\n');
  writeFileSync(join(ctx.dir, 'RELATORIO-FINAL.md'), [titulo, ...(relatorio.trabalho ? ['', relatorio.trabalho] : []), ...corpo].join('\n'));
  if (relatorio.trabalho) ctx.log(relatorio.trabalho);
  salvarEstado(ctx, { estado: 'concluida', etapa: 'fim' });
  return relatorio;
}

async function conduzir(ctx) {
  const podaInicio = podarCapturas(ctx.pastaDoHost);
  salvarEstado(ctx);
  if (ctx.retomada) registrarEvento(ctx, 'retomada', { wave: ctx.estado.proximaWave, motivo: ctx.motivoAnterior });
  ctx.mapa = await mapearRepositorio(ctx);
  definirModo(ctx);
  await isolarAlvo(ctx);
  await planejar(ctx);
  // Strictly sequential: wave N+1 starts only after the measure (or the "sem medida" mark) of wave N.
  for (const w of ctx.plano.waves.filter((x) => !ctx.estado.wavesConcluidas.includes(x.wave))) {
    const motivo = await rodarWave(ctx, w);
    if (motivo) return pausar(ctx, motivo);
  }
  let fechamento = null;
  if (!ctx.estado.wavesConcluidas.includes(ctx.plano.waves.length + 1)) {
    ctx.waveAtual = ctx.plano.waves.length + 1;
    fechamento = await prepararRodadaFinal(ctx);
    const motivo = await rodarWave(ctx, fechamento);
    if (motivo) return pausar(ctx, motivo);
  }
  return fechar(ctx, fechamento, podaInicio);
}

// `metadados` is opaque to this module: kept in estado.json and returned in the report. `modelo` and
// `tetoUsd` are only recorded; the runner given by the caller applies them. `git` has no effect: the git
// of a run is runner.git. `leitor` is an optional cheap reader called only when the map is partial
// (candidate: the orchestrator's `classificacao` task); no LLM here.
export async function runEvolution({
  url,
  urlRevisao = null,
  repo = null,
  agente = 'claude',
  revisor = null,
  leitor = null,
  build = null,
  previa = null,
  publicar = null,
  producaoPorWave = false,
  referencias = [],
  executar = false,
  ousadia = 2,
  objetivoCriativo = null,
  orcamentoCriativoKb,
  modoRefinamento = 'auto',
  pedido = '',
  contextoDados = null,
  semente = null,
  intervaloMs = 15000,
  tetoMs = 600000,
  pasta = null,
  corrida = null,
  retomar = null,
  ateWave = null,
  isolar = true,
  raizWorktrees = null,
  preparar = null,
  modelo = null,
  tetoUsd = null,
  metadados = null,
  agora = () => new Date(),
  capturar,
  mapear = mapRepo,
  runner = runnerPadrao,
  log = () => {},
}) {
  const opcoes = { url, urlRevisao, repo, agente, revisor, build, previa, publicar, producaoPorWave, referencias, ousadia, objetivoCriativo, orcamentoCriativoKb, modoRefinamento, pedido, contextoDados, semente, modelo, tetoUsd, ateWave, intervaloMs, tetoMs, isolar, raizWorktrees, preparar };
  const ctx = abrirCorrida({ retomar, corrida, pasta, executar, ateWave, metadados, agora, runner, capturar, mapear, leitor, log, opcoes });
  if (ctx.pronto) return ctx.pronto;
  try {
    return await conduzir(ctx);
  } catch (e) {
    // The resume point says where the run was; the exception goes up unchanged.
    try { salvarEstado(ctx, { estado: 'falhou', motivo: primeiraLinha(e?.message), etapa: ctx.etapa, waveAtual: ctx.waveAtual }); } catch { /* keep the original error */ }
    throw e;
  } finally {
    ctx.trava?.liberar();
  }
}
