# Grafos, redes e fluxos vivos

**Quando usar:** Grafo de conhecimento, mapa de entidades, orquestrador de agentes com harness, agentes em raias, rede de citações e fluxo de dados animado.

**Formato de saída:** Componente React com @xyflow/react, sigma com graphology ou @cosmos.gl/graph, conforme o número de nós.

## Método

O motor sai de graphEngine pelo número de nós: React Flow até 300, d3-force em Canvas até 3 mil, Cytoscape até alguns milhares, Sigma em WebGL até 100 mil e cosmos.gl na GPU acima disso.

O layout de força roda fora da tela, em Web Worker, e para por convergência. As configurações do Sigma saem de sigmaSettings (rótulos, arestas escondidas no movimento, Barnes-Hut acima de 2 mil nós) e o tamanho do nó, de nodeSize pela raiz do grau.

O orquestrador usa stageLayout pela largura do palco (horizontal a partir de 1.150 px, grade 3+2 de 560 a 1.149 px, coluna abaixo), arestas animadas e estado por nó. Raias: um agente por raia, Gantt agregado acima de 8 agentes (laneLayout).

Cor por comunidade com vividPalette, brilho nos nós centrais, destaque de vizinhos no hover e busca que encontra a entidade em até 5 s.

## Critérios

- motor escolhido pelo número de nós e layout em Web Worker
- cor por comunidade, brilho nos nós centrais e destaque de vizinhos
- busca que encontra e centraliza a entidade
- acima de 30 fps com o layout rodando

## Ferramentas

- @xyflow/react 12.11
- sigma 3.0.3
- graphology 0.26
- graphology-layout-forceatlas2 0.10.1 em Web Worker
- @cosmos.gl/graph 3.4.2
- d3-force
- GSAP 3.15

## Verificação local

- `design diagramas auditar`

Os portões desta categoria (exuberancia) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega.

## Como rodar

```bash
node src/cli.mjs gerar grafos-rede --brief "descrição do pedido" --simular
node src/cli.mjs gerar grafos-rede --brief brief.md --teto 0.50
```
