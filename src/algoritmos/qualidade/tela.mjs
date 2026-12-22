// Rendered-screen audit: scores what the browser actually painted (computed colors, type scale,
// depth, running animations, canvas and WebGL, numbers on screen, frame rate) instead of the source
// code. Input comes from src/adaptadores/navegador.mjs; the function is pure and never blocks.
import { hexToOklab, parseCssColor } from '../fundamentos/cor.mjs';
import { FAIXAS } from './referencias.mjs';
import { scoreVisualCoverage } from '../dados/visuais.mjs';
import { scoreNavigation } from '../layout/navegabilidade.mjs';
import { techniquesOnScreen, compareTechniques } from '../fundamentos/assinatura.mjs';

// Computed color (hex, rgb(), oklch(), oklab(), color(srgb|display-p3 ...)) to hex; null when
// transparent or unreadable. Chromium keeps oklch computed as oklch, so reading only rgb zeroed the
// color axis of every page that follows vividPalette.
const rgbParaHex = (cor) => {
  const c = parseCssColor(cor);
  return !c || c.alfa === 0 ? null : c.hex;
};

// Chroma in OKLab of a computed color; null when transparent or unreadable.
export function chromaOf(corComputada) {
  const hex = rgbParaHex(corComputada);
  if (!hex) return null;
  const [, a, b] = hexToOklab(hex);
  return Math.hypot(a, b);
}

// Page profile: a reading page (long text, many sections) is judged by the references' ranges for
// reading; a hero piece (landing, product) keeps the exuberant ranges. Explicit `perfil` wins.
export function pageProfile(m) {
  const c = m.composicao ?? {};
  if ((c.palavras ?? 0) > 2500 || (c.secoes ?? 0) > 8 || (m.alturaPagina ?? 0) > 20000) return 'leitura';
  return 'heroi';
}

// Composition score, 0 (broken) to 1 (clean), from the composition block of MEDIR: overlapping
// siblings, headings wrapping past two lines, justified or hyphenated paragraphs, system fonts,
// clipped text, page length per section against the references, paragraph size and measure, media
// and legibility. Each entry carries the message that becomes a problem on the audit.
export function scoreComposition(m, { perfil = pageProfile(m), faixas = FAIXAS } = {}) {
  const c = m.composicao;
  if (!c) return { pontos: 1, problemas: [], penalidades: {}, medido: false };
  const problemas = [];
  // What each problem takes off the axis, by key: the diagnosis turns it into the points a fix gives back.
  const penalidades = {};
  let perda = 0;
  const pena = (valor, msg, chave) => { perda += valor; problemas.push(msg); penalidades[chave] = Number(((penalidades[chave] ?? 0) + valor).toFixed(3)); };
  if (c.sobrepostos > 0) pena(Math.min(0.35, 0.15 + c.sobrepostos * 0.02), `${c.sobrepostos} par(es) de elementos sobrepostos: grade quebrada ou grid-area sem casar com o CSS gerado (bentoHtml garante o contrato)`, 'sobrepostos');
  const razaoLongos = c.titulos ? c.titulosLongos / c.titulos : 0;
  if (razaoLongos > 0.25) pena(Math.min(0.25, razaoLongos * 0.3), `${c.titulosLongos} de ${c.titulos} títulos passam de 2 linhas: título grande demais para a coluna (displayScale pela coluna, tipo leitura)`, 'titulosLongos');
  // Owner's rule (12/11/2026): every improved page justifies its paragraphs, so reading keeps a
  // regular rhythm. The penalty falls on paragraphs left ragged; hyphenation goes with justify.
  const razaoJust = c.paragrafos ? c.justificados / c.paragrafos : 1;
  if (c.paragrafos >= 3 && razaoJust < 0.7) pena(0.1, `${c.paragrafos - c.justificados} de ${c.paragrafos} parágrafos sem justificar: text-align: justify com hyphens: auto e lang no html, para leitura regular (regra do dono)`, 'justificados');
  if (c.fonteDeSistema) pena(0.15, `só fonte de sistema na tela (${c.familiaTitulo ?? c.familiaTexto}): fonte de marca para títulos e texto (fontPairing)`, 'fonteDeSistema');
  if (c.textoCortado > 0) pena(Math.min(0.1, c.textoCortado * 0.03), `${c.textoCortado} bloco(s) de texto cortados por overflow`, 'textoCortado');
  if (c.blocosRolando > 3) pena(0.05, `${c.blocosRolando} blocos rolando na horizontal: código e tabelas largos demais para a coluna`, 'blocosRolando');
  const altura = m.alturaPagina ?? 0;
  // The same content is about 1.6 times taller in a 390 px column; the wall threshold follows the width.
  const fatorLargura = (m.largura ?? 1440) < 600 ? 1.6 : 1;
  if (altura > faixas.alturaPx[1] * (perfil === 'leitura' ? 1.5 : 1) * fatorLargura) pena(Math.min(0.2, 0.05 + altura / 100000), `página de ${Math.round(altura / 1000)} mil px: as referências ficam entre ${Math.round(faixas.alturaPx[0] / 1000)} e ${Math.round(faixas.alturaPx[1] / 1000)} mil px; corte seções e tabelas, uma ideia por tela`, 'altura');
  if (c.secoes > faixas.secoes[1] * 1.3) pena(0.08, `${c.secoes} seções: as referências têm de ${faixas.secoes[0]} a ${faixas.secoes[1]}`, 'secoes');
  if (c.paragrafoPx && (c.paragrafoPx < faixas.pPx[0] || c.paragrafoPx > faixas.pPx[1] + 2)) pena(0.05, `parágrafo de ${Math.round(c.paragrafoPx)} px: faixa das referências de ${faixas.pPx[0]} a ${faixas.pPx[1]} px`, 'paragrafoPx');
  if (c.medidaMedianaPx && c.medidaMedianaPx > faixas.pMedidaPx[1] + 60) pena(0.05, `medida de linha de ${c.medidaMedianaPx} px: acima de ${faixas.pMedidaPx[1]} px cansa a leitura`, 'medida');
  // Owner's rule (12/11/2026): a visual element in every section (dados/visuais.mjs). When the capture
  // measured the coverage, it replaces the old "no media at all" check.
  const visual = scoreVisualCoverage(c);
  if (visual.medido) { for (const pr of visual.problemas) pena(pr.includes('seções sem elemento visual') ? 0.12 : 0.04, pr, pr.includes('seções sem elemento visual') ? 'visualSecoes' : pr.includes('ícones') ? 'visualIcones' : 'visualGraficos'); }
  else if ((c.midiaVisivel ?? 0) < 1 && (c.palavras ?? 0) > 600) pena(0.1, 'nenhuma imagem, vídeo, canvas ou SVG grande na tela: só texto; as referências mostram produto, foto ou cena', 'semMidia');
  if ((c.contrasteBaixo ?? 0) > 5) pena(0.08, `${c.contrasteBaixo} textos quase da cor do fundo: ilegíveis como design, não como norma`, 'contraste');
  return { pontos: Number(Math.max(0, 1 - perda).toFixed(2)), problemas, penalidades, medido: true, perfil };
}

// Signature of motion on screen (guide 44): the techniques of the vanguard references that the
// `tecnicas` block of MEDIR detects. Half the axis is having one signature (fixed WebGL scene, Rive,
// video, pinned narrative, scroll theme, brutal type); the other half is up to four supports.
export function scoreSignature(m, { perfil = pageProfile(m) } = {}) {
  if (!m.tecnicas) return { pontos: 0, presentes: [], assinaturas: [], apoios: [], faltam: [], medido: false };
  const fontes = (m.fontesPx ?? []).filter((x) => x > 0);
  const presentes = techniquesOnScreen(m.tecnicas, { maiorFontePx: fontes.length ? Math.max(...fontes) : 0, transform3d: m.transform3d ?? 0, perfil });
  const c = compareTechniques(presentes, { perfil: perfil === 'leitura' ? 'leitura' : 'landing', ousadia: 3 });
  const pontos = Math.min(1, (c.temAssinatura ? 0.5 : 0) + Math.min(1, c.apoios.length / 4) * 0.5);
  return { pontos: Number(pontos.toFixed(2)), presentes, assinaturas: c.assinaturas, apoios: c.apoios, faltam: c.ausentes.slice(0, 4), medido: true };
}

// Rendered metrics shape (all optional): { largura, cores: [{ cor, area }], fontesPx: [n],
// sombras, vidros, transform3d, animacoes, scrollTimeline, viewTransition, canvas, webgl,
// numerosVisiveis, overflowHorizontal, textoMenorPx, textoMenorPxFora, fps, alturaPagina, composicao }.
// Weights follow the profile: a reading page is judged mostly by composition and type; a hero
// piece keeps color, motion and rich rendering in front, with composition as the gate that
// catches a broken grid or a wall of text. Returns `problemas` (they cost 5 points each) and
// `avisos` (what the host's chrome shows and the page cannot fix; they cost nothing).
// `naoMedidas` lists the terms this capture lacks (older formula); `ignorar` leaves terms out of the
// account, so a comparison drops from both sides what one side did not measure.
export function auditRenderedExuberance(m, { alvo = 60, perfil = pageProfile(m), faixas = FAIXAS, ignorar = [] } = {}) {
  const naoMedidas = m.animacoesEmEstado === undefined ? ['animacoesEmEstado'] : [];
  const emEstado = ignorar.includes('animacoesEmEstado') ? 0 : m.animacoesEmEstado ?? 0;
  const cores = (m.cores ?? []).map((c) => ({ ...c, croma: chromaOf(c.cor) })).filter((c) => c.croma !== null);
  const area = cores.reduce((s, c) => s + (c.area ?? 1), 0) || 1;
  // Reading pages carry color on tinted surfaces (chroma 0.08 to 0.12 over large areas); hero pieces
  // keep the vivid bar at 0.12.
  const vivas = cores.filter((c) => c.croma >= (perfil === 'leitura' ? 0.08 : 0.12));
  const areaViva = vivas.reduce((s, c) => s + (c.area ?? 1), 0) / area;
  const matizesVivos = new Set(vivas.map((c) => {
    const hex = rgbParaHex(c.cor);
    const [, a, b] = hexToOklab(hex);
    return Math.round(((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 / 30);
  })).size;
  const fontes = (m.fontesPx ?? []).filter((x) => x > 0);
  const maior = fontes.length ? Math.max(...fontes) : 0;
  const menor = fontes.length ? Math.min(...fontes) : 0;
  const razaoEscala = menor ? maior / menor : 0;
  const leitura = perfil === 'leitura';
  // Reading pages: a 64 px title is full score (the references' top) and past 110 px it hurts.
  // Under 600 px the references' ranges were measured at 1440 px, so the title target shrinks:
  // 40 px for reading (36 to 40 px is right on a phone) and 72 px for a hero piece.
  const movel = (m.largura ?? 1440) < 600;
  const alvoTitulo = leitura ? faixas.h1Px[1] * (movel ? 0.625 : 1) : movel ? 72 : 120;
  const escala = leitura ? Math.min(1, maior / alvoTitulo) * (maior > 110 ? 0.5 : 1) : Math.min(1, Math.max(maior / alvoTitulo, razaoEscala / 8));
  const composicao = scoreComposition(m, { perfil, faixas });
  const assinatura = scoreSignature(m, { perfil });
  const sinaisDeMovimento = [m.scrollTimeline, m.viewTransition, m.amostraDeMovimento?.mudaram > 0].filter(Boolean).length;
  // Navigation, menus and buttons (layout/navegabilidade.mjs), measured by MEDIR in `navegacao`.
  const navegacao = m.navegacao ? scoreNavigation(m.navegacao, { perfil: leitura ? 'leitura' : 'landing', largura: m.largura }) : null;

  const eixos = {
    cor: Math.min(1, matizesVivos / 3 * 0.6 + Math.min(1, areaViva / (leitura ? 0.12 : 0.25)) * 0.4),
    escala,
    profundidade: Math.min(1, ((m.sombras ?? 0) + 2 * (m.vidros ?? 0) + 2 * (m.transform3d ?? 0)) / 8),
    movimento: Math.min(1, ((m.animacoes ?? 0) + emEstado + 3 * sinaisDeMovimento) / 6),
    densidade: Math.min(1, (m.numerosVisiveis ?? 0) / 30),
    'render-rico': Math.min(1, ((m.canvas ?? 0) + 2 * (m.webgl ?? 0)) / 2),
    composicao: composicao.pontos,
    ...(assinatura.medido ? { assinatura: assinatura.pontos } : {}),
    ...(navegacao?.medido ? { navegacao: navegacao.pontos } : {}),
  };
  // The signature axis only enters when the capture measured the techniques; the other weights sum
  // 100, so a capture without that block scores exactly as before.
  const PESOS = leitura
    ? { cor: 12, escala: 10, profundidade: 8, movimento: 10, densidade: 2, 'render-rico': 2, composicao: 56, assinatura: 6, navegacao: 8 }
    : { cor: 18, escala: 14, profundidade: 12, movimento: 14, densidade: 8, 'render-rico': 8, composicao: 26, assinatura: 12, navegacao: 8 };
  const somaPesos = Object.keys(eixos).reduce((s, k) => s + PESOS[k], 0);
  let pontuacao = (Object.entries(eixos).reduce((s, [k, v]) => s + v * PESOS[k], 0) / somaPesos) * 100;

  // `textoMenorPx` comes from inside <main>; the host's header or footer (`textoMenorPxFora`) is out
  // of the page author's reach, so it is a warning, never a problem.
  const problemas = [...composicao.problemas];
  const avisos = [];
  if (m.overflowHorizontal) problemas.push(`rolagem horizontal em ${m.largura} px: algo passa da largura da tela`);
  if (m.textoMenorPx && m.textoMenorPx < 12) problemas.push(`texto de ${m.textoMenorPx} px na tela: suba para 12 px ou mais`);
  if (m.textoMenorPxFora && m.textoMenorPxFora < 12) avisos.push(`cabeçalho ou rodapé do host com texto de ${m.textoMenorPxFora} px: fora do alcance da página`);
  if (m.fps && m.fps < 50) problemas.push(`${Math.round(m.fps)} quadros por segundo: alivie a cena (tier base, menos efeitos ou carregamento sob demanda)`);
  pontuacao = Math.max(0, Math.round(pontuacao - (problemas.length - composicao.problemas.length) * 5));

  const faixaTitulo = movel ? `${Math.round(alvoTitulo * 0.9)} a ${Math.round(alvoTitulo)} px em ${m.largura} px` : `${faixas.h1Px[0]} a ${faixas.h1Px[1]} px`;
  const SUGESTOES = {
    cor: leitura ? 'a tela renderizada quase não tem cor: superfícies alternadas por seção (sectionSurfaces: base, tingida, invertida e malha no herói) e um acento da vividPalette em títulos e botões' : 'a tela renderizada tem pouca cor viva: leve acentos da vividPalette a pelo menos 25% da área visível',
    escala: leitura ? `título principal fora da faixa das referências (${faixaTitulo}): displayScale com tipo leitura` : `o maior texto da tela está pequeno: herói de ${movel ? '72 a 100' : '120 a 168'} px (displayScale)`,
    profundidade: 'a tela está chapada: sombra colorida, vidro com backdrop-filter ou perspectiva 3D',
    movimento: 'nada se move na tela: assinatura com mola, revelação por rolagem ou View Transitions',
    densidade: 'poucos números visíveis: KPI com denominador e sparkline',
    'render-rico': 'nenhum canvas ou WebGL: um gráfico em canvas ou uma cena leve dá profundidade técnica',
    navegacao: `navegação, menus e botões abaixo do esperado: ${(navegacao?.problemas ?? []).slice(0, 2).join('; ') || 'faltam ' + (navegacao?.faltam ?? []).slice(0, 3).map((f) => f.nome).join(', ')} (navigationPlan, rodada a rodada)`,
    composicao: 'a composição falha antes da cor: resolva os problemas listados (sobreposição, títulos longos, parágrafo sem justificar, fonte de sistema, página-muro) e meça de novo',
    assinatura: assinatura.assinaturas.length
      ? 'assinatura sem apoio: duas a quatro técnicas das referências de vanguarda (fonte variável em movimento, transição de página, letreiro, máscaras), por signaturePlan'
      : `sem assinatura de movimento na tela; as referências de vanguarda usam ${assinatura.faltam.map((f) => `${f.nome} (${f.usoNasReferencias} refs)`).join(', ') || 'cena fixa, Rive, vídeo ou narrativa fixa'}: signaturePlan escolhe uma pelo perfil e pela ousadia`,
  };
  const sugestoes = Object.entries(eixos).filter(([, v]) => v < 0.5).sort((a, b) => a[1] - b[1]).map(([k]) => SUGESTOES[k]);
  const nivel = pontuacao >= 80 ? 'exuberante' : pontuacao >= alvo ? 'potente' : pontuacao >= 35 ? 'morno' : 'tímido';
  return { naoMedidas, largura: m.largura, perfil, pontuacao, nivel, eixos: Object.fromEntries(Object.entries(eixos).map(([k, v]) => [k, Number(v.toFixed(2))])), problemas, avisos, sugestoes, assinatura: assinatura.medido ? { medido: true, presentes: assinatura.presentes, assinaturas: assinatura.assinaturas, apoios: assinatura.apoios, faltam: assinatura.faltam } : { medido: false }, navegacao: navegacao?.medido ? { medido: true, pontos: navegacao.pontos, presentes: navegacao.presentes, faltam: navegacao.faltam, problemas: navegacao.problemas } : { medido: false } };
}

// Interactive states (src/adaptadores/site.mjs, captureStates): each entry is
// { estado, alvo, metricas, detalhes } measured with MEDIR after the action. Scores every state
// against the resting metrics: new vivid color (max chroma among colors that appeared), scale
// (largest font), depth (shadows, glass, 3D) and whether a transition or transform was running.
const profundidadeDe = (m) => (m.sombras ?? 0) + 2 * (m.vidros ?? 0) + 2 * (m.transform3d ?? 0);
const maiorFonte = (m) => Math.max(0, ...(m.fontesPx ?? []).filter((x) => x > 0));
const PONTEIRO = /^hover/;

export function scoreStates(estados, repouso) {
  const lista = Array.isArray(estados) ? estados : estados?.estados ?? [];
  const base = repouso ?? (Array.isArray(estados) ? null : estados?.repouso) ?? {};
  const coresBase = new Set((base.cores ?? []).map((c) => c.cor));
  const pontuados = [];
  for (const e of lista) {
    const m = e?.metricas;
    if (!m) continue;
    const novas = (m.cores ?? []).filter((c) => !coresBase.has(c.cor));
    const deltaCor = Number(Math.max(0, ...novas.map((c) => chromaOf(c.cor) ?? 0)).toFixed(3));
    const deltaEscala = Number((maiorFonte(m) - maiorFonte(base)).toFixed(1));
    const deltaProfundidade = profundidadeDe(m) - profundidadeDe(base);
    const deltaTransform = (m.transformados ?? 0) - (base.transformados ?? 0);
    const animou = (m.animacoesEmCurso ?? 0) > (base.animacoes ?? 0) || deltaTransform > 0;
    const reage = novas.length > 0 || deltaEscala > 0 || deltaProfundidade > 0 || animou;
    pontuados.push({ estado: e.estado, alvo: e.alvo ?? null, deltaCor, deltaEscala, deltaProfundidade, deltaTransform, coresNovas: novas.length, animou, reage, detalhes: e.detalhes ?? {} });
  }
  const porNome = (nome) => pontuados.find((p) => p.estado === nome);
  const ponteiro = pontuados.filter((p) => PONTEIRO.test(p.estado));
  const menu = porNome('menu');
  const tema = porNome('tema-escuro');
  const modal = porNome('modal');
  const foco = porNome('foco');

  const sugestoes = [];
  for (const p of ponteiro) {
    const nome = p.estado === 'hover-botao' ? 'o botão' : 'o cartão';
    if (!p.reage) sugestoes.push(p.estado === 'hover-botao' ? 'o botão não reage ao ponteiro: mola em transform e sombra colorida no hover' : 'o cartão não reage ao ponteiro: elevação com sombra colorida, leve escala e borda que acende no hover');
    else if (!p.animou) sugestoes.push(`${nome} muda no hover sem transição: transition em transform, box-shadow e background com mola de 200 a 300 ms`);
    else if (p.deltaCor < 0.05 && p.deltaProfundidade <= 0) sugestoes.push(`${nome} reage ao ponteiro só em cinza: cor viva da paleta e sombra colorida no hover`);
  }
  if (menu && !(menu.detalhes.aberto ?? menu.reage)) sugestoes.push('o menu não abre em 390 px: gaveta com mola, fundo em vidro e itens em escala grande');
  if (menu && (menu.detalhes.aberto ?? menu.reage) && !menu.animou) sugestoes.push('o menu abre sem movimento: entrada com mola em transform e desfoque do fundo');
  if (foco && !foco.reage) sugestoes.push('o foco não muda nada na tela: anel de foco na cor de acento com brilho, nunca o azul padrão do navegador');
  if (tema && !(tema.detalhes.mudou ?? tema.reage)) sugestoes.push('a tela ignora o tema escuro: superfícies e texto reatribuídos em [data-theme=dark] e prefers-color-scheme, tokens em OKLCH');
  if (modal && !(modal.detalhes.aberto ?? modal.reage)) sugestoes.push('o gatilho de modal não abre nada: dialog com fundo desfocado (backdrop-filter), entrada com mola e sombra profunda');
  if (modal && (modal.detalhes.aberto ?? modal.reage) && modal.deltaProfundidade <= 0) sugestoes.push('o modal abre chapado: backdrop com desfoque, sombra colorida profunda e escala de entrada');

  const resumo = {
    medidos: pontuados.map((p) => p.estado),
    reagemAoPonteiro: ponteiro.filter((p) => p.reage).length,
    menuAbre: !!(menu && (menu.detalhes.aberto ?? menu.reage)),
    temaEscuro: !!(tema && (tema.detalhes.mudou ?? tema.reage)),
    modalAbre: !!(modal && (modal.detalhes.aberto ?? modal.reage)),
    focoVisivel: !!(foco && foco.reage),
    sugestoes,
  };
  return { estados: pontuados, resumo };
}

// Folds what the states showed into the resting metrics, so auditRenderedExuberance (unchanged)
// sees it in the movimento and profundidade axes: every pointer state that reacts adds one running
// animation, every state with a transition in flight adds another, and depth that appeared (shadow,
// glass or 3D) is added to sombras. Returns a new object; the input is not mutated.
export function mergeStatesIntoMetrics(metricasRepouso, estadosPontuados) {
  const lista = Array.isArray(estadosPontuados) ? estadosPontuados : estadosPontuados?.estados ?? [];
  const m = metricasRepouso ?? {};
  const reagemAoPonteiro = lista.filter((e) => PONTEIRO.test(e.estado) && e.reage).length;
  const animados = lista.filter((e) => e.animou).length;
  const profundidadeExtra = lista.reduce((s, e) => s + Math.max(0, e.deltaProfundidade ?? 0), 0);
  return {
    ...m,
    animacoes: (m.animacoes ?? 0) + reagemAoPonteiro + animados,
    sombras: (m.sombras ?? 0) + profundidadeExtra,
    estados: { medidos: lista.length, reagemAoPonteiro, animados, profundidadeExtra },
  };
}

// Combines the source audit (auditExuberance) and the rendered audit per width into one verdict.
export function combineAudits(codigo, telas) {
  const media = telas.length ? Math.round(telas.reduce((s, t) => s + t.pontuacao, 0) / telas.length) : null;
  const pontuacao = media === null ? codigo.pontuacao : Math.round(codigo.pontuacao * 0.35 + media * 0.65);
  return {
    pontuacao,
    codigo: codigo.pontuacao,
    telas: telas.map((t) => ({ largura: t.largura, pontuacao: t.pontuacao })),
    sugestoes: [...new Set([...telas.flatMap((t) => [...t.problemas, ...t.sugestoes]), ...codigo.sugestoes])],
    avisos: [...new Set(telas.flatMap((t) => t.avisos ?? []))],
  };
}
