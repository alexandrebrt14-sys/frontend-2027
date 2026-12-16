---
name: dados-e-paineis
description: Domínio dados do frontend-2027. Diagnostica decisão, semântica das métricas e limites estatísticos; personaliza visuais acionáveis por público e horizonte. Escolhe o gráfico pela pergunta, a técnica de desenho pelo volume, reduz séries longas, confere marcas por pixel e orçamento de séries, decide pilha ou matriz, a estratégia de tabela pelo número de linhas, os estados do dado e o tema do ECharts, para painéis densos com acabamento de produto caro. Use quando o pedido for gráfico, painel, dashboard, KPI, indicador, métrica, tabela, planilha, série de dados, mapa de dados ou comparação lado a lado.
---

# Dados e painéis

> **Gosto do dono primeiro.** Antes de desenhar, leia `estilo-aprovado.md`, da skill `direcao-de-arte` (instalado em `~/.claude/skills/direcao-de-arte/estilo-aprovado.md`). Ele guarda o que o Alexandre aprovou e recusou, com imagens de referência: elegância de consultoria, um acento laranja queimado, uma ideia por imagem, pouca coisa na tela e movimento contínuo e fluido. Onde esta skill e o guia divergirem nas peças dele, vale o guia.

Domínio `dados`. Módulos: `src/algoritmos/dados/graficos.mjs`, `tabelas.mjs` e `estados.mjs`. O bento do painel fica no domínio `layout` (`bentoLayout`, `densityScore`).

## Contexto e decisão antes da forma

Use `node src/cli.mjs dashboard <contexto.json>` ou passe `--contexto-dados <contexto.json>` a `waves`, `diagnosticar` e `evoluir`. Leia o [guia de dashboards contextualizados](../../orientacoes/dados/50-dashboards-decisao-contextual.md). `diagnoseDecisionData` separa metadados informados de dados validados; `planDecisionDashboard` propõe estratégia e visuais ligados a pergunta, métrica, base, interação e ação.

Confirme persona, nível executivo/tático/operacional, horizonte, cadência, origem, granularidade, definições e comparações. Taxas precisam de base; dados ausentes e denominador zero não viram zero. Investigue distribuição, heterogeneidade, sazonalidade e incerteza conforme a pergunta. Associação não comprova causa. Cenário explicita premissas; previsão exige validação temporal. Proposta condicional permanece identificada até conferir a origem.

Personalize prioridade e detalhe, preservando semântica e escalas comparáveis. O caminho é sinal → explicação verificável → opções e ação. Filtros coordenados, drilldown, comparação e simulação entram quando servem à decisão; estados vazio/erro/defasado/parcial e retorno preservam contexto. Cada gráfico responde a uma pergunta; não há cota mínima de visuais. Densidade útil é preservada e repetição sem função é consolidada, inclusive no modo de limpeza.

Para cada recorte ativo, gráfico, resumo, tabela e exportação, quando disponível, partem dos mesmos dados filtrados. Ao mudar filtro, período ou cenário, confira se valores, unidades e fonte acompanham a seleção em todas as representações. O resumo explica o resultado atual e a tabela permite conferir os dados sem abrir uma dica ou executar a animação. Quando houver exportação do conjunto completo, identifique o alcance dessa ação no rótulo. Veja o [guia de gráficos](../../orientacoes/dados/31-graficos-leadlovers.md).

## Sequência

0. **Plano de decisão** (`planDecisionDashboard`, guia 50). Escolher as vistas pela tarefa e pelo contrato dos dados. Usar `visualPlan` como repertório opcional de composição; acrescentar visual ou ícone somente se ajudar a leitura ou a ação. Ausência de gráfico em uma seção não prova lacuna analítica.
1. **Gráfico pela pergunta** (`chartForQuestion`; `node src/cli.mjs decidir --pergunta "..."`). Cada tipo de pergunta pede uma forma:

   | Pergunta | Gráfico |
   |---|---|
   | tempo | linha |
   | comparação | barra horizontal ordenada |
   | parte do todo | barra empilhada a 100% |
   | meta | bullet |
   | fluxo | sankey |
   | onde | mapa coroplético por taxa |
   | número | KPI com sparkline |

   Pizza só com até 3 fatias. Velocímetro, 3D decorativo e eixo duplo ficam fora (`axisCheck`, que admite o Pareto).
2. **Técnica pelo volume** (`renderTechnique`): SVG até 2 mil pontos por série, Canvas até 200 mil, e WebGL ou renderização progressiva acima disso. Série longa é reduzida por `lttb`, ou por `minMaxAggregate` quando o pico precisa aparecer.
3. **Limites** (`marksPerPixel`, `formBudgetCheck`, `stackOrMatrix`):
   - linha com até 1 ponto por pixel;
   - barra com pelo menos 3 px, que vira linha acima de 60 barras;
   - até 4 séries com legenda, 15 barras e 5 camadas empilhadas;
   - a pilha vira matriz quando as camadas se cruzam ou passam de 5.
4. **Tabela** (`tableStrategy`; `decidir --linhas <n>`):
   - até 300 linhas: nativa, com corte em 12 visíveis;
   - até 2 mil: nativa;
   - até 100 mil: virtualizada;
   - acima disso: fatias do servidor, ou canvas quando os dados são locais;
   - edição vai para o AG Grid, e pivô para o AntV S2;
   - abaixo de 600 px, a tabela vira cartões.

   Planilha: `ABAS`, `conditionalScale` (três pontos em OKLCH) e `dataBar`.
5. **Estados** (`rate`, `chartState`, `skeletonPolicy`):
   - ausência vira "Sem informação" e base zero vira "Sem base";
   - o rótulo mantém a origem (30/40);
   - o esqueleto entra só entre 1 e 10 s de espera.
6. **Tema** (`echartsTheme`): tema do ECharts a partir de `vividPalette`, com linha de 3 px, área com 18% de opacidade e tooltip de vidro.

## Acabamento de painel

- **KPI-herói:** de 88 a 120 px, com denominador e duas comparações.
- **Contagem:** com `@number-flow/react`, de 400 a 800 ms.
- **Entrada:** `stagger(n, { perfil: 'painel' })`.
- **ECharts:** importado sob demanda, com `dispose` ao sair e `echarts.connect` entre visões do mesmo eixo.
- **Tela:** até 12 visões, com o índice de densidade acima de 0,25.
- **Investigação lado a lado:** quando a pessoa compara a lista com o detalhe (fonte, série, resposta), os painéis se ajustam com `react-resizable-panels` 4.27 (layout em `layout-e-navegacao`, item 7).
- **Linha de altura variável em tabela virtualizada:** a altura sai do `@chenglou/pretext` (`layout(preparado, largura, entrelinha).height`) antes de pintar, sem medir o DOM; em piloto desde 01/12/2026.
- **Mapa:** quando a pergunta é "onde", `maplibre-gl` 6.20 com `pmtiles` no R2 e camada de calor do `deck.gl` 9.4, agregado por região; com um endereço só, imagem estática.

## Executar

- `graficos`: um gráfico isolado.
- `paineis-densos`: a tela inteira.

## Boa escrita

O título do gráfico expressa a conclusão validada; sem validação, expressa a pergunta. Exemplo de conclusão: "pedidos no prazo subiram de 11 para 18". Todo número vem amarrado: contagem ao lado da porcentagem, período e termo de comparação, fonte em nota curta. KPI tem rótulo concreto, número e comparação colados.

## Profundidade

`orientacoes/dados/README.md`. O principal é o 09, com o guia do painel grande em nove passos. Receitas: `receitas/dados/`, com o laboratório de painel denso, as tabelas e os gráficos do leadlovers.
