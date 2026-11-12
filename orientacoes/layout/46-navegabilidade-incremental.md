# Navegabilidade incremental: medir navegação, menus e botões e acrescentar o que falta a cada rodada
Fonte: guia de navegação do leadlovers2026, guia de botões do leadlovers2026 e vistoria de 12/11/2026

Complementa `06-navegacao-overlays-e-layout.md` (forma do menu e overlay nativo), `29-navegacao-leadlovers.md` (números de decisão da navegação) e `35-botoes-leadlovers.md` (botão como componente). Código: `src/algoritmos/layout/navegabilidade.mjs` (`scoreNavigation`, `navigationPlan`, `ITENS_NAVEGACAO`, `BOTAO_MODERNO`, `MENU_MODERNO`). Código completo de página: `receitas/layout/navegacao-e-botoes-modernos.md`.

## Essência

Todo site que chega já tem alguma navegação. O algoritmo lê o que existe (o bloco `m.navegacao` da medição), pontua de 0 a 1 contra os 14 itens que o perfil da página pede e devolve o que falta em ordem de peso. O plano acrescenta poucos itens por rodada: três, quatro ou cinco, conforme a ousadia. O que já funciona fica, e cada wave entrega um degrau a mais. Quando a lista de faltas acaba, as rodadas seguintes aprofundam o que já está no ar, trocando a versão básica de cada item pela versão exuberante.

Cada item traz o trecho de CSS moderno pronto. Seis recursos fazem quase todo o trabalho sem biblioteca: `popover` (camada que abre por cima da página por atributo de HTML), `@starting-style` (o estado de onde parte a animação de entrada), anchor positioning (caixa presa a outro elemento pelo próprio CSS), animação guiada pela rolagem (`animation-timeline: scroll()`, que avança com a barra de rolagem em vez do relógio), View Transitions (troca de página ou de estado animada pelo navegador) e container query (o componente se ajusta ao espaço que recebeu). Cada um entra dentro de `@supports`, com a reserva escrita ao lado.

## Regras de construção

1. Meça antes de mexer: `scoreNavigation(m.navegacao, { perfil, largura })`. Sem medição, a função devolve `medido: false`, pontos 0 e a lista inteira do perfil como falta, e o plano parte daí.
2. O perfil decide o que entra na conta. Breadcrumb só pesa no portal; progresso de leitura só na leitura; busca ou paleta no portal, no aplicativo e no painel; sumário no portal, na leitura e em página com 6 telas ou mais (ou com 4 âncoras internas); voltar ao topo em página com mais de 3 telas; menu do celular quando a medição foi feita abaixo de 600 px.
3. O peso decide a ordem. Peso 3 e 4 é estrutura (CTA no herói, menu do celular, sumário, paleta, mega menu); peso 2 é acabamento (menu fixo, rótulos, estados, toque, links, breadcrumb, progresso); peso 1 é assinatura (voltar ao topo, transição de página).
4. Item parcial conta metade. Sumário sem a seção atual marcada vale 1,5 de 3 e continua na lista com `parcial: true`.
5. Contagem que não veio na medição sai do denominador (vai para `naoMedidos`). Recurso que não veio conta como ausente e entra no plano.
6. O plano é incremental. `navigationPlan({ perfil, presentes, faltam, destinos, secoes, ousadia, rodada })` mantém tudo o que está em `presentes` e escolhe os próximos 3 (ousadia 1), 4 (ousadia 2) ou 5 (ousadia 3) por peso.
7. `rodada` vai de 1 a 6 e conta as waves planejadas sobre a mesma medição. A rodada 2 pega a janela seguinte à da rodada 1, e o que a rodada 1 entregou passa para `mantem`. Depois de medir de novo, volte à rodada 1.
8. Quando as faltas acabam, as vagas que sobram aprofundam o que existe, do item mais pesado para o mais leve, girando a cada rodada para não repetir. Cada item tem a sua versão aprofundada no campo `aprofundar` do catálogo.
9. Acima de 12 destinos, o plano traz o mega menu (`navForm`) e a paleta de comandos (`commandSearch`), com a paleta subindo para peso 4. Botão visível "Buscar seção ou ação" com a dica Ctrl K, até 14 resultados e 5 Recentes antes de digitar.
10. No celular, as 3 a 5 seções mais usadas vão para a barra inferior e o resto para a gaveta em `popover`, com acordeão por categoria. A grade do mega menu nunca é replicada no celular.
11. Botão moderno (`BOTAO_MODERNO`): oito tokens de componente (`buttonTokensCss`), estados derivados da marca por `color-mix` (`buttonStateTokens`), pressão em `scale(.97)` de 80 a 120 ms, área de toque de 44 px por `::after` (`touchArea`), rótulo com verbo e objeto (`ctaLabel`), ícone à esquerda opcional e nenhuma seta no fim por padrão (o atributo `data-seta` liga a seta quando o destino pede).
12. Três níveis bastam na página: primário preenchido, secundário em contorno e fantasma. Um primário por região (`hierarchyCheck`).
13. Menu moderno (`MENU_MODERNO`): cabeçalho fixo que encolhe com a rolagem em `transform` (nunca `height` nem `padding`), borda só quando gruda (`scroll-state(stuck: top)`), gaveta do celular em `popover` com `@starting-style`, submenu por anchor positioning com `anchor-scope`, e o item da página atual com `aria-current="page"` e um traço que desliza entre páginas por `view-transition-name`.
14. Sumário fixo no trilho a partir de 1.024 px, com `scroll-margin-top` nos títulos igual à altura do cabeçalho. A seção atual sai em CSS puro por `scroll-target-group: auto` e `:target-current`; a reserva é um `IntersectionObserver` nos limiares 0,1; 0,35; 0,6 e 0,9, com a seção de maior razão visível vencendo (`scrollSpyPick`).
15. Barra de progresso de 3 px por `transform: scaleX` com `animation-timeline: scroll(root block)`; a reserva é a variável `--lido` atualizada por um listener passivo.
16. Voltar ao topo: link redondo de 44 px para `#topo`, que aparece depois de 40% da primeira tela pela própria rolagem e respeita a safe-area no canto inferior.
17. Transição entre páginas com `@view-transition { navigation: auto; }` e `view-transition-name` único por elemento visível (cabeçalho, título, traço do menu). Sem suporte, a troca é seca e nada se perde.
18. Rótulo genérico ("Saiba mais", "Clique aqui", "Ver mais", "Leia mais", "Aqui") vira verbo e objeto em 2 a 4 palavras. É a troca mais barata da navegação.
19. Link com `href` vazio ou `#` ganha endereço real ou vira `<button>`. Os links do menu principal ganham Speculation Rules (pré-renderização da próxima página) com `eagerness: "moderate"`.
20. Nenhum hex cru no CSS: a cor sai de `var(--cor-acao)`, `var(--superficie)` e `color-mix`. O teste do repositório confere isso em todo trecho gerado.
21. Pontuação baixa vira plano, nunca bloqueio. O algoritmo só sugere.

## Especificações

### Itens, pesos e funções

| Item (`id`) | Peso | Perfil ou condição | Campo de `m.navegacao` | Função |
|---|---|---|---|---|
| CTA no herói (`cta-heroi`) | 3; 4 em landing e vitrine | todo perfil menos painel | `ctasHeroi` ≥ 1 | `ctaPlan`, `heroSpec` |
| Menu do celular (`menu-celular`) | 3 | largura abaixo de 600 px | `menuCelular` | `navForm` |
| Sumário com scroll-spy (`sumario-scroll-spy`) | 3; 4 na leitura | portal, leitura, 6 telas ou mais, 4 âncoras ou mais | `sumario` e `scrollSpy` (só sumário vale metade) | `scrollSpyPick` |
| Busca ou paleta de comandos (`busca-comandos`) | 3; 4 em aplicativo e painel ou acima de 12 destinos | portal, aplicativo, painel ou mais de 12 destinos | `buscaOuComandos` | `commandSearch` |
| Mega menu (`mega-menu`) | 3 | mais de 12 destinos | `megaMenu` (opcional) | `navForm` |
| Menu fixo (`menu-fixo`) | 2 | todo perfil | `menuFixo` | `MENU_MODERNO` |
| Rótulos com verbo e objeto (`rotulos-claros`) | 2 | todo perfil | `rotulosGenericos` = 0 | `ctaLabel` |
| Botões com estado (`botoes-com-estado`) | 2 | todo perfil | `botoesSemEstado` = 0 | `buttonStateTokens` |
| Área de toque de 44 px (`toque-confortavel`) | 2 | todo perfil | `botoesPequenos` = 0 | `touchArea` |
| Links sem href vazio (`links-integros`) | 2 | todo perfil | `linksQuebrados` = 0 | `auditButtonMarkup` |
| Breadcrumb (`breadcrumb`) | 2 | portal | `breadcrumb` | `MENU_MODERNO` |
| Progresso de leitura (`progresso-leitura`) | 2 | leitura | `progresso` | `readingMinutes` |
| Voltar ao topo (`voltar-topo`) | 1 | mais de 3 telas | `voltarTopo` | `BOTAO_MODERNO` |
| Transição de página (`transicao-pagina`) | 1 | todo perfil | `transicaoDePagina` | `signaturePlan` |

Telas assumidas por perfil quando a altura não vem na medição: leitura 8, portal 6, landing e vitrine 5, aplicativo e painel 2.

### Contrato de medição

| Campo | Tipo | O que conta |
|---|---|---|
| `botoes` | contagem | botões e links com cara de botão |
| `botoesPequenos` | contagem | área de toque abaixo de 40 px |
| `rotulosGenericos` | contagem | "saiba mais", "clique aqui", "ver mais", "leia mais", "aqui" |
| `botoesSemEstado` | contagem | nenhuma mudança detectável em `:hover` ou `:active` |
| `ctasHeroi` | contagem | links ou botões com cara de botão na primeira tela |
| `menuFixo` | sim ou não | cabeçalho `fixed` ou `sticky` |
| `menuCelular` | sim ou não | botão de menu visível abaixo de 600 px |
| `sumario` | sim ou não | `nav` ou lista de âncoras internas com 4 links ou mais |
| `scrollSpy` | sim ou não | item do sumário marcado como atual |
| `progresso` | sim ou não | barra de progresso de leitura |
| `voltarTopo`, `breadcrumb`, `buscaOuComandos`, `transicaoDePagina` | sim ou não | presença do recurso (busca vale campo, Ctrl+K ou `kbd`) |
| `ancoras` | contagem | links `#id` internos |
| `linksQuebrados` | contagem | `href` vazio ou `#` |
| `largura` | px | largura da tela medida |
| `telas`, `megaMenu` | opcionais | altura da página em telas e presença de mega menu |

### Tamanho do plano

| Ousadia | Itens por rodada | Rodadas para esvaziar 11 faltas |
|---|---|---|
| 1 | 3 | 4 (a quarta já aprofunda 1 item) |
| 2 | 4 | 3 (a terceira aprofunda 1 item) |
| 3 | 5 | 3 (a terceira aprofunda 4 itens) |

### Exemplo medido

Portal medido em 390 px com 12 botões, 2 pequenos, 3 rótulos genéricos, 4 sem estado, 1 CTA no herói, menu fixo, sumário sem scroll-spy, 9 âncoras e 1 link com `#`. Pontos 0,25 (6,5 de 26). Com 30 destinos e ousadia 2:

| Rodada | Itens | Para depois |
|---|---|---|
| 1 | paleta de comandos (peso 4), menu do celular, sumário com scroll-spy, mega menu | 7 itens |
| 2 | rótulos, estados, área de toque, links | breadcrumb, voltar ao topo, transição |
| 3 | breadcrumb, voltar ao topo, transição, aprofundar a paleta | nada |
| 4 | aprofundar CTA no herói, menu do celular, sumário e mega menu | nada |

## Receitas

### Botão moderno (`BOTAO_MODERNO.tokens` e `BOTAO_MODERNO.css`)

```css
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
  .botao[aria-busy="true"] { cursor: progress; min-inline-size: var(--botao-largura, 12ch); }
  .botao[aria-busy="true"]::before { content: ""; inline-size: 1em; block-size: 1em; border: 2px solid currentColor; border-inline-end-color: transparent; border-radius: 50%; animation: botao-girar .8s linear infinite; }
}
@keyframes botao-girar { to { rotate: 1turn; } }
```

### Menu moderno (`MENU_MODERNO.css`, trechos principais)

```css
/* Cabeçalho fixo que encolhe com a rolagem e ganha borda quando gruda */
.cabecalho { position: sticky; top: 0; z-index: 10; container-type: scroll-state; background: color-mix(in oklab, var(--superficie, white) 88%, transparent); view-transition-name: cabecalho; }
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

/* Página atual */
.menu a[aria-current="page"]::after { content: ""; position: absolute; inset: auto 12px -6px; block-size: 3px; border-radius: 3px; background: var(--cor-acao); view-transition-name: menu-atual; }
.menu li:has(a[aria-current="page"]) > button { font-weight: 650; }

/* Gaveta do celular em popover */
.menu-celular { margin: 0; inset: 0 0 0 auto; inline-size: min(86vw, 360px); block-size: 100dvh; border: 0; padding: 24px; opacity: 0; translate: 100% 0;
  transition: translate .28s cubic-bezier(.2, .8, .2, 1), opacity .28s, display .28s allow-discrete, overlay .28s allow-discrete; }
.menu-celular:popover-open { opacity: 1; translate: 0 0; }
@starting-style { .menu-celular:popover-open { opacity: 0; translate: 100% 0; } }
@supports not selector(:popover-open) { .menu-celular { position: static; opacity: 1; translate: none; block-size: auto; } }

/* Submenu preso ao botão do item */
.menu li { anchor-scope: --sub; }
.menu li > button { anchor-name: --sub; }
@supports (anchor-name: --a) {
  .submenu { position-anchor: --sub; position-area: block-end span-inline-end; position-try-fallbacks: flip-inline, flip-block; inset: auto; inline-size: max-content; margin-block-start: 6px; }
}
@supports not (anchor-name: --a) { .submenu { inset: 64px auto auto 16px; } }

/* Mega menu acima de 12 destinos */
.mega:popover-open { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px 24px; }
@supports (anchor-name: --a) {
  .menu { anchor-name: --menu-topo; }
  .mega { position-anchor: --menu-topo; position-area: block-end; position-try-fallbacks: flip-block; margin: 8px auto 0; }
}
```

O trecho de cada item (sumário, progresso, voltar ao topo, paleta, breadcrumb, transição) sai no campo `css` de `navigationPlan(...).itens` e está montado numa página inteira em `receitas/layout/navegacao-e-botoes-modernos.md`.

## Prompts prontos

Medir e planejar:

```text
Leia o bloco m.navegacao da medição desta página e rode
scoreNavigation(m.navegacao, { perfil: "<perfil>", largura: <px> }).
Depois rode navigationPlan({ perfil, presentes, faltam, destinos: <número de destinos do menu>, secoes: <número de h2>, ousadia: 2, rodada: 1 }).
Implemente só os itens de plano.itens, com o CSS de cada um e a reserva em @supports.
Mantenha tudo o que está em plano.mantem. Feche com a lista do que ficou em plano.depois.
```

Rodada seguinte sobre a mesma medição:

```text
Esta é a rodada <N> da navegação. Rode navigationPlan com rodada: <N> e os mesmos presentes e faltam.
O que as rodadas anteriores entregaram está em plano.mantem: não refaça.
Itens com aprofundar: true trocam a versão básica pela versão exuberante descrita em "como".
```

Botões:

```text
Troque os botões da página pela receita BOTAO_MODERNO: oito tokens em @layer tokens,
três níveis (data-v="primario", "secundario", "fantasma"), pressão em scale(.97) por 100 ms,
área de toque de 44 px por ::after, carregando com aria-busy e largura estável.
Reescreva cada rótulo genérico com ctaLabel (verbo e objeto, 2 a 4 palavras). Ícone só à esquerda; seta no fim só com data-seta.
```

Menu:

```text
Monte o cabeçalho pela receita MENU_MODERNO: sticky que encolhe por animation-timeline: scroll() em transform,
gaveta do celular em popover com @starting-style, submenu por anchor positioning com anchor-scope e reserva em
@supports not (anchor-name: --a), item atual com aria-current="page" e traço com view-transition-name.
Acima de 12 destinos, mega menu em popover ancorado e paleta de comandos com Ctrl+K e botão visível.
```

## Anti-padrões

- Refazer a navegação inteira numa rodada: a página muda de cara, o que funcionava some e ninguém mede o ganho.
- Repetir na rodada 2 o que a rodada 1 já entregou; ou pular a rodada 1 depois de medir de novo.
- Cabeçalho que encolhe animando `height`, `padding` ou `top`: cada quadro refaz o layout. Encolha com `translate` e `scale`.
- `display: grid` na regra base de um `popover`: a regra do autor vence o `display: none` do navegador e o painel fica sempre aberto. Ponha o `display` em `:popover-open`.
- Submenu com `anchor-name` repetido sem `anchor-scope`: todos os submenus se prendem ao último botão.
- `role="menu"` numa lista de links de navegação.
- Mega menu replicado no celular em vez de gaveta com acordeão.
- Hambúrguer no desktop com 5 a 7 destinos que cabem na barra.
- Paleta de comandos só por atalho, sem botão visível.
- Hex cru no hover ou na pressão; `opacity` no botão desabilitado inteiro; `transition: all`.
- Seta no fim de todo botão, por enfeite.
- "Saiba mais", "Clique aqui" e "Ver mais" como rótulo.
- `href="#"` como botão.
- Recurso moderno sem `@supports` e sem reserva escrita.
