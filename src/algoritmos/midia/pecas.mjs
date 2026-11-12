// Derived pieces: main format and derivation tree, infographic limits, feed font floor, carousel and
// infographic slicing, deck limits and slide verdicts, post copy variants.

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
export const VARIANTES_TEXTO_POST = ['direta', 'pergunta', 'bastidor'];

export const PARTES_TEXTO_POST = ['gancho', 'contexto', 'chamada', 'link'];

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

export const DERIVADOS_POR_ORIGINAL = 6;

// Pipeline (chapter 29): one original yields six derivatives; review in three passes.
export const REVISAO_TRES_PASSADAS = ['substancia', 'estrutura', 'linguagem'];
