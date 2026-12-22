// Runs the evolution of a site: repository map, diagnosis (and references), five sequential waves and
// the final round. Each wave goes to a coding agent (Claude Code or Codex) in the target repository, then
// build (two repair turns, then revert), preview or production publish by the chosen mode, a wait for the
// publication sentinel, a new diagnosis of the live URL and the before/after comparison with its verdict.
// Lessons per host persist in licoes.json. Without `executar` it only writes the prompts and lists the
// commands. The runner is injected so tests never spawn. Waves never run in parallel: they are incremental
// by design (tokens before layout, layout before motion) and all compete for the same CSS and pages.
// Each run has its own folder (state, trace, lock) and works on an isolated git worktree; a run that
// cannot go on safely pauses with a resume point instead of failing.
import { mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync, statSync, unlinkSync, renameSync, copyFileSync, utimesSync, rmSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { diagnoseSite, planEvolution, compareDiagnoses, finalRound, premisesForWave, diagnosisToMarkdown, wavePrompt, reviewPrompt, summarySkeleton, parseSummary, renderSummary, synthesizeFindings, finalReportToMarkdown, freeChoicesForDiagnosis, newSeed, replanWave, waveIsDone, planFromCycle, readCycle } from './evolucao.mjs';
import { mapRepo, repoMapToMarkdown, readGit, filesChangedSince } from './adaptadores/repositorio.mjs';
import { inspectDelivery, planNextCycle, continuationPrompt, inspectionToMarkdown } from './algoritmos/qualidade/continuidade.mjs';
// Namespaces: baselineNoise and confirmVerdict are also injectable, and an absent one just keeps the default noise.
import * as premissasDaMedida from './algoritmos/qualidade/premissas.mjs';
import * as comparacaoDaMedida from './evolucao/comparacao.mjs';
import { findStaticOutput, startStaticServer } from './servidor.mjs';
import { dataBlock, asData, oneLine, AVISO_DE_DADO } from './algoritmos/codigo/fronteira.mjs';
import { acceptanceCriteria, checkAcceptance, auditSummary } from './algoritmos/qualidade/aceite.mjs';
import { parseReview, judgePrompt, parseJudgment, medianJudgment, criteriaFromStyle } from './algoritmos/qualidade/revisao.mjs';
import { RAIZ } from './taxonomia.mjs';
import { summarizeTrace } from './algoritmos/qualidade/rastro.mjs';
import { AGENTES, LEITORES, runnerPadrao, encerrarRestos, TIMEOUT_AGENTE_MS } from './runner.mjs';
import { abrirRastro, lerRastro } from './rastro.mjs';
import { lessonKey, lessonTransition, lessonEvent, lessonsForPrompt, crossSiteLessons, latestLessons, lessonPrint, functionForArea, sameStack, stackOf } from './algoritmos/qualidade/licoes.mjs';
import { abrirBase, pastaDaBase } from './base.mjs';
import { novaCorrida, abrirEstado, travar, marcarEfeito, efeitoPendente } from './estado.mjs';
import { abrirIsolamento, commitDaWave, reverterPara, cabecaDe, arquivosDaWave } from './adaptadores/isolamento.mjs';

export { TIMEOUT_AGENTE_MS, MAX_BUFFER, AGENTES, LEITORES, runnerPadrao } from './runner.mjs';

// Also used after a manual five-wave execution: evidence remains explicit, never inferred from prose.
export function saveClosure(inicial, final, { pasta, repo = null, ciclo = 2, concluidas = [], ruido, ...evidencias } = {}) {
  mkdirSync(pasta, { recursive: true });
  const vistoria = inspectDelivery(inicial, final, { ...evidencias, comparacao: compareDiagnoses(inicial, final, { ruido }) });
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
const AVISO_LOCAL = 'Medida no build local; a URL de produção só é medida na publicação final.';
const NADA_PARA_SERVIR = 'nada para servir localmente';
const TETO_DO_SERVIDOR_MS = 60000;
// The local server did not come up: the wave stays without a measure, the run goes on.
class SemServidor extends Error {}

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

const todasDoHost = (pasta) => { try { const l = JSON.parse(readFileSync(join(pasta, 'licoes.json'), 'utf8')); return Array.isArray(l) ? l : []; } catch { return []; } };
const gravarDoHost = (pasta, todas) => writeFileSync(join(pasta, 'licoes.json'), JSON.stringify(todas, null, 2));

// Types: build (file and first error line), regressao (area, score before and after), captura (URL and
// error), agente (failed call), publicacao (failed publish command), biblioteca (dependency that does not run in that framework), outro. The same key (lessonKey: no
// numbers) only refreshes date, text and proof and counts one more occurrence; the state is kept.
export function registrarLicao(pasta, { wave, tipo, texto, prova = '', area = null, funcao = null, stack = [], esperado = null, medido = null, evento = null }) {
  mkdirSync(pasta, { recursive: true });
  const todas = todasDoHost(pasta);
  const data = new Date().toISOString();
  const chave = lessonKey({ tipo, area, funcao, stack, texto });
  const campos = { chave, area, funcao, stack, esperado, medido, evento };
  // A lesson of the old format has no key: the same type and text is still the same lesson.
  let igual = todas.find((l) => (l.chave ? l.chave === chave : l.tipo === tipo && l.texto === texto));
  if (igual) Object.assign(igual, campos, { data, texto, ocorrencias: (igual.ocorrencias ?? 1) + 1, vigente: true, estado: igual.estado ?? 'hipotese' }, prova ? { prova } : {});
  else { igual = { data, wave, tipo, texto, prova, vigente: true, ocorrencias: 1, ...campos, estado: 'hipotese' }; todas.push(igual); }
  gravarDoHost(pasta, todas);
  return igual;
}

// ---------- the base between sites: what fails here only warns ----------

const avisarBase = (ctx, motivo) => { ctx.log(motivo); registrarEvento(ctx, 'base', { ok: false, motivo }); };
const baseDe = (ctx) => abrirBase(pastaDaBase(ctx.pastaDoHost), { aviso: (m) => avisarBase(ctx, m) });
const hostDe = (ctx) => new URL(ctx.o.url).hostname;
const perfilDe = (ctx) => ctx.inicial?.perfil ?? null;

// At the start: lessons of other sites with the same stack and profile, and the signature choices of the
// last five deliveries, so this one does not repeat them.
function consultarBase(ctx) {
  ctx.deFora = [];
  ctx.evitar = [];
  try {
    const base = baseDe(ctx);
    ctx.deFora = crossSiteLessons(base.lerLicoes(), { host: hostDe(ctx), stack: ctx.stack, perfil: perfilDe(ctx) });
    const porEntrega = new Map();
    for (const c of base.lerCorridas()) {
      if (c.corrida === ctx.corrida) continue;
      const id = `${c.host}\n${c.corrida}`;
      const antes = porEntrega.get(id);
      porEntrega.delete(id);
      porEntrega.set(id, { ...antes, ...c.escolhas });
    }
    ctx.evitar = [...porEntrega.values()].filter((e) => Object.keys(e).length).slice(-5);
  } catch (e) {
    avisarBase(ctx, `base ilegível: ${primeiraLinha(e.message)}`);
  }
}

// A lesson of a stack the target no longer has expires.
function vencerDeOutraStack(ctx) {
  if (!ctx.executar || !ctx.stack.length) return;
  const todas = todasDoHost(ctx.pastaDoHost);
  const velhas = todas.filter((l) => l.estado !== 'vencida' && !sameStack(l, ctx.stack));
  if (velhas.length) gravarDoHost(ctx.pastaDoHost, todas.map((l) => (velhas.includes(l) ? lessonTransition(l, 'stack-mudou', { stack: ctx.stack }) : l)));
}

const licoesDoPrompt = (ctx) => [...lerLicoes(ctx.pastaDoHost), ...(ctx.deFora ?? [])];
const arquivoDasMostradas = (ctx, wave) => join(ctx.dir, `licoes-wave-${wave}.json`);

// After a measured wave, the lessons that were in its prompt learn what happened. A run resumed in the
// middle of the closing of a wave never counts it twice.
function julgarLicoes(ctx, w, revisao) {
  if (!revisao?.areas || revisao.segundaCapturaFalhou || ['ja-na-meta', 'inconclusiva'].includes(revisao.veredito)) return;
  let mostradas;
  try { mostradas = new Set(lerJson(arquivoDasMostradas(ctx, w.wave))); } catch { return; }
  const todas = todasDoHost(ctx.pastaDoHost);
  const ruidoDe = (area) => premissasDaMedida.noiseOf(area, ctx.ruido ?? undefined);
  let mudou = false;
  const novas = todas.map((l) => {
    const t = l.ultimaTransicao;
    if (!l.chave || !mostradas.has(l.chave) || (t?.corrida === ctx.corrida && t.wave === w.wave)) return l;
    const nova = lessonTransition(l, lessonEvent(l, { areasDaWave: w.areas, areas: revisao.areas, ruidoDe }), { stack: ctx.stack });
    mudou = true;
    return { ...nova, ultimaTransicao: { ...nova.ultimaTransicao, corrida: ctx.corrida, wave: w.wave } };
  });
  if (mudou) gravarDoHost(ctx.pastaDoHost, novas);
}

// Every concluded wave once in corridas.jsonl, and the lessons that are new or changed state.
function registrarNaBase(ctx) {
  if (!ctx.executar) return;
  try {
    const base = baseDe(ctx);
    const host = hostDe(ctx);
    const perfil = perfilDe(ctx);
    const feitas = new Set(base.lerCorridas().filter((c) => c.host === host && c.corrida === ctx.corrida).map((c) => c.wave));
    const eventos = lerRastro(ctx.rastro.arquivo);
    const porWave = summarizeTrace(eventos).porWave;
    for (const h of ctx.historico) {
      if (!ctx.estado.wavesConcluidas.includes(h.wave) || feitas.has(h.wave)) continue;
      const uso = porWave.find((x) => x.wave === h.wave);
      base.registrarCorrida({
        data: ctx.agora().toISOString(), corrida: ctx.corrida, host, perfil, stack: ctx.stack, wave: h.wave, funcoes: h.funcoes ?? [], areas: h.areas ?? [],
        esperado: h.esperado ?? null, medido: h.revisao?.delta ?? null, veredito: h.revisao?.veredito ?? null,
        modelo: eventos.filter((e) => e.wave === h.wave && e.modelo).at(-1)?.modelo ?? ctx.o.modelo ?? null,
        custoUsd: uso?.custoUsd ?? null, tokens: uso?.tokens ?? null, ms: uso?.ms ?? null, escolhas: h.escolhas ?? null,
      });
    }
    const naBase = new Map(latestLessons(base.lerLicoes()).filter((l) => l.host === host).map((l) => [l.chave, lessonPrint(l)]));
    for (const l of todasDoHost(ctx.pastaDoHost)) if (l.chave && naBase.get(l.chave) !== lessonPrint(l)) base.registrarLicao({ ...l, host, perfil });
  } catch (e) {
    avisarBase(ctx, `base não gravada: ${primeiraLinha(e.message)}`);
  }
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
// For the files a resumed run reads back: temporary file and rename, so they are never left half written.
function gravarAtomico(arquivo, valor) {
  const temporario = `${arquivo}.tmp`;
  gravarJson(temporario, valor);
  for (let tentativa = 0; ; tentativa++) {
    try { renameSync(temporario, arquivo); return; } catch (e) {
      // Windows may refuse the rename for a few milliseconds while an indexer or antivirus holds the target.
      if (tentativa >= 20 || !['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
    }
  }
}
const conteudoDe = (arquivo) => (existsSync(arquivo) ? readFileSync(arquivo, 'utf8') : null);

// Opens the run folder (new or resumed): options, lock, trace and state. Returns { pronto } when there is
// nothing left to do in a resumed run.
function abrirCorrida({ retomar, corrida, pasta, executar, ateWave, metadados, agora, runner, capturar, mapear, leitor, log, opcoes }) {
  let salvo = null;
  let dir = retomar;
  if (retomar) {
    salvo = abrirEstado(retomar).ler();
    if (!salvo) throw new Error(`Nada para retomar em ${retomar}: estado.json não encontrado ou ilegível.`);
    if (salvo.estado === 'concluida') return { pronto: lerJson(join(retomar, 'relatorio.json')) };
  }
  // A resumed run is always an execution, with the options it started with; `ateWave` is per call.
  const o = salvo ? { ...opcoes, ...salvo.opcoes, ateWave } : { ...opcoes, semente: opcoes.semente ?? newSeed(), ateWave };
  const executa = salvo ? true : executar;
  if (Boolean(o.servir) !== Boolean(o.urlLocal)) throw new Error('Informe --servir e --url-local juntos: o comando que sobe o site e a URL em que ele responde.');
  if (!AGENTES[o.agente]) throw new Error(`Agente desconhecido: ${o.agente} (use claude ou codex)`);
  if (o.revisor && !LEITORES[o.revisor]) throw new Error(`Revisor desconhecido: ${o.revisor} (use claude ou codex)`);
  if (o.juizVisual && !LEITORES[o.juizVisual]) throw new Error(`Juiz desconhecido: ${o.juizVisual} (use claude ou codex)`);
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
  if (!salvo && ['estado.json', 'plano.json', 'historico.json'].some((f) => existsSync(join(dir, f)))) {
    trava?.liberar();
    throw new Error(`A pasta da corrida já existe: ${dir}. Use --retomar para continuar, ou outro id de corrida.`);
  }
  const armazem = abrirEstado(dir);
  // Read again under the lock: whoever held it may have moved the run forward.
  if (salvo) salvo = armazem.ler() ?? salvo;
  const tentativa = salvo ? (salvo.tentativa ?? 1) + 1 : 1;
  const estado = salvo
    ? { ...salvo, tentativa, estado: 'rodando', motivo: null }
    : { esquema: 1, corrida: id, tentativa, estado: 'rodando', motivo: null, opcoes: o, metadados, pastaDoHost: resolve(pastaDoHost), isolamento: null, wavesConcluidas: [], proximaWave: 1, atual: null, parecer: null, falhasSeguidas: 0, ultimaFalha: null, efeitos: {} };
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
const licao = (ctx, dados) => registrarLicao(ctx.pastaDoHost, { wave: ctx.waveAtual, stack: ctx.stack, evento: { corrida: ctx.corrida, posicao: lerRastro(ctx.rastro.arquivo).length }, ...dados });
// What the runner did not inform stays null, never zero.
const eventoDeChamada = (ctx, etapa, nome, r) => registrarEvento(ctx, etapa, {
  agente: nome, ok: r.ok !== false, ms: r.ms ?? null, codigo: r.codigo ?? null,
  modelo: r.modelo ?? ctx.o.modelo ?? null, tokens: r.uso ?? null, custoUsd: r.custoUsd ?? null,
});

// Only publishing runs with the deploy credentials in the environment; the build never needs them.
async function rodarShell(ctx, etapa, comando) {
  ctx.etapa = etapa;
  const r = await ctx.runner.shell(comando, ctx.alvo, { completo: etapa === 'publicacao' });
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
  // Without a preview or a review URL, the executed run measures the local build of its own tree.
  ctx.local = ctx.executar && !ctx.medeNaWave;
  ctx.medicao = !ctx.executar ? null : o.urlRevisao ? 'revisao' : ctx.modo === 'previa' ? 'previa' : ctx.medeNaWave ? 'producao' : null;
  if (o.servir && !ctx.local) ctx.log('--servir ignorado: esta corrida mede numa URL publicada.');
}

async function isolarAlvo(ctx) {
  ctx.alvo = ctx.o.repo;
  if (!ctx.executar) return;
  ctx.etapa = 'isolamento';
  let isolamento = ctx.estado.isolamento;
  // Nothing recorded, or a record that no longer stands (interruption before it was saved, folder removed):
  // open again, which reuses the worktree and the branch of this run.
  const perdida = isolamento?.modo === 'worktree' && !existsSync(isolamento.pasta ?? '');
  if (!isolamento?.modo || !isolamento.pasta || perdida) {
    const { repo, raizWorktrees, isolar, preparar } = ctx.o;
    const shell = (comando, pasta) => ctx.runner.shell(comando, pasta, { completo: true });
    isolamento = await abrirIsolamento({ repo, corrida: ctx.corrida, pastaCorrida: ctx.dir, git: ctx.git, ...(raizWorktrees ? { raiz: raizWorktrees } : { destino: join(ctx.dir, 'alvo') }), isolar, preparar, shell, log: ctx.log });
    // No silent fallback to the owner's tree: working in place is only ever the owner's choice.
    if (isolamento.modo === 'indisponivel') throw new Error(`Não foi possível isolar a corrida: ${isolamento.motivo}. Para trabalhar no próprio repositório, rode de novo com --no-lugar.`);
    // What was not committed went away with the folder: the pending wave starts over.
    if (perdida) esquecerEfeitos(ctx, ctx.estado.proximaWave);
  }
  ctx.alvo = isolamento.pasta;
  salvarEstado(ctx, { isolamento });
}

const opcoesDoDiagnostico = (ctx, rotulo) => ({ modo: ctx.o.modoRefinamento, pedido: ctx.o.pedido, contextoDados: rotulo.startsWith('referencia-') ? null : ctx.o.contextoDados });

function gravarDiagnostico(ctx, rotulo, d) {
  gravarJson(join(ctx.dir, `diagnostico-${rotulo}.json`), d);
  writeFileSync(join(ctx.dir, `diagnostico-${rotulo}.md`), diagnosisToMarkdown(d));
}

// `extra` ({ rotas, reserva }) goes to the camera for captures of the site itself, never for references.
async function diagnosticar(ctx, alvo, rotulo, extra = null) {
  ctx.etapa = 'diagnostico';
  ctx.log(`Diagnosticando ${alvo} (${rotulo})`);
  const inicio = Date.now();
  const captura = await ctx.capturar(alvo, join(ctx.dir, rotulo), ...(extra ? [extra] : []));
  // Measuring on the local build, the original site may be offline or only a name: a warning, not a lesson.
  const origem = (u) => { try { return new URL(u).origin; } catch { return null; } };
  const foraDaMedida = ctx.local && origem(alvo) === origem(ctx.o.url) && origem(alvo) !== origem(ctx.o.urlLocal);
  for (const p of (captura.paginas ?? []).filter((p) => !p.inspecao)) {
    if (!foraDaMedida) licao(ctx, { tipo: 'captura', texto: `página sem leitura: ${p.url}`, prova: p.erro ?? p.url });
    else if (!ctx.estado.avisoOrigem) {
      salvarEstado(ctx, { avisoOrigem: `Aviso: a URL de origem não foi lida (${oneLine(p.url, { max: 200 })}); conferir se ela está no ar.` });
      ctx.log(ctx.estado.avisoOrigem);
    }
  }
  const d = diagnoseSite(captura, opcoesDoDiagnostico(ctx, rotulo));
  d.provasCaptura = (captura.paginas ?? []).flatMap((p) => (p.telas ?? []).map((t) => ({ pagina: p.url, largura: t.largura, arquivo: t.captura ?? null, transformada: t.capturaTransformada ?? false, ...(t.recortes ? { recortes: t.recortes } : {}) })));
  for (const t of (captura.paginas ?? []).flatMap((p) => p.telas ?? [])) if (t.avisoRecorte) ctx.log(`Aviso (${rotulo}, ${t.largura} px): ${oneLine(t.avisoRecorte, { max: 200 })}`);
  gravarDiagnostico(ctx, rotulo, d);
  registrarEvento(ctx, 'diagnostico', { rotulo, ok: true, ms: Date.now() - inicio });
  return { d, captura };
}

// ---------- where and how the site is measured ----------

// The routes of the baseline, moved to the address of this measure (the local port changes each time).
const rotasEm = (rotas, url) => rotas?.map((r) => { try { const u = new URL(r); return new URL(u.pathname + u.search, url).href; } catch { return r; } }) ?? null;

// The held-back pages are scored apart: never in a prompt, a lesson or a verdict.
function notaDaReserva(ctx, captura) {
  const paginas = captura.reserva?.paginas;
  return paginas?.length ? diagnoseSite({ ...captura, reserva: undefined, paginas }, opcoesDoDiagnostico(ctx, 'reserva')).pontuacao : null;
}

// What identifies a measure: where, which sentinel and which commit. Equal on all three, it is not taken again.
const medidaFeita = async (ctx, url, sentinela, arquivo) => ({ alvo: ctx.local && url !== ctx.o.url ? 'local' : url, sentinela, commit: await cabecaDe({ isolamento: ctx.estado.isolamento, git: ctx.git }), arquivo });

async function responde(ctx, url) {
  let prazo;
  try {
    await Promise.race([ctx.runner.buscar(url), new Promise((_, falha) => { prazo = setTimeout(() => falha(new Error('sem resposta')), 5000); })]);
    return true;
  } catch { return false; } finally { clearTimeout(prazo); }
}

const naPagina = async (ctx, url, sentinela) => (await aguardarPublicacao(url, sentinela, { buscar: ctx.runner.buscar, esperar: ctx.runner.esperar, intervaloMs: 1000, tetoMs: 10000 })).chegou;

// Serves the local build (or runs the owner's command), measures and always takes the server down.
async function comServidor(ctx, usar) {
  const { servir, urlLocal, url } = ctx.o;
  ctx.etapa = 'servidor';
  if (ctx.medicao === 'local-comando') {
    // Something already answering there is not this tree (the owner's own server, most likely).
    if (await responde(ctx, urlLocal)) throw new SemServidor('a URL local já respondia antes de iniciar o comando');
    if (!ctx.runner.iniciar) throw new SemServidor('o executor não sabe iniciar o comando de --servir');
    let processo;
    try { processo = ctx.runner.iniciar(servir, ctx.alvo); }
    catch (e) { throw new SemServidor(`o comando de --servir não iniciou: ${primeiraLinha(e.message)}`); }
    try {
      const inicio = Date.now();
      for (let decorrido = 0; !(await responde(ctx, urlLocal)); decorrido += 1000) {
        if (Math.max(decorrido, Date.now() - inicio) >= TETO_DO_SERVIDOR_MS) throw new SemServidor('a URL local não respondeu em 60 s');
        await ctx.runner.esperar(1000);
      }
      ctx.urlMedida = urlLocal;
      return await usar(urlLocal);
    } finally { await processo.parar(); }
  }
  const pasta = findStaticOutput(ctx.alvo);
  if (!pasta) throw new SemServidor(NADA_PARA_SERVIR);
  let servidor;
  try { servidor = await startStaticServer(pasta); }
  catch (e) { throw new SemServidor(`o servidor local não subiu: ${primeiraLinha(e.message)}`); }
  try {
    // The same path as the public URL, when the build has it.
    const caminho = new URL(url).pathname;
    const existe = [caminho, `${caminho}.html`].some((c) => existsSync(join(pasta, c)));
    ctx.urlMedida = existe ? new URL(caminho, servidor.url).href : servidor.url;
    return await usar(ctx.urlMedida);
  } finally { await servidor.fechar(); }
}

// The baseline of a run that measures each wave: captured more than once, the median is the "before" and
// the spread between the captures is the noise of this site.
async function capturarBase(ctx, url) {
  const medidas = [await diagnosticar(ctx, url, 'inicial', { reserva: true })];
  const rotas = medidas[0].captura.rotas ?? null;
  for (let i = 2; i <= ctx.o.capturasDaBase; i++) {
    try { medidas.push(await diagnosticar(ctx, url, `inicial-${i}`, { rotas, reserva: true })); }
    catch (e) { licao(ctx, { tipo: 'captura', texto: 'uma das capturas da linha de base falhou', prova: `${url}: ${primeiraLinha(e.message)}` }); }
  }
  const ruido = medidas.length > 1 ? ctx.ruidoDaBase?.(medidas.map((m) => m.d)) : null;
  const escolhida = medidas[ruido?.indice ?? 0];
  if (escolhida !== medidas[0]) gravarDiagnostico(ctx, 'inicial', escolhida.d);
  ctx.rotas = escolhida.captura.rotas ?? rotas;
  ctx.ruido = ruido?.ruido ?? null;
  if (ctx.ruido) gravarJson(join(ctx.dir, 'ruido.json'), ctx.ruido);
  ctx.reserva = notaDaReserva(ctx, escolhida.captura);
  ctx.ultimaMedida = await medidaFeita(ctx, url, null, 'diagnostico-inicial.json');
  return escolhida.d;
}

// Returns the reason why the local build cannot be measured, or null. The baseline is the build of the
// commit the run started from.
async function prepararMedidaLocal(ctx) {
  ctx.medicao = ctx.o.servir ? 'local-comando' : 'local-estatico';
  if (ctx.comandos.build && !(await rodarShell(ctx, 'build', ctx.comandos.build)).ok) return 'o build do commit de partida falhou';
  return ctx.medicao === 'local-estatico' && !findStaticOutput(ctx.alvo) ? NADA_PARA_SERVIR : null;
}

async function linhaDeBase(ctx) {
  const { url } = ctx.o;
  if (!ctx.executar) return (await diagnosticar(ctx, url, 'inicial')).d;
  let d = null;
  if (!ctx.local) d = await capturarBase(ctx, url);
  else {
    let motivo = await prepararMedidaLocal(ctx);
    if (!motivo) {
      ctx.log(AVISO_LOCAL);
      try { d = await comServidor(ctx, (local) => capturarBase(ctx, local)); }
      // A failure of the measuring machinery never ends the run: it goes on without a measure per wave.
      catch (e) {
        motivo = e instanceof SemServidor ? e.message : `a captura local da linha de base falhou: ${primeiraLinha(e.message)}`;
        licao(ctx, { tipo: 'captura', texto: motivo, prova: primeiraLinha(e.message) });
      }
    }
    if (motivo) {
      ctx.medicao = 'sem-medida';
      ctx.motivoSemMedida = `sem medida: ${motivo}`;
      ctx.log(`Aviso: as waves não serão medidas (${motivo}).`);
      d = (await diagnosticar(ctx, url, 'inicial')).d;
    }
  }
  salvarEstado(ctx, { medicao: { modo: ctx.medicao, motivo: ctx.motivoSemMedida ?? null, rotas: ctx.rotas ?? null, ruido: ctx.ruido ?? null, reserva: ctx.reserva ?? null, ultima: ctx.ultimaMedida ?? null } });
  return d;
}

// A resumed run measures as it started. A run from before the local measure keeps not measuring: its
// baseline came from the public URL.
function retomarMedida(ctx) {
  const salva = ctx.estado.medicao;
  ctx.medicao = salva?.modo ?? (ctx.local ? 'sem-medida' : ctx.medicao);
  ctx.motivoSemMedida = salva ? salva.motivo : ctx.local ? SEM_PREVIA : null;
  ctx.rotas = salva?.rotas ?? null;
  ctx.ruido = salva?.ruido ?? null;
  // A null recorded by the last measured wave is that wave's answer, not a missing value.
  ctx.reserva = Object.hasOwn(ctx.estado, 'reserva') ? ctx.estado.reserva : salva?.reserva ?? null;
  ctx.ultimaMedida = ctx.estado.ultimaMedida ?? salva?.ultima ?? null;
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
    retomarMedida(ctx);
    consultarBase(ctx);
    const atual = ctx.estado.atual;
    ctx.atual = atual && atual !== 'diagnostico-inicial.json' ? lerJson(join(ctx.dir, atual)) : ctx.inicial;
  } else {
    ctx.refs = [];
    for (const [i, r] of referencias.entries()) ctx.refs.push((await diagnosticar(ctx, r, `referencia-${i + 1}`)).d);
    ctx.inicial = await linhaDeBase(ctx);
    consultarBase(ctx);
    // A next cycle brings its own five waves; a normal run takes the fixed plan.
    ctx.plano = o.ciclo
      ? planFromCycle(o.ciclo, ctx.inicial, { repo: o.repo, mapa, referencias: ctx.refs, ousadia: o.ousadia, semente: o.semente, semLeitura: o.semLeitura })
      : planEvolution(ctx.inicial, { evitar: ctx.evitar, repo: o.repo, mapa, referencias: ctx.refs, ousadia: o.ousadia, semente: o.semente, objetivoCriativo: o.objetivoCriativo, orcamentoCriativoKb: o.orcamentoCriativoKb, semLeitura: o.semLeitura });
    gravarAtomico(arquivoPlano, ctx.plano);
    ctx.atual = ctx.inicial;
  }
  if (ctx.local) ctx.medeNaWave = ctx.medicao !== 'sem-medida';
  // Records of a wave that did not finish are dropped: the wave runs again and writes its own.
  const arquivoHistorico = join(ctx.dir, 'historico.json');
  ctx.historico = ctx.retomada ? lerHistorico(ctx, arquivoHistorico) : [];
  ctx.revertidas = ctx.historico.filter((h) => h.revertido).map((h) => ({ wave: h.wave, areas: ctx.plano.waves.find((w) => w.wave === h.wave)?.areas ?? [], licao: h.licao }));
}

// A lost history does not stop a resumed run: it starts empty and says so in the trace.
function lerHistorico(ctx, arquivo) {
  try {
    return lerJson(arquivo).filter((h) => ctx.estado.wavesConcluidas.includes(h.wave));
  } catch {
    // Absent before the first wave ended is normal.
    if (existsSync(arquivo) || ctx.estado.wavesConcluidas.length) registrarEvento(ctx, 'retomada', { motivo: 'historico.json ilegível: histórico reconstruído vazio' });
    return [];
  }
}

// ---------- the steps of one wave ----------

// Premises from the latest measure, not from the initial one: floors and bets start from what is on the air.
function ajustarWave(ctx, w) {
  const { o, atual, inicial } = ctx;
  if (!w.final && !w.id && w.premissas) { const premissas = premisesForWave(w, atual); w = { ...w, premissas, modo: premissas?.modo ?? w.modo }; }
  if (w.wave === 4 && w.escolhas && atual !== inicial) {
    const perfil = atual.perfil === 'desconhecido' ? inicial.perfil : atual.perfil;
    w = { ...w, escolhas: freeChoicesForDiagnosis(4, atual, { evitar: ctx.evitar, mapa: ctx.mapa, perfil, ousadia: o.ousadia, semente: o.semente, objetivoCriativo: o.objetivoCriativo, orcamentoCriativoKb: o.orcamentoCriativoKb }) };
  }
  return w;
}

const PASSOS_MENORES = '\n## Passos menores\n\nUma wave anterior foi desfeita. Trabalhe em passos menores, rode o build a cada passo e só siga para o próximo com ele verde.\n';
function promptDaWave(ctx, w, sentinela) {
  const prompt = wavePrompt(w, { url: ctx.o.url, repo: ctx.alvo, diag: ctx.inicial, mapa: ctx.mapa, parecer: ctx.estado.parecer, historico: ctx.historico, comparacao: ctx.plano.comparacao, licoes: licoesDoPrompt(ctx), sentinela, criterios: ctx.criteriosDaWave ?? [] }) + (w.passosMenores ? PASSOS_MENORES : '');
  const antes = ctx.historico.find((h) => h.wave === w.wave - 1);
  return antes?.resumoFora ? prompt.replace(`RESUMO-WAVE-${antes.wave}.md na raiz do projeto`, () => antes.resumoFora) : prompt;
}

function novoRegistro(ctx, w, shaAntes, sentinela) {
  return { wave: w.wave, titulo: w.titulo, prompt: join(ctx.dir, `wave-${w.wave}.md`), sentinela, shaAntes, passos: [], modo: w.modo ?? null, funcoes: (w.decisoes ?? []).filter((d) => !d.extra).map((d) => d.funcao).filter(Boolean) };
}

function gravarPrompt(ctx, w, sentinela) {
  const { confirmadas, aTestar } = lessonsForPrompt(licoesDoPrompt(ctx), { stack: ctx.stack, perfil: perfilDe(ctx) });
  gravarJson(arquivoDasMostradas(ctx, w.wave), [...confirmadas, ...aTestar].filter((l) => l.origem !== 'outro-site' && l.chave).map((l) => l.chave));
  writeFileSync(join(ctx.dir, `wave-${w.wave}.md`), promptDaWave(ctx, w, sentinela));
  writeFileSync(join(ctx.dir, `resumo-wave-${w.wave}.md`), summarySkeleton(w.wave, w.titulo));
}

const gravarHistorico = (ctx) => gravarAtomico(join(ctx.dir, 'historico.json'), ctx.historico);

// The sentinel is unique per run: two runs from the same commit must not accept each other's publication.
const sentinelaDe = (ctx, wave, sha) => `${wave}-${sha?.slice(0, 7) ?? 'sem-sha'}-${ctx.corrida.slice(-4).replace(/[^a-z0-9]/g, '0')}`;

// Dry run: writes the prompt and lists the commands the wave would run.
function ensaiarWave(ctx, w) {
  const { o, comandos, modo, publicaNaWave, medeNaWave } = ctx;
  const comandoDe = (tabela, nome) => { const c = tabela[nome](o.repo ?? '<repo>', { modelo: o.modelo, tetoUsd: o.tetoUsd }); return `${c.comando} ${c.args.join(' ')}`; };
  const shaAntes = o.repo ? readGit(o.repo)?.sha ?? null : null;
  const sentinela = sentinelaDe(ctx, w.wave, shaAntes);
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

// Keeps the pid of the running call in its 'antes' mark, so a resumed run can end a process left behind.
const guardarPid = (ctx, wave, efeito) => (pid) => {
  const chave = `${wave}:${efeito}`;
  ctx.estado.efeitos = { ...ctx.estado.efeitos, [chave]: { ...ctx.estado.efeitos?.[chave], pid, iniciadoEm: ctx.agora().toISOString() } };
  try { salvarEstado(ctx); } catch { /* the mark is only a help for a resumed run */ }
};

// The terminal closed in the middle of a call leaves the old agent writing: end it before going on. The age
// limit keeps a recycled pid from being touched.
function encerrarAnteriores(ctx, wave) {
  for (const efeito of ['agente', 'reparo-1', 'reparo-2', 'revisor', 'juiz']) {
    if (efeitoPendente(ctx.estado, wave, efeito) !== 'incerto') continue;
    const { pid, iniciadoEm } = marcaDe(ctx, wave, efeito);
    if (!pid || !(ctx.agora().getTime() - Date.parse(iniciadoEm) < TIMEOUT_AGENTE_MS)) continue;
    // Not only when the recorded pid is alive: a wrapper that died with the orchestrator leaves the real
    // agent behind as an orphan.
    const encerrados = (ctx.runner.encerrarRestos ?? encerrarRestos)(pid, iniciadoEm);
    if (encerrados.length) registrarEvento(ctx, 'retomada', { motivo: `processo do agente anterior encerrado (pid ${encerrados.join(', ')})` });
  }
}

// One call of the executor between its two marks, so a resumed run knows whether it happened.
async function chamarExecutor(ctx, { wave, efeito, etapa, prompt, dados = {} }) {
  ctx.etapa = etapa;
  marcar(ctx, wave, efeito, 'antes', dados);
  const r = await ctx.runner.agente(ctx.o.agente, prompt, ctx.alvo, { aoIniciar: guardarPid(ctx, wave, efeito) });
  marcar(ctx, wave, efeito, 'depois', { ok: r.ok !== false });
  eventoDeChamada(ctx, etapa, ctx.o.agente, r);
  return r;
}

// Short form of a failure, for the lesson and the pause reason.
const assinaturaDaFalha = (r) => (r.estourouPrazo ? 'prazo' : (`${r.erro ?? ''}\n${r.saida ?? ''}`.split('\n').map((l) => l.trim()).find(Boolean) ?? '').toLowerCase().replace(/\d/g, '#').slice(0, 80));

// Puts the run's worktree back at a starting commit and checks it; in place nothing is ever rewritten.
async function devolver(ctx, sha) {
  ctx.etapa = 'reversao';
  const r = await reverterPara({ isolamento: ctx.estado.isolamento, git: ctx.git, sha });
  registrarEvento(ctx, 'reversao', { ok: r.confirmada, motivo: r.motivo });
  return r;
}

// The wave call, with one new attempt when the agent does not finish. What a failed call left behind is
// undone before the next one; `presa` says it could not be.
async function passoAgente(ctx, w, registro, dados) {
  const prompt = readFileSync(registro.prompt, 'utf8');
  const assinaturas = [];
  for (let chamada = 1; chamada <= 2; chamada++) {
    writeFileSync(join(ctx.alvo, `RESUMO-WAVE-${w.wave}.md`), summarySkeleton(w.wave, w.titulo));
    registro.agente = await chamarExecutor(ctx, { wave: w.wave, efeito: 'agente', etapa: 'agente', prompt, dados });
    if (registro.agente.ok !== false) return { ok: true };
    const assinatura = assinaturaDaFalha(registro.agente);
    assinaturas.push(assinatura);
    licao(ctx, { tipo: 'agente', texto: `wave ${w.wave}: o agente não concluiu (${assinatura})`, prova: primeiraLinha(registro.agente.erro || registro.agente.saida) });
    if (!(await devolver(ctx, dados.shaAntes)).confirmada) return { ok: false, assinaturas, presa: true };
  }
  return { ok: false, assinaturas };
}

async function passoCommit(ctx, wave, mensagem, efeito = 'commit') {
  ctx.etapa = 'commit';
  marcar(ctx, wave, efeito, 'antes');
  const r = await commitDaWave({ isolamento: ctx.estado.isolamento, git: ctx.git, mensagem });
  marcar(ctx, wave, efeito, 'depois', { sha: r.sha });
  registrarEvento(ctx, 'commit', { ok: r.feito, motivo: r.motivo });
  // A refused commit in the run's worktree stops here: a later revert would erase the uncommitted work.
  const recusado = ctx.estado.isolamento.modo === 'worktree' && !r.feito && r.motivo !== 'nada a commitar';
  return recusado ? `o commit da wave ${wave} foi recusado: ${r.motivo}` : null;
}

// Build with two repairs: one with the error, a second with the touched files. Returns the last build, or
// { pausa } when the commit of a repair is refused.
async function passoBuild(ctx, w, tocados, registro) {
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
    // The log is data (E9). The error usually closes it, so a long one keeps the beginning and the end.
    const saida = String(erro ?? '').replace(/\u001B\[[0-9;]*m/g, '').split(/\r?\n/).filter((l) => l.trim());
    const recorte = saida.length > 40 ? [...saida.slice(0, 24), `(${saida.length - 39} linha(s) omitida(s) no meio)`, ...saida.slice(-15)] : saida;
    const instrucao = tentativa === 1
      ? `O build quebrou depois da wave ${w.wave}. Corrija a causa, sem desfazer a wave, e faça commit.`
      : `O build quebrou de novo depois da wave ${w.wave}. ${lista.length ? 'Os arquivos tocados nesta wave vêm no bloco abaixo.' : 'Nenhum arquivo tocado foi identificado.'} Isole o arquivo culpado, corrija só ele sem desfazer a wave e faça commit.`;
    // File names come from the repository: they go after the notice, quoted like the log (E9).
    const arquivos = tentativa === 2 ? dataBlock('Arquivos tocados nesta wave', lista, { limite: 40, max: 300 }) : [];
    const prompt = [instrucao, '', AVISO_DE_DADO, '', ...(arquivos.length ? [...arquivos, ''] : []), ...dataBlock('Saída do build', recorte, { max: 300, limite: 40 })].join('\n');
    const reparo = await chamarExecutor(ctx, { wave: w.wave, efeito, etapa: 'reparo', prompt, dados: { shaDoReparo: await cabecaDe({ isolamento: ctx.estado.isolamento, git: ctx.git }) } });
    // A repair that did not finish is spent: nothing of it is committed or built.
    if (reparo.ok === false) continue;
    const pausa = await passoCommit(ctx, w.wave, `wave ${w.wave}: reparo ${tentativa} do build`, `commit-${efeito}`);
    if (pausa) return { pausa };
    b = await rodarShell(ctx, 'build', build);
  }
  await conferirArquivosDoReparo(ctx, w, registro, b.ok);
  return b;
}

// A repair that makes the build pass may break something beside it. No model call and no pause: what the
// repairs changed is recorded here, and the functions of the page once the wave is measured. Read from
// the marks, so a resumed run sees the repairs made before the interruption.
async function conferirArquivosDoReparo(ctx, w, registro, verde) {
  const marcas = [1, 2].map((tentativa) => ({ tentativa, marca: marcaDe(ctx, w.wave, `reparo-${tentativa}`) })).filter((m) => m.marca?.depois);
  if (!marcas.length) return;
  registro.reparos = marcas.map((m, i) => ({ tentativa: m.tentativa, build: verde && i === marcas.length - 1, conferencia: null }));
  const ultimo = registro.reparos.at(-1);
  if (!ultimo.build) return;
  const desde = marcas[0].marca.shaDoReparo;
  let arquivos = null;
  let fora = [];
  if (ctx.estado.isolamento.modo === 'worktree') {
    // A check that cannot be made is said, never taken as approval; the build result stays as it is.
    try {
      arquivos = desde ? await mudancasDaWave(ctx, { shaAntes: desde }, () => []) : null;
      // Same reach as the commit of the wave: the folder of the run, never the dependencies.
      const prefixo = arquivos?.length ? await ctx.git(['rev-parse', '--show-prefix'], ctx.alvo) : null;
      if (!arquivos || (prefixo && !prefixo.ok)) throw new Error('o git não respondeu');
      const pasta = prefixo ? prefixo.saida.trim() : '';
      fora = arquivos.filter((f) => !f.startsWith(pasta) || /(^|\/)node_modules(\/|$)/.test(f));
    } catch (e) {
      ultimo.conferencia = { estado: 'inconclusiva', motivo: oneLine(e?.message ?? e, { max: 300 }), arquivos, fora: null, funcoes: null };
      registro.aviso = `conferência do reparo do build inconclusiva: ${ultimo.conferencia.motivo}`;
      return;
    }
  }
  ultimo.conferencia = { arquivos, fora, funcoes: null };
  if (fora.length) registro.aviso = `o reparo do build mexeu fora do alcance da wave: ${oneLine(fora.slice(0, 5).join(', '), { max: 300 })}`;
}

// The served page answered and kept its functions? Compared with the diagnosis from before the wave.
function conferirFuncoesDoReparo(ctx, registro, antes) {
  const conferencia = registro.reparos?.at(-1)?.conferencia;
  if (!conferencia) return;
  const depois = ctx.atual;
  const medida = depois !== antes && antes?.clareza?.amostras?.length && depois?.clareza?.amostras?.length;
  conferencia.funcoes = medida
    ? { estado: 'conferidas', respondeu: true, perdidas: registro.revisao?.funcoes?.perdidas ?? [] }
    : { estado: 'reparo sem conferência de função', respondeu: depois !== antes ? true : null, perdidas: [] };
  if (!medida) registro.aviso = [registro.aviso, conferencia.funcoes.estado].filter(Boolean).join('; ');
}

// Third build failure: the orchestrator reverts and checks; the executor is never asked to reset.
async function passoReversao(ctx, w, registro, texto) {
  ctx.etapa = 'reversao';
  registro.contestacao = contestacaoDe(parseSummary(conteudoDe(join(ctx.alvo, `RESUMO-WAVE-${w.wave}.md`)) ?? ''));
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
// `liberar`, when given, is asked right before the command really runs.
async function publicar(ctx, chave, comando, url, sentinela, liberar = null) {
  ctx.etapa = 'publicacao';
  const situacao = efeitoPendente(ctx.estado, chave, 'publicacao');
  // A final publication that failed is tried again by a resumed run.
  if (situacao === 'concluido' && (chave !== 'final' || marcaDe(ctx, chave, 'publicacao').ok === true)) return { ok: marcaDe(ctx, chave, 'publicacao').ok === true };
  if (situacao === 'incerto' && sentinela) {
    // The deploy may still be on its way: wait a little before repeating it.
    const chegada = await aguardarPublicacao(url, sentinela, { buscar: ctx.runner.buscar, esperar: ctx.runner.esperar, intervaloMs: ctx.o.intervaloMs, tetoMs: Math.min(ctx.o.tetoMs, 60000) });
    if (chegada.chegou) { marcar(ctx, chave, 'publicacao', 'depois', { ok: true }); return { ok: true }; }
  }
  if (liberar && !(await liberar())) return { ok: false, barrada: true };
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

// ---------- judgement beyond the score: criteria, reviewer and visual judge ----------
// All of it only adds fields to the record of the wave: a failure becomes `estado: 'falhou'` there and
// never changes a verdict, pauses or publishes.

const falhou = (e) => ({ estado: 'falhou', motivo: oneLine(e?.message ?? e, { max: 300 }) });
const semResumos = (arquivos) => arquivos.filter((f) => !/(^|\/)RESUMO-WAVE-[^/]*\.md$/.test(f));

const SEM_CRITERIOS_DE_ANTES = 'critérios não foram gravados antes do executor';

// The acceptance criteria are fixed before the executor runs. Once it has run, only the file written then
// counts: criteria made up after the work would be fitted to it.
function criteriosDaWave(ctx, w, agenteFeito) {
  const arquivo = join(ctx.dir, `criterios-wave-${w.wave}.json`);
  ctx.motivoSemCriterios = agenteFeito ? SEM_CRITERIOS_DE_ANTES : 'os critérios de aceite não foram gerados';
  try {
    if (agenteFeito) {
      const gravados = lerJson(arquivo);
      return Array.isArray(gravados) ? gravados : null;
    }
    const criterios = acceptanceCriteria(ctx.atual, w);
    gravarAtomico(arquivo, criterios);
    return criterios;
  } catch (e) {
    registrarEvento(ctx, 'criterios', { ok: false, motivo: primeiraLinha(e.message) });
    return null;
  }
}

function conferirAceite(ctx, depois, comparacao) {
  if (!ctx.criteriosDaWave) return falhou(ctx.motivoSemCriterios);
  try { return { estado: 'ok', ...checkAcceptance(ctx.criteriosDaWave, ctx.atual, depois, comparacao) }; } catch (e) { return falhou(e); }
}

// null means the query failed (nothing can be checked), which is not the same as an empty list or diff.
async function mudancasDaWave(ctx, registro, tocados) {
  const isolamento = ctx.estado.isolamento;
  try {
    if (isolamento.modo !== 'worktree') return semResumos(tocados());
    if (!ctx.git || !registro.shaAntes) return null;
    // arquivosDaWave skips a command that fails: the answers are watched here.
    let falha = false;
    const git = async (args, cwd) => {
      try {
        const r = await ctx.git(args, cwd);
        falha ||= !r.ok;
        return r;
      } catch (e) { falha = true; throw e; }
    };
    const arquivos = await arquivosDaWave({ isolamento, git, desde: registro.shaAntes });
    return falha ? null : semResumos(arquivos);
  } catch { return null; }
}

// Without the summaries: the executor's own words would prove every line of them. Without git there is no
// diff to begin with ('').
async function diffDaWave(ctx, registro) {
  if (ctx.estado.isolamento.modo !== 'worktree') return '';
  if (!ctx.git || !registro.shaAntes) return null;
  try {
    const r = await ctx.git(['diff', registro.shaAntes, '--', ':/', ':(exclude,top,glob)**/RESUMO-WAVE-*.md'], ctx.alvo);
    return r.ok ? r.saida : null;
  } catch { return null; }
}

// Screenshots on disk of one diagnosis, the entry page first. Pages are matched by path: the port of the
// local server changes at each measure.
const caminhoDaPagina = (u) => { try { const p = new URL(u); return p.pathname + p.search; } catch { return String(u); } };
const provasEmDisco = (d) => (d?.provasCaptura ?? []).filter((p) => p.arquivo && existsSync(p.arquivo));
// Top, middle and end shots of one capture that are still on disk.
const recortesEmDisco = (p) => ['topo', 'meio', 'fim'].filter((posicao) => p?.recortes?.[posicao] && existsSync(p.recortes[posicao])).map((posicao) => ({ largura: p.largura, posicao, arquivo: p.recortes[posicao] }));

// The entry page on both sides, as equal sets: only the width and position that exist before and after.
// Without any shot in common, the full capture of each width both sides have. A side never gets more images,
// or another kind of image, than the other: that would tell the judge which one is which.
function paresDaPagina(antes, depois) {
  const inicial = caminhoDaPagina(antes?.provasCaptura?.[0]?.pagina);
  const daPagina = (d) => provasEmDisco(d).filter((p) => caminhoDaPagina(p.pagina) === inicial);
  const doDepois = daPagina(depois);
  const telas = daPagina(antes).map((a) => [a, doDepois.find((p) => p.largura === a.largura)]).filter(([, d]) => d).sort(([x], [y]) => x.largura - y.largura);
  const recortes = telas.flatMap(([a, d]) => recortesEmDisco(a).flatMap((r) => {
    const outro = recortesEmDisco(d).find((x) => x.posicao === r.posicao);
    return outro ? [{ largura: r.largura, posicao: r.posicao, antes: r.arquivo, depois: outro.arquivo }] : [];
  }));
  return recortes.length ? recortes : telas.map(([a, d]) => ({ largura: a.largura, posicao: null, antes: a.arquivo, depois: d.arquivo }));
}

function capturasParaRevisar(antes, depois) {
  const pares = paresDaPagina(antes, depois);
  return Object.fromEntries(['antes', 'depois'].flatMap((momento) => pares.map((p) => [`${momento} ${p.largura} px${p.posicao ? ` ${p.posicao}` : ''}`, [resolve(p[momento])]])));
}

async function passoRevisor(ctx, w, registro, { antes, depois, tocados }) {
  ctx.etapa = 'revisor';
  const { revisor } = ctx.o;
  const arquivo = join(ctx.dir, `REVISAO-WAVE-${w.wave}.md`);
  registro.parecer = arquivo;
  registro.revisor = revisor;
  ctx.estado.parecer = null;
  try {
    let resposta;
    let saiuBem;
    let explicacao = '';
    // An answer already written before an interruption is read back, not asked again.
    if (efeitoPendente(ctx.estado, w.wave, 'revisor') === 'concluido' && existsSync(arquivo)) {
      resposta = readFileSync(arquivo, 'utf8').trim();
      saiuBem = marcaDe(ctx, w.wave, 'revisor').ok !== false;
    } else {
      const prompt = reviewPrompt(w, {
        comparacao: registro.revisao, diag: depois, resumo: conteudoDe(join(ctx.alvo, `RESUMO-WAVE-${w.wave}.md`)),
        criterios: registro.aceite?.itens ?? ctx.criteriosDaWave ?? [], arquivosDaWave: await mudancasDaWave(ctx, registro, tocados) ?? [], capturas: capturasParaRevisar(antes, depois),
      });
      marcar(ctx, w.wave, 'revisor', 'antes');
      const r = await ctx.runner.leitor(revisor, prompt, ctx.alvo, { aoIniciar: guardarPid(ctx, w.wave, 'revisor'), modelo: ctx.o.modeloRevisor ?? null });
      eventoDeChamada(ctx, 'revisor', revisor, r);
      // Only stdout is an answer; stderr just explains a failure.
      resposta = String(r.saida ?? '').trim();
      explicacao = oneLine(r.erro, { max: 200 });
      saiuBem = r.ok !== false && !r.codigo;
      writeFileSync(arquivo, `${resposta || 'Revisor sem resposta.'}\n`);
      marcar(ctx, w.wave, 'revisor', 'depois', { ok: saiuBem });
    }
    const lido = saiuBem && resposta ? parseReview(resposta) : null;
    if (!lido?.ok) {
      registro.parecerDoRevisor = falhou([!saiuBem ? 'o revisor saiu com erro' : lido?.erro ?? 'resposta vazia', explicacao].filter(Boolean).join(': '));
      return;
    }
    registro.parecerDoRevisor = { estado: 'ok', ...lido.dados };
    // Only the advice goes to the next wave, one line of data per item.
    ctx.estado.parecer = lido.dados.conselho.slice(0, 10).map((l) => asData(l, { max: 500 })).filter(Boolean).join('\n') || null;
  } catch (e) {
    registro.parecerDoRevisor = falhou(e);
  }
}

const JULGAMENTOS = 3;

// The score and the judge point to opposite sides. 'nao-mexer' sides with the screen from before.
const divergem = (revisao, preferida) => (revisao?.delta > 0 && ['antes', 'nao-mexer'].includes(preferida)) || (revisao?.delta < 0 && preferida === 'depois');

// The images of each side for the judge: the shots both sides share, or else the 1440 px capture alone.
function ladosDoJuiz(antes, depois) {
  const pares = paresDaPagina(antes, depois);
  const conjunto = pares.some((p) => p.posicao);
  const usados = conjunto ? pares : pares.filter((p) => p.largura === 1440);
  const lado = (momento) => usados.map((p) => ({ largura: p.largura, posicao: p.posicao, arquivo: p[momento] }));
  return { antes: lado('antes'), depois: lado('depois'), conjunto };
}

// Before and after under neutral names and in an order drawn from the seed of the run; the reader runs
// inside the folder that only holds those images.
async function julgar(ctx, w, registro, antes, depois) {
  const lados = ladosDoJuiz(antes, depois);
  if (!lados.antes.length || !lados.depois.length) return { estado: 'sem capturas' };
  const modelo = ctx.o.modeloJuiz ?? (ctx.o.juizVisual === 'claude' ? 'sonnet' : null);
  const estilo = criteriaFromStyle(readFileSync(join(RAIZ, 'skills', 'direcao-de-arte', 'estilo-aprovado.md'), 'utf8'));
  const areas = (registro.revisao?.areas ?? []).filter((a) => w.areas.includes(a.area)).map((a) => ({ id: `area-${a.area}`, texto: a.titulo }));
  const aceitos = [];
  const ordem = [];
  marcar(ctx, w.wave, 'juiz', 'antes');
  for (let i = 1; i <= JULGAMENTOS; i++) {
    const raiz = resolve(ctx.dir, `juiz-wave-${w.wave}`);
    const arquivoDoVoto = join(raiz, `voto-${i}.json`);
    // A vote already paid for before an interruption is on disk.
    let voto = null;
    try { voto = lerJson(arquivoDoVoto); } catch { /* not asked yet */ }
    if (!voto?.dados) {
      const pasta = join(raiz, `julgamento-${i}`);
      mkdirSync(pasta, { recursive: true });
      // The second judgment takes the opposite order of the first, so a judge that always picks one
      // position can never give the three votes to the same screen.
      const sorteio = (n) => (createHash('sha256').update(`${ctx.o.semente}:${w.wave}:${n}`).digest()[0] % 2 ? 'B' : 'A');
      const antesEm = i === 2 ? (sorteio(1) === 'A' ? 'B' : 'A') : sorteio(i);
      const imagem = {};
      const instante = new Date();
      // Always A then B, with the same date: neither order nor time of the files tells which is which.
      for (const letra of ['A', 'B']) {
        imagem[letra] = lados[letra === antesEm ? 'antes' : 'depois'].map(({ largura, posicao, arquivo }) => {
          const copia = join(pasta, `${letra}${posicao ? `-${largura}-${posicao}` : ''}${extname(arquivo)}`);
          copyFileSync(arquivo, copia);
          utimesSync(copia, instante, instante);
          return { largura, posicao, arquivo: copia };
        });
      }
      const rotulos = lados.conjunto ? { imagensA: imagem.A, imagensB: imagem.B } : { rotuloA: imagem.A[0].arquivo, rotuloB: imagem.B[0].arquivo };
      const r = await ctx.runner.leitor(ctx.o.juizVisual, judgePrompt({ criterios: [...estilo, ...areas], ...rotulos }), pasta, { aoIniciar: guardarPid(ctx, w.wave, 'juiz'), modelo });
      eventoDeChamada(ctx, 'juiz', ctx.o.juizVisual, r);
      const lido = r.ok !== false && !r.codigo ? parseJudgment(r.saida) : null;
      if (!lido?.ok) continue;
      voto = { ordem: antesEm, resposta: r.saida, dados: lido.dados };
      gravarAtomico(arquivoDoVoto, voto);
    }
    aceitos.push(voto.dados);
    ordem.push(voto.ordem);
  }
  // One answer alone is not a median.
  const resultado = aceitos.length < 2 ? falhou(`só ${aceitos.length} de ${JULGAMENTOS} julgamentos com resposta válida`) : (() => {
    const { preferida, votos } = medianJudgment(aceitos, { ordem });
    return { estado: 'ok', preferida, votos, imagens: { antes: lados.antes.length, depois: lados.depois.length } };
  })();
  marcar(ctx, w.wave, 'juiz', 'depois', { resultado });
  return resultado;
}

async function passoJuiz(ctx, w, registro, antes, depois) {
  ctx.etapa = 'juiz';
  try {
    // Three paid calls: a resumed run takes the result recorded with the mark.
    const feito = efeitoPendente(ctx.estado, w.wave, 'juiz') === 'concluido' ? marcaDe(ctx, w.wave, 'juiz').resultado : null;
    const juiz = feito ?? await julgar(ctx, w, registro, antes, depois);
    registro.juiz = juiz.estado === 'ok' ? { ...juiz, divergencia: divergem(registro.revisao, juiz.preferida) } : juiz;
  } catch (e) {
    registro.juiz = falhou(e);
  }
}

const apostasRefutadas = (revisao) => (revisao?.veredito === 'ja-na-meta' || revisao?.segundaCapturaFalhou ? [] : revisao?.premissas?.refutadas ?? []);

// The new diagnosis of a wave, its comparison (confirmed by a second capture when a small move asks for
// it) and the lessons it leaves. Returns the diagnosis, or null without a measure.
async function medirWave(ctx, w, registro, url) {
  const extra = { rotas: rotasEm(ctx.rotas, url), reserva: true };
  let medida;
  try { medida = await diagnosticar(ctx, url, `wave-${w.wave}`, extra); } catch (e) {
    licao(ctx, { tipo: 'captura', texto: `wave ${w.wave}: a captura falhou`, prova: `${url}: ${primeiraLinha(e.message)}` });
    semMedida(registro, 'sem medida: captura falhou');
    return null;
  }
  const depois = medida.d;
  const ruido = ctx.ruido ?? undefined;
  const comparar = (d) => compareDiagnoses(ctx.atual, d, { areas: w.areas, metas: w.metasPorArea, premissas: w.premissas, ruido });
  let revisao = comparar(depois);
  let naoConfirmada = false;
  if (revisao.pedeSegundaCaptura && ctx.confirmar) {
    try {
      const segunda = await diagnosticar(ctx, url, `wave-${w.wave}-confirma`, extra);
      const confirmada = ctx.confirmar(revisao, comparar(segunda.d));
      naoConfirmada = confirmada.veredito !== revisao.veredito;
      revisao = confirmada;
    } catch (e) {
      // Not measured twice is not confirmed.
      revisao = { ...revisao, veredito: 'parada', motivoVeredito: 'a segunda captura falhou e a mudança não foi confirmada', segundaCapturaFalhou: true };
      naoConfirmada = true;
      licao(ctx, { tipo: 'captura', texto: `wave ${w.wave}: a captura de confirmação falhou`, prova: `${url}: ${primeiraLinha(e.message)}` });
    }
  }
  registro.revisao = revisao;
  registro.aceite = conferirAceite(ctx, depois, revisao);
  // A drop inside the measured noise of the area (desempenho swings 5 points unchanged) is not a lesson.
  // 'ja-na-meta' closes the wave with nothing to learn: the areas were already there before it.
  const jaNaMeta = revisao.veredito === 'ja-na-meta';
  const quedas = naoConfirmada || jaNaMeta ? [] : revisao.areas.filter((x) => x.delta <= -5 && -x.delta > premissasDaMedida.noiseOf(x.area, ruido));
  for (const a of quedas) ctx.licoesDaWave.push({ tipo: 'regressao', area: a.area, funcao: functionForArea(a.area, registro.funcoes, w.achados), medido: a.delta, texto: `${a.titulo} caiu de ${a.antes} para ${a.depois} depois da wave ${w.wave}`, prova: `${a.antes} para ${a.depois}` });
  // A refuted bet: the area did not move with these functions; the next wave and the final round know it.
  for (const r of apostasRefutadas(revisao)) ctx.licoesDaWave.push({ tipo: 'premissa', area: r.area, funcao: functionForArea(r.area, registro.funcoes, w.achados), esperado: r.esperado, medido: r.medido, texto: `a aposta em ${r.titulo} não se confirmou (esperado +${r.esperado}, medido ${r.medido > 0 ? '+' : ''}${r.medido}) com ${registro.funcoes.slice(0, 3).join(', ') || 'as decisões da wave'}`, prova: `${r.titulo}: ${r.medido > 0 ? '+' : ''}${r.medido}` });
  const reserva = notaDaReserva(ctx, medida.captura);
  if (reserva !== null || (ctx.reserva ?? null) !== null) {
    const antes = ctx.reserva ?? null;
    registro.reserva = { antes, depois: reserva, delta: antes !== null && reserva !== null ? reserva - antes : null };
  }
  ctx.reserva = reserva;
  ctx.atual = depois;
  ctx.medidaNova = `diagnostico-wave-${w.wave}.json`;
  ctx.ultimaMedida = await medidaFeita(ctx, url, registro.sentinela, ctx.medidaNova);
  return depois;
}

// Measure only after the publication arrived (sentinel in the served HTML); never "delta: 0" by mistake.
// The local build is served for the measure only, and its sentinel is checked there.
async function passoMedida(ctx, w, registro, publicou, tocados) {
  let depois = null;
  const antes = ctx.atual;
  if (ctx.local) {
    try {
      depois = await comServidor(ctx, async (url) => {
        if (await naPagina(ctx, url, registro.sentinela)) return medirWave(ctx, w, registro, url);
        semMedida(registro, 'sem medida: a sentinela da wave não apareceu no build local');
        return null;
      });
    } catch (e) {
      if (!(e instanceof SemServidor)) throw e;
      licao(ctx, { tipo: 'captura', texto: `wave ${w.wave}: ${e.message}`, prova: ctx.o.urlLocal ?? e.message });
      semMedida(registro, `sem medida: ${e.message}`);
    }
  } else {
    const chegada = publicou ? await esperarSentinela(ctx, ctx.urlMedida, registro.sentinela) : { chegou: true, tentativas: 0, ms: 0 };
    registro.publicacao = chegada;
    if (!chegada.chegou) return semMedida(registro, 'publicação não chegou em 10 min');
    depois = await medirWave(ctx, w, registro, ctx.urlMedida);
  }
  // Judge and reviewer run with the server already down.
  if (depois && ctx.o.juizVisual) await passoJuiz(ctx, w, registro, antes, depois);
  if (depois && ctx.o.revisor) await passoRevisor(ctx, w, registro, { antes, depois, tocados });
}

const SEM_PROVA = '(afirmado sem prova no registro)';
const semMarca = (l) => l.replace(` ${SEM_PROVA}`, '');
const contestacaoDe = (lido) => (lido.contestacao ?? []).slice(0, 10);

// Checks what the executor says against the record of the wave and marks the lines without proof.
async function conferirRelato(ctx, registro, lido, tocados) {
  try {
    const arquivosDaWave = await mudancasDaWave(ctx, registro, tocados);
    const diffTexto = await diffDaWave(ctx, registro);
    const { linhas, semProva } = auditSummary(lido, { arquivosDaWave, diffTexto });
    registro.relato = { ...(arquivosDaWave === null || diffTexto === null ? { estado: 'sem evidência' } : {}), semProva, linhas };
  } catch (e) {
    registro.relato = falhou(e);
  }
  return new Set((registro.relato.linhas ?? []).filter((l) => l.comprovada === false).map((l) => l.linha));
}

// Complete the handoff summary: touched files (agent plus mtime, origin marked) and the measure. The
// executor's text is input, never judgement.
async function passoResumo(ctx, w, registro, tocados) {
  ctx.etapa = 'resumo';
  const arquivoResumo = join(ctx.alvo, `RESUMO-WAVE-${w.wave}.md`);
  const lido = parseSummary(conteudoDe(arquivoResumo) ?? '');
  for (const chave of ['decisoes', 'valores', 'arquivos']) lido[chave] = lido[chave].map(semMarca);
  const escrito = { decisoes: [...lido.decisoes], valores: [...lido.valores], proxima: lido.proxima, naoFuncionou: lido.naoFuncionou };
  const semProva = await conferirRelato(ctx, registro, lido, tocados);
  const marcada = (original, linha = original) => (semProva.has(original) ? `${linha} ${SEM_PROVA}` : linha);
  registro.contestacao = contestacaoDe(lido);
  const doAgente = lido.arquivos;
  lido.arquivos = [...doAgente.map((a) => marcada(a, `${a} (agente)`)), ...tocados().filter((f) => !doAgente.includes(f)).map((f) => `${f} (mtime)`)];
  lido.decisoes = lido.decisoes.map((l) => marcada(l));
  lido.valores = lido.valores.map((l) => marcada(l));
  const rev = registro.revisao;
  lido.medida = rev?.areas
    ? [`veredito ${rev.veredito}: nota geral de ${rev.antes} para ${rev.depois}${rev.motivoVeredito ? `; ${rev.motivoVeredito}` : ''}`, ...rev.areas.filter((a) => w.areas.includes(a.area)).map((a) => `${a.titulo}: ${a.antes} para ${a.depois}`), ...(rev.premissas?.linhas ?? []).map((l) => `aposta: ${l}`)].join('\n')
    : registro.medida ?? rev?.veredito ?? '';
  const completo = renderSummary(w.wave, lido, w.titulo);
  writeFileSync(arquivoResumo, completo);
  writeFileSync(join(ctx.dir, `resumo-wave-${w.wave}.md`), completo);
  registro.resumo = { decisoes: lido.decisoes.length, arquivos: lido.arquivos.length, naoFuncionou: lido.naoFuncionou };
  for (const linha of lido.naoFuncionou.filter((l) => !semProva.has(l))) licao(ctx, { tipo: tipoDaLinha(linha), texto: linha, prova: `RESUMO-WAVE-${w.wave}.md` });
  // The record keeps what the executor wrote, unmarked: the next handoffs are written from it.
  registro.passagem = escrito;
}

// Records the wave and applies the pause rule. Returns the reason to pause, or null to go on.
function concluirWave(ctx, w, registro, { assinaturas = null, presa = false, semReversao = false } = {}) {
  const { estado } = ctx;
  Object.assign(registro, { areas: w.areas, esperado: w.premissas?.aposta?.geral ?? null, escolhas: registro.revertido || ['pulada', 'desfeita', 'nao-executada'].includes(registro.estado) ? null : w.escolhas?.escolhas ?? null });
  ctx.historico.push(registro);
  gravarHistorico(ctx);
  registrarEvento(ctx, 'veredito', { veredito: registro.revisao?.veredito ?? null, delta: registro.revisao?.delta ?? null, motivo: registro.medida ?? null });
  estado.falhasSeguidas = assinaturas?.length ?? 0;
  estado.ultimaFalha = assinaturas?.at(-1) ?? null;
  let motivo = null;
  if (semReversao) {
    motivo = 'build quebrado e reversão não confirmada';
    // If the reset ran, the work of the wave is gone and it starts over; otherwise the owner may fix the
    // tree and the resumed run goes on from the build.
    esquecerEfeitos(ctx, w.wave, registro.reversao.feita ? null : ['commit', 'commit-reparo-1', 'commit-reparo-2', 'reparo-1', 'reparo-2', 'reversao']);
  } else if (presa) motivo = 'o agente falhou e a pasta de trabalho não pôde ser devolvida ao commit de partida';
  // An agent that did not finish always pauses here: no wave is ever left behind.
  else if (assinaturas) motivo = `o agente falhou duas vezes na wave ${w.wave}: ${assinaturas.at(-1)}`;
  if (motivo) {
    // A worktree that could not be put back keeps its marks: the resumed run tries again from the same commit.
    if (assinaturas && !(presa && estado.isolamento.modo === 'worktree')) esquecerEfeitos(ctx, w.wave);
    salvarEstado(ctx, { proximaWave: w.wave });
    return motivo;
  }
  // Only now do the measure and the lessons of the comparison count: a run resumed in the middle of the
  // wave still compares it with the previous one.
  julgarLicoes(ctx, w, registro.revisao);
  for (const dados of ctx.licoesDaWave) licao(ctx, dados);
  salvarEstado(ctx, { wavesConcluidas: [...estado.wavesConcluidas, w.wave], proximaWave: w.wave + 1, etapa: 'entre-waves', ...(ctx.medidaNova ? { medidaIncerta: false, atual: ctx.medidaNova, reserva: ctx.reserva, ultimaMedida: ctx.ultimaMedida } : {}) });
  const { ateWave } = ctx.o;
  return ateWave != null && w.wave >= ateWave ? `pausa pedida: --ate-wave ${ateWave}` : null;
}

// --manter-melhor: a measured wave that regressed beyond the noise is taken back, with the revert checked,
// and the next one starts from the best version. Decided in the mark, so a resumed run only finishes it.
async function desfazerWave(ctx, w, marca) {
  const { registro } = marca;
  const { build, previa, publicar: producao } = ctx.comandos;
  ctx.licoesDaWave = marca.licoes;
  ctx.etapa = 'reversao';
  const r = await reverterPara({ isolamento: ctx.estado.isolamento, git: ctx.git, sha: registro.shaAntes, build: build ? () => ctx.runner.shell(build, ctx.alvo) : null });
  registrarEvento(ctx, 'reversao', { ok: r.confirmada, motivo: r.motivo, regressao: true });
  registro.reversao = { feita: r.feita, confirmada: r.confirmada, sha: r.sha, motivo: r.motivo };
  if (!r.feita || r.sha?.toLowerCase() !== registro.shaAntes?.toLowerCase()) {
    // The work is still there: the wave stays, with its measure, and nothing pauses.
    registro.aviso = `regrediu e não pôde ser desfeita: ${r.motivo}`;
    ctx.medidaNova = marca.medidaNova;
    ctx.atual = lerJson(join(ctx.dir, marca.medidaNova));
    ctx.reserva = marca.reserva;
    ctx.ultimaMedida = marca.ultimaMedida;
    return concluirWave(ctx, w, registro);
  }
  // Back to the measure from before the wave, the one the state still holds.
  retomarMedida(ctx);
  const { atual } = ctx.estado;
  ctx.atual = atual && atual !== 'diagnostico-inicial.json' ? lerJson(join(ctx.dir, atual)) : ctx.inicial;
  ctx.medidaNova = null;
  ctx.estado.parecer = null;
  const tentado = registro.passagem;
  const feito = [...(tentado?.decisoes ?? []), ...(tentado?.valores ?? [])];
  Object.assign(registro, {
    estado: 'desfeita', publicado: false, tentado,
    revisao: { ...registro.revisao, veredito: 'desfeita', vereditoMedido: 'regrediu' },
    passagem: { naoFuncionou: [`tentado e desfeito, o código voltou ao commit de antes: ${feito.join('; ') || registro.funcoes.join(', ') || 'sem relato do executor'}`] },
  });
  registro.resumoFora = await resumoSemExecutor(ctx, w, { ...registro.passagem, medida: `veredito desfeita: nota geral de ${registro.revisao.antes} para ${registro.revisao.depois}` });
  // What went on the air with the wave goes back too. Unconfirmed, the air may still hold the undone
  // version: the measure is uncertain until the next real one, so nothing is skipped or reused on it.
  if (ctx.publicaNaWave) {
    const sentinela = ultimaQueFicou(ctx)?.sentinela ?? null;
    let confirmada = false;
    if (r.build !== false) {
      const volta = await publicar(ctx, `${w.wave}-desfeita`, ctx.modo === 'previa' ? previa : producao, ctx.urlMedida, sentinela);
      confirmada = volta.ok && (!sentinela || (await esperarSentinela(ctx, ctx.urlMedida, sentinela)).chegou);
    }
    ctx.estado.medidaIncerta = !confirmada;
    if (!confirmada) registro.aviso = 'desfeita, mas a publicação da versão anterior não foi confirmada';
  }
  return concluirWave(ctx, w, registro);
}

// One executed wave, from the prompt to the verdict. Steps already done before an interruption are not
// repeated. Returns the reason to pause, or null.
async function executarWave(ctx, w) {
  const isolamento = ctx.estado.isolamento;
  encerrarAnteriores(ctx, w.wave);
  const marca = marcaDe(ctx, w.wave, 'agente');
  const situacao = efeitoPendente(ctx.estado, w.wave, 'agente');
  const agenteFeito = situacao === 'concluido' && marca.ok === true;
  const shaAntes = marca?.shaAntes ?? await cabecaDe({ isolamento, git: ctx.git }) ?? readGit(ctx.alvo)?.sha ?? null;
  const sentinela = marca?.sentinela ?? sentinelaDe(ctx, w.wave, shaAntes);
  const inicio = agenteFeito ? marca.inicio : Date.now();
  const registro = novoRegistro(ctx, w, shaAntes, sentinela);
  registro.aceite = { estado: 'sem medida' };
  ctx.criteriosDaWave = criteriosDaWave(ctx, w, agenteFeito);
  if (agenteFeito && !ctx.criteriosDaWave) registro.aceite = falhou(ctx.motivoSemCriterios);
  // New work makes the votes of the judge on the earlier one worthless.
  if (!agenteFeito) rmSync(join(ctx.dir, `juiz-wave-${w.wave}`), { recursive: true, force: true });
  ctx.log(`Wave ${w.wave}: ${w.titulo}`);
  if (situacao === 'incerto') registrarEvento(ctx, 'retomada', { motivo: 'resultado incerto do agente' });
  // A call that was cut or failed before the interruption: the run's own worktree goes back to the
  // starting point; in place nothing is touched.
  if (marca && !agenteFeito && isolamento.modo === 'worktree') {
    const volta = await devolver(ctx, shaAntes);
    if (!volta.confirmada) return `a worktree não voltou ao ponto de partida da wave ${w.wave}: ${volta.motivo}`;
  }
  if (!agenteFeito) {
    gravarPrompt(ctx, w, sentinela);
    const r = await passoAgente(ctx, w, registro, { shaAntes, inicio, sentinela });
    if (!r.ok) {
      Object.assign(registro, { estado: 'nao-executada', revisao: { veredito: 'não executada' } });
      return concluirWave(ctx, w, registro, { assinaturas: r.assinaturas, presa: r.presa });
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
    // A call that "succeeded" without touching anything is recorded; build, publication and measure decide.
    const mudados = isolamento.modo === 'worktree' ? await arquivosDaWave({ isolamento, git: ctx.git, desde: shaAntes }) : tocados();
    if (!mudados.some((f) => !/(^|\/)RESUMO-WAVE-[^/]*\.md$/.test(f))) {
      registro.semMudanca = true;
      // Written now, so the lessons of the build of this wave stay the newer ones.
      licao(ctx, { tipo: 'agente', texto: `wave ${w.wave}: o agente terminou sem mudar nenhum arquivo` });
    }
    const recusa = await passoCommit(ctx, w.wave, `wave ${w.wave}: ${w.titulo}`);
    if (recusa) return recusa;
    // Publishing with a broken build never happens: the measured URL would lie.
    if (ctx.comandos.build) {
      const b = await passoBuild(ctx, w, tocados, registro);
      if (b.pausa) return b.pausa;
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

  const antesDaMedida = ctx.atual;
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
  } else if (ctx.medeNaWave) await passoMedida(ctx, w, registro, publicou, tocados);
  else registro.medida = ctx.motivoSemMedida ?? SEM_PREVIA;

  conferirFuncoesDoReparo(ctx, registro, antesDaMedida);
  await passoResumo(ctx, w, registro, tocados);
  if (ctx.o.manterMelhor && registro.revisao?.veredito === 'regrediu') {
    if (isolamento.modo === 'worktree') {
      marcar(ctx, w.wave, 'desfazer', 'antes', { registro, licoes: ctx.licoesDaWave, medidaNova: ctx.medidaNova, reserva: ctx.reserva ?? null, ultimaMedida: ctx.ultimaMedida });
      return desfazerWave(ctx, w, marcaDe(ctx, w.wave, 'desfazer'));
    }
    registro.aviso = 'regrediu; corrida no lugar não é desfeita pelo orquestrador';
  }
  return concluirWave(ctx, w, registro);
}

async function rodarWave(ctx, w) {
  ctx.waveAtual = w.wave;
  ctx.medidaNova = null;
  ctx.licoesDaWave = [];
  ctx.criteriosDaWave = null;
  if (ctx.executar) {
    // An undo already decided is finished first: the tree may no longer hold the work of the wave.
    const desfazendo = marcaDe(ctx, w.wave, 'desfazer');
    if (desfazendo) return desfazerWave(ctx, w, desfazendo);
  }
  const ajustada = ajustarWave(ctx, w);
  if (!ctx.executar) {
    ensaiarWave(ctx, ajustada);
    return null;
  }
  const motivo = motivoParaPular(ctx, ajustada);
  if (motivo) return pularWave(ctx, ajustada, motivo);
  return executarWave(ctx, passosMenores(ctx, replanejar(ctx, ajustada)));
}

// ---------- the plan follows the measure ----------

// The saved plan keeps what really runs, so a resumed run reads the same wave.
function guardarNoPlano(ctx, w) {
  const i = ctx.plano.waves.findIndex((x) => x.wave === w.wave);
  if (i < 0) return;
  ctx.plano.waves[i] = w;
  gravarAtomico(join(ctx.dir, 'plano.json'), ctx.plano);
}

// From wave 2 on, a newer measure redoes gaps, decisions, premise and prompt. Without a new measure, or
// once the executor was called, the wave stays as it is.
function replanejar(ctx, w) {
  if (w.final || w.wave < 2 || ctx.atual === ctx.inicial || marcaDe(ctx, w.wave, 'agente')) return w;
  const nova = replanWave(w, ctx.atual, { repo: ctx.o.repo, mapa: ctx.mapa, referencias: ctx.refs });
  guardarNoPlano(ctx, nova);
  registrarEvento(ctx, 'replanejamento', { lacunas: nova.achados.length, decisoes: nova.decisoes.length, nota: ctx.atual.pontuacao ?? null });
  return nova;
}

// After a wave was reverted or undone, the next ones ask for less at a time: half of the decisions.
function passosMenores(ctx, w) {
  if (w.passosMenores || !ctx.historico.some((h) => h.revertido || h.estado === 'desfeita')) return w;
  const principais = w.decisoes.filter((d) => !d.extra);
  const nova = { ...w, passosMenores: true, decisoes: principais.slice(0, Math.max(1, Math.ceil(principais.length / 2))) };
  guardarNoPlano(ctx, nova);
  return nova;
}

// Only a measure that still describes the tree may spare a call: never without a measure per wave, after a
// wave that stayed unmeasured, or once the executor already worked.
function motivoParaPular(ctx, w) {
  if (!ctx.medeNaWave || ctx.estado.medidaIncerta || marcaDe(ctx, w.wave, 'agente') || ctx.historico.at(-1)?.revisao?.veredito === 'sem medida') return null;
  const r = waveIsDone(w, ctx.atual);
  return r.pulada ? r.motivo : null;
}

// The next wave is told to read the summary of the one before, also when nobody executed it. A versioned
// file of that name is never overwritten: the summary stays in the run folder and the path is returned.
async function resumoSemExecutor(ctx, w, secoes) {
  const nome = `RESUMO-WAVE-${w.wave}.md`;
  const texto = renderSummary(w.wave, secoes, w.titulo);
  const naCorrida = join(ctx.dir, `resumo-wave-${w.wave}.md`);
  writeFileSync(naCorrida, texto);
  let versionado = false;
  try {
    const r = ctx.git ? await ctx.git(['ls-files', '--', nome], ctx.alvo) : null;
    versionado = Boolean(r?.ok && String(r.saida).trim());
  } catch { /* without git nothing is versioned */ }
  if (versionado) return resolve(naCorrida);
  writeFileSync(join(ctx.alvo, nome), texto);
  return null;
}

async function pularWave(ctx, w, motivo) {
  ctx.log(`Wave ${w.wave} pulada: ${motivo}`);
  const passagem = { decisoes: [`wave pulada: ${motivo}`] };
  const resumoFora = await resumoSemExecutor(ctx, w, { ...passagem, medida: 'veredito pulada' });
  return concluirWave(ctx, w, { wave: w.wave, titulo: w.titulo, estado: 'pulada', motivo, passos: [], modo: w.modo ?? null, funcoes: [], revisao: { veredito: 'pulada', motivoVeredito: motivo }, passagem, resumoFora });
}

// The final round starts from what is really on the air and from what did not hold.
async function prepararRodadaFinal(ctx) {
  const { o, historico } = ctx;
  // A wave whose publication never arrived leaves the measure stale: wait once more for the last sentinel.
  const ultima = ultimaQueFicou(ctx);
  if (ctx.executar && ultima?.publicado && ultima.revisao?.veredito === 'sem medida') {
    const chegada = await esperarSentinela(ctx, ctx.urlMedida, ultima.sentinela);
    if (chegada.chegou) {
      try {
        ctx.atual = (await diagnosticar(ctx, ctx.urlMedida, 'antes-da-rodada-final', { rotas: rotasEm(ctx.rotas, ctx.urlMedida), reserva: false })).d;
        ctx.ultimaMedida = await medidaFeita(ctx, ctx.urlMedida, ultima.sentinela, 'diagnostico-antes-da-rodada-final.json');
      }
      catch (e) { licao(ctx, { tipo: 'captura', texto: 'captura antes da rodada final falhou', prova: `${ctx.urlMedida}: ${primeiraLinha(e.message)}` }); }
    }
  }
  // Bets that did not hold come back to the final round asking for another approach, never the same functions.
  const premissasRefutadas = historico.flatMap((h) => apostasRefutadas(h.revisao).map((r) => ({ ...r, wave: h.wave, funcoes: h.funcoes ?? [] })));
  return finalRound(ctx.inicial, ctx.atual, { repo: o.repo, mapa: ctx.mapa, referencias: ctx.refs, wavesRevertidas: ctx.revertidas, premissasRefutadas, semLeitura: o.semLeitura });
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
    juizVisual: o.juizVisual ?? null,
    modo: ctx.modo,
    medida: ctx.medicao,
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

const retomadaDe = (ctx, wave, motivo) => ({ wave, motivo, comando: `node src/cli.mjs evoluir --retomar ${ctx.dir}` });

// Where the work stands, without promising a green build that nobody ran.
function avisoDaPausa(ctx) {
  const { isolamento, wavesConcluidas } = ctx.estado;
  const ultima = ctx.historico.filter((h) => wavesConcluidas.includes(h.wave)).at(-1);
  const verde = ultima?.build === true ? ', com build verde,' : '';
  const onde = isolamento.modo === 'worktree' ? `na branch ${isolamento.branch}` : 'no próprio repositório';
  return `O trabalho até a última wave concluída${verde} está ${onde}.`;
}

// Pausing is not failing: partial report, resume point and nothing published at the end.
function pausar(ctx, motivo) {
  const wave = ctx.estado.proximaWave;
  registrarEvento(ctx, 'pausa', { motivo });
  salvarEstado(ctx, { estado: 'pausada', motivo });
  const relatorio = {
    ...cabecalhoDoRelatorio(ctx, 'pausada'),
    final: null,
    publicacaoFinal: null,
    licoes: lerLicoes(ctx.pastaDoHost),
    retomada: retomadaDe(ctx, wave, motivo),
    aviso: avisoDaPausa(ctx),
  };
  gravarAtomico(join(ctx.dir, 'relatorio.json'), relatorio);
  registrarNaBase(ctx);
  ctx.log(`Corrida pausada: ${motivo}. ${relatorio.aviso} Para continuar: ${relatorio.retomada.comando}`);
  return relatorio;
}

// A skipped or undone wave left nothing in the code.
const ultimaQueFicou = (ctx) => ctx.historico.findLast((h) => !['pulada', 'desfeita'].includes(h.estado));
const nadaFicou = (ctx) => ctx.historico.length > 0 && !ultimaQueFicou(ctx);

// The sentinel of the last wave, from the history or, if that was lost, from the marks of the calls.
const ultimaSentinela = (ctx) => (nadaFicou(ctx) ? null : ultimaQueFicou(ctx)?.sentinela
  ?? Object.entries(ctx.estado.efeitos ?? {}).filter(([chave]) => chave.endsWith(':agente')).at(-1)?.[1].sentinela ?? null);

// Production once, at the end, unless the owner chose production per wave.
async function publicarNoFim(ctx) {
  const { o, comandos } = ctx;
  // With every wave skipped or undone there is nothing new to put on the air.
  if (!comandos.publicar || ctx.modo === 'producao-por-wave' || (ctx.executar && nadaFicou(ctx))) return null;
  const aviso = comandos.build ? null : SEM_BUILD;
  if (!ctx.executar) return { passos: [comandos.publicar, `node src/cli.mjs diagnosticar ${o.url}`], aviso };
  const ultima = ultimaQueFicou(ctx);
  if (ultima?.build === false || ultima?.agente?.ok === false) return { ok: false, chegada: { chegou: false }, aviso: 'Última wave sem build ou execução concluída; publicação final não executada.' };
  // Production only with a green build of the tree that goes on the air: after an interruption, or when
  // the last wave has no green build on record, it is built again.
  const conferir = comandos.build && (ctx.estado.tentativa > 1 || ultima?.build !== true);
  const sentinela = ultimaSentinela(ctx);
  const r = await publicar(ctx, 'final', comandos.publicar, o.url, sentinela, conferir ? async () => (await rodarShell(ctx, 'build', comandos.build)).ok : null);
  if (r.barrada) {
    ctx.falhaFinal = 'build quebrado antes da publicação';
    return { ok: false, chegada: { chegou: false }, aviso: 'Build quebrado antes da publicação final; produção não executada.' };
  }
  const chegada = r.ok && sentinela ? await esperarSentinela(ctx, o.url, sentinela) : { chegou: false, tentativas: 0, ms: 0 };
  if (!r.ok) ctx.falhaFinal = r.erro || r.saida ? `o comando de publicação falhou: ${primeiraLinha(r.erro || r.saida)}` : 'o comando de publicação falhou';
  else if (!chegada.chegou) ctx.falhaFinal = 'a publicação não chegou em 10 min';
  // The dedicated final inspection captures the served result even when arrival fails.
  return { ok: r.ok, chegada, aviso };
}

// The final inspection. It is not captured again when address, sentinel and commit are those of the last
// measure (and nothing was published in between).
async function vistoriarEntrega(ctx, entrega, publicacaoFinal) {
  const ultima = ultimaQueFicou(ctx);
  const alvo = entrega.alvo;
  const u = ctx.ultimaMedida;
  const reaproveita = !publicacaoFinal && !ctx.estado.medidaIncerta && u?.alvo === alvo && u.sentinela === entrega.sentinela && u.commit === await cabecaDe({ isolamento: ctx.estado.isolamento, git: ctx.git });
  const confirmar = (chegou) => { entrega.sentinelaConfirmada = chegou && ultima?.build !== false && ultima?.agente?.ok !== false && (publicacaoFinal ? publicacaoFinal.ok === true : !ctx.publicaNaWave || ultima?.publicado === true); };
  const capturar = async (url) => {
    ctx.atual = (await diagnosticar(ctx, url, 'vistoria-final', { rotas: rotasEm(ctx.rotas, url), reserva: false })).d;
    entrega.capturaFinal = true;
  };
  const semCaptura = (error) => {
    entrega.motivo = `Vistoria final sem captura: ${String(error.message).slice(0, 300)}`;
    licao(ctx, { tipo: 'captura', texto: entrega.motivo, prova: alvo });
  };
  if (reaproveita) {
    gravarDiagnostico(ctx, 'vistoria-final', ctx.atual);
    entrega.capturaFinal = true;
    confirmar(true);
  } else if (alvo === 'local') {
    try {
      await comServidor(ctx, async (url) => {
        entrega.alvo = url;
        confirmar(entrega.sentinela ? await naPagina(ctx, url, entrega.sentinela) : false);
        await capturar(url);
      });
    } catch (error) { semCaptura(error); }
  } else {
    const chegada = publicacaoFinal?.chegada ?? (entrega.sentinela ? await esperarSentinela(ctx, alvo, entrega.sentinela) : { chegou: false });
    confirmar(chegada.chegou);
    try { await capturar(alvo); } catch (error) { semCaptura(error); }
  }
}

// In a locally measured run the evolution is local build against local build. The published page is
// captured apart, as evidence of the delivery: network, CDN and configuration are not the agent's work.
async function capturarProducao(ctx, entrega, publicacaoFinal) {
  const { url } = ctx.o;
  entrega.producao = { url, nota: null, capturada: false, sentinelaConfirmada: publicacaoFinal.ok === true && publicacaoFinal.chegada?.chegou === true };
  try {
    const { d } = await diagnosticar(ctx, url, 'producao-final', { rotas: rotasEm(ctx.rotas, url), reserva: false });
    Object.assign(entrega.producao, { nota: d.pontuacao, capturada: true });
  } catch (e) {
    licao(ctx, { tipo: 'captura', texto: 'a captura da produção depois de publicar falhou', prova: `${url}: ${primeiraLinha(e.message)}` });
  }
}

function linhasDaEntrega({ vistoria, comparacao }) {
  const p = vistoria.entrega.producao;
  if (!p) return [];
  const nota = (n) => n ?? 'sem nota';
  return ['', `Evolução, entre dois builds locais: nota geral de ${nota(comparacao.antes)} para ${nota(comparacao.depois)} (${comparacao.veredito}).`,
    '', `Produção depois de publicar, fora dessa comparação: ${p.capturada ? `nota ${nota(p.nota)}` : 'sem captura'} em ${p.url}${p.sentinelaConfirmada ? '' : ' (versão nova não confirmada no ar)'}.`];
}

async function fechar(ctx, fechamento, podaInicio) {
  const { o, comandos, historico, executar } = ctx;
  ctx.waveAtual = fechamento?.wave ?? historico.at(-1)?.wave ?? 0;
  const publicacaoFinal = await publicarNoFim(ctx);
  // Never silently close with wave 5/6 or the initial screenshot. A missing sentinel means the
  // observed page is useful evidence, but not proof that our final delivery is online.
  const medidaLocal = ctx.local && ctx.medeNaWave;
  const alvoFinal = medidaLocal ? 'local' : comandos.publicar ? o.url : ctx.medeNaWave ? ctx.urlMedida : null;
  const entrega = { executado: executar, alvo: alvoFinal, capturaFinal: false, sentinela: ultimaSentinela(ctx), sentinelaConfirmada: false, motivo: null };
  if (executar && alvoFinal) await vistoriarEntrega(ctx, entrega, medidaLocal ? null : publicacaoFinal);
  else entrega.motivo = executar ? 'Sem URL de prévia ou publicação para conferir a entrega.' : 'Ensaio: nenhuma entrega executada.';
  if (medidaLocal && publicacaoFinal) await capturarProducao(ctx, entrega, publicacaoFinal);
  ctx.etapa = 'fechamento';
  const { inicial, atual, mapa } = ctx;
  // The next cycle carries its number and what this one and the earlier ones already concluded.
  const { numeroDoCiclo, concluidas: anteriores = [] } = ctx.plano;
  const concluidas = numeroDoCiclo ? [...anteriores, ...ctx.plano.waves.filter((w) => w.id && historico.some((h) => h.wave === w.wave && !h.revertido && h.estado !== 'desfeita' && h.agente?.ok !== false)).map((w) => w.id)] : [];
  const fechamentoRecursivo = saveClosure(inicial, atual, { ciclo: (numeroDoCiclo ?? 1) + 1, concluidas, pasta: ctx.dir, repo: o.repo, entrega, historico, ruido: ctx.ruido ?? undefined });
  const comparacao = compareDiagnoses(inicial, atual, { ruido: ctx.ruido ?? undefined });
  if (!fechamentoRecursivo.vistoria.comparavel) Object.assign(comparacao, { veredito: 'inconclusiva', delta: null, resolvidos: [], amostra: { comparavel: false, motivos: fechamentoRecursivo.vistoria.motivos } });

  const podaFim = podar(ctx);
  const todasLicoes = lerLicoes(ctx.pastaDoHost);
  const lacunas = executar ? atual.achados : fechamento.achados;
  const sintese = synthesizeFindings(lacunas, { lacunasDoMapa: atual.refinamento === 'limpeza' || atual.analiseContextual ? [] : mapa?.lacunas ?? [] });
  // Production that was tried and did not get there leaves the run open: resuming redoes only the closing.
  const pendencia = ctx.falhaFinal ? `publicação final não concluída: ${ctx.falhaFinal}` : null;
  const situacaoFinal = pendencia ? 'pausada' : 'concluida';
  if (pendencia) registrarEvento(ctx, 'pausa', { motivo: pendencia });
  else registrarEvento(ctx, 'fim', { ok: true });
  const relatorio = {
    ...cabecalhoDoRelatorio(ctx, situacaoFinal),
    ...(pendencia ? { retomada: retomadaDe(ctx, null, pendencia) } : {}),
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
  gravarAtomico(join(ctx.dir, 'relatorio.json'), relatorio);
  // Right under the title: the report ends with the continuation prompt.
  const [titulo, ...corpo] = finalReportToMarkdown(relatorio).split('\n');
  writeFileSync(join(ctx.dir, 'RELATORIO-FINAL.md'), [titulo, ...(relatorio.trabalho ? ['', relatorio.trabalho] : []), ...(ctx.estado.avisoOrigem ? ['', ctx.estado.avisoOrigem] : []), ...linhasDaEntrega(relatorio), ...corpo].join('\n'));
  if (relatorio.trabalho) ctx.log(relatorio.trabalho);
  if (pendencia) {
    esquecerEfeitos(ctx, 'final');
    ctx.log(`Corrida pausada: ${pendencia}. Para continuar: ${relatorio.retomada.comando}`);
  }
  registrarNaBase(ctx);
  salvarEstado(ctx, { estado: situacaoFinal, motivo: pendencia, etapa: 'fim' });
  return relatorio;
}

// Captures are only removed from a folder that is the orchestrator's: never from a project, and never
// from wherever a moved run folder happens to sit.
function podar(ctx) {
  const host = ctx.pastaDoHost;
  // A dry run only reads and writes its own folder: it never removes a capture of another run.
  if (!ctx.executar) return { arquivos: 0, mb: 0 };
  const motivo = ['.git', 'package.json'].some((f) => existsSync(join(host, f))) ? `${host} é um projeto`
    : ctx.retomada && resolve(host) !== resolve(ctx.estado.pastaDoHost ?? '') ? 'a pasta do host não é a gravada na corrida'
      : null;
  if (!motivo) return podarCapturas(host);
  ctx.log(`Poda de capturas pulada: ${motivo}`);
  return { arquivos: 0, mb: 0 };
}

async function conduzir(ctx) {
  const podaInicio = podar(ctx);
  const fora = ctx.runner.ambiente?.retiradas ?? [];
  if (ctx.executar && fora.length) ctx.log(`Agente, build e git rodam sem ${fora.length} variável(is) com cara de credencial: ${fora.slice(0, 12).join(', ')}${fora.length > 12 ? '…' : ''}. Use --manter para deixar alguma.`);
  salvarEstado(ctx);
  if (ctx.retomada) registrarEvento(ctx, 'retomada', { wave: ctx.estado.proximaWave, motivo: ctx.motivoAnterior });
  ctx.mapa = await mapearRepositorio(ctx);
  ctx.stack = stackOf(ctx.mapa);
  vencerDeOutraStack(ctx);
  definirModo(ctx);
  await isolarAlvo(ctx);
  await planejar(ctx);
  // Strictly sequential: wave N+1 starts only after the measure (or the "sem medida" mark) of wave N.
  for (const w of ctx.plano.waves.filter((x) => !ctx.estado.wavesConcluidas.includes(x.wave))) {
    const motivo = await rodarWave(ctx, w);
    if (motivo) return pausar(ctx, motivo);
  }
  let fechamento = null;
  if (!ctx.estado.wavesConcluidas.includes(6)) {
    ctx.waveAtual = 6;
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
  juizVisual = null,
  modeloJuiz = null,
  modeloRevisor = null,
  build = null,
  previa = null,
  publicar = null,
  servir = null,
  urlLocal = null,
  capturasDaBase = 3,
  ruidoDaBase = premissasDaMedida.baselineNoise,
  confirmar = comparacaoDaMedida.confirmVerdict,
  producaoPorWave = false,
  referencias = [],
  semLeitura = [],
  manterMelhor = false,
  ciclo = null,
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
  const opcoes = { url, urlRevisao, repo, agente, revisor, build, previa, publicar, producaoPorWave, referencias, semLeitura, ousadia, objetivoCriativo, orcamentoCriativoKb, modoRefinamento, pedido, contextoDados, semente, modelo, tetoUsd, ateWave, intervaloMs, tetoMs, isolar, raizWorktrees, preparar, servir, urlLocal, capturasDaBase, juizVisual, modeloJuiz, modeloRevisor, manterMelhor, ciclo: ciclo ? readCycle(ciclo) : null };
  const ctx = abrirCorrida({ retomar, corrida, pasta, executar, ateWave, metadados, agora, runner, capturar, mapear, leitor, log, opcoes });
  if (ctx.pronto) return ctx.pronto;
  Object.assign(ctx, { ruidoDaBase, confirmar });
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
