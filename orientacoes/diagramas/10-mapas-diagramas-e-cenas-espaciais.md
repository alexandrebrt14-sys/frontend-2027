# Mapas, diagramas, grafos e cenas espaciais

Fonte: curso Frontends com Vibecoding, capítulo 19 (revisão de 26/10/2026), mais o guia de bibliotecas (22/09/2026) e os capítulos bônus de cenas 3D e grafos.

## Essência

Cada família de desenho tem um orçamento próprio, e o pedido ao agente começa nomeando a família. Mapa entra quando a geografia muda a decisão (teste do embaralhamento). Diagrama tem três famílias: texto compilado no build (Mermaid, D2, Graphviz), editor com nós dentro do produto (React Flow, tldraw, Excalidraw, GoJS, Konva) e rede em que o desenho é a informação (Cytoscape.js, Sigma.js, deck.gl). A cena 3D (Three.js, React Three Fiber, gaussian splatting) pertence à vitrine, ao produto e à peça artística, onde o impacto visual é o objetivo. O volume de elementos escolhe o degrau: poucos marcadores em Leaflet, mapa vetorial em MapLibre com PMTiles, milhões de pontos em deck.gl, redes de mais de 100 mil nós em Sigma.js com WebGL.

## Regras de construção

### Mapas

1. Teste do embaralhamento antes de instalar qualquer biblioteca: troque o Acre de lugar com Sergipe. Se a conclusão continua a mesma, a geografia não muda a decisão e a lista ordenada vence. Passam: rota de entrega, raio de atendimento, qual bairro vende mais rápido. Reprova: penetração por estado, menor preço por imóvel.
2. Degraus de mapa pelo volume:
   - poucos marcadores (meia dúzia): Leaflet, série 1 (a 2.0 segue em alfa sem data);
   - mapa vetorial nítido em qualquer zoom, camadas que ligam e desligam: MapLibre GL JS (v6) com PMTiles;
   - centenas de milhares de pontos ou mais: deck.gl sobre MapLibre (placa de vídeo); abaixo desse volume ele só pesa;
   - exploração sem código: Kepler.gl; o trio deck.gl + MapLibre + Kepler.gl é a pilha de geomarketing;
   - GIS com projeções cartográficas diversas: OpenLayers;
   - Mapbox GL JS só quando a licença paga já existe;
   - globo de dados: Globe.gl, só quando a geografia muda a decisão.
3. Mapa sem chave paga: um único arquivo PMTiles hospedado por você (R2, S3 ou equivalente) no lugar do servidor de tiles e da chave de API. O navegador pede só o trecho necessário por range request. O Protomaps publica todo dia uma versão nova do mapa-base do OpenStreetMap.
4. Ordem de montagem do PMTiles: (a) recorte só o território necessário (extração do planeta); (b) suba o arquivo com suporte a entrega parcial (range requests) e cabeçalhos de cache, senão cada visita baixa o arquivo inteiro; (c) registre o protocolo `pmtiles` antes de criar o mapa, senão o erro chega disfarçado de falha de rede.
5. Custo: armazenamento, operações e atualização do arquivo passam a ser seus; confira a transferência do provedor (no R2, armazenamento e operações podem ser cobrados mesmo sem cobrança de saída).
6. Cor do mapa coroplético sempre por taxa, nunca por número bruto: vendas e clientes crescem com a população e o mapa vira cópia do mapa demográfico. Escolha o denominador (habitantes, domicílios, imóveis do bairro) antes da cor e escreva-o na legenda. Exemplo do curso: Centro com 120 imóveis vendidos de 2.400 (5%) perde para a Vila com 40 vendidos de 400 (10%).
7. Escala de cor pelo tipo de dado (ColorBrewer): sequencial para intensidade, divergente com centro na meta para desvio, qualitativa para categorias sem ordem.
8. O contêiner do mapa precisa de altura declarada; em altura zero o mapa não inicializa.
9. deck.gl: `getPosition` recebe `[longitude, latitude]`; latitude no lugar da longitude joga o ponto no oceano. Confira duas coordenadas conhecidas. Nunca ponha rótulo de texto na camada da placa de vídeo com milhões de pontos (derruba o desempenho que motivou a troca). Mapa de fundo é peça à parte. Meça com 2 milhões de pontos em duas camadas alternáveis (pontos individuais e hexágonos de densidade com legenda e denominador).
10. Verifique na aba de rede que só o seu domínio aparece nas requisições (zero chamada a serviço pago de mapa) e que nenhuma variável de ambiente guarda chave de mapa. Teste em perfil limpo, com rede bloqueada, observando tiles, estilos, glifos, sprites e workers.
11. Pergunte ao agente com contexto oficial: verifique se o projeto da biblioteca publica contexto para agentes (servidor de contexto, instruções, documentação legível por máquina), e compare o código com e sem ele contando métodos inexistentes e nomes de formato ou protocolo errados.

### Diagramas em texto (família 1)

12. Mermaid (11.10) resolve até 12 elementos; acima disso ou com camadas dentro de camadas use D2 (contêineres aninhados, layout ELK). Graphviz/DOT para dependências e hierarquias; quando a rede inteira fica ilegível, recorte por assunto antes de diminuir a fonte. Kroki como serviço exporta SVG, PNG e PDF.
13. O modelo C4 (contexto, contêiner, componente, código) define o nível de cada figura; nunca misture contexto com código na mesma figura.
14. Saída de IA passa por `mermaid.parse()` antes de virar figura. `mmdc` compila na publicação e entrega SVG estático com as cores do site; compile D2 e Mermaid no build, nunca no navegador de quem lê (centenas de kB para mostrar uma imagem que já poderia estar pronta).
15. SVG com tema: SVG chamado como imagem externa não enxerga as cores da página. Cole o SVG inline na página ou gere duas versões (clara e escura) e dê `fill` explícito a cada `<text>` com `font-size` de 14 px ou mais. Use tokens `var(--accent)`, `var(--text)`, `var(--border)`.
16. Guarde uma captura do diagrama a cada publicação e compare com a anterior (uma palavra a mais empurra caixa sobre caixa). Rotule as setas quando o tipo de chamada não é óbvio.

### Editor visual dentro do produto (família 2)

17. React Flow e Svelte Flow (xyflow) tratam cada nó como componente rico com formulário e estado próprios. Escolher isso é escolher produto: decida ligações permitidas, salvamento, desfazer e navegação por teclado. Teste ciclo proibido, etapa sem saída, exclusão e recarga.
18. Editor com minimapa, snap ao soltar, persistência do grafo (nós + arestas) em JSON, três tipos de nó customizado (gatilho, condição, ação) com tokens de cor próprios, handles de conexão visíveis com alvo de 24 px ou mais.
19. tldraw (rascunho em página pronta por IA, "Make Real") e Excalidraw (converte Mermaid em formas editáveis, sincroniza via Yjs) para quadro branco sem conectores formais.
20. Editor sério com conectores que grudam e desfazer: GoJS ou JointJS sobre Konva 9 ou PixiJS. Konva traz alça de mover e redimensionar e ligações para React, Vue, Svelte e Angular. Fabric.js 6 para editor de imagem tipo Canva com ida e volta para SVG. Evite Paper.js (última versão em jul/2024).
21. Nunca a mesma pilha para o painel (ECharts ou D3: número fechado) e o editor visual (JointJS, GoJS, Konva: desenho em edição).
22. Container do editor precisa de altura declarada, senão nasce com zero pixel.

### Grafos de rede (família 3)

23. Nó = entidade, aresta = vínculo; defina o que cada vínculo significa antes de pensar em cor.
24. Degraus por volume de nós:
    - até dezenas de milhares: Cytoscape.js (traz centralidade, vizinhos, caminhos, agrupamento) ou vis-network (física de simulação);
    - acima de 100 mil nós: Sigma.js 3 com Graphology em WebGL, com layout pré-calculado (ForceAtlas2 em Web Worker);
    - centenas de milhares de pontos com força na GPU: `@cosmos.gl/graph`, carregado só ao pedido;
    - acima desse teto: deck.gl com WebGPU.
25. Valide identificadores antes de desenhar (aresta com origem inexistente ou duplicada entorta a rede sem erro visível). Cronometre separadamente o download da base e o cálculo do layout, e repita num aparelho mais fraco.
26. Recursos de rede exuberante: rótulos, destaque de vizinhos ao passar o mouse, busca de nó, cor por aglomerado, tamanho por grau.

### Cenas 3D e espaciais

27. 3D em relatório executivo é quase sempre vaidade. Ele vale na vitrine institucional (hero), na página de produto, na peça artística (data art) e quando profundidade ou posição no espaço muda a decisão (circulação entre equipamentos de uma oficina, vista em planta contra vista espacial).
28. Base: Three.js r184, que já desenha pela via WebGPU em produção; WebGPU é o piso desde o Safari 26. Em React: React Three Fiber 9.6 com Drei 10.7 (equivalentes em Vue e Svelte).
29. Cena otimizada: `dpr` até 1,5; `frameloop="demand"` (sob demanda) quando parada; pare a animação quando a cena sai da tela e libere (`dispose`) geometria, material e textura descartados. Carregue sob demanda e nunca no First Load.
30. Física com `@react-three/rapier` 2.2 (Rapier em Rust, 1,4 MB de WebAssembly) só depois de um botão que declara o peso. Realidade virtual com `@react-three/xr` 6.6: `createXRStore()` e `<XR store>`; botão de entrar só quando o aparelho oferece sessão imersiva.
31. Gaussian splatting (captura fotorrealista de milhões de pontos coloridos, uma foto que gira): Spark 2.0 da World Labs sobre Three.js, mais de 100 milhões de splats, inclusive em celular e VR; alternativas LumaSplats e gsplat.
32. Caso simples: `<model-viewer>` mostra GLTF sem código; Spline para cena autoral; Globe.gl para globo de dados.
33. Modelo, textura e fonte buscados por endereço continuam dependendo da rede mesmo com a biblioteca local; confira caminhos, memória e o comportamento sem placa de vídeo, com imagem estática de reserva.
34. Animação de narrativa (corrida de tokens, linha do tempo pausada): GSAP 3.15 com timeline pausada controlável por `<input type="range">` e `kill()` no cleanup.

## Stack e bibliotecas

| Pacote npm | Versão (data) | Para que serve | Quando usar |
|---|---|---|---|
| `leaflet` | série 1 (2.0 em alfa) | Mapa raster em camadas com marcadores | Meia dúzia de marcadores |
| `maplibre-gl` | v6 | Mapa vetorial por estilo, GPU, camadas independentes | Mapa próprio, coroplético, rota |
| `pmtiles` | atual do curso | Protocolo `pmtiles` para arquivo único de tiles por range request | Mapa sem chave de API |
| `deck.gl` (`@deck.gl/*`) | atual do curso (WebGPU como degrau seguinte) | Camadas na GPU: pontos, hexágonos, trajetos | Centenas de milhares a milhões de pontos |
| `kepler.gl` | atual do curso | Exploração geoespacial sem código | Análise rápida |
| `ol` (OpenLayers) | atual do curso | Camadas vetoriais e raster, projeções | Trabalho de GIS |
| Mapbox GL JS | n/a | Mapa vetorial comercial | Só com licença paga existente |
| `globe.gl` | atual do curso | Globo de dados | Geografia que muda a decisão |
| `mermaid` | 11.10 | Diagrama em texto, compilado com `mmdc` no build | Fluxo ou arquitetura até 12 elementos |
| D2 (`d2` CLI), TALA opcional | atual do curso | Diagrama em texto com contêineres, ELK | Acima de 12 elementos ou em camadas |
| Graphviz (DOT) | atual do curso | Grafos e hierarquias calculados | Dependências que mudam com os dados |
| Kroki | serviço | Compila vários formatos para SVG, PNG e PDF | Compilação central |
| `@xyflow/react` | 12.11 (25/09/2026) | Editor de fluxo com nós como componentes | Construtor de automação dentro do produto |
| `tldraw`, `@excalidraw/excalidraw` | atual do curso | Quadro branco colaborativo (Yjs) | Rascunho, proposta em discussão |
| GoJS, JointJS | atual do curso | Editor com conectores e desfazer | Editor sério |
| `konva` | 9 | Canvas 2D com alças de transformação | Base de editor |
| `pixi.js` | atual do curso | Canvas WebGL 2D | Base de editor com muitos objetos |
| `fabric` | 6 | Editor de imagem tipo Canva, ida e volta SVG | Canvas editável |
| `cytoscape` | atual do curso | Grafo com algoritmos prontos | Rede até dezenas de milhares de nós |
| `vis-network` | atual do curso | Grafo com física | Rede que se acomoda sozinha |
| `sigma` | 3.0.3 | Grafo em WebGL | Mais de 100 mil nós |
| `graphology` | 0.26.0 | Estrutura de nós, arestas e atributos | Par do Sigma |
| `graphology-layout-forceatlas2` | 0.10.1 | ForceAtlas2 em Web Worker | Layout pré-calculado |
| `graphology-generators` | 0.11.2 | Grafos sintéticos por aglomerados | Teste de volume |
| `@cosmos.gl/graph` | 3.4.2 | Força e desenho na GPU | Centenas de milhares de pontos |
| `three` | 0.184 (r184) | Cena 3D, via WebGPU | Hero, produto, data art |
| `@react-three/fiber` | 9.6 | Three.js em React | Cena declarativa |
| `@react-three/drei` | 10.7 | Utilitários de cena | Controles, ambientes |
| `@react-three/rapier` | 2.2 | Física (gravidade, colisão, atrito) | Cena interativa, após botão |
| `@react-three/xr` | 6.6 | Realidade virtual e aumentada | Aparelho com sessão imersiva |
| Spark (World Labs) 2.0 | 2026 | Gaussian splatting sobre Three.js | Captura fotorrealista |
| `@google/model-viewer` | atual do curso | GLTF sem código | Produto 3D simples |
| `gsap` | 3.15 | Linhas do tempo pausadas | Narrativa controlada |

## Receitas

### Mermaid com portão de sintaxe

```ts
import mermaid from "mermaid";
export async function validar(texto: string) {
  try { await mermaid.parse(texto); return true; } catch { return false; }  // barra sintaxe errada da IA
}
// na publicação:  npx mmdc -i docs/arquitetura.mmd -o public/arquitetura.svg
```

### O mesmo diagrama em Mermaid e em D2

Mermaid espalha as caixas; D2 desenha a caixa em volta do grupo. Acima de uma dúzia de elementos, D2.

```text
flowchart TD
  UI[Frontend Next.js] --> API[API Routes]
  API --> DB[(Postgres)]
  API --> Cache[(Redis)]
```
```text
cliente: { ui: Frontend Next.js }
servidor: { api: API Routes; cache: Redis }
dados: { db: Postgres }
cliente.ui -> servidor.api
servidor.api -> dados.db
servidor.api -> servidor.cache
```

Compilação: `d2 --layout=elk arquitetura.d2 arquitetura.svg`, depois troque as cores fixas por `var(--accent)`, `var(--text)` e `var(--border)` e force `fill` explícito em todo `<text>`.

### Graphviz em DOT

```text
digraph { Conteúdo -> Revisão; Revisão -> Publicação; }
```

### Mapa sem chave: MapLibre com PMTiles

Extrair o recorte, subir com range requests e registrar o protocolo antes do mapa.

```bash
pmtiles extract https://build.protomaps.com/AAAAMMDD.pmtiles brasil.pmtiles --bbox=-74,-34,-34,6
# subir brasil.pmtiles ao armazenamento estático com Accept-Ranges e Cache-Control longo
```
```ts
import maplibregl from "maplibre-gl";
import { Protocol } from "pmtiles";

const protocolo = new Protocol();
maplibregl.addProtocol("pmtiles", protocolo.tile);        // antes de criar o mapa

const mapa = new maplibregl.Map({
  container: "mapa",                                       // div com altura declarada
  style: { version: 8, sources: { base: { type: "vector", url: "pmtiles://https://meu-armazenamento/brasil.pmtiles" } },
           layers: [/* estilo mínimo: fundo, água, ruas, rótulos */] },
  center: [-47.9, -15.8], zoom: 4,
});
```

### Camada coroplética por taxa

```ts
mapa.addLayer({
  id: "penetracao", type: "fill", source: "ufs",
  paint: { "fill-color": ["interpolate", ["linear"], ["get", "taxa"], 0, "#dbe9f6", 0.05, "#5aa0d8", 0.1, "#0b4f91"],
           "fill-opacity": 0.85 },
});
// properties.taxa = clientes / domicílios (denominador escrito na legenda)
```

### deck.gl: dois milhões de pontos em duas camadas alternáveis

```ts
import { ScatterplotLayer } from "@deck.gl/layers";
import { HexagonLayer } from "@deck.gl/aggregation-layers";

const pontos = new ScatterplotLayer({ id: "pedidos", data, getPosition: d => [d.lon, d.lat],   // [lon, lat]
  getRadius: 30, radiusMinPixels: 1, getFillColor: [255, 140, 0, 180] });
const hex = new HexagonLayer({ id: "densidade", data, getPosition: d => [d.lon, d.lat],
  radius: 1500, extruded: false, colorRange: [/* sequencial */] });
// alterne visible entre as duas; legenda com contagem e denominador
```

### React Flow com três tipos de nó

```tsx
import { ReactFlow, Background, MiniMap, Controls, Handle, Position, useNodesState, useEdgesState, addEdge } from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const Gatilho = ({ data }) => (<div style={{ border: "2px solid var(--accent)", color: "var(--text)", padding: 10, borderRadius: 10 }}>
  {data.rotulo}<Handle type="source" position={Position.Right} style={{ width: 24, height: 24 }} /></div>);
const nodeTypes = { gatilho: Gatilho, condicao: Condicao, acao: Acao };

export function Editor() {
  const [nos, , aoMudarNos] = useNodesState(carregar().nos);
  const [arestas, setArestas, aoMudarArestas] = useEdgesState(carregar().arestas);
  return (
    <div style={{ height: 640 }}>                          {/* sem altura, nasce com 0 px */}
      <ReactFlow nodes={nos} edges={arestas} nodeTypes={nodeTypes} snapToGrid
        onNodesChange={aoMudarNos} onEdgesChange={aoMudarArestas}
        onConnect={(c) => setArestas((a) => addEdge(c, a))}
        onNodeDragStop={() => localStorage.setItem("fluxo", JSON.stringify({ nos, arestas }))}>
        <Background /><MiniMap /><Controls />
      </ReactFlow>
    </div>);
}
```

### Sigma com Graphology e layout em worker

```ts
import Graph from "graphology";
import Sigma from "sigma";
import FA2Layout from "graphology-layout-forceatlas2/worker";

const grafo = new Graph();
// grafo.addNode(id, { x, y, size, color, label }); grafo.addEdge(a, b);
const sigma = new Sigma(grafo, document.getElementById("rede")!);   // contêiner com altura
const layout = new FA2Layout(grafo, { settings: { gravity: 1 } });
layout.start(); setTimeout(() => layout.stop(), 3000);              // layout pré-calculado ou por tempo limitado
```

### Cena Three.js em React sob demanda

```tsx
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
<Canvas dpr={[1, 1.5]} frameloop="demand" camera={{ position: [4, 3, 6], fov: 45 }}>
  <Environment preset="city" /><OrbitControls makeDefault />
  {/* malhas; invalidate() para redesenhar quando algo muda */}
</Canvas>
```

### Model-viewer sem código

```html
<model-viewer src="produto.glb" camera-controls auto-rotate shadow-intensity="1" style="width:100%;height:480px"></model-viewer>
```

## Prompts prontos

### Mapa vetorial sem chave de API

```text
Quero um mapa vetorial do Brasil sem nenhuma chave de API e sem servidor de mapa, com MapLibre GL JS v6 e um arquivo PMTiles em armazenamento estático (R2).
Entregue: (1) o comando para extrair do conjunto do planeta só o território brasileiro; (2) o comando de upload com cabeçalhos de cache e entrega parcial (range requests); (3) o componente que registra o protocolo pmtiles antes do mapa, inicializa o mapa num contêiner com altura de 640 px e aplica um estilo mínimo; (4) uma camada coroplética de penetração por UF lida de arquivo local, colorida por TAXA (denominador escrito na legenda) numa rampa sequencial saturada, com tema escuro.
Aceite: zero requisição a serviço de mapa pago (liste a aba de rede), nenhuma variável de ambiente com chave de mapa. Se não tiver certeza de um recurso na versão instalada, diga em vez de inventar e cite a versão consultada.
```

### Mapa de alto volume com deck.gl

```text
Plote 2 milhões de pontos de pedidos (latitude, longitude, valor) sobre um mapa MapLibre, com duas camadas alternáveis: ScatterplotLayer (pontos individuais) e HexagonLayer (densidade, colorida por contagem, com legenda e denominador). Confira getPosition = [lon, lat] com duas coordenadas conhecidas. Sem rótulos de texto na camada da GPU. Meça FPS de pan e zoom, tempo de carga e memória, informando a máquina e a data, e explique em prosa por que o volume não cabe em SVG e o que muda ao passar para a GPU.
```

### Diagrama de arquitetura compilado no build

```text
Descreva a arquitetura deste repositório e gere o diagrama em D2 com contêineres por camada (cliente, servidor, dados, integrações externas) e layout ELK. Compile para SVG no passo de build, nunca no navegador do leitor. Injete os tokens var(--accent), var(--text), var(--border) no SVG, com fill explícito em todo <text> e font-size de 14 px ou mais. O SVG final não referencia nenhuma biblioteca em runtime. Se houver mais de 12 nós, justifique D2 sobre Mermaid. Rotule as setas cujo tipo de chamada não for óbvio e guarde uma captura por publicação.
```

### Editor de fluxo dentro do produto

```text
Monte um editor com @xyflow/react 12.11 e três tipos de nó customizado (gatilho, condição, ação), cada um um componente React com cor própria por token, minimapa, snap ao soltar e navegação por teclado. Handles de 24 px ou mais. Persista nós e arestas em JSON e recarregue no mount. Contêiner com altura declarada. Teste ciclo proibido, etapa sem saída, exclusão de nó e recarga da página.
```

### Rede de conhecimento em movimento

```text
Construa uma rede com Sigma.js 3.0.3 e Graphology 0.26.0 com 50 mil nós sintéticos por aglomerados (graphology-generators), layout ForceAtlas2 em Web Worker, rótulos, destaque dos vizinhos ao passar o mouse, busca de nó, cor por aglomerado e tamanho por grau. Cronometre separado o download e o layout. Ofereça recorte por assunto e um resumo estático para o caso sem WebGL.
```

## Anti-padrões

- Mapa quando a lista ordenada responde (falha no teste do embaralhamento).
- Colorir mapa por número bruto: o mais populoso sempre brilha; falta o denominador na legenda.
- Chave de API paga de mapa para uma tela que um PMTiles servido por você resolveria; arquivo PMTiles sem range requests (baixa tudo a cada visita); protocolo registrado depois do mapa.
- deck.gl para poucos pontos; Leaflet para centenas de milhares; rótulo de texto na camada GPU com milhões de pontos; latitude e longitude trocadas.
- Mapa dentro de contêiner de altura zero, ou testado só com cache aquecido.
- Mermaid acima de 12 elementos; diagrama que mistura os níveis do C4; diagrama compilado no navegador do leitor; saída de IA sem `mermaid.parse()`.
- SVG como imagem externa que some no tema escuro; `<text>` sem `fill`.
- Reduzir a rede inteira até caber na tela (nomes ilegíveis); aresta com origem inexistente.
- Mesma pilha para o painel e para o editor visual.
- Paper.js em projeto novo; editor de conectores montado do zero com D3.
- Gráfico 3D em relatório executivo; cena Three.js que renderiza a 60 quadros por segundo parada e fora da tela; `dispose` esquecido; `dpr` sem teto em celular.
- Rapier de 1,4 MB carregado no First Load.
- Gaussian splatting sem plano de reserva para aparelho sem placa de vídeo.
- Instalar o Leaflet 2.0 alfa em produção.

## Referências

- Mermaid: https://mermaid.js.org/
- D2: https://d2lang.com/
- Graphviz: https://graphviz.org/
- React Flow: https://reactflow.dev/
- Cytoscape.js: https://js.cytoscape.org/
- Sigma.js: https://www.sigmajs.org/docs/
- Excalidraw: https://github.com/excalidraw/excalidraw
- Leaflet: https://leafletjs.com/
- MapLibre GL JS: https://maplibre.org/maplibre-gl-js/docs/
- deck.gl: https://deck.gl/docs
- OpenLayers: https://openlayers.org/
- Three.js: https://github.com/mrdoob/three.js
- SVG (MDN): https://developer.mozilla.org/en-US/docs/Web/SVG
- Preços do Cloudflare R2: https://developers.cloudflare.com/r2/pricing/
- Guia de diagramas do curso: https://brasilgeo.ai/leadlovers2026/design/diagramas/
