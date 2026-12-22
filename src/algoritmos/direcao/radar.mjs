// Dated trend radar (research of 19/11/2026, pesquisa/2026-11-radar/). Each direction carries its phase,
// the date it showed up, the source, the GPU cost and the fallback, so the agent adopts what is rising,
// swaps what is saturating, and knows when the radar itself is old. Freshness decays with a half-life.
import { TENDENCIAS_2026 } from './tendencias.mjs';

export const RADAR_REVISAO = '2026-11-19';
export const RADAR_MEIA_VIDA_DIAS = 180;
const PESO_FASE = { emergente: 0.85, 'em-alta': 1, saturando: 0.15 };
const DIA = 86400000;
const NIVEIS = { baixa: 1, media: 2, alta: 3 };

// fase: emergente, em-alta or saturando. custo: GPU and weight in three steps. ate: the direction stays
// fully fresh until that date (a color of the year, for example). troca: what replaces a saturating one.
export const RADAR_2026_11 = [
  {
    id: 'vidro-liquido-refrativo', nome: 'Vidro líquido com refração real', fase: 'em-alta', desde: '2026-09-08', fonte: 'T11', ousadia: 3,
    dominios: ['imersivo', 'fundamentos'],
    exemplo: { nome: 'Codrops: grade infinita de vidro líquido em TSL', url: 'https://tympanus.net/codrops/2026/09/08/building-an-infinite-liquid-glass-grid-with-three-js-webgpu-and-tsl/' },
    tecnica: 'Node material em TSL no WebGPURenderer com refração e aberração cromática sobre a textura do fundo; DPR limitado a 1,5.',
    custo: 'alto',
    reserva: 'backdrop-filter: blur() saturate() com borda interna e realce especular, opacidade numa variável; só em duas ou três barras flutuantes.',
  },
  {
    id: 'mundo-ilustrado-com-som', nome: 'Mundo ilustrado imersivo com som', fase: 'em-alta', desde: '2026-10-05', fonte: 'T09', ousadia: 3,
    dominios: ['imersivo', 'midia', 'direcao'],
    exemplo: { nome: 'Santioni Spirits, Site do Mês de outubro', url: 'https://www.awwwards.com/sites/santioni-spirits' },
    tecnica: 'Cena WebGL em capítulos com ilustração própria e áudio ligado à cena; o som começa depois do primeiro gesto.',
    custo: 'alto',
    reserva: 'Os mesmos capítulos em imagem estática com a ilustração e um botão de áudio.',
  },
  {
    id: 'narrativa-3d-pagina-unica', nome: '3D narrativo de página única', fase: 'em-alta', desde: '2026-09-07', fonte: 'T10', ousadia: 3,
    dominios: ['imersivo', 'direcao', 'fundamentos'],
    exemplo: { nome: 'Why Zero, Site do Mês de setembro', url: 'https://www.awwwards.com/sites/why-zero' },
    tecnica: 'Modelos do Blender em glTF, Three.js e GSAP ligados à rolagem e a gestos, com o texto em capítulos sobre a cena.',
    custo: 'medio',
    reserva: 'Vídeo em loop com pôster e o mesmo texto por capítulo.',
  },
  {
    id: 'tecido-pela-rolagem', nome: 'Superfícies que dobram com a rolagem', fase: 'emergente', desde: '2026-11-17', fonte: 'T12', ousadia: 2,
    dominios: ['imersivo', 'midia', 'layout'],
    exemplo: { nome: 'Codrops: pôsteres de tecido com WebGPU', url: 'https://tympanus.net/codrops/2026/11/17/cloth-posters-webgpu/' },
    tecnica: 'Deformação de malha por vértice pela velocidade da rolagem e uma lente em WGSL curta; geometria simples.',
    custo: 'baixo',
    reserva: 'skewY e rotateX leves em CSS amarrados a animation-timeline: scroll().',
  },
  {
    id: 'splats-sob-demanda', nome: 'Cenas capturadas em splats gaussianos', fase: 'emergente', desde: '2026-10-20', fonte: 'T08', ousadia: 3,
    dominios: ['imersivo', 'midia'],
    exemplo: { nome: 'Spark 2.4', url: 'https://github.com/sparkjsdev/spark/releases' },
    tecnica: 'SparkRenderer em modo sob demanda, arquivo SPZ v4 e LoD paginado sobre Three.js 0.180 ou superior (ou o addon de splats do r186).',
    custo: 'medio',
    reserva: 'Vídeo orbitando a captura, com pôster.',
  },
  {
    id: 'materiais-fisicos-fieis', nome: 'Materiais físicos fiéis em 3D', fase: 'em-alta', desde: '2026-10-30', fonte: 'T01', ousadia: 3,
    dominios: ['imersivo'],
    exemplo: { nome: 'Three.js r187', url: 'https://github.com/mrdoob/three.js/releases' },
    tecnica: 'MeshPhysicalMaterial com o difuso rugoso EON (r187), retrorrefletividade (r186) e Forward+ com centenas de luzes no WebGPURenderer (r185).',
    custo: 'medio',
    reserva: 'MeshStandardMaterial em WebGL com mapa de ambiente pré-filtrado.',
  },
  {
    id: 'interface-fisica-gestos', nome: 'Interface física com mola e gestos', fase: 'em-alta', desde: '2026-11-13', fonte: 'T06', ousadia: 2,
    dominios: ['fundamentos', 'layout', 'codigo'],
    exemplo: { nome: 'Motion 14, changelog', url: 'https://github.com/motiondivision/motion/blob/main/CHANGELOG.md' },
    tecnica: 'Motion 14: layout com mass: "auto" que preserva a velocidade da mola, pinch e press com pressão longa; cartões com snap pela velocidade.',
    custo: 'baixo',
    reserva: 'Transições CSS com a mola em linear() (springEasing).',
  },
  {
    id: 'revelacao-nativa-por-rolagem', nome: 'Revelação nativa pela rolagem', fase: 'em-alta', desde: '2026-10-27', fonte: 'W03', ousadia: 1,
    dominios: ['fundamentos', 'layout'],
    exemplo: { nome: 'Firefox 159 fecha os três motores', url: 'https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/159' },
    tecnica: 'animation-timeline: view() e scroll() para revelação, parallax e barra de progresso, sem biblioteca (Baseline newly).',
    custo: 'baixo',
    reserva: 'Estado final estático em @supports not (animation-timeline: view()).',
  },
  {
    id: 'azul-luminoso-2027', nome: 'Azul luminoso de 2027', fase: 'em-alta', desde: '2025-04-29', ate: '2027-12-31', fonte: 'T17', ousadia: 2,
    dominios: ['fundamentos', 'direcao'],
    exemplo: { nome: 'WGSN e Coloro: Luminous Blue', url: 'https://www.wgsn.com/en/wgsn/press/press-releases/wgsn-and-coloro-reveal-colour-year-2027-luminous-blue-and-s-s-27-key' },
    tecnica: 'Azul elétrico em oklch no limite do gamut P3 (@media (color-gamut: p3)), pontuado por laranja e rosa saturados; a Pantone revela a cor de 2027 a partir de 03/12.',
    custo: 'baixo',
    reserva: 'O mesmo matiz recortado para sRGB pela própria paleta (vividPalette).',
  },
  {
    id: 'densidade-com-jitter', nome: 'Densidade com beeswarm e jitter', fase: 'em-alta', desde: '2026-05-19', fonte: 'T15', ousadia: 2,
    dominios: ['dados'],
    exemplo: { nome: 'ECharts 6', url: 'https://echarts.apache.org/handbook/en/basics/release-note/v6-feature' },
    tecnica: 'Beeswarm e jitter de dispersão no ECharts 6 para mostrar cada ponto sem sobreposição; visualMap com seriesTargets.',
    custo: 'baixo',
    reserva: 'Small multiples de pontos com opacidade.',
  },
  {
    id: 'animacao-dirigida-por-dados', nome: 'Animação dirigida por dados', fase: 'emergente', desde: '2026-11-16', fonte: 'T07', ousadia: 2,
    dominios: ['dados', 'midia', 'fundamentos'],
    exemplo: { nome: 'Rive 2.51, runtime web', url: 'https://github.com/rive-app/rive-wasm/releases' },
    tecnica: 'Rive Scripting com a máquina de estados ligada ao view model de dados e decodificação adiada.',
    custo: 'medio',
    reserva: 'SVG com transições CSS e o número animado em @property.',
  },
  {
    id: 'titulo-que-preenche-a-largura', nome: 'Título que preenche a largura', fase: 'emergente', desde: '2026-06-30', fonte: 'W07', ousadia: 2,
    dominios: ['fundamentos', 'direcao'],
    exemplo: { nome: 'Chrome 150: text-fit', url: 'https://developer.chrome.com/release-notes/150' },
    tecnica: 'text-fit: grow no título e flex-wrap: balance nas linhas de chips (textFitHero).',
    custo: 'baixo',
    reserva: 'Tamanho em clamp() com line-height curto.',
  },
  {
    id: 'cantos-squircle', nome: 'Cantos squircle', fase: 'emergente', desde: '2026-09-16', fonte: 'W08', ousadia: 1,
    dominios: ['fundamentos', 'layout'],
    exemplo: { nome: 'Chrome 155: atalhos corner', url: 'https://developer.chrome.com/blog/chrome-155-beta' },
    tecnica: 'corner-shape: squircle com os atalhos corner sobre o mesmo border-radius.',
    custo: 'baixo',
    reserva: 'border-radius comum, que é o que o navegador sem suporte já mostra.',
  },
  {
    id: 'interface-por-catalogo', nome: 'Tela montada pelo agente a partir de catálogo', fase: 'emergente', desde: '2026-10-29', fonte: 'A03', ousadia: 2,
    dominios: ['codigo', 'layout', 'dados'],
    exemplo: { nome: 'A2UI com CopilotKit e AG-UI', url: 'https://developers.googleblog.com/build-generative-ui-apps-with-a2ui-copilotkit-agents/' },
    tecnica: 'O agente descreve a tela como dados (A2UI) e o cliente desenha componentes registrados; MCP Apps leva a mesma peça para dentro da conversa.',
    custo: 'baixo',
    reserva: 'Página HTML com os mesmos componentes do catálogo.',
  },
  // Saturating: what to swap, and for what.
  {
    id: 'vidro-generico-em-tudo', nome: 'Vidro translúcido em tudo', fase: 'saturando', desde: '2026-06-10', fonte: 'T13', ousadia: 2,
    dominios: ['fundamentos', 'layout', 'imersivo'],
    motivo: 'Um ano de queixa de leitura; o iOS 27 passou a oferecer controle de transparência e borda mais escura.',
    troca: 'vidro-liquido-refrativo',
  },
  {
    id: 'cena-3d-sem-conteudo', nome: 'Cena 3D de cursor e rolagem sem conteúdo', fase: 'saturando', desde: '2026-10-05', fonte: 'T09', ousadia: 3,
    dominios: ['imersivo', 'direcao'],
    motivo: 'Os premiados do período ganham em animação e perdem em usabilidade quando a cena não leva o conteúdo junto.',
    troca: 'narrativa-3d-pagina-unica',
  },
  {
    id: 'shader-de-fundo-sem-funcao', nome: 'Shader de fundo sem função', fase: 'saturando', desde: '2026-11-19', fonte: 'radar', ousadia: 2,
    dominios: ['imersivo', 'fundamentos'],
    motivo: 'Avaliação do radar, sem medição externa: custo de GPU que não carrega informação nem marca.',
    troca: 'tecido-pela-rolagem',
  },
  {
    id: 'gradiente-azul-violeta', nome: 'Gradiente azul-violeta de fábrica', fase: 'saturando', desde: '2026-06-23', fonte: 'A12', ousadia: 2,
    dominios: ['fundamentos', 'direcao'],
    motivo: 'Citado como sinal de tela feita por IA em 2026.',
    troca: 'azul-luminoso-2027',
  },
  {
    id: 'heroi-centralizado-com-selo', nome: 'Herói centralizado com selo acima do título', fase: 'saturando', desde: '2026-06-23', fonte: 'A12', ousadia: 1,
    dominios: ['layout', 'direcao'],
    motivo: 'Padrão das landing pages geradas, medido por regra em 2026.',
    troca: 'titulo-que-preenche-a-largura',
  },
  {
    id: 'tres-cartoes-com-icone', nome: 'Três cartões iguais com ícone no topo', fase: 'saturando', desde: '2026-06-23', fonte: 'A12', ousadia: 1,
    dominios: ['layout', 'dados'],
    motivo: 'Grade de recursos genérica, citada entre os sinais de tela feita por IA.',
    troca: 'interfaces-calmas-densas',
  },
  {
    id: 'inter-como-unica-fonte', nome: 'Inter como única família', fase: 'saturando', desde: '2026-06-23', fonte: 'A12', ousadia: 1,
    dominios: ['fundamentos', 'direcao'],
    motivo: 'Fonte única sem pareamento deliberado, primeiro sinal da lista de 2026.',
    troca: 'tipografia-cinetica-variavel',
  },
];

const nivel = (o) => (typeof o === 'number' ? Math.min(3, Math.max(1, Math.round(o))) : NIVEIS[o] ?? 2);
const dias = (de, ate) => Math.floor((Date.parse(ate) - Date.parse(de)) / DIA);
const somarDias = (iso, n) => new Date(Date.parse(iso) + n * DIA).toISOString().slice(0, 10);
const dataAtual = () => new Date().toISOString().slice(0, 10);
const porId = (id) => RADAR_2026_11.find((t) => t.id === id) ?? TENDENCIAS_2026.find((t) => t.id === id) ?? null;

// Freshness of one direction on a date: 1 while inside `ate`, otherwise half-life decay since `desde`,
// weighted by phase. A direction older than a year outside `ate` is flagged as expired.
export function trendFreshness(t, { hoje = dataAtual(), meiaVida = RADAR_MEIA_VIDA_DIAS } = {}) {
  const idade = Math.max(0, dias(t.desde, hoje));
  const vigente = Boolean(t.ate) && Date.parse(hoje) <= Date.parse(t.ate);
  const base = vigente ? 1 : 0.5 ** (idade / meiaVida);
  return { dias: idade, frescor: Number((base * (PESO_FASE[t.fase] ?? 0.5)).toFixed(2)), fase: t.fase, vencida: !vigente && idade > 365 };
}

// The radar for a briefing: up to `limite` directions to adopt (domain, boldness and freshness), the
// saturating ones of the domain with their replacement, and an alert when the radar itself is old.
export function trendRadar({ dominio = null, ousadia = 'media', hoje = dataAtual(), limite = 3, catalogo = RADAR_2026_11 } = {}) {
  const alvo = nivel(ousadia);
  const doDominio = (t) => !dominio || t.dominios.includes(dominio);
  const pontos = (t) => trendFreshness(t, { hoje }).frescor * (doDominio(t) ? 1 : 0.4) * (1 - 0.25 * Math.abs(t.ousadia - alvo));
  const adotar = catalogo
    .filter((t) => t.fase !== 'saturando' && !trendFreshness(t, { hoje }).vencida)
    .map((t) => ({ t, p: pontos(t) }))
    .sort((a, b) => b.p - a.p || a.t.id.localeCompare(b.t.id))
    .slice(0, limite)
    .map(({ t, p }) => ({ id: t.id, nome: t.nome, fase: t.fase, desde: t.desde, pontos: Number(p.toFixed(2)), frescor: trendFreshness(t, { hoje }).frescor, tecnica: t.tecnica, custo: t.custo, reserva: t.reserva, exemplo: t.exemplo, fonte: t.fonte }));
  const evitar = catalogo
    .filter((t) => t.fase === 'saturando' && doDominio(t))
    .map((t) => { const s = porId(t.troca); return { id: t.id, nome: t.nome, motivo: t.motivo, fonte: t.fonte, troca: s ? { id: s.id, nome: s.nome } : null }; });
  const idadeRadar = Math.max(0, dias(RADAR_REVISAO, hoje));
  const aviso = idadeRadar > 120 ? `Radar com ${idadeRadar} dias: refazer a pesquisa (pesquisa/2026-11-radar/) antes de usar como novidade.` : null;
  const linhas = [
    `- Radar de ${RADAR_REVISAO.split('-').reverse().join('/')}: em alta ${adotar.map((a) => `${a.nome} [${a.fonte}]`).join('; ') || 'nada no domínio'}.`,
    ...(evitar.length ? [`- Troque o que satura: ${evitar.slice(0, 3).map((e) => `${e.nome} por ${e.troca?.nome ?? 'uma escolha própria da marca'}`).join('; ')}.`] : []),
    ...(aviso ? [`- ${aviso}`] : []),
  ];
  return { revisao: RADAR_REVISAO, hoje, revisarAte: somarDias(RADAR_REVISAO, 90), adotar, evitar, aviso, linhas };
}
