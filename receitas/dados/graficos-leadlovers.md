# Receitas de gráficos do Leadlovers
Fonte: guia Gráficos do leadlovers2026 e suas oficinas, brasilgeo.ai/leadlovers2026/design/graficos/ (2026). Guia que acompanha: `orientacoes/dados/31-graficos-leadlovers.md`.

Convenções: cor sempre por token (`tok`, `cor`, `seq`, `dv`), zero hexadecimal no JavaScript; ECharts 6.1.0; dados fictícios da agência Mirante.

## 1. Tokens e preâmbulo

Tokens CSS do catálogo denso: categórica de 8, sequencial de 7, divergente de 7 com o passo 4 neutro, status e tintas, nos dois temas.

```css
:root {
  --superficie: #ffffff;
  --tinta: #1f2937;
  --tinta-2: #5b6472;
  --grade: #e3e7ed;
  --grade-forte: #b9c1cd;
  --serie-1: #0b63b5; --serie-2: #d55e00; --serie-3: #0a8a62; --serie-4: #a64d9a;
  --serie-5: #b07a00; --serie-6: #2b8ab3; --serie-7: #c2356e; --serie-8: #5d6bc4;
  --seq-1: #e4f0fe; --seq-2: #bbd7f8; --seq-3: #8ebbf0; --seq-4: #639fe4;
  --seq-5: #1a6cbf; --seq-6: #01529a; --seq-7: #01386c;
  --seq-tinta-clara: #ffffff; --seq-tinta-escura: #1f2937;
  --div-1: #853801; --div-2: #bf5816; --div-3: #e8a685; --div-4: #d9dde3;
  --div-5: #98bbe4; --div-6: #357cca; --div-7: #01529a;
  --status-bom: #17693f; --status-atencao: #8a5a00; --status-critico: #b3261e;
}
:root[data-theme="dark"] {
  --superficie: #182230;
  --tinta: #e7ecf5;
  --tinta-2: #a9b4c6;
  --grade: #2a3648;
  --grade-forte: #4a566a;
  --serie-1: #4a90d9; --serie-2: #d66b2a; --serie-3: #2c9f70; --serie-4: #c46fb9;
  --serie-5: #b8861f; --serie-6: #3a9fc7; --serie-7: #d9457a; --serie-8: #7f78e8;
  --seq-1: #143455; --seq-2: #1d4976; --seq-3: #276099; --seq-4: #5196df;
  --seq-5: #75afee; --seq-6: #a1cbfa; --seq-7: #cfe4fc;
  --seq-tinta-clara: #e7ecf5; --seq-tinta-escura: #101827;
  --div-1: #f7bb9d; --div-2: #e87e42; --div-3: #a34d16; --div-4: #4a566a;
  --div-5: #2c6bab; --div-6: #5da3ec; --div-7: #a9cef7;
  --status-bom: #57c78f; --status-atencao: #e3b341; --status-critico: #f4837d;
}
```

Preâmbulo de todas as receitas ECharts: toda cor vem de token; depois de `setOption`, a troca de tema relê os tokens e chama `setOption` de novo.

```js
const estilo = getComputedStyle(document.documentElement);
const tok = nome => estilo.getPropertyValue(nome).trim();
const cor = n => tok('--serie-' + n);  // categórica, de 1 a 8, ordem fixa
const seq = n => tok('--seq-' + n);    // sequencial, de 1 a 7
const dv = n => tok('--div-' + n);     // divergente, de 1 a 7, com 4 neutro
```

Textura como segundo sinal: padrão de hachura a 45 graus em SVG (traço na cor da superfície) e `decal` do ECharts, desligado por padrão.

```html
<defs>
  <pattern id="hachura-45" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="8" height="8" fill="var(--serie-2)"/>
    <line x1="0" y1="0" x2="0" y2="8" stroke="var(--superficie)" stroke-width="3"/>
  </pattern>
</defs>
<rect x="40" y="20" width="120" height="32" fill="url(#hachura-45)"/>
```

```js
// ECharts: padrão de preenchimento em todas as séries
aria: { decal: { show: true } }  // opção do ECharts que liga o padrão de preenchimento
```

## 2. Comparar categorias (1 a 11)

Barra ordenada: ordene a série antes de passar para a biblioteca (nenhuma ordena sozinha); valor na ponta e eixo numérico oculto.

```js
option = {
  yAxis: { type: 'category', inverse: true,
           data: ['Busca orgânica','Assistentes de IA','E-mail','Instagram','Anúncios','Indicação'] },
  xAxis: { type: 'value', show: false },
  series: [{ type: 'bar', data: [1840,1120,960,610,540,210],
             label: { show: true, position: 'right' },
             itemStyle: { color: cssVar('--ll') } }]
};
```

Colunas agrupadas: 2 ou 3 séries por período, lado a lado.

```js
option = {
  legend: { top: 0 },
  xAxis: { type: 'category', data: ['jan','fev','mar','abr','mai','jun','jul','ago'] },
  yAxis: { type: 'value', name: 'mil' },
  series: [
    { name: 'Enviados', type: 'bar', data: [42,44,47,45,50,52,55,58] },
    { name: 'Abertos',  type: 'bar', data: [15,16,18,16,19,21,23,25] }
  ]
};
```

Linha multissérie com rótulo direto: marcador diferente por série e espaço à direita para o nome na ponta.

```js
series: nomes.map((nome, i) => ({
  name: nome, type: 'line', data: dados[nome], lineStyle: { width: 3 },
  symbol: ['circle','rect','triangle','diamond'][i],   // distinção sem cor
  endLabel: { show: true, formatter: '{a}', distance: 8 }
})),
grid: { right: 110 }   // espaço para o rótulo direto
```

Lollipop e dot plot: mesmas posições da barra com menos tinta, em Observable Plot (dispersão com texto ao lado do ponto).

```js
Plot.plot({
  x: { label: 'posição média' }, y: { label: 'CTR (%)', domain: [0, 30] },
  marks: [
    Plot.dot(artigos, { x: 'posicao', y: 'ctr', r: 6, fill: 'var(--ll)' }),
    Plot.text(artigos, { x: 'posicao', y: 'ctr', text: 'titulo', dx: 10, textAnchor: 'start' })
  ]
})
```

Barra empilhada divergente (nº 42): zero como base comum; negativos entram para a esquerda, o nível mais forte na ponta; `sinal` e `ordem` fazem o mais fraco entrar primeiro em cada lado.

```js
const areas = ["Suporte por chat","Relatórios","Automação","Editor de páginas","Faturamento","Integrações"];
const niveis = ["Muito insatisfeito","Insatisfeito","Satisfeito","Muito satisfeito"];
const pct = [[4,8,42,46],[6,15,49,30],[7,18,45,30],[12,21,44,23],[18,25,39,18],[22,29,33,16]];
const cores = [dv(1), dv(3), dv(5), dv(7)];
const sinal = [-1, -1, 1, 1];
const ordem = [1, 0, 2, 3];
const option = {
  legend: { top: 0, data: niveis, textStyle: { color: tok('--tinta-2'), fontSize: 14 } },
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' },
             valueFormatter: v => Math.abs(v) + '%' },
  grid: { left: 150, right: 24, top: 44, bottom: 32 },
  xAxis: { type: 'value', min: -60, max: 100,
           axisLabel: { formatter: v => Math.abs(v) + '%' } },
  yAxis: { type: 'category', inverse: true, data: areas },
  series: ordem.map(n => ({
    name: niveis[n], type: 'bar', stack: 'nivel', barWidth: 28,
    data: pct.map(l => sinal[n] * l[n]),
    itemStyle: { color: cores[n], borderColor: tok('--superficie'), borderWidth: 2 }
  }))
};
```

## 3. Tempo, meta e variação (12 a 22)

Área acumulada com preenchimento de 20% de opacidade.

```js
series: [{ type: 'line', data: acumulado, lineStyle: { width: 3 },
  areaStyle: { color: cssVar('--ll'), opacity: 0.2 } }],
yAxis: { min: 0, name: 'R$ mil' }
```

Cartão de indicador com sparkline: HTML e SVG à mão, viewBox 120 x 32, último ponto marcado.

```html
<article class="cartao">
  <p class="rotulo">Leads no mês</p>
  <p class="valor">5.280</p>
  <p class="delta positivo">+8,4% vs. jul</p>
  <svg viewBox="0 0 120 32">
    <polyline points="0.0,28.0 17.1,24.3 34.3,25.6 51.4,19.5 68.6,16.5 85.7,17.6 102.9,11.1 120.0,4.0" fill="none" stroke="var(--ll-navy-head)" stroke-width="2"/>
    <circle cx="120" cy="4" r="3" fill="var(--ll)"/>
  </svg>
</article>
```

Bullet chart: 3 faixas de fundo empilhadas, barra fina do realizado sobreposta (`barGap: '-70%'`) e traço da meta por `markLine`.

```js
// por indicador: 3 faixas de fundo + barra fina + traço da meta
series: [
  { type: 'bar', stack: 'fundo', data: [300], barWidth: 34, itemStyle: { color: cssVar('--neutral-soft') }, silent: true },
  { type: 'bar', stack: 'fundo', data: [150], barWidth: 34, itemStyle: { color: '#e2e6ee' }, silent: true },
  { type: 'bar', stack: 'fundo', data: [150], barWidth: 34, itemStyle: { color: '#f2f4f8' }, silent: true },
  { type: 'bar', data: [410], barWidth: 12, barGap: '-70%', itemStyle: { color: cssVar('--ll-navy-head') },
    markLine: { symbol: 'none', lineStyle: { color: cssVar('--ll'), width: 3 }, data: [{ xAxis: 450 }] } }
]
```

Waterfall: barra de apoio transparente flutuando cada degrau a partir do acumulado; barras de partida e chegada em cor própria.

```js
const apoio = [0, 4860, 3730, 2750, 2750, 0];
const valor = [5280, 420, 1130, 980, 260, 3010];
series: [
  { type: 'bar', stack: 'w', data: apoio, itemStyle: { color: 'transparent' }, silent: true },
  { type: 'bar', stack: 'w', data: valor.map((v, i) => ({ value: v,
      itemStyle: { color: [0,5].includes(i) ? cssVar('--ll-navy-head') : i === 4 ? cssVar('--green-ink') : cssVar('--ll') } })),
    label: { show: true, position: 'top' } }
]
```

Pareto: barras ordenadas, acumulado em linha no eixo secundário de 0 a 100 (a única exceção ao eixo duplo) e marca dos 80%.

```js
const ordenado = causas.sort((a, b) => b.n - a.n);
const total = ordenado.reduce((s, c) => s + c.n, 0);
let acc = 0; const acumulado = ordenado.map(c => +((acc += c.n) / total * 100).toFixed(1));
option = {
  xAxis: { type: 'category', data: ordenado.map(c => c.nome) },
  yAxis: [{ type: 'value' }, { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } }],
  series: [
    { type: 'bar', data: ordenado.map(c => c.n) },
    { type: 'line', yAxisIndex: 1, data: acumulado, lineStyle: { width: 3 },
      markLine: { symbol: 'none', data: [{ yAxis: 80, label: { formatter: '80% do total' } }] } }
  ]
};
```

Small multiples em Observable Plot: facetas por segmento, mesmo domínio em todas e linha de referência da meta.

```js
Plot.plot({
  facet: { data: dados, x: 'segmento' }, fx: { label: null },
  y: { domain: [0, 4], label: '%' }, height: 260,
  marks: [
    Plot.ruleY([2.5], { stroke: 'var(--gold-ink)', strokeDasharray: '4 4' }),
    Plot.lineY(dados, { x: 'mes', y: 'conversao', strokeWidth: 2.5 })
  ]
})
```

## 4. Matriz, hierarquia e fluxo (30 a 40)

Mapa de calor com número na célula e rampa de 2 tokens (células no formato `[hora, dia, valor]`).

```js
option = {
  xAxis: { type: 'category', data: horas }, yAxis: { type: 'category', data: dias, inverse: true },
  visualMap: { min: 0, max: 16, calculable: false, orient: 'horizontal', bottom: 0,
    inRange: { color: [cssVar('--ll-soft'), cssVar('--ll')] } },
  series: [{ type: 'heatmap', data: celulas, label: { show: true } }]
};
```

Treemap com valor escrito no bloco.

```js
series: [{ type: 'treemap', roam: false, nodeClick: false, breadcrumb: { show: false },
  label: { show: true, formatter: '{b}\n{c} mil' },
  data: [ { name: 'Saúde e estética', value: 420 }, { name: 'Serviços profissionais', value: 310 },
          { name: 'Varejo', value: 180 }, { name: 'Alimentação', value: 140 },
          { name: 'Educação', value: 95 }, { name: 'Turismo e eventos', value: 75 } ] }]
```

Sankey de origem do lead até o desfecho, com destaque por adjacência.

```js
series: [{ type: 'sankey', nodeWidth: 18, nodeGap: 14, emphasis: { focus: 'adjacency' },
  data: [{ name: 'Busca orgânica' }, { name: 'Assistentes de IA' }, { name: 'E-mail' },
         { name: 'Cliente' }, { name: 'Em negociação' }, { name: 'Perdido' }],
  links: [{ source: 'Busca orgânica', target: 'Cliente', value: 130 },
          { source: 'Busca orgânica', target: 'Em negociação', value: 280 } /* ... */ ] }]
```

## 5. Formas densas (41 a 54)

Área empilhada com fantasma e meta (nº 41): separador de 2 px pelo traço na cor da superfície, total do ano anterior tracejado e meta contínua por cima.

```js
const meses = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out"];
const canais = {"Busca":[420,450,480,510,530,560,600,640,690,730],"E-mail":[260,270,300,290,320,340,330,360,380,400],"Anúncios":[180,220,210,260,240,280,300,290,340,360],"Indicação":[90,100,95,110,120,115,130,140,150,160]};
const total2025 = [780,800,860,900,930,960,1010,1040,1090,1130];
const meta = [1000,1050,1100,1150,1200,1250,1300,1350,1400,1450];
const empilhadas = Object.entries(canais).map(([name, data], i) => ({
  name, type: 'line', stack: 'total', data, showSymbol: false,
  lineStyle: { width: 2, color: tok('--superficie') },  // separador de 2 px
  itemStyle: { color: cor(i + 1) },
  areaStyle: { color: cor(i + 1), opacity: 1 },
  emphasis: { focus: 'series' }
}));
const option = {
  animationDuration: 500,
  legend: { top: 0, textStyle: { color: tok('--tinta-2'), fontSize: 14 } },
  tooltip: { trigger: 'axis', order: 'seriesDesc' },
  grid: { left: 56, right: 96, top: 44, bottom: 32 },
  xAxis: { type: 'category', boundaryGap: false, data: meses },
  yAxis: { type: 'value', min: 0 },
  series: [
    ...empilhadas,
    { name: 'Total de 2025', type: 'line', data: total2025, showSymbol: false, z: 5,
      lineStyle: { type: 'dashed', width: 2, color: tok('--tinta-2') },
      itemStyle: { color: tok('--tinta-2') } },
    { name: 'Meta de 2026', type: 'line', data: meta, showSymbol: false, z: 6,
      lineStyle: { width: 2, color: tok('--tinta') },
      itemStyle: { color: tok('--tinta') } }
  ]
};
```

Streamgraph (nº 43), `themeRiver` com eixo único de tempo; subtítulo obrigatório "mostra a forma geral, sem escala de leitura".

```js
const inicio = Date.UTC(2026, 7, 3);
const semana = 7 * 864e5;
const formatos = {"Guias":[30,34,40,52,60,58,50,44,40,42,48,54],"Vídeos":[12,16,24,38,54,70,76,68,52,40,32,28],"Podcast":[20,22,20,18,16,18,24,34,46,58,64,60],"Oficinas":[8,10,14,12,18,16,20,26,24,30,36,44],"Glossário":[18,18,20,22,20,24,22,24,26,24,26,28]};
const dados = Object.entries(formatos).flatMap(([nome, valores]) =>
  valores.map((v, i) => [inicio + i * semana, v, nome]));
const option = {
  color: [cor(1), cor(2), cor(3), cor(4), cor(5)],
  tooltip: { trigger: 'axis' },
  singleAxis: { type: 'time', top: 40, bottom: 40 },
  series: [{
    type: 'themeRiver', data: dados, label: { show: false },
    itemStyle: { borderColor: tok('--superficie'), borderWidth: 2 },
    emphasis: { focus: 'self' }
  }]
};
```

Ribbon (nº 44), série `custom`: cada coluna é uma pilha recalculada do menor para o maior e a fita liga a mesma categoria ao período seguinte; a cor segue a categoria.

```js
const pos = MESES.map((_, m) => {
  const ord = CLIENTES.map((_, i) => i).sort((a, b) => rec[a][m] - rec[b][m]);
  const p = []; let acc = 0;
  ord.forEach((i) => { p[i] = [acc, acc + rec[i][m]]; acc += rec[i][m]; });
  return p;
});
series: [{
  type: "custom", encode: { x: 0, y: 2 },
  data: CLIENTES.flatMap((_, i) => MESES.map((_, m) => [m, i, pos[m][i][1]])),
  renderItem: (params, api) => {
    const m = api.value(0), i = api.value(1);
    const larg = api.size([1, 0])[0] * 0.42;
    const [y0, y1] = pos[m][i];
    const a = api.coord([m, y1]), b = api.coord([m, y0]);
    const cor = t.c[i];
    const filhos = [{ type: "rect", shape: { x: a[0] - larg / 2, y: a[1], width: larg, height: b[1] - a[1] }, style: { fill: cor, stroke: t.paper, lineWidth: 1 } }];
    if (m < 11) {
      const [z0, z1] = pos[m + 1][i]; const c1 = api.coord([m + 1, z1]), c0 = api.coord([m + 1, z0]);
      const xa = a[0] + larg / 2, xb = c1[0] - larg / 2, xm = (xa + xb) / 2;
      filhos.push({ type: "path", shape: { pathData: `M${xa} ${a[1]}C${xm} ${a[1]} ${xm} ${c1[1]} ${xb} ${c1[1]}L${xb} ${c0[1]}C${xm} ${c0[1]} ${xm} ${b[1]} ${xa} ${b[1]}Z` }, style: { fill: alfa(cor, 0.35) } });
    }
    return { type: "group", children: filhos };
  },
}]
```

Ridgeline (nº 45): uma curva suave por grupo; `areaStyle.origin` faz cada faixa encostar na própria linha de base e todas têm a mesma altura máxima.

```js
const xs = Array.from({ length: 46 }, (_, i) => i * 2);
series: CANAIS.map((n, k) => {
  const [mu, sd] = DIAS_FECHAR[k], nv = 7 - k;
  return { name: n, type: "line", smooth: true, showSymbol: false, z: 2 + k,
    data: xs.map((x) => [x, nv + 1.9 * Math.exp(-((x - mu) ** 2) / (2 * sd * sd))]),
    lineStyle: { color: t.c[k], width: 2 },
    areaStyle: { color: alfa(t.c[k], 0.45), origin: nv },
    emphasis: { focus: "series" } };
})
```

Horizon chart (nº 46): uma grade de 40 px por série, 3 bandas por sinal; positivo na escala sequencial e negativo na cor de contraste com opacidade crescente.

```js
const linhas = 6, faixa = 10, top = 6, alt = 40, esq = 96;
for (let k = 0; k < linhas; k++) {
  grids.push({ left: esq, right: 12, top: top + k * (alt + 4), height: alt });
  xs.push({ type: "category", gridIndex: k, data: desvioMeta[k].map((_, w) => w + 1), show: k === linhas - 1, boundaryGap: false });
  ys.push({ type: "value", gridIndex: k, min: 0, max: faixa, axisLine: { show: false }, axisTick: { show: false },
            splitLine: { show: false }, axisLabel: { show: false },
            name: CANAIS[k], nameLocation: "middle", nameRotate: 0, nameGap: 8, nameTextStyle: { align: "right" } });
  for (let b = 0; b < 3; b++) {
    series.push({ type: "line", xAxisIndex: k, yAxisIndex: k, showSymbol: false, silent: true, lineStyle: { width: 0 },
      areaStyle: { color: t.seq[1 + b], opacity: 1 },
      data: desvioMeta[k].map((v) => Math.max(0, Math.min(faixa, v - b * faixa))), z: 2 + b });
    series.push({ type: "line", xAxisIndex: k, yAxisIndex: k, showSymbol: false, silent: true, lineStyle: { width: 0 },
      areaStyle: { color: t.c[1], opacity: 0.35 + b * 0.3 },
      data: desvioMeta[k].map((v) => Math.max(0, Math.min(faixa, -v - b * faixa))), z: 2 + b });
  }
}
```

Beeswarm (nº 47): jitter do eixo de categoria do ECharts 6, anel de 2 px na cor da superfície e no máximo 3 cores.

```js
const planos = ["Plano Essencial","Plano Avançado","Plano Agências"];
const contas = [[18,21,22,24,25,26,26,27,28,29,30,31,33,34,36,41],[34,39,42,44,46,47,48,48,50,51,53,54,57,60,66,74],[52,58,61,64,70,72,75,79,81,84,88,93,97,102,110,126]];
const option = {
  tooltip: { trigger: 'item', valueFormatter: v => 'R$ ' + v },
  grid: { left: 150, right: 24, top: 16, bottom: 32 },
  xAxis: { type: 'value', min: 0, axisLabel: { formatter: 'R$ {value}' } },
  yAxis: { type: 'category', data: planos, jitter: 70, jitterOverlap: false, jitterMargin: 2 },
  series: contas.map((valores, i) => ({
    name: planos[i], type: 'scatter', symbolSize: 12,
    data: valores.map(v => [v, i]),
    itemStyle: { color: cor(i + 1), borderColor: tok('--superficie'), borderWidth: 2 }
  }))
};
```

Heatmap com marginais (nº 48): 3 grades alinhadas (matriz, soma por hora no topo, soma por dia à direita).

```js
grid: [{ left: 40, right: dir, top: 52, bottom: 30 },
       { left: 40, right: dir, top: 6, height: 40 },
       { right: 6, width: dir - 12, top: 52, bottom: 30 }],
xAxis: [{ type: "category", data: horas },
        { type: "category", gridIndex: 1, data: horas, show: false },
        { type: "value", gridIndex: 2, show: false }],
yAxis: [{ type: "category", data: DIAS, inverse: true },
        { type: "value", gridIndex: 1, show: false },
        { type: "category", gridIndex: 2, data: DIAS, inverse: true, show: false }],
visualMap: { show: false, seriesIndex: 0, min: 0, max: 200, inRange: { color: t.seq } },
series: [{ type: "heatmap", data: calor, itemStyle: { borderColor: t.paper, borderWidth: 1 },
           emphasis: { itemStyle: { borderColor: t.ink, borderWidth: 2 } } },
         { type: "bar", xAxisIndex: 1, yAxisIndex: 1, data: porH, itemStyle: { color: t.muted }, barCategoryGap: "12%" },
         { type: "bar", xAxisIndex: 2, yAxisIndex: 2, data: porD, itemStyle: { color: t.muted }, barCategoryGap: "12%" }]
```

Matriz tempo x categoria (nº 49): coordenada `matrix` do ECharts 6 com cabeçalho de 2 níveis e um gráfico de linha dentro de cada célula.

```js
matrix: { left: 4, right: 4, top: 4, bottom: 4,
  x: { data: [{ value: "1º semestre", children: ["T1", "T2"] },
              { value: "2º semestre", children: ["T3", "T4"] }],
       levels: [{ levelSize: 26 }, { levelSize: 26 }] },
  y: { data: ["Busca paga", "Social pago", "Orgânico", "E-mail"], levels: [{ levelSize: 96 }] } },
grid: [{ coordinateSystem: "matrix", coord: [0, 0], left: 6, right: 6, top: 8, bottom: 8 } /* uma grade por célula */],
series: [{ type: "line", xAxisIndex: 0, yAxisIndex: 0, showSymbol: false, smooth: true }, /* ... */]
```

Matriz de dispersão (nº 50): N x N grades, histograma de 8 faixas na diagonal e destaque do mesmo caso em todos os painéis.

```js
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
  grid.push({ left: `${(c / N) * 92 + 6}%`, top: `${(r / N) * 90 + 2}%`, width: `${92 / N - 2}%`, height: `${90 / N - 3}%` });
  xAxis.push({ type: "value", gridIndex: g, scale: true, splitNumber: 2 });
  yAxis.push({ type: "value", gridIndex: g, scale: true, splitNumber: 2 });
  series.push(r === c
    ? { type: "bar", xAxisIndex: g, yAxisIndex: g, barWidth: "90%", data: histograma8Faixas, silent: true }
    : { type: "scatter", xAxisIndex: g, yAxisIndex: g, symbolSize: 6,
        data: clientes.map((p, i) => ({ value: [dims[c](p), dims[r](p)], name: p.nome, id: "p" + i })),
        emphasis: { focus: "self" } });
  g++;
}
```

Sunburst (nº 51): filhos herdam a cor do pai em passos de opacidade, 2 px de separador, rótulo só onde cabe.

```js
const option = {
  tooltip: { trigger: 'item' },
  series: [{
    type: 'sunburst', data: dados.map((d, s) => ({
      ...d, itemStyle: { color: cor(s + 1) },
      children: d.children.map((f, j) => ({
        ...f, itemStyle: { color: cor(s + 1), opacity: 0.85 - j * 0.2 } }))
    })),
    radius: ['16%', '92%'], sort: null,
    itemStyle: { borderColor: tok('--superficie'), borderWidth: 2 },
    label: { minAngle: 14, color: tok('--tinta') },
    emphasis: { focus: 'ancestor' }
  }]
};
```

Chord (nº 52), série nova do ECharts 6: arco é o nó, corda é o fluxo, destaque por adjacência.

```js
const option = {
  tooltip: { trigger: 'item' },
  series: [{
    type: 'chord', radius: ['76%', '82%'], clockwise: true, padAngle: 3,
    label: { show: true, color: tok('--tinta') },
    lineStyle: { color: 'source', opacity: 0.5 },
    data: planos.map((name, i) => ({ name, itemStyle: { color: cor(i + 1) } })),
    links: fluxos.map(([source, target, value]) => ({ source, target, value })),
    emphasis: { focus: 'adjacency' }
  }]
};
```

Coordenadas paralelas (nº 53): tudo em cinza de contexto e só os casos em foco ganham cor.

```js
const eixos = ["Gasto (R$ mil)","Cliques (mil)","Leads","Taxa (%)","Vendas"];
const tetos = [25,60,600,5,50];
const foco = ['Evento on-line', 'Sorteio'];
const option = {
  tooltip: { trigger: 'item' },
  parallel: { left: 40, right: 90, top: 56, bottom: 32 },
  parallelAxis: eixos.map((name, dim) => ({ dim, name, min: 0, max: tetos[dim] })),
  series: [{
    type: 'parallel', smooth: false,
    lineStyle: { width: 2, opacity: 1, color: tok('--grade-forte') },
    emphasis: { lineStyle: { width: 3, color: cor(1) } },
    data: campanhas.map(([name, ...valores]) => ({
      name, value: valores,
      lineStyle: foco.includes(name)
        ? { width: 3, color: cor(foco.indexOf(name) + 1) }
        : undefined
    }))
  }]
};
```

Linha do tempo com eixo quebrado (nº 54): uma quebra declarada no eixo de tempo; em barra, a quebra do eixo de valor (`yAxis.breaks`) serve só quando um canal gigante esmaga os outros.

```js
const option = {
  tooltip: { trigger: 'axis' },
  grid: { left: 56, right: 24, top: 24, bottom: 40 },
  xAxis: {
    type: 'time',
    breaks: [{ start: '2026-05-20', end: '2026-08-31', gap: '6%' }],
    breakArea: { show: true, itemStyle: { color: tok('--grade'), opacity: 1 } }
  },
  yAxis: { type: 'value', min: 0 },
  series: [{ type: 'line', showSymbol: true, symbolSize: 8, data: pontos,
    lineStyle: { width: 2, color: cor(1) }, itemStyle: { color: cor(1) } }]
};
```

```js
// eixo de valor quebrado (galeria): o trecho vazio sai do eixo, clique no recorte expande
yAxis: { type: "value", min: 0, breaks: [{ start: 1800, end: 9000, gap: "6%" }],
         breakArea: { show: true, zigzagAmplitude: 3, expandOnClick: true } }
```

## 6. Rótulos, dica, camadas e visões empilhadas

Rótulo na ponta, máximo e mínimo marcados, colisão resolvida por `labelLayout`.

```js
series: [{
  type: 'line', data: valores,
  endLabel: { show: true, formatter: p => p.seriesName + ' ' + fmt.format(p.value) },
  label: { show: false },
  labelLayout: { hideOverlap: true, moveOverlap: 'shiftY' },
  markPoint: { data: [{ type: 'max', name: 'Máximo' }, { type: 'min', name: 'Mínimo' }] }
}]
```

Dica rica: todas as séries do corte em ordem de valor, total, participação e variação contra o ano anterior.

```js
const fmt = new Intl.NumberFormat('pt-BR');
const pct = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 });
const enc = echarts.format.encodeHTML;
tooltip: {
  trigger: 'axis', confine: true, order: 'valueDesc',
  formatter(itens) {
    const total = itens.reduce((s, p) => s + p.value, 0);
    const mes = itens[0].dataIndex, anterior = total2025[mes];
    const linhas = itens.map(p =>
      p.marker + enc(p.seriesName) + ': ' + fmt.format(p.value) +
      ' (' + pct.format(p.value / total) + ')').join('<br>');
    return '<strong>' + enc(itens[0].axisValueLabel) + '</strong><br>' + linhas +
      '<br>Total: ' + fmt.format(total) +
      ' · contra o ano anterior: ' + pct.format(total / anterior - 1);
  }
}
```

Seis camadas no mesmo eixo, da mais fraca para a mais forte: faixa de intervalo (duas séries com o mesmo `stack`), ano anterior tracejado, média pontilhada, linha atual com área, meta contínua por cima.

```js
series: [
  { name: 'Intervalo', type: 'line', data: limiteInferior, stack: 'faixa', lineStyle: { opacity: 0 }, symbol: 'none', silent: true },
  { name: 'Intervalo', type: 'line', data: larguraDaFaixa, stack: 'faixa', lineStyle: { opacity: 0 }, symbol: 'none', silent: true,
    areaStyle: { color: tok('--tinta-2'), opacity: 0.14 } },
  { name: '2025', type: 'line', data: total2025, symbol: 'none',
    lineStyle: { type: 'dashed', width: 2, color: tok('--tinta-2') } },
  { name: 'Média de 3 meses', type: 'line', data: media3, symbol: 'none',
    lineStyle: { type: 'dotted', width: 2, color: tok('--tinta-2') } },
  { name: '2026', type: 'line', data: total, lineStyle: { width: 3, color: cor(1) },
    areaStyle: { color: cor(1), opacity: 0.16 },
    endLabel: { show: true },
    markLine: { symbol: 'none', data: [{ xAxis: 'jun', label: { formatter: 'Lançamento da oficina' } }] } },
  { name: 'Meta', type: 'line', data: meta, symbol: 'none', z: 10,
    lineStyle: { width: 2.5, color: tok('--tinta') } }
]
```

Três visões empilhadas com um eixo X, cursor ligado e zoom compartilhado; entre instâncias, `connect` por grupo.

```js
const grades = [0, 1, 2].map(i => ({ left: 64, right: 24, top: 24 + i * 210, height: 170 }));
const option = {
  axisPointer: { link: [{ xAxisIndex: 'all' }] },
  tooltip: { trigger: 'axis' },
  grid: grades,
  xAxis: grades.map((_, i) => ({ type: 'category', gridIndex: i, data: meses,
                                 axisLabel: { show: i === 2 } })),
  yAxis: grades.map((_, i) => ({ type: 'value', gridIndex: i, min: 0 })),
  dataZoom: [{ type: 'slider', xAxisIndex: [0, 1, 2], bottom: 8 },
             { type: 'inside', xAxisIndex: [0, 1, 2] }],
  series: [
    { name: 'Leads', type: 'bar', xAxisIndex: 0, yAxisIndex: 0, data: leads, stack: 'canal' },
    { name: 'Custo por lead', type: 'line', xAxisIndex: 1, yAxisIndex: 1, data: cpl },
    { name: 'Vendas', type: 'line', xAxisIndex: 2, yAxisIndex: 2, data: vendas }
  ]
};
graficoA.group = 'mirante'; graficoB.group = 'mirante';
echarts.connect('mirante');
```

Tela cheia com modo parede: letra maior, sem menu e `resize` no evento de troca.

```js
const painel = document.querySelector('.painel');
botao.addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else painel.requestFullscreen?.();
});
document.addEventListener('fullscreenchange', () => {
  const cheia = document.fullscreenElement === painel;
  painel.classList.toggle('modo-parede', cheia);
  botao.textContent = cheia ? 'Sair da tela cheia' : 'Tela cheia';
  graficos.forEach(g => g.resize());
});
```

## 7. Carga sob demanda, medição e volume

Carregamento do vendor só quando a figura chega perto da tela, `dispose` ao sair, tempo de desenho no evento `finished` e observador de tarefas longas (acima de 50 ms).

```js
const tarefasLongas = [];
new PerformanceObserver(lista => tarefasLongas.push(...lista.getEntries()))
  .observe({ type: 'longtask', buffered: true });
const observador = new IntersectionObserver(async entradas => {
  for (const e of entradas) {
    const el = e.target;
    if (e.isIntersecting && !el.grafico) {
      const echarts = await import('/assets/vendor/echarts/6.1.0/echarts.esm.min.js');
      el.grafico = echarts.init(el, null, { renderer: 'canvas', useDirtyRect: true });
      const t0 = performance.now();
      el.grafico.on('finished', () => {
        el.dataset.msDesenho = Math.round(performance.now() - t0);
      });
      el.grafico.setOption(montarOption(el.dataset.visao));
    } else if (!e.isIntersecting && el.grafico) {
      el.grafico.dispose();                    // devolve a memória ao sair
      el.grafico = null;
    }
  }
}, { rootMargin: '300px 0px' });
document.querySelectorAll('[data-visao]').forEach(el => observador.observe(el));
```

Cem mil pontos: linha com amostragem LTTB (guarda os picos) ou dispersão com `large`.

```js
series: [{ type: "line", sampling: "lttb", showSymbol: false, progressive: 0, data: cemMil,
           lineStyle: { width: 1 } }]
// ou
series: [{ type: "scatter", large: true, largeThreshold: 2000, symbolSize: 2, data: cemMil }]
// zoom: Ctrl mais roda e slider de 22 px
dataZoom: [{ type: "inside", zoomOnMouseWheel: "ctrl" }, { type: "slider", height: 22, bottom: 8 }]
```

Corrida de barras: ordem refeita a cada passo, número rolando e mês escrito no canto.

```js
series: [{ type: "bar", realtimeSort: true, barCategoryGap: "24%",
  data: CLIENTES.map((_, i) => ({ value: Math.round(corrida[i][m]), itemStyle: { color: t.c[i] } })),
  label: { show: true, position: "right", valueAnimation: true } }],
yAxis: { type: "category", inverse: true, animationDurationUpdate: 300 },
animationDuration: 0, animationDurationUpdate: 650,
animationEasing: "linear", animationEasingUpdate: "linear",
graphic: [{ type: "text", right: 16, bottom: 34, style: { text: MESES[m] + "/2026", fill: t.muted, fontSize: 36, fontWeight: 700 } }]
// a cada passo de 700 ms: chart.setOption({ series: [{ data: valoresDoMes }] })
```

Dados fictícios determinísticos da galeria: gerador de 32 bits com semente fixa e gaussiana de Box-Muller.

```js
let s = 51105 >>> 0;
const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
```

Ajudantes de opção da galeria: base com movimento, dica com a superfície do tema, eixos X e Y com grade em tom de fundo (`t` guarda os tokens lidos).

```js
const tok = (n) => getComputedStyle(raiz).getPropertyValue(n).trim();
const lerTokens = () => {
  t = { ink: tok("--gd-ink"), muted: tok("--gd-muted"), line: tok("--gd-line"), soft: tok("--gd-soft"),
        grid: tok("--gd-grid"), paper: tok("--gd-paper"), accent: tok("--gd-accent"), gray: tok("--gd-gray"),
        c: [1, 2, 3, 4, 5, 6, 7, 8].map((k) => tok("--gd-c" + k)),
        seq: [1, 2, 3, 4, 5].map((k) => tok("--gd-seq" + k)) };
};
const alfa = (cor, a) => { const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(cor); return m ? `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${a})` : cor; };
const base = (o) => ({ animation: true, animationDuration: 700, animationDurationUpdate: 450, animationEasing: "cubicOut",
  stateAnimation: { duration: 200, easing: "cubicOut" }, backgroundColor: "transparent",
  textStyle: { color: t.ink, fontSize: 13, fontFamily: "system-ui, sans-serif" }, ...o });
const dica = (o) => ({ backgroundColor: t.paper, borderColor: t.line, borderWidth: 1,
  textStyle: { color: t.ink, fontSize: 13 }, confine: true, transitionDuration: 0.15, ...o });
const ex = (o) => ({ axisLine: { lineStyle: { color: t.line } }, axisTick: { show: false },
  axisLabel: { color: t.muted, fontSize: 13, hideOverlap: true }, splitLine: { show: false }, ...o });
const ey = (o) => ({ axisLine: { show: false }, axisTick: { show: false },
  axisLabel: { color: t.muted, fontSize: 13 }, splitLine: { lineStyle: { color: t.grid } }, ...o });
```

Tokens da galeria: cabine própria com papel, tinta, linha, 8 séries, sequencial de 5 passos e alturas por `clamp`.

```css
.gd {
  --gd-bg: #f6f8fa; --gd-paper: #ffffff; --gd-ink: #16202c; --gd-muted: #4d5a6b; --gd-line: #7b8798; --gd-soft: #d3dae3;
  --gd-grid: #dde3ea; --gd-accent: #0f5e7a; --gd-on-accent: #ffffff; --gd-gray: #9aa5b1;
  --gd-c1: #0b63b5; --gd-c2: #d55e00; --gd-c3: #0a8a62; --gd-c4: #a64d9a; --gd-c5: #b07a00; --gd-c6: #2b8ab3; --gd-c7: #c2356e; --gd-c8: #5d6bc4;
  --gd-seq1: #8fbbdd; --gd-seq2: #6a9fcc; --gd-seq3: #4783b8; --gd-seq4: #25679e; --gd-seq5: #0f4c7a;
  --gd-h: clamp(340px, 26vw, 460px);
  --gd-h-grande: clamp(480px, 34vw, 640px);
}
:root[data-theme="dark"] .gd {
  --gd-bg: #0f151d; --gd-paper: #182230; --gd-ink: #f3f6f9; --gd-muted: #c2ccd8; --gd-line: #96a3b3; --gd-soft: #3a4859;
  --gd-grid: #2c3948; --gd-accent: #7fd0ea; --gd-on-accent: #07202b; --gd-gray: #6f7c8b;
  --gd-c1: #4a90d9; --gd-c2: #d66b2a; --gd-c3: #2c9f70; --gd-c4: #c46fb9; --gd-c5: #b8861f; --gd-c6: #3a9fc7; --gd-c7: #d9457a; --gd-c8: #7f78e8;
  --gd-seq1: #2c587c; --gd-seq2: #3a76a3; --gd-seq3: #5296c6; --gd-seq4: #7ab6e0; --gd-seq5: #b3dcf5;
}
.gd-grade { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 14px; }
.gd-fig { grid-column: span 6; display: flex; flex-direction: column; min-width: 0; padding: 14px; }
.gd-fig-matriz, .gd-fig-splom, .gd-fig-volume, .gd-fig-rio { grid-column: span 12; }
.gd-echart { width: 100%; height: var(--gd-h); }
.gd-fig-matriz .gd-echart, .gd-fig-splom .gd-echart { height: var(--gd-h-grande); }
.gd-fig-horizonte .gd-echart { height: 300px; }
.gd-fig-rio .gd-echart, .gd-fig-volume .gd-echart { height: clamp(360px, 24vw, 480px); }
```

## 8. Animação dos 7 usos e constância de objeto

Base e os 7 usos em ECharts: entrada orquestrada, transição de dado com mesmo `id`, morph barra para setores, destaque cruzado, contagem, reprodução e pulso ao vivo.

```js
const reduzir = () => document.documentElement.dataset.llxMotion === 'reduce';  // botão de movimento do portal

// 1. Entrada orquestrada: 400 ms por item, 70 ms entre itens, 12 no máximo.
const entrada = { animation: !reduzir(), animationDuration: 400, animationEasing: 'cubicOut',
                  animationDelay: i => Math.min(i, 11) * 70 };   // termina em 1.170 ms

// 2. Transição de dado com object constancy: mesmo id, itens com name.
grafico.setOption({
  animationDurationUpdate: reduzir() ? 0 : 400,
  series: [{ id: 'leads-por-canal', data: canais.map(c => ({ name: c.nome, value: c.leads })) }]
});

// 3. Morph: barra vira pizza no mesmo espaço, com o mesmo id de série.
const comoBarra = { xAxis: { type: 'category', data: nomes }, yAxis: { type: 'value' },
  series: [{ id: 'canais', type: 'bar', data: itens, universalTransition: true }] };
const comoSetores = { xAxis: { show: false }, yAxis: { show: false },
  series: [{ id: 'canais', type: 'pie', radius: ['40%', '72%'], data: itens, universalTransition: true }] };
grafico.setOption({ animationDurationUpdate: reduzir() ? 0 : 600, ...comoSetores });

// 4. Destaque cruzado em 200 ms: o clique numa visão acende a série nas outras.
const destaque = { stateAnimation: { duration: 200 },
  series: [{ emphasis: { focus: 'series' }, blur: { itemStyle: { opacity: 0.25 } } }] };
visaoA.on('click', p => outras.forEach(g =>
  g.dispatchAction({ type: 'highlight', seriesName: p.seriesName })));

// 5. Contagem só quando o valor muda, com number-flow do vendor do portal.
await import('/assets/vendor/number-flow/0.6.2/index.js');
const fluxo = document.createElement('number-flow');
fluxo.locales = 'pt-BR';
if (reduzir()) celula.textContent = new Intl.NumberFormat('pt-BR').format(novo);
else { celula.replaceChildren(fluxo); fluxo.update(novo); }

// 6. Reprodução do tempo: começa parada, passo de 700 ms, botão de pausa.
const reproducao = { baseOption: {
  timeline: { axisType: 'category', data: meses, autoPlay: false, playInterval: 700,
              controlStyle: { showPlayBtn: true } } },
  options: meses.map(m => ({ series: [{ id: 'leads', data: porMes[m] }] })) };

// 7. Ao vivo: um pulso de 300 ms no número que mudou, e nada mais.
celula.classList.remove('pulso'); void celula.offsetWidth; celula.classList.add('pulso');
/* CSS: .pulso { animation: pulso 300ms ease-out 1; }
   @keyframes pulso { 50% { transform: scale(1.06); } } */
```

Constância no D3: a junção usa a chave da entidade, a cor segue a posição fixa da entidade e a saída encolhe antes de sair.

```js
const duracao = reduzir() ? 0 : 400;
svg.selectAll('rect.barra')
  .data(canais, d => d.id)                       // chave: a entidade, nunca o índice
  .join(
    entra => entra.append('rect').attr('class', 'barra')
      .attr('x', x(0)).attr('y', d => y(d.nome)).attr('height', y.bandwidth())
      .attr('width', 0),
    muda => muda,
    sai => sai.transition().duration(duracao).attr('width', 0).remove())
  .attr('fill', d => cor(d.posicaoFixa))           // a cor segue a entidade
  .transition().duration(duracao)
  .attr('y', d => y(d.nome)).attr('width', d => x(d.leads) - x(0));
```

Filtro que mantém a série viva (zera o canal fora do filtro) e morph entre barras e mapa de área, ambos com o mesmo `id`.

```js
data: LEADS[c].map((v) => (!filtro || filtro === c ? v : 0))
chart.setOption(opcao, id === "canais" ? { notMerge: true } : undefined)
```

## 9. Paleta calculada em OKLCH

Gerador de paleta: converte OKLCH para hexadecimal reduzindo o croma até caber no sRGB e reprova a paleta que falha nas contas (a distância entre vizinhas usa `deltaEOK` da seção seguinte; piso 0,15).

```js
function oklchParaHex(L, C, h) {
  const rad = h * Math.PI / 180;
  for (let c = C; c >= 0; c -= 0.002) {           // reduz o croma até caber no sRGB
    const a = c * Math.cos(rad), b = c * Math.sin(rad);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
                 -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
                 -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
    if (rgb.every(v => v >= 0 && v <= 1)) return '#' + rgb.map(v => {
      const g = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
      return Math.round(g * 255).toString(16).padStart(2, '0');
    }).join('');
  }
}
// [claridade, croma, matiz]: 8 matizes alternando quentes e frios, azul da marca primeiro
const paleta = [[0.50, 0.15, 255], [0.62, 0.17, 45], [0.56, 0.12, 165], [0.56, 0.15, 330],
                [0.62, 0.13, 80], [0.60, 0.11, 230], [0.56, 0.18, 5], [0.56, 0.14, 275]]
  .map(([L, C, h]) => oklchParaHex(L, C, h));
const falhas = [];
paleta.forEach((cor, i) => {
  const vizinha = paleta[i + 1];
  if (!vizinha) return;
  if (deltaEOK(cor, vizinha) < 0.15) falhas.push(cor + ' e ' + vizinha + ' perto demais');
});
console.log(paleta, falhas.length ? falhas : 'paleta aprovada');
```

Contas da oficina de paleta em módulo puro (sem dependência): normalizar hexadecimal, razão entre cor e fundo, OKLab, delta E OK, par mais próximo e ajuste só da claridade.

```js
export function normalizarHex(texto) {
  let s = String(texto || "").trim().toLowerCase();
  if (s[0] !== "#") s = "#" + s;
  if (/^#[0-9a-f]{3}$/.test(s)) s = "#" + [...s.slice(1)].map((c) => c + c).join("");
  return /^#[0-9a-f]{6}$/.test(s) ? s : null;
}
const paraLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const hexParaLinear = (hex) => [1, 3, 5].map((i) => paraLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
export const luminancia = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
export function contraste(hexA, hexB) {
  const [claro, escuro] = [luminancia(hexParaLinear(hexA)), luminancia(hexParaLinear(hexB))].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}
// OKLab a partir de RGB linear (Ottosson, 2020).
export function oklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
  ];
}
// Abaixo de 0,1 as duas cores se confundem numa marca pequena; o validador da casa pede 0,15 entre vizinhas.
export const deltaEOK = (hexA, hexB) => Math.hypot(...oklab(hexParaLinear(hexA)).map((v, i) => v - oklab(hexParaLinear(hexB))[i]));
export function parMaisProximo(series) {
  let menor = null;
  for (let i = 0; i < series.length; i++) for (let j = i + 1; j < series.length; j++) {
    const d = deltaEOK(series[i].cor, series[j].cor);
    if (!menor || d < menor.d) menor = { a: series[i].nome, b: series[j].nome, d };
  }
  return menor;
}
const deLinear = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const linearParaHex = (rgb) => "#" + rgb.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("");
function oklabParaLinear([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ];
}
function hexDeOklch(L, C, h) {
  for (let c = C; c >= 0; c -= 0.002) {
    const lin = oklabParaLinear([L, c * Math.cos(h), c * Math.sin(h)]);
    if (lin.every((v) => v >= -1e-4 && v <= 1 + 1e-4)) return linearParaHex(lin.map(deLinear));
  }
  return linearParaHex(oklabParaLinear([L, 0, 0]).map(deLinear));
}
// Claridade mais próxima da original que passa 3:1 nos dois fundos, mantendo croma e matiz.
export function sugerirAjuste(hex, fundoClaro, fundoEscuro, minimo = 3) {
  const [L0, a, b] = oklab(hexParaLinear(hex));
  const C = Math.hypot(a, b), h = Math.atan2(b, a);
  let melhor = null;
  for (let passo = 0; passo <= 1000; passo++) {
    const L = passo / 1000;
    const candidata = hexDeOklch(L, C, h);
    if (contraste(candidata, fundoClaro) >= minimo && contraste(candidata, fundoEscuro) >= minimo) {
      const distancia = Math.abs(L - L0);
      if (!melhor || distancia < melhor.distancia) melhor = { hex: candidata, distancia };
    }
  }
  return melhor ? melhor.hex : null;
}
```

Segundo sinal além da cor em gráfico de linha SVG: traço, marcador e rótulo direto no fim de cada série.

```js
const NS = "http://www.w3.org/2000/svg";
const TRACOS = ["", "6 4", "2 3", "8 3 2 3"];           // sólido, tracejado, pontilhado, traço-ponto
const MARCADORES = ["circulo", "quadrado", "triangulo", "losango"];
const el = (tag, atributos) => {
  const nodo = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(atributos)) nodo.setAttribute(k, v);
  return nodo;
};
function marcador(tipo, x, y, r = 4) {
  if (tipo === "quadrado") return el("rect", { x: x - r, y: y - r, width: 2 * r, height: 2 * r });
  if (tipo === "triangulo") return el("polygon", { points: `${x},${y - r} ${x + r},${y + r} ${x - r},${y + r}` });
  if (tipo === "losango") return el("polygon", { points: `${x},${y - r} ${x + r},${y} ${x},${y + r} ${x - r},${y}` });
  return el("circle", { cx: x, cy: y, r });
}
```

## 10. Série densa: SVG contra Canvas sem apagar o pico

Carga sintética determinística e agregação por média ou por extremos (primeiro, mínimo, máximo e último de cada bloco); lacuna quebra o caminho.

```js
export function gerarSerie(quantidade) {
  const centro = Math.floor(quantidade / 2);
  return Float64Array.from({ length: quantidade }, (_, i) =>
    60 + Math.sin(i / 17) * 20 + (i === centro ? 100 : 0)
  );
}
export function agregar(valores, modo, bloco = 50) {
  if (modo === "raw") return Array.from(valores, (y, x) => [x, y]);
  const pontos = [];
  for (let i = 0; i < valores.length; i += bloco) {
    const fim = Math.min(i + bloco, valores.length);
    let soma = 0, min = i, max = i;
    for (let j = i; j < fim; j++) {
      soma += valores[j];
      if (valores[j] < valores[min]) min = j;
      if (valores[j] > valores[max]) max = j;
    }
    if (modo === "mean") pontos.push([i, soma / (fim - i)]);
    else for (const k of [...new Set([i, min, max, fim - 1])].sort((a, b) => a - b)) pontos.push([k, valores[k]]);
  }
  return pontos;
}
export function segmentos(pontos) {
  const grupos = [[]];
  for (const p of pontos) {
    if (p[1] === null) { if (grupos.at(-1).length) grupos.push([]); continue; }
    grupos.at(-1).push(p);
  }
  return grupos.filter((g) => g.length);
}
```

Mesma escala para os dois renderizadores (eixo Y fixo de 0 a 200), SVG com um único atributo `d` e Canvas com `devicePixelRatio` limitado a 2.

```js
export function escalas(largura, altura, total) {
  const x = (i) => 12 + (i / Math.max(1, total - 1)) * (largura - 24);
  const y = (v) => altura - 15 - (v / 200) * (altura - 30);
  return { x, y };
}
export function desenharSvg(alvo, pontos, { largura, altura, total, cor }) {
  const ns = "http://www.w3.org/2000/svg";
  const { x, y } = escalas(largura, altura, total);
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${largura} ${altura}`);
  const caminho = document.createElementNS(ns, "path");
  caminho.setAttribute("d", pontos.map(([i, v], n) => `${n ? "L" : "M"}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(" "));
  caminho.setAttribute("fill", "none");
  caminho.setAttribute("stroke", cor);
  caminho.setAttribute("stroke-width", "2");
  svg.append(caminho);
  alvo.replaceChildren(svg);
}
export function desenharCanvas(alvo, pontos, { largura, altura, total, cor }) {
  const { x, y } = escalas(largura, altura, total);
  const canvas = document.createElement("canvas");
  const razao = Math.min(2, window.devicePixelRatio || 1); // teto de memória
  canvas.width = Math.round(largura * razao);
  canvas.height = Math.round(altura * razao);
  const contexto = canvas.getContext("2d");
  if (!contexto) throw new Error("Canvas indisponível. Use SVG.");
  contexto.scale(razao, razao);
  contexto.strokeStyle = cor;
  contexto.lineWidth = 2;
  contexto.beginPath();
  pontos.forEach(([i, v], n) => { if (n) contexto.lineTo(x(i), y(v)); else contexto.moveTo(x(i), y(v)); });
  contexto.stroke();
  alvo.replaceChildren(canvas);
}
export const corDoTema = (raiz) => getComputedStyle(raiz).getPropertyValue("--of-accent").trim();
```

Medição com 3 marcos de `performance.now()`, descarte de execuções sobrepostas e descarte de observadores no `pagehide`.

```js
let execucao = 0;
export async function medir({ quantidade, modo, desenhar, atualizarTabela }) {
  const id = ++execucao;
  const inicio = performance.now();
  const valores = gerarSerie(quantidade);
  const gerado = performance.now();
  const pontos = agregar(valores, modo);
  desenhar(pontos); // SVG ou Canvas, mesma escala
  const enviado = performance.now();
  atualizarTabela(valores);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  if (id !== execucao) return null; // outra medição começou no meio
  const fim = performance.now();
  return {
    amostras: quantidade,
    pontosDesenhados: pontos.length,
    geracaoMs: gerado - inicio,
    preparacaoEnvioMs: enviado - gerado,
    ateDoisQuadrosMs: fim - inicio,
    picoOriginal: Math.max(...valores),
    picoExibido: Math.max(...pontos.map((p) => p[1])),
    ambiente: { agente: navigator.userAgent, largura: innerWidth, dpr: devicePixelRatio }
  };
}
export function observar(contexto, redesenhar) {
  let quadro = 0;
  const agendar = () => { cancelAnimationFrame(quadro); quadro = requestAnimationFrame(redesenhar); };
  const tamanho = new ResizeObserver(agendar);
  tamanho.observe(contexto);
  const tema = new MutationObserver(agendar);
  tema.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.addEventListener("pagehide", () => { execucao++; cancelAnimationFrame(quadro); tamanho.disconnect(); tema.disconnect(); }, { once: true });
}
```

## 11. Dados conferíveis: contrato, taxa, URL e CSV

Contrato de entrada por linha: tipos, unidades e identificador único; `null` em vendas atravessa intacto e período tem granularidade de mês.

```js
export function validarConjunto(valor) {
  if (!valor || typeof valor !== "object" || !Array.isArray(valor.linhas)) {
    throw new Error("Use um objeto com a lista linhas.");
  }
  if (valor.linhas.length < 1 || valor.linhas.length > 500) {
    throw new Error("Use de uma a 500 linhas por recorte.");
  }
  for (const campo of ["titulo", "fonte"]) {
    if (typeof valor[campo] !== "string" || !valor[campo].trim() || valor[campo].length > 240) {
      throw new Error(`O campo ${campo} precisa ter texto de até 240 caracteres.`);
    }
  }
  const ids = new Set();
  const linhas = valor.linhas.map((linha, indice) => {
    const prefixo = `Linha ${indice + 1}: `;
    if (!linha || typeof linha !== "object") throw new Error(prefixo + "esperado um objeto.");
    if (typeof linha.id !== "string" || !/^[a-z0-9-]{1,60}$/.test(linha.id) || ids.has(linha.id)) {
      throw new Error(prefixo + "identificador inválido ou repetido.");
    }
    ids.add(linha.id);
    if (typeof linha.canal !== "string" || !linha.canal.trim() || linha.canal.length > 60) {
      throw new Error(prefixo + "informe um canal com até 60 caracteres.");
    }
    if (typeof linha.periodo !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(linha.periodo)) {
      throw new Error(prefixo + "use período no formato AAAA-MM.");
    }
    if (!Number.isSafeInteger(linha.contatos) || linha.contatos < 0) {
      throw new Error(prefixo + "contatos deve ser um inteiro não negativo.");
    }
    const vendas = linha.vendas;   // null significa "sem informação" e atravessa o contrato intacto
    if (vendas !== null && (!Number.isSafeInteger(vendas) || vendas < 0 || vendas > linha.contatos)) {
      throw new Error(prefixo + "vendas precisa ser null ou um inteiro entre zero e contatos.");
    }
    return { id: linha.id, canal: linha.canal, periodo: linha.periodo, contatos: linha.contatos, vendas };
  });
  return { titulo: valor.titulo, fonte: valor.fonte, linhas };
}
// Três saídas distintas: ausência, base zero e taxa calculada.
export function taxa(linha) {
  if (linha.vendas === null) return { valor: null, motivo: "Sem informação" };
  if (linha.contatos === 0) return { valor: null, motivo: "Sem base: zero contatos" };
  return { valor: linha.vendas / linha.contatos, motivo: null };
}
```

Filtro de período na URL com histórico: Voltar e Avançar reaplicam o recorte; tabela, barras e exportação leem a mesma lista filtrada.

```js
const PARAMETRO = "of-periodo";
export function lerPeriodoDaUrl() {
  return new URL(location.href).searchParams.get(PARAMETRO) || "";
}
export function gravarPeriodoNaUrl(periodo) {
  const endereco = new URL(location.href);
  if (periodo) endereco.searchParams.set(PARAMETRO, periodo);
  else endereco.searchParams.delete(PARAMETRO);
  history.pushState(null, "", endereco); // cria uma entrada no histórico
}
export function recortar(conjunto, periodo) {
  return conjunto.linhas.filter((linha) => !periodo || linha.periodo === periodo);
}
export function ligarFiltro({ seletor, conjunto, renderizar }) {
  const aplicar = () => {
    const periodo = lerPeriodoDaUrl();
    if (periodo && ![...seletor.options].some((opcao) => opcao.value === periodo)) {
      seletor.add(new Option(`${periodo} (sem linhas)`, periodo));
    }
    seletor.value = periodo;
    renderizar(recortar(conjunto, periodo));
  };
  seletor.addEventListener("change", () => { gravarPeriodoNaUrl(seletor.value); aplicar(); });
  window.addEventListener("popstate", aplicar);
  aplicar();
}
```

Conversão de CSV exportado de planilha para o contrato: célula vazia em vendas vira `null` e o ponto de milhar sai.

```js
export function csvParaConjunto(texto, { titulo, fonte }) {
  const linhasBrutas = texto.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
  const cabecalho = linhasBrutas.shift().split(",").map((c) => c.trim().toLowerCase());
  const esperado = ["id", "canal", "periodo", "contatos", "vendas"];
  if (esperado.some((nome, i) => cabecalho[i] !== nome)) {
    throw new Error(`Cabeçalho esperado: ${esperado.join(",")}.`);
  }
  const inteiro = (celula, rotulo, numero) => {
    const limpo = celula.trim().replace(/\./g, ""); // "1.200" da planilha vira 1200
    if (!/^\d+$/.test(limpo)) throw new Error(`Linha ${numero}: ${rotulo} precisa ser inteiro.`);
    return Number(limpo);
  };
  const linhas = linhasBrutas.map((linha, i) => {
    const celulas = linha.split(",");
    const numero = i + 1;
    if (celulas.length !== 5) throw new Error(`Linha ${numero}: esperadas 5 colunas.`);
    const [id, canal, periodo, contatos, vendas] = celulas.map((c) => c.trim());
    return { id: id.toLowerCase(), canal, periodo,
      contatos: inteiro(contatos, "contatos", numero),
      vendas: vendas === "" ? null : inteiro(vendas, "vendas", numero) };
  });
  return { titulo, fonte, linhas };
}
```

Formatos brasileiros do gráfico (saída real de `Intl` em pt-BR no Node 25.4.0).

```js
new Intl.NumberFormat("pt-BR", { notation: "compact" })                      // 1234 -> "1,2 mil"; 3400000 -> "3,4 mi"; 5600000000 -> "5,6 bi"
new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 }) // 0,3283 -> "32,8%"
new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })        // 1234,5 -> "R$ 1.234,50"
new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" })                       // 15/09/2026 -> "15 de setembro de 2026"
// rótulo curto de eixo montado à mão: "set/26"; diferença entre taxas em "p.p."
```

## 12. Miniaturas SVG sem biblioteca

Primitivas dos 36 exemplos interativos: funções puras geram marcas em `viewBox` 720 x 360, cor por token e cada marca vira um grupo com `<title>` e `data-gxi-detail` (o mesmo `render(state)` alimenta figura e tabela).

```js
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = value => typeof value === 'number' ? new Intl.NumberFormat('pt-BR', {maximumFractionDigits: 2}).format(value) : String(value);
const color = index => typeof index === 'number' ? `var(--gxi-c${((index - 1) % 8 + 8) % 8 + 1})` : index;
const n = value => Math.round(Number(value) * 100) / 100;
const text = (x, y, value, extra = '') => `<text x="${n(x)}" y="${n(y)}" ${extra}>${esc(fmt(value))}</text> `;
const line = (x1, y1, x2, y2, extra = '') => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="var(--gxi-grid)" ${extra}/>`;
const rect = (x, y, w, h, c = 1, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${color(c)}" ${extra}/>`;
const dot = (x, y, r, c = 1, extra = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${color(c)}" ${extra}/>`;
const path = (d, c = 1, extra = '') => `<path d="${d}" fill="none" stroke="${color(c)}" ${extra}/>`;
const mark = (body, label) => `<g data-gxi-detail="${esc(label)}"><title>${esc(label)}</title>${body}</g>`;
function chart(example, state) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 360" class="gxi-svg" role="group"><title>${esc(example.title)}: ${esc(state.label)}</title>${example.render(state)}</svg>`;
}
function table(example, state) {
  return `<table><caption>${esc(example.title)} · ${esc(state.label)} · dados fictícios</caption><thead><tr>${state.columns.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${state.rows.map(row => `<tr>${row.map((v, i) => i ? `<td>${esc(fmt(v))}</td>` : `<th scope="row">${esc(fmt(v))}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
}
// limites fixos nos exemplos de comparação: const X0 = 70, X1 = 630, Y0 = 84, Y1 = 278;
```

## 13. Escolha de técnica pelo volume (heurística)

Limiar de projeto, a medir no aparelho mais fraco do público: SVG até cerca de 1.000 elementos; Canvas de milhares a 200 mil pontos; acima disso, `progressive` e `large` ou WebGL.

```js
// Marcas por pixel: não mostre mais pontos distintos do que pixels de largura
const pontosMax = largura => largura;                    // linha: 1 ponto por pixel, depois sampling: 'lttb'
const barraCabe = (largura, n) => largura / n >= 5;      // 3 px de barra + 2 px de vão
const dispersaoUsaLarge = n => n > 2000;                 // marcador de 8 px com anel de 2 px abaixo disso
```
