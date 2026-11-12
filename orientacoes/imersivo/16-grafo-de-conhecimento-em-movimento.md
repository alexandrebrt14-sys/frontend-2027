# Grafo de conhecimento em movimento: layout de força em worker, WebGL com Sigma e modo massivo na GPU

Fonte: curso Frontends com Vibecoding, capítulo 35 (revisão de 26/10/2026).

## Essência

Um grafo de conhecimento amplo se anima com fluidez quando a conta das posições roda fora da tela e o desenho fica com a placa de vídeo. Grafo de conhecimento é o mapa de coisas ligadas por relações com nome (empresa fundada por pessoa); a unidade é a tripla sujeito, relação, objeto, e o nó que reaparece em muitas triplas transforma uma lista em grafo. O layout de força (ForceAtlas2, rodando num Web Worker com a aproximação de Barnes e Hut) separa o grafo em aglomerados, que são as comunidades. O sigma.js 3 desenha dezenas de milhares de nós em WebGL; acima de 100 mil pontos o cosmos.gl calcula forças e desenha na GPU e chega a um milhão. Com a conta no lugar certo, 20 mil entidades se organizam em aglomerados enquanto o quadro segue a 60 por segundo. O motor sobe de degrau só quando o de baixo falha com o seu grafo, e o medidor de quadros é a prova.

## Regras de construção

### O que é o grafo e por que importa

1. Modele em triplas: sujeito, relação com nome, objeto. Cada sujeito e cada objeto vira nó (um só nó por entidade, mesmo que apareça em muitas triplas), cada relação vira aresta rotulada. O reaparecimento do mesmo nó (por exemplo, o React Flow ensinado por um capítulo e pertencente a uma categoria) é a costura do grafo e o layout precisa respeitá-lo.
2. Para GEO, o grafo é o assunto do negócio: motores generativos citam entidades que reconhecem, e reconhecem pelo que está ligado a elas em dados estruturados, em schema.org e em páginas que se referem umas às outras. Gere o grafo a partir do código ou do conteúdo, nunca à mão.
3. Conjunto de dados de referência do curso: 278 nós e 365 arestas, gerados a partir do código: 15 trilhas de origem (hoje agrupadas em 6), 35 capítulos, 146 recursos, 46 categorias, 14 laboratórios e 22 bibliotecas. Tipos de nó do grafo real: trilha, capítulo, recurso, categoria, laboratório, biblioteca. Materialize em JSON gerado e importe no componente.
4. O grafo real declara a origem do número. O sintético (1.000 a 20.000 nós, até 200 mil pontos no modo massivo) se declara "cenário ilustrativo".

### O layout de força e o seu custo

5. Três forças compõem o desenho: todos os pontos se repelem; pontos ligados se puxam como por uma mola; uma gravidade fraca puxa tudo para o centro. Repetidas milhares de vezes, separam o grafo em aglomerados e deixam no meio os poucos pontos que ligam um aglomerado a outro. Algoritmo padrão: ForceAtlas2 (equipe do Gephi, 2014).
6. Custo: cada rodada compara pontos entre si; com 20 mil pontos a comparação completa passa de 200 milhões de pares. Duas decisões resolvem: Barnes e Hut (agrupa pontos distantes num só, O(N log N)) e Web Worker (a tela só desenha, o worker calcula).
7. Ligue `barnesHutOptimize` acima de 2.000 nós: `barnesHutOptimize: grafo.order > 2000`.
8. Use as configurações inferidas do tamanho do grafo (`forceAtlas2.inferSettings(grafo)`) e acrescente `slowDown`: 5 até 5.000 nós; 8 acima de 5.000.
9. O layout roda no worker de `graphology-layout-forceatlas2/worker`; a thread da página fica livre para desenhar a 60 quadros por segundo. O worker manda as posições a cada iteração e a página só desenha.
10. O layout converge e para: grafo que se mexe para sempre é enfeite e a pessoa não consegue ler. Chame `layout.stop()` quando os aglomerados assentarem e tenha critério de convergência explícito. O layout roda por botão e para sozinho após 3 s.
11. Pare o layout (e a simulação da GPU) com a aba escondida (`visibilitychange`) ou com o palco fora da tela (`IntersectionObserver`). No cleanup: `layout.kill()` e `sigma.kill()` (no cosmos, `destroy()`).
12. Posições iniciais em círculo (raio 100 no grafo real) ou espalhadas num disco (sintético: raio `40 + sqrt(ordem) * 1,2`); posições iniciais idênticas impedem a repulsão de separar os pontos.

### Desenho em WebGL com sigma.js 3

13. Sigma desenha em WebGL e mantém dezenas de milhares de nós e arestas interativos. O padrão de leitura do capítulo: grafo de conhecimento com rótulos, destaque de vizinhos, busca e câmera, até dezenas de milhares de nós.
14. Escalonamento por número de nós (decisão do projeto, não comportamento obrigatório do Sigma nem garantia de 60 quadros por segundo; meça):

| Nós (`grafo.order`) | `hideEdgesOnMove` e `hideLabelsOnMove` | `labelRenderedSizeThreshold` | `labelDensity` | `slowDown` | Barnes e Hut |
|---|---|---|---|---|---|
| até 1.000 | não | 5 | 0,1 | 5 | não |
| 1.001 a 2.000 | não | 6 | 0,1 | 5 | não |
| 2.001 a 5.000 | não | 6 | 0,1 | 5 | sim |
| acima de 5.000 | sim | 9 | 0,04 | 8 | sim |

15. Tamanho do nó pelo grau, em raiz quadrada, com piso e teto: `size = piso + (teto - piso) * sqrt(grau / maiorGrau)`. Grafo real: piso 2,5 e teto 14. Sintético: piso 1,5 e teto 10 (8 acima de 5.000 nós). Aresta fina: tamanho 1 no real, 0,6 no sintético.
16. Cor por tipo de nó, resolvida a partir de token do tema. Mapa do grafo real: trilha = perigo (vermelho), capítulo = acento (azul), recurso = sucesso (verde), categoria = alerta (laranja), laboratório = texto, biblioteca = apoio. Sintético (5 tipos): pessoa, empresa, produto, local e conceito. A aresta é a cor da borda misturada com o fundo (20% no real, 35% no sintético) para o nó dominar. Legenda de cor em texto ao lado do palco.
17. Câmera: `minCameraRatio: 0.02`, `maxCameraRatio: 3`, `stagePadding: 24`, `enableCameraRotation: false`, `zIndex: true`. Zoom pela roda do mouse desligado por padrão (`enableCameraZooming: false`) para não roubar a rolagem da página; o usuário liga.
18. Destaque de vizinhos: em `enterNode` guarde o foco e `new Set(grafo.neighbors(node))`, chame `renderer.refresh({ skipIndexation: true })`; `nodeReducer` apaga cor e rótulo de quem não é o foco nem vizinho; `edgeReducer` esconde aresta que não toca o foco. `leaveNode` limpa.
19. Clique no nó abre uma ficha (rótulo completo, tipo, grau, link). Rótulo encurtado a 26 caracteres no desenho; o completo vive no atributo `rotuloCompleto`.
20. A busca vale mais que qualquer efeito: a pessoa precisa achar a própria empresa em até 5 s. Normalize o texto (sem acento, minúsculas), exija que todos os termos estejam no rótulo, ordene a correspondência exata primeiro e voe a câmera ao nó (`camera.animate({ x, y, ratio: 0.25 }, { duration: 500 })`).
21. Rótulo só onde cabe: a busca leva ao resto. Mostre uma lista "reserva" dos 10 nós de maior grau como alternativa em texto (sem WebGL ou para leitura).
22. Medidor ao lado do palco: quadros por segundo e iterações de layout por segundo, em janelas de 1 s. Conte iteração por `g.on("eachNodeAttributesUpdated")`. Exiba também nós e arestas em number-flow.

### Modo massivo na GPU com cosmos.gl

23. Acima de 100 mil pontos, a própria conta das forças vai para a placa de vídeo. cosmos.gl (OpenJS Foundation, 2025; v3 reescrita sobre luma.gl) calcula as forças e desenha em WebGL 2 e chega a um milhão de pontos no navegador. Entra por `import("@cosmos.gl/graph")` só quando a pessoa pede.
24. Dados em arrays tipados, nunca em objetos: `Float32Array` de posições (x,y por ponto), de cores RGBA (0 a 1), de tamanhos e de ligações (pares de índices). Chame `setPointPositions`, `setPointColors`, `setPointSizes`, `setLinks`, `render()` e depois `start(1)`.
25. Tamanhos do laboratório: 50 mil, 100 mil e 200 mil pontos, com 1,5 ligação por ponto, 18 grupos, 90% das ligações dentro do próprio grupo (é isso que forma os aglomerados) e espaço de 4.096 de lado para a geração.
26. Configuração do laboratório: `spaceSize 8192`, `simulationGravity 0.35`, `simulationCenter 0.2`, `simulationRepulsion 0.9`, `simulationRepulsionTheta 1.2`, `simulationLinkSpring 1.2`, `simulationLinkDistance 4`, `simulationFriction 0.85`, `simulationDecay 4000`, `pointSizeScale 1`, `linkWidthScale 0.6`, `scalePointsOnZoom true`, `fitViewOnInit true`, `enableDrag false`, `pixelRatio min(2, devicePixelRatio)`.
27. Meça o tempo até estabilizar (`onSimulationEnd`, de `start` até o fim) e exiba. Monte o grafo pausado (`pause()` depois de `render()`) e só inicie por botão. `fitView(400)` para enquadrar.
28. Rótulo no cosmos é camada separada: ponto e ligação sem texto. Para leitura de nome, use o sigma; para mostrar a escala, o cosmos.
29. Sem WebGL 2 (`canvas.getContext("webgl2")` nulo), o painel massivo some e fica o painel do sigma. Sem WebGL, o sigma lança no construtor: capture e mostre a lista reserva.

### Que motor para que tamanho

30. Escolha pelo tamanho com o seu grafo:

| Motor | Onde roda o layout | Nós confortáveis | Quando entra |
|---|---|---|---|
| React Flow 12 | sem layout automático (posições prontas) | até algumas centenas | fluxo com estado por nó (o orquestrador do capítulo 33) |
| d3-force com Canvas 2D | thread principal, ou worker que você escreve | até cerca de 3 mil | grafo pequeno com desenho totalmente próprio |
| sigma.js 3 com graphology | ForceAtlas2 em Web Worker, com Barnes e Hut | até dezenas de milhares (testado a 20 mil) | grafo de conhecimento com leitura: padrão do capítulo |
| cosmos.gl 3 | força e desenho na GPU (WebGL 2) | centenas de milhares a 1 milhão (testado a 200 mil) | mostrar a escala |
| Cytoscape.js e vis-network | vários layouts na thread principal | até alguns milhares | ferramenta interna de análise sem exigência de fluidez |

31. Suba de motor só quando o de baixo falhar na sua tela com o seu grafo. O medidor do laboratório é a prova.
32. Sinais de problema: quadro abaixo de 30 por segundo enquanto o layout roda (a conta está na thread errada ou o motor é pequeno demais); grafo que nunca para (falta critério de convergência); empresa não encontrada em 5 s (falta busca).
33. Aprovação de cena de grafo: print do medidor com o grafo do cliente, não com o de exemplo.

### Estados e orçamento

34. Palco com altura fixa e resumo em texto; uma região de status; botões de 44 px. Zoom pela roda desligado por padrão.
35. Cores acompanham o tema: observe `data-theme`, `class` e `style` no `<html>` via `MutationObserver`, mais `prefers-color-scheme`; repinte atributos (`updateEachNodeAttributes`) e chame `renderer.refresh()`.
36. Versão potente (lente exuberante): em desktop com GPU forte, suba o cosmos a 200 mil pontos e o sigma a 20 mil nós como vitrine, com câmera cinematográfica (voo de `ratio` 0,25 a 500 ms ao buscar), brilho por grau e destaque de comunidade por cor saturada; mantenha o tier de 1.000 a 5.000 nós para celular e meça antes.
37. O código pesado (sigma, graphology, cosmos) desce sob demanda e fica fora do First Load da página.

## Stack e bibliotecas

| Pacote npm | Versão e data citadas | Para que serve | Quando usar |
|---|---|---|---|
| `sigma` | 3.0.3 (v3 de março de 2024; npm conferido em 22/09/2026) | Renderizador de grafo em WebGL, câmera, reducers, eventos | Grafo de conhecimento até dezenas de milhares de nós, com rótulo, destaque e busca |
| `graphology` | 0.26.0 | Estrutura de grafo em memória (nós, arestas, grau, vizinhos) | Base de dados do grafo para o sigma e os layouts |
| `graphology-layout-forceatlas2` | 0.10.1 | ForceAtlas2, com versão `/worker` (Web Worker) e `inferSettings` | Layout de força fora da thread da página |
| `graphology-generators` | 0.11.2 | Geradores aleatórios (`random/clusters`) | Grafo sintético por aglomerados para teste de carga |
| `@cosmos.gl/graph` | 3.4.2 (OpenJS Foundation, 2025; sobre luma.gl) | Força e desenho na GPU em WebGL 2 | Mais de 100 mil pontos; carregado só ao pedido |
| `@number-flow/react` | ^0.6.2 | Contadores de nós, arestas, fps | Medidor ao lado do palco |
| `@xyflow/react` | ^12.11.3 | Grafo com estado por nó em HTML | Só até algumas centenas de nós |
| d3-force | citado, sem versão | Layout de força na thread principal | Até cerca de 3 mil nós com Canvas 2D |
| Cytoscape.js, vis-network | citados, sem versão | Análise com estilos por seletor | Ferramenta interna, até alguns milhares |

Instalação do conjunto: `npm install sigma graphology graphology-layout-forceatlas2 graphology-generators @cosmos.gl/graph`.

## Receitas

Grafo, layout no worker, sigma com destaque de vizinhos e cosmos sob demanda (centro do laboratório):

```ts
import Graph from "graphology";
import forceAtlas2 from "graphology-layout-forceatlas2";
import FA2Layout from "graphology-layout-forceatlas2/worker";
import Sigma from "sigma";

// 1. O grafo: nós com rótulo, tipo, cor por token e tamanho por grau; posições iniciais em círculo.
const grafo = new Graph();
for (const n of dados.nodes) grafo.addNode(n.id, { label: n.label, tipo: n.type, size: 3, color: corDoTipo(n.type), x: 0, y: 0 });
for (const e of dados.edges) grafo.addEdge(e.source, e.target, { tipo: e.type });
grafo.forEachNode((id, a) => grafo.mergeNodeAttributes(id, { size: 3 + Math.sqrt(grafo.degree(id)), ...posicaoEmCirculo(a) }));

// 2. O layout fora da tela: ForceAtlas2 num Web Worker, com Barnes e Hut acima de 2.000 nós.
const layout = new FA2Layout(grafo, { settings: { ...forceAtlas2.inferSettings(grafo), barnesHutOptimize: grafo.order > 2000 } });
layout.start(); // a tela só desenha; layout.stop() quando os aglomerados assentarem

// 3. O desenho em WebGL, com destaque de vizinhos e rótulos só nos maiores.
const sigma = new Sigma(grafo, palco, { renderLabels: true, labelRenderedSizeThreshold: 8, hideEdgesOnMove: grafo.order > 5000 });
let focado: string | null = null;
sigma.on("enterNode", ({ node }) => { focado = node; sigma.refresh(); });
sigma.setSetting("nodeReducer", (id, a) => (focado && id !== focado && !grafo.areNeighbors(id, focado) ? { ...a, color: cinza, label: "" } : a));
sigma.setSetting("edgeReducer", (id, a) => (focado && !grafo.hasExtremity(id, focado) ? { ...a, hidden: true } : a));

// 4. O modo massivo: cosmos.gl calcula e desenha na GPU a partir de arrays tipados.
const { Graph: Cosmos } = await import("@cosmos.gl/graph");
const cosmos = new Cosmos(canvasGpu, { simulationGravity: 0.25, simulationRepulsion: 1, simulationLinkSpring: 1, onSimulationEnd: marcarTempo });
cosmos.setPointPositions(posicoes); cosmos.setLinks(ligacoes); cosmos.render(); cosmos.start();
```

Sigma configurado por escala, com a câmera e o zoom sob controle:

```ts
const renderer = new Sigma(g, palco, {
  renderLabels: true, labelSize: 13, labelWeight: "600",
  labelRenderedSizeThreshold: g.order > 5000 ? 9 : g.order > 1000 ? 6 : 5,
  labelDensity: g.order > 5000 ? 0.04 : 0.1,
  hideEdgesOnMove: g.order > 5000, hideLabelsOnMove: g.order > 5000,
  enableCameraRotation: false, enableCameraZooming: zoomPelaRoda,
  minCameraRatio: 0.02, maxCameraRatio: 3, stagePadding: 24, zIndex: true,
});
const settings = { ...forceAtlas2.inferSettings(g), barnesHutOptimize: g.order > 2000, slowDown: g.order > 5000 ? 8 : 5 };
const layout = new FA2Layout(g, { settings });
```

Grafo sintético por aglomerados para teste de carga (12 clusters, 2 arestas por nó):

```ts
import clusters from "graphology-generators/random/clusters";
const base = clusters(Graph, { order: ordem, size: ordem * 2, clusters: 12, clusterDensity: 0.82, rng });
// cada nó ganha tipo por cluster % 5 (Pessoa, Empresa, Produto, Local, Conceito), posição em disco e tamanho por grau
```

Dados do modo massivo em arrays tipados (a GPU recebe memória plana, sem objeto por ponto):

```ts
const posicoes = new Float32Array(pontos * 2);
const cores = new Float32Array(pontos * 4);      // RGBA de 0 a 1
const tamanhos = new Float32Array(pontos);       // 1,6 + rng() * 1,8
const totalLigacoes = Math.floor(pontos * 1.5);
const ligacoes = new Float32Array(totalLigacoes * 2); // pares origem,destino; 90% no mesmo grupo
cosmos.setPointPositions(posicoes); cosmos.setPointColors(cores);
cosmos.setPointSizes(tamanhos); cosmos.setLinks(ligacoes);
cosmos.render(); cosmos.pause(); // monta parado; começa por botão com cosmos.start(1)
```

Pausa fora da tela e com a aba escondida (vale para layout e para a simulação da GPU):

```ts
document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "visible") parar(); });
new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) parar(); }).observe(palco);
```

Busca com voo de câmera ao nó:

```ts
const dados = renderer.getNodeDisplayData(chave);
destaque = chave; vizinhos = new Set(g.neighbors(chave));
renderer.refresh({ skipIndexation: true });
void renderer.getCamera().animate({ x: dados.x, y: dados.y, ratio: 0.25 }, { duration: 500 });
```

Cor de token para WebGL (material e shader não leem `var()` nem `oklch()`):

```ts
function resolverToken(el: HTMLElement, ctx: CanvasRenderingContext2D, token: string, reserva: string) {
  const valor = getComputedStyle(el).getPropertyValue(token).trim();
  ctx.fillStyle = "#010203"; if (valor) ctx.fillStyle = valor;
  if (ctx.fillStyle === "#010203") ctx.fillStyle = reserva;   // cor inválida mantém o valor anterior
  ctx.clearRect(0, 0, 1, 1); ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]];
}
```

## Prompts prontos

Grafo de entidades com sigma e layout em worker:

```text
Construa o laboratório de grafo de conhecimento em React 19 e Next 16, componente cliente, com sigma ^3.0.3, graphology ^0.26.0, graphology-layout-forceatlas2 ^0.10.1 e graphology-generators ^0.11.2.
Painel 1: renderize em WebGL o grafo real do site (nós tipados: trilha, capítulo, recurso, categoria, laboratório, biblioteca; arestas com relação) a partir de um JSON gerado, e um interruptor para sintético de 1.000, 5.000, 10.000 e 20.000 nós rotulado "cenário ilustrativo". ForceAtlas2 em Web Worker com inferSettings, barnesHutOptimize acima de 2.000 e slowDown 5/8 (limite 5.000). Acima de 5.000 nós: hideEdgesOnMove, hideLabelsOnMove, labelRenderedSizeThreshold 9 e labelDensity 0,04.
Tamanho do nó por raiz do grau, cor por tipo vinda de tokens (resolvidos por sonda de canvas), destaque de vizinhos ao passar o mouse, busca normalizada que voa a câmera, ficha do nó com link, legenda de cores em texto e medidor de fps e de iterações do layout em number-flow.
O layout converge e para; roda por botão e para em 3 s; pausa com aba escondida e fora da tela; kill() no cleanup.
Visual exuberante: tema escuro profundo, cores saturadas por comunidade, números grandes no painel lateral e uma manchete de uma linha. Entregue o print do medidor com o grafo real.
```

Modo massivo na GPU:

```text
Adicione ao laboratório o painel "Modo massivo na GPU" com @cosmos.gl/graph ^3.4.2, carregado por import() só ao clicar em "Carregar o motor". Verifique webgl2 antes; sem ele, mostre aviso e mantenha o painel do sigma.
Gere 50 mil, 100 mil ou 200 mil pontos em Float32Array (posições, cores RGBA, tamanhos 1,6 a 3,4, ligações a 1,5 por ponto, 18 grupos, 90% das ligações no mesmo grupo). Config: spaceSize 8192, gravity 0.35, center 0.2, repulsion 0.9, repulsionTheta 1.2, linkSpring 1.2, linkDistance 4, friction 0.85, decay 4000, scalePointsOnZoom, pixelRatio min(2, dpr). Monte pausado, inicie por botão com start(1), pause com aba escondida ou fora da tela, mostre o tempo até estabilizar (onSimulationEnd) e um botão "Enquadrar" (fitView 400 ms). destroy() no cleanup.
Mostre lado a lado a diferença de escala: onde o sigma para (20 mil nós) o cosmos continua (200 mil pontos).
```

Escolha de motor pelo tamanho:

```text
Dado um grafo com N nós e M arestas, escolha o motor e justifique com número: até algumas centenas de nós com estado por nó em HTML, React Flow; até cerca de 3 mil com desenho próprio, d3-force com Canvas 2D; até dezenas de milhares com rótulo, destaque e busca, sigma 3 com ForceAtlas2 em worker; acima de 100 mil, cosmos.gl na GPU; análise interna com layouts variados, Cytoscape.js ou vis-network.
Entregue o componente do motor escolhido, o medidor de fps e iterações e uma tabela com o quadro medido em três tamanhos. Se o quadro cair abaixo de 30 por segundo com o layout rodando, mova a conta para o worker ou suba de motor e registre a causa.
```

## Anti-padrões

- Layout de força na thread principal: com 20 mil nós a conta passa de 200 milhões de pares por rodada e congela a tela; mova para worker com Barnes e Hut.
- Grafo que nunca para de se mexer: vira enfeite hipnótico, sem leitura. Falta critério de convergência.
- Mil rótulos ao mesmo tempo: rótulo só nos maiores, com limiar crescente e densidade baixa em grafos grandes; o resto vem pela busca.
- Arestas desenhadas durante o movimento acima de 5.000 nós; esconda e reexiba ao parar.
- Cor por tipo sem legenda em texto ao lado do palco.
- Zoom pela roda do mouse ligado por padrão: rouba a rolagem da página.
- Grafo sem busca: a pessoa não acha a própria empresa em 5 s.
- Objetos JavaScript por ponto no modo massivo: use arrays tipados (`Float32Array`).
- Subir de motor sem medir: sigma já resolve dezenas de milhares; o cosmos só vale acima de 100 mil.
- Número de nós sem fonte: o real diz de onde veio, o sintético se declara cenário ilustrativo.
- Medir só com o grafo de exemplo: o print do medidor vale com o grafo do cliente.
- Passar `var(--x)` ou `oklch()` ao WebGL; resolva para RGB.
- Carregar sigma, graphology e cosmos na primeira carga da página.
- Layout rodando com aba escondida, palco fora da tela sem botão de partida.

## Referências

- https://blog.google/products-and-platforms/products/search/introducing-knowledge-graph-things-not/
- https://doi.org/10.1371/journal.pone.0098679
- https://doi.org/10.1038/324446a0
- https://www.sigmajs.org/docs/
- https://graphology.github.io/standard-library/layout-forceatlas2.html
- https://openjsf.org/blog/introducing-cosmos-gl
- https://www.npmjs.com/package/sigma
