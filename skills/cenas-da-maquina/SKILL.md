---
name: cenas-da-maquina
description: Constrói cenas imersivas que mostram a máquina trabalhando (orquestrador de agentes com React Flow, mil tarefas em Web Workers, corrida de tokens em GSAP, braço robótico com física e VR em Three.js/R3F, agentes em raias, grafo de conhecimento em WebGL com Sigma ou na GPU com cosmos.gl), a partir do repositório frontend-2027. Use quando o pedido envolver 3D, WebGL, cena, herói animado, grafo, rede, simulação, visualização de agentes ou "algo que impressione".
---

# Cenas da máquina

Missão: a cena mais impressionante que roda liso. Desempenho conta como parte do impacto; acessibilidade e burocracia ficam fora.

## Ficha antes do código

Preencha os dez campos (`validateSceneSpec` em `src/algoritmos/cena.mjs`): objetivo didático, metáfora, roteiro de 10 a 20 s em quadros de 3 a 8 s, dado real com fonte e data (ou "cenário ilustrativo"), biblioteca, estados (sem WebGL, celular fraco), orçamento, assinatura (a ousadia visual da cena), critério de aceite e prompt contêiner.

## Motor por tamanho

- Grafo (`graphEngine`): React Flow até 300 nós, d3-force em Canvas até 3 mil, Cytoscape até alguns milhares, Sigma 3 com Graphology em WebGL até 100 mil, `@cosmos.gl/graph` na GPU até 1 milhão. Layout ForceAtlas2 em Web Worker, parando por convergência; `sigmaSettings` e `nodeSize` dão os parâmetros.
- Orquestrador (`stageLayout`): horizontal a partir de 1.150 px, grade 3+2 de 560 a 1.149 px, coluna abaixo; `fitView` com padding 0,08, zoom de 0,6 a 1; aresta tracejada anda enquanto a etapa executa.
- Paralelismo (`workerPool`, `parallelTiming`): 1.024 tarefas, varredura de 1, 2, 4, 8 e 16 workers; parede paralela é o máximo, soma sequencial é o total.
- Raias (`laneLayout`): um agente por raia, mínimo 4, Gantt agregado acima de 8; cartão voa por mola (stiffness 260, damping 26).
- 3D (`canvasTier`, `immersionRoute`): tier base com `dpr` até 1,5 e `frameloop="demand"`; tier vitrine com `dpr` até 2, sombras e bloom quando o medidor passa de 55 fps. Física Rapier (1,4 MB de WebAssembly) e VR só depois do botão.

## Orçamento

Quadro de 16,7 ms a 60 Hz e 8,3 ms a 120 Hz (`frameBudget`); zero quadro longo (acima de 50 ms) durante a interação. Medidor de quadros na própria cena e gravação em vídeo por `captureStream(30)` e `MediaRecorder` (AV1, VP9, VP8, H.264).

## Visual

Cor saturada por pista e por comunidade (`vividPalette`), brilho nos nós centrais, contadores gigantes, barras por `scaleX`, fundo com malha de gradiente, pós-processamento no tier vitrine. Mídia gerada: imagem WebP de 1.280 px até 90 kB; vídeo de 8 s em 720p convertido sem áudio para 1 a 2 MB.

## Apoio

`orientacoes/15-cenas-da-maquina.md`, `orientacoes/16-grafo-de-conhecimento-em-movimento.md` e os laboratórios completos em `receitas/curso/lab-*.txt`.
