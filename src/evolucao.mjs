// Evolution from a link: diagnoses a page or portal captured in the browser (src/adaptadores/site.mjs),
// scores eleven areas, profiles the site, synthesizes the findings by common cause and builds the fixed
// plan of five sequential, incremental waves for vibecoding (Codex or Claude Code), plus a final round
// that covers the gaps left after review. Pure: no browser, no network, no disk writes ("Conselheiro não
// executa"). Every number here is a target to push the site toward more power, never a gate.
import { auditRenderedExuberance, scoreComposition } from './algoritmos/qualidade/tela.mjs';
import { areaConfidence, overallGain, wavePremises, checkPremises, rankDecisions, RUIDO_DA_NOTA, noiseOf, confidenceLabel } from './algoritmos/qualidade/premissas.mjs';
import { scoreSharePreview } from './algoritmos/fundamentos/compartilhamento.mjs';
import { signaturePlan } from './algoritmos/fundamentos/assinatura.mjs';
import { navigationPlan } from './algoritmos/layout/navegabilidade.mjs';
import { trendRadar } from './algoritmos/direcao/radar.mjs';
import { platformOpportunities } from './algoritmos/fundamentos/plataforma.mjs';
import { agentReadiness, agentSurfacePlan } from './algoritmos/codigo/agentes.mjs';
import { aiLookFromRender } from './algoritmos/qualidade/cara-de-ia.mjs';
import { loadTaxonomy, RAIZ, normalizar } from './taxonomia.mjs';
import { tokensOf } from './waves.mjs';
import { conversionAudit } from './algoritmos/layout/conversao.mjs';
import { diagnosticCoverage, diagnosticProbePlan, diagnosticFindings, compareDiagnosticSamples } from './algoritmos/qualidade/diagnostico.mjs';
import { auditClarity, compareClarity, refinementIntent, clarityWavePlan, CLARITY_GUIDE } from './algoritmos/qualidade/clareza.mjs';
import { planDecisionDashboard } from './algoritmos/dados/diagnostico-decisao.mjs';
import { decisionDataToMarkdown } from './dados-decisao.mjs';
import { inspectionToMarkdown } from './algoritmos/qualidade/continuidade.mjs';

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

// Full diagnosis of a captured site: per-area score, findings with severity, estimated effort, the
// function that answers each one and the points it gives back, confidence of each area score, rendered
// score per page and width, stack, profile and the synthesis.
export function diagnoseSite(captura, { modo = 'auto', pedido = '', contextoDados = null } = {}) {
  const refinamento = refinementIntent(pedido, { modo });
  const clareza = auditClarity(captura);
  const analiseContextual = Boolean(contextoDados || /painel|dashboard|analytics|metricas/.test(normalizar(pedido)));
  const temDados = /painel|dashboard|analytics|metricas/.test(normalizar(pedido)) || (captura.paginas ?? []).some((p) => p.inspecao?.estrutura?.tabelas > 0 || p.inspecao?.stack?.some((s) => ['echarts', 'chartjs'].includes(s)));
  const dadosDecisao = contextoDados || temDados ? planDecisionDashboard(contextoDados ?? {}) : null;
  const cobertura = diagnosticCoverage(captura);
  const investigacoes = diagnosticProbePlan(captura);
  const paginas = (captura.paginas ?? []).filter((p) => p.inspecao).map((p) => ({ ...p, telas: (p.telas ?? []).filter((t) => cobertura.amostras.some((a) => a.pagina === p.url && a.largura === t.largura && a.valida)) })).filter((p) => p.telas.length);
  const paginaEntrada = captura.url?.split('#')[0] ?? null;
  if (!paginas.length) return {
    url: captura.url, data: captura.data, paginas: [], stack: [], perfil: 'desconhecido', sinais: {}, pontuacao: null, confianca: 0,
    areas: Object.fromEntries(Object.entries(AREAS).map(([k, a]) => [k, { titulo: a.titulo, wave: a.wave, nota: null, estado: 'nao-medido', confianca: 0, nivelConfianca: 'baixa', semMedida: ['nenhuma tela válida'] }])),
    telas: [], assinatura: { pagina: paginaEntrada, larguras: [], presentes: [], medido: false }, achados: [], lacunas: [], navegacao: null, sintese: synthesizeFindings([]), proximosPassos: [], cobertura, investigacoes, refinamento, clareza, pedido, dadosDecisao, analiseContextual,
  };
  const telas = paginas.flatMap((p) => p.telas.map((t) => ({ url: p.url, ...auditRenderedExuberance(t.metricas ?? {}), largura: t.largura, metricas: t.metricas ?? {} })));
  const desktop = telas.filter((t) => t.largura >= 1000);
  const celular = telas.filter((t) => t.largura < 600);
  const ins = paginas.map((p) => p.inspecao);
  const eixo = (k, lista = telas) => media(lista.map((t) => t.eixos?.[k] ?? 0));
  const qualquer = (f) => ins.some(f);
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
  const temOklch = qualquer((i) => i.cssModerno.oklch);
  const temColorMix = qualquer((i) => i.cssModerno.colorMix);
  notas.identidade = registrar('identidade', cor * 80 + (temOklch ? 10 : 0) + (temColorMix ? 10 : 0));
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
  if (cssLido && !temOklch) achados.push(comGanho(achado('identidade', 2, 'cores fora de oklch', 'tokens de cor em oklch com display-p3 e color-mix para variações', ['vividPalette', 'designTokensToTheme']), { identidade: 10 + (temColorMix ? 0 : 10) }));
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
  if (cssLido && !qualquer((i) => i.cssModerno.textWrap)) achados.push(achado('tipografia', 1, 'títulos sem text-wrap balance', 'text-wrap: balance nos títulos e pretty nos parágrafos', ['progressiveCss'], 1));

  // 3. Consistency across pages
  const variacaoH1 = desvio(ins.map((i) => i.tipografia.h1Px ?? 0));
  const variacaoNota = desvio(desktop.map((t) => t.pontuacao));
  notas.consistencia = paginas.length < 2 ? null : registrar('consistencia', 100 - variacaoH1 * 2 - variacaoNota * 2 - Math.max(0, familias.length - 4) * 8);
  if (paginas.length > 1 && (variacaoH1 > 12 || variacaoNota > 15)) achados.push(comGanho(achado('consistencia', 2, `páginas com escalas e potência diferentes (desvio de ${Math.round(variacaoH1)} px no título e ${Math.round(variacaoNota)} pontos na tela)`, 'um só sistema de tokens e uma direção de arte em três decisões aplicada a todas as páginas', ['DECISOES_DIRECAO', 'designTokensToTheme']), { consistencia: variacaoH1 * 2 + variacaoNota * 2 }));

  // 4. Layout, including what the composition block of the capture saw: overlapping siblings,
  // clipped text, page length per section and media on screen.
  const overflow = celular.filter((t) => t.metricas.overflowHorizontal).length;
  const gradeModerna = ['container', 'subgrid', 'has'].filter((k) => qualquer((i) => i.cssModerno[k])).length;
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
  if (gradeModerna < 2) achados.push(comGanho(achado('layout', 2, 'grade sem container queries ou subgrid', 'bento de 12 colunas no painel e cartões que se adaptam ao contêiner', ['bentoLayout']), { layout: ['container', 'subgrid'].filter((k) => !qualquer((i) => i.cssModerno[k])).length * 8 }));

  // 5. Navigation and flows
  const navLinks = Math.max(0, ...ins.map((i) => i.navLinks?.length ?? 0));
  const viewTransition = qualquer((i) => i.cssModerno.viewTransition);
  notas.fluxos = registrar('fluxos', 60 + (viewTransition ? 15 : 0) + (qualquer((i) => i.estrutura.headerFixo) ? 10 : 0) - (navLinks > 12 ? 15 : 0) + Math.min(15, total((i) => i.estrutura.botoes) / 10));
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
  const graficos = total((i) => i.dados.canvas + i.dados.svgsGrafico);
  const linhas = Math.max(0, ...ins.map((i) => i.estrutura.linhasDeTabela));
  const temBibliotecaGrafico = qualquer((i) => i.stack.includes('echarts') || i.stack.includes('d3'));
  notas.dados = registrar('dados', 40 + Math.min(30, graficos * 6) + eixo('densidade') * 20 + (temBibliotecaGrafico ? 10 : 0));
  const poucosGraficos = numeros > 15 && graficos < 2;
  if (poucosGraficos) achados.push(comGanho(achado('dados', 3, `${Math.round(numeros)} números por tela e ${graficos} gráfico(s)`, 'gráfico pela pergunta de quem lê, KPI com denominador e sparkline, tema ECharts da paleta', ['chartForQuestion', 'echartsTheme']), { dados: 12 - Math.min(30, graficos * 6) + (temBibliotecaGrafico ? 0 : 10), layout: pen('visualGraficos') * 26 }));
  if (linhas > 50) achados.push(achado('dados', 2, `tabela com até ${linhas} linhas`, 'estratégia pela quantidade de linhas (virtualização, filtro e coluna fixa)', ['tableStrategy']));
  const coberturas = comps.filter((c) => c.secoes && c.secoesComVisual != null).map((c) => c.secoesComVisual / c.secoes);
  const coberturaVisual = coberturas.length ? Math.min(...coberturas) : null;
  if (coberturaVisual !== null && coberturaVisual < 0.8) achados.push(comGanho(achado('dados', 3, `${Math.round((1 - coberturaVisual) * 100)}% das seções sem elemento visual`, 'um elemento visual em cada seção pelo conteúdo dela: fluxo, gráfico, grade de ícones, painel denso, diagrama, linha do tempo ou comparação (regra do dono)', ['visualPlan', 'chartForQuestion', 'chooseVisualFormat', 'iconDelivery'], 4), { layout: pen('visualSecoes') * 26 }));
  const iconesMin = comps.some((c) => c.icones != null) ? Math.min(...comps.filter((c) => c.icones != null).map((c) => c.icones)) : null;
  if (iconesMin !== null && iconesMin < 12) achados.push(comGanho(achado('dados', 2, `${iconesMin} ícones na página`, 'ícone em títulos de seção, cartões e listas, num sprite único (iconDelivery, strokeForSize)', ['iconDelivery', 'visualPlan'], 2), { layout: pen('visualIcones') * 26 }));
  if (graficos === 0) achados.push(comGanho(achado('dados', 1, 'nenhum gráfico no site', 'ao menos um painel denso com small multiples ou um número-herói animado', ['chartForQuestion', 'bentoLayout'], 4), poucosGraficos ? {} : { dados: 6 }));

  // 7. Motion
  const mov = eixo('movimento');
  const scroll = qualquer((i) => i.cssModerno.scrollTimeline);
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
  notas.movimento = registrar('movimento', mov * 55 + (scroll ? 20 : 0) + (qualquer((i) => i.stack.includes('gsap')) ? 10 : 0) + Math.min(15, total((i) => i.movimento.keyframes)) + (temAssinatura ? 10 : 0));
  if (comAssinatura.length && !temAssinatura) achados.push(comGanho(achado('movimento', 2, `nenhuma assinatura de movimento na tela (as referências de vanguarda usam ${faltamAssinatura.join(', ') || 'cena fixa, Rive, vídeo e narrativa fixa'})`, 'uma assinatura no herói escolhida por signaturePlan pelo perfil e pela ousadia, com reserva escrita (guia 44)', ['signaturePlan'], 4), { movimento: 10 }));
  if (comAssinatura.length && temAssinatura && apoios < 2) achados.push(achado('movimento', 1, 'assinatura de movimento sem técnicas de apoio', 'duas a quatro técnicas das referências: fonte variável em movimento, transição de página, letreiro, máscaras (signaturePlan)', ['signaturePlan'], 2));
  if (mov < 0.5) achados.push(comGanho(achado('movimento', 2, `pouco movimento em curso (eixo ${mov.toFixed(2)})`, 'assinatura com mola via linear(), entrada escalonada e número que conta', ['springEasing', 'staggerCss']), { movimento: Math.max(0, 0.8 - mov) * 55 }));
  if (cssLido && !scroll) achados.push(comGanho(achado('movimento', 2, 'nenhuma animação guiada pela rolagem', 'revelação e parallax com animation-timeline: view()', ['scrollRevealCss']), { movimento: 20 }));

  // 8. Depth and immersion
  const prof = eixo('profundidade');
  const rico = eixo('render-rico');
  notas.profundidade = registrar('profundidade', prof * 50 + rico * 40 + (qualquer((i) => i.stack.includes('three')) ? 10 : 0));
  if (prof < 0.5) achados.push(comGanho(achado('profundidade', 2, 'tela chapada', 'sombra colorida, vidro com backdrop-filter e camadas com perspectiva', ['vividPalette'], 2), { profundidade: Math.max(0, 0.8 - prof) * 50, layout: Math.max(0, 0.8 - prof) * 10 }));
  if (rico < 0.5) achados.push(comGanho(achado('profundidade', 1, 'sem canvas nem WebGL', 'uma cena leve no herói com tier e orçamento de quadro, carregada sob demanda', ['canvasTier', 'chooseRenderBackend']), { profundidade: Math.max(0, 0.8 - rico) * 40 }));

  // 9. Modern CSS and platform
  const recursos = ins[0] ? Object.keys(ins[0].cssModerno) : [];
  const usados = recursos.filter((k) => qualquer((i) => i.cssModerno[k]));
  notas.cssModerno = cobertura.cssParcial ? null : registrar('cssModerno', (usados.length / Math.max(1, recursos.length)) * 100);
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
  const sinais = {
    identidade: [['cores computadas na tela', 70, telas.some((t) => (t.metricas.cores ?? []).length > 0)], ['CSS legível (oklch e color-mix)', 20, cssLido], ['thumb e favicon', 10, partilhas.length > 0], ['sinais de cara de IA', 10, Boolean(caraDeIa.medido)]],
    tipografia: [['tamanho do título principal', 40, ins.every((i) => Number.isFinite(i.tipografia?.h1Px))], ['escala de fontes na tela', 20, temMetrica('fontesPx')], ['composição (títulos, parágrafos, fonte)', 30, comps.length > 0], ['CSS legível (text-wrap)', 10, cssLido]],
    consistencia: [['segunda página', 60, paginas.length >= 2], ['terceira página ou mais', 40, paginas.length >= 3]],
    layout: [['composição da tela', 35, comps.length > 0], ['captura no celular', 20, celular.length > 0], ['captura no desktop', 15, desktop.length > 0], ['CSS legível (container, subgrid, :has)', 20, cssLido], ['sombras e camadas', 10, temMetrica('sombras')]],
    fluxos: [['navegação medida na tela', 50, Boolean(navMedida)], ['estados interativos (menu, modal)', 20, comEstados], ['CSS legível (View Transitions)', 15, cssLido], ['botões e links contados', 15, true]],
    conversao: Object.entries(pesosConv).map(([k, w]) => [ROTULOS_CONVERSAO[k] ?? k, w, eixoComDado(k)]),
    dados: [['gráficos, canvas e SVG', 30, ins.every((i) => i.dados)], ['números visíveis', 20, temMetrica('numerosVisiveis')], ['elemento visual por seção', 30, coberturas.length > 0], ['ícones', 10, iconesMin !== null], ['tabelas', 10, true]],
    movimento: [['animações em curso', 45, temMetrica('animacoes')], ['CSS legível (scroll-timeline e keyframes)', 25, cssLido], ['assinatura de movimento', 15, comAssinatura.length > 0], ['estados interativos', 15, comEstados]],
    profundidade: [['sombras, vidro e 3D', 50, temMetrica('sombras')], ['canvas e WebGL', 40, temMetrica('canvas')], ['stack detectada', 10, true]],
    cssModerno: [['CSS legível', 80, cssLido], ['catálogo de plataforma de 2026', 20, comPlataforma.length > 0]],
    desempenho: [['LCP', 30, desempenhos.some((d) => Number.isFinite(d.lcpMs))], ['CLS', 20, desempenhos.some((d) => Number.isFinite(d.cls))], ['bytes de JavaScript completos', 15, desempenhos.some((d) => Number.isFinite(d.bytesJs)) && !bytesParciais], ['formato das imagens', 15, imgs === 0 || formatosConhecidos > 0], ['quadros por segundo', 20, fps > 0]],
  };
  const confiancas = areaConfidence(sinais, { fatorCobertura: cobertura.telasSolicitadas ? cobertura.telasMedidas / cobertura.telasSolicitadas : 0 });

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

const tituloDaArea = (a) => (a.area === 'repositorio' ? 'Repositório' : AREAS[a.area]?.titulo ?? a.area);
const virgula = (n) => String(n).replace('.', ',');
const textoGanho = (n) => (n > 0 ? `até +${virgula(n)} na nota geral` : 'não move a nota, prova pela observação');
const linhaAchado = (a, prefixo = '- ') => `${prefixo}[${'!'.repeat(a.severidade)}] **${tituloDaArea(a)}:** ${a.gap}${a.recomendacao ? `. ${a.recomendacao}` : ''}${a.funcoes?.length ? ` (${a.funcoes.map((f) => `\`${f}\``).join(', ')})` : ''}${a.ganhoGeral != null ? ` · ${textoGanho(a.ganhoGeral)}` : ''}${a.ocorrencias > 1 ? ` · ${a.ocorrencias} ocorrências${a.paginas?.length ? ` em ${a.paginas.join(', ')}` : ''}` : ''}`;
const linhaCausa = (c, nivel = '###') => `${nivel} ${c.titulo} · gravidade ${c.gravidade} · cerca de ${c.esforco} h (estimativa) · ${c.ocorrencias} ocorrência(s)${c.ganhoGeral > 0 ? ` · até +${virgula(c.ganhoGeral)} na nota geral` : ''} · wave${c.waves.length > 1 ? 's' : ''} ${c.waves.join(', ')}`;
const linhaPasso = (p) => `${p.ordem}. [wave ${p.wave}] ${p.passo}${p.funcao ? ` — \`${p.funcao}\`` : ''} · resolve ${p.lacunas} lacuna(s), gravidade ${p.gravidade}, cerca de ${p.esforco} h (estimativa)${p.ganhoGeral > 0 ? `, até +${virgula(p.ganhoGeral)} na nota geral` : ''}`;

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

// ---------- the fixed plan ----------

const WAVES = [
  { n: 1, titulo: 'Fundação visual: direção, cor e tipografia', dominios: ['direcao', 'fundamentos'], areas: ['identidade', 'tipografia', 'consistencia'], entrega: 'direção de arte em três decisões, tokens em oklch, escala display e fonte de marca aplicados ao site inteiro, thumb de compartilhamento em 2x e favicon completo em vetor' },
  { n: 2, titulo: 'Estrutura, navegação, fluxos e conversão', dominios: ['layout', 'direcao'], areas: ['layout', 'fluxos', 'conversao'], entrega: 'grade nova, navegação pela forma certa, anatomia de conversão com CTAs, prova e texto de tela reescrito, transições entre páginas' },
  { n: 3, titulo: 'Dados, gráficos e conteúdo visual', dominios: ['dados'], areas: ['dados'], entrega: 'um elemento visual em cada seção (fluxo, gráfico, grade de ícones, painel denso, diagrama, linha do tempo ou comparação) pelo visualPlan, painéis e gráficos densos com o tema da paleta' },
  { n: 4, titulo: 'Movimento e profundidade', dominios: ['fundamentos', 'imersivo'], areas: ['movimento', 'profundidade'], entrega: 'interação orientada à tarefa, com composição própria, reserva funcional e prova no destino' },
  { n: 5, titulo: 'Código moderno, desempenho e acabamento', dominios: ['codigo', 'qualidade'], areas: ['cssModerno', 'desempenho'], entrega: 'CSS e plataforma de 2026 com reserva, carregamento sob demanda, auditoria da tela e publicação' },
];

const TERCEIRA = { painel: ['dados'], aplicativo: ['dados', 'layout'], portal: ['dados', 'diagramas'], landing: ['dados', 'midia'] };

// Subject of each wave, matched against the text of the domain's own decisions: when no finding asks for
// more, the free slots go to decisions about the wave's subject (wave 4 shares the fundamentos domain
// with wave 1, and must not fill up with palette and typography).
const TEMA_DA_WAVE = {
  1: /\b(cor|paleta|tipograf|fonte|escala|token|tema|superfic|thumb|favicon|briefing|referenc|direcao|tendencia|radar|marca)/,
  2: /\b(grade|bento|naveg|menu|botao|botoes|cta|landing|convers|prova|texto|headline|formul|sumario|layout|pagina|chamada)/,
  3: /\b(grafico|painel|tabela|dado|visual|diagrama|formato|midia|imagem|video|icone|numero)/,
  4: /\b(movimento|mola|anima|rolagem|escalon|assinatura|profundidade|cena|3d|webgl|canvas|render|fisica|particula|transic)/,
  5: /\b(css|plataforma|baseline|stack|tsconfig|estado|vazamento|desempenho|carregamento|agente|depend|versao|tipos)/,
};

// Decisions of a wave: functions named by the findings first, ranked by what they answer (overall gain
// plus severity, per hour, by rankDecisions), then the domain's own about the wave's subject, up to
// `limite` (the wave's mode sets it). Named functions beyond the limit stay as `extra`, one line in the
// prompt. When the repository map already has a token file, wave 1 extends it instead of creating tokens anew.
function decisoesDaWave(dominios, achados, taxonomia, limite, { wave = null, mapa = null } = {}) {
  const todas = dominios.flatMap((d) => taxonomia.dominios[d].decisoes.map((x) => ({ ...x, dominio: d })));
  const ordenadas = rankDecisions(todas, achados);
  const pedidas = ordenadas.filter((x) => x.responde);
  const livres = ordenadas.filter((x) => !x.responde);
  const tema = TEMA_DA_WAVE[wave];
  const doTema = tema ? [...livres.filter((x) => tema.test(normalizar(x.decisao))), ...livres.filter((x) => !tema.test(normalizar(x.decisao)))] : livres;
  const formatar = (x, extra = false) => ({
    dominio: x.dominio, decisao: x.decisao, funcao: x.funcao ?? null, cli: x.cli ? `node src/cli.mjs ${x.cli}` : null,
    ...(x.responde ? { responde: x.responde, ganhoMaior: x.ganhoMaior } : {}), ...(extra ? { extra: true } : {}),
  });
  const lista = [...[...pedidas, ...doTema].slice(0, limite).map((x) => formatar(x)), ...pedidas.slice(limite).map((x) => formatar(x, true))];
  const tokens = tokensDoMapa(mapa);
  if (wave === 1 && tokens) return lista.map((d) => (d.funcao === 'designTokensToTheme' ? { ...d, decisao: `Estender os tokens em \`${tokens}\` com a paleta de \`vividPalette\` e a escala de \`displayScale\`, sem criar outro arquivo` } : d));
  return lista;
}

function leituraDaWave(dominios, taxonomia, janela) {
  const ler = [...new Set(dominios.flatMap((d) => [`skills/${taxonomia.dominios[d].skill}/SKILL.md`, ...taxonomia.dominios[d].orientacoes.filter((o) => o.papel === 'principal').map((o) => o.arquivo)]))];
  const escolhidos = [];
  let tokens = 0;
  for (const a of ler) {
    const t = tokensOf(a);
    if (tokens + t > janela && escolhidos.length) continue;
    escolhidos.push(a);
    tokens += t;
  }
  return { ler: escolhidos, tokens };
}

// ---------- what the repository map says to each wave ----------

const tokensDoMapa = (mapa) => mapa?.designSystem?.tokens ?? mapa?.tokens?.principal ?? null;
const nomeDaStack = (mapa) => {
  const s = mapa?.stack ?? {};
  return [s.framework && `${s.framework.nome} ${s.framework.versao ?? ''}`.trim(), s.estilo && `${s.estilo.nome} ${s.estilo.versao ?? ''}`.trim()].filter(Boolean);
};

// Wave 1: extend the tokens that exist, or create them once. Wave 2: the components follow the design system.
export function tokensRule(mapa) {
  const t = tokensDoMapa(mapa);
  return t
    ? `estenda os tokens em \`${t}\` com a paleta de \`vividPalette\` e a escala de \`displayScale\`; não crie outro arquivo`
    : 'crie os tokens com `designTokensToTheme`, num só arquivo importado no layout raiz';
}
export function componentsRule(mapa) {
  const ds = mapa?.designSystem ?? {};
  if (ds.nome && ds.nome !== 'próprio') return `re-estilize os componentes de \`${ds.nome}\` pelos tokens, sem trocar a biblioteca`;
  if (ds.nome === 'próprio') return `evolua os componentes em \`${ds.pastaUi ?? 'ui/'}\``;
  return 'monte os componentes pela stack exuberante (shadcn sobre Base UI)';
}
function regraDaStack(mapa) {
  if (!mapa) return 'Respeite a stack que existe.';
  const nomes = nomeDaStack(mapa);
  return `Respeite a stack${nomes.length ? ` (${nomes.join(' com ')})` : ' que existe'}: ${tokensRule(mapa)}.`;
}

// Six lines of the map for waves 2 to 5 (and the final round), so the window stays for the work.
export function shortRepoMap(mapa) {
  const s = mapa.stack ?? {};
  const nomes = nomeDaStack(mapa);
  const ts = s.typescript?.presente ? `TypeScript${s.typescript.strict ? ' strict' : ''}` : 'sem TypeScript';
  const t = tokensDoMapa(mapa);
  const principal = mapa.tokens?.arquivos?.find((a) => a.arquivo === t);
  const r = mapa.rotas ?? {};
  const c = mapa.componentes ?? {};
  const ds = mapa.designSystem ?? {};
  return [
    `- Stack: ${nomes.length ? nomes.join(' · ') : 'framework não encontrado'} · ${ts}${mapa.defasagem ? ` · defasagem: ${mapa.defasagem.resumo.major} major, ${mapa.defasagem.resumo.minor + mapa.defasagem.resumo.patch} minor ou patch` : ''}`,
    `- Tokens: ${t ? `${t}${principal ? ` (${principal.propriedades} propriedades)` : ''}` : 'nenhum arquivo de tokens: use o que a wave 1 criou'}`,
    `- Rotas: ${r.total ?? 0}${r.tipo ? ` (${r.tipo} em ${r.pasta})` : ''}`,
    `- Componentes: ${c.total ?? 0}${c.pastas?.length ? `, mais em ${c.pastas[0].pasta}` : ''} · design system: ${ds.nome ?? 'não encontrado'}`,
    `- Build: ${mapa.scripts?.build ?? 'não encontrado'} · publicar: ${mapa.scripts?.publicar ?? 'não encontrado'}`,
    '- Mapa completo em mapa-do-repo.md na pasta de saída.',
  ].join('\n');
}

const linhaMeta = (m) => (m.nota == null ? `${m.titulo}: medir primeiro; meta visual ${m.meta} após obter evidência` : m.melhorReferencia != null
  ? `${m.titulo}: sua nota ${m.nota}, melhor referência ${m.melhorReferencia}, meta ${m.meta} ou mais`
  : `${m.titulo}: de ${m.nota} para ${m.meta} ou mais`);

// ---------- free choices: rules fit on one screen, the rest is open space ----------

// Deterministic generator (mulberry32): the same seed gives the same choices, so a run can be repeated.
export const seededRandom = (semente) => {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

// Options per boldness: 1 stays safe, 2 is the house default, 3 goes to the edge.
const OPCOES = {
  esquemas: { 1: ['analoga', 'analoga-ampla', 'complementar'], 2: ['triade', 'complementar-dividido', 'tetrade', 'complementar'], 3: ['neon', 'tetrade', 'triade', 'complementar-dividido'] },
  razoes: { 1: ['terca-maior', 'quarta-justa'], 2: ['aurea', 'quinta-justa', 'sexta-menor'], 3: ['aurea', 'oitava', 'sexta-maior'] },
  tendencias: { 1: ['microinteracoes-orientadoras', 'interfaces-calmas-densas', 'tipografia-cinetica-variavel'], 2: ['tipografia-cinetica-variavel', 'gradientes-atmosfericos', 'vidro-funcional'], 3: ['rolagem-narrativa-3d', 'tipografia-cinetica-variavel', 'gradientes-atmosfericos'] },
  herois: { 1: ['título à esquerda e mídia à direita', 'título centralizado com mídia abaixo'], 2: ['herói de tela inteira com mídia ao fundo', 'bento com o título na célula maior', 'título à esquerda e mídia à direita'], 3: ['herói de tela inteira com cena 3D', 'título em escala display na largura toda, mídia atravessando a dobra', 'bento assimétrico com o título em duas células'] },
  ctas: { 1: ['CTA no herói e no fim da página'], 2: ['CTA no herói, no meio e no fim, com barra fixa no celular'], 3: ['CTA no herói, a cada duas telas e em barra fixa; o mesmo destino em todos'] },
  graficos: { 1: ['small-multiples', 'barras horizontais ordenadas'], 2: ['area-empilhada', 'small-multiples', 'sparkline dentro do KPI'], 3: ['streamgraph', 'mapa de calor por hora e dia', 'número-herói animado com sparkline'] },
  formatos: { 1: ['timeline', 'tree', 'flowchart'], 2: ['infographic', 'layers', 'funil', 'roadmap'], 3: ['exploded-view', 'iceberg', 'blueprint', 'canvas'] },
  molas: { 1: ['suave', 'firme'], 2: ['elastica', 'firme', 'pesada'], 3: ['explosiva', 'elastica'] },
  plataforma: { 1: ['text-wrap: balance', 'container queries', 'color-mix()', 'field-sizing', 'contrast-color()'], 2: ['View Transitions', 'scroll-driven animations com view()', '@property', 'subgrid', 'sibling-index()', 'light-dark() com imagens'], 3: ['anchor positioning com anchor-visible', '@scope', 'View Transitions entre páginas', 'text-fit: grow', 'corner-shape: squircle', 'random()', 'grid-lanes'] },
};

// The free choices of a wave, drawn by seed and boldness (1 to 3). They vary the work without touching
// what is fixed: areas, targets and gaps.
export function freeChoices(wave, { ousadia = 2, semente = 0, perfil = 'landing', navegacao = null, assinatura = null, stack = [], objetivoCriativo = null, orcamentoCriativoKb } = {}) {
  const o = Math.min(3, Math.max(1, Math.round(ousadia)));
  const rnd = seededRandom((semente + wave * 7919) >>> 0);
  const sorteio = (lista) => lista[Math.floor(rnd() * lista.length)];
  const de = (k) => sorteio(OPCOES[k][o]);
  let escolhas = {};
  let linhas = [];
  if (wave === 1) {
    escolhas = { matiz: Math.floor(rnd() * 360), esquema: de('esquemas'), razao: de('razoes'), tendencia: de('tendencias') };
    linhas = [
      `- Paleta: matiz ${escolhas.matiz} graus, esquema \`${escolhas.esquema}\` (\`node src/cli.mjs vibrante --matiz ${escolhas.matiz} --esquema ${escolhas.esquema} --vars\`)`,
      `- Escala display: razão \`${escolhas.razao}\` (\`node src/cli.mjs display --razao ${escolhas.razao} --vars\`)`,
      `- Tendência de 2026 para experimentar: \`${escolhas.tendencia}\` (\`trendMenu\`)`,
      ...trendRadar({ dominio: 'fundamentos', ousadia: o, limite: 2 }).linhas,
    ];
  } else if (wave === 2) {
    escolhas = { heroi: de('herois'), cta: de('ctas') };
    const nav = navigationPlan({ perfil: perfil === 'portal' || perfil === 'painel' || perfil === 'aplicativo' ? perfil : 'landing', presentes: navegacao?.presentes ?? [], faltam: navegacao?.faltam, ousadia: o, rodada: 1 });
    escolhas.navegacao = nav.itens.map((i) => i.id);
    linhas = [`- Forma do herói: ${escolhas.heroi} (\`heroSpec\`)`, `- Posição dos CTAs: ${escolhas.cta} (\`ctaPlan\`)`, ...nav.linhas];
  } else if (wave === 3) {
    escolhas = { grafico: de('graficos'), formato: de('formatos') };
    linhas = [`- Forma de gráfico alternativa a experimentar: ${escolhas.grafico} (\`chartForQuestion\`)`, `- Formato visual para um conteúdo explicativo: \`${escolhas.formato}\` (\`node src/cli.mjs formato --id ${escolhas.formato}\`)`];
  } else if (wave === 4) {
    const presentes = assinatura?.medido ? assinatura.presentes ?? [] : [];
    const plano = signaturePlan({ perfil, ousadia: o, semente: (semente + 4 * 7919) >>> 0, presentes, stack, objetivo: objetivoCriativo, orcamentoKb: orcamentoCriativoKb });
    escolhas = { mola: de('molas'), assinatura: plano.assinatura?.id ?? 'movimento-funcional', apoios: plano.apoios.map((a) => a.id), direcaoCriativa: plano.direcaoCriativa?.id ?? null };
    const opcoes = [
      ['objetivo', objetivoCriativo], ['presentes', presentes.join(',')], ['stack', stack.join(',')],
    ].filter(([, valor]) => valor && /^[\w@/.,-]+$/.test(valor)).map(([chave, valor]) => ` --${chave} ${valor}`).join('');
    linhas = [
      `- Mola: \`${escolhas.mola}\` (\`node src/cli.mjs mola --tipo ${escolhas.mola}\`)`,
      ...(assinatura?.medido ? [linhaAssinaturaMedida(assinatura)] : []),
      ...plano.linhas,
      `- Reproduza as escolhas com \`node src/cli.mjs assinatura --perfil ${plano.perfil} --ousadia ${o} --semente ${plano.semente} --orcamento-kb ${plano.orcamentoKb}${opcoes}\`.`,
    ];
  } else if (wave === 5) {
    const lista = [...OPCOES.plataforma[o]];
    const a = lista.splice(Math.floor(rnd() * lista.length), 1)[0];
    const b = lista.splice(Math.floor(rnd() * lista.length), 1)[0];
    escolhas = { plataforma: [a, b] };
    linhas = [`- Dois recursos de plataforma para experimentar com reserva (@supports): ${a} e ${b} (\`progressiveCss\`)`];
  }
  return { wave, ousadia: o, semente, escolhas, linhas };
}

export function freeChoicesForDiagnosis(wave, diag, { mapa = null, ...opcoes } = {}) {
  const { framework, estilo } = mapa?.stack ?? {};
  const stack = [...new Set([...(diag.stack ?? []), framework?.pacote, estilo?.pacote].filter(Boolean))];
  return freeChoices(wave, { perfil: diag.perfil, navegacao: diag.navegacao, assinatura: diag.assinatura, stack, ...opcoes });
}

function linhaAssinaturaMedida({ larguras, presentes }) {
  const recorte = `na rota de entrada em ${larguras.join(' e ')} px`;
  return presentes.length
    ? `- Em pelo menos uma das larguras medidas ${recorte}, apareceram sinais compatíveis com ${presentes.join(', ')}.`
    : `- A medição ${recorte} não detectou técnicas do catálogo.`;
}

const LIMITES = { lacunas: 8, licoes: 5, parecer: 20, mapaCurto: 6, mapaCompleto: 40, passagem: 5 };
const dataCurta = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`; };
export const lessonLine = (l) => `[${l.tipo}] wave ${l.wave}${l.data ? `, ${dataCurta(l.data)}` : ''}: ${l.texto}${l.prova ? ` (${l.prova})` : ''}${l.ocorrencias > 1 ? ` · ${l.ocorrencias} vezes` : ''}`;

// Vibecoding prompt for one wave, ready for Codex or Claude Code. The executor implements; the diagnosis
// (and the reviewer, when there is one) judges: "Quem escreve não corrige a própria prova". Rules fit on
// one screen (8 gaps, 5 lessons, 20 lines of review, 6 lines of map outside wave 1); the rest is free.
export function wavePrompt(w, { url, repo, diag, mapa = null, parecer = null, licoes = [], passagem = null, sentinela = null, escolhas = w.escolhas ?? null, frontend2027 = RAIZ }) {
  const limpeza = diag.refinamento === 'limpeza';
  let restantes = 0;
  let lacunas;
  if (w.sintese?.causas?.length) {
    let cota = LIMITES.lacunas;
    lacunas = w.sintese.causas.flatMap((c) => {
      if (cota <= 0) { restantes += c.achados.length; return []; }
      const mostrar = c.achados.slice(0, cota);
      restantes += c.achados.length - mostrar.length;
      cota -= mostrar.length;
      return [`- **${c.titulo}** (gravidade ${c.gravidade}, cerca de ${c.esforco} h estimadas):`, ...mostrar.map((a) => `  ${linhaAchado(a, '- ').replace(/\*\*[^*]+\*\* /, '')}${a.fonte === 'repositorio' ? ' [repositório]' : ''}`)];
    });
  } else {
    lacunas = w.achados.slice(0, LIMITES.lacunas).map((a) => `- [${'!'.repeat(a.severidade)}] ${a.gap}: ${a.recomendacao}${a.funcoes.length ? ` (${a.funcoes.map((f) => `\`${f}\``).join(', ')})` : ''}`);
    restantes = Math.max(0, w.achados.length - LIMITES.lacunas);
  }
  if (restantes) lacunas.push(`- (+${restantes} lacuna(s) no plano.json, fora do prompt para não pesar)`);
  const vigentes = [...licoes].filter((l) => l.vigente !== false).sort((a, b) => String(b.data).localeCompare(String(a.data))).slice(0, LIMITES.licoes);
  const mapaNoPrompt = mapa ? (w.wave === 1 ? mapa.resumo.replace(/^## /gm, '### ').split('\n').slice(0, LIMITES.mapaCompleto) : shortRepoMap(mapa).split('\n').slice(0, LIMITES.mapaCurto)) : [];
  const linhas = [
    `# Wave ${w.wave} de ${w.final ? 'fechamento' : '5'}: ${w.titulo}`,
    '',
    `Site: ${url}${repo ? ` · código em ${repo}` : ''}`,
    ...(diag.pedido ? [`Demanda original: ${diag.pedido}`] : []),
    limpeza ? 'Missão desta demanda: reduzir poluição, excessos e incoerência do conjunto, preservando identidade e utilidade. As instruções de limpeza prevalecem sobre adições automáticas de efeitos, ícones, gráficos e navegação. Texto visível em português do Brasil com acentuação completa.' : `Missão: exuberância e profundidade tecnológica em visual, layout e design. Na dúvida entre conter e ousar, ouse. Texto visível em português do Brasil com acentuação completa: conclusão na frente, título com a promessa em até 12 palavras, número amarrado a base e comparação, botão com verbo e objeto, sem adjetivo vazio (passe o texto por auditCopy).`,
    'Você executa o plano desta wave; não replaneje, não mude as metas nem as áreas. Quem julga a wave é o diagnóstico e, quando houver, o revisor.',
    `Biblioteca de decisões: ${frontend2027} (rode os comandos de lá com node src/cli.mjs; importe funções de src/algoritmos/index.mjs).`,
    '',
    w.wave > 1 ? `Antes de começar, leia RESUMO-WAVE-${w.wave - 1}.md na raiz do projeto: preserve o que as waves anteriores entregaram e construa por cima.` : `Estado de partida: nota geral ${diag.pontuacao ?? 'não medida'} de 100${diag.confianca != null ? ` (confiança da medida ${virgula(diag.confianca)})` : ''}, perfil ${diag.perfil}, stack ${diag.stack.join(', ') || 'não detectada'}. ${regraDaStack(mapa)}`,
    ...(w.wave === 2 && mapa ? [`Componentes: ${componentsRule(mapa)}.`] : []),
    ...(mapa ? ['', w.wave === 1 ? '## Mapa do repositório' : '## Mapa do repositório (resumo)', '', ...mapaNoPrompt] : []),
    ...(diag.dadosDecisao ? ['', decisionDataToMarkdown(diag.dadosDecisao, { wave: w.wave, limite: 4 }), ...(diag.analiseContextual ? ['Neste dashboard, perguntas e contratos dos dados governam a composição. Não sortear gráficos, trocar cores semânticas ou acrescentar uma cena para elevar a nota visual. A prova analítica e a tarefa do gestor permanecem pendentes até verificação na origem.'] : [])] : []),
    ...(limpeza ? ['', '## Clareza e visão sistêmica', '',
      'Antes da primeira alteração, registre em MAPA-SISTEMICO.md: objetivo principal, públicos e tarefas, rotas e estados representativos, componentes compartilhados, relações entre eles, identidade a preservar e exceções justificadas. Reutilize o mapa nas waves seguintes.',
      'Para cada intervenção, registre alvo, evidência, manter/fundir/rebaixar/mover/retirar, motivo, consumidores afetados e prova antes/depois. Densidade útil em painéis não é poluição; dado único e função de negócio permanecem disponíveis.',
      'Corrija a origem compartilhada dentro do escopo autorizado. Confira topo, meio e fim e uma rota vizinha que usa o componente; explicite o que ficou fora da amostra.',
      'A nota de exuberância é secundária e pode cair quando a limpeza funciona. Não adicionar recursos para recuperar pontos; comparar conflitos, descoberta das ações e conclusão da tarefa.',
      ...(diag.clareza?.pendencias ?? []).slice(0, 3).map((p) => `- ${p}`),
    ] : []),
    ...(diag.cobertura ? ['', '## Evidência do destino', '',
      `Cobertura ${diag.cobertura.estado}: ${diag.cobertura.telasMedidas}/${diag.cobertura.telasSolicitadas} telas. Nota visual heurística; causas agrupadas são hipóteses.`,
      ...diag.cobertura.pendencias.slice(0, 3).map((p) => `- ${p}`),
      ...((w.investigacoes ?? diag.investigacoes ?? []).filter((p) => p.wave === w.wave || w.final).filter((p) => p.estado === 'a-verificar').slice(0, limpeza ? 0 : 4).map((p) => `- ${p.titulo}: ${p.prova} Aceite: ${p.criterio} [${p.fonte}]`)),
      '- Registre URL, largura, estado, observado, esperado e prova antes/depois. Nova API é oportunidade; preserve o que já funciona.',
      '- Fontes e limites: orientacoes/qualidade/48-diagnostico-profundo-2026.md, pesquisa/2026-09-a-11/fontes.json e pesquisa/2026-11-radar/fontes.json.',
    ] : []),
    ...(w.premissas?.linhas?.length ? ['', '## Premissas desta wave', '',
      'O diagnóstico confere cada aposta depois da wave; aposta que não se confirma vira lição e muda a abordagem na rodada final.',
      ...w.premissas.linhas,
    ] : []),
    ...(passagem && (passagem.proxima?.length || passagem.naoFuncionou?.length) ? [
      '', '## Passagem da wave anterior', '',
      ...(passagem.proxima?.length ? ['O que ficou para a próxima:', ...passagem.proxima.slice(0, LIMITES.passagem).map((x) => `- ${x}`)] : []),
      ...(passagem.naoFuncionou?.length ? ['O que não funcionou:', ...passagem.naoFuncionou.slice(0, LIMITES.passagem).map((x) => `- ${x}`)] : []),
    ] : []),
    ...(parecer ? ['', '## Parecer do revisor da wave anterior', '', ...parecer.trim().split('\n').slice(0, LIMITES.parecer)] : []),
    ...(vigentes.length ? ['', '## Lições deste site', '', 'Leve em conta; nada aqui reprova a wave.', ...vigentes.map((l) => `- ${lessonLine(l)}`)] : []),
    '',
    '## Lacunas, do mais grave ao mais leve',
    '',
    ...(lacunas.length ? lacunas : [limpeza ? '- Nenhum conflito detectado nesta etapa: confirmar o mapa e preservar o que funciona; não inventar remoções.' : '- Nenhum gap grave nesta etapa: aprofunde a ousadia das decisões abaixo.']),
    '',
    '## Decisões, em ordem',
    '',
    ...w.decisoes.filter((d) => !d.extra).map((d, i) => `${i + 1}. ${d.decisao}${d.funcao ? ` — \`${d.funcao}\`` : ''}${d.cli ? ` — \`${d.cli}\`` : ''}${d.responde ? ` · responde a ${d.responde} lacuna(s)${d.ganhoMaior > 0 ? `, a maior vale até +${virgula(d.ganhoMaior)} na nota geral` : ''}` : ''}`),
    ...(w.decisoes.some((d) => d.extra) ? [`Depois dessas, se sobrar fôlego, também respondem a lacunas: ${w.decisoes.filter((d) => d.extra).map((d) => `\`${d.funcao}\``).join(', ')}.`] : []),
    ...(!limpeza && escolhas?.linhas?.length ? [
      '', `## Escolhas livres desta wave (ousadia ${escolhas.ousadia}, semente ${escolhas.semente})`, '',
      ...escolhas.linhas,
      '', 'O que é fixo: as áreas, as metas e as lacunas. O que é livre: as escolhas acima e tudo o que não contraria a stack existente. Na dúvida entre conter e ousar, ouse; com ousadia 3, surpreenda.',
    ] : []),
    ...(w.wave === 5 && !limpeza && diag.agentes?.linhas?.length ? ['', '## Site para agentes de IA', '', ...diag.agentes.linhas.slice(0, 4), `- Superfícies pelo objetivo do perfil ${diag.perfil}: ${agentSurfacePlan({ perfil: diag.perfil }).superficies.map((x) => x.nome).join(', ')} (\`agentSurfacePlan\`).`] : []),
    ...(w.wave === 5 && !limpeza && mapa?.defasagem?.itens?.length ? ['', '## Defasagem da stack', '', 'Atualize só o que a wave precisa para os recursos pedidos; o resto fica registrado em RESUMO-WAVE-5.md como próximo passo.', ...mapa.defasagem.linhas.slice(0, 5)] : []),
    ...(w.final && w.proximosPassos?.length ? ['', '## Próximos passos recomendados', '', ...w.proximosPassos.map(linhaPasso)] : []),
    '',
    `## Leia só isto (cerca de ${w.carregar.tokens.toLocaleString('pt-BR')} tokens)`,
    '',
    ...w.carregar.ler.map((a) => `- ${frontend2027.replace(/[\\/]$/, '')}/${a}`),
    '',
    '## Entrega e metas',
    '',
    `- Entrega: ${w.entrega}.`,
    ...w.metas.map((m) => `- ${m}`),
    `- Rode o build do projeto e corrija o que quebrar. Mude o código de verdade em todas as páginas afetadas, não só na primeira.`,
    ...(sentinela ? [`- Inclua <meta name="frontend-2027-wave" content="${sentinela}"> no <head> do layout raiz (ou no index.html de um site estático): é assim que o orquestrador confirma que a publicação chegou antes de medir.`] : []),
    `- Ao terminar, preencha RESUMO-WAVE-${w.wave}.md, que já existe na raiz do projeto com os cabeçalhos fixos (${SECOES_RESUMO.slice(0, 5).join('; ')}), sem mudar os títulos e em até 10 linhas nas quatro primeiras seções; a seção Medida é do orquestrador. Depois faça um commit com a mensagem "wave ${w.wave}: ${w.titulo}".`,
  ];
  return linhas.join('\n') + '\n';
}

// ---------- the handoff summary with fixed headings ----------

export const SECOES_RESUMO = ['Decisões tomadas', 'Valores escolhidos', 'Arquivos tocados', 'O que ficou para a próxima', 'O que não funcionou', 'Medida'];
const CHAVES_RESUMO = { 'decisoes tomadas': 'decisoes', 'valores escolhidos': 'valores', 'arquivos tocados': 'arquivos', 'o que ficou para a proxima': 'proxima', 'o que nao funcionou': 'naoFuncionou', medida: 'medida' };

// The skeleton the orchestrator writes before the executor runs; the executor fills it without renaming.
export function summarySkeleton(wave, titulo = '') {
  return [
    `# RESUMO-WAVE-${wave}${titulo ? `: ${titulo}` : ''}`,
    '',
    'Preencha as seções sem mudar os títulos, em até 10 linhas nas quatro primeiras. "O que não funcionou" pode ficar em branco; "Medida" é preenchida pelo orquestrador.',
    '',
    ...SECOES_RESUMO.flatMap((s) => [`## ${s}`, '', '']),
  ].join('\n');
}

// Reads a filled summary by its headings. Lines of "Medida" come back as one text.
export function parseSummary(texto) {
  const r = { decisoes: [], valores: [], arquivos: [], proxima: [], naoFuncionou: [], medida: '' };
  if (!texto) return r;
  let atual = null;
  for (const linha of texto.replace(/\r\n/g, '\n').split('\n')) {
    const h = linha.match(/^##\s+(.+?)\s*$/);
    if (h) { atual = CHAVES_RESUMO[normalizar(h[1]).trim()] ?? null; continue; }
    const t = linha.trim();
    if (!atual || !t || t.startsWith('#')) continue;
    if (atual === 'medida') r.medida += (r.medida ? '\n' : '') + t;
    else r[atual].push(t.replace(/^[-*]\s+|^\d+\.\s+/, ''));
  }
  return r;
}

// Writes the summary back with the same headings, after the orchestrator completed files and measure.
export function renderSummary(wave, p, titulo = '') {
  const bloco = (nome, linhas) => [`## ${nome}`, '', ...linhas.map((l) => `- ${l}`), ''];
  return [
    `# RESUMO-WAVE-${wave}${titulo ? `: ${titulo}` : ''}`,
    '',
    ...bloco('Decisões tomadas', p.decisoes ?? []),
    ...bloco('Valores escolhidos', p.valores ?? []),
    ...bloco('Arquivos tocados', p.arquivos ?? []),
    ...bloco('O que ficou para a próxima', p.proxima ?? []),
    ...bloco('O que não funcionou', p.naoFuncionou ?? []),
    '## Medida',
    '',
    p.medida || '',
    '',
  ].join('\n');
}

// References (competitors or sites to beat), up to three: per-area scores and the best one per area.
export function compareReferences(referencias = []) {
  const refs = referencias.slice(0, 3).map((r) => ({ url: r.url, pontuacao: r.pontuacao, areas: Object.fromEntries(Object.keys(AREAS).map((k) => [k, r.areas?.[k]?.nota ?? null])) }));
  const melhorReferencia = Object.fromEntries(Object.keys(AREAS).map((k) => {
    const notas = refs.map((r) => r.areas[k]).filter((n) => n != null);
    return [k, notas.length ? Math.max(...notas) : null];
  }));
  return { referencias: refs, melhorReferencia };
}
// Target of an area: 80 or the best reference plus five; without references, 80 or the current score plus ten.
const metaDaArea = (nota, melhor, { semReferencia = (n) => Math.max(META, (n ?? 0) + 10) } = {}) => Math.min(100, melhor != null ? Math.max(META, melhor + 5) : semReferencia(nota));

// The fixed plan: five sequential, incremental waves in the natural order of the frontend (direction,
// structure, data, motion, code). The order and the domains never change; the diagnosis, the repository
// map, the references, the seed and the boldness only change the content of each wave.
function cleanupWave(w) {
  const s = clarityWavePlan(w.wave);
  const ler = ['skills/frontend-exuberante/SKILL.md', CLARITY_GUIDE];
  return { ...w, titulo: s.titulo, entrega: s.entrega, decisoes: s.decisoes, metas: s.metas,
    metasPorArea: w.metasPorArea.map((m) => ({ ...m, meta: null })), escolhas: null,
    carregar: { ler, tokens: ler.reduce((n, f) => n + tokensOf(f), 0) } };
}

function decisionWave(w, plano, objetivoCriativo = null) {
  const stage = plano.waves.find((s) => s.wave === w.wave);
  const permitidas = new Set(['designTokensToTheme', 'tokensRule', 'fontPairing', 'buttonElement', 'buttonStateTokens', 'navForm', 'commandSearch', 'bentoLayout', 'chartForQuestion', 'renderTechnique', 'tableStrategy', 'minMaxAggregate', 'chartState', 'echartsTheme', 'springEasing', 'leakAudit', 'baselinePolicy', 'auditClarity']);
  const guia = 'orientacoes/dados/50-dashboards-decisao-contextual.md';
  const ler = [...new Set([...w.carregar.ler, guia])];
  const direcao = w.wave === 4 && ['investigar', 'operar'].includes(objetivoCriativo)
    ? signaturePlan({ objetivo: objetivoCriativo }).direcaoCriativa : null;
  return { ...w, escolhas: null, entrega: stage?.objetivo ?? 'Conferir as provas pendentes e a tarefa completa do gestor',
    decisoes: [{ decisao: 'Diagnosticar contratos e implementar as vistas pela pergunta e ação do gestor', funcao: 'planDecisionDashboard', cli: null }, ...w.decisoes.filter((d) => permitidas.has(d.funcao))],
    metasPorArea: w.metasPorArea.map((m) => ({ ...m, meta: null })),
    metas: [...(stage?.provas ?? plano.aceite), ...(direcao ? [direcao.gesto, direcao.reserva, direcao.prova] : []), 'A nota visual não comprova correção estatística; reconciliar origem e tarefa antes de declarar o dashboard pronto.'],
    carregar: { ler, tokens: ler.reduce((n, f) => n + tokensOf(f), 0) },
  };
}

// The findings a wave answers, with the same rule in the plan and at run time: its areas, and in wave 3
// the findings of the profile's domains.
const achadosDaWave = (w, diag) => (diag.achados ?? []).filter((a) => w.areas.includes(a.area) || (w.wave === 3 && (w.dominios ?? []).includes(a.dominio) && a.wave === 3));

// Premises of a wave from a diagnosis: the initial one in the plan, the latest one right before the wave
// runs (the executor recomputes them, so floors and bets start from what is on the air). Cleanup, decision
// dashboards and wave 3 under a decision contract are judged by clarity or by the manager's task, not by
// the visual score, so they carry no score bet.
export function premisesForWave(w, diag) {
  if (diag.refinamento === 'limpeza' || diag.analiseContextual || (diag.dadosDecisao && w.wave === 3)) return null;
  return wavePremises({ wave: w.wave, areas: w.areas, achados: w.final ? w.achados : achadosDaWave(w, diag), metasPorArea: w.metasPorArea }, diag, { pesos: PESOS_DAS_AREAS, ruido: RUIDO_DA_NOTA });
}

export function planEvolution(diag, { repo = null, mapa = null, referencias = [], ousadia = 2, semente = null, objetivoCriativo = null, orcamentoCriativoKb, janela = 28000, limite = 7, taxonomia = loadTaxonomy() } = {}) {
  const limpeza = diag.refinamento === 'limpeza';
  const comparacao = compareReferences(referencias);
  const lacunasRepo = (limpeza || diag.analiseContextual ? [] : mapa?.lacunas ?? []).map(repoGapToFinding);
  const seed = semente ?? newSeed();
  const waves = WAVES.map((base) => {
    const dominios = base.n === 3 ? TERCEIRA[diag.perfil] ?? ['dados'] : base.dominios;
    const achados = achadosDaWave({ wave: base.n, areas: base.areas, dominios }, diag);
    const metasPorArea = base.areas.map((a) => ({ area: a, titulo: AREAS[a].titulo, nota: diag.areas[a].nota, melhorReferencia: comparacao.melhorReferencia[a], meta: metaDaArea(diag.areas[a].nota, comparacao.melhorReferencia[a]) }));
    // Premises before execution: mode, bet, guards and noise (premisesForWave).
    const premissas = premisesForWave({ wave: base.n, areas: base.areas, dominios, metasPorArea }, diag);
    let w = {
      wave: base.n,
      titulo: base.n === 3 && diag.perfil !== 'painel' ? `${base.titulo} (perfil ${diag.perfil})` : base.titulo,
      dominios,
      areas: base.areas,
      investigacoes: (diag.investigacoes ?? []).filter((p) => p.wave === base.n).map((p) => ({ ...p, ...(p.id === 'tokens' && mapa ? { arquivo: tokensDoMapa(mapa) } : {}) })),
      achados,
      premissas,
      modo: premissas?.modo ?? null,
      sintese: synthesizeFindings(achados, { lacunasDoMapa: lacunasRepo.filter((l) => l.wave === base.n).map((l) => l.gap) }),
      decisoes: decisoesDaWave(dominios, achados, taxonomia, premissas ? Math.min(limite, premissas.limite) : limite, { wave: base.n, mapa }),
      carregar: leituraDaWave(dominios, taxonomia, janela),
      entrega: base.entrega,
      metas: metasPorArea.map(linhaMeta),
      metasPorArea,
      escolhas: limpeza || diag.analiseContextual ? null : freeChoicesForDiagnosis(base.n, diag, { mapa, ousadia, semente: seed, objetivoCriativo, orcamentoCriativoKb }),
      foco: achados.reduce((s, a) => s + a.severidade, 0),
    };
    if (limpeza) w = cleanupWave(w);
    if (diag.analiseContextual && !limpeza) w = decisionWave(w, diag.dadosDecisao, objetivoCriativo);
    if (diag.dadosDecisao && base.n === 3) {
      if (!limpeza) w = decisionWave(w, diag.dadosDecisao);
      const guide = 'orientacoes/dados/50-dashboards-decisao-contextual.md';
      const ler = [...new Set([...w.carregar.ler, guide])];
      w = { ...w, carregar: { ler, tokens: ler.reduce((n, f) => n + tokensOf(f), 0) },
        decisoes: [{ decisao: 'Confirmar contexto, contratos de métricas e plano de visuais acionáveis antes de implementar', funcao: 'planDecisionDashboard', cli: null }, ...w.decisoes.filter((d) => d.funcao !== 'planDecisionDashboard')],
        metas: [...w.metas, ...diag.dadosDecisao.aceite],
      };
    }
    return { ...w, prompt: wavePrompt(w, { url: diag.url, repo, diag, mapa }) };
  });
  const sintese = synthesizeFindings(diag.achados, { lacunasDoMapa: limpeza || diag.analiseContextual ? [] : mapa?.lacunas ?? [] });
  return {
    url: diag.url,
    perfil: diag.perfil,
    pontuacaoInicial: diag.pontuacao,
    refinamento: diag.refinamento ?? 'evolucao',
    ousadia,
    semente: seed,
    waves,
    comparacao,
    metas: Object.fromEntries(waves.flatMap((w) => w.metasPorArea.map((m) => [m.area, m.meta]))),
    confianca: diag.confianca ?? null,
    premissas: waves.filter((w) => w.premissas).map((w) => ({ wave: w.wave, modo: w.premissas.modo, confianca: w.premissas.confianca, deficit: w.premissas.deficit, ganhoGeral: w.premissas.aposta.geral, foraDaWave: w.premissas.aposta.foraDaWave, guardas: w.premissas.guardas.map((g) => g.area) })),
    ruido: RUIDO_DA_NOTA,
    sintese,
    lacunas: {
      total: sintese.total,
      porWave: waves.map((w) => ({ wave: w.wave, titulo: w.titulo, lacunas: w.achados.length, graves: w.achados.filter((a) => a.severidade >= 3).length, causas: w.sintese.causas.map((c) => c.titulo) })),
      repositorio: mapa?.lacunas ?? [],
    },
    proximosPassos: waves.map((w) => ({ wave: w.wave, titulo: w.titulo, passo: w.sintese.proximosPassos[0]?.passo ?? w.decisoes[0]?.decisao ?? null, funcao: w.sintese.proximosPassos[0]?.funcao ?? w.decisoes[0]?.funcao ?? null })),
    ciclo: ['implementar (agente)', 'build', 'publicar', 'diagnosticar de novo', 'comparar e gravar o resumo'],
    rodadaFinal: 'depois da wave 5, um novo diagnóstico gera a wave 6 só com os gaps que sobraram',
  };
}

// Before/after comparison per area, used in the review step of every wave. The verdict never comes
// from the executor. With the wave's areas: "pronta" when every one reached its target (the plan's, or
// 80), "avancou" when an area of the wave rose beyond its measured noise and the wave's weighted delta
// is positive, "regrediu" when one fell beyond the noise with a negative weighted delta, or when the
// overall score fell beyond its noise (the wave gained in its areas and lost more in the rest), "parada"
// otherwise. Without areas, the overall score against its noise decides. Areas outside the wave that fell
// beyond their noise come back as side effects; the wave's premises come back confirmed or refuted.
export function compareDiagnoses(antes, depois, { areas: daWave = null, metas = null, premissas = null, ruido = RUIDO_DA_NOTA } = {}) {
  const amostra = compareDiagnosticSamples(antes, depois);
  if (Boolean(antes.analiseContextual) !== Boolean(depois.analiseContextual)) { amostra.comparavel = false; amostra.motivos.push('Protocolo de decisão analítica diferente.'); }
  const limpeza = antes.refinamento === 'limpeza' || depois.refinamento === 'limpeza';
  const clareza = limpeza ? compareClarity(antes, depois) : null;
  if ((antes.refinamento ?? 'evolucao') !== (depois.refinamento ?? 'evolucao')) amostra.motivos.push('Modo de refinamento diferente.');
  if (clareza?.motivos.length) amostra.motivos.push(...clareza.motivos);
  if (amostra.motivos.some((m) => m !== 'Captura legada sem protocolo de cobertura; comparação heurística.')) amostra.comparavel = false;
  const areas = Object.keys(AREAS).map((k) => ({ area: k, titulo: AREAS[k].titulo, antes: antes.areas[k].nota, depois: depois.areas[k].nota, delta: amostra.comparavel && Number.isFinite(antes.areas[k].nota) && Number.isFinite(depois.areas[k].nota) ? depois.areas[k].nota - antes.areas[k].nota : null }));
  const chave = (a) => `${a.area}:${a.gap.replace(/\d+([.,]\d+)?/g, '#')}`;
  const anteriores = new Set(antes.achados.map(chave));
  const alvo = daWave?.length ? daWave : Object.keys(AREAS);
  const delta = amostra.comparavel && Number.isFinite(antes.pontuacao) && Number.isFinite(depois.pontuacao) ? depois.pontuacao - antes.pontuacao : null;
  const analisePendente = depois.analiseContextual || (depois.dadosDecisao && alvo.includes('dados'));
  const metaDe = (k) => (Array.isArray(metas) ? metas.find((m) => m.area === k)?.meta : metas?.[k]) ?? META;
  const pronta = !analisePendente && alvo.every((k) => depois.areas[k].nota >= metaDe(k)) && !depois.achados.some((a) => alvo.includes(a.area) && a.tipo === 'observacao' && a.severidade >= 2);
  const falhaNova = depois.achados.some((a) => a.tipo === 'observacao' && !anteriores.has(chave(a)));
  // The wave's own movement: weighted delta over its measured areas, each area judged against its noise.
  const daWaveMedidas = daWave?.length ? areas.filter((a) => alvo.includes(a.area) && a.delta != null) : [];
  const somaPesos = daWaveMedidas.reduce((s, a) => s + PESOS_DAS_AREAS[a.area], 0);
  const deltaDaWave = somaPesos ? Number((daWaveMedidas.reduce((s, a) => s + a.delta * PESOS_DAS_AREAS[a.area], 0) / somaPesos).toFixed(1)) : null;
  // Only moves beyond each area's own noise count; a rise and a fall in the same wave are weighed by the
  // area weights, and the motive names both.
  const subiram = daWaveMedidas.filter((a) => a.delta > noiseOf(a.area, ruido));
  const cairam = daWaveMedidas.filter((a) => a.delta < -noiseOf(a.area, ruido));
  const saldo = [...subiram, ...cairam].reduce((s, a) => s + a.delta * PESOS_DAS_AREAS[a.area], 0);
  const colaterais = amostra.comparavel ? areas.filter((a) => !alvo.includes(a.area) && a.delta != null && a.delta < -noiseOf(a.area, ruido)).map((a) => ({ area: a.area, titulo: a.titulo, antes: a.antes, depois: a.depois, delta: a.delta })) : [];
  const perdaGeral = delta !== null && delta < -ruido.geral;
  // Without areas, or when none of the wave's areas has a score on both sides, the overall score decides.
  const pelaGeral = !daWaveMedidas.length;
  // A wave that reaches its targets while the site as a whole loses beyond the noise did not finish well.
  const visual = delta === null ? 'inconclusiva' : daWave?.length && perdaGeral ? 'regrediu' : pronta ? 'pronta'
    : pelaGeral ? delta > ruido.geral ? 'avancou' : perdaGeral ? 'regrediu' : 'parada'
      : subiram.length && !cairam.length ? 'avancou' : cairam.length && !subiram.length ? 'regrediu'
        : subiram.length ? saldo > 0 ? 'avancou' : 'regrediu' : 'parada';
  const sinal = (n) => `${n > 0 ? '+' : ''}${virgula(n)}`;
  const listar = (xs) => xs.map((a) => `${a.titulo} ${sinal(a.delta)} (ruído ${noiseOf(a.area, ruido)})`).join(', ');
  const motivoVeredito = delta === null || limpeza || visual === 'pronta' ? null
    : visual === 'regrediu' && perdaGeral && deltaDaWave > 0 ? `as áreas da wave subiram (${sinal(deltaDaWave)} ponderado), mas a nota geral caiu ${-delta}: ${colaterais.map((c) => `${c.titulo} ${c.delta}`).join(', ') || 'perda espalhada'}`
      : daWave?.length && pelaGeral ? `nenhuma área da wave tem nota nos dois diagnósticos; veredito pela nota geral (${sinal(delta)}, ruído ${ruido.geral})`
        : subiram.length && cairam.length ? `subiu além do ruído: ${listar(subiram)}; caiu além do ruído: ${listar(cairam)}`
          : visual === 'regrediu' && cairam.length ? `caiu além do ruído: ${listar(cairam)}`
            : visual === 'parada' ? `nenhuma área ${daWave?.length ? 'da wave ' : ''}passou do ruído medido (${daWave?.length ? alvo.map((k) => `${AREAS[k].titulo} ${noiseOf(k, ruido)}`).join(', ') : `nota geral ${ruido.geral}`})`
              : null;
  return {
    antes: antes.pontuacao,
    depois: depois.pontuacao,
    delta,
    deltaDaWave,
    veredito: !amostra.comparavel ? 'inconclusiva' : limpeza ? falhaNova ? 'regrediu' : clareza.veredito : visual,
    ...(motivoVeredito ? { motivoVeredito } : {}),
    criterio: limpeza ? 'clareza-e-preservacao' : 'potencia-visual',
    ...(clareza ? { clareza } : {}),
    ...(analisePendente ? { analise: 'Comparação visual; contratos, consulta de origem e tarefa gerencial ainda exigem prova. Não é validação estatística.' } : {}),
    amostra,
    ruido: { geral: ruido.geral, area: ruido.area, porArea: ruido.porArea ?? {} },
    colaterais,
    premissas: amostra.comparavel && !limpeza ? checkPremises(premissas, antes, depois, { ruido }) : null,
    areasDaWave: alvo,
    areas,
    resolvidos: amostra.comparavel ? antes.achados.filter((a) => depois.areas[a.area]?.nota != null && !depois.achados.some((b) => chave(b) === chave(a))).map((a) => a.gap) : [],
    novos: amostra.comparavel ? depois.achados.filter((a) => !anteriores.has(chave(a))).map((a) => a.gap) : [],
  };
}

// A bet of a wave that did not hold (the area stayed within the noise) comes back to the final round as
// a finding that asks for another approach instead of repeating the same functions.
export function refutedPremiseToFinding(r) {
  const tentadas = (r.funcoes ?? []).filter(Boolean).slice(0, 4);
  return {
    area: r.area, dominio: AREAS[r.area]?.dominio ?? 'qualidade', wave: r.wave, severidade: 2,
    gap: `aposta da wave ${r.wave} em ${r.titulo ?? AREAS[r.area]?.titulo ?? r.area} não se confirmou (esperado +${r.esperado}, medido ${r.medido > 0 ? '+' : ''}${r.medido})`,
    recomendacao: `conferir na página servida se a mudança chegou; se chegou, a causa era outra: trocar de abordagem${tentadas.length ? ` (já tentado: ${tentadas.join(', ')})` : ''}`,
    funcoes: [], esforco: 2, esforcoEstimado: true, fonte: 'premissa', tipo: 'heuristica', confianca: 'inferida', ganho: {}, ganhoGeral: 0,
  };
}

// Final round: whatever is still below the target after wave 5 becomes wave 6. A wave reverted for a
// broken build brings its areas back here, with the lesson beside them; a refuted bet brings its area
// back asking for a different approach.
export function finalRound(inicial, atual, { repo = null, mapa = null, referencias = [], wavesRevertidas = [], premissasRefutadas = [], janela = 28000, taxonomia = loadTaxonomy() } = {}) {
  const limpeza = atual.refinamento === 'limpeza';
  const comparacao = compareReferences(referencias);
  const meta = (k) => metaDaArea(atual.areas[k].nota, comparacao.melhorReferencia[k], { semReferencia: () => META });
  const abaixo = limpeza || atual.analiseContextual ? [] : Object.keys(atual.areas).filter((k) => !(atual.dadosDecisao && k === 'dados') && atual.areas[k].nota < meta(k));
  const revertidos = wavesRevertidas.flatMap((r) => r.areas.map((area) => ({ area, dominio: AREAS[area].dominio, wave: r.wave, severidade: 2, gap: `wave ${r.wave} revertida: ${r.licao}`, recomendacao: `refazer a entrega da wave ${r.wave} em passos menores, com build a cada passo`, funcoes: [], esforco: 4, esforcoEstimado: true, fonte: 'reversao' })));
  const refutadas = limpeza || atual.analiseContextual ? [] : premissasRefutadas.filter((r) => AREAS[r.area] && atual.areas[r.area]?.nota < meta(r.area)).map(refutedPremiseToFinding);
  const achados = [...atual.achados.filter((a) => abaixo.includes(a.area) || a.severidade >= 2), ...revertidos, ...refutadas];
  const dominios = [...new Set(achados.map((a) => a.dominio))];
  if (!dominios.includes('qualidade')) dominios.push('qualidade');
  const sintese = synthesizeFindings(achados, { lacunasDoMapa: limpeza || atual.analiseContextual ? [] : mapa?.lacunas ?? [] });
  const metasPorArea = abaixo.map((a) => ({ area: a, titulo: AREAS[a].titulo, nota: atual.areas[a].nota, melhorReferencia: comparacao.melhorReferencia[a], meta: meta(a) }));
  const areasFinais = [...new Set([...abaixo, ...achados.map((a) => a.area), ...wavesRevertidas.flatMap((r) => r.areas)])].filter((k) => AREAS[k]);
  // The bet covers every measured area the final round works on, the same ones its verdict compares.
  const premissas = premisesForWave({ wave: 6, final: true, areas: areasFinais.filter((k) => Number.isFinite(atual.areas[k]?.nota)), achados, metasPorArea }, atual);
  let w = {
    wave: 6,
    final: true,
    titulo: 'Rodada final: os gaps que sobraram',
    dominios,
    areas: areasFinais,
    achados,
    wavesRevertidas,
    premissasRefutadas,
    premissas,
    modo: premissas?.modo ?? null,
    lacunas: achados,
    sintese,
    proximosPassos: sintese.proximosPassos,
    decisoes: decisoesDaWave(dominios, achados, taxonomia, premissas ? Math.min(4, premissas.limite) : 4),
    carregar: leituraDaWave(dominios, taxonomia, janela),
    entrega: achados.length ? 'cada gap restante resolvido ou registrado com o motivo' : 'polimento: uma ousadia a mais e um enfeite a menos em cada página',
    metas: metasPorArea.map(linhaMeta),
    metasPorArea,
    comparacao: compareDiagnoses(inicial, atual),
    referencias: comparacao,
  };
  if (limpeza) w = cleanupWave(w);
  if (atual.analiseContextual && !limpeza) w = decisionWave(w, atual.dadosDecisao);
  return { ...w, prompt: wavePrompt(w, { url: atual.url, repo, diag: atual, mapa }) };
}

// Prompt of the reviewer, a different agent in read-only mode: it reads the comparison, the gaps of the
// wave's areas and the executor's summary (input, never judgement) and returns advice of up to 20 lines.
export function reviewPrompt(w, { comparacao, diag, resumo = null }) {
  const lacunas = diag.achados.filter((a) => w.areas.includes(a.area));
  return [
    'Você revisa e aconselha; não edite arquivos, não rode build, não faça commit.',
    '',
    `# Revisão da wave ${w.wave}: ${w.titulo}`,
    '',
    `Veredito do diagnóstico: ${comparacao.veredito} (nota geral de ${comparacao.antes} para ${comparacao.depois}, delta ${comparacao.delta > 0 ? '+' : ''}${comparacao.delta}).${comparacao.motivoVeredito ? ` Motivo: ${comparacao.motivoVeredito}.` : ''}`,
    ...comparacao.areas.filter((a) => w.areas.includes(a.area)).map((a) => `- ${a.titulo}: de ${a.antes} para ${a.depois} (${a.delta >= 0 ? '+' : ''}${a.delta})`),
    ...(comparacao.premissas?.linhas?.length ? ['', '## Apostas da wave conferidas', '', ...comparacao.premissas.linhas.map((l) => `- ${l}`)] : []),
    ...(comparacao.colaterais?.length ? ['', '## Efeito fora da wave', '', ...comparacao.colaterais.map((c) => `- ${c.titulo}: de ${c.antes} para ${c.depois} (${c.delta})`)] : []),
    '',
    '## Lacunas das áreas desta wave depois da execução',
    '',
    ...(lacunas.length ? lacunas.map((a) => `- [${'!'.repeat(a.severidade)}] ${a.gap}: ${a.recomendacao}`) : ['- Nenhuma lacuna medida nas áreas desta wave.']),
    '',
    '## Resumo do executor (insumo, não juízo)',
    '',
    resumo?.trim() || 'RESUMO não encontrado no repositório.',
    '',
    '## O que devolver',
    '',
    'Parecer de até 20 linhas: o que a wave entregou de fato, o que ficou pendente e o conselho para a wave seguinte. Não replaneje as metas nem as áreas; aponte, não execute.',
  ].join('\n') + '\n';
}

export function diagnosisToMarkdown(d) {
  const linhas = [
    `# Diagnóstico: ${d.url}`,
    '',
    `Nota geral **${d.pontuacao == null ? 'não medida' : `${d.pontuacao} de 100`}**${d.confianca != null ? ` · confiança da medida ${virgula(d.confianca)}` : ''} · perfil ${d.perfil}${d.perfilAmbiguo ? ` (em dúvida com ${(d.alternativas ?? []).join(', ')})` : ''} · ${d.paginas.length} página(s) · stack ${d.stack.join(', ') || 'não detectada'}`,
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

const host = (u) => { try { return new URL(u).hostname; } catch { return u; } };

// RELATORIO-FINAL.md: scores, areas, one line per wave, remaining gaps, next steps and the lessons.
export function finalReportToMarkdown(r) {
  const sinal = (n) => n == null ? 'não comparável' : `${n > 0 ? '+' : ''}${n}`;
  const h = r.historico ?? [];
  return [
    `# Relatório final: ${r.url}`,
    '',
    `Nota inicial **${r.inicial ?? 'não medida'}** · nota final **${r.final ?? 'não medida'}** · delta ${sinal(r.comparacao.delta)} · veredito geral ${r.comparacao.veredito} · modo de publicação ${r.modo}${r.executado ? '' : ' (ensaio: nada rodou)'}`,
    ...(r.comparacao.clareza ? [`Critério: clareza e preservação; nota visual secundária. Sinais: ${r.comparacao.clareza.sinaisAntes} → ${r.comparacao.clareza.sinaisDepois}. ${r.comparacao.clareza.limite}`] : []),
    ...(r.dadosDecisao ? ['', decisionDataToMarkdown(r.dadosDecisao, { wave: 5 })] : []),
    ...(r.comparacao.amostra?.motivos?.length ? r.comparacao.amostra.motivos.map((m) => `- Comparação: ${m}`) : []),
    ...(r.comparacao.analise ? [r.comparacao.analise] : []),
    `Build: ${r.comandos?.build ?? 'não encontrado'} (${r.buildOrigem ?? 'nenhum'}) · publicar: ${r.comandos?.publicar ?? 'não encontrado'} (${r.publicarOrigem ?? 'nenhum'}) · semente ${r.semente}, ousadia ${r.ousadia}`,
    '',
    '## Áreas',
    '',
    '| Área | Inicial | Final | Delta |',
    '|---|---|---|---|',
    ...r.comparacao.areas.map((a) => `| ${a.titulo} | ${a.antes ?? 'não medida'} | ${a.depois ?? 'não medida'} | ${sinal(a.delta)} |`),
    '',
    '## Waves',
    '',
    '| Wave | Etapa | Veredito | Decisões | Arquivos tocados | O que não funcionou |',
    '|---|---|---|---|---|---|',
    ...h.map((x) => `| ${x.wave} | ${x.titulo} | ${x.revisao?.veredito ?? x.medida ?? (r.executado ? '-' : 'ensaio')}${x.revertido ? ' (revertida)' : ''}${x.revisao?.premissas?.apostas?.length ? ` · apostas: ${x.revisao.premissas.medidas ? `${x.revisao.premissas.confirmadas} de ${x.revisao.premissas.medidas} medidas confirmadas` : 'sem medida'}` : ''}${x.revisao?.colaterais?.length ? ` · efeito fora da wave: ${x.revisao.colaterais.map((c) => `${c.titulo} ${c.delta}`).join(', ')}` : ''}${x.aviso ? ` · ${x.aviso}` : ''} | ${x.resumo?.decisoes ?? '-'} | ${x.resumo?.arquivos ?? '-'} | ${x.resumo?.naoFuncionou?.join('; ') || '-'} |`),
    '',
    '## Lacunas',
    '',
    ...(r.lacunas?.length ? r.lacunas.map((a) => linhaAchado(a)) : ['- Nenhuma lacuna restante.']),
    '',
    '## Próximos passos recomendados',
    '',
    ...(r.proximosPassos?.length ? r.proximosPassos.map(linhaPasso) : ['- Conferir cobertura e tarefas preservadas antes de encerrar.']),
    ...(r.licoesRepetidas?.length ? ['', '## Lições que se repetiram', '', ...r.licoesRepetidas.map((l) => `- ${lessonLine(l)}`)] : []),
    ...(r.licoes?.length ? ['', '## Lições deste site', '', ...r.licoes.slice(0, 10).map((l) => `- ${lessonLine(l)}`)] : []),
    ...(r.poda ? ['', `Poda de capturas: ${r.poda.arquivos} arquivo(s) e ${r.poda.mb} MB removidos (PNG e JPG com mais de 10 dias ou acima do teto de 200 MB).`] : []),
    ...(r.vistoria ? ['', inspectionToMarkdown(r.vistoria)] : []),
    ...(r.promptContinuacao ? ['', r.promptContinuacao] : []),
    '',
  ].join('\n');
}

export function evolutionToMarkdown(p) {
  const refs = p.comparacao?.referencias ?? [];
  return [
    `# Plano de evolução: ${p.url}`,
    '',
    `Nota inicial ${p.pontuacaoInicial}${p.confianca != null ? ` (confiança da medida ${virgula(p.confianca)})` : ''} · perfil ${p.perfil} · ciclo de cada wave: ${p.ciclo.join(' > ')}`,
    '',
    ...(p.premissas?.length ? [
      '## Premissas das waves',
      '',
      `Modo pela confiança da medida e pelo déficit até as metas; aposta em pontos da nota geral pela fórmula do diagnóstico; ruído medido: ${p.ruido.geral} ponto(s) na nota geral, ${Object.entries(p.ruido.porArea ?? {}).map(([k, v]) => `${AREAS[k]?.titulo ?? k} ${v}`).join(', ')} e ${p.ruido.area} nas demais áreas.`,
      '',
      '| Wave | Modo | Confiança | Déficit até a meta | Aposta na nota geral | Ganho fora da wave | Não deixar cair |',
      '|---|---|---|---|---|---|---|',
      ...p.premissas.map((x) => `| ${x.wave} | ${x.modo} | ${virgula(x.confianca)} | ${x.deficit == null ? 'não medido' : virgula(x.deficit)} | +${virgula(x.ganhoGeral)} | ${x.foraDaWave.map((f) => `${f.titulo} +${f.ganho}`).join(', ') || '-'} | ${x.guardas.map((g) => AREAS[g]?.titulo ?? g).join(', ') || '-'} |`),
      '',
    ] : []),
    '## Lacunas',
    '',
    ...p.lacunas.porWave.map((w) => `- Wave ${w.wave} (${w.titulo}): ${w.lacunas} lacuna(s), ${w.graves} grave(s)${w.causas.length ? ` · causas: ${w.causas.join(', ')}` : ''}`),
    ...(p.lacunas.repositorio.length ? [`- Repositório: ${p.lacunas.repositorio.length} lacuna(s) do mapa (${p.lacunas.repositorio.slice(0, 3).join('; ')}${p.lacunas.repositorio.length > 3 ? '; e mais' : ''})`] : []),
    '',
    '## Próximos passos recomendados',
    '',
    ...p.proximosPassos.map((s) => `${s.wave}. Wave ${s.wave} (${s.titulo}): ${s.passo ?? 'aprofundar a ousadia das decisões'}${s.funcao ? ` — \`${s.funcao}\`` : ''}`),
    '6. Rodada final: novo diagnóstico gera a wave 6 só com o que sobrou',
    '',
    ...(refs.length ? [
      '## Você e as referências',
      '',
      `| Área | Você | ${refs.map((r) => host(r.url)).join(' | ')} | Meta |`,
      `|---|---|${refs.map(() => '---').join('|')}|---|`,
      ...Object.keys(AREAS).map((k) => `| ${AREAS[k].titulo} | ${p.waves.flatMap((w) => w.metasPorArea).find((m) => m.area === k)?.nota ?? '-'} | ${refs.map((r) => r.areas[k] ?? '-').join(' | ')} | ${p.metas[k]} |`),
      '',
    ] : []),
    '| Wave | Etapa | Gaps | Decisões | Leitura |',
    '|---|---|---|---|---|',
    ...p.waves.map((w) => `| ${w.wave} | ${w.titulo} | ${w.achados.length} | ${w.decisoes.length} | ${w.carregar.tokens.toLocaleString('pt-BR')} tokens |`),
    `| 6 | Rodada final | gerada pelo novo diagnóstico | | |`,
    '',
    ...p.waves.flatMap((w) => [w.prompt, '---', '']),
  ].join('\n');
}
