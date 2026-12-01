---
name: cenas-da-maquina
description: Domínio imersivo do frontend-2027. Constrói cenas 3D e simulações que mostram a máquina trabalhando (orquestrador de agentes em React Flow, mil tarefas em Web Workers, corrida de tokens em GSAP, braço robótico com física e VR em Three.js/R3F, agentes em raias), com ficha de dez campos, formato 3D pela pergunta, tier de canvas e orçamento de quadro. Use quando o pedido for 3D, WebGL, Three.js, cena imersiva, herói animado 3D, realidade virtual, física, robô, orquestrador, agentes, simulação, partículas, personagem animado por dado (Rive) ou superfície em shader.
---

# Cenas da máquina

Domínio `imersivo`. Módulo: `src/algoritmos/imersivo/cena-3d.mjs`. Grafo de conhecimento em WebGL é do domínio `diagramas` (`graphEngine`).

## Sequência

1. **Ficha de dez campos** (`validate3dSceneSpec`, `CAMPOS_FICHA_CENA_3D`). Os campos são:
   - objetivo e metáfora;
   - roteiro de 10 a 20 s, em quadros de 3 a 8 s;
   - dado real com fonte e data, ou "cenário ilustrativo";
   - biblioteca, estados e orçamento;
   - assinatura, a ousadia visual da cena;
   - critério de aceite e prompt contêiner.
2. **Formato e imersão:**
   - o formato 3D sai da pergunta do visitante (`explore3d`): aparência vira imagem, frente e verso vira sequência de vistas, espaço vira cena interativa a 1,6 m de altura, e alteração vira modelo editável;
   - o caminho de imersão sai de `immersionRoute`: model-viewer, WebXR com R3F ou elemento `model` do visionOS.
3. **Tier e orçamento:**
   - o tier do canvas sai de `canvasTier`: o base tem `dpr` até 1,5 e renderiza sob demanda; o vitrine tem `dpr` até 2, sombras e bloom, quando passa de 55 fps;
   - o orçamento de quadro sai de `frameBudget`: 16,7 ms a 60 Hz e 8,3 ms a 120 Hz, sem quadro longo na interação.
4. **Palco e agentes:**
   - palco do orquestrador (`stageLayout`): horizontal a partir de 1.150 px, grade 3+2 de 560 a 1.149 px e coluna abaixo disso;
   - paralelismo (`parallelTiming`, `workerPool`): parede paralela igual ao máximo das durações, com teto de `min(16, max(8, núcleos))` workers;
   - raias (`laneLayout`): uma por agente, Gantt agregado acima de 8;
   - orquestrador com etapas que se reorganizam quando a pessoa troca o tipo de tarefa: React Flow com posições do ELK (`flowLayout`, domínio diagramas), em Web Worker quando refaz a cada troca.
5. **Peças vivas sem 3D:** quando a cena pede personagem ou ícone que muda de estado pelo dado (agente lendo, pensando, esperando resposta), Rive com view model (`useViewModelInstanceNumber`, `useViewModelInstanceTrigger`) no lugar de spinner; superfície de fundo com função em Paper Shaders (`LiquidMetal`, `MeshGradient`), sem escrever GLSL.

## Regras de peso

- **Carregamento:** física (1,4 MB de WebAssembly) e VR só depois do botão. Three.js, R3F e GSAP sob demanda.
- **Assinatura:** uma por página, no herói, escolhida por `signaturePlan` (fundamentos, guia 44) entre cena WebGL fixa, Rive, vídeo, narrativa fixa, tema por rolagem e tipografia brutal; a cena 3D desta skill é a execução da primeira, com poster de reserva.
- **Visual:** cor saturada por pista (`vividPalette`), brilho nos nós centrais, contadores gigantes e malha de gradiente ao fundo.
- **Medição:** medidor de quadros na própria cena e gravação com `captureStream(30)` e `MediaRecorder`.

## Executar

`cenas-imersivas`: `node src/cli.mjs gerar cenas-imersivas --brief ...`.

## Boa escrita

Texto em cena é curto: uma ideia por quadro, resultado na frente, número em destaque. O fecho volta a uma palavra do começo.

## Profundidade

`orientacoes/imersivo/README.md`. O principal é o 15. Receitas: `receitas/imersivo/`, com os laboratórios completos de orquestrador, paralelismo, robô, raias, gravação e grafo.
