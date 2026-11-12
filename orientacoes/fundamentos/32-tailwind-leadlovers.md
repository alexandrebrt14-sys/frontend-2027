# Tailwind do leadlovers2026: @theme, tokens, tema, plataforma e sites densos
Fonte: guia Tailwind do leadlovers2026, brasilgeo.ai/leadlovers2026/design/tailwind/ (2026).

Complementa `03-identidade-tokens-css-moderno.md` (identidade, OKLCH, camadas, DESIGN.md em linhas gerais, tabela de Baseline). Aqui entra o que o guia acrescenta: a divisão de onde cada regra mora, as armadilhas da geração por IA, a ponte `@theme inline`, a cascata com e sem camada, o que cada uma das quatro oficinas calcula, a anatomia dos nove elementos de um site denso e os números da auditoria de 26 sites. Blocos de código literais ficam em `receitas/fundamentos/tailwind-leadlovers.md`.

## Essência

O Tailwind 4 trocou o `tailwind.config.js` por um bloco `@theme` dentro do próprio CSS: cada token declarado vira classe (`--color-marca` gera `bg-marca`, `text-marca`, `border-marca`) e continua disponível como variável CSS comum. A versão corrente é a 4.3.3 (16/07/2026), com motor em Rust e Lightning CSS embutido; o build completo caiu de 378 para 100 ms, o incremental de 44 para 5 ms e o rebuild sem CSS novo ficou em 192 microssegundos. A arquitetura cabe numa frase: CSS nativo no arquivo de estilos, Tailwind 4 para compor as telas, sem CSS-in-JS salvo necessidade explícita. A pergunta que decide o destino de cada regra é o que ela descreve: aparência de uma tela vira classe, comportamento do sistema vira CSS de verdade, o que se repete vira token com nome de papel. As oficinas do guia mostram cadeias completas e mecânicas (JSON de tokens até a classe, DESIGN.md até o `@theme`, componente portátil por contêiner, site denso com nove técnicas nativas), cada uma com falha reproduzível e critério de aceite.

## Regras de construção

### Onde cada regra mora

1. Aparência de um elemento vira classe utilitária no JSX. Comportamento do sistema (cascata, grade, estados globais) vira CSS em arquivo próprio. O que se repete em toda parte vira token no `@theme`.
2. Token leva nome de papel, nunca de tom: `--color-text-secondary` diz onde o valor é usado e acompanha o tema; `--color-slate-700` só diz qual é a cor.
3. Classe repetida três vezes vira componente. Em React, acima de duas condições de classe, mova a decisão para uma função de variantes ou para o `cva` (biblioteca de variantes tipadas). Conflitos de classe se resolvem com `tailwind-merge` 3.6.0, que cobre o Tailwind 4.3.
4. Trocar para motor tipado (vanilla-extract, Panda CSS) exige dois números antes: quantos tokens errados chegaram à produção no trimestre e o custo de cada conserto. O desempenho deixou de ser argumento, porque os três geram CSS estático no build.
5. Aninhamento nativo (`&:hover` dentro do bloco do componente) está em Baseline desde 2023 e dispensa Sass. Do Sass restam funções, mixins e laços; conte quantos o projeto usa antes de manter a dependência.

### Armadilhas da geração por IA

6. Use sempre nomes completos de classe. O compilador lê o código como texto puro; `bg-${cor}-500` não gera CSS nenhum e a interface quebra em silêncio. Use um mapa de variantes com as strings inteiras escolhidas por chave. Para forçar classes que o scan não vê, use `@source inline()` (a safelist da versão 4).
7. Proibido hex fixo em componente. Hex cravado no tema escuro é o erro de contraste número um em código gerado (`#1a1a1a` vira preto sobre preto). Varra o código por hex cru em propriedade de cor e troque cada achado por token. Meta: zero.
8. Proibido `!important`, animar `height`, largura ou margem, animação infinita, recurso Newly sem `@supports` e dependência nova quando o nativo cobre.
9. O agente aprendeu com texto publicado até uma data e desconhece o que veio depois sem saber que desconhece. O antídoto é a convenção escrita no repositório com data de revisão ao lado. O arquivo de instruções fica abaixo de 200 linhas, com instruções concretas e verificáveis; instrução é contexto, e o que precisa ser garantido exige hook.
10. O `@supports` testa a propriedade exata que está escrita no código. Testar outra da mesma família dá falsa segurança.

### Instalação e comandos

11. Fixe versão exata: `npm install --save-dev --save-exact tailwindcss@4.3.3 @tailwindcss/cli@4.3.3`. Migração da linha 3: `npx @tailwindcss/upgrade` (Node 20 ou superior), em branch novo, revisando o diff. Navegadores mínimos do Tailwind 4: Chrome 111, Safari 16.4, Firefox 128.
12. O CSS escrito à mão fica fora do motor e continua precisando de minificação e prefixo. Aponte o Lightning CSS autônomo para ele, com o alvo de navegadores declarado uma vez, em vez de acoplar um segundo pipeline de PostCSS.
13. A página oficial informa que a maioria dos projetos entrega menos de 10 kB de CSS, porque o build emite só as classes encontradas. Use esse número como teto de partida de uma landing.

### Tokens e @theme

14. Ordem de adoção: cor, espaçamento, tipografia, nos primeiros minutos do projeto, antes da primeira tela. Espaçamento base de 4 px.
15. Prefixos que geram utilitários: `--color-*`, `--font-*`, `--text-*` (com `--text-x--line-height`), `--font-weight-*`, `--radius-*`, `--spacing-*`. Cor nasce em OKLCH com escala de 50 a 950.
16. Estados por cálculo, não por valor: oito matizes com quatro estados custam 32 valores à mão ou oito tokens e uma função, `color-mix(in oklch, var(--marca) 88%, white)`. O `in oklch` evita o cinza que a mistura em sRGB produz no meio do caminho.
17. Diretivas: `@theme` (define tokens e gera classes), `@theme inline` (ponte para variáveis de outro arquivo: o utilitário carrega `var(--x)` em vez do valor copiado, então a troca de tema continua valendo), `@source` e `@source inline()`, `@utility`, `@variant` (aceita variantes compostas desde a 4.3), `@custom-variant`, `@config` e `@plugin` (ponte legada). Novidades: 4.1 trouxe `text-shadow-*`, `mask-*`, `drop-shadow` colorido e variantes `pointer-*`; 4.3 trouxe utilitários de scrollbar, `@container-size` para consulta de altura, `zoom-*` e `tab-*`.
18. A ponte `@theme inline` fica no nível superior do arquivo, uma única vez, fora de qualquer seletor. Colar o bloco escuro dentro dela é o erro mais comum.
19. Estados sem JavaScript: `focus-visible:` (não `focus:`, que devolve o anel a todo clique), `group-hover:` (exige `group` no pai), `peer-checked:` (o irmão vem antes na marcação), `disabled:`, `motion-safe:`, `dark:`, `data-*`, `aria-*`, `has-*`.

### Tema claro e escuro

20. O tema muda só as variáveis, nunca as classes: redefina os tokens em `:root[data-theme="dark"]` e a mesma classe `bg-action` muda de cor. Um arquivo gerado por tema; o escuro entra com `layer(base)`.
21. O `dark:` do Tailwind segue `prefers-color-scheme` por padrão. Com botão de tema, sobrescreva com `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`.
22. `light-dark()` segue o `color-scheme` do elemento. O seletor manual funciona: `color-scheme: dark` em `[data-theme="dark"]` e `color-scheme: light` em `[data-theme="light"]`; `color-scheme: light dark` no `:root` acompanha o sistema. Escreva a cor de retaguarda na linha anterior.
23. `contrast-color()` devolve só preto ou branco, está em Newly (Chrome 147, Firefox 146, Safari 26) e entra atrás de `@supports`, com token de reserva ao lado.
24. Extensão (lente exuberante): dê a cada tema a própria personalidade, com acento saturado, fundo em malha de gradientes e sombra tingida da marca em 20 a 45% de opacidade no escuro; o guia mede 1 a 5% nos sites sóbrios e esse regime fica como opção "editorial" declarada no DESIGN.md.

### Cascata e camadas

25. Entre declarações normais da mesma origem em camadas diferentes, a última camada declarada vence. Regra normal fora de camada vence todas as camadas, mesmo com seletor fraco. Com `!important` a ordem se inverte. Especificidade só decide entre regras do mesmo grupo.
26. O Tailwind 4 usa `theme, base, components, utilities`. Declare a ordem uma vez no topo (`@layer theme, base, components, utilities;`) e coloque a camada do componente antes de `utilities`. Todo CSS seu fora de camada passa por cima dos utilitários: meça o número de regras fora de camada na folha global.
27. `@scope (.raiz) to (.limite)` limita onde os seletores se aplicam e não isola a cascata: fonte e cor herdadas atravessam a fronteira e regras externas ainda alcançam os elementos. Redeclare a propriedade no conteúdo interno quando quiser outra.

### Container queries, estado por token e plataforma

28. Container query está no core: `@container` no pai, `@sm:` e `@md:` nos filhos, nomeado como `@container/main`. Um componente que mede a janela (`@media`) espreme na coluna lateral; o que mede o contêiner serve em qualquer lugar. Declare `container: nome / inline-size` na coluna, e use o mesmo nome na regra.
29. Style queries leem um token herdado: o pai declara `--estado: alerta` e título, selo e borda se ajustam lendo o mesmo token. O visual normal fica fora do bloco e a consulta acrescenta a camada, atrás de `@supports`.
30. Popover e anchor: `popover` no painel, `anchor-name` no botão, `position-anchor`, `position-area: bottom span-right`, `position-try-fallbacks: flip-block, flip-inline`, reserva em JS onde falta suporte. Entrada com `@starting-style` e `transition ... allow-discrete`.
31. Animar `height: auto` pela plataforma: `interpolate-size: allow-keywords` e `calc-size(auto, min(size, 24rem))`, só Chromium 129 ou mais, atrás de `@supports`; onde falha, o painel abre sem animação. Animar altura ainda custa layout.
32. Masonry virou `display: grid-lanes` (decisão do CSSWG de 13/11/2025; Safari 26.4 de 24/03/2026 foi o primeiro). Produção exige reserva em colunas CSS.
33. Chrome passa a ciclos de duas semanas a partir da versão 153 (08/09/2026). Política de adoção escrita deixou de ser luxo.
34. Fontes: `size-adjust` e `ascent-override` aproximam a fonte de reserva da fonte da marca; não garantem CLS zero, confira quebras de linha e deslocamento real.

### Política de adoção Baseline

35. Widely Available entra livre. Newly Available entra sempre atrás de `@supports` com fallback funcional. Fora do Baseline só sob pedido, como melhoria que degrada limpo. Confirme o selo em webstatus.dev ou caniuse antes de afirmar. O nativo vence a dependência. Cole a política no arquivo de instruções com a data da revisão ao lado de cada regra.
36. Retrato de 18/08/2026 (web-features): Widely para container queries (desde 14/08/2025), OKLCH e `color-mix()` (09/11/2025), `subgrid` (15/03/2026) e `:has()` (19/06/2026); Newly para View Transitions de mesmo documento (14/10/2025), `::details-content`, anchor (jan/2026), `@scope` (mar/2026), `contrast-color()` (abr/2026), `:open`, style queries (mai/2026) e `field-sizing` (jun/2026); `light-dark()` Newly com Widely previsto para cerca de nov/2026; fora do Baseline: carrossel CSS (`::scroll-button`, `::scroll-marker`, só Chromium 135 ou mais), `@function`, `if()`, `sibling-index()`, `corner-shape`, `reading-flow`, `text-box-trim` e View Transitions entre documentos.

### Medidas de 26 sites de alto padrão

37. Contêiner de 1200 px (25 de 26 sites). Espaçamento em base 4. Entre seções 80 px. Cartão com padding de 24 px e gap de 16. Coluna de leitura de 480 a 560 px. Grade de 2 colunas acima de 480 px de contêiner.
38. Raio em três regimes: pílula, médio (8 a 40 px na medição; o pedido pronto trabalha com 8 a 16) ou reto (0 a 4). Um acento racionado sobre neutro quente, texto em quase-preto, canvas nunca `#fff` puro, elevação por empilhar superfícies com fio de 1 px, sombra tingida da marca de 1 a 5%. OKLCH apareceu em zero das 26 fichas: copie a disciplina métrica e mantenha a base em OKLCH.
39. Extensão (lente exuberante): estas medidas são o piso estrutural. Sobre elas suba o volume com um segundo e um terceiro acento de papel escrito, gradiente de marca, display enorme em `clamp()` (ver `03`) e brilho colorido; o esqueleto de 1200, 80, 24 e 16 mantém a composição legível enquanto o resto cresce.

## O que a oficina de DESIGN.md gera

O DESIGN.md é o arquivo de identidade que o agente lê antes de desenhar: um bloco YAML de tokens entre linhas `---` e, depois, oito seções em prosa (visão geral, cores, tipografia, layout, elevação e profundidade, formas, componentes, fazer e evitar). O pacote `@google/design.md` (Google Labs, alfa) tem `lint`, `diff` e `export`; o catálogo `getdesign.md` (VoltAgent, `awesome-design-md`, MIT) serve para estudar a estrutura, nunca como ponto de partida visual: a página publicada leva cores, fonte e nome da sua marca. Rode o `lint` no `prebuild`.

A oficina é um conversor determinístico, com `lerYaml`, `resolver`, `converter` e razão de luminância. O que ela faz, na ordem:

1. Recorta o bloco entre `---` (se houver) e remove comentário fora de aspas: `#` no início ou precedido de espaço abre comentário.
2. Lê mapas por indentação em espaços e escalares. Tabulação na indentação gera erro e a linha é ignorada. Lista (`- `) fica fora do subconjunto e gera nota. Nome repetido gera aviso e vale o último. Cor sem aspas (`primary: #9C3D1E`) gera aviso, mas o leitor recupera o valor; um leitor YAML comum devolve vazio sem erro de compilação.
3. Seções aceitas: `colors`, `typography` (`fontFamily`, `fontSize`, `fontWeight`, `lineHeight`), `rounded`, `spacing`. Outras seções geram nota e saem do `@theme`.
4. Resolve referências `{colors.primary}` em cadeia, com limite de 8 saltos, detecção de ciclo (erro com o caminho `a → b → a`), erro para nome inexistente e erro para referência que aponta a um grupo.
5. Cor só em hexadecimal de 3 ou 6 dígitos; outro formato gera aviso. O hex sai em maiúsculas.
6. Converte o nome de camelCase para kebab em minúsculas (`inkMuted` vira `ink-muted`; caracteres fora de `a-z0-9-` viram hífen) e emite uma variável por token, recusando nome repetido.
7. Mede razão de luminância entre cores de texto e de fundo, formada pelos nomes (ver tabela). Todo `on-*` é medido também sobre a cor que acompanha.

| Origem no YAML | Variável no `@theme` | Utilitário gerado |
|---|---|---|
| `colors.<nome>` | `--color-<nome>` | `bg-`, `text-`, `border-` |
| `typography.<nome>.fontFamily` | `--font-<nome>` | `font-<nome>` |
| `typography.<nome>.fontSize` | `--text-<nome>` | `text-<nome>` |
| `typography.<nome>.lineHeight` (só com `fontSize`) | `--text-<nome>--line-height` | entrelinha de `text-<nome>` |
| `typography.<nome>.fontWeight` | `--font-weight-<nome>` | `font-<nome>` (peso) |
| `rounded.<nome>` | `--radius-<nome>` | `rounded-<nome>` |
| `spacing.<nome>` | `--spacing-<nome>` | `p-`, `m-`, `gap-` |

| Papel inferido do nome | Expressão reconhecida |
|---|---|
| Texto | `ink`, `text`, `fg` como palavra do nome, ou começa com `on-` |
| Fundo | `canvas`, `bg`, `background`, `surface`, `paper`, `white` (e que não seja texto) |

No exemplo do Ateliê Barro Vivo (7 cores, 2 famílias tipográficas, 3 raios, 4 espaços, 22 variáveis no total), `on-primary` sobre `primary` dá 6,77:1; sobre `canvas`, 1,08:1; sobre `surface`, 1,00:1; `ink` sobre `canvas`, 15,02:1. O uso da tabela na lente do repositório: ela é a lista das combinações que a identidade proíbe. `on-*` só acompanha a cor de mesmo nome, e essa linha entra na seção "Fazer e evitar" do DESIGN.md.

O script `conferir-cores.mjs` fecha o circuito do lado da tela: varre `.html`, `.css`, `.jsx`, `.tsx`, `.astro`, `.vue` e `.svelte`, extrai todo hexadecimal (3 ou 6 dígitos), normaliza `#abc` para `#AABBCC` e reprova com arquivo e linha o que não consta no `@theme`, como `bg-[#8A2D10]`. Na primeira rodada um literal igual ao de um token passa; numa segunda, reprove também os literais iguais, para que a troca do valor no DESIGN.md chegue a todos os lugares. Métricas de produção: hex fora do tema por release (meta zero) e tempo entre uma mudança no DESIGN.md e a publicação.

## O que a oficina de tokens calcula (JSON até a classe)

Fluxo de seis elos: token JSON (formato DTCG 2025.10, `$value` e `$type`) → alias → função de resolução → `tokens.css` → ponte `@theme inline` → classe `bg-action`. O conversor da página cobre os quatro primeiros; os dois últimos acontecem na máquina com a CLI do Tailwind.

- Contrato: grupos `primitive` e `semantic`, papéis `surface`, `text`, `action`, `on-action`. Cor em sRGB, opaca, três componentes entre 0 e 1. Semântico é uma string entre chaves; primitivo guarda valor, nunca referência.
- `resolver(caminho, vistos)`: recusa caminho fora do contrato, ciclo (conjunto de vistos) e tipo diferente de `color`; devolve três canais de 0 a 255 (`Math.round(n * 255)`).
- Pares de cor: o script lê texto sobre superfície e on-action sobre action, nos dois temas. O par 1,00:1 (o mesmo token nos dois papéis) é erro de origem: dois papéis apontando para a mesma cor.
- Saída determinística: o mesmo JSON converte para exatamente o mesmo `tokens.css` (`:root { --demo-surface: rgb(r g b); ... }`). CSS derivado é artefato; corrija a origem e regere, com teste de snapshot que reprova quando a saída muda sem a origem mudar.
- Presets de exercício (claro e escuro): Azul `#ffffff / #172238 / #185c96 / #ffffff` e `#101827 / #f0f4ff / #91cbff / #101827`; Verde com action `#14532d` e `#8ce6b0`. O papel `on-action` repete a superfície do tema.
- Falhas reproduzidas (sintoma, causa, correção): alias para nome ausente (declare o token ou use um dos quatro nomes); referência circular (alias sempre de `semantic` para `primitive`); 1,00:1 em texto sobre superfície (texto e superfície resolvem à mesma cor); `bg-action` não pinta (classe montada em tempo de execução ou arquivo fora do `@source`: use mapa de variantes e inclua a pasta); cor certa no claro e errada no escuro (importou só um tema, ou colou o bloco escuro dentro do `@theme inline`); download desligado após editar o JSON (o evento `input` descarta o resultado anterior).
- No projeto: em Next.js rode o script no `prebuild` e importe `tokens.css` no `globals.css` antes do `@theme inline`; em Astro entra pelo `@import` da folha global; em HTML puro basta a CLI. Para muitos arquivos e tipos, avalie Style Dictionary com versão fixa.

## O que a oficina de componente portátil mede

Um formulário de briefing em três contextos: coluna de 520 px, barra lateral de 280 px e página de confirmação com tema escuro fixo.

| Contexto | Largura do contêiner | Tema | Colunas esperadas |
|---|---|---|---|
| Página de vendas | 520 px | acompanha a página | 2 |
| Barra lateral | 280 px | acompanha a página | 1 |
| Confirmação | largura disponível | escuro | 2 acima de 480 px, 1 abaixo |

O componente declara cor só por variáveis `--ot-bg`, `--ot-ink`, `--ot-line`, `--ot-accent` e nunca mede a janela; `data-tone="dark"` redefine as variáveis e os campos herdam. Um `ResizeObserver` lê a largura do palco e as colunas calculadas do estilo computado (`gridTemplateColumns.split(" ").length`). O experimento da cascata mostra 6 px com duas camadas (a última vence) e 1 px quando uma regra fora de camada entra, lido de `getComputedStyle(...).borderTopWidth`. Métricas de produção: proporção de componentes com cor literal (meta zero), regras fora de camada na folha global e tempo de layout das páginas com o formulário em coluna estreita. A animação de abertura do painel usa só opacidade (180 ms, `ease-out`) pela Web Animations API.

## Sites densos: o que a oficina mede

Princípio de Nielsen (Progressive Disclosure, NN/g, 2006): mostre primeiro as poucas opções mais importantes, deixe óbvio o caminho para o resto e pare em dois níveis de revelação. Peça primeiro a estrutura sem script e sem movimento; depois a camada animada. A oficina monta um portal fictício (240 páginas) dentro de um palco de 460 px de altura que rola por conta própria e relata o estado de cada técnica: índice, topo, abas, paleta, menu.

| Técnica | Como é feita | Números da oficina |
|---|---|---|
| Resumo no topo da seção | bloco com tese e três pontos | só em seções com mais de 600 palavras |
| Índice "Nesta página" | coluna `sticky` e `IntersectionObserver` | `rootMargin: "-72px 0px -55% 0px"`, primeiro alvo visível na ordem do documento; coluna de 200 px acima de 640 px de contêiner; `top: 4.5rem`; `scroll-margin-top: 5rem` nos títulos |
| Cabeçalho que encolhe | `sticky` com sombra e `transform` | alcance de 0 a 120 px; logo em `scale(.82)`; sombra `0 6px 18px` com 12% da tinta; nunca `height` |
| Trilha de localização | `nav` com última etapa sem link | no celular, só o nível acima |
| Menu amplo com prévia | `popover` com `anchor-name` e `position-area` | largura `min(520px, 92vw)`; grade `auto-fit, minmax(140px, 1fr)`; entrada 240 ms com `translateY(-6px)` |
| Paleta de comandos | `dialog` com `showModal()` | Ctrl+K ou botão; busca sem acento por NFD; setas e Enter; entrada de 200 ms com `translateY(8px) scale(.98)`; `max-height: 300px` na lista |
| Acordeão exclusivo | `details name="grupo"` | conteúdo por opacidade em `::details-content`; sem animar altura |
| Abas com transição | `startViewTransition()` e `view-transition-name` | saída de 160 ms (`translateX(-8px)`), entrada de 220 ms (`translateX(8px)`); troca direta onde não há API |
| Tabela longa | `thead th` `sticky` em contêiner de `max-height: 240px` | filtro com atraso de 120 ms; contagem "Mostrando N de M linhas" |
| Vitrine bento | `container: vitrine / inline-size` | 6 colunas, cartão `span 2`, destaque `span 4`; até 640 px vira 2 colunas (destaque `span 2`); até 400 px vira 1 |
| Esqueleto | blocos no formato do conteúdo | pulso de 1 s repetido 3 vezes e para; larguras 100%, 85%, 60%; troca por opacidade de 240 ms; espera simulada de 1,2 s |

Regras de duração do guia: esqueleto só para esperas de 1 a 10 s e nada abaixo de 1 s; movimento de interface de 100 a 500 ms (as oficinas usam 160 a 240); só `opacity`, `transform`, cor e sombra se movem. Estados por seletor: `[popover]:popover-open`, `dialog[open]`, `details[open]`, `[data-compacto]`, `[data-pronto]`.

Bibliotecas, quando o nativo não cobre (npm, 21/10/2026, gzip): Motion 14.5.0 (55,6 KB; animação de layout e gestos em React), GSAP 3.15.0 (26,7 KB; linhas do tempo e rolagem narrativa), Base UI 1.9.0 (combobox e menu aninhado), cmdk 1.1.1 (14,6 KB; paleta com grupos), Floating UI 1.8.0 (8,0 KB; balões sem anchor), Lenis 1.3.27 (5,3 KB; rolagem suave de marca), TanStack Virtual 3.14.21 (9,9 KB; milhares de linhas), Fuse.js 7.5.0 (9,2 KB; busca tolerante). Dispense quando a transição é de opacidade e transform (CSS e View Transitions bastam), quando o efeito é revelar ao entrar (`animation-timeline: view()` atrás de `@supports`) ou quando a lista é plana.

Extensão (lente exuberante): o guia pede discrição porque o público é leigo; no repositório as mesmas nove técnicas servem de esqueleto estrutural e ganham volume por cima: cabeçalho com vidro (`backdrop-filter`) e brilho tingido, paleta de comandos com `::backdrop` em gradiente, vitrine bento com cartões de malha de gradiente e hover por `transform` e sombra colorida, esqueleto com brilho de varredura de 3 passadas. Os números medidos (120 px, 640 e 400, 120 ms, 3 pulsos, dois níveis) ficam; o que sobe é cor, profundidade e escala.

## Variantes e componentes

- Prefixos de estado listados na regra 19 cobrem a maioria dos `useState` visuais. A tabela de cuidados: `focus-visible:` no lugar de `focus:`; `group-hover:` pede `group`; `peer-checked:` pede o irmão antes; `disabled:` sem o atributo deixa o botão clicável; `dark:` pede o tema declarado na raiz e par de cores sempre por token.
- Mapa de variantes (receita em `receitas/fundamentos/tailwind-leadlovers.md`): objeto com strings inteiras, escolhido por chave; o revisor confere de relance e o compilador enxerga cada classe.
- `@utility` cria utilitário próprio que aceita `hover:`, `focus:` e `lg:`; `@custom-variant` cria variante nova; `@variant` aplica variante existente dentro do seu CSS.
- shadcn/ui em 2026: a própria documentação o descreve como o modo de construir a sua biblioteca de componentes, sem ser uma biblioteca; suporte completo a Tailwind 4 e React 19; bases Radix unificado (jun/2025), Base UI (jan/2026) e React Aria (jul/2026).
- Componente portátil: contêiner nomeado na coluna, variáveis `--ot-*`, camada `components` antes de `utilities`, nenhuma cor literal.

## Baseline

A tabela completa de estados está em `03`. O que este guia acrescenta: a política em cinco linhas para colar no CLAUDE.md com data; a verificação do `@supports` pela propriedade exata; o caso do masonry (`display: grid-lanes`) com reserva em colunas; `interpolate-size` e `calc-size()` só em Chromium 129 ou mais; `animation-timeline: scroll()` no Chrome 115, Safari 26 e Firefox 161 em diante, com observador de reserva; anchor positioning Newly com Firefox 147; View Transitions de mesmo documento Newly com Firefox 144; `popover` Newly desde janeiro de 2025. Chrome em ciclos de duas semanas a partir da versão 153 transforma a política em manutenção de rotina: releia o selo a cada vez que o agente propuser recurso novo.

## Prompts prontos

Tokens de layout e cor no padrão dos sites de alto padrão:

> Monte meus tokens de layout e cor no padrão técnico dos sites de alto padrão, num único arquivo de CSS, mantendo a base de cor em OKLCH. Container `--container-max: 1200px` centralizado sobre canvas full-bleed. Espaçamento em base 4 (4, 8, 12, 16, 24, 32) e `--section-gap: 80px`; padding de card 24px com gap interno de 16px; coluna de leitura de cerca de 560px. Raio: escolha UM regime entre pílula, médio 8 a 16px e reto 0 a 4px, justifique e aplique consistente. Cor: acento de marca com papel escrito, canvas neutro quente (nunca `#fff` puro), texto em quase-preto (nunca `#000`). Elevação por empilhamento de superfícies e fio de 1px; sombra tingida da marca. Nenhum valor solto nos componentes: tudo de token nomeado. Extensão: segundo acento vizinho, gradiente de marca e brilho colorido, cada um com papel escrito no DESIGN.md.

Refatoração para a plataforma de 2026:

> Refatore o CSS mantendo o Tailwind 4. (1) Declare `@layer reset, tokens, base, componentes, utilities` no topo; coloque as regras de componente na camada e confira regras sem camada e `!important` antes de concluir quem vence. (2) Derive hover, active e bordas com `color-mix(in oklch, var(--primary) ...)`; nenhum hex novo. (3) Onde houver bloco `[data-theme="dark"]` de superfície e texto, avalie `light-dark()` com `color-scheme: light dark` no `:root` e cor de retaguarda antes de cada linha. (4) Alinhe títulos e rodapés de cartões com `grid-template-rows: subgrid`. (5) Aplique `field-sizing: content` no textarea, com `@supports` e fallback de altura.

Política de adoção, para colar no repositório com a data:

> Política de CSS de plataforma (Baseline), revisada em DD/MM/AAAA. Widely Available: use livremente, sem `@supports`. Newly Available: SEMPRE atrás de `@supports` com fallback funcional. Fora do Baseline: só se eu pedir, como melhoria que degrada. Antes de afirmar o selo de um recurso, confirme no webstatus.dev ou caniuse; não presuma pelo treinamento. Prefira o nativo do navegador a uma dependência nova (carrossel, acordeão, posicionamento, animação de altura) quando ele cobrir o requisito.

Conversor de tokens: "Converta estes tokens em variáveis sem executar strings. Valide aliases, tipos e ciclos; gere uma ponte `@theme inline`. Entregue a página de amostra, o comando reproduzível e as falhas de referência. Declare qualquer tipo DTCG que o conversor não aceite."

Componente portátil: "Torne este formulário portátil usando consultas de contêiner. Preserve dados após erro e entregue um caso de conflito entre camadas com a regra vencedora explicada e testada."

Os nove prompts por elemento de site denso (colar como está, na ordem; cada um com a armadilha que a IA mais repete):

| Passo | Prompt | Armadilha da IA |
|---|---|---|
| 1. Resumo por seção | "Gere um bloco de resumo no topo de cada seção com mais de 600 palavras: tese em uma frase e três pontos. Não altere o texto da seção." | reescrever a seção inteira |
| 2. Índice fixo | "Crie um nav 'Nesta página' com os h2, fixo na coluna lateral em telas largas, seção visível marcada via `IntersectionObserver`. Sem rolagem suave forçada." | scroll listener a cada pixel e esquecer o `scroll-margin-top` |
| 3. Cabeçalho que encolhe | "Cabeçalho sticky que ganha sombra e reduz o logo com `transform` ao rolar 120 px. Use `animation-timeline: scroll()` atrás de `@supports` e `IntersectionObserver` como reserva. Nunca anime `height`." | animar `height` e padding; supor que o Firefox já tem scroll-timeline |
| 4. Menu amplo | "Menu com `popover` e anchor positioning (`position-area: bottom span-right`, `position-try-fallbacks`). Prévia por foco. Reserva de posição por JS." | instalar biblioteca de posicionamento antes de testar o nativo |
| 5. Paleta de comandos | "Dialog nativo com `showModal`, aberto por botão e por Ctrl+K dentro do app. Busca sem acento, setas, Enter. Índice em JSON estático." | capturar Ctrl+K no documento inteiro |
| 6. Acordeão e abas | "Acordeão com `details name='grupo'` e entrada por opacidade em `::details-content`. Abas com `startViewTransition` só quando existir." | reimplementar o acordeão em JS; animar altura sem reserva |
| 7. Tabela longa | "Tabela com `thead` sticky dentro de contêiner com `max-height`, filtro com atraso de 120 ms e legenda descritiva." | transformar a tabela em divs |
| 8. Vitrine bento | "Grade de seis colunas com cartões `span 2` e destaque `span 4`, reorganizada por `@container` em 640 px e 400 px. Hover só com `transform` e sombra." | media query de viewport no lugar do contêiner |
| 9. Esqueleto | "Esqueleto no formato do conteúdo, pulsando no máximo três vezes, trocado por entrada de opacidade. Nada para cargas abaixo de 1 segundo." | shimmer infinito e esqueleto genérico que vira spinner disfarçado |

Prompt-síntese: "Aplique a este portal as nove técnicas para sites amplos. Entregue primeiro a versão sem script e sem movimento, depois a camada animada atrás de `@supports`, com o critério de aceite de cada item conferido."

## Anti-padrões

- Classe montada por concatenação (`bg-${cor}-500`).
- Hex cru em componente, ou `bg-[#hex]` fora do tema.
- Token nomeado por tom (`--color-slate-700`) no lugar de papel.
- Bloco escuro colado dentro do `@theme inline`, ou ponte repetida.
- CSS de depuração fora de camada, que passa por cima de todos os utilitários.
- `@media` de janela dentro de componente que será usado em coluna estreita.
- Cor literal em `textarea` ou campo, que interrompe a herança do tema.
- `@supports` que testa uma propriedade e o código usa outra.
- Recurso Newly ou fora do Baseline sem reserva funcional.
- Animar `height`, largura, margem ou padding; animação infinita; esqueleto para carga abaixo de 1 s.
- Corrigir o CSS derivado à mão em vez da origem (JSON de tokens ou DESIGN.md).
- Usar o arquivo de referência do catálogo como ponto de partida visual.
- Copiar número de blog sem amostra (o guia descartou "67% dos sites de SaaS usam bento grid").
- Instalar biblioteca quando o nativo cobre (popover, dialog, `details`, View Transitions).
- Colar a política de adoção sem data.

## Referências

- https://brasilgeo.ai/leadlovers2026/design/tailwind/
- https://tailwindcss.com/docs (variáveis de tema, `@theme`, "Always use complete class names")
- https://web.dev/baseline e https://webstatus.dev (selos Baseline, pacote web-features)
- https://caniuse.com
- https://www.w3.org/community/design-tokens/ (DTCG 2025.10, 28/10/2025, relatório de Community Group)
- https://www.w3.org/TR/css-color-4/ (OKLCH)
- https://www.w3.org/TR/css-cascade-5/ (camadas e ordem de resolução)
- https://developer.mozilla.org (container queries, `@scope`, `light-dark()`, `contrast-color()`, `interpolate-size`, popover, anchor positioning)
- https://lightningcss.dev
- https://www.npmjs.com/package/@google/design.md e https://github.com/VoltAgent/awesome-design-md (getdesign.md)
- NN/g: Progressive Disclosure (2006), Anchors OK? (2017), Sticky Headers (2021), Breadcrumbs (2018, rev. 01/09/2026), Mega Menus Work Well (2017), Skeleton Screens 101 (2023), Left-Side Vertical Navigation on Desktop (2021), animação de interface de 100 a 500 ms (2020)
- GOV.UK Design System (Details, Accordion, Tabs separados pela intenção de uso)
- https://ui.shadcn.com
