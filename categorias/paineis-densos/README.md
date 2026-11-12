# Painéis densos de dados

**Quando usar:** Painel de operação, cockpit de diretoria, sala de guerra de campanha, monitor ao vivo e relatório executivo com muitos números por tela.

**Formato de saída:** Página Next.js 16 ou HTML único com ECharts 6, grade bento de 12 colunas e KPIs animados.

## Método

A pergunta de quem lê escolhe o gráfico (chartForQuestion) e o volume de pontos escolhe a técnica de desenho (renderTechnique: SVG até 2 mil pontos por série, Canvas até 200 mil, WebGL ou renderização progressiva acima). A biblioteca entra por último.

O layout sai de bentoLayout em src/algoritmos/layout/bento.mjs: 12 colunas a partir de 1.280 px, prioridade no topo esquerdo, KPI-herói de 88 a 120 px com denominador ao lado e duas comparações (período anterior e meta). Até 12 visões de decisão por tela, e densityScore em "denso" ou "denso-maximo".

Cor de série vem de vividPalette (oito séries por token), tema do ECharts de echartsTheme, entrada coreografada de 60 a 90 ms entre visões com total até 1.600 ms, contagem de número de 400 a 800 ms e morph de 400 a 700 ms com universalTransition.

Tabela pesada segue tableStrategy: nativa até 2 mil linhas, virtualizada até 100 mil, canvas acima disso. Série longa passa por lttb antes de desenhar.

## Critérios

- bento de 12 colunas com prioridade no topo esquerdo e densidade "denso" ou acima
- KPI-herói gigante com denominador e duas comparações, número animado
- gráfico escolhido pela pergunta e técnica de desenho pelo volume de pontos
- paleta vibrante por token aplicada igual em gráfico, tabela e legenda
- ECharts carregado sob demanda e descartado com dispose ao sair da tela

## Ferramentas

- ECharts 6.1 (import sob demanda, echarts.connect)
- @number-flow/react 0.6
- uPlot para série ao vivo
- @tanstack/react-table com @tanstack/react-virtual
- cmdk para mais de 12 destinos
- Motion 13

## Verificação local

- `design graficos paleta`
- `design graficos auditar`

Os portões desta categoria (css, exuberancia) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega.

## Como rodar

```bash
node src/cli.mjs gerar paineis-densos --brief "descrição do pedido" --simular
node src/cli.mjs gerar paineis-densos --brief brief.md --teto 0.50
```
