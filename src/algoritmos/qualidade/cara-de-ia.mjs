// The AI look measured on the rendered page (research of 19/11/2026: A11 measured 1,590 landing pages
// with deterministic CSS and DOM rules; A12 listed twelve signals). The capture collects `sinaisIa` per
// page; this module turns them into named signals, each with its replacement, and the band of the page
// against the measured distribution. Advice only: it never blocks a delivery.

// Distribution measured by A11 over 1,590 Show HN landing pages: share of pages per number of patterns.
export const FAIXAS_CARA_DE_IA = [
  { faixa: 'baixa', de: 0, ate: 1, paginas: 0.46 },
  { faixa: 'media', de: 2, ate: 3, paginas: 0.32 },
  { faixa: 'alta', de: 4, ate: Infinity, paginas: 0.22 },
];

const SEM_MARCA = /^(-apple-system|system-ui|blinkmacsystemfont|segoe ui|roboto|arial|helvetica|sans-serif|serif|monospace|ui-sans-serif|ui-monospace)$/i;
const ICONES = /icon|symbol|awesome|material|lucide|phosphor/i;
const familiasDeTexto = (i) => [...new Set((i.tipografia?.familias ?? []).map((f) => String(f).trim().toLowerCase()).filter((f) => f && !SEM_MARCA.test(f) && !/mono/i.test(f) && !ICONES.test(f)))];

// Each signal reads the per-page capture; `troca` names the replacement and the function that builds it.
export const SINAIS_CARA_DE_IA = [
  { id: 'inter-sozinha', nome: 'Inter como única família', fonte: 'A12', troca: 'um par deliberado, display com personalidade e texto variável (fontPairing)', teste: (i) => { const f = familiasDeTexto(i); return f.length === 1 && f[0] === 'inter'; } },
  { id: 'gradiente-azul-violeta', nome: 'gradiente azul-violeta', fonte: 'A12', troca: 'o matiz da marca no limite do gamut ou o azul luminoso de 2027 com acentos quentes (vividPalette, trendRadar)', teste: (_, s) => s.gradienteAzulVioleta > 0 },
  { id: 'heroi-centralizado-com-selo', nome: 'herói centralizado com selo acima do título', fonte: 'A11', troca: 'título alinhado à grade preenchendo a largura (textFitHero) e um número de prova no lugar do selo', teste: (_, s) => s.heroiCentralizado && s.seloAcimaDoTitulo },
  { id: 'titulo-em-gradiente', nome: 'título em gradiente', fonte: 'A11', troca: 'cor sólida da marca no título; o gradiente vai para a superfície ou a malha do herói (sectionSurfaces)', teste: (_, s) => s.textoEmGradiente > 0 },
  { id: 'trio-de-cartoes', nome: 'três cartões iguais com ícone no topo', fonte: 'A12', troca: 'bento assimétrico com números e comparação (bentoLayout, visualPlan)', teste: (_, s) => s.trioDeCartoes > 0 },
  { id: 'emoji-como-icone', nome: 'emoji no lugar de ícone', fonte: 'A11', troca: 'sprite de uma família de ícones com o traço pelo tamanho (iconDelivery)', teste: (_, s) => s.emojis >= 3 },
  { id: 'eyebrow-em-serie', nome: 'eyebrow em caixa alta sobre cada título', fonte: 'A11', troca: 'eyebrow só no herói; nas seções, número, ícone ou nada', teste: (_, s) => s.eyebrows >= 3 },
  { id: 'texto-generico', nome: 'texto genérico de landing', fonte: 'A12', troca: 'promessa com número e prova (headlineVariants, auditCopy)', teste: (_, s) => (s.copyGenerica?.length ?? 0) > 0 },
];

const faixaDe = (n) => FAIXAS_CARA_DE_IA.find((f) => n >= f.de && n <= f.ate);

// Signals per page and for the site. A page without `sinaisIa` (older capture) is not measured, and the
// site result says so instead of reporting zero signals.
export function aiLookFromRender(inspecoes = []) {
  const medidas = inspecoes.filter((i) => i?.sinaisIa);
  if (!medidas.length) return { medido: false, contagem: null, faixa: null, sinais: [], porPagina: [], linhas: ['- Cara de IA na tela: sem leitura nesta captura.'] };
  const porPagina = medidas.map((i) => {
    const ids = SINAIS_CARA_DE_IA.filter((s) => s.teste(i, i.sinaisIa)).map((s) => s.id);
    return { url: i.url ?? null, sinais: ids, contagem: ids.length, faixa: faixaDe(ids.length).faixa };
  });
  const sinais = SINAIS_CARA_DE_IA
    .map((s) => ({ id: s.id, nome: s.nome, troca: s.troca, fonte: s.fonte, paginas: porPagina.filter((p) => p.sinais.includes(s.id)).length }))
    .filter((s) => s.paginas > 0)
    .sort((a, b) => b.paginas - a.paginas);
  const pior = porPagina.reduce((a, b) => (b.contagem > a.contagem ? b : a));
  const faixa = faixaDe(pior.contagem);
  const generico = [...new Set(medidas.flatMap((i) => i.sinaisIa.copyGenerica ?? []))].slice(0, 5);
  return {
    medido: true,
    contagem: pior.contagem,
    faixa: faixa.faixa,
    referencia: `faixa ${faixa.faixa}: ${Math.round(faixa.paginas * 100)}% das 1.590 landing pages medidas em 2026 caem nela (A11)`,
    sinais,
    porPagina,
    generico,
    linhas: [
      `- Cara de IA na tela: ${pior.contagem} sinal(is) na pior página, faixa ${faixa.faixa} (${Math.round(faixa.paginas * 100)}% das landing pages medidas por Krebs ficam aqui).`,
      ...sinais.slice(0, 4).map((s) => `- ${s.nome} em ${s.paginas} página(s): ${s.troca} [${s.fonte}].`),
    ],
  };
}
