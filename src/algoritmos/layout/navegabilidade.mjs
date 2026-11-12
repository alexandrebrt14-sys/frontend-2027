// Incremental navigability: scores the navigation, menus and buttons a page already has (the
// `navegacao` block of MEDIR) and plans the next items by weight, a few per round, so every wave keeps
// what works and adds a little more. Each item carries the modern CSS (popover, @starting-style,
// anchor positioning, view transitions, scroll-driven animations, container queries) with an
// @supports fallback. Advisory only: nothing here blocks.
//
// Measurement contract (all optional; numbers are counts):
// { botoes, botoesPequenos (touch area < 40 px), rotulosGenericos ("saiba mais", "clique aqui",
//   "ver mais", "leia mais", "aqui"), botoesSemEstado (no detectable :hover/:active change),
//   ctasHeroi (links or buttons styled as buttons in the first screen), menuFixo (fixed or sticky
//   header), menuCelular (menu button visible under 600 px), sumario (nav or list of in-page anchors
//   with 4+ links), scrollSpy (current item marked in the table of contents), progresso (reading
//   progress bar), voltarTopo, breadcrumb, buscaOuComandos (search, Ctrl+K or kbd), ancoras (internal
//   #id links), linksQuebrados (empty href or "#"), transicaoDePagina (view-transition), largura }
// Extra optional fields read when present: telas (page height in screens), megaMenu.
import { navForm, MEGA_MENU_ATRASO_MS, LIMIARES_SCROLL_SPY } from './navegacao.mjs';
import { touchArea, PISOS_TOQUE } from './botoes.mjs';
import { buttonTokensCss } from '../fundamentos/tokens.mjs';
import { buttonStateTokens } from '../fundamentos/paleta.mjs';
import { REGRA_BOTAO } from '../direcao/escrita.mjs';

export const PERFIS_NAVEGACAO = ['landing', 'vitrine', 'portal', 'leitura', 'aplicativo', 'painel'];

const CHAVES = ['botoes', 'botoesPequenos', 'rotulosGenericos', 'botoesSemEstado', 'ctasHeroi', 'menuFixo', 'menuCelular', 'sumario', 'scrollSpy', 'progresso', 'voltarTopo', 'breadcrumb', 'buscaOuComandos', 'ancoras', 'linksQuebrados', 'transicaoDePagina', 'largura', 'telas', 'megaMenu'];
// Screens assumed per profile when the page height is unknown; 6 or more screens is a long page.
const TELAS_POR_PERFIL = { leitura: 8, portal: 6, landing: 5, vitrine: 5, aplicativo: 2, painel: 2 };
const PAGINA_LONGA = 6;
const QUANTOS_POR_OUSADIA = { 1: 3, 2: 4, 3: 5 };
const SEM_SUPORTE = ':disabled, [aria-disabled="true"]';

const normalizaPerfil = (p) => (p === 'heroi' ? 'landing' : PERFIS_NAVEGACAO.includes(p) ? p : 'portal');
const clampOusadia = (o) => Math.min(3, Math.max(1, Math.round(Number(o) || 2)));
const clampRodada = (r) => Math.min(6, Math.max(1, Math.round(Number(r) || 1)));
const contagem = (v) => (v == null || v === '' ? null : Number(v) || 0);
const tem = (v) => !!(typeof v === 'number' ? v > 0 : v);
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const css = (...linhas) => linhas.join('\n');
const minuscula = (s) => (/^[A-ZÀ-Ú][a-zà-ú]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const listaPt = (l) => (l.length > 1 ? `${l.slice(0, -1).join('; ')} e ${l.at(-1)}` : l.join(''));

// ---------------------------------------------------------------------------
// Modern recipes
// ---------------------------------------------------------------------------

const escuro = buttonStateTokens('#000000', { tema: 'escuro' }).css;

// Robust button: eight component tokens, five states, press at scale(.97) in 100 ms, 44 px touch
// area, verb + object label, optional leading icon and no trailing arrow unless asked (data-seta).
export const BOTAO_MODERNO = {
  regra: 'Botão moderno: oito tokens de componente, estados de hover, pressão, foco visível, desabilitado e carregando derivados da marca por color-mix, pressão em scale(.97) de 80 a 120 ms, área de toque de 44 px, rótulo com verbo e objeto, ícone à esquerda opcional e nenhuma seta no fim por padrão.',
  tokens: css(
    buttonTokensCss().replace(/#ffffff/gi, 'white').trimEnd(),
    '@layer tokens {',
    '  @media (prefers-color-scheme: dark) {',
    `    :root { --botao-fundo-hover: ${escuro.hover}; --botao-fundo-pressionado: ${escuro.pressionado}; }`,
    '  }',
    '}',
  ),
  estados: {
    hover: 'fundo em --botao-fundo-hover (86% da marca com preto; com branco no tema escuro), só em @media (hover: hover)',
    active: 'fundo em --botao-fundo-pressionado e transform: scale(.97) por 100 ms; a ação dispara ao soltar',
    'focus-visible': 'contorno de 3 px em --botao-foco com 3 px de afastamento',
    disabled: 'fundo com 40% da marca sobre a superfície, sem opacity no botão inteiro',
    loading: 'aria-busy="true", indicador girando em 0,8 s, rótulo no gerúndio e largura mantida',
  },
  pressao: { escala: 0.97, duracaoMs: [80, 120] },
  areaMinimaPx: PISOS_TOQUE.conforto,
  rotulo: REGRA_BOTAO.regra,
  icone: 'à esquerda, em 1,25em, opcional; a seta no fim só entra com data-seta, quando o destino pede',
  niveis: ['primario', 'secundario', 'fantasma'],
  css: css(
    '@layer components {',
    '  .botao {',
    '    --_fundo: var(--botao-fundo); --_texto: var(--botao-texto); --_borda: transparent;',
    '    position: relative; display: inline-flex; align-items: center; justify-content: center; gap: .5em;',
    '    min-block-size: 44px; padding: 10px 20px; border: 2px solid var(--_borda); border-radius: var(--botao-raio);',
    '    background-color: var(--_fundo); color: var(--_texto);',
    '    font-family: inherit; font-size: 1rem; font-weight: 600; line-height: 1.2; text-decoration: none;',
    '    cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent;',
    '    transition: background-color .16s ease-out, border-color .16s ease-out, box-shadow .16s ease-out, transform .1s cubic-bezier(.2, .8, .2, 1);',
    '  }',
    `  ${touchArea(PISOS_TOQUE.minimo).css.replace(/\.botao \{ position: relative; \} /, '')}`,
    '  .botao > svg:first-child { inline-size: 1.25em; block-size: 1.25em; flex: none; }',
    '  .botao[data-seta] > svg:last-child { transition: translate .16s ease-out; }',
    '  .botao[data-v="secundario"] { --_fundo: transparent; --_texto: var(--botao-fundo); --_borda: var(--botao-borda); }',
    '  .botao[data-v="fantasma"] { --_fundo: transparent; --_texto: currentColor; }',
    '  @media (hover: hover) {',
    `    .botao:hover:not(${SEM_SUPORTE}) { --_fundo: var(--botao-fundo-hover); }`,
    `    .botao[data-v="secundario"]:hover:not(${SEM_SUPORTE}) { --_fundo: color-mix(in srgb, var(--botao-fundo) 10%, transparent); }`,
    `    .botao[data-v="fantasma"]:hover:not(${SEM_SUPORTE}) { --_fundo: color-mix(in srgb, currentColor 8%, transparent); }`,
    `    .botao[data-seta]:hover:not(${SEM_SUPORTE}) > svg:last-child { translate: 3px 0; }`,
    '  }',
    `  .botao:active:not(${SEM_SUPORTE}) { --_fundo: var(--botao-fundo-pressionado); transform: scale(.97); }`,
    `  .botao[data-v="secundario"]:active:not(${SEM_SUPORTE}) { --_fundo: color-mix(in srgb, var(--botao-fundo) 18%, transparent); }`,
    `  .botao[data-v="fantasma"]:active:not(${SEM_SUPORTE}) { --_fundo: color-mix(in srgb, currentColor 14%, transparent); }`,
    '  .botao:focus-visible { outline: 3px solid var(--botao-foco); outline-offset: 3px; }',
    '  .botao:disabled, .botao[aria-disabled="true"] { --_fundo: color-mix(in srgb, var(--botao-fundo) 40%, var(--superficie, white)); cursor: not-allowed; }',
    '  .botao[data-v="secundario"]:is(:disabled, [aria-disabled="true"]), .botao[data-v="fantasma"]:is(:disabled, [aria-disabled="true"]) { --_fundo: transparent; --_texto: color-mix(in srgb, currentColor 45%, transparent); }',
    '  .botao[aria-busy="true"] { cursor: progress; min-inline-size: var(--botao-largura, 12ch); }',
    '  .botao[aria-busy="true"]::before { content: ""; inline-size: 1em; block-size: 1em; border: 2px solid currentColor; border-inline-end-color: transparent; border-radius: 50%; animation: botao-girar .8s linear infinite; }',
    '}',
    '@keyframes botao-girar { to { rotate: 1turn; } }',
  ),
  html: css(
    '<button class="botao" data-v="primario" type="button">Reservar a aula</button>',
    '<a class="botao" data-v="secundario" href="/planos">Ver planos e preços</a>',
    '<button class="botao" data-v="fantasma" type="button">Copiar o link</button>',
  ),
};

const CABECALHO_CSS = css(
  '.cabecalho {',
  '  position: sticky; top: 0; z-index: 10; container-type: scroll-state;',
  '  background: color-mix(in oklab, var(--superficie, white) 88%, transparent);',
  '  view-transition-name: cabecalho;',
  '}',
  '@supports (backdrop-filter: blur(1px)) { .cabecalho { backdrop-filter: saturate(1.4) blur(14px); } }',
  '@supports not (backdrop-filter: blur(1px)) { .cabecalho { background: var(--superficie, white); } }',
  '@supports (animation-timeline: scroll()) {',
  '  .cabecalho { animation: cabecalho-encolhe linear both; animation-timeline: scroll(root block); animation-range: 0 160px; }',
  '  .cabecalho .marca { animation: marca-encolhe linear both; animation-timeline: scroll(root block); animation-range: 0 160px; transform-origin: 0 50%; }',
  '}',
  '@keyframes cabecalho-encolhe { to { translate: 0 -10px; box-shadow: 0 10px 30px -18px color-mix(in oklab, black 45%, transparent); } }',
  '@keyframes marca-encolhe { to { scale: .84; translate: 0 5px; } }',
  '@supports (container-type: scroll-state) {',
  '  @container scroll-state(stuck: top) { .cabecalho > * { border-block-end: 1px solid color-mix(in oklab, currentColor 12%, transparent); } }',
  '}',
);

const ATUAL_CSS = css(
  '.menu a { position: relative; }',
  '.menu a[aria-current="page"] { font-weight: 650; }',
  '.menu a[aria-current="page"]::after { content: ""; position: absolute; inset: auto 12px -6px; block-size: 3px; border-radius: 3px; background: var(--cor-acao); view-transition-name: menu-atual; }',
  '.menu li:has(a[aria-current="page"]) > button { font-weight: 650; }',
);

const CELULAR_CSS = css(
  '.botao-menu { display: inline-flex; align-items: center; gap: 8px; min-block-size: 44px; }',
  '@media (width >= 600px) { .botao-menu { display: none; } }',
  '.menu-celular {',
  '  margin: 0; inset: 0 0 0 auto; inline-size: min(86vw, 360px); block-size: 100dvh; border: 0; padding: 24px;',
  '  padding-block-end: max(24px, env(safe-area-inset-bottom));',
  '  background: var(--superficie, white); color: inherit;',
  '  opacity: 0; translate: 100% 0;',
  '  transition: translate .28s cubic-bezier(.2, .8, .2, 1), opacity .28s, display .28s allow-discrete, overlay .28s allow-discrete;',
  '}',
  '.menu-celular:popover-open { opacity: 1; translate: 0 0; }',
  '@starting-style { .menu-celular:popover-open { opacity: 0; translate: 100% 0; } }',
  '.menu-celular::backdrop { background: color-mix(in oklab, black 45%, transparent); }',
  '.menu-celular a { display: flex; align-items: center; min-block-size: 48px; }',
  '@supports (transition-delay: calc(sibling-index() * 1ms)) {',
  '  .menu-celular li { transition: opacity .3s, translate .3s; transition-delay: calc(sibling-index() * 30ms); }',
  '  @starting-style { .menu-celular:popover-open li { opacity: 0; translate: 16px 0; } }',
  '}',
  '@supports not selector(:popover-open) { .menu-celular { position: static; opacity: 1; translate: none; block-size: auto; } }',
);

const MEGA_CSS = css(
  '.mega {',
  '  margin: 0; border: 0; border-radius: 20px; padding: 24px; inline-size: min(1080px, 96vw);',
  '  background: var(--superficie, white); color: inherit;',
  '  box-shadow: 0 30px 60px -30px color-mix(in oklab, black 50%, transparent);',
  '  opacity: 0; translate: 0 -6px;',
  '  transition: opacity .22s, translate .22s, display .22s allow-discrete, overlay .22s allow-discrete;',
  '}',
  '.mega:popover-open { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px 24px; opacity: 1; translate: 0 0; }',
  '@starting-style { .mega:popover-open { opacity: 0; translate: 0 -6px; } }',
  '.mega a { display: grid; grid-template-columns: 24px 1fr; gap: 2px 12px; padding: 10px; border-radius: 12px; }',
  '.mega a small { grid-column: 2; opacity: .72; }',
  '@supports (anchor-name: --a) {',
  '  .menu { anchor-name: --menu-topo; }',
  '  .mega { position-anchor: --menu-topo; position-area: block-end; position-try-fallbacks: flip-block; margin: 8px auto 0; }',
  '}',
  '@supports not (anchor-name: --a) { .mega { inset: 72px 0 auto; margin-inline: auto; } }',
);

const SUBMENU_CSS = css(
  '.menu li { anchor-scope: --sub; }',
  '.menu li > button { anchor-name: --sub; }',
  '.submenu {',
  '  margin: 0; border: 0; border-radius: 14px; padding: 8px; min-inline-size: 220px;',
  '  opacity: 0; translate: 0 -4px; transition: opacity .2s, translate .2s, display .2s allow-discrete, overlay .2s allow-discrete;',
  '}',
  '.submenu:popover-open { opacity: 1; translate: 0 0; }',
  '@starting-style { .submenu:popover-open { opacity: 0; translate: 0 -4px; } }',
  '@supports (anchor-name: --a) {',
  '  .submenu { position-anchor: --sub; position-area: block-end span-inline-end; position-try-fallbacks: flip-inline, flip-block; inset: auto; inline-size: max-content; margin-block-start: 6px; }',
  '}',
  '@supports not (anchor-name: --a) { .submenu { inset: 64px auto auto 16px; } }',
);

const TRILHA_CSS = css(
  '.trilha { container-type: inline-size; }',
  '.trilha ol { display: flex; flex-wrap: wrap; gap: 4px 8px; margin: 0; padding: 0; list-style: none; }',
  '.trilha li + li::before { content: "/"; margin-inline-end: 8px; opacity: .45; }',
  '.trilha [aria-current="page"] { font-weight: 650; view-transition-name: trilha-atual; }',
  '@container (inline-size < 420px) { .trilha li:not(:first-child, :nth-last-child(-n + 2)) { display: none; } }',
);

// Modern menu: sticky header that shrinks with a scroll-driven animation, mobile drawer in popover with
// @starting-style, mega menu above 12 destinations, submenu by anchor positioning with a fallback, and
// the current page marked.
export const MENU_MODERNO = {
  regra: 'Menu moderno: cabeçalho fixo que encolhe com a rolagem, gaveta do celular em popover com @starting-style, mega menu acima de 12 destinos, submenu por anchor positioning com reserva e indicador da página atual que desliza entre páginas.',
  cabecalho: { como: 'position: sticky com encolhimento por animation-timeline: scroll() em transform (nunca height ou padding) e sombra só quando gruda (scroll-state)', css: CABECALHO_CSS },
  celular: { como: 'botão "Menu" com popovertarget abre a gaveta; entrada por @starting-style em 280 ms, itens de 48 px escalonados por sibling-index()', css: CELULAR_CSS },
  megaMenu: { aPartirDeDestinos: 13, atrasoMs: MEGA_MENU_ATRASO_MS, como: 'painel em popover ancorado ao menu, 3 a 4 colunas com ícone e linha de resumo; hover abre depois de 300 a 500 ms, foco e clique abrem na hora', css: MEGA_CSS },
  submenu: { como: 'cada item com anchor-scope e anchor-name; o popover se prende ao botão por position-area e vira de lado com position-try-fallbacks', css: SUBMENU_CSS },
  atual: { como: 'aria-current="page" no link, :has() acende o item pai e o traço sob o item atual desliza entre páginas com view-transition-name', css: ATUAL_CSS },
  trilha: { como: 'breadcrumb em <nav> com lista ordenada; os níveis do meio somem abaixo de 420 px do contêiner', css: TRILHA_CSS },
  css: css(CABECALHO_CSS, ATUAL_CSS, CELULAR_CSS, MEGA_CSS, SUBMENU_CSS, TRILHA_CSS),
  html: css(
    '<header class="cabecalho">',
    '  <a class="marca" href="/">Marca</a>',
    '  <nav aria-label="Principal"><ul class="menu">',
    '    <li><a href="/cursos" aria-current="page">Cursos</a></li>',
    '    <li><button type="button" popovertarget="sub-recursos">Recursos</button>',
    '      <ul id="sub-recursos" class="submenu" popover><li><a href="/guias">Guias</a></li></ul></li>',
    '  </ul></nav>',
    '  <button class="botao-menu" type="button" popovertarget="menu-celular">Menu</button>',
    '</header>',
    '<nav id="menu-celular" class="menu-celular" popover aria-label="Menu do celular"><ul>…</ul></nav>',
  ),
};

// ---------------------------------------------------------------------------
// Catalog of navigation items
// ---------------------------------------------------------------------------

// avaliar(nav) returns true (present), false (missing), 0.5 (partial) or null (not measured).
// aplica(ctx) receives { perfil, largura, telas, destinos, ancoras, plano }.
export const ITENS_NAVEGACAO = [
  {
    id: 'cta-heroi', nome: 'CTA no herói', peso: 3, pesoPorPerfil: { landing: 4, vitrine: 4 }, quando: 'todo perfil menos painel', funcao: 'ctaPlan',
    como: 'um CTA primário no herói com verbo e objeto (ctaLabel), 56 px de altura, largura total abaixo de 600 px e entrada por @starting-style; o secundário vira contorno ou link (heroSpec, ctaPlan)',
    aprofundar: 'o CTA vira o próximo estado com view-transition-name (adicionar vira "Na sacola") e a barra fixa no celular aparece quando ele sai da tela',
    aplica: (c) => c.perfil !== 'painel',
    avaliar: (n) => tem(n.ctasHeroi),
    css: css(
      '.heroi .botao[data-v="primario"] {',
      '  min-block-size: 56px; padding-inline: 28px; font-size: 1.125rem; view-transition-name: cta-heroi;',
      '  transition: background-color .16s, transform .1s, opacity .5s .2s, translate .5s .2s cubic-bezier(.2, .8, .2, 1);',
      '}',
      '@starting-style { .heroi .botao[data-v="primario"] { opacity: 0; translate: 0 14px; } }',
      '@media (width < 600px) { .heroi .botao[data-v="primario"] { inline-size: 100%; } }',
    ),
  },
  {
    id: 'menu-celular', nome: 'Menu do celular', peso: 3, quando: 'largura abaixo de 600 px', funcao: 'navForm',
    como: 'botão "Menu" com ícone abre uma gaveta em popover (popovertarget) com entrada por @starting-style, itens de 48 px e as 3 a 5 seções mais usadas no topo; sem popover, a lista aparece no fluxo',
    aprofundar: 'barra inferior com 3 a 5 seções no polegar (navForm com celular) e gaveta com itens escalonados por sibling-index()',
    aplica: (c) => c.plano || (c.largura != null && c.largura < 600),
    avaliar: (n) => tem(n.menuCelular),
    css: CELULAR_CSS,
  },
  {
    id: 'sumario-scroll-spy', nome: 'Sumário com scroll-spy', peso: 3, pesoPorPerfil: { leitura: 4 }, quando: 'página longa ou portal', funcao: 'scrollSpyPick',
    como: `sumário fixo no trilho a partir de 1.024 px (details fechado abaixo disso), seção atual marcada por scroll-target-group e :target-current, com IntersectionObserver de reserva nos limiares ${listaPt(LIMIARES_SCROLL_SPY.map((v) => String(v).replace('.', ',')))} (scrollSpyPick) e scroll-margin-top igual à altura do cabeçalho`,
    aprofundar: 'indicador que desliza entre os itens por anchor positioning e anel de progresso no ícone do sumário',
    aplica: (c) => ['portal', 'leitura'].includes(c.perfil) || c.telas >= PAGINA_LONGA || (c.ancoras ?? 0) >= 4,
    avaliar: (n) => (tem(n.sumario) ? (tem(n.scrollSpy) ? true : 0.5) : false),
    css: css(
      ':root { --cabecalho-altura: 64px; }',
      'h2[id], h3[id] { scroll-margin-top: calc(var(--cabecalho-altura) + 16px); }',
      '.sumario { position: sticky; top: calc(var(--cabecalho-altura) + 16px); max-block-size: calc(100dvh - var(--cabecalho-altura) - 32px); overflow: auto; overscroll-behavior: contain; }',
      '.sumario a { display: block; padding: 6px 12px; border-inline-start: 2px solid color-mix(in oklab, currentColor 12%, transparent); transition: color .2s, border-color .2s; }',
      '.sumario a[aria-current="true"] { color: var(--cor-acao); border-inline-start-color: var(--cor-acao); font-weight: 650; }',
      '@supports (scroll-target-group: auto) {',
      '  .sumario ol { scroll-target-group: auto; }',
      '  .sumario a:target-current { color: var(--cor-acao); border-inline-start-color: var(--cor-acao); font-weight: 650; }',
      '}',
    ),
  },
  {
    id: 'busca-comandos', nome: 'Busca ou paleta de comandos', peso: 3, pesoPorPerfil: { aplicativo: 4, painel: 4 }, quando: 'portal, aplicativo, painel ou mais de 12 destinos', funcao: 'commandSearch',
    como: 'botão visível "Buscar seção ou ação" com a dica Ctrl K, paleta em <dialog> aberta por Ctrl/Cmd+K, até 14 resultados por prefixo, trecho e subsequência sem acento e Recentes antes de digitar (commandSearch)',
    aprofundar: 'paleta como centro de navegação: grupos por tipo, atalhos em <kbd> à direita de cada linha e vidro com reserva opaca',
    aplica: (c) => ['portal', 'aplicativo', 'painel'].includes(c.perfil) || c.destinos > 12,
    avaliar: (n) => tem(n.buscaOuComandos),
    css: css(
      '.botao-busca kbd { font: 500 .75rem/1 ui-monospace, monospace; padding: 3px 6px; border-radius: 6px; border: 1px solid color-mix(in oklab, currentColor 25%, transparent); }',
      '.paleta {',
      '  inline-size: min(640px, 92vw); margin-block-start: 12vh; padding: 0; border: 0; border-radius: 16px;',
      '  opacity: 0; translate: 0 -8px; scale: .98;',
      '  transition: opacity .2s, translate .2s, scale .2s, display .2s allow-discrete, overlay .2s allow-discrete;',
      '}',
      '.paleta[open] { opacity: 1; translate: 0 0; scale: 1; }',
      '@starting-style { .paleta[open] { opacity: 0; translate: 0 -8px; scale: .98; } }',
      '.paleta::backdrop { background: color-mix(in oklab, black 35%, transparent); }',
      '@supports (backdrop-filter: blur(1px)) { .paleta::backdrop { backdrop-filter: blur(6px); } }',
      '@supports not (backdrop-filter: blur(1px)) { .paleta::backdrop { background: color-mix(in oklab, black 60%, transparent); } }',
      '.paleta [aria-selected="true"] { background: color-mix(in oklab, var(--cor-acao) 14%, transparent); }',
    ),
  },
  {
    id: 'mega-menu', nome: 'Mega menu', peso: 3, quando: 'mais de 12 destinos', funcao: 'navForm',
    como: 'acima de 12 destinos, painel largo em popover ancorado ao menu (anchor positioning), 3 a 4 colunas com ícone e linha de resumo, atraso de 300 a 500 ms no hover e abertura na hora no foco e no clique (MEGA_MENU_ATRASO_MS)',
    aprofundar: 'miniatura e resumo por item, coluna de destaque com o conteúdo mais procurado e submenu por anchor positioning',
    aplica: (c) => c.destinos > 12,
    avaliar: (n) => (n.megaMenu == null ? false : tem(n.megaMenu)),
    css: MEGA_CSS,
  },
  {
    id: 'menu-fixo', nome: 'Menu fixo', peso: 2, quando: 'todo perfil', funcao: 'MENU_MODERNO',
    como: 'cabeçalho sticky que encolhe com a rolagem (animation-timeline: scroll() em transform) e ganha sombra só quando gruda; item da página atual com aria-current e traço que desliza entre páginas',
    aprofundar: 'cabeçalho que some ao descer e volta ao subir (scroll-state) com vidro e reserva opaca',
    aplica: () => true,
    avaliar: (n) => tem(n.menuFixo),
    css: css(CABECALHO_CSS, ATUAL_CSS),
  },
  {
    id: 'rotulos-claros', nome: 'Rótulos com verbo e objeto', peso: 2, quando: 'todo perfil', funcao: 'ctaLabel',
    como: 'troque "Saiba mais", "Clique aqui", "Ver mais" e "Leia mais" por verbo e objeto em 2 a 4 palavras (ctaLabel); ícone à esquerda é opcional e a seta no fim só entra com motivo',
    aprofundar: 'variante em primeira pessoa no herói da landing ("Quero meu desconto") e rótulo de pagamento com valor (ctaLabel, labelCheck)',
    aplica: () => true,
    avaliar: (n) => { const v = contagem(n.rotulosGenericos); return v == null ? null : v === 0; },
    css: css(
      '.botao > svg:first-child { inline-size: 1.25em; block-size: 1.25em; flex: none; }',
      '.botao { text-wrap: balance; max-inline-size: 32ch; }',
    ),
  },
  {
    id: 'botoes-com-estado', nome: 'Botões com estado', peso: 2, quando: 'todo perfil com botões', funcao: 'buttonStateTokens',
    como: 'hover, pressão, foco visível, desabilitado e carregando derivados da marca por color-mix (buttonStateTokens, buttonTokensCss); pressão em scale(.97) por 100 ms (BOTAO_MODERNO)',
    aprofundar: 'todos os estados a partir de uma variável interna (--_fundo) e carregando com largura estável e indicador de 0,8 s',
    aplica: () => true,
    avaliar: (n) => { const v = contagem(n.botoesSemEstado); return v == null ? null : v === 0; },
    css: css(
      '.botao { transition: background-color .16s ease-out, box-shadow .16s ease-out, transform .1s cubic-bezier(.2, .8, .2, 1); }',
      `@media (hover: hover) { .botao:hover:not(${SEM_SUPORTE}) { background-color: var(--botao-fundo-hover); } }`,
      `.botao:active:not(${SEM_SUPORTE}) { background-color: var(--botao-fundo-pressionado); transform: scale(.97); }`,
      '.botao:focus-visible { outline: 3px solid var(--botao-foco); outline-offset: 3px; }',
    ),
  },
  {
    id: 'toque-confortavel', nome: 'Área de toque de 44 px', peso: 2, quando: 'todo perfil', funcao: 'touchArea',
    como: 'área de toque de 44 px por ::after com max(100%, 44px), sem mudar o desenho, e vão de 12 px entre botões compactos (touchArea)',
    aprofundar: 'botões de 32 a 36 px no desktop ganham 44 px por container query quando o painel encolhe',
    aplica: () => true,
    avaliar: (n) => { const v = contagem(n.botoesPequenos); return v == null ? null : v === 0; },
    css: css('.botao { min-block-size: 44px; }', touchArea(32).css),
  },
  {
    id: 'links-integros', nome: 'Links sem href vazio', peso: 2, quando: 'todo perfil', funcao: 'auditButtonMarkup',
    como: 'todo href leva a um endereço real ou vira <button>; os links do menu principal ganham Speculation Rules para pré-renderizar (auditButtonMarkup)',
    aprofundar: 'Speculation Rules com eagerness moderate nos links do menu e da paleta',
    aplica: () => true,
    avaliar: (n) => { const v = contagem(n.linksQuebrados); return v == null ? null : v === 0; },
    css: ':root[data-depurar] a:is([href=""], [href="#"]) { outline: 2px dashed currentColor; outline-offset: 2px; }',
  },
  {
    id: 'breadcrumb', nome: 'Breadcrumb', peso: 2, quando: 'portal', funcao: 'MENU_MODERNO',
    como: 'trilha de navegação acima do título, com o último item como página atual e os níveis do meio recolhidos por container query',
    aprofundar: 'item atual com view-transition-name, para a trilha se refazer na troca de página',
    aplica: (c) => c.perfil === 'portal',
    avaliar: (n) => tem(n.breadcrumb),
    css: TRILHA_CSS,
  },
  {
    id: 'progresso-leitura', nome: 'Progresso de leitura', peso: 2, quando: 'leitura', funcao: 'readingMinutes',
    como: 'barra de 3 px no topo que cresce com a leitura (scaleX por animation-timeline: scroll()), com --lido por listener passivo de reserva, e tempo de leitura ao lado do título (readingMinutes)',
    aprofundar: 'barra que troca de matiz por seção e anel de progresso no ícone do sumário',
    aplica: (c) => c.perfil === 'leitura',
    avaliar: (n) => tem(n.progresso),
    css: css(
      '.progresso { position: fixed; inset: 0 0 auto; z-index: 10; block-size: 3px; background: var(--cor-acao); transform-origin: 0 50%; transform: scaleX(var(--lido, 0)); }',
      '@supports (animation-timeline: scroll()) { .progresso { animation: progresso-ler linear both; animation-timeline: scroll(root block); } }',
      '@keyframes progresso-ler { from { transform: scaleX(0); } to { transform: scaleX(1); } }',
    ),
  },
  {
    id: 'voltar-topo', nome: 'Voltar ao topo', peso: 1, quando: 'página com mais de 3 telas', funcao: 'BOTAO_MODERNO',
    como: 'link redondo de 44 px no canto inferior para #topo, que aparece depois de 40% da primeira tela pela rolagem (scroll-driven), com respiro de safe-area',
    aprofundar: 'anel de progresso em volta do botão, alimentado pela mesma linha do tempo da rolagem',
    aplica: (c) => c.telas > 3,
    avaliar: (n) => tem(n.voltarTopo),
    css: css(
      '.voltar-topo {',
      '  position: fixed; inset: auto max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) auto; z-index: 10;',
      '  display: grid; place-items: center; inline-size: 44px; block-size: 44px; border-radius: 50%;',
      '}',
      '@supports (animation-timeline: scroll()) {',
      '  .voltar-topo { animation: topo-aparece linear both; animation-timeline: scroll(root block); animation-range: 0 40vh; }',
      '}',
      '@keyframes topo-aparece { from { opacity: 0; visibility: hidden; translate: 0 16px; scale: .9; } }',
    ),
  },
  {
    id: 'transicao-pagina', nome: 'Transição de página', peso: 1, quando: 'todo perfil', funcao: 'signaturePlan',
    como: '@view-transition { navigation: auto } entre páginas e view-transition-name no cabeçalho, no título e no indicador do menu; sem suporte, a troca é seca',
    aprofundar: 'elementos compartilhados entre a lista e o detalhe (título e imagem com o mesmo view-transition-name)',
    aplica: () => true,
    avaliar: (n) => tem(n.transicaoDePagina),
    css: css(
      '@view-transition { navigation: auto; }',
      '::view-transition-old(root), ::view-transition-new(root) { animation-duration: .32s; animation-timing-function: cubic-bezier(.2, .8, .2, 1); }',
      'h1 { view-transition-name: titulo; }',
    ),
  },
];

const porId = (id) => ITENS_NAVEGACAO.find((i) => i.id === id) ?? null;
const pesoDe = (item, c) => (item.id === 'busca-comandos' && c.destinos > 12 ? 4 : item.pesoPorPerfil?.[c.perfil] ?? item.peso);
const resumo = (item, c) => ({ id: item.id, nome: item.nome, funcao: item.funcao, peso: pesoDe(item, c) });
const ordenar = (lista) => lista.map((x, i) => [x, i]).sort((a, b) => b[0].peso - a[0].peso || a[1] - b[1]).map(([x]) => x);

// ---------------------------------------------------------------------------
// Score
// ---------------------------------------------------------------------------

// Scores what the page has against the items its profile and width welcome. Partial items (table of
// contents without the current section) count half. Not measured counts leave the denominator.
export function scoreNavigation(nav, { perfil = 'portal', largura, telas, destinos = 0 } = {}) {
  const p = normalizaPerfil(perfil);
  const n = nav && typeof nav === 'object' ? nav : {};
  const medido = CHAVES.some((k) => n[k] != null);
  const larg = largura ?? n.largura;
  const ctx = {
    perfil: p,
    largura: larg ?? (n.menuCelular != null ? 0 : null),
    telas: telas ?? n.telas ?? TELAS_POR_PERFIL[p],
    destinos: Number(destinos) || 0,
    ancoras: contagem(n.ancoras),
    plano: false,
  };
  const aplicaveis = ITENS_NAVEGACAO.filter((i) => i.aplica(ctx));
  if (!medido) {
    return { medido: false, perfil: p, pontos: 0, presentes: [], faltam: ordenar(aplicaveis.map((i) => resumo(i, ctx))), naoMedidos: [], problemas: [] };
  }
  let total = 0;
  let ganho = 0;
  const presentes = [];
  const faltam = [];
  const naoMedidos = [];
  for (const item of aplicaveis) {
    const v = item.avaliar(n);
    const peso = pesoDe(item, ctx);
    if (v == null) { naoMedidos.push(item.id); continue; }
    total += peso;
    if (v === true) { ganho += peso; presentes.push(item.id); continue; }
    if (v === 0.5) ganho += peso / 2;
    faltam.push({ ...resumo(item, ctx), ...(v === 0.5 ? { parcial: true } : {}) });
  }

  const problemas = [];
  const generico = contagem(n.rotulosGenericos);
  if (generico) problemas.push(`${plural(generico, 'botão', 'botões')} com rótulo genérico ("saiba mais"): verbo e objeto pelo ctaLabel`);
  const pequenos = contagem(n.botoesPequenos);
  if (pequenos) problemas.push(`${plural(pequenos, 'botão', 'botões')} com área de toque abaixo de 40 px: 44 px de área pelo touchArea, sem mudar o desenho`);
  const semEstado = contagem(n.botoesSemEstado);
  if (semEstado) problemas.push(`${plural(semEstado, 'botão', 'botões')} sem mudança no hover ou na pressão: estados pelo buttonStateTokens e scale(.97) na pressão`);
  const quebrados = contagem(n.linksQuebrados);
  if (quebrados) problemas.push(`${plural(quebrados, 'link', 'links')} com href vazio ou "#": endereço real ou <button> (auditButtonMarkup)`);
  const ctas = contagem(n.ctasHeroi);
  if (ctas > 2) problemas.push(`${ctas} CTAs na primeira tela: um primário, um secundário em contorno e um link (hierarchyCheck)`);
  if (aplicaveis.some((i) => i.id === 'cta-heroi') && n.ctasHeroi != null && !ctas) problemas.push('Nenhum CTA na primeira tela: CTA primário no herói pelo heroSpec e pelo ctaPlan');
  if (tem(n.sumario) && !tem(n.scrollSpy)) problemas.push('Sumário sem a seção atual marcada: scroll-spy pelo scrollSpyPick');
  if ((ctx.ancoras ?? 0) >= 4 && !tem(n.sumario)) problemas.push(`${ctx.ancoras} âncoras internas sem sumário: sumário fixo com scroll-spy (scrollSpyPick)`);
  if (larg != null && larg < 600 && n.menuCelular != null && !tem(n.menuCelular)) problemas.push(`Sem botão de menu em ${larg} px: gaveta em popover (MENU_MODERNO)`);

  return {
    medido: true,
    perfil: p,
    pontos: total ? Number((ganho / total).toFixed(2)) : 0,
    presentes,
    faltam: ordenar(faltam),
    naoMedidos,
    problemas,
  };
}

// ---------------------------------------------------------------------------
// Incremental plan
// ---------------------------------------------------------------------------

// Keeps what exists and picks the next 3, 4 or 5 missing items (boldness 1, 2 or 3) by weight. `rodada`
// (1 to 6) counts the waves planned over the same measurement: round r takes the window after the
// items the earlier rounds delivered, so every wave adds a little more; when the missing list runs out,
// the remaining slots deepen what is already there. After a new measurement, start again at round 1.
export function navigationPlan({ perfil = 'portal', presentes = [], faltam, destinos = 0, secoes = 0, ousadia = 2, rodada = 1 } = {}) {
  const p = normalizaPerfil(perfil);
  const o = clampOusadia(ousadia);
  const r = clampRodada(rodada);
  const quantos = QUANTOS_POR_OUSADIA[o];
  const nDestinos = Number(destinos) || 0;
  const nSecoes = Number(secoes) || 0;
  const ctx = { perfil: p, largura: null, telas: Math.max(TELAS_POR_PERFIL[p], nSecoes), destinos: nDestinos, ancoras: nSecoes, plano: true };
  const idDe = (x) => (typeof x === 'string' ? x : x?.id);
  const ja = new Set(presentes.map(idDe).filter(Boolean));

  let candidatos = faltam == null
    ? ITENS_NAVEGACAO.filter((i) => i.aplica(ctx) && !ja.has(i.id)).map((i) => i.id)
    : faltam.map(idDe).filter((id) => id && porId(id) && !ja.has(id));
  // Many destinations always bring the mega menu and the command palette into the plan.
  if (nDestinos > 12) for (const id of ['busca-comandos', 'mega-menu']) if (!ja.has(id) && !candidatos.includes(id)) candidatos.push(id);
  candidatos = [...new Set(candidatos)];

  const ordenados = ordenar(candidatos.map((id) => ({ ...porId(id), peso: pesoDe(porId(id), ctx) })));
  const inicio = (r - 1) * quantos;
  const entreguesAntes = ordenados.slice(0, inicio);
  const agora = ordenados.slice(inicio, inicio + quantos);
  const depois = ordenados.slice(inicio + quantos);

  const item = (i, aprofundar = false) => ({ id: i.id, nome: i.nome, peso: i.peso, como: aprofundar ? i.aprofundar : i.como, funcao: i.funcao, css: i.css, aprofundar });
  const itens = agora.map((i) => item(i));
  // Free slots deepen what already exists (present items and earlier rounds), heaviest first, rotating
  // past the slots earlier rounds already spent on deepening.
  const base = ordenar([...[...ja].map(porId).filter(Boolean).map((i) => ({ ...i, peso: pesoDe(i, ctx) })), ...entreguesAntes]);
  const gastos = Math.max(0, inicio - ordenados.length);
  for (let k = 0; itens.length < quantos && k < base.length; k++) {
    const alvo = base[(gastos + k) % base.length];
    if (!itens.some((x) => x.id === alvo.id)) itens.push(item(alvo, true));
  }

  const forma = navForm(nDestinos);
  // On the phone the 3 to 5 most used sections go to the bottom bar and the rest to the drawer; the mega
  // menu grid is never replicated (guide 29, rule 7).
  const formaCelular = nDestinos > 5
    ? { forma: 'barra-inferior-e-gaveta', motivo: '3 a 5 seções mais usadas na barra inferior; o resto na gaveta em popover, com acordeão por categoria' }
    : navForm(nDestinos, { celular: true });
  const paleta = nDestinos > 12 ? { funcao: 'commandSearch', atalho: 'Ctrl+K ou Cmd+K', botao: 'Buscar seção ou ação', maximo: 14, recentes: 5 } : null;
  const megaMenu = nDestinos > 12 ? { aPartirDeDestinos: MENU_MODERNO.megaMenu.aPartirDeDestinos, atrasoMs: MEGA_MENU_ATRASO_MS, como: MENU_MODERNO.megaMenu.como } : null;
  const mantem = [...ja, ...entreguesAntes.map((i) => i.id)];

  const linhas = [
    `- Navegação, rodada ${r} de 6 (perfil ${p}, ousadia ${o}): ${mantem.length ? `mantenha o que já funciona (${mantem.map((id) => porId(id)?.nome ?? id).join(', ')}) e ` : ''}acrescente ${itens.length} ${itens.length === 1 ? 'item' : 'itens'}, nada além disso.`,
    nDestinos ? `- Forma: ${forma.forma} para ${nDestinos} destinos (${forma.motivo}); no celular, ${formaCelular.forma} (${formaCelular.motivo}) (\`navForm\`).` : null,
    paleta ? `- Paleta de comandos: botão visível "${paleta.botao}" com a dica Ctrl K, atalho ${paleta.atalho}, até ${paleta.maximo} resultados e ${paleta.recentes} Recentes (\`commandSearch\`).` : null,
    megaMenu ? `- Mega menu: ${megaMenu.como}.` : null,
    ...itens.map((i, k) => `- ${k + 1}. ${i.aprofundar ? `Aprofundar ${minuscula(i.nome)}` : i.nome} (peso ${i.peso}): ${i.como}${i.como.includes(i.funcao) ? '' : ` (\`${i.funcao}\`)`}.`),
    depois.length ? `- Para as próximas rodadas: ${depois.map((i) => i.nome).join(', ')}.` : null,
    '- Botões e menus seguem `BOTAO_MODERNO` e `MENU_MODERNO`: oito tokens, scale(.97) em 80 a 120 ms, 44 px de toque, rótulo com verbo e objeto, popover com @starting-style e anchor positioning com reserva em @supports.',
  ].filter(Boolean);

  return { perfil: p, ousadia: o, rodada: r, quantos, forma, formaCelular, paleta, megaMenu, mantem, itens, depois: depois.map((i) => i.id), linhas };
}
