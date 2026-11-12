# Gráficos e painéis densos, tabelas pesadas e data grids

Fonte: curso Frontends com Vibecoding, capítulos 17 e 18 (revisão de 26/10/2026), mais o laboratório "painel-denso" e os nove pedidos do painel grande (05/11/2026).

## Essência

Painel é a tela que reúne muitos números, cada um respondendo a uma pergunta. Cabe muita coisa na mesma tela quando a ordem guia o olho: manchete e número gigante no topo, tempo no meio, comparação embaixo. A pergunta de quem lê escolhe o gráfico, o volume de pontos escolhe a técnica de desenho (SVG, Canvas ou WebGL) e a biblioteca entra por último. O painel exuberante usa a largura toda, número principal enorme, paleta categórica saturada de 8 cores, escuro como tema de palco, movimento que mostra mudança e 6 a 12 visões coordenadas por um único filtro. Tabela pesada sobe de degrau só depois de medir com o volume real: `<table>`, virtualização, grade que calcula, canvas, planilha embutida.

## Regras de construção

### Escolha do gráfico

1. Escreva a pergunta que cada peça responde antes de pedir o gráfico ao agente. Uma pergunta por gráfico.
2. Posição e comprimento vencem ângulo e área (Cleveland e McGill). Barra no lugar de pizza; pizza só com no máximo 4 fatias; nunca gráfico 3D nem velocímetro.
3. Mapa de decisão pergunta -> gráfico:
   - "Estamos na meta?" -> bullet chart.
   - "O que explica a variação?" -> waterfall (cascata).
   - "Como cada unidade evoluiu?" -> small multiples.
   - "Quem subiu e quem caiu entre dois períodos?" -> slopegraph.
   - "Como os valores se distribuem?" -> beeswarm ou histograma.
   - "Realizado, plano e projeção?" -> tabela de variância com algarismos tabulares.
   - "Padrão por semana e canal?" -> mapa de calor.
   - "Ranking?" -> barra horizontal ordenada.
   - "Tick a tick de preço?" -> candlestick (Lightweight Charts, 35 kB).
   - "Uma história anotada?" -> D3.
4. Todo gráfico de barra tem eixo começando em zero. Linha pode usar escala ajustada aos dados (`scale: true`), com a variação escrita no título.
5. Escreva período e denominador dentro do gráfico. "+40%" sem base e período é desenho vazio.
6. Título de cada visão é a conclusão calculada do dado, com o recorte do filtro aplicado: "Os leads bateram a meta em 14 de 26 semanas".
7. Empilhe só o que soma de verdade. Nunca empilhe taxas ou médias. Nunca dois eixos Y no mesmo gráfico.
8. Pizza vira barra ordenada; velocímetro vira bullet chart por unidade; gráfico único com 10 linhas vira small multiples (a mesma miniatura repetida por unidade ou mês).

### Técnica de desenho pelo volume de pontos

9. SVG: cada marca é um objeto da página. Ideal para poucos elementos, estilo por CSS, interação simples. Canvas: pixels soltos, aguenta muito mais pontos, ideal para série densa (sequência longa no tempo). WebGL: desenho pela placa de vídeo para volumes maiores. O curso não fixa números de corte; use a heurística de projeto abaixo e meça no aparelho mais fraco do público:
   - até cerca de 2 mil pontos por série: SVG (Recharts) ou Canvas, indiferente;
   - de 2 mil a 200 mil pontos: Canvas (ECharts 6.1, uPlot, Chart.js);
   - acima de 200 mil pontos ou milhões: ECharts com renderização progressiva e `large`, ou WebGL (ECharts GL, deck.gl para mapas).
10. O laboratório do curso mede o ECharts com 2 mil, 50 mil e 200 mil pontos por série; na dispersão de 200 mil a tela recebe os primeiros pontos antes de o desenho terminar (renderização progressiva). Mostre o tempo de desenho num mostrador durante o desenvolvimento.
11. Painel de operação: tente o ECharts 6.1 antes de qualquer outra coisa. Em React simples com poucos pontos, Recharts v3. Cada projeto usa uma biblioteca só de gráficos; nenhum painel novo nasce com biblioteca diferente da anterior.
12. D3 serve à peça única com anotação escrita à mão, nunca a 30 gráficos comuns. Observable Plot e Vega-Lite 6.4 entram para small multiples, slopegraph e análise declarativa.
13. Série ao vivo de dezenas de milhares de pontos: uPlot (cerca de 40 kB) ou ECharts. Preço financeiro tick a tick: Lightweight Charts.
14. ECharts por módulos: importe `echarts/core` e registre só os gráficos e componentes usados (linha, barra, heatmap, treemap, grid, tooltip, dataZoom, visualMap, markLine, LabelLayout, UniversalTransition, CanvasRenderer). Carregue com `import()` dinâmico só quando o painel entra na tela (IntersectionObserver com `rootMargin` de 240 px) e chame `dispose` quando sai.
15. Série longa em linha: `sampling: "lttb"` reduz pontos sem perder o formato.
16. Gráfico em caixa oculta ou de largura zero sai em branco sem erro. Declare altura em pixels em toda caixa de gráfico e chame `resize` quando o contêiner muda de tamanho (ResizeObserver, `resize({ animation: { duration: 0 } })`).

### Guia do painel grande em nove passos (um pedido por mensagem ao agente, conferindo antes do seguinte)

17. Passo 1, pergunta e dados: roteiro com a pergunta numa frase, a decisão que ela alimenta, de 6 a 12 visões (cada uma com a pergunta menor e o denominador) e dados de exemplo gerados com semente fixa (exemplo do curso: 6 canais x 26 semanas). Corte toda visão que não muda a decisão ("lista de desejos"). Sem gráfico nem biblioteca ainda.
18. Passo 2, grade em três faixas: faixa 1 a decisão (manchete calculada do dado, número principal, denominador ao lado, duas comparações: período anterior e meta); faixa 2 o tempo; faixa 3 a comparação. Grade de 12 colunas usando a largura toda a partir de 1.280 px. Alturas: destaque de 480 a 640 px, apoio de 300 a 400 px, miniatura de 140 a 200 px. A 390 px tudo vira pilha na ordem da decisão, sem rolagem lateral. Máximo de 12 visões por tela. Proibido coluna central estreita (`max-width: 1100px`).
19. Passo 3, tipo de cada visão: tabela visão, pergunta, tipo, motivo. Tempo em linha ou área; ranking em barra horizontal ordenada; o que somou e tirou em waterfall; padrão semana x canal em mapa de calor; a mesma pergunta por canal em small multiples. O tipo vem da pergunta e a galeria da biblioteca só serve depois para copiar configuração.
20. Passo 4, somar sem enganar (ECharts 6): leads por canal em área empilhada com separador de 2 px entre camadas e nome do canal na ponta (`endLabel`); período anterior em linha tracejada e meta em linha reta na mesma escala; último valor marcado; custo por lead numa visão logo abaixo, mesma semana na mesma coluna, com média móvel de 4 semanas; tooltip com a linha inteira (todos os canais, total, participação, variação sobre o período anterior).
21. Passo 5, paleta de 8 por token nos dois temas: `--serie-1` a `--serie-8` em ordem fixa; a mesma cor para o mesmo canal no gráfico, na tabela e na legenda; o gráfico refaz as cores quando o tema muda, sem recarregar; hexadecimal só em arquivo de tokens, nunca em componente (o JavaScript lê com `getComputedStyle`). Pôr o nome na ponta de cada série e 2 px de separador entre fatias.
22. Passo 6, movimento com função (sete usos):
    - entrada em cadeia: cada visão de 100 a 500 ms, 60 a 90 ms entre uma e outra, total de até 1.600 ms (laboratório: 80 ms de intervalo, 400 ms por visão);
    - ao filtrar, os elementos caminham ao novo valor em 300 a 500 ms, cada um pelo próprio canal;
    - troca de visão no mesmo espaço (barra para mapa de área) em 400 a 700 ms com `universalTransition`;
    - destaque de série em 150 a 250 ms;
    - número principal conta de 400 a 800 ms só quando o valor muda;
    - reprodução das semanas a um passo a cada 400 a 1.000 ms (laboratório: 500 ms), com botão de pausa e a semana à vista;
    - nada pisca mais de 3 vezes por segundo; nada gira ou pulsa sem dado novo; não use `opacity: 0` como estado inicial no CSS.
23. Passo 7, ligar as visões: um estado único de filtro (um canal por vez); clicar num canal em qualquer visão ou na linha da tabela filtra todas, clicar de novo desfaz; a regra do filtro escrita na tela e o botão Limpar sempre visível; visões com o mesmo eixo de tempo ligadas por `chart.group` + `echarts.connect(grupo)`, de modo que linha de leitura e zoom andam juntos; recorte escrito no título de cada visão para evitar "filtro fantasma". Nada de estado de filtro duplicado em cada gráfico.
24. Passo 8, tela cheia e modo reunião: botão com Fullscreen API no contêiner (`requestFullscreen`); onde não existe (iPhone), o painel cobre a janela com `position: fixed; inset: 0` e sai com Esc. No modo reunião a letra cresce: manchete de 32 px ou mais, número principal de 80 px ou mais (laboratório usa 88 px), controles somem menos o de sair; gráficos se redesenham no tamanho novo. Funciona em 1.280, 1.920 e 2.560 px.
25. Passo 9, revisão: capturas a 390, 1.280 e 1.920 px, nos temas claro e escuro (Playwright); a 390 px rótulo de gráfico de 12 px ou mais e nenhuma rolagem lateral; nunca corrigir defeito escondendo a visão no celular.

### Versão potente (adaptação para telas exuberantes)

26. Número principal da faixa 1 entre 88 e 120 px com peso 800, `font-variant-numeric: tabular-nums`, denominador em corpo de 15 a 18 px ao lado: o contraste dramático de tamanho é a assinatura do painel. O curso usa 56 px como piso do modo normal e 80 px ou mais no modo reunião; em tela escura de palco, suba o modo normal para o valor de reunião.
27. Tema escuro como padrão de palco: superfície em azul-petróleo profundo (curso: `#182230`), grade discreta, séries saturadas, área empilhada com opacidade 1 e separador da cor da superfície. Superfície em camadas (`--pd-superficie` e `--pd-superficie-2`) dá profundidade sem sombra pesada.
28. Alerta só no que piorou: ícone, palavra e cor juntos ("Piorou: Eventos, -9% no último trimestre"), nunca só cor.
29. Mapa de calor com rampa sequencial entre dois tokens (`--pd-seq-inicio` e `--pd-seq-fim`); em tema escuro a rampa inverte o sentido de luminosidade (claro = mais).
30. Densidade selecionável de 6, 9 ou 12 visões; as N primeiras visões seguem a ordem da decisão (área, custo, canais, calor, cascata, participação e depois as miniaturas ordenadas por total).

### Cartões de indicador (KPI) e número ao vivo

31. Número que carrega uma vez e fica parado sai em HTML e CSS puro. Número que muda várias vezes na sessão (faturamento do dia) usa `@number-flow/react`: dígitos rolam na direção da mudança, formatação por `Intl` em pt-BR (`R$ 1.234,50`). Não use em tabela com centenas de células.
32. Cartão kpi-card = valor gigante + variação + sparkline de 100 x 24 de viewBox com `vectorEffect: non-scaling-stroke`. Bullet chart para meta. Vocabulário de componentes executivos nomeados no pedido ao agente: kpi-card, variance-table, waterfall-bridge, executive-callout, risk-matrix, marketing-funnel, decision-card, confidence-badge, methodology-note (cada nome tem um trabalho só, e o agente para de inventar gráfico onde cabia um cartão).
33. Painel de diretoria (o que aconteceu, o que está em risco, o que fazer) sai em HTML e CSS puros, leve e imprimível; a biblioteca de gráficos entra na tela de investigação (filtrar e cruzar). Para investigação com anotação, medida de distância e filtro cruzado por clique, ApexCharts 7.1.
34. Fórmula de cada indicador vive em código versionado, numa camada semântica (Cube e dbt integrados em 16/07/2026, ou Boring Semantic Layer sobre Ibis 12 sem plataforma). Nenhuma tela recalcula receita, custo de aquisição ou retorno por conta própria, e dois relatórios mostram o mesmo número.

### Tabelas pesadas e data grids (capítulo 18)

35. Cinco degraus, escolhidos pelo volume real medido no computador mais fraco:
    - degrau 1, `<table>` nativo: até poucos milhares de linhas, algarismos tabulares e folha de impressão;
    - degrau 2, só o visível desenhado (virtualização): de algumas centenas a cerca de 100 mil linhas, TanStack Table v9 com TanStack Virtual; preço: a busca do navegador só acha o que está desenhado;
    - degrau 3, grade que calcula: fórmula, agregação e edição na célula, AG Grid 35 e 36 (ou MUI X Data Grid, Mantine DataTable quando o design system já é esse); preço: licença e peso;
    - degrau 4, milhões de células: Glide Data Grid em canvas; pivô com AntV S2 (milhões de células em menos de 4 s) ou VTable (abre cada total até a linha de origem);
    - degrau 5, planilha embutida: Univer (sucessor oficial do Luckysheet, sem manutenção); Fortune-sheet para migrar do Luckysheet.
36. Se 100 mil linhas ainda cabem em DOM com 30 FPS ou mais de rolagem, não migre para Canvas (complexidade que não paga). Teste com o formato real das colunas (3 de moeda, 1 sparkline, 1 badge, 2 de texto longo, por exemplo) em 10 mil, 100 mil e 1 milhão de linhas, medindo mount (ms), FPS e heap (MB) com o benchmark `benchmark-table-libraries`.
37. TanStack Table é headless: calcula coluna, ordenação, filtro e paginação, e o desenho fica com você. Virtualização, memória do filtro e paginação no servidor não vêm de brinde. Defina qual fatia está carregada; não ordene só a página atual quando se espera o conjunto todo.
38. Registre só os recursos usados na grade (ordenação e paginação, sem filtro, agrupamento nem tabela dinâmica) e meça em kB antes e depois com o analisador de pacote. Extraia a configuração comum para uma base herdada por todas as tabelas.
39. Grid corporativo com volume alto: o servidor pagina, ordena e agrega, e o cliente pede só a janela visível (server-side row model); a linha de totais bate com a soma do servidor.
40. Fluxo contínuo (cotação, telemetria, fila de eventos): `<perspective-viewer>` alimentado incrementalmente em Arrow por WebSocket; nunca recrie a tabela a cada mensagem; o estado dos dados vive dentro do Perspective e o componente React ao redor não re-renderiza a cada tick (~10 ticks/s como referência).
41. Análise no navegador sem servidor: arquivo colunar comprimido (Parquet) lido por partes, sem carregar o conjunto inteiro na memória; filtro cruzado entre histograma, mapa e tabela atualiza em menos de 200 ms; memória da aba não cresce proporcional às linhas.

### Quando calcular cada métrica

42. Muda uma vez por dia: calcule antes de publicar (data loader no build, retrato estático em JSON; Observable Framework `ga4.json.js` roda no build e grava stdout; Evidence para texto com consultas SQL). Zero consulta na visita, leve e imprimível.
43. Muda com o filtro de quem lê: consulte a fonte a cada visita; a infraestrutura cresce com a audiência.
44. Muda várias vezes por segundo: motor dentro do navegador (Perspective, uPlot, ECharts com `appendData`) absorve o fluxo sem redesenhar a tela inteira.
45. Relatório offline: HTML único com banco dentro do navegador. SQLite Wasm (cerca de 400 KB comprimidos) para tabelas e consultas; PGlite (Postgres real em Wasm, cerca de 3,3 MB) só quando precisa dos tipos e extensões do Postgres; DuckDB-Wasm segue defasado do núcleo nativo, sem paridade de recursos.

## Stack e bibliotecas

| Pacote npm | Versão (data) | Para que serve | Quando usar |
|---|---|---|---|
| `echarts` | 6.1.0 (22/09/2026) | Gráficos em Canvas ou SVG, renderização progressiva de milhões de pontos, universalTransition, connect, treemap, heatmap | Painel de operação, dado ao vivo, dezenas de milhares de pontos, waterfall, beeswarm, heatmap |
| `@number-flow/react` | ^0.6.2 (22/09/2026; 0.x, fixe a faixa) | Dígitos que rolam na direção da mudança, `Intl` pt-BR | KPI que muda várias vezes na sessão |
| `number-flow` (web component) | 0.6.2 | O mesmo, sem React (`<number-flow>`) | Site estático sem framework |
| `uplot` | cerca de 40 kB | Série temporal em Canvas, cursor e janela de zoom | Dezenas de milhares de pontos ao vivo, um sensor por linha |
| `lightweight-charts` | 35 kB | Candlestick e série financeira tick a tick | Preço de ativo |
| `recharts` | v3 | Gráficos em SVG com componentes React | Barra, linha e área em app React com poucos pontos |
| `@mui/x-charts` | v9 | Gráficos para projeto que já roda MUI | Projeto inteiro em MUI |
| `apexcharts` | 7.1 | Anotação, medida de distância, filtro cruzado, visão por link | Tela de investigação |
| `highcharts` | 12.5 | Gráficos corporativos com sonificação e exportação | Painel corporativo com exportação e sonificação; licença comercial |
| `@observablehq/plot` | atual do curso | Gramática de marcas e escalas; small multiples e slopegraph | Exploração e ilustração |
| `vega-lite` | 6.4 | Gráfico como JSON, facetas | Mesma análise recorrente |
| `d3` | atual do curso | Escalas, formas e seleções | Peça única anotada à mão |
| `@visx/*` | atual do curso | Primitivas D3 para React | Vários painéis com a mesma linguagem visual |
| `chart.js` | atual do curso | Canvas, tipo/dados/opções separados | Série e comparação comuns |
| `plotly.js` | atual do curso | Investigação com zoom e seleção, WebGL | Exploração; custo de pacote |
| `@nivo/*` | atual do curso | Componentes React prontos | Barras e famílias de gráfico em React |
| `@tanstack/react-table` | v9 | Tabela headless | Base de toda tabela React |
| `@tanstack/react-virtual` | atual do curso | Virtualização de linhas | Centenas a cerca de 100 mil linhas |
| `ag-grid-community` / `ag-grid-enterprise` | 35 e 36 | Grade com fórmula, agregação, edição, server-side row model | Tabela de trabalho; recurso Enterprise exige licença |
| `@glideapps/glide-data-grid` | atual do curso | Grade em Canvas para milhões de células | Rolagem em massa |
| `@antv/s2` | atual do curso | Pivô de milhões de células em menos de 4 s | Tabela dinâmica grande |
| `@visactor/vtable` | atual do curso | Pivô com drill até a linha de origem | Totais abríveis |
| `@univerjs/*`, `fortune-sheet` | atual do curso | Planilha embutida | Fórmula e edição a várias mãos |
| `@finos/perspective` (`<perspective-viewer>`) | atual do curso | Pivô e heatmap sobre fluxo em Arrow | Telemetria e cotação |
| `sqlite-wasm`, `@electric-sql/pglite`, `@duckdb/duckdb-wasm` | SQLite ~400 KB, PGlite ~3,3 MB | Banco no navegador | Relatório offline em HTML único |
| `@observablehq/framework`, Evidence | atual do curso | Relatório com data loader no build | Retrato diário estático |
| Cube + dbt, Boring Semantic Layer (Ibis 12) | jul/2026 | Camada semântica das fórmulas | Uma conta, uma fonte |
| ColorBrewer (colorbrewer2.org) | n/a | Paletas sequencial, divergente, qualitativa | Cor pelo tipo de dado |

Instalação mínima de painel (guia de bibliotecas, 22/09/2026): `npm install echarts@^6.1.0 @number-flow/react@^0.6.2`. Em site estático sem React, copie `echarts.esm.min.js` e `number-flow` para uma pasta de vendor com versão no caminho (`/assets/vendor/echarts/6.1.0/`).

## Receitas

### Tokens da paleta categórica de 8 (dois temas)

Valores do laboratório; o JavaScript só lê, nunca repete o hexadecimal.

```css
.painel {
  --pd-superficie: #ffffff;  --pd-superficie-2: #f3f5f8;
  --pd-texto: #18212c;       --pd-suave: #4d5967;
  --pd-grade: #d7dde4;       --pd-neutro: #c4ccd6;
  --pd-seq-inicio: #dbe9f6;  --pd-seq-fim: #0b4f91;
  --pd-serie-1: #0b63b5; --pd-serie-2: #d55e00; --pd-serie-3: #0a8a62; --pd-serie-4: #a64d9a;
  --pd-serie-5: #b07a00; --pd-serie-6: #2b8ab3; --pd-serie-7: #c2356e; --pd-serie-8: #5d6bc4;
  container-type: inline-size;
  display: grid; gap: 1rem; padding: 0.75rem; border-radius: 10px;
  background: var(--pd-superficie); color: var(--pd-texto);
}
.painel[data-tema="escuro"] {
  --pd-superficie: #182230;  --pd-superficie-2: #212d3d;
  --pd-texto: #eef2f7;       --pd-suave: #aab6c5;
  --pd-grade: #35445a;       --pd-neutro: #4a5a70;
  --pd-seq-inicio: #24384f;  --pd-seq-fim: #9fd0f7;
  --pd-serie-1: #4a90d9; --pd-serie-2: #d66b2a; --pd-serie-3: #2c9f70; --pd-serie-4: #c46fb9;
  --pd-serie-5: #b8861f; --pd-serie-6: #3a9fc7; --pd-serie-7: #d9457a; --pd-serie-8: #7f78e8;
}
```

### Grade que usa a largura toda, por container query

Uma coluna no celular, 6 colunas no meio, 12 colunas na tela grande. Área de 8 colunas com 560 px de altura, ranking ao lado ocupando duas linhas, miniaturas de 160 px.

```css
.malha { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.75rem; }
.visao { grid-column: 1 / -1; min-width: 0; padding: 0.6rem; border: 1px solid var(--pd-grade); border-radius: 8px; }
.grafico { width: 100%; height: 320px; min-height: 300px; }   /* altura declarada: caixa sem altura some */
.visaoMini .grafico { height: 160px; min-height: 140px; }

@container (min-width: 640px)  { .malha { grid-template-columns: repeat(6, minmax(0, 1fr)); } .visaoMini { grid-column: span 2; } }
@container (min-width: 1100px) {
  .malha { grid-template-columns: repeat(12, minmax(0, 1fr)); }
  .topo { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 4fr) minmax(0, 3fr); align-items: start; }
  .visaoArea, .visaoCusto { grid-column: span 8; }
  .visaoArea .grafico { height: 560px; }
  .visaoCanais { grid-column: 9 / span 4; grid-row: 1 / span 2; }
  .visaoCalor { grid-column: span 6; }
  .visaoCascata, .visaoParticipacao { grid-column: span 3; }
}
```

### Faixa 1: manchete, número gigante e comparações

```css
.manchete { margin: 0; font-size: 20px; font-weight: 700; line-height: 1.25; }
.valor { font-size: 56px; font-weight: 800; line-height: 1.05; font-variant-numeric: tabular-nums; }
.denominador { font-size: 15px; color: var(--pd-suave); }
.parede .manchete { font-size: 32px; }     /* modo reunião */
.parede .valor { font-size: 88px; }
```

Para a versão potente, troque `56px` por `clamp(72px, 9vw, 120px)` no modo normal.

### ECharts por módulos, só quando o painel entra na tela

```ts
async function carregarEcharts() {
  const [core, graficos, componentes, recursos, desenho] = await Promise.all([
    import("echarts/core"), import("echarts/charts"), import("echarts/components"),
    import("echarts/features"), import("echarts/renderers"),
  ]);
  core.use([
    graficos.LineChart, graficos.BarChart, graficos.HeatmapChart, graficos.TreemapChart,
    componentes.GridComponent, componentes.TooltipComponent, componentes.DataZoomComponent,
    componentes.VisualMapComponent, componentes.MarkLineComponent, componentes.AriaComponent,
    recursos.UniversalTransition, recursos.LabelLayout, desenho.CanvasRenderer,
  ]);
  return core;
}

const obs = new IntersectionObserver(([e]) => setNaTela(e.isIntersecting), { rootMargin: "240px 0px" });
```

### Opção base do ECharts com movimento e cor por token

Animações de entrada, de atualização e de destaque nas faixas de duração do guia; cores vêm do CSS.

```ts
function lerCores(el: HTMLElement) {
  const estilo = getComputedStyle(el);
  const token = (n: string) => estilo.getPropertyValue(n).trim();
  return { serie: (i: number) => token(`--pd-serie-${i + 1}`), texto: token("--pd-texto"),
           suave: token("--pd-suave"), grade: token("--pd-grade"), superficie: token("--pd-superficie") };
}

const opcaoBase = (animar: boolean, atraso: number) => ({
  backgroundColor: "transparent",
  animation: animar, animationDuration: 400, animationEasing: "cubicOut", animationDelay: atraso,
  animationDurationUpdate: 400, animationEasingUpdate: "cubicInOut",
  stateAnimation: { duration: 200, easing: "cubicOut" },
});
// atraso de entrada em cadeia: ordem * 80 ms (12 visões ~ 1.280 ms de cadeia)
```

### Área empilhada com rótulo na ponta, período anterior tracejado e meta

```ts
series: [
  ...CANAIS.map((c, i) => ({
    id: c, name: c, type: "line", stack: "leads", symbol: "none",
    lineStyle: { width: 2, color: cores.superficie },          // separador de 2 px
    areaStyle: { color: cores.serie(i), opacity: 1 },
    emphasis: { focus: "series" },
    endLabel: { show: true, formatter: c, color: cores.texto, distance: 6 },
    labelLayout: { moveOverlap: "shiftY" },
    data: LEADS[c],
  })),
  { id: "anterior", name: "Período anterior", type: "line", symbol: "none", silent: true,
    lineStyle: { color: cores.texto, width: 2, type: "dashed", opacity: 0.75 }, data: anterior,
    markLine: { symbol: "none", silent: true, lineStyle: { color: cores.texto, width: 1.5 },
                label: { formatter: "Meta 340", position: "insideEndTop" }, data: [{ yAxis: 340 }] } },
],
```

### Filtro: mesma série com mesmo id, e o desenho caminha

Zerar o canal fora do filtro mantém a série viva, e o ECharts anima cada área até o novo valor.

```ts
data: LEADS[c].map((v) => (!filtro || filtro === c ? v : 0))
chart.setOption(opcao, id === "canais" ? { notMerge: true } : undefined)
```

### Visões ligadas por grupo (linha de leitura e zoom andam juntos)

```ts
areaChart.group = custoChart.group = miniChart.group = "mirante";
echarts.connect("mirante");
```

### Morph entre barras e mapa de área

Mesma série `id`, `universalTransition: true` e `groupId` em cada item; troque o tipo de `bar` para `treemap` com `notMerge: true` e duração de 550 ms.

```ts
series: [{ id: "canais", type: modo === "mapa" ? "treemap" : "bar", universalTransition: true,
  data: canais.map(c => ({ name: c, value: total(c), groupId: c, itemStyle: { color: corDe(c) } })) }]
```

### Cascata (waterfall) com barra de apoio transparente

```ts
series: [
  { id: "apoio", type: "bar", stack: "cascata", silent: true, itemStyle: { color: "transparent" },
    data: [0, ...degraus.map(d => d.base), 0] },
  { id: "degrau", type: "bar", stack: "cascata", barCategoryGap: "22%",
    data: [{ value: inicio, itemStyle: { color: cores.suave } },
           ...degraus.map(d => ({ value: Math.abs(d.delta), itemStyle: { color: cores.serie(d.i) } })),
           { value: fim, itemStyle: { color: cores.suave } }] },
]
```

### Mapa de calor com rampa de dois tokens

```ts
visualMap: { show: false, min, max, dimension: 2, inRange: { color: [cores.seqInicio, cores.seqFim] } },
series: [{ type: "heatmap", itemStyle: { borderColor: cores.superficie, borderWidth: 1 },
           data: canais.flatMap((c, y) => LEADS[c].map((v, x) => [x, y, v])) }]
```

### Tooltip rico com a linha inteira do corte

```ts
formatter: (p) => {
  const i = p[0].dataIndex, total = soma(CANAIS.map(c => LEADS[c][i]));
  const linhas = CANAIS.map(c => `<tr><td>${c}</td><td style="text-align:right">${LEADS[c][i]}</td>` +
    `<td style="text-align:right">${(LEADS[c][i] / total * 100).toFixed(0)}%</td></tr>`).join("");
  return `<strong>Semana ${i + 1}</strong><table>${linhas}</table><strong>Total ${total}</strong>`;
}
```

### Estado de filtro único, sem duplicar por gráfico

```ts
const filtroRef = useRef<Canal | null>(null);
const alternarFiltro = useCallback((canal: Canal) => {
  const proximo = filtroRef.current === canal ? null : canal;   // clicar de novo desfaz
  filtroRef.current = proximo; setFiltro(proximo);
  setAviso(proximo ? `Filtro ligado: todas as visões mostram só ${proximo}.` : "Filtro desligado.");
}, []);
chart.on("click", (p) => { /* mapeia p.name ou p.seriesName para o canal */ alternarFiltro(canal); });
```

### Redimensionar gráfico quando o contêiner muda

```ts
const obsTamanho = new ResizeObserver((entradas) => {
  for (const e of entradas) instancias.get((e.target as HTMLElement).dataset.visao!)
    ?.resize({ animation: { duration: 0 } });
});
```

### Contagem do número principal (400 a 600 ms, só quando o valor muda)

```ts
const t = Math.min(1, (agora - inicio) / duracao);
setNumeroNaTela(Math.round(de + (para - de) * (1 - (1 - t) ** 3)));   // easeOutCubic
```

### number-flow em pt-BR

```tsx
import NumberFlow from "@number-flow/react";
<NumberFlow value={1234.5} locales="pt-BR" format={{ style: "currency", currency: "BRL" }} />
// conversão: format={{ style: "percent", maximumFractionDigits: 1 }}  e value=0.034
```

### Bullet chart em HTML e CSS puros

Realizado em barra, meta em traço. Uma linha por unidade, ordenada pela distância da meta.

```html
<div class="bullet" style="--real:82%">
  <span class="bullet__valor">82%</span>
  <i class="bullet__meta"></i>
</div>
```
```css
.bullet { position: relative; height: 30px; border-radius: 8px; background: var(--pd-superficie-2); }
.bullet::before { content: ""; position: absolute; inset: 0 auto 0 0; width: var(--real); border-radius: 8px;
  background: var(--pd-serie-3); transition: width 1.2s cubic-bezier(.2,.8,.2,1); }
.bullet__meta { position: absolute; top: -8px; bottom: -8px; right: 0; width: 4px; border-radius: 2px; background: var(--pd-texto); }
.bullet__valor { position: relative; padding-left: 10px; font: 700 14px/30px system-ui; color: #fff; }
```

### Sparkline em SVG

```tsx
function Sparkline({ valores }: { valores: number[] }) {
  const max = Math.max(...valores), min = Math.min(...valores);
  const pts = valores.map((v, i) => `${(i / (valores.length - 1)) * 96 + 2},${22 - ((v - min) / (max - min || 1)) * 20}`).join(" ");
  return <svg viewBox="0 0 100 24" style={{ width: 110, height: 26 }}>
    <polyline points={pts} fill="none" stroke="var(--pd-traco)" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>;
}
```

### Tela cheia com saída de emergência

```ts
const alternar = async () => {
  if (document.fullscreenElement) return document.exitFullscreen();
  if (raiz.requestFullscreen && document.fullscreenEnabled) { try { await raiz.requestFullscreen(); return; } catch {} }
  setTelaFalsa(true);   // .telaFalsa { position: fixed; inset: 0; z-index: 1000 }; Esc sai
};
document.addEventListener("fullscreenchange", () => setParede(document.fullscreenElement === raiz));
```

### Tabela virtualizada (TanStack Virtual)

```tsx
const virt = useVirtualizer({ count: linhas.length, getScrollElement: () => rolagemRef.current,
  estimateSize: () => 36, overscan: 12 });
<div ref={rolagemRef} style={{ height: 640, overflow: "auto" }}>
  <div style={{ height: virt.getTotalSize(), position: "relative" }}>
    {virt.getVirtualItems().map(v => (
      <div key={v.key} style={{ position: "absolute", inset: 0, height: v.size, transform: `translateY(${v.start}px)` }}>
        {/* células de linhas[v.index] */}
      </div>))}
  </div>
</div>
```

### Data loader que consulta a fonte no build

```js
// ga4.json.js roda no build; stdout vira o retrato estático ga4.json
import { BetaAnalyticsDataClient } from "@google-analytics/data";
const [rel] = await new BetaAnalyticsDataClient().runReport({
  property: `properties/${process.env.GA4_PROPERTY_ID}`,
  dateRanges: [{ startDate: "28daysAgo", endDate: "yesterday" }],
  dimensions: [{ name: "date" }], metrics: [{ name: "activeUsers" }, { name: "sessions" }] });
process.stdout.write(JSON.stringify(rel.rows?.map(r => ({ date: r.dimensionValues[0].value,
  usuarios: Number(r.metricValues[0].value), sessoes: Number(r.metricValues[1].value) })) ?? []));
```

### Dados fictícios determinísticos

```ts
function criarSorteio(semente: number) {            // mulberry32
  let s = semente >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
```

## Prompts prontos

### Painel grande exuberante em nove passos (cole um passo por mensagem)

```text
Você é um desenvolvedor de frontend sênior que monta painéis densos em React, Next.js 16 e Apache ECharts 6.1.
Tarefa: construir um painel de [TEMA] em 9 passos, um por mensagem, parando para eu conferir.
Passo 1: roteiro com a pergunta numa frase, a decisão que alimenta, de 6 a 12 visões (cada uma com pergunta menor e denominador) e dados fictícios com semente fixa (6 categorias x 26 semanas). Sem gráfico ainda.
Passo 2: casca em 3 faixas nomeadas (decisão, tempo, comparação); grade de 12 colunas com container queries ocupando a largura toda a partir de 1.280 px; número principal de 96 px ou mais com denominador ao lado, duas comparações (período anterior e meta); destaque de 480 a 640 px, apoio de 300 a 400 px, miniatura de 140 a 200 px; a 390 px vira pilha na ordem da decisão. Tema escuro como padrão, superfícies em camadas e tokens --pd-*.
Passo 3: escolher o tipo de cada visão pela pergunta (linha ou área no tempo, barra horizontal ordenada, waterfall, heatmap, small multiples). Proibido pizza com mais de 4 fatias, velocímetro, 3D, dois eixos Y e eixo de barra fora do zero.
Passo 4: desenhar a faixa do tempo: área empilhada com 2 px de separador e nome na ponta, período anterior tracejado, meta em linha, custo por lead logo abaixo com média móvel de 4 semanas, tooltip com a linha inteira.
Passo 5: paleta categórica de 8 cores saturadas por token nos dois temas, lida com getComputedStyle; a mesma cor por categoria em gráfico, tabela e legenda.
Passo 6: movimento com função: entrada em cadeia (60 a 90 ms entre visões, total até 1.600 ms), transição ao filtrar (300 a 500 ms), universalTransition barra para mapa de área (400 a 700 ms), contagem do número principal (400 a 800 ms), reprodução semana a semana com pausa. Nada pisca mais de 3 vezes por segundo.
Passo 7: um clique em qualquer visão ou linha da tabela filtra todas pelo mesmo estado, com echarts.connect para eixo de tempo comum, regra do filtro escrita na tela e botão Limpar sempre visível.
Passo 8: botão Tela cheia (Fullscreen API, com fallback fixed inset-0) e modo reunião com manchete de 32 px ou mais e número de 88 px ou mais; chamar resize em cada gráfico.
Passo 9: Playwright com capturas a 390, 1.280 e 1.920 px nos dois temas; sem rolagem lateral a 390 px; lista de defeitos com correção.
Em todos os passos: ECharts importado por módulos via import() dinâmico quando o painel entra na tela; altura declarada em toda caixa de gráfico; hexadecimal só em arquivo de tokens.
```

### Escolha de técnica de desenho pelo volume, com medição

```text
Preciso desenhar [N] séries com [X] pontos cada em [aparelho mais fraco do público]. Monte o mesmo gráfico em três versões (Recharts em SVG, Chart.js ou uPlot em Canvas, ECharts 6.1 com renderização progressiva) com 2 mil, 50 mil e 200 mil pontos por série e devolva uma tabela: biblioteca x volume x tempo de desenho (ms) x FPS de zoom x heap (MB), medidos de verdade. Recomende uma técnica citando os números medidos. Use sampling lttb nas linhas, importe o ECharts por módulos e declare altura em pixels em toda caixa.
```

### Tabela pesada pelo volume real

```text
Contexto: tabela de [campanhas] com [N] colunas ([3 de moeda, 1 sparkline, 1 badge, 2 de texto longo]) e volume de até [X] linhas. Clone hckhanh/benchmark-table-libraries, troque o gerador de dados pelo formato das minhas colunas e rode 10 mil, 100 mil e 1 milhão de linhas, devolvendo biblioteca x volume x mount (ms) x FPS x heap (MB). Recomende DOM virtualizado (TanStack Table v9 + TanStack Virtual), canvas (Glide Data Grid) ou server-side row model (AG Grid 35/36). Se 100 mil linhas couberem em DOM com 30 FPS ou mais, diga para não migrar para Canvas. Antes de escrever código, consulte a documentação da versão instalada.
```

### Cartões de indicador ao vivo

```text
Crie 4 cartões de indicador com @number-flow/react ^0.6.2 (faturamento em reais, pedidos, conversão em porcentagem, ticket médio), valor de 96 px, peso 800, tabular-nums, variação com seta e cor, sparkline em SVG de 26 semanas e um bullet chart de meta por cartão. Valores simulados mudam a cada 3 s; formatação pt-BR com locales="pt-BR". Botão Pausar atualização. Tema escuro com acentos saturados e superfícies em camadas.
```

## Anti-padrões

- Pizza com muitas fatias, velocímetro, gráfico em 3D, rosca decorativa: gastam tela e obrigam o olho a estimar ângulo ou área.
- Escolher o gráfico pela galeria da biblioteca; escolher a biblioteca por moda do agente.
- Coluna central estreita (`max-width: 1100px`) em painel de 1.920 px: desperdiça a tela que o painel denso existe para usar.
- Número sem denominador, período ou comparação; "+40%" solto.
- Empilhar taxas ou médias (o total não existe); dois eixos Y; barra com eixo cortado, que infla a diferença.
- Caixa de gráfico sem altura declarada, ou dentro de contêiner oculto: o gráfico some sem erro.
- Gráfico que não redesenha ao entrar em tela cheia ou ao mudar o contêiner (esqueceu o `resize`).
- Estado de filtro duplicado em cada gráfico, ou visão que ignora o filtro sem dizer; "filtro fantasma".
- Painel festa: tudo girando, pulsando e piscando sem dado novo; `opacity: 0` como estado inicial.
- Hexadecimal dentro de componente, cor da série mudando entre gráfico e tabela, paleta fixa que ignora o tema.
- Importar o ECharts inteiro no First Load, ou nunca chamar `dispose` ao sair da tela.
- Mais de 12 visões na mesma tela; visão que não muda a decisão ("lista de desejos").
- Recriar a tabela a cada mensagem de WebSocket ou manter o estado dos dados no React em fluxo de 10 ticks por segundo.
- Migrar para Canvas sem medir: 100 mil linhas em DOM virtualizado com 30 FPS ou mais bastam.
- Ordenar só a página atual quando o usuário espera o conjunto inteiro; recurso Enterprise do AG Grid usado sem conferir a licença.
- Fórmula do indicador recalculada em cada tela; DuckDB-Wasm assumido como igual ao nativo.
- Usar a mesma pilha para o painel (ECharts, D3) e para o editor visual de fluxo (ver arquivo 10).

## Referências

- Apache ECharts: https://echarts.apache.org/en/index.html
- ECharts, importação por módulos: https://echarts.apache.org/handbook/en/basics/import
- ECharts, primeiros passos: https://echarts.apache.org/handbook/en/get-started/
- number-flow: https://number-flow.barvian.me
- D3: https://d3js.org/
- Vega-Lite: https://vega.github.io/vega-lite/
- Observable Plot: https://observablehq.github.io/plot/
- Chart.js: https://www.chartjs.org/docs/latest/
- Recharts: https://github.com/recharts/recharts
- visx: https://github.com/airbnb/visx
- uPlot: https://github.com/leeoniya/uPlot
- Plotly.js: https://plotly.com/javascript/
- Highcharts: https://www.highcharts.com/products/highcharts/
- Nivo: https://github.com/plouc/nivo
- ColorBrewer: https://colorbrewer2.org/
- TanStack Table: https://tanstack.com/table/v8/docs/introduction
- AG Grid: https://www.ag-grid.com/javascript-data-grid/getting-started/
- Benchmark de tabelas: https://github.com/hckhanh/benchmark-table-libraries
- Guia de gráficos do curso: https://brasilgeo.ai/leadlovers2026/design/graficos/
- Guia de dashboards do curso: https://brasilgeo.ai/leadlovers2026/design/dashboards/
