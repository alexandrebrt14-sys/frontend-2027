// Reference sites the owner holds as the quality bar, measured in Chromium on 12/11/2026 at 1440 px:
// first visible h1, median of visible h2, first visible paragraph over 80 characters, page height,
// sections, media, tables and the font families of headings and text. Their ranges calibrate the
// composition axis of the rendered audit: a generated page should land inside them, not above.
// A second family, `vanguarda`, holds the studios and product sites the owner holds as the bar for
// motion and depth (measured 12/11/2026): their techniques feed fundamentos/assinatura.mjs; their
// composition stays out of the ranges (two of them scroll inside a single viewport).
// The product ranges come from seven measured pages (figma, a24 and booking are listed with
// `medido: false`). The 120 px hero target of the rendered audit is the owner's preference for hero
// pieces; it is above what these references measured (34 to 64 px).
export const REFERENCIAS = [
  { id: 'linear', url: 'https://linear.app/', empresta: 'densidade calma, hierarquia tipográfica, escuro com um acento', h1Px: 64, h1Palavras: 21, h2MedianaPx: 48, h2Qtde: 7, pPx: 14, pMedidaPx: 540, pAlinhamento: 'start', alturaPx: 9983, secoes: 8, imagens: 38, videos: 0, canvas: 0, tabelas: 0, fontes: ['Inter Variable', 'Berkeley Mono'], fundo: 'escuro', medido: true, tambem: 'vanguarda', tecnicas: ['letreiro', 'scroll-snap', 'transicao-de-pagina', 'fonte-variavel-em-movimento', 'texto-dividido', 'atalhos-de-teclado'] },
  { id: 'stripe', url: 'https://stripe.com/br', empresta: 'gradiente em malha no herói, movimento com propósito, blocos de produto', h1Px: 44, h1Palavras: 25, h2MedianaPx: 32, h2Qtde: 5, pPx: 14, pMedidaPx: 953, pAlinhamento: 'center', alturaPx: 14439, secoes: 15, imagens: 31, videos: 0, canvas: 2, tabelas: 0, fontes: ['Söhne'], fundo: 'claro', medido: true },
  { id: 'anthropic', url: 'https://www.anthropic.com/', empresta: 'editorial quente, serif com sans, muito espaço, poucas seções', h1Px: 41, h1Palavras: 34, h2MedianaPx: 70, h2Qtde: 2, pPx: 21, pMedidaPx: 517, pAlinhamento: 'center', alturaPx: 3227, secoes: 6, imagens: 4, videos: 1, canvas: 0, tabelas: 0, fontes: ['anthropicSerif', 'anthropicSans'], fundo: 'claro', medido: true },
  { id: 'vercel', url: 'https://vercel.com/home', empresta: 'contraste preto e branco, mono para números, h1 de duas palavras', h1Px: 64, h1Palavras: 2, h2MedianaPx: 14, h2Qtde: 17, pPx: null, pMedidaPx: null, pAlinhamento: null, alturaPx: 5323, secoes: 10, imagens: 24, videos: 0, canvas: 1, tabelas: 0, fontes: ['Geist', 'Geist Mono'], fundo: 'escuro', medido: true },
  { id: 'apple', url: 'https://www.apple.com/', empresta: 'produto como herói, uma ideia por tela, vídeo e imagem grandes', h1Px: 34, h1Palavras: 1, h2MedianaPx: 12, h2Qtde: 38, pPx: 21, pMedidaPx: 700, pAlinhamento: 'start', alturaPx: 5953, secoes: 5, imagens: 51, videos: 3, canvas: 0, tabelas: 0, fontes: ['SF Pro Text', 'SF Pro Display'], fundo: 'claro', medido: true },
  { id: 'mercury', url: 'https://mercury.com/', empresta: 'elegância financeira, display próprio, medida de linha curta', h1Px: 49, h1Palavras: 3, h2MedianaPx: 28, h2Qtde: 9, pPx: 12, pMedidaPx: 387, pAlinhamento: 'left', alturaPx: 12979, secoes: 14, imagens: 35, videos: 1, canvas: 1, tabelas: 0, fontes: ['Arcadia', 'Arcadia Display'], fundo: 'claro', medido: true },
  { id: 'supabase', url: 'https://supabase.com/', empresta: 'escuro de desenvolvedor com um verde, componentes de produto', h1Px: 46, h1Palavras: 6, h2MedianaPx: 16, h2Qtde: 10, pPx: 16, pMedidaPx: 536, pAlinhamento: 'start', alturaPx: 7684, secoes: 10, imagens: 58, videos: 0, canvas: 0, tabelas: 0, fontes: ['Inter', 'Manrope'], fundo: 'escuro', medido: true },
  { id: 'figma', url: 'https://www.figma.com/pt-br/', empresta: 'cor lúdica em blocos, ilustração de produto', medido: false },
  { id: 'a24', url: 'https://a24films.com/', empresta: 'minimalismo cinematográfico, imagem como protagonista', medido: false },
  { id: 'booking', url: 'https://www.booking.com/', empresta: 'densidade de conversão, prova e urgência com dado real', medido: false },
  { id: 'lusion', familia: 'vanguarda', url: 'https://lusion.co/', empresta: 'cena WebGL que responde ao cursor, abertura com progresso, rolagem virtual', h1Px: 36, h2MedianaPx: 22, alturaPx: 900, viewportUnico: true, imagens: 0, videos: 0, canvas: 3, fontes: ['Aeonik'], fundo: 'escuro', tecnicas: ['cena-webgl-fixa', 'rolagem-virtual', 'preloader-com-progresso', 'texto-dividido'], medido: true },
  { id: 'unseen', familia: 'vanguarda', url: 'https://unseen.co/', empresta: 'página como peça editorial, morph entre páginas, serif display com grotesca', h1Px: 29, h2MedianaPx: null, alturaPx: 898, viewportUnico: true, imagens: 0, videos: 0, canvas: 1, fontes: ['Neue Montreal', 'Saol Display'], fundo: 'escuro', tecnicas: ['cena-webgl-fixa', 'rolagem-virtual', 'cursor-reativo', 'letreiro', 'preloader-com-progresso', 'texto-dividido', 'profundidade-3d-css', 'transicao-de-pagina'], medido: true },
  { id: 'basement', familia: 'vanguarda', url: 'https://basement.studio/', empresta: 'tipografia brutal com mono de apoio, letreiro, som e Rive', h1Px: 87, h2MedianaPx: 24, alturaPx: 6575, imagens: 40, videos: 0, canvas: 3, fontes: ['Geist', 'Geist Mono'], fundo: 'escuro', tecnicas: ['tipografia-brutal', 'letreiro', 'rive', 'som-de-interface', 'narrativa-fixa', 'fonte-variavel-em-movimento', 'texto-dividido'], medido: true },
  { id: 'rive', familia: 'vanguarda', url: 'https://rive.app/', empresta: 'vetor com máquina de estados dentro do layout, vídeo em loop, snap e transições', h1Px: 48, h2MedianaPx: 34, alturaPx: 21490, imagens: 52, videos: 10, canvas: 31, fontes: ['Inter', 'PragmataPro', 'Orbitron'], fundo: 'escuro', tecnicas: ['rive', 'video-cinematico', 'scroll-snap', 'transicao-de-pagina', 'fonte-variavel-em-movimento', 'mascaras-e-filtros', 'cursor-reativo', 'narrativa-fixa'], medido: true },
  { id: 'runway', familia: 'vanguarda', url: 'https://runway.com/', empresta: 'editorial limpo com prévias de produto; h2 do tamanho do h1', h1Px: 56, h2MedianaPx: 56, alturaPx: 5385, imagens: 13, videos: 0, canvas: 0, fontes: ['ABC Normal'], fundo: 'escuro', tecnicas: ['rive', 'scroll-snap', 'fonte-variavel-em-movimento', 'texto-dividido', 'mascaras-e-filtros'], medido: true },
  { id: 'framer', familia: 'vanguarda', url: 'https://www.framer.com/', empresta: 'transições de layout, prévias interativas, fonte variável em 256 elementos', h1Px: 54, h2MedianaPx: 44, alturaPx: 12318, imagens: 133, videos: 2, canvas: 0, fontes: ['Inter Variable', 'GT Walsheim'], fundo: 'escuro', tecnicas: ['rive', 'video-cinematico', 'scroll-snap', 'transicao-de-pagina', 'fonte-variavel-em-movimento', 'mascaras-e-filtros', 'cursor-reativo', 'letreiro', 'profundidade-3d-css'], medido: true },
  { id: 'arc', familia: 'vanguarda', url: 'https://arc.net/', empresta: 'display com personalidade, recortes e snap (em 12/11/2026 a página é a despedida do produto)', h1Px: 76, h2MedianaPx: 38, alturaPx: 6171, imagens: 92, videos: 0, canvas: 0, fontes: ['Exposure', 'ABC Oracle', 'ABC Favorit Mono'], fundo: 'escuro', tecnicas: ['tipografia-brutal', 'scroll-snap', 'mascaras-e-filtros'], medido: true },
  { id: 'daylight', familia: 'vanguarda', url: 'https://daylightcomputer.com/', empresta: 'herói que vai do dia à noite, serif com grotesca, cena WebGL e rolagem com inércia', h1Px: 60, h2MedianaPx: 60, alturaPx: 19388, imagens: 59, videos: 1, canvas: 3, fontes: ['ABC Room', 'ABC Arizona Flare', 'ABC Room Extended'], fundo: 'claro-para-escuro', tecnicas: ['tema-por-rolagem', 'cena-webgl-fixa', 'rolagem-virtual', 'cursor-reativo', 'letreiro', 'narrativa-fixa', 'profundidade-3d-css', 'mascaras-e-filtros', 'texto-dividido', 'video-cinematico', 'fonte-variavel-em-movimento'], medido: true },
  { id: 'dropbox', familia: 'vanguarda', url: 'https://brand.dropbox.com/', empresta: 'manual de marca como vitrine: componentes interativos, fonte variável e som', h1Px: null, h2MedianaPx: null, alturaPx: 2694, imagens: 0, videos: 0, canvas: 0, fontes: ['Sharp Grotesk Variable', 'Atlas Grotesk'], fundo: 'claro', tecnicas: ['fonte-variavel-em-movimento', 'mascaras-e-filtros', 'texto-dividido', 'som-de-interface'], medido: true },
];

const minMax = (valores) => { const v = valores.filter((x) => typeof x === 'number'); return v.length ? [Math.min(...v), Math.max(...v)] : null; };

// Ranges measured on the references. h2 medians under 20 px are section labels (Apple, Vercel,
// Supabase), so the heading range keeps only the h2 used as a title. Paragraph measure keeps the
// left-aligned columns; a centered column (Stripe) is wider by design.
export const familiaDe = (r) => r.familia ?? 'produto';

export function faixasDeReferencia(refs = REFERENCIAS) {
  const m = refs.filter((r) => r.medido && familiaDe(r) === 'produto');
  return {
    h1Px: minMax(m.map((r) => r.h1Px)),
    h2Px: minMax(m.map((r) => r.h2MedianaPx).filter((x) => x >= 20)),
    h2LinhasMax: 2,
    pPx: minMax(m.map((r) => r.pPx)),
    pMedidaPx: minMax(m.filter((r) => r.pAlinhamento !== 'center').map((r) => r.pMedidaPx)),
    alinhamentos: [...new Set(m.map((r) => r.pAlinhamento).filter(Boolean))],
    alturaPx: minMax(m.map((r) => r.alturaPx)),
    secoes: minMax(m.map((r) => r.secoes)),
    alturaPorSecaoPx: [Math.round(Math.min(...m.map((r) => r.alturaPx / r.secoes))), Math.round(Math.max(...m.map((r) => r.alturaPx / r.secoes)))],
    tabelasMax: Math.max(...m.map((r) => r.tabelas)),
    midiaMin: Math.min(...m.map((r) => r.imagens + r.videos + r.canvas)),
    fonteDeSistema: false,
    fontes: [...new Set(m.flatMap((r) => r.fontes))],
  };
}

export const FAIXAS = faixasDeReferencia();

// Where a measured page sits against the references, axis by axis: 'dentro', 'abaixo' or 'acima'.
export function compareWithReferences(medidas, faixas = FAIXAS) {
  const pos = (v, [a, b]) => (v == null ? 'sem medida' : v < a ? 'abaixo' : v > b ? 'acima' : 'dentro');
  return {
    h1Px: pos(medidas.h1Px, faixas.h1Px),
    h2Px: pos(medidas.h2Px, faixas.h2Px),
    pPx: pos(medidas.pPx, faixas.pPx),
    pMedidaPx: pos(medidas.pMedidaPx, faixas.pMedidaPx),
    alturaPx: pos(medidas.alturaPx, faixas.alturaPx),
    secoes: pos(medidas.secoes, faixas.secoes),
    alturaPorSecaoPx: pos(medidas.secoes ? medidas.alturaPx / medidas.secoes : null, faixas.alturaPorSecaoPx),
    tabelas: medidas.tabelas == null ? 'sem medida' : medidas.tabelas > faixas.tabelasMax ? 'acima' : 'dentro',
    midia: medidas.midia == null ? 'sem medida' : medidas.midia < faixas.midiaMin ? 'abaixo' : 'dentro',
    fonteDeSistema: medidas.fonteDeSistema ? 'acima' : 'dentro',
  };
}
