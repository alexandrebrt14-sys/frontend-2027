// Derived pieces from the "NotebookLM: criar conteúdo" course: infographic prompt limits, feed
// legibility, carousel pages and infographic slicing, social and cover sizes, caption reading speed,
// clip scoring, contact sheet and responsive image widths.

// Infographic prompt limits (chapter 15): up to 5 blocks, labels up to 12 words, title up to 7 words,
// one third of the area left as breathing room.
export const LIMITES_INFOGRAFICO = { blocos: 5, palavrasRotulo: 12, palavrasTitulo: 7, respiro: 1 / 3 };

export function checkInfographic({ titulo = '', blocos = [] }) {
  const sugestoes = [];
  const contar = (t) => t.trim().split(/\s+/).filter(Boolean).length;
  if (contar(titulo) > LIMITES_INFOGRAFICO.palavrasTitulo) sugestoes.push(`Título com ${contar(titulo)} palavras; o teto é ${LIMITES_INFOGRAFICO.palavrasTitulo}.`);
  if (blocos.length > LIMITES_INFOGRAFICO.blocos) sugestoes.push(`${blocos.length} blocos; o teto é ${LIMITES_INFOGRAFICO.blocos}.`);
  blocos.forEach((b, i) => {
    if (contar(b) > LIMITES_INFOGRAFICO.palavrasRotulo) sugestoes.push(`Rótulo ${i + 1} com ${contar(b)} palavras; o teto é ${LIMITES_INFOGRAFICO.palavrasRotulo}.`);
  });
  return { ok: !sugestoes.length, sugestoes };
}

// Feed legibility (chapters 15 and 27): a 1080 px piece shows at about 430 px in the feed, and text
// needs at least 11 px there, so the minimum font on the 1080 canvas is about 28 px.
export function minFontForFeed({ larguraPeca = 1080, larguraFeed = 430, minimoNoFeedPx = 11 } = {}) {
  return Math.ceil((minimoNoFeedPx * larguraPeca) / larguraFeed);
}

// Carousel (chapter 27): 1080x1080 pages, 5 to 10 pages (warning above 15), 96 px margin,
// 160 px free footer.
export const CARROSSEL = { largura: 1080, altura: 1080, paginasMin: 5, paginasMax: 10, alertaAcima: 15, margem: 96, rodape: 160 };

export function carouselPlan(itens) {
  const n = itens.length + 2;
  const avisos = [];
  if (n < CARROSSEL.paginasMin) avisos.push(`Só ${n} páginas com capa e fecho; o carrossel rende de ${CARROSSEL.paginasMin} a ${CARROSSEL.paginasMax}.`);
  if (n > CARROSSEL.paginasMax) avisos.push(`${n} páginas; acima de ${CARROSSEL.paginasMax} a atenção cai${n > CARROSSEL.alertaAcima ? ', e acima de 15 vale dividir em dois' : ''}.`);
  const area = { x: CARROSSEL.margem, y: CARROSSEL.margem, largura: CARROSSEL.largura - 2 * CARROSSEL.margem, altura: CARROSSEL.altura - CARROSSEL.margem - CARROSSEL.rodape };
  const paginas = [{ tipo: 'capa' }, ...itens.map((t) => ({ tipo: 'conteudo', texto: t })), { tipo: 'fecho' }].map((p, i) => ({ ...p, numero: i + 1, de: n, area }));
  return { paginas, avisos };
}

// Slices a tall infographic into carousel pages (chapter 27): cut only inside text-free bands,
// each slice at least 600 px tall, padded with the background color to the square.
export function sliceInfographic(altura, faixasLivres, { alturaPagina = 1080, minimo = 600 } = {}) {
  const cortes = [0];
  let inicio = 0;
  const livres = [...faixasLivres].sort((a, b) => a[0] - b[0]);
  while (altura - inicio > alturaPagina) {
    const alvo = inicio + alturaPagina;
    const candidatas = livres
      .map(([, b]) => Math.min(b, alvo))
      .filter((y, i) => y >= livres[i][0] && y - inicio >= minimo && y <= alvo);
    const corte = candidatas.length ? Math.max(...candidatas) : alvo;
    cortes.push(corte);
    inicio = corte;
  }
  cortes.push(altura);
  return cortes.slice(0, -1).map((de, i) => ({ de, ate: cortes[i + 1], altura: cortes[i + 1] - de, completar: alturaPagina - (cortes[i + 1] - de) }));
}

// Sizes (chapter 27).
export const TAMANHOS_PECA = {
  'card-social': [1200, 630],
  'capa-podcast': [3000, 3000],
  'capa-youtube': [1280, 720],
  carrossel: [1080, 1080],
  audiograma: [1080, 1920],
  miniatura: [1280, 720],
};

// Caption reading speed (chapter 26): up to 42 characters per line, 2 lines, 1 to 5 s on screen
// and at most 20 characters per second; anything faster or shorter than 1 s goes to manual review.
export function captionCheck(blocos) {
  return blocos.map((b, i) => {
    const seg = (b.fimMs - b.inicioMs) / 1000;
    const linhas = b.texto.split('\n');
    const cps = b.texto.replace(/\n/g, '').length / Math.max(0.001, seg);
    const problemas = [];
    if (linhas.length > 2) problemas.push('mais de 2 linhas');
    if (linhas.some((l) => l.length > 42)) problemas.push('linha acima de 42 caracteres');
    if (seg < 1) problemas.push('menos de 1 s na tela');
    if (seg > 5) problemas.push('mais de 5 s na tela');
    if (cps > 20) problemas.push(`${cps.toFixed(1)} caracteres por segundo`);
    return { bloco: i + 1, cps: Number(cps.toFixed(1)), revisar: problemas.length > 0, problemas };
  });
}

// Burned caption style per format (chapter 26).
export const LEGENDA_QUEIMADA = { '16:9': { fontsize: 16, marginV: 24 }, vertical: { fontsize: 14, marginV: 80 } };

// Clip scoring (chapter 26): 0.4 hook + 0.4 value + 0.2 standalone; keep the best 3 of the candidates,
// windows of 60 to 90 s outside the first 20 s.
export function scoreClips(janelas, { manter = 3 } = {}) {
  return janelas
    .filter((j) => j.inicio >= 20 && j.fim - j.inicio >= 60 && j.fim - j.inicio <= 90)
    .map((j) => ({ ...j, nota: Number((0.4 * j.gancho + 0.4 * j.valor + 0.2 * j.autonomia).toFixed(3)) }))
    .sort((a, b) => b.nota - a.nota)
    .slice(0, manter);
}

// Contact sheet (chapter 26): scene threshold 0.3, 4x3 grid, 320 px frames; poster from second 8.
export const FOLHA_QUADROS = { limiarCena: 0.3, colunas: 4, linhas: 3, larguraQuadro: 320, posterSegundo: 8 };

export function contactSheetFilter(f = FOLHA_QUADROS) {
  return `select='gt(scene,${f.limiarCena})',scale=${f.larguraQuadro}:-2,tile=${f.colunas}x${f.linhas}`;
}

// Vertical or square from 16:9 over a blurred copy of itself, without center crop (chapter 26).
export function blurredBackgroundFilter(largura = 1080, altura = 1920) {
  return `[0:v]scale=${largura}:${altura}:force_original_aspect_ratio=increase,crop=${largura}:${altura},boxblur=20:2[fundo];[0:v]scale=${largura}:-2[frente];[fundo][frente]overlay=(W-w)/2:(H-h)/2`;
}

// Responsive images for the page (chapter 27): lossless WebP for graphics, WebP 82 for photos,
// AVIF 60, widths 480, 960 and 1600; drop any derivative larger than the original.
export const IMAGENS_PAGINA = { larguras: [480, 960, 1600], webpFoto: 82, avif: 60, webpGraficoSemPerda: true };

export function keepDerivatives(original, derivados) {
  return derivados.filter((d) => d.bytes < original.bytes);
}

// Derivation tree (chapters 8 and 31): one main piece, at least two derivatives, each with origin,
// transformation and reviewer. The main format follows the audience habit.
export function mainFormat(habito) {
  return { ouve: 'audio-deep-dive', ve: 'video-explainer', le: 'relatorio-e-cartoes' }[habito] ?? 'video-explainer';
}

export function derivationTree(principal, derivados) {
  const sugestoes = [];
  if (derivados.length < 2) sugestoes.push('Derive pelo menos 2 peças da principal.');
  derivados.forEach((d, i) => {
    for (const campo of ['origem', 'transformacao', 'revisor']) if (!d[campo]) sugestoes.push(`Derivado ${i + 1} sem ${campo}.`);
  });
  return { principal, derivados, ok: !sugestoes.length, sugestoes };
}

// Social copy (chapter 22): three formats times three caption variants, each with hook, context,
// call to action and the same page link.
export const VARIANTES_LEGENDA = ['direta', 'pergunta', 'bastidor'];
export const PARTES_LEGENDA = ['gancho', 'contexto', 'chamada', 'link'];

// Series identity (extension of chapter 23): same grid, type and title animation; only the hue
// changes, 45 degrees apart in OKLCH.
export function seriesHues(n, matizInicial = 285, passo = 45) {
  return Array.from({ length: n }, (_, i) => {
    const h = (matizInicial + passo * i) % 360;
    return { item: i + 1, matiz: h, css: `oklch(0.72 0.19 ${h})` };
  });
}

// Channel sizes beyond the course core (chapters 22 and 31, marked as extension in the guide).
export const TAMANHOS_CANAL = {
  'carrossel-retrato': [1080, 1350],
  card: [1080, 1080],
  vertical: [1080, 1920],
  og: [1200, 630],
  'newsletter-largura': [600, 640],
  'capa-podcast-minima': [1400, 1400],
};

// Deck limits (chapter 14): up to 10 slides, one idea per slide, affirmative title up to 8 words,
// up to 3 bullets of up to 12 words; detail goes to the notes. Reading only the titles must tell the story.
export const LIMITES_DECK = { slides: 10, palavrasTitulo: 8, topicos: 3, palavrasTopico: 12 };
const TITULOS_ROTULO = /^(panorama|visão geral|visao geral|introdução|introducao|contexto|agenda|conclusão|conclusao|resumo|sobre|objetivos?)$/i;

export function checkDeck(slides) {
  const sugestoes = [];
  const contar = (t) => t.trim().split(/\s+/).filter(Boolean).length;
  if (slides.length > LIMITES_DECK.slides) sugestoes.push(`${slides.length} slides; o teto é ${LIMITES_DECK.slides}. Repita o número no início do prompt.`);
  const rotulos = slides.filter((s) => TITULOS_ROTULO.test(s.titulo.trim()));
  if (rotulos.length >= 2) sugestoes.push(`${rotulos.length} títulos de rótulo; troque por títulos afirmativos que contem a história.`);
  slides.forEach((s, i) => {
    if (contar(s.titulo) > LIMITES_DECK.palavrasTitulo) sugestoes.push(`Slide ${i + 1}: título com ${contar(s.titulo)} palavras.`);
    const topicos = s.topicos ?? [];
    if (topicos.length > LIMITES_DECK.topicos) sugestoes.push(`Slide ${i + 1}: ${topicos.length} tópicos; o teto é ${LIMITES_DECK.topicos}.`);
    topicos.forEach((t, k) => {
      if (contar(t) > LIMITES_DECK.palavrasTopico) sugestoes.push(`Slide ${i + 1}, tópico ${k + 1}: ${contar(t)} palavras.`);
    });
  });
  return { ok: !sugestoes.length, sugestoes, historiaPelosTitulos: slides.map((s) => s.titulo) };
}

// Slide verdict classes and their destination (chapter 14).
export const VEREDITOS_SLIDE = {
  aprovado: 'publicar',
  'aprovado-com-ressalva': 'ajustar o microtexto',
  'idioma-errado': 'corrigir localmente',
  'dado-inventado': 'descartar e refazer',
  'marcador-vazado': 'descartar e refazer',
  'microtexto-deformado': 'descartar e refazer',
};

// On-screen text check per video frame (chapters 10, 11 and 13): word cap, closed list of allowed
// English terms, named vetoes; a number without a source excerpt is "sem-fonte".
export function screenTextVerdict(texto, { maxPalavras = 6, permitidos = [], vetados = ['content', 'score', 'search'], numerosComFonte = [] } = {}) {
  const palavras = texto.toLowerCase().match(/[\p{L}\p{N}%.,]+/gu) ?? [];
  const vetada = palavras.find((p) => vetados.includes(p) && !permitidos.includes(p));
  if (vetada) return { veredito: 'errado', motivo: `termo vetado: ${vetada}` };
  if (palavras.length > maxPalavras) return { veredito: 'errado', motivo: `${palavras.length} palavras; o teto é ${maxPalavras}` };
  const numero = palavras.find((p) => /\d/.test(p) && !numerosComFonte.includes(p));
  if (numero) return { veredito: 'sem-fonte', motivo: `número sem trecho na fonte: ${numero}` };
  return { veredito: 'certo' };
}
