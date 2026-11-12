# Gerar: Painéis densos de dados

Pedido:

{{brief}}

Plano:

{{plano}}

Produza o artefato completo no formato Página Next.js 16 ou HTML único com ECharts 6, grade bento de 12 colunas e KPIs animados, dentro de um único bloco de código. Siga o método:

A pergunta de quem lê escolhe o gráfico (chartForQuestion) e o volume de pontos escolhe a técnica de desenho (renderTechnique: SVG até 2 mil pontos por série, Canvas até 200 mil, WebGL ou renderização progressiva acima). A biblioteca entra por último.

O layout sai de bentoLayout em src/algoritmos/layout/bento.mjs: 12 colunas a partir de 1.280 px, prioridade no topo esquerdo, KPI-herói de 88 a 120 px com denominador ao lado e duas comparações (período anterior e meta). Até 12 visões de decisão por tela, e densityScore em "denso" ou "denso-maximo".

Cor de série vem de vividPalette (oito séries por token), tema do ECharts de echartsTheme, entrada coreografada de 60 a 90 ms entre visões com total até 1.600 ms, contagem de número de 400 a 800 ms e morph de 400 a 700 ms com universalTransition.

Tabela pesada segue tableStrategy: nativa até 2 mil linhas, virtualizada até 100 mil, canvas acima disso. Série longa passa por lttb antes de desenhar.

Ferramentas preferidas: ECharts 6.1 (import sob demanda, echarts.connect), @number-flow/react 0.6, uPlot para série ao vivo, @tanstack/react-table com @tanstack/react-virtual, cmdk para mais de 12 destinos, Motion 13.

Na dúvida entre conter e ousar, ouse. Não explique o código fora do bloco. Texto visível em português do Brasil com acentuação completa e sem emoji.
