// Web platform 2026: catalog of 15 resources with per-engine support, Baseline seal, usage and
// fallback, plus generators that emit each feature behind @supports with a deterministic fallback.
import { baselinePolicy } from './tokens.mjs';

const REVISAO = '2026-11-12';

// Support is { chrome, firefox, safari }; each value says the version and the date, or the absence.
export const RECURSOS_PLATAFORMA_2026 = [
  {
    id: 'grid-lanes',
    nome: 'CSS grid-lanes e fit-tolerance',
    dominio: 'fundamentos',
    permite: 'Galerias tipo masonry nativas e controle de quanto a distribuição privilegia a ordem dos cartões sobre o empacotamento.',
    suporte: { chrome: 'sem suporte estável equivalente', firefox: 'sem suporte estável equivalente', safari: 'Safari 27.2, nome fit-tolerance adotado em 26/10/2026' },
    selo: 'limitado',
    url: 'https://webkit.org/blog/18515/webkit-features-for-safari-27-2/',
    sonda: '(display: grid-lanes)',
    css: '.galeria { display: grid-lanes; grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr)); gap: 1rem; fit-tolerance: 2rem; }',
    reserva: '.galeria { columns: 16rem; column-gap: 1rem; } .galeria > * { break-inside: avoid; margin-bottom: 1rem; }',
  },
  {
    id: 'text-fit',
    nome: 'CSS text-fit',
    dominio: 'fundamentos',
    permite: 'Amplia ou reduz o texto para preencher a largura disponível, com ar de título editorial ou de pôster.',
    suporte: { chrome: 'Chrome 150, desde 30/6/2026 (Edge 150)', firefox: 'sem suporte', safari: 'sem suporte' },
    selo: 'limitado',
    url: 'https://developer.chrome.com/blog/new-in-chrome-150/',
    sonda: '(text-fit: grow)',
    css: '.titulo { text-fit: grow; }',
    reserva: '.titulo { font-size: clamp(2rem, 9vw, 9rem); line-height: 0.95; }',
  },
  {
    id: 'random',
    nome: 'CSS random()',
    dominio: 'fundamentos',
    permite: 'Valores aleatórios dentro de um intervalo para variar posição, tamanho e rotação sem JavaScript.',
    suporte: { chrome: 'Chrome e Edge 156, outubro de 2026', firefox: 'sem suporte', safari: 'Safari 26.2' },
    selo: 'limitado',
    url: 'https://web.dev/blog/web-platform-10-2026',
    sonda: '(rotate: random(-1deg, 1deg))',
    css: '.cartao { rotate: random(--r, -4deg, 4deg); translate: random(--x, -24px, 24px) 0; }',
    reserva: '.cartao:nth-child(3n+1) { rotate: -3deg; } .cartao:nth-child(3n+2) { rotate: 2deg; } .cartao:nth-child(3n) { rotate: 4deg; }',
  },
  {
    id: 'sibling-index',
    nome: 'CSS sibling-index() e sibling-count()',
    dominio: 'fundamentos',
    permite: 'Atrasos escalonados, dimensões e variações a partir da posição e da quantidade de irmãos.',
    suporte: { chrome: 'Chrome 138', firefox: 'Firefox 154', safari: 'Safari 26.2', baseline: 'Baseline Newly available em 18/8/2026' },
    selo: 'newly',
    url: 'https://web-platform-dx.github.io/web-features-explorer/features/sibling-count/',
    sonda: '(animation-delay: calc(sibling-index() * 1ms))',
    css: '.item { animation-delay: calc(sibling-index() * 60ms); rotate: calc(360deg / sibling-count() * sibling-index()); }',
    reserva: '.item:nth-child(1) { animation-delay: 60ms; } .item:nth-child(2) { animation-delay: 120ms; } .item:nth-child(3) { animation-delay: 180ms; }',
  },
  {
    id: 'attr-tipado',
    nome: 'CSS attr() tipado',
    dominio: 'fundamentos',
    permite: 'Atributos HTML dirigem largura, ângulo e duração em propriedades CSS, sem uma classe por valor.',
    suporte: { chrome: 'Chrome, já suportava', firefox: 'Firefox 155, desde 1/9/2026', safari: 'implementação em Technology Preview' },
    selo: 'limitado',
    url: 'https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/155',
    sonda: '(width: attr(data-w type(<length>), 1px))',
    css: '.barra { width: attr(data-largura type(<length-percentage>), 50%); animation-duration: attr(data-ms type(<time>), 600ms); }',
    reserva: '.barra { width: calc(var(--largura, 50) * 1%); animation-duration: calc(var(--ms, 600) * 1ms); } /* o HTML também grava style="--largura:72" */',
  },
  {
    id: 'border-area',
    nome: 'CSS background-clip: border-area',
    dominio: 'fundamentos',
    permite: 'Gradientes e imagens aplicados à área da borda, para molduras e efeitos animados sem elemento extra.',
    suporte: { chrome: 'Chrome 150, desde 30/6/2026', firefox: 'sem suporte', safari: 'Safari 18.2' },
    selo: 'limitado',
    url: 'https://developer.chrome.com/release-notes/150',
    sonda: '(background-clip: border-area)',
    css: '.moldura { border: 3px solid transparent; background: linear-gradient(120deg, #ff3d81, #6a5cff, #00d1ff) border-box; background-clip: border-area; }',
    reserva: '.moldura { border: 3px solid var(--marca, #6a5cff); }',
  },
  {
    id: 'text-box',
    nome: 'CSS text-box',
    dominio: 'fundamentos',
    permite: 'Remove o espaço extra das métricas da fonte para alinhar títulos, ícones e blocos tipográficos com precisão.',
    suporte: { chrome: 'Chrome 133', firefox: 'Firefox 154', safari: 'Safari 18.2', baseline: 'Baseline Newly available em agosto de 2026' },
    selo: 'newly',
    url: 'https://web.dev/blog/web-platform-08-2026',
    sonda: '(text-box: trim-both cap alphabetic)',
    css: '.titulo, .botao { text-box: trim-both cap alphabetic; }',
    reserva: '.titulo { line-height: 1; margin-block: -0.1em; }',
  },
  {
    id: 'gap-decorations',
    nome: 'CSS gap decorations',
    dominio: 'fundamentos',
    permite: 'Regras decorativas nos espaços entre linhas e colunas de Grid e Flexbox.',
    suporte: { chrome: 'Chrome e Edge 149, desde junho de 2026', firefox: 'sem suporte', safari: 'sem suporte' },
    selo: 'limitado',
    url: 'https://web.dev/blog/web-platform-06-2026',
    sonda: '(column-rule: 1px solid red)',
    css: '.grade { display: grid; gap: 1.5rem; column-rule: 1px solid var(--linha); row-rule: 1px dashed var(--linha); }',
    reserva: '.grade > * { box-shadow: 0 0 0 0.5px var(--linha); } /* contorno por item no lugar da regra do vão */',
  },
  {
    id: 'select-personalizavel',
    nome: '<select> personalizável',
    dominio: 'fundamentos',
    permite: 'Estilizar o seletor e o menu, com opções de ícones e conteúdo HTML rico.',
    suporte: { chrome: 'Chrome 135', firefox: 'exige configuração experimental', safari: 'Safari 27, setembro de 2026' },
    selo: 'limitado',
    url: 'https://webkit.org/blog/18325/webkit-features-for-safari-27-0/',
    sonda: '(appearance: base-select)',
    css: 'select, select::picker(select) { appearance: base-select; } option::before { content: attr(data-icone); }',
    reserva: 'select { appearance: auto; border-radius: 10px; padding: 0.5rem 0.75rem; } /* menu nativo, mesmo estilo no campo */',
  },
  {
    id: 'jpeg-xl',
    nome: 'JPEG XL',
    dominio: 'midia',
    permite: 'Imagens de alta fidelidade com HDR, transparência, decodificação progressiva e animação.',
    suporte: { chrome: 'Chrome 155, outubro de 2026', firefox: 'Firefox 158, outubro de 2026', safari: 'Safari 17, imagens estáticas com limitações' },
    selo: 'newly',
    url: 'https://web.dev/blog/web-platform-10-2026',
    sonda: null,
    css: '<picture><source type="image/jxl" srcset="foto.jxl"><source type="image/avif" srcset="foto.avif"><img src="foto.webp" alt="" width="1200" height="800"></picture>',
    reserva: 'Cadeia de <source> com AVIF e WebP como último recurso; mídia pesada fora do git.',
  },
  {
    id: 'html-in-canvas',
    nome: 'HTML-in-Canvas',
    dominio: 'imersivo',
    permite: 'Desenha HTML real e interativo em canvas 2D, WebGL ou WebGPU, inclusive como textura em cenas 3D.',
    suporte: { chrome: 'Chrome 157 estável desde 3/11/2026', firefox: 'sem suporte estável equivalente', safari: 'sem suporte estável equivalente' },
    selo: 'limitado',
    url: 'https://developer.chrome.com/blog/html-in-canvas',
    sonda: null,
    css: null,
    reserva: 'Sobrepor o HTML ao canvas com position: absolute ou usar textura rasterizada gerada fora da página.',
  },
  {
    id: 'model-html',
    nome: '<model> HTML',
    dominio: 'imersivo',
    permite: 'Modelos 3D interativos, com iluminação por ambiente e controles, direto na página.',
    suporte: { chrome: 'sem suporte', firefox: 'sem suporte', safari: 'Safari 27 estável desde 14/9/2026 (iOS, iPadOS e macOS)' },
    selo: 'limitado',
    url: 'https://webkit.org/blog/18325/webkit-features-for-safari-27-0/',
    sonda: null,
    css: null,
    reserva: 'Three.js ou model-viewer no lugar do elemento nativo, com pôster estático como último recurso.',
  },
  {
    id: 'threejs-r186-splats',
    nome: 'Three.js r186: Gaussian Splatting',
    dominio: 'imersivo',
    permite: 'Reconstruções 3D por splats, com carregadores, raycasting e integração a cenas Three.js; o addon usa TSL com WebGPURenderer.',
    suporte: { chrome: 'depende de WebGPU', firefox: 'depende de WebGPU', safari: 'depende de WebGPU', versao: 'r186, release de 24/9/2026' },
    selo: 'limitado',
    url: 'https://github.com/mrdoob/three.js/releases/tag/r186',
    sonda: null,
    css: null,
    reserva: 'Vídeo orbitando a captura ou nuvem de pontos em WebGL.',
  },
  {
    id: 'pixi-smoothgraphics',
    nome: 'PixiJS 8.23: SmoothGraphics',
    dominio: 'imersivo',
    permite: 'Formas e linhas vetoriais suavizadas por shader, sem MSAA, inclusive em texturas de renderização.',
    suporte: { chrome: 'biblioteca, qualquer navegador com WebGL', firefox: 'biblioteca, qualquer navegador com WebGL', safari: 'biblioteca, qualquer navegador com WebGL', versao: 'PixiJS 8.23.0, 11/11/2026' },
    selo: 'newly',
    url: 'https://github.com/pixijs/pixijs/releases/tag/v8.23.0',
    sonda: null,
    css: null,
    reserva: 'Graphics comum com antialias ligado, ou SVG para formas estáticas.',
  },
  {
    id: 'webgpu-linear',
    nome: 'WebGPU: cores lineares',
    dominio: 'imersivo',
    permite: 'Renderizar em srgb-linear ou display-p3-linear, para iluminação física, composição e saída de ampla gama.',
    suporte: { chrome: 'Chrome 155 a 156, outubro de 2026; depende do dispositivo e da configuração', firefox: 'sem dado na pesquisa', safari: 'sem dado na pesquisa' },
    selo: 'limitado',
    url: 'https://developer.chrome.com/blog/new-in-webgpu-155-156',
    sonda: null,
    css: null,
    reserva: 'Canvas WebGL em sRGB com conversão no shader.',
  },
];

const POR_ID = new Map(RECURSOS_PLATAFORMA_2026.map((r) => [r.id, r]));

// Returns the catalog item; throws on an unknown id.
export function platformFeature(id) {
  const item = POR_ID.get(id);
  if (!item) throw new Error(`recurso de plataforma desconhecido: ${id}`);
  return item;
}

// Adoption mode by Baseline seal, reusing baselinePolicy (a limited feature enters as progressive enhancement).
export function platformAdoption(id) {
  const { selo } = platformFeature(id);
  return baselinePolicy({ selo, pedidoExplicito: true, dataRevisao: REVISAO });
}

// Fallback first, then the modern block inside @supports so the engine that understands it wins.
export function progressiveCss(id) {
  const r = platformFeature(id);
  if (!r.css || !r.sonda) return `/* ${r.nome}: sem bloco CSS. Reserva: ${r.reserva} */`;
  return `/* ${r.nome} (${r.selo}) */\n${r.reserva}\n@supports ${r.sonda} {\n  ${r.css}\n}`;
}

// Staggered entrance: sibling-index() under @supports, nth-child delays as fallback.
export function staggerCss(seletor, { passoMs = 60, max = 12 } = {}) {
  const reserva = Array.from({ length: max }, (_, i) => `${seletor}:nth-child(${i + 1}) { animation-delay: ${(i + 1) * passoMs}ms; }`).join('\n');
  return `${reserva}\n@supports (animation-delay: calc(sibling-index() * 1ms)) {\n  ${seletor} { animation-delay: calc(sibling-index() * ${passoMs}ms); }\n}`;
}

// Hero title that fills the width with text-fit, falling back to a clamp() size.
export function textFitHero(seletor) {
  return `${seletor} { font-size: clamp(2rem, 9vw, 9rem); line-height: 0.95; text-wrap: balance; }\n@supports (text-fit: grow) {\n  ${seletor} { text-fit: grow; font-size: inherit; }\n}`;
}

// Position and rotation scatter with random(); fallback is a fixed 3-step cycle inside the same range.
export function randomScatterCss(seletor, { faixa = {} } = {}) {
  const { rotacaoGraus = 4, deslocamentoPx = 24 } = faixa;
  const r = rotacaoGraus;
  const d = deslocamentoPx;
  const meio = (v) => Number((v / 2).toFixed(1));
  const reserva = [
    `${seletor}:nth-child(3n+1) { rotate: ${-r}deg; translate: ${-d}px 0; }`,
    `${seletor}:nth-child(3n+2) { rotate: ${meio(r)}deg; translate: ${meio(d)}px 0; }`,
    `${seletor}:nth-child(3n) { rotate: ${r}deg; translate: ${d}px 0; }`,
  ].join('\n');
  return `${reserva}\n@supports (rotate: random(-1deg, 1deg)) {\n  ${seletor} { rotate: random(--r, ${-r}deg, ${r}deg); translate: random(--x, ${-d}px, ${d}px) 0; }\n}`;
}
