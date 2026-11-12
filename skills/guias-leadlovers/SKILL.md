---
name: guias-leadlovers
description: Aplica os guias de design do leadlovers2026 (navegação, diagramas e gráficos, publicados em brasilgeo.ai/leadlovers2026/design/) com a lente exuberante do repositório frontend-2027. Cobre mega menu, paleta de comandos, estado na URL, tabela longa, scroll-spy, tour, curva de movimento, catálogo de 36 diagramas, SVG legível, editor de fluxo, paleta categórica validada em OKLab, agregação por extremos, marcas por pixel, estados do dado e eixo. Use quando o pedido envolver menu, abas, paginação, sumário, paleta de comandos, página densa, fluxograma, C4, Mermaid, D2, Graphviz, editor de fluxo, gráfico, painel de indicadores ou paleta de séries.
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

## Lente exuberante

- **Mega menu:** com imagem e brilho.
- **Paleta de comandos:** de vidro, com resultados agrupados e números grandes.
- **Diagramas:** com nós em gradiente e arestas animadas.
- **Gráficos:** paleta de oito cores validada em OKLab e levada ao limite do gamut, KPI com número enorme e série de destaque com faixa de intervalo e anotações.

## Apoio

- **Guias:** `orientacoes/29-navegacao-leadlovers.md`, `orientacoes/30-diagramas-leadlovers.md` e `orientacoes/31-graficos-leadlovers.md`.
- **Receitas:** `receitas/leadlovers/navegacao.md`, `receitas/leadlovers/diagramas.md` e `receitas/leadlovers/graficos.md`.
