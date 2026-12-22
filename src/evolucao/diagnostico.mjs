// Evolution, part 1: per-area scores, site profile, findings and their synthesis by common cause.
import { auditRenderedExuberance, scoreComposition, scoreStates, mergeStatesIntoMetrics } from '../algoritmos/qualidade/tela.mjs';
import { areaConfidence, overallGain, confidenceLabel } from '../algoritmos/qualidade/premissas.mjs';
import { scoreSharePreview } from '../algoritmos/fundamentos/compartilhamento.mjs';
import { platformOpportunities } from '../algoritmos/fundamentos/plataforma.mjs';
import { agentReadiness } from '../algoritmos/codigo/agentes.mjs';
import { aiLookFromRender } from '../algoritmos/qualidade/cara-de-ia.mjs';
import { normalizar } from '../taxonomia.mjs';
import { conversionAudit } from '../algoritmos/layout/conversao.mjs';
import { diagnosticCoverage, diagnosticProbePlan, diagnosticFindings } from '../algoritmos/qualidade/diagnostico.mjs';
import { auditClarity, refinementIntent } from '../algoritmos/qualidade/clareza.mjs';
import { planDecisionDashboard } from '../algoritmos/dados/diagnostico-decisao.mjs';
import { decisionDataToMarkdown } from '../dados-decisao.mjs';
import { oneLine } from '../algoritmos/codigo/fronteira.mjs';
import { virgula, linhaAchado, linhaPasso, linhaAssinaturaMedida } from './comum.mjs';

const media = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);
const desvio = (xs) => { const m = media(xs); return Math.sqrt(media(xs.map((x) => (x - m) ** 2))); };
const limitar = (x) => Math.max(0, Math.min(100, Math.round(x)));
const FONTES_DE_SISTEMA = /^(-apple-system|system-ui|arial|helvetica|segoe ui|roboto|sans-serif|serif|times new roman|blinkmacsystemfont|ui-sans-serif)$/i;

export const AREAS = {
  identidade: { titulo: 'Identidade e cor', dominio: 'fundamentos', wave: 1 },
  tipografia: { titulo: 'Tipografia e escala', dominio: 'fundamentos', wave: 1 },
  consistencia: { titulo: 'Consistência entre páginas', dominio: 'direcao', wave: 1 },
  layout: { titulo: 'Layout e grade', dominio: 'layout', wave: 2 },
  fluxos: { titulo: 'Navegação e fluxos', dominio: 'layout', wave: 2 },
  conversao: { titulo: 'Conversão e comunicação', dominio: 'layout', wave: 2 },
  dados: { titulo: 'Dados, gráficos e painéis', dominio: 'dados', wave: 3 },
  movimento: { titulo: 'Animações e movimento', dominio: 'fundamentos', wave: 4 },
  profundidade: { titulo: 'Profundidade e imersão', dominio: 'imersivo', wave: 4 },
  cssModerno: { titulo: 'CSS e plataforma modernos', dominio: 'codigo', wave: 5 },
  desempenho: { titulo: 'Desempenho percebido', dominio: 'qualidade', wave: 5 },
};

// Hours a finding of each area usually takes (1 token or CSS, 2 component, 4 structure, 8 data wiring).
// Always an estimate, marked as such on every finding.
const ESFORCO = { identidade: 2, tipografia: 2, consistencia: 4, layout: 4, fluxos: 4, conversao: 2, dados: 8, movimento: 2, profundidade: 4, cssModerno: 2, desempenho: 4 };
export const META = 80;
// Version of the scoring formula. 2 (21/12/2026): CSS, libraries, canvas and animations only score on
// visible elements, weighted by area, and the captured interactive states enter motion and flows.
// 3 (21/12/2026): inline transforms that change on a visible element during the FPS window count as a
// motion signal (`amostraDeMovimento`).
// 4 (21/12/2026): what an opaque element covers stops counting, the motion sample compares what the
// browser applies, and animations started only by hover or focus count half (`animacoesEmEstado`).
export const VERSAO_DA_FORMULA = 4;
// Weight of each area in the overall score; the same weights turn an area gain into overall points.
export const PESOS_DAS_AREAS = { identidade: 13, tipografia: 11, consistencia: 5, layout: 11, fluxos: 9, conversao: 10, dados: 11, movimento: 11, profundidade: 9, cssModerno: 5, desempenho: 5 };
const ROTULOS_CONVERSAO = { estrutura: 'estrutura', cta: 'CTA', prova: 'prova', oferta: 'oferta', objecoes: 'objeções', velocidade: 'velocidade', geo: 'GEO' };

// Site profile decides what the third wave deepens: data, explanatory formats or media. The signals have
// different scales, so ambiguity is the margin of the winner relative to its own size: under 20% the
// second profile is as plausible and wave 3 confirms the task before choosing (guide 48: confirm, do not
// switch automatically).
export function profileSite(paginas) {
  const ins = paginas.map((p) => p.inspecao).filter(Boolean);
  const soma = (f) => ins.reduce((s, i) => s + (f(i) || 0), 0);
  const numeros = media(paginas.flatMap((p) => p.telas.map((t) => t.metricas?.numerosVisiveis ?? 0)));
  const sinais = {
    painel: soma((i) => i.estrutura.linhasDeTabela) / 20 + soma((i) => i.dados.canvas + i.dados.svgsGrafico) + numeros / 40,
    aplicativo: soma((i) => i.estrutura.campos) / 6 + soma((i) => i.estrutura.formularios),
    portal: paginas.length + soma((i) => i.estrutura.secoes) / 10 + soma((i) => i.estrutura.links) / 150,
    landing: (paginas.length <= 2 ? 3 : 0) + soma((i) => i.estrutura.botoes) / 15 + soma((i) => i.estrutura.videos + i.estrutura.imagens / 10),
  };
  const ranking = Object.entries(sinais).sort((a, b) => b[1] - a[1]);
  const margemPerfil = ranking[0][1] > 0 ? Number(((ranking[0][1] - ranking[1][1]) / ranking[0][1]).toFixed(2)) : 0;
  return { perfil: ranking[0][0], sinais: Object.fromEntries(Object.entries(sinais).map(([k, v]) => [k, Number(v.toFixed(1))])), perfilInferido: true, perfilAmbiguo: margemPerfil < 0.2, margemPerfil, alternativas: ranking.slice(1, 3).map(([k]) => k) };
}

const achado = (area, severidade, gap, recomendacao, funcoes = [], esforco = ESFORCO[area]) => ({ area, dominio: AREAS[area].dominio, wave: AREAS[area].wave, severidade, gap, recomendacao, funcoes, esforco, esforcoEstimado: true, fonte: 'tela' });
// Points the diagnosis' own formula gives back, per area, when the finding's signal reaches the target
// (0.8 of an axis, or the binary signal fixed). Findings without an entry do not move the score: their
// proof is the observation going away.
const comGanho = (a, mapa = {}) => ({ ...a, ganho: Object.fromEntries(Object.entries(mapa).map(([k, v]) => [k, Math.max(0, Math.round(v))]).filter(([, v]) => v > 0)) });

// The metrics the formula reads: the counters filtered by what is visible (`visto`, from MEDIR) over
// the raw ones. Older captures have no `visto` and score on the raw counters.
const comoVisto = (m) => (m?.visto ? { ...m, ...m.visto } : m ?? {});
// Resting screen plus what its interactive states showed, and how many of them answered.
const comEstadosDaTela = (pagina, tela) => {
  const repouso = comoVisto(tela.metricas);
  const lista = (pagina.estados ?? []).filter((r) => r.largura === tela.largura).flatMap((r) => r.estados ?? []);
  const pontuados = scoreStates(lista.map((e) => ({ ...e, metricas: e.metricas && comoVisto(e.metricas) })), repouso).estados;
  const deAcao = pontuados.filter((e) => e.estado !== 'tema-escuro');
  return {
    metricas: pontuados.length ? mergeStatesIntoMetrics(repouso, pontuados) : repouso,
    respostas: deAcao.map((e) => (['menu', 'modal'].includes(e.estado) ? e.detalhes.aberto ?? e.reage : e.reage)),
  };
};

const BIBLIOTECAS_PONTUADAS = ['gsap', 'three', 'd3', 'echarts'];
const RECURSOS_DE_GRADE = ['container', 'subgrid', 'has'];

// What the pages declare and where it lands. `peso(k)`, `lib(k)` and `keyframes(i)` are 0 to 1 (or a
// count) by what reaches a visible element; without the `aplicado` block (older capture) a declaration
// counts in full, as before, and `medido` says so.
function aplicacao(paginas) {
  const inspecoes = (p) => [p.inspecao, ...p.telas.map((t) => t.inspecao)].filter(Boolean);
  const todas = paginas.flatMap(inspecoes);
  const medidas = todas.map((i) => i.aplicado).filter(Boolean);
  const medido = medidas.length > 0;
  const declarouCss = (k) => todas.some((i) => i.cssModerno?.[k]);
  const temLib = (k) => todas.some((i) => i.stack?.includes(k));
  const maior = (xs) => Math.max(0, ...xs.filter(Number.isFinite));
  const peso = (k) => (medido ? maior(medidas.map((a) => a.css?.[k])) : declarouCss(k) ? 1 : 0);
  const lib = (k) => (medido ? maior(medidas.map((a) => a.bibliotecas?.[k])) : temLib(k) ? 1 : 0);
  // Per page, the best width: the same element is not counted twice.
  const porPagina = (p, k, bruto) => { const xs = inspecoes(p).map((i) => i.aplicado?.[k]).filter(Number.isFinite); return xs.length ? Math.max(...xs) : bruto ?? 0; };
  const graficos = paginas.reduce((s, p) => s + porPagina(p, 'canvas', p.inspecao.dados?.canvas) + porPagina(p, 'svgsGrafico', p.inspecao.dados?.svgsGrafico), 0);
  const keyframes = paginas.reduce((s, p) => s + porPagina(p, 'keyframes', p.inspecao.movimento?.keyframes), 0);

  const semUso = [];
  if (medido) {
    for (const k of Object.keys(todas[0]?.cssModerno ?? {})) if (declarouCss(k) && !peso(k)) semUso.push(`CSS ${k} sem elemento visível`);
    for (const k of BIBLIOTECAS_PONTUADAS) if (temLib(k) && !lib(k)) semUso.push(`biblioteca ${k} sem nada desenhado na tela`);
    const emEstado = maior(paginas.flatMap((p) => p.telas.map((t) => t.metricas?.visto?.quadrosEmEstado)));
    const quadros = maior(medidas.map((a) => (a.keyframesDeclarados ?? 0) - (a.keyframesUsados ?? 0))) - Math.max(0, emEstado);
    if (quadros > 0) semUso.push(`${quadros} @keyframes sem elemento visível`);
  }
  const ocultos = paginas.flatMap((p) => p.telas.map((t) => t.metricas?.visto?.ocultos)).filter(Boolean);
  for (const [k, rotulo] of [['canvas', 'canvas'], ['sombras', 'sombra(s)'], ['animacoes', 'animação(ões)']]) {
    const n = maior(ocultos.map((o) => o[k]));
    if (n > 0) semUso.push(`${n} ${rotulo} em elemento invisível ou minúsculo`);
  }
  const cobertos = maior(ocultos.map((o) => o.cobertos));
  if (cobertos > 0) semUso.push(`${cobertos} elemento(s) coberto(s) por outro`);
  return { medido, peso, lib, graficos: Number(graficos.toFixed(1)), keyframes, semUso };
}

// Full diagnosis of a captured site: per-area score, findings with severity, estimated effort, the
// function that answers each one and the points it gives back, confidence of each area score, rendered
// score per page and width, stack, profile and the synthesis.
export function diagnoseSite(captura, { modo = 'auto', pedido = '', contextoDados = null, ignorar = [] } = {}) {
  const refinamento = refinementIntent(pedido, { modo });
  const clareza = auditClarity(captura);
  const analiseContextual = Boolean(contextoDados || /painel|dashboard|analytics|metricas/.test(normalizar(pedido)));
  const temDados = /painel|dashboard|analytics|metricas/.test(normalizar(pedido)) || (captura.paginas ?? []).some((p) => p.inspecao?.estrutura?.tabelas > 0 || p.inspecao?.stack?.some((s) => ['echarts', 'chartjs'].includes(s)));
  // The data context comes from outside: every text is reduced to one line before any use. It changes
  // the diagnosis of the data areas, so it is kept with the raw metrics for the rescore.
  const contexto = contextoDados && JSON.parse(JSON.stringify(contextoDados, (k, v) => (typeof v === 'string' ? oneLine(v, { max: 2000 }) : v)));
  const dadosDecisao = contexto || temDados ? planDecisionDashboard(contexto ?? {}) : null;
  const cobertura = diagnosticCoverage(captura);
  const investigacoes = diagnosticProbePlan(captura);
  const paginas = (captura.paginas ?? []).filter((p) => p.inspecao).map((p) => ({ ...p, telas: (p.telas ?? []).filter((t) => cobertura.amostras.some((a) => a.pagina === p.url && a.largura === t.largura && a.valida)) })).filter((p) => p.telas.length);
  const paginaEntrada = captura.url?.split('#')[0] ?? null;
  const { brutas: guardadas, ...propria } = captura;
  const rastro = { formula: VERSAO_DA_FORMULA, brutas: { ...(guardadas ?? propria), ...(contexto ? { contextoDados: contexto } : {}) } };
  if (!paginas.length) return {
    ...rastro, declaradoSemUso: [], url: captura.url, data: captura.data, paginas: [], stack: [], perfil: 'desconhecido', sinais: {}, pontuacao: null, confianca: 0,
    areas: Object.fromEntries(Object.entries(AREAS).map(([k, a]) => [k, { titulo: a.titulo, wave: a.wave, nota: null, estado: 'nao-medido', confianca: 0, nivelConfianca: 'baixa', semMedida: ['nenhuma tela válida'] }])),
    telas: [], assinatura: { pagina: paginaEntrada, larguras: [], presentes: [], medido: false }, achados: [], lacunas: [], navegacao: null, sintese: synthesizeFindings([]), proximosPassos: [], cobertura, investigacoes, refinamento, clareza, pedido, dadosDecisao, analiseContextual,
  };
  const respostas = [];
  const telas = paginas.flatMap((p) => p.telas.map((t) => {
    const vista = comEstadosDaTela(p, t);
    respostas.push(...vista.respostas);
    return { url: p.url, ...auditRenderedExuberance(vista.metricas, { ignorar }), largura: t.largura, metricas: vista.metricas };
  }));
  const desktop = telas.filter((t) => t.largura >= 1000);
  const celular = telas.filter((t) => t.largura < 600);
  const ins = paginas.map((p) => p.inspecao);
  const eixo = (k, lista = telas) => media(lista.map((t) => t.eixos?.[k] ?? 0));
  const qualquer = (f) => ins.some(f);
  const uso = aplicacao(paginas);
  const total = (f) => ins.reduce((s, i) => s + (f(i) || 0), 0);
  // What each composition problem takes off the composition axis, averaged over the screens.
  const penas = telas.map((t) => scoreComposition(t.metricas, { perfil: t.perfil }).penalidades ?? {});
  const pen = (...chaves) => media(penas.map((p) => chaves.reduce((s, k) => s + (p[k] ?? 0), 0)));
  const temMetrica = (k) => telas.every((t) => t.metricas[k] !== undefined && t.metricas[k] !== null);
  const cssLido = !cobertura.cssParcial;
  const comEstados = cobertura.amostras.some((a) => a.valida && a.estados.length);
  const achados = [];
  const notas = {};
  // Unclamped score of each area: a finding under a floor of zero gives back less than its raw term.
  const brutas = {};
  const registrar = (k, bruto) => { brutas[k] = bruto; return limitar(bruto); };

  // 1. Identity and color. On a reading page the accents alone (titles, chips, borders over a continuous
  // white page) leave the axis at 0.25 to 0.30, so the color has to come from the section surfaces.
  const cor = eixo('cor');
  const leitura = telas.some((t) => t.perfil === 'leitura');
  const temOklch = uso.peso('oklch') > 0;
  notas.identidade = registrar('identidade', cor * 80 + uso.peso('oklch') * 10 + uso.peso('colorMix') * 10);
  const ganhoCor = { identidade: Math.max(0, 0.8 - cor) * 80 };
  if (cor < 0.5) achados.push(comGanho(leitura
    ? achado('identidade', 3, `pouca cor viva na tela (eixo ${cor.toFixed(2)} de 1)`, 'superfícies alternadas por seção com sectionSurfaces (base, tingida pela marca em 8 a 24%, invertida a cada 3 ou 4 seções e uma malha no herói), sobre a paleta no limite do gamut em oklch; acento só em título e chip não sai de 0,30', ['sectionSurfaces', 'vividPalette', 'designTokensToTheme'])
    : achado('identidade', 3, `pouca cor viva na tela (eixo ${cor.toFixed(2)} de 1)`, 'paleta no limite do gamut em oklch, acentos em 25% da área visível, gradiente em malha no herói', ['vividPalette', 'designTokensToTheme']), ganhoCor));
  const partilhas = telas.map((t) => t.metricas.compartilhamento).filter(Boolean);
  if (partilhas.length) {
    const r = scoreSharePreview(partilhas[0]);
    notas.identidade = registrar('identidade', brutas.identidade - Math.round((1 - r.pontos) * 20));
    if (r.problemas.length) achados.push(comGanho(achado('identidade', r.pontos < 0.7 ? 3 : 2, `thumb e favicon: ${r.problemas.slice(0, 3).join('; ')}`, 'thumb próprio da página em 1200 x 630 renderizado em 2x (2400 x 1260, JPEG 88, até 600 KB) com título, número e marca, e favicon completo em vetor: SVG com variante escura, PNG de 32, apple-touch-icon de 180, manifesto com 192, 512 e maskable (regra do dono)', ['thumbSvg', 'thumbTags', 'faviconPlan'], 2), { identidade: (1 - r.pontos) * 20 }));
  }
  if (cssLido && !temOklch) achados.push(comGanho(achado('identidade', 2, 'cores fora de oklch', 'tokens de cor em oklch com display-p3 e color-mix para variações', ['vividPalette', 'designTokensToTheme']), { identidade: 10 + (1 - uso.peso('colorMix')) * 10 }));
  // The AI look on the rendered page (19/11/2026): up to 12 points off identity, 3 per signal, and one
  // finding with the replacements. Older captures without the signals stay unmeasured.
  const caraDeIa = aiLookFromRender(paginas.map((p) => ({ ...p.inspecao, url: p.url })));
  if (caraDeIa.medido && caraDeIa.sinais.length) {
    notas.identidade = registrar('identidade', brutas.identidade - Math.min(12, caraDeIa.contagem * 3));
    achados.push(comGanho(achado('identidade', caraDeIa.faixa === 'alta' ? 3 : 2, `cara de IA na tela (${caraDeIa.contagem} sinal(is), faixa ${caraDeIa.faixa}): ${caraDeIa.sinais.slice(0, 4).map((x) => x.nome).join(', ')}`, caraDeIa.sinais.slice(0, 3).map((x) => x.troca).join('; '), ['aiLookFromRender', 'trendRadar', 'fontPairing'], 2), { identidade: Math.min(12, caraDeIa.contagem * 3) }));
  }

  // 2. Typography. A reading page (long text, many sections) is judged by the references' range
  // (34 to 64 px for the title); a hero piece keeps the exuberant range (120 to 168 px).
  const h1 = media(ins.map((i) => i.tipografia.h1Px ?? 0));
  const familias = [...new Set(ins.flatMap((i) => i.tipografia.familias))];
  const comps = telas.map((t) => t.metricas.composicao).filter(Boolean);
  const soSistema = comps.length ? comps.every((c) => c.fonteDeSistema) : familias.length > 0 && familias.every((f) => FONTES_DE_SISTEMA.test(f) || /mono/i.test(f));
  const titulosLongos = comps.length ? media(comps.map((c) => (c.titulos ? c.titulosLongos / c.titulos : 0))) : 0;
  const justificados = comps.length ? media(comps.map((c) => (c.paragrafos ? c.justificados / c.paragrafos : 0))) : 0;
  const h1Ok = leitura ? h1 >= 34 && h1 <= 96 : h1 >= 96;
  notas.tipografia = registrar('tipografia', (leitura ? (h1Ok ? 1 : 0.4) : Math.min(1, h1 / 120)) * 50 + eixo('escala') * 20 + (soSistema ? 0 : 15) + (1 - titulosLongos) * 10 + justificados * 5);
  if (!leitura && h1 < 96) achados.push(comGanho(achado('tipografia', h1 < 60 ? 3 : 2, `título principal de ${Math.round(h1)} px`, 'escala display com herói de 120 a 168 px no desktop e tracking negativo', ['displayScale', 'textFitHero']), { tipografia: (1 - Math.min(1, h1 / 120)) * 50 }));
  if (leitura && !h1Ok) achados.push(comGanho(achado('tipografia', 3, `título principal de ${Math.round(h1)} px numa página de leitura`, 'escala display de tipo leitura: título entre 48 e 96 px, demais passos até 48 px (faixa das referências: 34 a 64 px)', ['displayScale']), { tipografia: 30 }));
  if (titulosLongos > 0.25) achados.push(comGanho(achado('tipografia', 3, `${Math.round(titulosLongos * 100)}% dos títulos passam de 2 linhas`, 'título dimensionado pela coluna (displayScale com coluna e tipo leitura) e frases de até 8 palavras', ['displayScale', 'headlineVariants']), { tipografia: titulosLongos * 10, layout: pen('titulosLongos') * 26 }));
  // Owner's rule (12/11/2026): improved pages justify every paragraph for a regular reading rhythm.
  if (comps.some((c) => (c.paragrafos ?? 0) >= 3) && justificados < 0.7) achados.push(comGanho(achado('tipografia', 2, `${Math.round((1 - justificados) * 100)}% dos parágrafos sem justificar`, 'parágrafos com text-align: justify, hyphens: auto e lang no html, medida de 60 a 75 caracteres: leitura regular (regra do dono)', ['displayScale'], 1), { tipografia: (1 - justificados) * 5, layout: pen('justificados') * 26 }));
  if (soSistema) achados.push(comGanho(achado('tipografia', 3, `só fontes de sistema (${(comps[0]?.familiaTitulo ?? familias[0] ?? 'sistema')})`, 'fonte de marca para títulos e texto, variável, carregada do projeto (fontPairing)', ['fontPairing', 'displayScale']), { tipografia: 15, layout: pen('fonteDeSistema') * 26 }));
  if (cssLido && !uso.peso('textWrap')) achados.push(achado('tipografia', 1, 'títulos sem text-wrap balance', 'text-wrap: balance nos títulos e pretty nos parágrafos', ['progressiveCss'], 1));

  // 3. Consistency across pages
  const variacaoH1 = desvio(ins.map((i) => i.tipografia.h1Px ?? 0));
  const variacaoNota = desvio(desktop.map((t) => t.pontuacao));
  notas.consistencia = paginas.length < 2 ? null : registrar('consistencia', 100 - variacaoH1 * 2 - variacaoNota * 2 - Math.max(0, familias.length - 4) * 8);
  if (paginas.length > 1 && (variacaoH1 > 12 || variacaoNota > 15)) achados.push(comGanho(achado('consistencia', 2, `páginas com escalas e potência diferentes (desvio de ${Math.round(variacaoH1)} px no título e ${Math.round(variacaoNota)} pontos na tela)`, 'um só sistema de tokens e uma direção de arte em três decisões aplicada a todas as páginas', ['DECISOES_DIRECAO', 'designTokensToTheme']), { consistencia: variacaoH1 * 2 + variacaoNota * 2 }));

  // 4. Layout, including what the composition block of the capture saw: overlapping siblings,
  // clipped text, page length per section and media on screen.
  const overflow = celular.filter((t) => t.metricas.overflowHorizontal).length;
  const gradeModerna = RECURSOS_DE_GRADE.reduce((s, k) => s + uso.peso(k), 0);
  const sobrepostos = Math.max(0, ...comps.map((c) => c.sobrepostos ?? 0));
  const cortados = Math.max(0, ...comps.map((c) => c.textoCortado ?? 0));
  // Height judged on the desktop capture when there is one: a 390 px column is taller by nature.
  const alturaMax = Math.max(0, ...(desktop.length ? desktop : telas).map((t) => t.metricas.alturaPagina ?? 0));
  const secoesMax = Math.max(0, ...comps.map((c) => c.secoes ?? 0));
  const muro = alturaMax > 21000 || secoesMax > 20;
  const semMidia = comps.length > 0 && comps.every((c) => (c.midiaVisivel ?? 0) < 1 && (c.palavras ?? 0) > 600);
  const composicao = eixo('composicao');
  notas.layout = registrar('layout', 40 + gradeModerna * 8 + eixo('profundidade') * 10 + composicao * 26 - overflow * 15 - (sobrepostos ? 15 : 0) - (muro ? 10 : 0));
  if (sobrepostos) achados.push(comGanho(achado('layout', 3, `${sobrepostos} par(es) de elementos sobrepostos`, 'grade quebrada: marcação pelo contrato do CSS gerado (bentoHtml com data-id) e captura lida antes de publicar', ['bentoHtml', 'bentoLayout'], 2), { layout: 15 + pen('sobrepostos') * 26 }));
  if (muro) achados.push(comGanho(achado('layout', 2, `página-muro: ${Math.round(alturaMax / 1000)} mil px e ${secoesMax} seções`, 'cortar para 5 a 15 seções e 3 a 14 mil px como as referências: uma ideia por tela, tabelas viram cartões ou links', ['landingAnatomy', 'bentoLayout'], 4), { layout: 10 + pen('altura', 'secoes') * 26 }));
  if (cortados) achados.push(comGanho(achado('layout', 2, `${cortados} bloco(s) de texto cortados por overflow`, 'quebra de linha em código e rótulos, largura mínima das tabelas pela coluna', [], 1), { layout: pen('textoCortado', 'blocosRolando') * 26 }));
  if (semMidia) achados.push(comGanho(achado('layout', 2, 'nenhuma imagem, vídeo, canvas ou SVG grande na tela', 'uma peça visual na primeira tela (captura, diagrama, cena ou produto) e uma por grupo de seções', ['chooseVisualFormat', 'canvasTier'], 4), { layout: pen('semMidia') * 26 }));
  if (overflow) achados.push(comGanho(achado('layout', 3, `rolagem horizontal em ${overflow} página(s) no celular`, 'grade pelo contêiner e mídia com max-inline-size: 100%', ['bentoLayout'], 2), { layout: overflow * 15 }));
  if (gradeModerna < 2) achados.push(comGanho(achado('layout', 2, 'grade sem container queries ou subgrid', 'bento de 12 colunas no painel e cartões que se adaptam ao contêiner', ['bentoLayout']), { layout: ['container', 'subgrid'].reduce((s, k) => s + (1 - uso.peso(k)) * 8, 0) }));

  // 5. Navigation and flows
  const navLinks = Math.max(0, ...ins.map((i) => i.navLinks?.length ?? 0));
  const viewTransition = uso.peso('viewTransition');
  // Interactive states: up to 10 points by the share of menu, dialog, hover and focus that answer.
  const respondem = respostas.length ? respostas.filter(Boolean).length / respostas.length : 0;
  notas.fluxos = registrar('fluxos', 60 + viewTransition * 15 + respondem * 10 + (qualquer((i) => i.estrutura.headerFixo) ? 10 : 0) - (navLinks > 12 ? 15 : 0) + Math.min(15, total((i) => i.estrutura.botoes) / 10));
  // Measured navigation (layout/navegabilidade.mjs): the desktop capture decides what exists; missing
  // items and problems become findings of wave 2, and the plan keeps what works.
  const navMedida = [...desktop, ...telas].map((t) => t.navegacao).find((n) => n?.medido) ?? null;
  const fatorNav = navMedida ? 0.5 : 1;
  if (navMedida) {
    notas.fluxos = registrar('fluxos', notas.fluxos * 0.5 + navMedida.pontos * 50);
    const problemasNav = navMedida.problemas.slice(0, 3);
    // The measured half of the score is shared by the navigation findings that pull it down.
    const cotaNav = (Math.max(0, 0.8 - navMedida.pontos) * 50) / Math.max(1, problemasNav.length + (navMedida.faltam.length ? 1 : 0));
    for (const pr of problemasNav) achados.push(comGanho(achado('fluxos', 2, pr.split(':')[0], pr.includes(':') ? pr.slice(pr.indexOf(':') + 1).trim() : 'navigationPlan', ['navigationPlan', 'buttonStateTokens'], 1), { fluxos: cotaNav }));
    if (navMedida.faltam.length) achados.push(comGanho(achado('fluxos', navMedida.pontos < 0.6 ? 3 : 2, `navegação sem ${navMedida.faltam.slice(0, 4).map((f) => f.nome.toLowerCase()).join(', ')}`, 'plano incremental: mantém o que funciona e acrescenta os próximos itens por peso a cada rodada (regra do dono)', ['navigationPlan', 'scrollSpyPick', 'ctaPlan'], 2), { fluxos: cotaNav }));
  }
  if (navLinks > 12) achados.push(comGanho(achado('fluxos', 2, `${navLinks} destinos na navegação`, 'navegação por forma certa para o volume (mega menu ou paleta de comandos com estado na URL)', ['navForm', 'commandSearch']), { fluxos: 15 * fatorNav }));
  if (!viewTransition) achados.push(comGanho(achado('fluxos', 2, 'troca de página sem transição', 'View Transitions entre páginas e entre estados do mesmo fluxo', ['progressiveCss'], 2), { fluxos: 15 * fatorNav }));
  if (respostas.length && respondem < 1) achados.push(comGanho(achado('fluxos', 1, `${respostas.filter((r) => !r).length} de ${respostas.length} estados interativos não respondem`, 'hover, foco, menu e modal com resposta visível na mesma rota e largura', ['buttonStateTokens'], 1), { fluxos: (1 - respondem) * 10 * fatorNav }));
  if (total((i) => i.estrutura.botoes) > 0) achados.push(achado('fluxos', 1, 'botões e chamadas sem hierarquia medida', 'oito níveis de hierarquia, dez estados e rótulo com verbo e objeto', ['buttonElement'], 2));

  // 5b. Conversion and communication (landing anatomy, CTAs, proof, speed as the audit sees it). Axes
  // without data score 50 by design: they lower the confidence of the area, not its score.
  const conv = ins.map((i) => conversionAudit(i));
  notas.conversao = registrar('conversao', media(conv.map((c) => c.pontuacao)));
  const sugConv = [...new Set(conv.flatMap((c) => c.sugestoes.map((x) => (typeof x === 'string' ? x : x.sugestao ?? x.mensagem ?? JSON.stringify(x)))))];
  const eixosFracos = [...new Set(conv.flatMap((c) => Object.entries(c.eixos).filter(([, e]) => !e.semDados && e.pontos < 60).map(([k]) => k)))];
  const ganhoConv = media(conv.map((c) => Object.entries(c.eixos).filter(([, e]) => !e.semDados && e.pontos < 60).reduce((s, [k, e]) => s + ((80 - e.pontos) * (c.pesos?.[k] ?? 0)) / 100, 0)));
  if (eixosFracos.length) achados.push(comGanho(achado('conversao', 2, `conversão fraca em ${eixosFracos.join(', ')}`, sugConv.slice(0, 3).join('; ') || 'anatomia da landing, CTAs posicionados e prova social', ['landingAnatomy', 'ctaPlan', 'socialProofPlan']), { conversao: ganhoConv }));
  achados.push(achado('conversao', 1, 'texto da tela sem auditoria de escrita', 'título com a promessa, botão com verbo e objeto, número amarrado; passar por auditCopy e headlineVariants', ['writingBrief', 'headlineVariants', 'ctaLabel'], 1));
  if (!qualquer((i) => i.estrutura.formularios > 0 || i.estrutura.botoes > 3)) achados.push(achado('conversao', 2, 'nenhum caminho claro de conversão', 'CTA primário repetido, formulário curto ou WhatsApp e página de agradecimento', ['ctaPlan', 'formPlan', 'postConversion']));

  // 6. Data, charts and dashboards. Visual coverage per section and icons score in the composition axis
  // (layout), not in this area: their gain is booked where the formula counts it.
  const numeros = media(telas.map((t) => t.metricas.numerosVisiveis ?? 0));
  const graficos = uso.graficos;
  const linhas = Math.max(0, ...ins.map((i) => i.estrutura.linhasDeTabela));
  const bibliotecaGrafico = Math.max(uso.lib('echarts'), uso.lib('d3'));
  notas.dados = registrar('dados', 40 + Math.min(30, graficos * 6) + eixo('densidade') * 20 + bibliotecaGrafico * 10);
  const poucosGraficos = numeros > 15 && graficos < 2;
  if (poucosGraficos) achados.push(comGanho(achado('dados', 3, `${Math.round(numeros)} números por tela e ${graficos} gráfico(s)`, 'gráfico pela pergunta de quem lê, KPI com denominador e sparkline, tema ECharts da paleta', ['chartForQuestion', 'echartsTheme']), { dados: 12 - Math.min(30, graficos * 6) + (1 - bibliotecaGrafico) * 10, layout: pen('visualGraficos') * 26 }));
  if (linhas > 50) achados.push(achado('dados', 2, `tabela com até ${linhas} linhas`, 'estratégia pela quantidade de linhas (virtualização, filtro e coluna fixa)', ['tableStrategy']));
  const coberturas = comps.filter((c) => c.secoes && c.secoesComVisual != null).map((c) => c.secoesComVisual / c.secoes);
  const coberturaVisual = coberturas.length ? Math.min(...coberturas) : null;
  if (coberturaVisual !== null && coberturaVisual < 0.8) achados.push(comGanho(achado('dados', 3, `${Math.round((1 - coberturaVisual) * 100)}% das seções sem elemento visual`, 'um elemento visual em cada seção pelo conteúdo dela: fluxo, gráfico, grade de ícones, painel denso, diagrama, linha do tempo ou comparação (regra do dono)', ['visualPlan', 'chartForQuestion', 'chooseVisualFormat', 'iconDelivery'], 4), { layout: pen('visualSecoes') * 26 }));
  const iconesMin = comps.some((c) => c.icones != null) ? Math.min(...comps.filter((c) => c.icones != null).map((c) => c.icones)) : null;
  if (iconesMin !== null && iconesMin < 12) achados.push(comGanho(achado('dados', 2, `${iconesMin} ícones na página`, 'ícone em títulos de seção, cartões e listas, num sprite único (iconDelivery, strokeForSize)', ['iconDelivery', 'visualPlan'], 2), { layout: pen('visualIcones') * 26 }));
  if (graficos === 0) achados.push(comGanho(achado('dados', 1, 'nenhum gráfico no site', 'ao menos um painel denso com small multiples ou um número-herói animado', ['chartForQuestion', 'bentoLayout'], 4), poucosGraficos ? {} : { dados: 6 }));

  // 7. Motion
  const mov = eixo('movimento');
  const scroll = uso.peso('scrollTimeline');
  const comAssinatura = telas.filter((t) => t.assinatura?.medido);
  const assinaturasDaEntrada = comAssinatura.filter((t) => t.url === paginaEntrada);
  const assinatura = {
    pagina: paginaEntrada,
    larguras: [...new Set(assinaturasDaEntrada.map((t) => t.largura))].sort((a, b) => a - b),
    presentes: [...new Set(assinaturasDaEntrada.flatMap((t) => t.assinatura.presentes))].sort(),
    medido: assinaturasDaEntrada.length > 0,
  };
  const temAssinatura = comAssinatura.some((t) => t.assinatura.assinaturas.length > 0);
  const apoios = Math.max(0, ...comAssinatura.map((t) => t.assinatura.apoios.length));
  const faltamAssinatura = [...new Set(comAssinatura.flatMap((t) => t.assinatura.faltam.map((f) => f.nome)))].slice(0, 3);
  notas.movimento = registrar('movimento', mov * 55 + scroll * 20 + uso.lib('gsap') * 10 + Math.min(15, uso.keyframes) + (temAssinatura ? 10 : 0));
  if (comAssinatura.length && !temAssinatura) achados.push(comGanho(achado('movimento', 2, `nenhuma assinatura de movimento na tela (as referências de vanguarda usam ${faltamAssinatura.join(', ') || 'cena fixa, Rive, vídeo e narrativa fixa'})`, 'uma assinatura no herói escolhida por signaturePlan pelo perfil e pela ousadia, com reserva escrita (guia 44)', ['signaturePlan'], 4), { movimento: 10 }));
  if (comAssinatura.length && temAssinatura && apoios < 2) achados.push(achado('movimento', 1, 'assinatura de movimento sem técnicas de apoio', 'duas a quatro técnicas das referências: fonte variável em movimento, transição de página, letreiro, máscaras (signaturePlan)', ['signaturePlan'], 2));
  if (mov < 0.5) achados.push(comGanho(achado('movimento', 2, `pouco movimento em curso (eixo ${mov.toFixed(2)})`, 'assinatura com mola via linear(), entrada escalonada e número que conta', ['springEasing', 'staggerCss']), { movimento: Math.max(0, 0.8 - mov) * 55 }));
  if (cssLido && !scroll) achados.push(comGanho(achado('movimento', 2, 'nenhuma animação guiada pela rolagem', 'revelação e parallax com animation-timeline: view()', ['scrollRevealCss']), { movimento: 20 }));

  // 8. Depth and immersion
  const prof = eixo('profundidade');
  const rico = eixo('render-rico');
  notas.profundidade = registrar('profundidade', prof * 50 + rico * 40 + uso.lib('three') * 10);
  if (prof < 0.5) achados.push(comGanho(achado('profundidade', 2, 'tela chapada', 'sombra colorida, vidro com backdrop-filter e camadas com perspectiva', ['vividPalette'], 2), { profundidade: Math.max(0, 0.8 - prof) * 50, layout: Math.max(0, 0.8 - prof) * 10 }));
  if (rico < 0.5) achados.push(comGanho(achado('profundidade', 1, 'sem canvas nem WebGL', 'uma cena leve no herói com tier e orçamento de quadro, carregada sob demanda', ['canvasTier', 'chooseRenderBackend']), { profundidade: Math.max(0, 0.8 - rico) * 40 }));

  // 9. Modern CSS and platform
  const recursos = ins[0] ? Object.keys(ins[0].cssModerno) : [];
  const usados = recursos.filter((k) => uso.peso(k) > 0);
  notas.cssModerno = cobertura.cssParcial ? null : registrar('cssModerno', (recursos.reduce((s, k) => s + uso.peso(k), 0) / Math.max(1, recursos.length)) * 100);
  const faltam = recursos.filter((k) => !usados.includes(k));
  if (cssLido && faltam.length) achados.push({ ...comGanho(achado('cssModerno', faltam.length > 6 ? 2 : 1, `recursos de CSS não detectados: ${faltam.join(', ')}`, 'selecionar pelo problema da tela, versão e selo Baseline; testar o valor exato com @supports e reserva', ['platformAdoption', 'progressiveCss', 'baselinePolicy']), { cssModerno: META - (notas.cssModerno ?? META) }), tipo: 'oportunidade' });
  // Platform of 19/11/2026: features of the catalog still absent, ranked by profile, and renamed syntax.
  const comPlataforma = ins.filter((i) => i.plataforma);
  const plataforma = comPlataforma.length ? platformOpportunities(comPlataforma.map((i) => i.plataforma), { perfil: profileSite(paginas).perfil }) : null;
  if (plataforma?.oportunidades.length) achados.push({ ...achado('cssModerno', 1, `recursos de plataforma de 2026 fora da página: ${plataforma.oportunidades.map((o) => o.nome).join(', ')}`, `adotar na ordem do perfil ${plataforma.perfil}, reserva antes do @supports, um destaque por seção${plataforma.cssParcial ? '; CSS parcial, confirmar no código antes' : ''}`, ['platformOpportunities', 'progressiveCss']), tipo: 'oportunidade' });
  for (const r of plataforma?.renomeados ?? []) achados.push({ ...achado('cssModerno', 2, `sintaxe antiga no CSS servido (${r.id})`, r.troca, ['platformOpportunities'], 1), tipo: 'observacao', confianca: 'observada', fontePesquisa: r.fonte });
  // Site for AI agents (19/11/2026): robots.txt, Markdown, structured data, named actions and WebMCP.
  const comAgentes = ins.filter((i) => i.agentes);
  const agentes = comAgentes.length || captura.agentesSite ? agentReadiness(comAgentes.map((i) => i.agentes), captura.agentesSite ?? {}) : null;
  if (agentes) {
    const bloqueio = agentes.oportunidades.find((o) => o.eixo === 'descoberta' && o.gravidade === 3);
    if (bloqueio) achados.push({ ...achado('cssModerno', 3, 'robots.txt bloqueia os robôs de busca das IAs', bloqueio.texto, ['agentReadiness'], 1), tipo: 'observacao', confianca: 'observada', fontePesquisa: 'A06' });
    const resto = agentes.oportunidades.filter((o) => o !== bloqueio).slice(0, 3);
    if (resto.length) achados.push({ ...achado('cssModerno', 1, `site para agentes ${agentes.pontos == null ? 'sem leitura completa' : `em ${Math.round(agentes.pontos * 100)} de 100`}`, resto.map((o) => o.texto).join('; '), ['agentReadiness', 'agentSurfacePlan'], 2), tipo: 'oportunidade' });
  }

  // 10. Perceived speed
  const desempenhos = paginas.flatMap((p) => p.telas.some((t) => t.inspecao) ? p.telas.map((t) => t.inspecao?.desempenho).filter(Boolean) : [p.inspecao.desempenho]).filter(Boolean);
  const lcp = Math.max(0, ...desempenhos.map((i) => i.lcpMs).filter(Number.isFinite));
  const cls = Math.max(0, ...desempenhos.map((i) => i.cls).filter(Number.isFinite));
  const js = Math.max(0, ...desempenhos.map((i) => i.bytesJs).filter(Number.isFinite));
  const imgs = total((i) => i.estrutura.imagens);
  const formatosConhecidos = ins.every((i) => Number.isFinite(i.estrutura.imagensFormatoConhecido)) ? total((i) => i.estrutura.imagensFormatoConhecido) : imgs;
  const modernas = formatosConhecidos ? total((i) => i.estrutura.imagensModernas) / formatosConhecidos : 1;
  const fps = media(telas.map((t) => t.metricas.fps).filter(Boolean));
  notas.desempenho = registrar('desempenho', 100 - (lcp > 2500 ? Math.min(30, (lcp - 2500) / 100) : 0) - (cls > 0.1 ? 20 : 0) - (js > 400000 ? 15 : 0) - (modernas < 0.6 ? 15 : 0) - (fps && fps < 50 ? 15 : 0));
  if (lcp > 2500) achados.push(comGanho(achado('desempenho', 2, `maior conteúdo aparece em ${Math.round(lcp)} ms`, 'herói com imagem prioritária em AVIF e o pesado carregado sob demanda', []), { desempenho: Math.min(30, (lcp - 2500) / 100) }));
  if (js > 400000) achados.push(comGanho(achado('desempenho', 2, `${Math.round(js / 1024)} KB de JavaScript`, 'dividir por rota e carregar biblioteca pesada (3D, gráfico) só onde aparece', ['leakAudit']), { desempenho: 15 }));
  if (modernas < 0.6) achados.push(comGanho(achado('desempenho', 1, `${Math.round(modernas * 100)}% das imagens de formato identificável em WebP, AVIF ou JPEG XL`, 'comparar qualidade e bytes por imagem; entregar no tamanho exibido e manter formato alternativo', [], 2), { desempenho: 15 }));
  if (cls > 0.1) achados.push(comGanho(achado('desempenho', 2, `deslocamento de layout de ${cls}`, 'reservar espaço de mídia e fontes com size-adjust', [], 2), { desempenho: 20 }));
  if (!desempenhos.some((i) => Number.isFinite(i.lcpMs) || Number.isFinite(i.cls))) notas.desempenho = null;
  achados.push(...diagnosticFindings(captura));

  // Confidence of each area score: the share of the formula's inputs the capture really measured. A
  // baseline (navigation without the measured menu), a placeholder of 50 (conversion axes without data)
  // or a default of zero (metric missing) counts as not measured.
  const pesosConv = conv[0]?.pesos ?? {};
  const eixoComDado = (k) => conv.some((c) => c.eixos[k] && !c.eixos[k].semDados);
  const bytesParciais = desempenhos.some((d) => d.recursosSemTamanho > 0);
  // Each list names the terms of that area's formula, weighted as the formula weighs them.
  const sinais = {
    identidade: [['cores computadas na tela', 80, telas.some((t) => (t.metricas.cores ?? []).length > 0)], ['CSS legível (oklch e color-mix)', 20, cssLido], ['thumb e favicon', 20, partilhas.length > 0], ['sinais de cara de IA', 12, Boolean(caraDeIa.medido)]],
    tipografia: [['tamanho do título principal', 50, ins.every((i) => Number.isFinite(i.tipografia?.h1Px))], ['escala de fontes na tela', 20, temMetrica('fontesPx')], ['composição (títulos, parágrafos, fonte)', 30, comps.length > 0]],
    consistencia: [['segunda página', 60, paginas.length >= 2], ['terceira página ou mais', 40, paginas.length >= 3]],
    layout: [['composição da tela', 36, comps.length > 0], ['captura no celular', 15, celular.length > 0], ['CSS legível (container, subgrid, :has)', 24, cssLido], ['sombras e camadas', 10, temMetrica('sombras')]],
    fluxos: [['navegação medida na tela', 50, Boolean(navMedida)], ['estados interativos (menu, modal, hover, foco)', 10, respostas.length > 0], ['CSS legível (View Transitions)', 15, cssLido], ['cabeçalho, botões e destinos contados', 25, true]],
    conversao: Object.entries(pesosConv).map(([k, w]) => [ROTULOS_CONVERSAO[k] ?? k, w, eixoComDado(k)]),
    dados: [['gráficos, canvas e SVG visíveis', 30, ins.every((i) => i.dados)], ['números visíveis', 20, temMetrica('numerosVisiveis')], ['biblioteca de gráfico desenhando', 10, uso.medido]],
    movimento: [['animações em curso', 55, temMetrica('animacoes')], ['CSS legível (scroll-timeline e keyframes)', 35, cssLido], ['biblioteca de movimento desenhando', 10, uso.medido], ['assinatura de movimento', 10, comAssinatura.length > 0], ['estados interativos', 10, comEstados]],
    profundidade: [['sombras, vidro e 3D', 50, temMetrica('sombras')], ['canvas e WebGL', 40, temMetrica('canvas')], ['biblioteca 3D desenhando', 10, uso.medido]],
    cssModerno: [['CSS legível', 80, cssLido], ['aplicação em elemento visível', 20, uso.medido]],
    desempenho: [['LCP', 30, desempenhos.some((d) => Number.isFinite(d.lcpMs))], ['CLS', 20, desempenhos.some((d) => Number.isFinite(d.cls))], ['bytes de JavaScript completos', 15, desempenhos.some((d) => Number.isFinite(d.bytesJs)) && !bytesParciais], ['formato das imagens', 15, imgs === 0 || formatosConhecidos > 0], ['quadros por segundo', 15, fps > 0]],
  };
  const confiancas = areaConfidence(sinais, { fatorCobertura: (cobertura.telasSolicitadas ? cobertura.telasMedidas / cobertura.telasSolicitadas : 0) * (uso.medido ? 1 : 0.8) });

  const PESOS = PESOS_DAS_AREAS;
  const medidos = Object.entries(PESOS).filter(([k]) => Number.isFinite(notas[k]));
  const pontuacao = limitar(medidos.reduce((s, [k, w]) => s + notas[k] * w, 0) / medidos.reduce((s, [, w]) => s + w, 0));
  // Overall confidence: weighted by the area weights over all eleven areas, so an unmeasured area counts as zero.
  const confianca = Number((medidos.reduce((s, [k, w]) => s + confiancas[k].confianca * w, 0) / Object.values(PESOS).reduce((s, w) => s + w, 0)).toFixed(2));
  // In a subtraction request, preference for more effects must not become a repair demand.
  const relevantes = achados.filter((a) => a.tipo === 'observacao' || (refinamento !== 'limpeza' && !(dadosDecisao && a.area === 'dados') && !(analiseContextual && ['conversao', 'movimento', 'profundidade'].includes(a.area))));
  const ordenados = [...relevantes, ...clareza.achados]
    .map((a) => ({ tipo: 'heuristica', confianca: 'inferida', ganho: {}, ...a }))
    .map((a) => ({ ...a, ganhoGeral: overallGain(a.ganho, { notas, pesos: PESOS, brutas }) }))
    .sort((a, b) => b.severidade - a.severidade || b.ganhoGeral - a.ganhoGeral);
  const sintese = synthesizeFindings(ordenados);
  return {
    ...rastro,
    naoMedidas: [...new Set(telas.flatMap((t) => t.naoMedidas))],
    declaradoSemUso: uso.semUso,
    url: captura.url,
    data: captura.data,
    cobertura,
    investigacoes,
    refinamento,
    clareza,
    pedido,
    dadosDecisao,
    analiseContextual,
    paginas: paginas.map((p) => p.url),
    stack: [...new Set(ins.flatMap((i) => i.stack))],
    ...profileSite(paginas),
    perfisPorPagina: paginas.map((p) => ({ pagina: p.url, ...profileSite([p]) })),
    plataforma,
    agentes,
    caraDeIa,
    pontuacao,
    confianca,
    areas: Object.fromEntries(Object.keys(AREAS).map((k) => [k, {
      titulo: AREAS[k].titulo, nota: notas[k], bruta: notas[k] === null || brutas[k] == null ? null : Number(brutas[k].toFixed(1)), wave: AREAS[k].wave, estado: notas[k] === null ? 'nao-medido' : 'heuristica',
      confianca: notas[k] === null ? 0 : confiancas[k].confianca, nivelConfianca: notas[k] === null ? 'baixa' : confiancas[k].nivel, semMedida: confiancas[k].faltam,
      ...(k === 'cssModerno' ? { significado: 'Adoção do catálogo, não qualidade funcional nem obrigação de adotar todas as APIs.' } : {}),
    }])),
    telas: telas.map((t) => ({ url: t.url, largura: t.largura, pontuacao: t.pontuacao, nivel: t.nivel })),
    assinatura,
    achados: ordenados,
    lacunas: ordenados,
    navegacao: navMedida ? { pontos: navMedida.pontos, presentes: navMedida.presentes, faltam: navMedida.faltam } : null,
    sintese,
    proximosPassos: sintese.proximosPassos,
  };
}

// ---------- synthesis: "junta repetidos, acha causas comuns e ordena por gravidade e esforço" ----------

// Same area and same gap once normalized (numbers become #, accents dropped) count as one finding.
const chaveDoGap = (a) => `${a.area}:${normalizar(a.gap).replace(/\d+([.,]\d+)?/g, '#').trim()}`;
const razao = (a) => a.severidade / Math.max(1, a.esforco ?? 2);
const ordenarAchados = (xs) => [...xs].sort((a, b) => razao(b) - razao(a) || b.severidade - a.severidade);
const WAVE_DA_LACUNA = [
  [/strict|typescript|tsconfig|build|publica|script|package\.json|framework|\.git|sem git|varredura/, 5],
  [/token|oklch|hex|fonte/, 1],
  [/design system|componente|rota/, 2],
  [/stack exuberante|biblioteca/, 4],
];

// A gap of the repository map becomes a finding of area "repositorio", so it sits at the same table.
export function repoGapToFinding(texto) {
  const t = normalizar(texto);
  return {
    area: 'repositorio', dominio: 'codigo', wave: WAVE_DA_LACUNA.find(([re]) => re.test(t))?.[1] ?? 1,
    severidade: /varredura|\.git|sem git/.test(t) ? 1 : 2, gap: texto, recomendacao: null, funcoes: [], esforco: 2, esforcoEstimado: true, fonte: 'repositorio',
  };
}

// Fixed catalog of root causes: each one names the areas and gap words it gathers, the action that
// resolves it and the functions of the library. The first cause that matches wins; "outros" takes the rest.
export const CAUSAS = [
  { id: 'tokens', titulo: 'Sistema de tokens ausente ou solto', acao: 'criar ou estender os tokens em oklch, um só arquivo que todas as páginas leem', funcoes: ['vividPalette', 'designTokensToTheme'], casa: [['identidade', /.*/], ['cssModerno', /color-?mix|oklch|property|layer|scope/], ['consistencia', /.*/], ['repositorio', /token|oklch|hex|tailwind/]] },
  { id: 'tipografia', titulo: 'Escala tipográfica sem herói', acao: 'fonte de marca (fontPairing) e escala display pelo tipo da página: herói de 120 a 168 px numa peça de uma linha, título de 48 a 96 px em página de leitura, nenhum título em mais de duas linhas', funcoes: ['fontPairing', 'displayScale', 'textFitHero'], casa: [['tipografia', /.*/], ['repositorio', /fonte/]] },
  { id: 'movimento', titulo: 'Sem camada de movimento', acao: 'assinatura de movimento com mola, entrada escalonada, rolagem animada e View Transitions', funcoes: ['springEasing', 'scrollRevealCss', 'staggerCss', 'progressiveCss'], casa: [['movimento', /.*/], ['fluxos', /transicao|view transition/], ['cssModerno', /scroll|view-?transition|animation/], ['repositorio', /movimento|gsap|motion/]] },
  { id: 'render', titulo: 'Sem renderização rica', acao: 'camadas com sombra colorida e vidro, e uma cena leve no herói com tier e orçamento de quadro', funcoes: ['canvasTier', 'chooseRenderBackend', 'vividPalette'], casa: [['profundidade', /.*/], ['repositorio', /3d|three|cena/]] },
  { id: 'navegacao', titulo: 'Navegação sem forma pelo volume', acao: 'navegação pela forma certa para o volume, hierarquia de botões e grade pelo contêiner', funcoes: ['navForm', 'commandSearch', 'buttonElement', 'bentoLayout'], casa: [['fluxos', /.*/], ['layout', /.*/], ['repositorio', /rota|design system|componente/]] },
  { id: 'dados', titulo: 'Dados sem estratégia por volume', acao: 'gráfico pela pergunta, tabela pela quantidade de linhas e tema ECharts da paleta', funcoes: ['chartForQuestion', 'tableStrategy', 'echartsTheme'], casa: [['dados', /.*/]] },
  { id: 'carregamento', titulo: 'Carregamento sem orçamento', acao: 'imagem prioritária em AVIF, biblioteca pesada sob demanda e espaço reservado para mídia e fontes', funcoes: ['leakAudit', 'platformAdoption'], casa: [['desempenho', /.*/], ['repositorio', /build|publica/]] },
  { id: 'tipos', titulo: 'Stack sem contrato de tipos', acao: 'tsconfig por cenário com strict ligado', funcoes: ['tsconfigFor'], casa: [['repositorio', /strict|typescript|tsconfig/]] },
  { id: 'conversao', titulo: 'Sem caminho de conversão', acao: 'anatomia da landing, CTAs posicionados, prova social e texto de tela auditado', funcoes: ['landingAnatomy', 'ctaPlan', 'socialProofPlan', 'auditCopy'], casa: [['conversao', /.*/]] },
];
const OUTROS = { id: 'outros', titulo: 'Outros', acao: 'tratar um a um os achados sem causa comum, pela ordem de gravidade', funcoes: [] };

// Pure synthesis of findings (and, when given, the repository map's gaps): repeated findings merge,
// common causes come from CAUSAS, everything is ordered by priority = gravity x occurrences / effort,
// and the recommended next steps come out one per cause. Advice only, never a gate.
export function synthesizeFindings(achados, { lacunasDoMapa = [] } = {}) {
  const mesa = [...achados.map((a) => ({ ...a, fonte: a.fonte ?? 'tela' })), ...lacunasDoMapa.map(repoGapToFinding)];
  // 1. Repeated findings become one, with occurrences and the pages they came from (when known).
  const unicos = new Map();
  let repetidos = 0;
  for (const a of mesa) {
    const k = chaveDoGap(a);
    const paginas = a.paginas ?? (a.pagina ? [a.pagina] : []);
    if (!unicos.has(k)) { unicos.set(k, { ...a, ocorrencias: a.ocorrencias ?? 1, paginas: [...paginas] }); continue; }
    const u = unicos.get(k);
    repetidos++;
    u.ocorrencias += a.ocorrencias ?? 1;
    u.paginas = [...new Set([...u.paginas, ...paginas])];
    u.severidade = Math.max(u.severidade, a.severidade);
    u.funcoes = [...new Set([...u.funcoes, ...(a.funcoes ?? [])])];
    u.evidencias = [...(u.evidencias ?? []), ...(a.evidencias ?? [])];
    // The same signal seen twice is still one fix: keep the larger gain per area, never the sum.
    if (a.ganho) u.ganho = Object.fromEntries([...new Set([...Object.keys(u.ganho ?? {}), ...Object.keys(a.ganho)])].map((k) => [k, Math.max(u.ganho?.[k] ?? 0, a.ganho[k] ?? 0)]));
    u.ganhoGeral = Math.max(u.ganhoGeral ?? 0, a.ganhoGeral ?? 0);
  }
  // 2. Common causes from the fixed catalog; what matches none goes to "outros".
  const especificas = [...new Map([...unicos.values()].filter((a) => a.id && (a.fonte === 'sistema' || a.tipo === 'observacao')).map((a) => [a.id, { id: a.id, titulo: a.gap, acao: a.recomendacao, funcoes: a.funcoes, achadoId: a.id }])).values()];
  const catalogo = [...especificas, ...CAUSAS];
  const grupos = new Map(catalogo.map((c) => [c.id, []]));
  const soltos = [];
  for (const a of unicos.values()) {
    const texto = normalizar(a.gap);
    const causa = catalogo.find((c) => c.achadoId ? c.achadoId === a.id : c.casa.some(([area, re]) => area === a.area && re.test(texto)));
    (causa ? grupos.get(causa.id) : soltos).push(a);
  }
  const montar = (c, lista) => {
    const filhos = ordenarAchados(lista);
    const gravidade = Math.max(...filhos.map((a) => a.severidade));
    const esforco = filhos.reduce((s, a) => s + (a.esforco ?? 2), 0);
    const ocorrencias = filhos.reduce((s, a) => s + a.ocorrencias, 0);
    const dosFilhos = [...new Set(filhos.flatMap((a) => a.funcoes))];
    // Points of the overall score the cause gives back (sum of its findings, each already capped).
    const ganhoGeral = Number(filhos.reduce((s, a) => s + (a.ganhoGeral ?? 0), 0).toFixed(1));
    return {
      id: c.id, titulo: c.titulo, acao: c.acao, achados: filhos, natureza: 'hipotese-de-causa',
      areas: [...new Set(filhos.map((a) => a.area))],
      waves: [...new Set(filhos.map((a) => a.wave))].sort((x, y) => x - y),
      wave: Math.min(...filhos.map((a) => a.wave)),
      gravidade, esforco, esforcoEstimado: true, ocorrencias, ganhoGeral,
      // Ordinal rule: gravity times occurrences plus the overall points the formula gives back, per hour.
      prioridade: Number(((gravidade * ocorrencias + ganhoGeral) / Math.max(1, esforco)).toFixed(2)),
      funcoes: dosFilhos.length ? dosFilhos : c.funcoes,
    };
  };
  // 3. Causes by priority, then gravity; "outros" closes the list.
  const causas = catalogo.filter((c) => grupos.get(c.id).length).map((c) => montar(c, grupos.get(c.id))).sort((a, b) => b.prioridade - a.prioridade || b.gravidade - a.gravidade);
  if (soltos.length) causas.push(montar(OUTROS, soltos));
  const proximosPassos = causas.map((c, i) => ({ ordem: i + 1, causa: c.id, titulo: c.titulo, wave: c.wave, passo: c.acao, funcao: c.funcoes[0] ?? null, lacunas: c.achados.length, ocorrencias: c.ocorrencias, gravidade: c.gravidade, esforco: c.esforco, ganhoGeral: c.ganhoGeral, prioridade: c.prioridade }));
  return { causas, total: unicos.size, repetidosJuntados: repetidos, fontes: { tela: achados.length, repositorio: lacunasDoMapa.length }, proximosPassos };
}
const linhaCausa = (c, nivel = '###') => `${nivel} ${c.titulo} · gravidade ${c.gravidade} · cerca de ${c.esforco} h (estimativa) · ${c.ocorrencias} ocorrência(s)${c.ganhoGeral > 0 ? ` · até +${virgula(c.ganhoGeral)} na nota geral` : ''} · wave${c.waves.length > 1 ? 's' : ''} ${c.waves.join(', ')}`;

export function synthesisToMarkdown(s) {
  return [
    '## Lacunas',
    '',
    'Agrupadas por hipótese de causa comum, da maior prioridade (gravidade vezes ocorrências, mais os pontos que a fórmula devolve à nota geral, dividido pelo esforço estimado) para a menor; confirmar a hipótese no código. Repetidos já juntados. A função que resolve vai entre crases.',
    '',
    ...(s.causas.length ? s.causas.flatMap((c) => [linhaCausa(c), '', ...c.achados.map((a) => linhaAchado(a)), '']) : ['- Nenhuma lacuna.', '']),
    '## Próximos passos recomendados',
    '',
    ...(s.proximosPassos.length ? s.proximosPassos.map(linhaPasso) : ['- Nenhum sinal adicional nesta amostra; conferir cobertura e tarefa antes de encerrar.']),
  ];
}

export function diagnosisToMarkdown(d) {
  const linhas = [
    `# Diagnóstico: ${d.url}`,
    '',
    `Nota geral **${d.pontuacao == null ? 'não medida' : `${d.pontuacao} de 100`}**${d.confianca != null ? ` · confiança da medida ${virgula(d.confianca)}` : ''} · perfil ${d.perfil}${d.perfilAmbiguo ? ` (em dúvida com ${(d.alternativas ?? []).join(', ')})` : ''} · ${d.paginas.length} página(s) · stack ${d.stack.join(', ') || 'não detectada'}`,
    ...(d.declaradoSemUso?.length ? ['', `Declarado sem uso (não pontua): ${d.declaradoSemUso.join('; ')}.`] : []),
    ...(d.dadosDecisao ? ['', decisionDataToMarkdown(d.dadosDecisao)] : []),
    ...(d.clareza ? ['', '## Clareza e visão sistêmica', '', `Modo: ${d.refinamento}. ${d.clareza.criterio}`, `Inventário ${d.clareza.estado}: ${d.clareza.amostras.length} amostra(s), ${d.clareza.achados.length} sinal(is) a confirmar.`, ...d.clareza.pendencias.map((p) => `- ${p}`), ...(d.refinamento === 'limpeza' ? ['- A nota de exuberância abaixo é secundária; o veredito usa clareza e preservação de funções.'] : []), ...d.clareza.achados.flatMap((a) => [`- ${a.gap}`, ...a.evidencias.slice(0, 4).map((e) => `  - ${e.pagina} · ${e.largura} px · ${e.alvo ?? e.regiao ?? 'primeira tela'}`)])] : []),
    ...(d.cobertura ? ['', '## Cobertura e limites', '', `Estado: ${d.cobertura.estado}; ${d.cobertura.telasMedidas}/${d.cobertura.telasSolicitadas} telas medidas.`, ...[...d.cobertura.pendencias, ...d.cobertura.limites].map((p) => `- ${p}`)] : []),
    '',
    '| Área | Nota | Confiança | O que a medida não viu | Wave |',
    '|---|---|---|---|---|',
    ...Object.values(d.areas).map((a) => `| ${a.titulo} | ${a.nota ?? 'não medida'} | ${a.confianca == null ? '-' : `${virgula(a.confianca)} (${confidenceLabel(a.nivelConfianca)})`} | ${a.semMedida?.length ? a.semMedida.slice(0, 3).join('; ') : '-'} | ${a.wave} |`),
    ...(d.caraDeIa?.medido ? ['', '## Cara de IA na tela', '', ...d.caraDeIa.linhas] : []),
    ...(d.agentes ? ['', '## Site para agentes de IA', '', ...d.agentes.linhas] : []),
    ...(d.investigacoes ? ['', '## Investigações por subcategoria', '', ...d.investigacoes.map((p) => `- Wave ${p.wave} · ${p.titulo} (${p.estado}): ${p.prova} Aceite: ${p.criterio} [${p.fonte}]`)] : []),
    '',
    ...synthesisToMarkdown(d.sintese ?? synthesizeFindings(d.achados)),
    '',
    '## Telas',
    '',
    ...d.telas.map((t) => `- ${t.url} em ${t.largura} px: ${t.pontuacao} (${t.nivel})`),
    ...(d.assinatura?.medido ? [linhaAssinaturaMedida(d.assinatura)] : []),
  ];
  return linhas.join('\n') + '\n';
}
