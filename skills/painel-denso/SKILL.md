---
name: painel-denso
description: Constrói painéis densos de dados (cockpit de diretoria, monitor ao vivo, sala de guerra de campanha, relatório executivo) com muitos números por tela, ECharts 6, KPIs animados, bento de 12 colunas e paleta vibrante, a partir do repositório frontend-2027. Use quando o pedido envolver dashboard, painel, KPIs, métricas, gráficos em grade, tabela pesada ou "tela com muita informação".
---

# Painel denso

Missão: muita informação por tela, legível pela ordem e pela escala, com acabamento de produto caro. Nada de burocracia de "dono do número".

## Decisões por algoritmo

```bash
node src/cli.mjs decidir --pergunta "como a receita evoluiu mês a mês" --pontos 80000 --linhas 40000 --nos 5000
node src/cli.mjs painel itens.json --largura 1440
```

- **Forma pela pergunta** (`chartForQuestion`): tempo vira linha ou área, comparação vira barra horizontal ordenada, parte vira barra empilhada a 100% ou treemap, meta vira bullet, fluxo vira sankey, onde vira mapa coroplético por taxa, KPI vira número com sparkline. Pizza só com até 4 fatias; velocímetro e 3D decorativo ficam fora; nunca dois eixos Y.
- **Técnica pelo volume** (`renderTechnique`): SVG até 2 mil pontos por série, Canvas até 200 mil, WebGL ou renderização progressiva acima; série longa passa por `lttb` antes.
- **Tabela** (`tableStrategy`): nativa até 2 mil linhas, TanStack Table com Virtual até 100 mil, Glide Data Grid em canvas acima; AG Grid para edição e fórmula; AntV S2 para pivô.
- **Layout** (`bentoLayout`): 12 colunas a partir de 1.280 px, prioridade no topo esquerdo, KPI-herói 4x2, gráfico largo 8x3, small multiples na largura toda. `densityScore` precisa dar "denso" ou "denso-maximo". Até 12 visões de decisão por tela; nunca `max-width: 1100px`.

## Acabamento exuberante

- Número principal de 88 a 120 px com denominador ao lado e duas comparações (período anterior e meta), contagem animada com `@number-flow/react` em 400 a 800 ms e `tabular-nums`.
- Paleta de oito séries por token vinda de `vividPalette`, tema do ECharts por `echartsTheme` (área com 18% de opacidade, linha de 3 px, tooltip de vidro), a mesma cor em gráfico, tabela e legenda.
- Entrada coreografada: 60 a 90 ms entre visões, total até 1.600 ms; filtro em 300 a 500 ms; morph com `universalTransition` em 400 a 700 ms; destaque em 150 a 250 ms.
- Superfície escura profunda, cartões de vidro com borda de 1 px em `color-mix`, brilho colorido no KPI-herói, sparkline com gradiente.
- `echarts.connect` entre visões com o mesmo eixo de tempo; ECharts por `import()` ao entrar na tela (`rootMargin` 240 px) e `dispose` ao sair; mais de 12 destinos ganham paleta de comandos com cmdk.

## Apoio

`orientacoes/09-graficos-e-paineis-densos.md` (guia do painel grande em nove passos), `receitas/curso/lab-painel-denso.txt`, `receitas/curso/painel-denso-prompts.txt`, `receitas/curso/tabelas-data-grids.txt`.
