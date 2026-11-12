# Gerar: Grafos, redes e fluxos vivos

Pedido:

{{brief}}

Plano:

{{plano}}

Produza o artefato completo no formato Componente React com @xyflow/react, sigma com graphology ou @cosmos.gl/graph, conforme o número de nós, dentro de um único bloco de código. Siga o método:

O motor sai de graphEngine pelo número de nós: React Flow até 300, d3-force em Canvas até 3 mil, Cytoscape até alguns milhares, Sigma em WebGL até 100 mil e cosmos.gl na GPU acima disso.

O layout de força roda fora da tela, em Web Worker, e para por convergência. As configurações do Sigma saem de sigmaSettings (rótulos, arestas escondidas no movimento, Barnes-Hut acima de 2 mil nós) e o tamanho do nó, de nodeSize pela raiz do grau.

O orquestrador usa stageLayout pela largura do palco (horizontal a partir de 1.150 px, grade 3+2 de 560 a 1.149 px, coluna abaixo), arestas animadas e estado por nó. Raias: um agente por raia, Gantt agregado acima de 8 agentes (laneLayout).

Cor por comunidade com vividPalette, brilho nos nós centrais, destaque de vizinhos no hover e busca que encontra a entidade em até 5 s.

Ferramentas preferidas: @xyflow/react 12.11, sigma 3.0.3, graphology 0.26, graphology-layout-forceatlas2 0.10.1 em Web Worker, @cosmos.gl/graph 3.4.2, d3-force, GSAP 3.15.

Na dúvida entre conter e ousar, ouse. Não explique o código fora do bloco. Texto visível em português do Brasil com acentuação completa e sem emoji.
