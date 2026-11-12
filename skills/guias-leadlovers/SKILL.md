---
name: guias-leadlovers
description: Aplica os seis guias de design do leadlovers2026 (navegação, diagramas, gráficos, Tailwind, React e ícones, publicados em brasilgeo.ai/leadlovers2026/design/) com a lente exuberante do repositório frontend-2027. Cobre mega menu, paleta de comandos, estado na URL, tabela longa, scroll-spy, tour, curva de movimento, catálogo de 36 diagramas, SVG legível, editor de fluxo, paleta categórica validada em OKLab, agregação por extremos, marcas por pixel, estados do dado e eixo. Também cobre alias DTCG, DESIGN.md para @theme, cascata, Baseline, scrub de rolagem, lugar do estado, traço de ícone, sprite e ícone de marca. Use quando o pedido envolver menu, abas, paginação, sumário, paleta de comandos, página densa, fluxograma, C4, Mermaid, D2, Graphviz, editor de fluxo, gráfico, painel de indicadores paleta de séries, Tailwind, tokens, React, ícone, sprite ou favicon.
---

# Guias de design do leadlovers2026

## Navegação

`src/algoritmos/navegacao.mjs`

- **Forma pelo volume** (`navForm`):
  - barra de 5 a 7 links;
  - lista suspensa de até 8 itens por categoria, com no máximo 2 níveis;
  - mega menu acima de uma dúzia de destinos;
  - mega menu com paleta de comandos acima de 50 páginas;
  - barra inferior com 3 a 5 seções no celular.
- **Mega menu:** o painel abre depois de 300 a 500 ms de hover (`MEGA_MENU_ATRASO_MS`). Foco e clique abrem na hora.
- **Lote por carga** (`batchSize`): 100 a 150 itens em catálogo visual no desktop, 50 a 100 em lista de especificação e 15 a 30 no celular.
- **Paleta de comandos** (`commandSearch`):
  - nota 3 para prefixo, 2 para "contém" e 1 para subsequência;
  - a busca ignora acentos;
  - até 14 resultados, com os 5 recentes quando a busca está vazia.
- **Estado na URL** (`validateUrlState`): ordem `az` ou `za`, página de 1 a 99 e busca de até 80 caracteres. Quando o valor é corrigido, a URL é trocada com `replaceState`.
- **Tabela longa** (`longTable`): 12 linhas visíveis, altura máxima de 380 px, cartões abaixo de 600 px e virtualização acima de 300 linhas.
- **Leitura e sumário:**
  - tempo de leitura em palavras divididas por 200 (`readingMinutes`);
  - scroll-spy com limiares de 0,1, 0,35, 0,6 e 0,9 e rótulo "N de M" (`scrollSpyPick`);
  - tour de até 3 passos e menos de 30 s (`tourCheck`).
- **Curva de movimento** (`bezierToLinear`): o cubic-bezier é amostrado em `linear()` e testado para ultrapassagem. A reserva é `cubic-bezier(0.16, 1, 0.3, 1)`, e a duração fica entre 100 e 900 ms.

## Diagramas

`src/algoritmos/diagramas.mjs`

- **SVG legível** (`effectiveFontPx`, `fontFixFactor`, `fixFontSize`):
  - o tamanho efetivo soma o valor declarado, a cadeia de `transform` e a escala do viewBox na tela;
  - o fator de correção é o teto de 12 dividido pela menor letra (3,9 px efetivos dão o fator 3,08).
- **Quebra de rótulo** (`wrapLabel`): caracteres por linha = (largura da caixa menos 2 respiros) dividido por (letra vezes 0,55).
- **Tetos do catálogo de 36 tipos** (`diagramLimitCheck`):
  - fluxograma: 15 caixas;
  - raias: 5;
  - sequência: 8 mensagens;
  - organograma: 4 níveis;
  - ER: 15 tabelas;
  - Venn: 3 conjuntos;
  - grafo de força: pelo menos 20 nós.
- **Ferramenta** (`diagramTool`): se alguém salva, volta a editar ou mexe depois, o diagrama vai para um editor. Até uma dúzia de elementos fica em Mermaid; acima disso, D2 ou Graphviz; acima de 100 mil nós, um motor de grafo.
- **Editor de fluxo** (`refuseConnection`, `incompletePath`):
  - recusa nó ausente, autoligação, par proibido, duplicata e ciclo, dizendo o motivo;
  - aponta nós inalcançáveis e nós sem saída.

## Gráficos

`src/algoritmos/graficos-avancados.mjs`

- **Paleta categórica** (`paletteNeighbors`): distância em OKLab de pelo menos 0,15 entre cores vizinhas, com alerta abaixo de 0,1.
- **Série longa** (`minMaxAggregate`): primeiro, mínimo, máximo e último ponto de cada bloco de 50. O pico exibido é o pico original.
- **Marcas por pixel** (`marksPerPixel`):
  - linha: até 1 ponto por pixel;
  - barra: pelo menos 3 px, e acima de cerca de 60 barras vira linha ou histograma;
  - dispersão: marcador de 8 px, com modo `large` acima de 2 mil pontos.
- **Orçamento por forma** (`formBudgetCheck`): 4 séries com legenda, 5 com rótulo direto, 15 barras, 3 fatias e 5 camadas empilhadas.
- **Pilha ou matriz** (`stackOrMatrix`): a pilha vira matriz acima de 5 camadas, quando as camadas se cruzam, quando um segmento fica abaixo de 2 px ou quando a pergunta é "qual cresceu mais".
- **Estados do dado:**
  - `rateCell` separa ausência, zero e base zero;
  - `chartState` distingue carregando, sem credencial, fonte fora do ar, sem série, sem massa e dado atrasado.
- **Eixo** (`axisCheck`): barra e área partem de zero. Eixo duplo, eixo invertido e tempo irregular são recusados, salvo o Pareto.
- **Entrada** (`entryChain`): 60 a 90 ms entre itens, até 12 itens, com teto de 1.600 ms no painel denso ou de 800 ms com até 6 itens.

## Tailwind e tokens

`src/algoritmos/tailwind-tokens.mjs`

- **Alias DTCG** (`resolveDtcg`): resolve `{a.b}` em até 8 saltos e acusa ciclo ou token ausente.
- **DESIGN.md para `@theme`** (`designTokensToTheme`): `colors` vira `--color-*`, `typography` vira `--font-*`, `--text-*` e `--font-weight-*`, `rounded` vira `--radius-*` e `spacing` vira `--spacing-*`. Nome repetido é recusado.
- **Cor solta** (`looseColors`): acusa hex fora do tema e literal igual a um token.
- **Classe dinâmica** (`dynamicClasses`): acusa `bg-${cor}`, que o Tailwind nunca compila; a troca é por um mapa de variantes.
- **Cascata** (`cascadeWinner`):
  - `!important` inverte a ordem das camadas;
  - a regra fora de camada vence a regra em camada;
  - entre camadas, vence a última declarada;
  - depois, a especificidade.
- **Baseline** (`baselinePolicy`): Widely entra livre, Newly entra atrás de `@supports` com reserva, e fora do Baseline só entra sob pedido. A decisão sempre leva data de revisão.
- **Estados derivados** (`derivedStatesCost`): oito matizes com quatro estados custam 32 valores à mão, ou oito tokens e uma função com `color-mix`.
- **Bento por contêiner** (`containerBento`): 6 colunas, com cartão de 2 e destaque de 4. Até 640 px do contêiner são 2 colunas, e até 400 px, 1 coluna.
- **Esqueleto** (`skeletonPolicy`): nada abaixo de 1 s, esqueleto de 1 a 10 s e progresso com etapa acima disso.

## React

`src/algoritmos/react-tecnicas.mjs`

- **Scrub de rolagem** (`scrubStep`): suavização exponencial com `tau` igual a um terço do atraso, cobrindo 95% do caminho dentro do atraso. `scrubSettleSeconds` dá o tempo até assentar.
- **Atraso por papel** (`scrubDelayForRole`): de 0,5 a 1 s para conteúdo e de 1,5 a 2 s para fundo.
- **Onde mora o estado** (`stateHome`): derivado, servidor (TanStack Query), URL (nuqs), fonte externa, Zustand, Jotai, Context ou estado local.
- **Lista longa** (`listLadder`): nativa até 2 mil linhas, virtualizada até 100 mil, fatias do servidor acima disso.
- **Vazamento** (`leakAudit`): recursos criados e desfeitos batem, e 10 montagens deixam 1 ouvinte só.

## Ícones

`src/algoritmos/icones.mjs`

- **Traço pelo tamanho** (`strokeForSize`): traço = px reais vezes 24, dividido pelo tamanho. Isso dá 2,25 em 16 px e 2 em 24 px; na extensão exuberante, 2,5 px reais em 96 px e 3 em 128 px.
- **Entrega** (`iconDelivery`):
  - inline até cerca de 10 símbolos que mudam de estado;
  - sprite para dezenas de repetições;
  - `<img>` para logotipo;
  - máscara CSS para marcador.
- **Sprite** (`spriteGate`, `SVGO_SPRITE`, `symbolsKept`): todo `<use>` aponta para um `<symbol>`, os ids levam prefixo, o sprite não fica em `display:none` e o endereço é da mesma origem. O SVGO roda sem `cleanupIds` e sem `removeHiddenElems`, contando os `<symbol>` antes e depois.
- **Rótulo** (`iconLabel`): ícone sozinho só quando é frequente e familiar.
- **Ícone de marca** (`ARQUIVOS_ICONE_MARCA`, `maskableSafe`): a família de arquivos vai do ICO de 16, 32 e 48 ao PNG de 1024. No maskable, o desenho cabe num círculo de 40% da largura.
- **Emoji e preenchimento** (`emojiCheck`, `twoToneCheck`):
  - emoji só no fim da frase, nunca como marcador e nunca repetido;
  - preenchido significa selecionado;
  - nas duas tonalidades, a cor primária ocupa até 40% da área.

## Lente exuberante

- **Mega menu:** com imagem e brilho.
- **Paleta de comandos:** de vidro, com resultados agrupados e números grandes.
- **Diagramas:** com nós em gradiente e arestas animadas.
- **Gráficos:** paleta de oito cores validada em OKLab e levada ao limite do gamut, KPI com número enorme e série de destaque com faixa de intervalo e anotações.

## Apoio

- **Guias:** `orientacoes/29-navegacao-leadlovers.md` a `orientacoes/34-icones-leadlovers.md`.
- **Receitas:** `receitas/leadlovers/`, com navegação, diagramas, gráficos, Tailwind, React e ícones.
