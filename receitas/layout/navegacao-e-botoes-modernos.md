# Navegação e botões modernos: cabeçalho que encolhe, gaveta em popover, sumário com scroll-spy, progresso, voltar ao topo e botão em três níveis
Fonte: guia de navegação do leadlovers2026, guia de botões do leadlovers2026 e vistoria de 12/11/2026. Regras, pesos e plano por rodada em `orientacoes/layout/46-navegabilidade-incremental.md`; o CSS de cada peça sai de `src/algoritmos/layout/navegabilidade.mjs` (`BOTAO_MODERNO`, `MENU_MODERNO`, `navigationPlan(...).itens[].css`).

Página inteira em três blocos: HTML, CSS e menos de 1 KB de JavaScript. Tudo o que é recurso novo está dentro de `@supports`, com a reserva ao lado. Cor só por token (`oklch`, `color-mix`), sem hex.

| Peça | Recurso moderno | Reserva |
|---|---|---|
| Cabeçalho fixo que encolhe | `animation-timeline: scroll()` em `translate` e `scale`; borda por `scroll-state(stuck: top)` | cabeçalho fixo sem encolher |
| Menu do celular | `popover` com `@starting-style` e itens escalonados por `sibling-index()` | lista no fluxo da página |
| Submenu | anchor positioning com `anchor-scope` e `position-try-fallbacks` | caixa no canto, abaixo do cabeçalho |
| Sumário com scroll-spy | `scroll-target-group: auto` e `:target-current` | `IntersectionObserver` nos limiares 0,1; 0,35; 0,6 e 0,9 |
| Barra de progresso | `scaleX` por `animation-timeline: scroll()` | `--lido` por listener passivo |
| Voltar ao topo | aparece pela rolagem (`animation-range: 0 40vh`) | atributo `data-visivel` pelo mesmo listener |
| Botão | oito tokens, `color-mix`, `scale(.97)`, `contrast-color()` | cor de rótulo fixa |
| Troca de página | `@view-transition { navigation: auto; }` | troca seca |

## 1. HTML

```html
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Entregabilidade em 2026</title>
  <link rel="stylesheet" href="navegacao.css">
  <script type="speculationrules">
    { "prerender": [{ "where": { "selector_matches": ".menu a, .menu-celular a" }, "eagerness": "moderate" }] }
  </script>
</head>
<body>
  <div class="progresso" aria-hidden="true"></div>

  <header class="cabecalho" id="topo">
    <a class="marca" href="/">Marca</a>
    <nav class="principal" aria-label="Principal">
      <ul class="menu">
        <li><a href="/cursos">Cursos</a></li>
        <li><a href="/guias" aria-current="page">Guias</a></li>
        <li>
          <button type="button" popovertarget="sub-recursos">Recursos</button>
          <ul id="sub-recursos" class="submenu" popover>
            <li><a href="/modelos">Modelos prontos</a></li>
            <li><a href="/glossario">Glossário</a></li>
            <li><a href="/estudos">Estudos de caso</a></li>
          </ul>
        </li>
        <li><a href="/planos">Planos e preços</a></li>
      </ul>
    </nav>
    <a class="botao cta-topo" data-v="primario" href="/teste">Começar o teste grátis</a>
    <button class="botao botao-menu" data-v="fantasma" type="button" popovertarget="menu-celular">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      Menu
    </button>
  </header>

  <nav id="menu-celular" class="menu-celular" popover aria-label="Menu do celular">
    <ul>
      <li><a href="/cursos">Cursos</a></li>
      <li><a href="/guias" aria-current="page">Guias</a></li>
      <li><a href="/modelos">Modelos prontos</a></li>
      <li><a href="/glossario">Glossário</a></li>
      <li><a href="/planos">Planos e preços</a></li>
    </ul>
    <a class="botao" data-v="primario" href="/teste">Começar o teste grátis</a>
  </nav>

  <div class="pagina">
    <aside class="trilho">
      <details class="sumario-bloco">
        <summary>Nesta página</summary>
        <nav class="sumario" aria-label="Nesta página">
          <ol>
            <li><a href="#por-que">Por que o e-mail não chega</a></li>
            <li><a href="#autenticacao">SPF, DKIM e DMARC</a></li>
            <li><a href="#reputacao">Reputação do domínio</a></li>
            <li><a href="#lista">Higiene da lista</a></li>
            <li><a href="#medir">Como medir a entrega</a></li>
          </ol>
        </nav>
      </details>
    </aside>

    <main>
      <nav class="trilha" aria-label="Você está em">
        <ol>
          <li><a href="/">Início</a></li>
          <li><a href="/guias">Guias</a></li>
          <li><a href="/guias/entregabilidade" aria-current="page">Entregabilidade</a></li>
        </ol>
      </nav>
      <h1>Entregabilidade em 2026</h1>
      <p class="meta">8 min de leitura</p>
      <div class="acoes">
        <a class="botao" data-v="primario" href="/teste">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>
          Começar o teste grátis
        </a>
        <a class="botao" data-v="secundario" href="/planos">Ver planos e preços</a>
        <button class="botao" data-v="fantasma" type="button">Copiar o link</button>
      </div>

      <section id="por-que"><h2>Por que o e-mail não chega</h2><p>…</p></section>
      <section id="autenticacao"><h2>SPF, DKIM e DMARC</h2><p>…</p></section>
      <section id="reputacao"><h2>Reputação do domínio</h2><p>…</p></section>
      <section id="lista"><h2>Higiene da lista</h2><p>…</p></section>
      <section id="medir"><h2>Como medir a entrega</h2><p>…</p></section>
    </main>
  </div>

  <a class="botao voltar-topo" data-v="primario" href="#topo" aria-label="Voltar ao topo">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
  </a>

  <script type="module" src="navegacao.js"></script>
</body>
</html>
```

## 2. CSS (`navegacao.css`)

Tokens da página, os oito tokens do botão (`BOTAO_MODERNO.tokens`), o botão (`BOTAO_MODERNO.css`) e as peças do menu e da leitura. O CSS da página fica fora de camada e por isso vence as regras de `@layer components` sem precisar de especificidade maior.

```css
/* Tokens da página */
:root {
  --cor-acao: oklch(0.56 0.25 285);
  --cor-perigo: oklch(0.58 0.22 25);
  --superficie: oklch(0.99 0.005 285);
  --texto: oklch(0.22 0.03 285);
  --cabecalho-altura: 64px;
  color-scheme: light dark;
}
@media (prefers-color-scheme: dark) {
  :root { --cor-acao: oklch(0.72 0.19 285); --superficie: oklch(0.17 0.02 285); --texto: oklch(0.95 0.01 285); }
}

/* Botão: oito tokens */
@layer tokens {
  :root {
    --botao-fundo: var(--cor-acao);
    --botao-texto: white;
    --botao-fundo-hover: color-mix(in srgb, var(--botao-fundo) 86%, black);
    --botao-fundo-pressionado: color-mix(in srgb, var(--botao-fundo) 74%, black);
    --botao-borda: color-mix(in srgb, var(--botao-fundo) 60%, transparent);
    --botao-foco: color-mix(in srgb, var(--botao-fundo) 70%, white);
    --botao-raio: 10px;
    --botao-perigo: var(--cor-perigo);
  }
  @supports (color: contrast-color(red)) {
    :root { --botao-texto: contrast-color(var(--botao-fundo)); }
  }
  @media (prefers-color-scheme: dark) {
    :root { --botao-fundo-hover: color-mix(in srgb, var(--botao-fundo) 86%, white); --botao-fundo-pressionado: color-mix(in srgb, var(--botao-fundo) 72%, white); }
  }
}

/* Botão: primário, secundário e fantasma */
@layer components {
  .botao {
    --_fundo: var(--botao-fundo); --_texto: var(--botao-texto); --_borda: transparent;
    position: relative; display: inline-flex; align-items: center; justify-content: center; gap: .5em;
    min-block-size: 44px; padding: 10px 20px; border: 2px solid var(--_borda); border-radius: var(--botao-raio);
    background-color: var(--_fundo); color: var(--_texto);
    font-family: inherit; font-size: 1rem; font-weight: 600; line-height: 1.2; text-decoration: none;
    cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
    transition: background-color .16s ease-out, border-color .16s ease-out, box-shadow .16s ease-out, transform .1s cubic-bezier(.2, .8, .2, 1);
  }
  .botao::after { content: ""; position: absolute; inset: 50% auto auto 50%; translate: -50% -50%; inline-size: max(100%, 44px); block-size: max(100%, 44px); }
  .botao > svg:first-child { inline-size: 1.25em; block-size: 1.25em; flex: none; }
  .botao[data-seta] > svg:last-child { transition: translate .16s ease-out; }
  .botao[data-v="secundario"] { --_fundo: transparent; --_texto: var(--botao-fundo); --_borda: var(--botao-borda); }
  .botao[data-v="fantasma"] { --_fundo: transparent; --_texto: currentColor; }
  @media (hover: hover) {
    .botao:hover:not(:disabled, [aria-disabled="true"]) { --_fundo: var(--botao-fundo-hover); }
    .botao[data-v="secundario"]:hover:not(:disabled, [aria-disabled="true"]) { --_fundo: color-mix(in srgb, var(--botao-fundo) 10%, transparent); }
    .botao[data-v="fantasma"]:hover:not(:disabled, [aria-disabled="true"]) { --_fundo: color-mix(in srgb, currentColor 8%, transparent); }
    .botao[data-seta]:hover:not(:disabled, [aria-disabled="true"]) > svg:last-child { translate: 3px 0; }
  }
  .botao:active:not(:disabled, [aria-disabled="true"]) { --_fundo: var(--botao-fundo-pressionado); transform: scale(.97); }
  .botao[data-v="secundario"]:active:not(:disabled, [aria-disabled="true"]) { --_fundo: color-mix(in srgb, var(--botao-fundo) 18%, transparent); }
  .botao[data-v="fantasma"]:active:not(:disabled, [aria-disabled="true"]) { --_fundo: color-mix(in srgb, currentColor 14%, transparent); }
  .botao:focus-visible { outline: 3px solid var(--botao-foco); outline-offset: 3px; }
  .botao:disabled, .botao[aria-disabled="true"] { --_fundo: color-mix(in srgb, var(--botao-fundo) 40%, var(--superficie, white)); cursor: not-allowed; }
  .botao[data-v="secundario"]:is(:disabled, [aria-disabled="true"]), .botao[data-v="fantasma"]:is(:disabled, [aria-disabled="true"]) { --_fundo: transparent; --_texto: color-mix(in srgb, currentColor 45%, transparent); }
  .botao[aria-busy="true"] { cursor: progress; min-inline-size: var(--botao-largura, 12ch); }
  .botao[aria-busy="true"]::before { content: ""; inline-size: 1em; block-size: 1em; border: 2px solid currentColor; border-inline-end-color: transparent; border-radius: 50%; animation: botao-girar .8s linear infinite; }
}
@keyframes botao-girar { to { rotate: 1turn; } }

/* Página */
body { margin: 0; background: var(--superficie); color: var(--texto); font: 400 1.0625rem/1.6 system-ui, sans-serif; }
a { color: inherit; }
.pagina { display: grid; gap: 48px; max-inline-size: 1200px; margin-inline: auto; padding: 32px max(16px, env(safe-area-inset-left)); }
@media (width >= 1024px) { .pagina { grid-template-columns: 240px minmax(0, 1fr); } }
.acoes { display: flex; flex-wrap: wrap; gap: 12px; margin-block: 24px 48px; }
.meta { opacity: .72; }

/* Cabeçalho fixo que encolhe com a rolagem */
.cabecalho {
  position: sticky; top: 0; z-index: 10; container-type: scroll-state;
  display: flex; align-items: center; gap: 24px; min-block-size: var(--cabecalho-altura);
  padding-inline: max(16px, env(safe-area-inset-left)) max(16px, env(safe-area-inset-right));
  background: color-mix(in oklab, var(--superficie, white) 88%, transparent);
  view-transition-name: cabecalho;
}
.marca { font-weight: 800; font-size: 1.25rem; text-decoration: none; }
.principal { margin-inline-start: auto; }
@supports (backdrop-filter: blur(1px)) { .cabecalho { backdrop-filter: saturate(1.4) blur(14px); } }
@supports not (backdrop-filter: blur(1px)) { .cabecalho { background: var(--superficie, white); } }
@supports (animation-timeline: scroll()) {
  .cabecalho { animation: cabecalho-encolhe linear both; animation-timeline: scroll(root block); animation-range: 0 160px; }
  .cabecalho .marca { animation: marca-encolhe linear both; animation-timeline: scroll(root block); animation-range: 0 160px; transform-origin: 0 50%; }
}
@keyframes cabecalho-encolhe { to { translate: 0 -10px; box-shadow: 0 10px 30px -18px color-mix(in oklab, black 45%, transparent); } }
@keyframes marca-encolhe { to { scale: .84; translate: 0 5px; } }
@supports (container-type: scroll-state) {
  @container scroll-state(stuck: top) { .cabecalho > * { border-block-end: 1px solid color-mix(in oklab, currentColor 12%, transparent); } }
}

/* Menu e página atual */
.menu { display: flex; gap: 4px; margin: 0; padding: 0; list-style: none; }
.menu a, .menu button { display: inline-flex; align-items: center; min-block-size: 44px; padding-inline: 12px; border: 0; border-radius: 10px; background: none; color: inherit; font: inherit; text-decoration: none; cursor: pointer; }
.menu a { position: relative; }
.menu a[aria-current="page"] { font-weight: 650; }
.menu a[aria-current="page"]::after { content: ""; position: absolute; inset: auto 12px -6px; block-size: 3px; border-radius: 3px; background: var(--cor-acao); view-transition-name: menu-atual; }
.menu li:has(a[aria-current="page"]) > button { font-weight: 650; }

/* Submenu preso ao botão do item */
.menu li { anchor-scope: --sub; }
.menu li > button { anchor-name: --sub; }
.submenu {
  margin: 0; border: 0; border-radius: 14px; padding: 8px; min-inline-size: 220px; list-style: none;
  background: var(--superficie); color: inherit; box-shadow: 0 20px 50px -24px color-mix(in oklab, black 50%, transparent);
  opacity: 0; translate: 0 -4px; transition: opacity .2s, translate .2s, display .2s allow-discrete, overlay .2s allow-discrete;
}
.submenu:popover-open { opacity: 1; translate: 0 0; }
@starting-style { .submenu:popover-open { opacity: 0; translate: 0 -4px; } }
@supports (anchor-name: --a) {
  .submenu { position-anchor: --sub; position-area: block-end span-inline-end; position-try-fallbacks: flip-inline, flip-block; inset: auto; inline-size: max-content; margin-block-start: 6px; }
}
@supports not (anchor-name: --a) { .submenu { inset: 64px auto auto 16px; } }

/* Menu do celular em popover */
.botao-menu { display: none; }
@media (width < 600px) {
  .principal, .cta-topo { display: none; }
  .botao-menu { display: inline-flex; margin-inline-start: auto; }
}
.menu-celular {
  margin: 0; inset: 0 0 0 auto; inline-size: min(86vw, 360px); block-size: 100dvh; border: 0; padding: 24px;
  padding-block-end: max(24px, env(safe-area-inset-bottom));
  background: var(--superficie, white); color: inherit;
  opacity: 0; translate: 100% 0;
  transition: translate .28s cubic-bezier(.2, .8, .2, 1), opacity .28s, display .28s allow-discrete, overlay .28s allow-discrete;
}
.menu-celular:popover-open { opacity: 1; translate: 0 0; }
@starting-style { .menu-celular:popover-open { opacity: 0; translate: 100% 0; } }
.menu-celular::backdrop { background: color-mix(in oklab, black 45%, transparent); }
.menu-celular ul { margin: 0 0 24px; padding: 0; list-style: none; }
.menu-celular a:not(.botao) { display: flex; align-items: center; min-block-size: 48px; font-size: 1.125rem; text-decoration: none; }
.menu-celular .botao { inline-size: 100%; }
@supports (transition-delay: calc(sibling-index() * 1ms)) {
  .menu-celular li { transition: opacity .3s, translate .3s; transition-delay: calc(sibling-index() * 30ms); }
  @starting-style { .menu-celular:popover-open li { opacity: 0; translate: 16px 0; } }
}
@supports not selector(:popover-open) { .menu-celular { position: static; opacity: 1; translate: none; block-size: auto; } }

/* Breadcrumb */
.trilha { container-type: inline-size; font-size: .9375rem; }
.trilha ol { display: flex; flex-wrap: wrap; gap: 4px 8px; margin: 0; padding: 0; list-style: none; }
.trilha li + li::before { content: "/"; margin-inline-end: 8px; opacity: .45; }
.trilha [aria-current="page"] { font-weight: 650; view-transition-name: trilha-atual; }
@container (inline-size < 420px) { .trilha li:not(:first-child, :nth-last-child(-n + 2)) { display: none; } }

/* Sumário com scroll-spy */
h2[id], section[id] { scroll-margin-top: calc(var(--cabecalho-altura) + 16px); }
.sumario-bloco summary { min-block-size: 44px; display: flex; align-items: center; font-weight: 650; cursor: pointer; }
.sumario ol { margin: 0; padding: 0; list-style: none; }
.sumario a { display: block; padding: 6px 12px; border-inline-start: 2px solid color-mix(in oklab, currentColor 12%, transparent); text-decoration: none; transition: color .2s, border-color .2s; }
.sumario a[aria-current="true"] { color: var(--cor-acao); border-inline-start-color: var(--cor-acao); font-weight: 650; }
@supports (scroll-target-group: auto) {
  .sumario ol { scroll-target-group: auto; }
  .sumario a:target-current { color: var(--cor-acao); border-inline-start-color: var(--cor-acao); font-weight: 650; }
}
@media (width >= 1024px) {
  .trilho { position: sticky; top: calc(var(--cabecalho-altura) + 16px); align-self: start; max-block-size: calc(100dvh - var(--cabecalho-altura) - 32px); overflow: auto; overscroll-behavior: contain; }
  .sumario-bloco summary { display: none; }
}

/* Barra de progresso de leitura */
.progresso { position: fixed; inset: 0 0 auto; z-index: 11; block-size: 3px; background: var(--cor-acao); transform-origin: 0 50%; transform: scaleX(var(--lido, 0)); }
@supports (animation-timeline: scroll()) { .progresso { animation: progresso-ler linear both; animation-timeline: scroll(root block); } }
@keyframes progresso-ler { from { transform: scaleX(0); } to { transform: scaleX(1); } }

/* Voltar ao topo */
.voltar-topo.botao {
  position: fixed; inset: auto max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) auto; z-index: 10;
  inline-size: 48px; block-size: 48px; padding: 0; border-radius: 50%;
}
@supports (animation-timeline: scroll()) {
  .voltar-topo.botao { animation: topo-aparece linear both; animation-timeline: scroll(root block); animation-range: 0 40vh; }
}
@supports not (animation-timeline: scroll()) {
  .voltar-topo.botao { transition: opacity .2s, visibility .2s; }
  .voltar-topo.botao:not([data-visivel]) { opacity: 0; visibility: hidden; }
}
@keyframes topo-aparece { from { opacity: 0; visibility: hidden; translate: 0 16px; scale: .9; } }

/* Troca de página */
@view-transition { navigation: auto; }
::view-transition-old(root), ::view-transition-new(root) { animation-duration: .32s; animation-timing-function: cubic-bezier(.2, .8, .2, 1); }
h1 { view-transition-name: titulo; }
```

## 3. JavaScript (`navegacao.js`, menos de 1 KB)

Só entra onde falta recurso: abre o sumário no desktop, faz o progresso e o voltar ao topo onde não há `animation-timeline` e marca a seção atual onde não há `scroll-target-group`. A seção vencedora segue `scrollSpyPick`: a de maior razão visível. São 1.017 bytes sem minificar.

```js
const d = document, r = d.documentElement, q = (s) => d.querySelector(s);
const largo = matchMedia('(min-width: 1024px)'), abrir = () => (q('.sumario-bloco').open = largo.matches);
largo.onchange = abrir; abrir();
if (!CSS.supports('animation-timeline: scroll()')) {
  const ler = () => {
    r.style.setProperty('--lido', (scrollY / (r.scrollHeight - innerHeight || 1)).toFixed(3));
    q('.voltar-topo').toggleAttribute('data-visivel', scrollY > innerHeight * .4);
  };
  addEventListener('scroll', ler, { passive: true }); ler();
}
if (!CSS.supports('scroll-target-group: auto')) {
  const razao = {};
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => (razao[e.target.id] = e.intersectionRatio));
    const [atual] = Object.entries(razao).sort((a, b) => b[1] - a[1])[0];
    d.querySelectorAll('.sumario a').forEach((a) => (a.ariaCurrent = a.hash == '#' + atual ? 'true' : null));
  }, { threshold: [.1, .35, .6, .9] });
  d.querySelectorAll('main section[id]').forEach((s) => io.observe(s));
}
```

## 4. Conferência rápida

| O que olhar | Como |
|---|---|
| Botão em três níveis | um primário por região; secundário em contorno; fantasma sem fundo |
| Pressão | `scale(.97)` em 100 ms, ação ao soltar |
| Toque | `::after` com `max(100%, 44px)` em todo `.botao` |
| Cabeçalho | encolhe 10 px nos primeiros 160 px de rolagem, só com `translate` e `scale` |
| Gaveta | abre pela direita em 280 ms, fecha com Esc e com clique fora (comportamento do `popover`) |
| Sumário | seção atual acesa em 1.024 px ou mais; abaixo disso, `details` fechado no topo |
| Progresso e voltar ao topo | a barra cresce até o fim da página; o botão aparece depois de 40% da primeira tela |
| Cor | nenhum hex no CSS (`auditCss` e `auditButtonCss` passam) |
