# Identidade: tokens, CSS moderno e DESIGN.md

Fonte: curso Frontends com Vibecoding, capítulo 7 (revisão de 26/10/2026), com os códigos práticos de CSS moderno e de React com Tailwind do mesmo curso.

## Essência

Identidade visual vive em tokens: valores de cor, espaço, tipografia, raio e elevação guardados com nome, como a etiqueta na lata de tinta. Um azul reescrito em dez telas por engano custa um dia de revisão; um token corrige com uma edição. Cor nasce em OKLCH (luminosidade, croma e matiz), o que permite paletas saturadas com brilho previsível, e os estados derivam por `color-mix()` sem hex novo. O CSS de 2026 (`@layer`, `@scope`, `:has()`, subgrid, container queries, `@property`, cor relativa) substitui bibliotecas inteiras e entra pela política de Baseline. O Tailwind 4 lê os tokens num bloco `@theme` dentro do próprio CSS. Um arquivo DESIGN.md na raiz guarda o valor e o porquê de cada decisão, e o agente o lê antes de desenhar qualquer tela: sem esse arquivo, cada tela inventa o seu azul.

## Regras de construção

1. Peça os tokens na primeira sessão do projeto, antes da primeira tela. Ordem das famílias: cor, espaçamento, tipografia. Depois entram raio, elevação e movimento.
2. Gere a cor em OKLCH. A escala vai de 50 a 950 (onze tons, mesmo matiz) e só a luminosidade varia; o 500 de qualquer matiz tem o mesmo peso visual. Para a versão exuberante, suba o croma: o acento da marca fica em croma alto (0,22 a 0,30 em OKLCH), com um segundo matiz vizinho para o gradiente.
3. Derive estados e translucidez com `color-mix(in oklch, var(--marca) 88%, white)` no hover. Oito matizes com quatro estados passam de 32 valores para oito tokens e uma função. Nunca crave hex novo para hover, active ou borda translúcida.
4. As funções `oklch()`, `color()` e `color-mix()` estão em Baseline Widely Available desde 9 de novembro de 2025: use sem `@supports`.
5. `light-dark()` devolve um valor no claro e outro no escuro e exige `color-scheme: light dark` no `:root`. Estava em Newly Available, com Widely previsto para 13 de novembro de 2026; escreva a cor de reserva na declaração anterior, que o navegador sem a função aproveita.
6. Cada decisão visual é um token nomeado. Nenhum valor solto nos componentes: hex, raio ou sombra fora do arquivo de tokens é defeito.
7. Espaçamento em base 4 (4, 8, 12, 16, 24, 32), com `--section-gap` de 80 px e padding de card de 24 px com 16 px de gap interno. Container máximo de 1200 px sobre canvas full-bleed; coluna de texto longo em cerca de 560 px. Estas medidas vêm da auditoria de 26 sites de alto padrão e valem como repertório de decisão.
8. Raio: escolha UM regime (pílula como assinatura de marca, médio de 8 a 16 px para app, reto de 0 a 4 px para editorial) e aplique em tudo. Exceção documentada, como input em 0, é permitida.
9. Tokens em três camadas: primitivo (valor cru com `$type` e `$value`), semântico (ação principal, apontando para o primitivo entre chaves) e de componente (fundo do botão, apontando para o semântico). O componente lê só a última camada; trocar a marca é editar o primitivo.
10. Formato de tokens: DTCG (Design Tokens Community Group), edição 2025.10, publicada em 28 de outubro de 2025 como relatório final do Community Group do W3C (não é Recommendation; fixe a edição no projeto). Cada token tem `$value` e tipo determinável (`$type` no token ou herdado do grupo); `$description` é opcional; referência com `{cor.marca.primaria}`.
11. Esteira de tokens: ferramenta de desenho (Figma, Penpot, Tokens Studio) exporta para um arquivo no repositório, que é a fonte única. Style Dictionary ou Terrazzo transformam o arquivo em variáveis CSS, e site, aplicativo e documentação leem a saída. A pasta gerada é build: nunca edite à mão. Fixe a versão do gerador.
12. Tailwind 4: cor e medida vivem em `@theme` dentro do CSS global; a paleta padrão é OKLCH. Botão vira `bg-marca text-white`. Nunca monte classe em tempo de execução (`bg-${cor}-500`): o compilador lê texto e a classe some do build. Use mapa de classes completas, escolhido por chave.
13. Tipografia: uma família, ou duas claramente distintas entre título e corpo. Fonte variável é o piso (um arquivo substitui de 6 a 12 estáticos). Referências: Inter, Geist, Roboto Flex, Source Serif e Fraunces. Para a lente exuberante, escolha uma display de personalidade forte (Fraunces, Geist em peso 800) para títulos.
14. Escala display enorme: título principal com `clamp()` de 2,5 rem até 9 rem ou mais, entrelinha de 0,9 a 1,0, espaçamento de letra negativo (-0,03 a -0,05 em). Contraste dramático de tamanho: o maior elemento tem de 8 a 12 vezes o corpo. O curso mede a coluna de leitura abaixo de 80 caracteres; para texto corrido, mantenha 56 a 72.
15. Sirva fonte do próprio site com Fontsource e subsetting (só os caracteres usados), nunca por chamada ao Google Fonts. Fontsource também permite rodar offline.
16. `font-variant-numeric: tabular-nums` em todo número que atualiza (tabelas, KPIs, preços), para os dígitos terem a mesma largura e a coluna não dançar.
17. `text-wrap: balance` em títulos e trechos curtos (Newly Available; Chromium balanceia até 6 linhas e o Firefox até 10). `text-wrap: pretty` no corpo é melhoria progressiva (sem Firefox).
18. Ordem de camadas declarada uma vez no topo do CSS global: `@layer reset, tokens, base, componentes, utilitarios;`. A camada declarada por último vence entre regras normais da mesma origem, mesmo com seletor mais fraco; regra fora de camada vence qualquer camada. Com `!important` a ordem se inverte. Assim as utilitárias do Tailwind sempre vencem o CSS de componente.
19. Política de adoção de CSS, escrita no arquivo de instruções do projeto e relida a cada sessão: Widely Available entra livre; Newly Available entra sempre atrás de `@supports` com fallback funcional; fora do Baseline só entra a pedido, como melhoria que degrada sem quebrar. Confirme o estado no web.dev ou no caniuse; nunca presuma pelo treinamento. Prefira o nativo a uma dependência nova.
20. Baseline: Widely Available exige 30 meses de estabilidade nos navegadores do conjunto (Safari macOS e iOS, Firefox desktop e Android, Chrome desktop e Android, Edge desktop). Newly Available acabou de fechar o conjunto; Limited Availability ainda falta em algum. O Interop 2026 lista 19 áreas de foco, 11 delas de CSS. Dizer "é Baseline" sem qualificar quebra em produção.
21. Profundidade exuberante: camadas empilhadas de superfície, gradientes de malha (vários `radial-gradient` em OKLCH), brilho colorido (sombra tingida da marca, 20 a 45% de opacidade na versão potente), vidro com `backdrop-filter`. A versão sóbria do curso (hairline de 1 px, sombra de 1 a 5%) vira o regime "editorial"; escolha o regime no DESIGN.md e não misture.
22. DESIGN.md na raiz do repositório e uma linha no CLAUDE.md ou nas regras do agente: "leia DESIGN.md antes de qualquer mudança de interface". Sem essa linha o agente nem abre o arquivo.
23. O DESIGN.md tem duas camadas: tokens em YAML no topo e prosa com o porquê. Oito seções na ordem: Visão geral, Cores, Tipografia, Layout, Elevação e profundidade, Formas, Componentes, Faça e não faça. Seção pode faltar; as presentes mantêm a ordem; título repetido invalida. Token cita outro entre chaves (`{colors.primary}`).
24. Componente no DESIGN.md aceita fundo, cor de texto, tipografia, raio, preenchimento, tamanho, altura e largura; o hover é entrada separada. A cor entra só em hex sRGB (OKLCH e P3 não passam no lint do formato alpha). Mantenha o OKLCH no CSS e o hex espelhado no DESIGN.md.
25. Cada correção aceita vai para o lugar mais estreito: julgamento vira prosa no DESIGN.md, mecânica repetível vira CSS, o que dá para checar por máquina vira teste. A regra negativa pesa mais que as outras duas: "card usa rounded.sm, nunca rounded.md" corrigiu o Cursor na rodada seguinte.
26. Papel de cada cor é o que faz o arquivo funcionar. Exemplo do sistema extraído da Apple España: azul `#0071e3` só no botão de ação e `#0066cc` só no link; cards com raio de 28 px; botões em pílula sem sombra.
27. Marca reconhece-se por repetição, sem logotipo: mesma cor, mesmo raio e mesmo filete em toldo, embalagem e tela. O agente entrega a família tipográfica e o azul de fábrica quando você não escolhe.
28. Revise os três tiques que a skill frontend-design destaca: palavra de título destacada, rótulos em caixa alta e rótulos desnecessários acima do conteúdo. O que comunica hierarquia fica; o enfeite sem função sai.
29. Um acento de marca é a regra do curso (CTA e ações). Na lente exuberante, são permitidos de dois a três acentos saturados e um gradiente de marca, cada um com papel escrito no DESIGN.md.
30. Cor da página de leitura vem das superfícies, não só dos acentos: título, chip e borda coloridos sobre branco contínuo deixam o eixo de cor da tela medida em 0,25 a 0,30. Alterne o fundo por seção como Stripe, Linear, Mercury e Supabase, em quatro superfícies: `base` (fundo da página), `tingida` (`color-mix(in oklch, var(--marca) 8% a 24%, fundo da página)`; abaixo de 12% a tela medida não lê como cor), `invertida` (quase-preto sobre página clara, ou quase-branco sobre página escura, tingido por 32% a 44% da marca a partir da ousadia 2, com a tinta contrária) e uma `malha` de gradiente só no herói, uma vez por página. Ousadia 1 usa só base e tingida; 2 inverte uma seção a cada 4; 3 põe a malha no herói e inverte a cada 3. Nunca duas invertidas seguidas, a última seção antes do rodapé nunca inverte, e a semente decide onde o ritmo começa. Os tokens saem por `[data-superficie="..."]` (`--superficie-fundo`, `--superficie-tinta`, `--superficie-acento`, `--superficie-borda`) em OKLCH e `color-mix`, nunca hex cru, com transição de 320 ms só em `background-color` e `color` (`sectionSurfaces` e `sectionSurfacesCss`; complementa a regra 21).

## Stack e bibliotecas

| Pacote npm | Versão e data citadas | Para que serve | Quando usar |
|---|---|---|---|
| `tailwindcss` e `@tailwindcss/postcss` | 4.3.3 (22/09/2026) | Utilitárias, `@theme` com tokens, paleta OKLCH | Padrão da stack em React, Astro ou Vue; fora em e-mail HTML e relatório de arquivo único sem build |
| `style-dictionary` | sem versão citada (curso, 21/09/2026) | Moer tokens DTCG em CSS, JS, Swift e XML Android | Site, app e docs bebendo da mesma fonte; fixe a versão |
| `@terrazzo/cli` | sem versão citada (curso) | Gerar custom properties por tema a partir de `tokens.json` DTCG | Esteira por linha de comando, tudo versionado |
| Tokens Studio (plugin) | sem versão citada | Tokens no Figma, exportados para o repositório | Time com gente suficiente para disputar cor |
| `@fontsource-variable/*` (Fontsource) | sem versão citada | Fonte variável servida do próprio site, com subsetting | Sempre que houver fonte web |
| `@google/design.md` (via `npx`) | alpha, Apache 2.0 | `lint` (9 regras), `diff`, `export` para Tailwind e DTCG | DESIGN.md em todo projeto |
| `shadcn` | 4.21.0 (22/09/2026) | CLI do registro e do tema | Peças que leem os tokens |
| Open Props | sem versão citada | Valores prontos em variáveis CSS (espaço, cor, canto, sombra, movimento) | Parar de chutar números; a aparência continua sua |
| Utopia (gerador) | sem versão citada | Escadas fluidas de tipografia e espaço em `clamp()` | Páginas de leitura longa |
| Panda CSS | sem versão citada | Receitas com `cva` geradas em build | Quando se quer fechar o cardápio de variantes; custo é o compilador |
| Penpot, Figma, v0 | Config 2026 (Figma); Penpot com servidor MCP desde julho | Desenho lido por agente | Penpot se o arquivo precisa ficar em servidor seu; v0 se o protótipo nasce em código |

Padrões de formato e plataforma: DTCG 2025.10; Baseline (WebDX Community Group); Interop 2026.

Estado Baseline em setembro de 2026 (recursos desta área):

| Recurso | Estado | Uso |
|---|---|---|
| Container queries de tamanho | Widely desde 14/08/2025 | Livre |
| Container style queries | Newly desde 19/05/2026 (antes do Firefox 151, reserva por classe ou atributo) | Atrás de `@supports` |
| `:has()` | Widely desde junho de 2026 | Livre |
| Subgrid | Widely desde 15/03/2026 | Livre |
| Aninhamento, `@layer`, `@scope` | Consolidado | Livre |
| OKLCH, `color()`, `color-mix()` | Widely desde 09/11/2025 | Livre |
| `light-dark()` | Newly; Widely previsto 13/11/2026; exige `color-scheme` | Com cor de reserva |
| View Transitions no mesmo documento | Newly desde 14/10/2025 (Firefox 144) | Atrás de `@supports` |
| Scroll-driven animations | Limited: Chrome 115 e Safari 26, sem Firefox | `@supports` |
| Anchor positioning | Newly desde 13/01/2026 (Firefox 147) | Posição funcional de reserva |
| `field-sizing` | Newly desde 16/06/2026 | Navegador antigo mantém o tamanho |
| `contrast-color()` | Newly desde abril/2026 (Chrome 147, Firefox 146, Safari 26) | Com token de reserva |
| `text-box-trim` | Em chegada: Chrome e Edge 133, Safari 18.2 | Sem Firefox, degrada limpo |
| `grid-lanes` (alvenaria) | Em chegada: Safari 26 | Reserva em `columns` |
| `calc-size()` e `interpolate-size` | Em chegada: Chrome e Edge 129 | Foco do Interop 2026 |
| `reading-flow` | Em chegada: Chrome 137 | |
| `::scroll-marker` | Em chegada, cerca de 69% de cobertura | Reserva com botões |
| `if()` e `@function` | Em chegada, só Chromium (137 e 139) | Só em experimento |
| `shape()` | Em chegada: Chromium e WebKit desde 02/2026 | `polygon()` de reserva |
| Customizable select | Em desenvolvimento no CSSWG | Reimplementar à mão |

## Receitas

Camadas, aninhamento e hover derivado por `color-mix()` (ordem declarada uma vez no topo do CSS):

```css
@layer reset, tokens, base, componentes, utilitarios;

@layer base {
  .btn.btn { background: var(--cinza-100); color: var(--texto); }
}

@layer componentes {
  .btn {
    background: var(--marca);
    color: var(--marca-contraste);
    border-radius: var(--raio-2);
    &:hover { background: color-mix(in oklch, var(--marca) 88%, white); }
    &:focus-visible { outline: 2px solid var(--marca); outline-offset: 2px; }
    & .icone { inline-size: 1em; }
  }
}
/* A regra de base tem seletor mais forte e vem antes; perde porque
   a camada componentes foi declarada depois. */
```

Tokens exuberantes em OKLCH com tema claro e escuro por `light-dark()`, cor de reserva antes de cada linha (adaptação da lente exuberante sobre o padrão do curso):

```css
:root {
  color-scheme: light dark;
  --marca: oklch(0.62 0.27 295);              /* violeta saturado */
  --marca-2: oklch(0.72 0.25 25);             /* coral vizinho para o gradiente */
  --superficie: oklch(0.98 0.01 80);
  --superficie: light-dark(oklch(0.98 0.01 80), oklch(0.16 0.03 290));
  --texto: oklch(0.2 0.02 290);
  --texto: light-dark(oklch(0.2 0.02 290), oklch(0.96 0.01 80));
  --marca-hover: color-mix(in oklch, var(--marca) 88%, white);
  --borda: color-mix(in oklch, var(--marca) 25%, transparent);
  --gradiente-marca: linear-gradient(135deg, var(--marca), var(--marca-2));
  --brilho: 0 20px 60px color-mix(in oklch, var(--marca) 40%, transparent);
}
```

Escala display enorme e fluida (função `clamp()` escrita uma vez; o mesmo cálculo do curso, na versão ampliada):

```css
.display {
  font-family: "Fraunces Variable", serif;
  font-weight: 800;
  font-size: clamp(3rem, 2rem + 8vw, 9rem);
  line-height: 0.92;
  letter-spacing: -0.04em;
  text-wrap: balance;
  background: var(--gradiente-marca);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.numero { font-variant-numeric: tabular-nums; }
```

Tailwind 4 com `@theme` e mapa de classes completas (a classe concatenada nunca aparece escrita e some no build):

```css
@import "tailwindcss";
@theme {
  --color-marca: oklch(0.62 0.27 295);
  --color-marca-2: oklch(0.72 0.25 25);
  --font-display: "Fraunces Variable", serif;
  --radius-card: 28px;
}
```

```tsx
const FUNDO = {
  marca: "bg-marca text-white",
  coral: "bg-marca-2 text-black",
} as const;
export const Chip = ({ tom }: { tom: keyof typeof FUNDO }) => (
  <span className={`rounded-card px-4 py-2 ${FUNDO[tom]}`} />
);
```

`@scope` com fronteira inferior: o mesmo seletor de link ganha estilo na ficha e outro no rodapé, e o link do comentário aninhado fica de fora:

```css
@scope (.ficha) to (.comentario) { a { color: var(--marca); font-weight: 700; } }
@scope (.rodape) { a { color: var(--texto); text-decoration: none; } }
```

`:has()` e subgrid: o cartão reage ao checkbox dentro dele e as linhas de cartões vizinhos se alinham pela grade do pai:

```css
.cartao:has(input:checked) { border-color: var(--marca); box-shadow: var(--brilho); }
.fileira { display: grid; grid-template-columns: repeat(3, 1fr); }
.fileira > .cartao { display: grid; grid-template-rows: subgrid; grid-row: span 3; }
```

Container queries de tamanho e de estilo (variante do card pelo valor de uma custom property); header que reage a "grudar" sem IntersectionObserver:

```css
.card { container-type: inline-size; }
@container (min-width: 28rem) { .card__corpo { display: grid; grid-template-columns: 1fr 1fr; } }
@container style(--card-variant: promo) { .card__badge { display: inline-flex; } }

.header { position: sticky; top: 0; container-type: scroll-state; }
@supports (container-type: scroll-state) {
  @container scroll-state(stuck: top) {
    .header__inner {
      box-shadow: 0 2px 12px rgb(0 0 0 / 0.12);
      background: color-mix(in oklch, canvas 92%, transparent);
    }
  }
}
```

`@property` para animar gradiente (técnica de plataforma que o agente raramente escreve; o curso não traz o trecho, registre com `@supports` pela política acima):

```css
@property --angulo { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.hero { background: conic-gradient(from var(--angulo), var(--marca), var(--marca-2), var(--marca)); animation: gira 8s linear infinite; }
@keyframes gira { to { --angulo: 360deg; } }
```

Cor relativa para derivar tons a partir de um token (relative color, Baseline citado como `relative-color` na fonte do capítulo):

```css
.selo { background: oklch(from var(--marca) calc(l + 0.1) c h); border-color: oklch(from var(--marca) l c h / 0.4); }
```

Melhorias progressivas, cada uma com reserva (pedido do curso para recursos recentes):

```css
.galeria { columns: 3; column-gap: 1rem; }
@supports (display: grid-lanes) {
  .galeria { columns: unset; display: grid-lanes; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
}

:root { interpolate-size: allow-keywords; }
details[name="faq"]::details-content { block-size: 0; overflow: hidden; transition: block-size 0.3s ease, content-visibility 0.3s allow-discrete; }
details[name="faq"][open]::details-content { block-size: auto; }

.btn { border-radius: 12px; corner-shape: squircle; text-box: trim-both cap alphabetic; }
.grid { display: grid; gap: 1rem; column-rule: 1px solid var(--borda); row-rule: 1px solid var(--borda); }
.lista > li { transition: opacity .4s, translate .4s; transition-delay: calc(sibling-index() * 60ms); }
textarea { field-sizing: content; }
```

DESIGN.md mínimo que passa no lint (adapte as cores para o regime exuberante; exemplo do curso para um escritório de arquitetura):

```markdown
---
name: Traço Reto Arquitetura
colors:
  primary: "#C2521F"   # laranja de obra: só o botão de orçamento
  surface: "#EDE9E3"   # cinza-quente do concreto: fundo das seções
  text: "#2B2A28"      # grafite: texto corrido
typography:
  body: { fontFamily: "Archivo", fontSize: "17px", lineHeight: "1.5" }
rounded:
  sm: "4px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
---
## Overview
Escritório de arquitetura. Concreto, linha e vazio; a cor aparece uma vez por tela.

## Do's and Don'ts
- Use {colors.primary} só no botão de orçamento.
- Separe blocos com linha de 1px, nunca com sombra.
- Não introduza outra cor de acento.
```

Token DTCG em três camadas (primitivo, semântico, componente) com cor em OKLCH, no formato do arquivo `tokens.json`:

```json
{
  "cor": {
    "$type": "color",
    "violeta-500": { "$value": { "colorSpace": "oklch", "components": [0.62, 0.27, 295] } },
    "acao": { "principal": { "$value": "{cor.violeta-500}" } }
  },
  "botao": { "fundo": { "$type": "color", "$value": "{cor.acao.principal}" } }
}
```

Instruções do agente: linha que faz o DESIGN.md ser lido e a política de CSS (arquivo de instruções na raiz):

```markdown
Leia DESIGN.md antes de qualquer mudança de interface.
## Política de CSS de plataforma (Baseline), revisada em 08/09/2026
- Widely Available: use livremente, sem @supports.
- Newly Available: SEMPRE atrás de @supports com fallback funcional.
- Fora do Baseline: só se eu pedir, como progressive enhancement.
- Confirme o status no web.dev ou no caniuse; não presuma pelo treinamento.
- Prefira o nativo a uma dependência nova.
```

## Prompts prontos

Tokens e CSS de 2026 com identidade exuberante:

```text
Monte meus tokens de layout e cor num único arquivo CSS, com a base de cor em OKLCH, para uma identidade exuberante: acento de marca saturado (croma acima de 0,22) mais um segundo matiz vizinho, gradiente de marca como token, canvas quente, texto em quase-preto (nunca #000) e brilho colorido como elevação (sombra tingida da marca, 20 a 45%).
- Container 1200px; espaçamento base 4 (4/8/12/16/24/32); --section-gap 80px; padding de card 24px com gap interno 16px.
- Raio: um único regime (escolha, justifique e aplique em tudo).
- Escala display com clamp() de 3rem a 9rem, entrelinha 0.92, letter-spacing -0.04em, text-wrap: balance; números com tabular-nums.
- Estados e bordas translúcidas por color-mix(in oklch, ...); light-dark() com color-scheme: light dark e fallback antes de cada linha.
- Declare @layer reset, tokens, base, componentes, utilitarios no topo.
Regra: nenhum valor solto nos componentes; tudo de token nomeado. Recursos fora do Baseline Widely Available entram atrás de @supports com reserva.
```

Refatoração para a baseline CSS de 2026 mantendo o Tailwind 4:

```text
Refatore o CSS deste projeto para a baseline CSS de 2026, mantendo o Tailwind v4.
1. @layer reset, tokens, base, componentes, utilities no topo, para as utilitárias vencerem o CSS de componente.
2. No tokens.css, derive hover/active e bordas translúcidas com color-mix(in oklch, var(--primary) ...): não crave hex novo.
3. Troque [data-theme="dark"] por light-dark() nos tokens de superfície e texto, com color-scheme: light dark no :root e fallback antes de cada light-dark().
4. Na fileira de cartões do dashboard use grid-template-rows: subgrid.
5. No textarea de comentário use field-sizing: content com @supports e fallback de altura.
Para cada recurso fora de Widely Available, entregue a alternativa escrita junto. Anime só com transform e opacity.
```

Recursos recentes como melhoria progressiva:

```text
Aplique a baseline CSS de 2026 nesta tela sempre como progressive enhancement:
- estilize dialog/details aberto com :open;
- derive a cor de texto com contrast-color() dentro de @supports, mantendo o token de reserva;
- troque a string de path() por shape() onde houver clip-path complexo;
- galeria em mural com display: grid-lanes (nunca grid-template-rows: masonry, sintaxe abandonada) e reserva em CSS columns, 3 colunas no desktop, 2 no tablet e 1 no mobile por container queries; sem biblioteca de masonry.
Cada recurso em @supports com reserva funcional; diga quantos KB de JavaScript deixaram de ser carregados.
```

Criação do DESIGN.md:

```text
Escreva o DESIGN.md na raiz do projeto, no formato do google-labs-code/design.md: bloco YAML de tokens (colors em hex sRGB, typography, rounded, components com referências {colors.primary}) e as oito seções de prosa na ordem fixa: Overview, Colors, Typography, Layout, Elevation, Shapes, Components, Do's and Don'ts. Defina o papel exato de cada cor (onde aparece e onde nunca aparece), a escala display, o regime de raio e o regime de profundidade. Em Do's and Don'ts escreva regras negativas concretas ("card usa rounded.sm, nunca rounded.md"). Rode npx @google/design.md lint DESIGN.md até zerar as nove regras e acrescente ao CLAUDE.md a linha "leia DESIGN.md antes de qualquer mudança de interface".
```

## Anti-padrões

1. Cada tela inventa o próprio azul: sem arquivo de tokens, o ateliê do exemplo tinha uma terracota no catálogo, outra no carrinho e uma terceira no e-mail.
2. Classe do Tailwind montada por concatenação (`bg-${cor}-500`): some do build e o botão chega sem cor em produção.
3. Hover, active e borda com hex novo em vez de `color-mix()`: 32 valores no lugar de oito.
4. Usar recurso Newly Available ou Limited sem `@supports` e sem reserva; afirmar "é Baseline" sem qualificar.
5. Azul-violeta de fábrica: o padrão de fábrica apareceu em 89,2% de mil sites gerados (Tailwind), 78,3% com Inter, 72,1% com a cor primária no arco azul-violeta e 11,2% com `#3b82f6`. Troque matiz, tipografia e raio antes da segunda tela.
6. Mesma família de sempre porque ninguém escolheu a tipografia.
7. Tiques de página genérica: palavra de título destacada sem função, rótulos em caixa alta, rótulos desnecessários acima do conteúdo, cartões idênticos com a mesma sombra cinza.
8. Editar a pasta gerada pelo Style Dictionary ou pelo Terrazzo.
9. Misturar dois regimes de raio ou de elevação na mesma tela.
10. Fonte por chamada ao Google Fonts, seis a doze arquivos estáticos em vez de um variável, números sem `tabular-nums`.
11. DESIGN.md sem a linha no CLAUDE.md: o agente nem abre o arquivo. DESIGN.md só com valores, sem porquê nem regra negativa, devolve a sombra cinza padrão a cada tela.
12. OKLCH dentro do DESIGN.md (o lint reprova); valor sem papel declarado.
13. Biblioteca instalada para o que o navegador já faz (acordeão, carrossel, posicionamento, animação de altura).

## Referências

- https://developer.mozilla.org/en-US/docs/Web/CSS
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer
- https://tailwindcss.com/docs/installation/using-vite
- https://www.designtokens.org/tr/2025.10/
- https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/
- https://styledictionary.com/
- https://docs.tokens.studio/
- https://terrazzo.app/
- https://fontsource.org/docs/getting-started/introduction
- https://utopia.fyi/
- https://open-props.style/
- https://panda-css.com/
- https://getbootstrap.com/docs/5.3/getting-started/introduction/
- https://penpot.app/
- https://help.figma.com/hc/en-us/categories/360002042553-Figma-Design
- https://github.com/anthropics/skills/blob/41bbe19/skills/frontend-design/SKILL.md
- google-labs-code/design.md (especificação e CLI, alpha, Apache 2.0); Vercel, "How our agents build on-brand pages with design.md" (31/08/2026); WaveSpeed, "What Is design.md for Coding Agents?" (14/05/2026); styles.refero.design (sistema Apple España)
- WebDX Community Group (Baseline, web-features explorer) e web.dev
