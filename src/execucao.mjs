// Runs the evolution of a site: repository map, diagnosis (and references), five sequential waves and
// the final round. Each wave goes to a coding agent (Claude Code or Codex) in the target repository, then
// build (two repair turns, then revert), preview or production publish by the chosen mode, a wait for the
// publication sentinel, a new diagnosis of the live URL and the before/after comparison with its verdict.
// Lessons per host persist in licoes.json. Without `executar` it only writes the prompts and lists the
// commands. The runner is injected so tests never spawn. Waves never run in parallel: they are incremental
// by design (tokens before layout, layout before motion) and all compete for the same CSS and pages.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { diagnoseSite, planEvolution, compareDiagnoses, finalRound, premisesForWave, diagnosisToMarkdown, wavePrompt, reviewPrompt, summarySkeleton, parseSummary, renderSummary, synthesizeFindings, finalReportToMarkdown, freeChoicesForDiagnosis, newSeed } from './evolucao.mjs';
import { mapRepo, repoMapToMarkdown, readGit, filesChangedSince } from './adaptadores/repositorio.mjs';
import { inspectDelivery, planNextCycle, continuationPrompt, inspectionToMarkdown } from './algoritmos/qualidade/continuidade.mjs';
import { noiseOf } from './algoritmos/qualidade/premissas.mjs';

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

// Protect the machine (memory counts as cost): three hours per agent call and 64 MB of output, with no
// CLI option to raise either one.
export const TIMEOUT_AGENTE_MS = 3 * 60 * 60 * 1000;
export const MAX_BUFFER = 64 * 1024 * 1024;
const TIMEOUT_SHELL_MS = 60 * 60 * 1000;
const SEM_BUILD = 'sem comando de build; publicado sem compilar';

export const AGENTES = {
  claude: (repo) => ({ comando: 'claude', args: ['-p', '--permission-mode', 'acceptEdits'], cwd: repo }),
  codex: (repo) => ({ comando: 'codex', args: ['exec', '-C', repo, '-s', 'workspace-write', '-'], cwd: repo }),
};
// Read-only mode of each agent, for the optional reviewer: "Quem escreve não corrige a própria prova".
export const LEITORES = {
  claude: (repo) => ({ comando: 'claude', args: ['-p', '--permission-mode', 'plan'], cwd: repo }),
  codex: (repo) => ({ comando: 'codex', args: ['exec', '-C', repo, '-s', 'read-only', '-'], cwd: repo }),
};

// The prompt goes through stdin, so long prompts never hit the argument limit.
const rodarAgente = (c, prompt) => {
  const r = spawnSync(c.comando, c.args, { cwd: c.cwd, input: prompt, encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: MAX_BUFFER, timeout: TIMEOUT_AGENTE_MS });
  return { ok: r.status === 0, saida: (r.stdout ?? '').slice(-4000), erro: (r.stderr ?? '').slice(-2000) };
};

export const runnerPadrao = {
  agente(agente, prompt, repo) { return rodarAgente(AGENTES[agente](repo), prompt); },
  leitor(agente, prompt, repo) { return rodarAgente(LEITORES[agente](repo), prompt); },
  shell(comando, repo) {
    const r = spawnSync(comando, { cwd: repo, shell: true, encoding: 'utf8', maxBuffer: MAX_BUFFER, timeout: TIMEOUT_SHELL_MS });
    return { ok: r.status === 0, saida: (r.stdout ?? '').slice(-3000), erro: (r.stderr ?? '').slice(-2000) };
  },
  esperar: (ms) => new Promise((ok) => setTimeout(ok, ms)),
  buscar: async (url) => (await fetch(url, { redirect: 'follow' })).text(),
};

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
// error), biblioteca (dependency that does not run in that framework), outro. The same type and text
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
      if (e.isDirectory()) pilha.push(caminho);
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

// Modes: "previa" publishes a preview after each wave; "producao-por-wave" is the owner's explicit choice
// to publish production after each wave; "build-apenas" (default) builds between waves and publishes
// production once, after the final round, when `publicar` exists. `leitor` is an optional cheap reader
// called only when the map is partial (candidate: the orchestrator's `classificacao` task); no LLM here.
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
  git = null,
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
  pasta = join('saida', 'evolucao', new URL(url).hostname),
  capturar,
  mapear = mapRepo,
  runner = runnerPadrao,
  log = () => {},
}) {
  if (!AGENTES[agente]) throw new Error(`Agente desconhecido: ${agente} (use claude ou codex)`);
  if (revisor && !LEITORES[revisor]) throw new Error(`Revisor desconhecido: ${revisor} (use claude ou codex)`);
  if (revisor && revisor === agente) throw new Error('O revisor precisa ser um agente diferente do executor: "Quem escreve não corrige a própria prova".');
  if (executar && !repo) throw new Error('Para executar, informe --repo com a pasta do código do site.');
  mkdirSync(pasta, { recursive: true });
  const podaInicio = podarCapturas(pasta);
  let waveAtual = 0;
  const licao = (dados) => registrarLicao(pasta, { wave: waveAtual, ...dados });

  // 0. Factual map of the target repository, read-only ("Conselheiro não executa").
  let mapa = null;
  if (repo && existsSync(repo)) {
    log(`Mapeando ${repo}`);
    mapa = mapear(repo);
    if (mapa.parcial && leitor) mapa.leitura = String(await leitor(mapa.resumo)).split('\n').slice(0, 10).join('\n');
    writeFileSync(join(pasta, 'mapa-do-repo.json'), JSON.stringify(mapa, null, 2));
    writeFileSync(join(pasta, 'mapa-do-repo.md'), repoMapToMarkdown(mapa));
  }
  // Build may come from the map; production never does: publishing is the owner's explicit decision (--publicar).
  const comandos = { build: build ?? mapa?.scripts?.build ?? null, previa, publicar: publicar ?? null };
  const buildOrigem = build ? 'dono' : mapa?.scripts?.build ? 'mapa' : null;
  const publicarOrigem = publicar ? 'dono' : null;
  const publicarSugerido = !publicar && mapa?.scripts?.publicar ? mapa.scripts.publicar : null;
  if (buildOrigem === 'mapa') log(`Build pelo mapa do repositório: ${comandos.build}`);
  if (publicarSugerido) log(`Publicação sugerida pelo mapa (só roda com --publicar): ${publicarSugerido}`);
  const modo = producaoPorWave ? 'producao-por-wave' : previa ? 'previa' : 'build-apenas';
  const publicaNaWave = modo === 'previa' || (modo === 'producao-por-wave' && Boolean(comandos.publicar));
  const medeNaWave = modo !== 'build-apenas' || Boolean(urlRevisao);
  const urlMedida = urlRevisao ?? url;

  const diagnosticar = async (alvo, rotulo) => {
    log(`Diagnosticando ${alvo} (${rotulo})`);
    const captura = await capturar(alvo, join(pasta, rotulo));
    for (const p of (captura.paginas ?? []).filter((p) => !p.inspecao)) licao({ tipo: 'captura', texto: `página sem leitura: ${p.url}`, prova: p.erro ?? p.url });
    const d = diagnoseSite(captura, { modo: modoRefinamento, pedido, contextoDados: rotulo.startsWith('referencia-') ? null : contextoDados });
    d.provasCaptura = (captura.paginas ?? []).flatMap((p) => (p.telas ?? []).map((t) => ({ pagina: p.url, largura: t.largura, arquivo: t.captura ?? null, transformada: t.capturaTransformada ?? false })));
    writeFileSync(join(pasta, `diagnostico-${rotulo}.json`), JSON.stringify(d, null, 2));
    writeFileSync(join(pasta, `diagnostico-${rotulo}.md`), diagnosisToMarkdown(d));
    return d;
  };
  const esperarSentinela = (alvo, sentinela) => aguardarPublicacao(alvo, sentinela, { buscar: runner.buscar, esperar: runner.esperar, intervaloMs, tetoMs });

  const refs = [];
  for (const [i, r] of referencias.slice(0, 3).entries()) refs.push(await diagnosticar(r, `referencia-${i + 1}`));
  const inicial = await diagnosticar(url, 'inicial');
  const seed = semente ?? newSeed();
  const plano = planEvolution(inicial, { repo, mapa, referencias: refs, ousadia, semente: seed, objetivoCriativo, orcamentoCriativoKb });
  writeFileSync(join(pasta, 'plano.json'), JSON.stringify(plano, null, 2));
  const historico = [];
  const revertidas = [];
  let atual = inicial;
  let parecer = null;
  let passagem = null;
  const comandoDe = (tabela, nome) => { const c = tabela[nome](repo ?? '<repo>'); return `${c.comando} ${c.args.join(' ')}`; };
  const gravarHistorico = () => writeFileSync(join(pasta, 'historico.json'), JSON.stringify(historico, null, 2));

  const rodar = async (w) => {
    waveAtual = w.wave;
    const shaAntes = repo ? readGit(repo)?.sha ?? null : null;
    const sentinela = `${w.wave}-${shaAntes ?? 'sem-sha'}`;
    // Premises from the latest measure, not from the initial one: floors and bets start from what is on the air.
    if (!w.final && w.premissas) { const premissas = premisesForWave(w, atual); w = { ...w, premissas, modo: premissas?.modo ?? w.modo }; }
    if (w.wave === 4 && w.escolhas && atual !== inicial) {
      const perfil = atual.perfil === 'desconhecido' ? inicial.perfil : atual.perfil;
      w = { ...w, escolhas: freeChoicesForDiagnosis(4, atual, { mapa, perfil, ousadia, semente: seed, objetivoCriativo, orcamentoCriativoKb }) };
    }
    const prompt = wavePrompt(w, { url, repo, diag: inicial, mapa, parecer, passagem, licoes: lerLicoes(pasta), sentinela });
    const arquivo = join(pasta, `wave-${w.wave}.md`);
    writeFileSync(arquivo, prompt);
    const esqueleto = summarySkeleton(w.wave, w.titulo);
    writeFileSync(join(pasta, `resumo-wave-${w.wave}.md`), esqueleto);
    const registro = { wave: w.wave, titulo: w.titulo, prompt: arquivo, sentinela, shaAntes, passos: [], modo: w.modo ?? null, funcoes: (w.decisoes ?? []).filter((d) => !d.extra).map((d) => d.funcao).filter(Boolean) };
    if (!executar) {
      registro.passos.push(`${comandoDe(AGENTES, agente)} < ${arquivo}`);
      if (comandos.build) registro.passos.push(comandos.build);
      else if (publicaNaWave) registro.aviso = SEM_BUILD;
      if (modo === 'previa') registro.passos.push(previa);
      if (modo === 'producao-por-wave' && comandos.publicar) registro.passos.push(comandos.publicar);
      if (medeNaWave) registro.passos.push(`node src/cli.mjs diagnosticar ${urlMedida}`);
      else registro.medida = 'sem prévia';
      if (revisor && medeNaWave) registro.passos.push(`${comandoDe(LEITORES, revisor)} < ${join(pasta, `revisao-wave-${w.wave}.md`)}`);
      historico.push(registro);
      gravarHistorico();
      return;
    }
    log(`Wave ${w.wave}: ${w.titulo}`);
    const inicioWave = Date.now();
    const arquivoResumo = join(repo, `RESUMO-WAVE-${w.wave}.md`);
    writeFileSync(arquivoResumo, esqueleto);
    registro.agente = runner.agente(agente, prompt, repo);
    // Files the wave touched, by mtime. The threshold is anchored on the prompt file written just
    // before the wave, not on Date.now() alone: on Linux a file's mtime comes from the kernel's tick
    // clock, which lags the wall clock by a few ms, so a file the agent writes right after
    // `inicioWave` would otherwise carry an older stamp and be missed (CI of 12/11/2026).
    const marcaDaWave = () => { try { return Math.min(inicioWave, statSync(arquivo).mtimeMs); } catch { return inicioWave; } };
    const tocados = () => filesChangedSince(repo, marcaDaWave() - 1).filter((f) => !/^RESUMO-WAVE-/.test(f));

    // Build: one repair with the error, a second with the touched files, then revert. Publishing with a
    // broken build never happens: the measured URL would lie.
    if (comandos.build) {
      let b = runner.shell(comandos.build, repo);
      if (!b.ok) {
        const erro = b.erro || b.saida;
        licao({ tipo: 'build', texto: `wave ${w.wave} quebrou o build em ${arquivoDoErro(erro, tocados())}: ${primeiraLinha(erro)}`, prova: primeiraLinha(erro) });
        runner.agente(agente, `O build quebrou depois da wave ${w.wave}. Corrija a causa, sem desfazer a wave, e faça commit.\n\n${erro}`, repo);
        b = runner.shell(comandos.build, repo);
      }
      if (!b.ok) {
        const erro = b.erro || b.saida;
        const lista = tocados();
        licao({ tipo: 'build', texto: `wave ${w.wave} quebrou o build de novo em ${arquivoDoErro(erro, lista)}: ${primeiraLinha(erro)}`, prova: primeiraLinha(erro) });
        runner.agente(agente, `O build quebrou de novo depois da wave ${w.wave}. Arquivos tocados nesta wave:\n${lista.map((f) => `- ${f}`).join('\n') || '- (nenhum identificado)'}\n\nIsole o arquivo culpado, corrija só ele sem desfazer a wave e faça commit.\n\n${erro}`, repo);
        b = runner.shell(comandos.build, repo);
      }
      if (!b.ok) {
        const erro = b.erro || b.saida;
        const texto = `wave ${w.wave} quebrou o build em ${arquivoDoErro(erro, tocados())}: ${primeiraLinha(erro)}`;
        licao({ tipo: 'build', texto, prova: primeiraLinha(erro) });
        if (shaAntes && git) { runner.shell(`${git} reset --hard ${shaAntes}`, repo); registro.reversao = `comando git do dono: ${git} reset --hard ${shaAntes}`; }
        else if (shaAntes) { runner.agente(agente, `Reverta o repositório ao commit ${shaAntes} com git reset --hard ${shaAntes}. Não faça mais nada.`, repo); registro.reversao = 'agente executor (git reset --hard)'; }
        else registro.reversao = 'sem SHA de partida: reversão não executada';
        Object.assign(registro, { build: false, publicado: false, revertido: true, licao: texto, revisao: { veredito: 'revertida' } });
        revertidas.push({ wave: w.wave, areas: w.areas, licao: texto });
        historico.push(registro);
        gravarHistorico();
        return;
      }
      registro.build = true;
    } else if (publicaNaWave) registro.aviso = SEM_BUILD;

    // Publish by mode: preview per wave, or production per wave only by the owner's explicit choice.
    let publicou = false;
    if (modo === 'previa') publicou = registro.publicado = runner.shell(previa, repo).ok;
    else if (modo === 'producao-por-wave' && comandos.publicar) publicou = registro.publicado = runner.shell(comandos.publicar, repo).ok;

    // Measure only after the publication arrived (sentinel in the served HTML); never "delta: 0" by mistake.
    if (medeNaWave) {
      const chegada = publicou ? await esperarSentinela(urlMedida, sentinela) : { chegou: true, tentativas: 0, ms: 0 };
      registro.publicacao = chegada;
      if (!chegada.chegou) {
        registro.medida = 'publicação não chegou em 10 min';
        registro.revisao = { veredito: 'sem medida' };
      } else {
        const depois = await diagnosticar(urlMedida, `wave-${w.wave}`);
        registro.revisao = compareDiagnoses(atual, depois, { areas: w.areas, metas: w.metasPorArea, premissas: w.premissas });
        // A drop inside the measured noise of the area (desempenho swings 5 points unchanged) is not a lesson.
        for (const a of registro.revisao.areas.filter((x) => x.delta <= -5 && -x.delta > noiseOf(x.area))) licao({ tipo: 'regressao', texto: `${a.titulo} caiu de ${a.antes} para ${a.depois} depois da wave ${w.wave}`, prova: `${a.antes} para ${a.depois}` });
        // A refuted bet: the area did not move with these functions; the next wave and the final round know it.
        for (const r of registro.revisao.premissas?.refutadas ?? []) licao({ tipo: 'premissa', texto: `a aposta em ${r.titulo} não se confirmou (esperado +${r.esperado}, medido ${r.medido > 0 ? '+' : ''}${r.medido}) com ${registro.funcoes.slice(0, 3).join(', ') || 'as decisões da wave'}`, prova: `${r.titulo}: ${r.medido > 0 ? '+' : ''}${r.medido}` });
        atual = depois;
        if (revisor) {
          const r = runner.leitor(revisor, reviewPrompt(w, { comparacao: registro.revisao, diag: depois, resumo: existsSync(arquivoResumo) ? readFileSync(arquivoResumo, 'utf8') : null }), repo);
          parecer = (r.saida || r.erro || 'Revisor sem resposta.').trim().split('\n').slice(0, 20).join('\n');
          const arquivoParecer = join(pasta, `REVISAO-WAVE-${w.wave}.md`);
          writeFileSync(arquivoParecer, `${parecer}\n`);
          registro.parecer = arquivoParecer;
          registro.revisor = revisor;
        }
      }
    } else registro.medida = 'sem prévia';

    // Complete the handoff summary: touched files (agent plus mtime, origin marked) and the measure. The
    // executor's text is input, never judgement.
    const lido = parseSummary(existsSync(arquivoResumo) ? readFileSync(arquivoResumo, 'utf8') : '');
    const doAgente = lido.arquivos;
    lido.arquivos = [...doAgente.map((a) => `${a} (agente)`), ...tocados().filter((f) => !doAgente.includes(f)).map((f) => `${f} (mtime)`)];
    const rev = registro.revisao;
    lido.medida = rev?.areas
      ? [`veredito ${rev.veredito}: nota geral de ${rev.antes} para ${rev.depois}${rev.motivoVeredito ? `; ${rev.motivoVeredito}` : ''}`, ...rev.areas.filter((a) => w.areas.includes(a.area)).map((a) => `${a.titulo}: ${a.antes} para ${a.depois}`), ...(rev.premissas?.linhas ?? []).map((l) => `aposta: ${l}`)].join('\n')
      : registro.medida ?? rev?.veredito ?? '';
    const completo = renderSummary(w.wave, lido, w.titulo);
    writeFileSync(arquivoResumo, completo);
    writeFileSync(join(pasta, `resumo-wave-${w.wave}.md`), completo);
    registro.resumo = { decisoes: lido.decisoes.length, arquivos: lido.arquivos.length, naoFuncionou: lido.naoFuncionou };
    for (const linha of lido.naoFuncionou) licao({ tipo: tipoDaLinha(linha), texto: linha, prova: `RESUMO-WAVE-${w.wave}.md` });
    passagem = { proxima: lido.proxima, naoFuncionou: lido.naoFuncionou };
    historico.push(registro);
    gravarHistorico();
  };

  // Strictly sequential: wave N+1 starts only after the measure (or the "sem medida" mark) of wave N.
  for (const w of plano.waves) await rodar(w);

  // A wave whose publication never arrived leaves the measure stale: wait once more for the last sentinel
  // and diagnose before the final round, so it starts from what is really on the air.
  if (executar) {
    const ultima = historico.at(-1);
    if (ultima?.publicado && ultima.revisao?.veredito === 'sem medida') {
      const chegada = await esperarSentinela(urlMedida, ultima.sentinela);
      if (chegada.chegou) atual = await diagnosticar(urlMedida, 'antes-da-rodada-final');
    }
  }
  // Bets that did not hold come back to the final round asking for another approach, never the same functions.
  const premissasRefutadas = historico.flatMap((h) => (h.revisao?.premissas?.refutadas ?? []).map((r) => ({ ...r, wave: h.wave, funcoes: h.funcoes ?? [] })));
  const fechamento = finalRound(inicial, atual, { repo, mapa, referencias: refs, wavesRevertidas: revertidas, premissasRefutadas });
  await rodar(fechamento);

  // Production once, at the end, unless the owner chose production per wave.
  let publicacaoFinal = null;
  if (comandos.publicar && modo !== 'producao-por-wave') {
    if (!executar) publicacaoFinal = { passos: [comandos.publicar, `node src/cli.mjs diagnosticar ${url}`], aviso: comandos.build ? null : SEM_BUILD };
    else if (historico.at(-1)?.build === false || historico.at(-1)?.agente?.ok === false) {
      publicacaoFinal = { ok: false, chegada: { chegou: false }, aviso: 'Última wave sem build ou execução concluída; publicação final não executada.' };
    } else {
      const ok = runner.shell(comandos.publicar, repo).ok;
      const chegada = ok ? await esperarSentinela(url, historico.at(-1).sentinela) : { chegou: false, tentativas: 0, ms: 0 };
      publicacaoFinal = { ok, chegada, aviso: comandos.build ? null : SEM_BUILD };
      // A dedicated final inspection below captures the served result even when arrival fails.
    }
  }

  // Never silently close with wave 5/6 or the initial screenshot. A missing sentinel means the
  // observed page is useful evidence, but not proof that our final delivery is online.
  const alvoFinal = comandos.publicar ? url : medeNaWave ? urlMedida : null;
  const entrega = { executado: executar, alvo: alvoFinal, capturaFinal: false, sentinela: historico.at(-1)?.sentinela ?? null, sentinelaConfirmada: false, motivo: null };
  if (executar && alvoFinal) {
    const ultima = historico.at(-1);
    const chegada = publicacaoFinal?.chegada ?? await esperarSentinela(alvoFinal, entrega.sentinela);
    entrega.sentinelaConfirmada = chegada.chegou && ultima?.build !== false && ultima?.agente?.ok !== false && (publicacaoFinal ? publicacaoFinal.ok === true : !publicaNaWave || ultima?.publicado === true);
    try { atual = await diagnosticar(alvoFinal, 'vistoria-final'); entrega.capturaFinal = true; }
    catch (error) { entrega.motivo = `Vistoria final sem captura: ${String(error.message).slice(0, 300)}`; licao({ tipo: 'captura', texto: entrega.motivo, prova: alvoFinal }); }
  } else entrega.motivo = executar ? 'Sem URL de prévia ou publicação para conferir a entrega.' : 'Ensaio: nenhuma entrega executada.';
  const fechamentoRecursivo = saveClosure(inicial, atual, { pasta, repo, entrega, historico });
  const comparacao = compareDiagnoses(inicial, atual);
  if (!fechamentoRecursivo.vistoria.comparavel) Object.assign(comparacao, { veredito: 'inconclusiva', delta: null, resolvidos: [], amostra: { comparavel: false, motivos: fechamentoRecursivo.vistoria.motivos } });

  const podaFim = podarCapturas(pasta);
  const todasLicoes = lerLicoes(pasta);
  const lacunas = executar ? atual.achados : fechamento.achados;
  const sintese = synthesizeFindings(lacunas, { lacunasDoMapa: atual.refinamento === 'limpeza' || atual.analiseContextual ? [] : mapa?.lacunas ?? [] });
  const relatorio = {
    url,
    executado: executar,
    agente,
    revisor,
    modo,
    comandos,
    buildOrigem,
    publicarOrigem,
    publicarSugerido,
    semente: seed,
    ousadia,
    mapa: mapa ? { arquivo: 'mapa-do-repo.md', parcial: mapa.parcial, lacunas: mapa.lacunas.length, leitura: mapa.leitura ?? null } : null,
    referencias: refs.map((r) => ({ url: r.url, pontuacao: r.pontuacao })),
    inicial: inicial.pontuacao,
    final: fechamentoRecursivo.vistoria.notas.final,
    dadosDecisao: atual.dadosDecisao,
    comparacao,
    ...fechamentoRecursivo,
    vereditos: historico.map((h) => ({ wave: h.wave, veredito: h.revisao?.veredito ?? h.medida ?? null })),
    historico,
    lacunas,
    proximosPassos: sintese.proximosPassos,
    gapsRestantes: (executar ? atual.achados.filter((a) => a.severidade >= 2) : fechamento.achados).map((a) => a.gap),
    licoes: todasLicoes,
    licoesRepetidas: todasLicoes.filter((l) => l.tipo === 'regressao' && (l.ocorrencias ?? 1) >= 2),
    publicacaoFinal,
    poda: { arquivos: podaInicio.arquivos + podaFim.arquivos, mb: Number((podaInicio.mb + podaFim.mb).toFixed(2)) },
    pasta,
  };
  writeFileSync(join(pasta, 'relatorio.json'), JSON.stringify(relatorio, null, 2));
  writeFileSync(join(pasta, 'RELATORIO-FINAL.md'), finalReportToMarkdown(relatorio));
  return relatorio;
}
