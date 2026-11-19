// Web platform 2026: catalog of 23 resources with per-engine support, Baseline seal, usage and
// fallback, plus generators that emit each feature behind @supports with a deterministic fallback.
// Revised on 19/11/2026 (pesquisa/2026-11-radar/): detection patterns for the served CSS and HTML,
// renamed or removed syntax, and opportunities ranked by site profile.
import { baselinePolicy } from './tokens.mjs';

export const REVISAO_PLATAFORMA = '2026-11-19';
const REVISAO = REVISAO_PLATAFORMA;

// Support is { chrome, firefox, safari }; each value says the version and the date, or the absence.
export const RECURSOS_PLATAFORMA_2026 = [
  {
    id: 'grid-lanes',
    nome: 'CSS grid-lanes e fit-tolerance',
    dominio: 'fundamentos',
    permite: 'Galerias tipo masonry nativas e controle de quanto a distribuição privilegia a ordem dos cartões sobre o empacotamento.',
    suporte: { chrome: 'sem suporte estável equivalente', firefox: 'Firefox 159 removeu a sintaxe antiga de masonry em 27/10/2026; grid-lanes ainda sem suporte', safari: 'Safari 27.2, nome fit-tolerance adotado em 26/10/2026' },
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
    suporte: { chrome: 'Chrome e Edge 156, 20/10/2026, com chave para compartilhar o valor', firefox: 'Firefox 158 só no Nightly, atrás de preferência', safari: 'Safari 26.2' },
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
    suporte: { chrome: 'Chrome 135', firefox: 'sem suporte estável', safari: 'Safari 27, 14/9/2026, com ::picker-icon, ::checkmark e <selectedcontent>' },
    selo: 'limitado',
    url: 'https://webkit.org/blog/18325/webkit-features-for-safari-27-0/',
    sonda: '(appearance: base-select)',
    css: 'select, select::picker(select) { appearance: base-select; } option::before { content: attr(data-icone); }',
    reserva: 'select { appearance: auto; border-radius: 10px; padding: 0.5rem 0.75rem; } /* menu nativo, mesmo estilo no campo */',
  },
  {
    id: 'scroll-driven',
    nome: 'Animações guiadas por rolagem nos três motores',
    dominio: 'fundamentos',
    permite: 'Revelação, parallax, barra de progresso e herói que se desmonta com a rolagem, sem biblioteca e fora da thread principal.',
    suporte: { chrome: 'Chrome 115', firefox: 'Firefox 159, desde 27/10/2026', safari: 'Safari 26', baseline: 'Baseline Newly available em 27/10/2026' },
    selo: 'newly',
    url: 'https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/159',
    sonda: '(animation-timeline: view())',
    css: '.revela { animation: revela linear both; animation-timeline: view(); animation-range: entry 0% cover 35%; } @keyframes revela { from { opacity: 0; translate: 0 3rem; scale: 0.96; } }',
    reserva: '.revela { opacity: 1; translate: none; scale: none; }',
  },
  {
    id: 'light-dark-imagem',
    nome: 'light-dark() com imagens',
    dominio: 'fundamentos',
    permite: 'Fundo, textura e ilustração trocam com o tema claro ou escuro numa só declaração.',
    suporte: { chrome: 'Chrome 150', firefox: 'Firefox 150', safari: 'Safari 27', baseline: 'Baseline Newly available em 14/9/2026' },
    selo: 'newly',
    url: 'https://webkit.org/blog/18325/webkit-features-for-safari-27-0/',
    sonda: '(background-image: light-dark(none, none))',
    css: ':root { color-scheme: light dark; } .heroi { background-image: light-dark(url(heroi-claro.avif), url(heroi-escuro.avif)); }',
    reserva: '.heroi { background-image: url(heroi-claro.avif); } @media (prefers-color-scheme: dark) { .heroi { background-image: url(heroi-escuro.avif); } }',
  },
  {
    id: 'contrast-color',
    nome: 'CSS contrast-color()',
    dominio: 'fundamentos',
    permite: 'Texto preto ou branco escolhido pelo navegador sobre a cor viva sorteada para cada cartão, chip ou seção.',
    suporte: { chrome: 'Chrome 147', firefox: 'Firefox 146', safari: 'Safari 26', baseline: 'Baseline Newly available em 10/4/2026' },
    selo: 'newly',
    url: 'https://web.dev/blog/web-platform-09-2026',
    sonda: '(color: contrast-color(red))',
    css: '.chip { background: var(--cor); color: contrast-color(var(--cor)); }',
    reserva: '.chip { background: var(--cor); color: var(--texto-sobre-cor, #fff); }',
  },
  {
    id: 'field-sizing',
    nome: 'CSS field-sizing',
    dominio: 'layout',
    permite: 'Campos e áreas de texto que crescem com o conteúdo, sem script de redimensionamento.',
    suporte: { chrome: 'Chrome 123', firefox: 'sim', safari: 'sim', baseline: 'Baseline Newly available em 16/6/2026' },
    selo: 'newly',
    url: 'https://web.dev/blog/web-platform-09-2026',
    sonda: '(field-sizing: content)',
    css: 'textarea, input.cresce { field-sizing: content; min-block-size: 3lh; max-block-size: 12lh; }',
    reserva: 'textarea { min-block-size: 6lh; resize: vertical; }',
  },
  {
    id: 'popover-hint',
    nome: 'popover="hint"',
    dominio: 'layout',
    permite: 'Dica e pré-visualização ancoradas ao gatilho, que convivem com um menu aberto sem fechá-lo.',
    suporte: { chrome: 'Chrome e Edge 151, desde 28/7/2026', firefox: 'Firefox 153, desde 21/7/2026', safari: 'sem suporte' },
    selo: 'limitado',
    url: 'https://developer.chrome.com/release-notes/151',
    sonda: null,
    css: '<button popovertarget="dica" style="anchor-name: --dica">?</button><div id="dica" popover="hint" style="position-anchor: --dica; top: anchor(bottom); left: anchor(center)">Texto curto</div>',
    reserva: 'popover="auto" no mesmo elemento: fecha outros popovers, mas abre em qualquer motor com popover.',
  },
  {
    id: 'corner-shape',
    nome: 'CSS corner-shape e atalhos corner',
    dominio: 'fundamentos',
    permite: 'Cantos squircle, chanfrados ou recortados sobre o mesmo border-radius, para cartões e botões com forma própria.',
    suporte: { chrome: 'Chrome 139; atalhos corner no Chrome 155', firefox: 'só atrás de preferência', safari: 'sem suporte' },
    selo: 'limitado',
    url: 'https://developer.chrome.com/blog/chrome-155-beta',
    sonda: '(corner-shape: squircle)',
    css: '.cartao, .botao { corner-shape: squircle; border-radius: 32px; }',
    reserva: '.cartao, .botao { border-radius: 24px; }',
  },
  {
    id: 'flex-wrap-balance',
    nome: 'CSS flex-wrap: balance',
    dominio: 'layout',
    permite: 'Linhas de chips, etiquetas e botões equilibradas, sem a última linha com um item sozinho.',
    suporte: { chrome: 'Chrome 150, desde 30/6/2026', firefox: 'sem dado na pesquisa', safari: 'sem dado na pesquisa' },
    selo: 'limitado',
    url: 'https://developer.chrome.com/release-notes/150',
    sonda: '(flex-wrap: balance)',
    css: '.chips { display: flex; flex-wrap: balance; gap: 0.5rem; }',
    reserva: '.chips { display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: center; }',
  },
  {
    id: 'anchor-visible',
    nome: 'position-visibility: anchor-visible',
    dominio: 'layout',
    permite: 'Popover ancorado que some quando o gatilho sai da tela, com os nomes no singular do Chrome 157 e do Safari 27.',
    suporte: { chrome: 'Chrome 157, desde 3/11/2026 (o plural anchors- ficou deprecado)', firefox: 'sem dado na pesquisa', safari: 'Safari 27' },
    selo: 'limitado',
    url: 'https://chromestatus.com/release-notes/157',
    sonda: '(position-visibility: anchor-visible)',
    css: '.dica { position-visibility: anchor-visible; }',
    reserva: '.dica { position-visibility: anchors-visible; }',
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

// ---------- detection in the served page (19/11/2026) ----------

// What the capture looks for, per catalog id: a regular expression over the readable CSS (`css`) or a
// selector over the HTML (`html`). Plain strings, so the browser side receives them as arguments.
export const DETECCAO_PLATAFORMA = {
  'grid-lanes': { css: /grid-lanes|fit-tolerance/.source },
  'text-fit': { css: /text-fit\s*:/.source },
  random: { css: /random\(/.source },
  'sibling-index': { css: /sibling-(?:index|count)\(/.source },
  'attr-tipado': { css: /attr\([^)]*type\(/.source },
  'border-area': { css: /border-area/.source },
  'text-box': { css: /text-box(?:-trim|-edge)?\s*:/.source },
  'gap-decorations': { css: /row-rule(?:-[a-z]+)?\s*:/.source },
  'select-personalizavel': { css: /base-select/.source },
  'scroll-driven': { css: /animation-timeline|view-timeline|scroll-timeline/.source },
  'light-dark-imagem': { css: /light-dark\(\s*(?:url|image|linear-gradient|radial-gradient)/.source },
  'contrast-color': { css: /contrast-color\(/.source },
  'field-sizing': { css: /field-sizing/.source },
  'popover-hint': { html: '[popover="hint"]' },
  'corner-shape': { css: /corner-shape|corner\s*:\s*(?:squircle|scoop|bevel|notch)/.source },
  'flex-wrap-balance': { css: /flex-wrap\s*:\s*balance/.source },
  'anchor-visible': { css: /anchor-(?:valid|visible)\b/.source },
  'jpeg-xl': { html: 'source[type="image/jxl"]' },
  'model-html': { html: 'model' },
};

// Syntax that changed name or left the platform in the period: found in the served CSS, it becomes a
// concrete correction, not a preference.
export const PLATAFORMA_RENOMEADOS = [
  { id: 'anchors-plural', css: /anchors-(?:valid|visible)/.source, semCss: /anchor-(?:valid|visible)\b/.source, troca: 'position-visibility com anchor-valid ou anchor-visible no singular (Chrome 157, Safari 27); manter o plural só como segunda declaração', fonte: 'W10' },
  { id: 'masonry-antigo', css: /grid-template-(?:rows|columns)\s*:\s*masonry|display\s*:\s*masonry/.source, troca: 'display: grid-lanes com fit-tolerance dentro de @supports, reserva em colunas (o Firefox 159 removeu a sintaxe antiga)', fonte: 'W03' },
  { id: 'webkit-scrollbar-sozinho', css: /::-webkit-scrollbar/.source, semCss: /scrollbar-(?:width|color)/.source, troca: 'scrollbar-width e scrollbar-color como base; ::-webkit-scrollbar só como complemento (o Firefox 156 passou a declarar o seletor sem suporte)', fonte: 'W15' },
];

// The same patterns, applied to a CSS text and a selector check outside the browser (fixtures, tests,
// a CSS file read from the repository). `temSeletor` answers whether an HTML selector exists.
export function detectPlatform(cssTexto = '', { temSeletor = () => false, cssParcial = false } = {}) {
  const casa = (p) => new RegExp(p, 'i').test(cssTexto);
  const recursos = Object.fromEntries(Object.entries(DETECCAO_PLATAFORMA).map(([id, d]) => [id, d.css ? casa(d.css) : Boolean(temSeletor(d.html))]));
  const renomeados = PLATAFORMA_RENOMEADOS.filter((x) => casa(x.css) && !(x.semCss && casa(x.semCss))).map((x) => x.id);
  return { recursos, renomeados, cssParcial };
}

// Which features pay off first on each site profile (the order is the order of the visual gain).
const RELEVANCIA_POR_PERFIL = {
  landing: ['scroll-driven', 'text-fit', 'corner-shape', 'light-dark-imagem', 'random', 'border-area', 'contrast-color', 'sibling-index'],
  portal: ['scroll-driven', 'grid-lanes', 'light-dark-imagem', 'text-box', 'popover-hint', 'sibling-index', 'jpeg-xl'],
  painel: ['sibling-index', 'contrast-color', 'popover-hint', 'anchor-visible', 'text-box', 'field-sizing', 'flex-wrap-balance'],
  aplicativo: ['field-sizing', 'select-personalizavel', 'popover-hint', 'anchor-visible', 'contrast-color', 'text-box'],
};
const ORDEM_SELO = { widely: 0, newly: 1, limitado: 2 };

// Merges the per-page detection (objects id -> boolean, CSS readable or not) into used features,
// opportunities ranked by profile relevance and seal, and renamed syntax to fix. With unreadable CSS
// an absence proves nothing, so CSS-only opportunities are reported as "a confirmar no código".
export function platformOpportunities(paginas = [], { perfil = 'landing', limite = 4 } = {}) {
  const lidas = paginas.filter(Boolean);
  const usados = Object.keys(DETECCAO_PLATAFORMA).filter((id) => lidas.some((p) => p.recursos?.[id]));
  const cssParcial = lidas.some((p) => p.cssParcial);
  const ordem = RELEVANCIA_POR_PERFIL[perfil] ?? RELEVANCIA_POR_PERFIL.landing;
  const posicao = (id) => { const i = ordem.indexOf(id); return i === -1 ? ordem.length : i; };
  const oportunidades = RECURSOS_PLATAFORMA_2026
    .filter((r) => DETECCAO_PLATAFORMA[r.id] && !usados.includes(r.id) && r.dominio !== 'imersivo' && r.dominio !== 'midia')
    .sort((a, b) => posicao(a.id) - posicao(b.id) || ORDEM_SELO[a.selo] - ORDEM_SELO[b.selo] || a.id.localeCompare(b.id))
    .slice(0, limite)
    .map((r) => ({ id: r.id, nome: r.nome, selo: r.selo, permite: r.permite, confirmar: Boolean(cssParcial && DETECCAO_PLATAFORMA[r.id].css) }));
  const renomeados = PLATAFORMA_RENOMEADOS.filter((x) => lidas.some((p) => p.renomeados?.includes(x.id))).map(({ id, troca, fonte }) => ({ id, troca, fonte }));
  const linhas = [
    ...(oportunidades.length ? [`- Plataforma (${REVISAO_PLATAFORMA}) para o perfil ${perfil}: ${oportunidades.map((o) => `${o.nome} [${o.selo}]${o.confirmar ? ' (confirmar no código)' : ''}`).join('; ')} (\`progressiveCss\`).`] : []),
    ...renomeados.map((x) => `- Sintaxe a corrigir: ${x.troca} [${x.fonte}].`),
  ];
  return { revisao: REVISAO_PLATAFORMA, perfil, usados, oportunidades, renomeados, cssParcial, linhas };
}
