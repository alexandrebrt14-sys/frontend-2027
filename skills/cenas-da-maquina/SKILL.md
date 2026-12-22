---
name: cenas-da-maquina
description: Domínio imersivo do frontend-2027. Constrói cenas 3D e sistemas vivos que mostram a máquina trabalhando (frota de milhares de agentes e robôs com estado, pacotes correndo pela arquitetura, fluxo de dados em WebGL2, UML de sequência e de estados gerado da simulação, logos de integrações em órbita, roadmap com a linha do agora, orquestrador em React Flow, braço robótico com física e VR em Three.js/R3F), com camada de desenho pela contagem medida, simulação contínua determinística, ficha de dez campos e orçamento de quadro. Use quando o pedido for demonstrar um sistema funcionando, keynote, muitos elementos ao mesmo tempo, frota, agentes, robôs, trabalho contínuo, UML animado, logos de integração, 3D, WebGL, Three.js, cena imersiva, realidade virtual, física, orquestrador, simulação, partículas, Rive ou shader.
---

# Cenas da máquina

> **Gosto do dono primeiro.** Antes de desenhar, leia `estilo-aprovado.md`, da skill `direcao-de-arte` (instalado em `~/.claude/skills/direcao-de-arte/estilo-aprovado.md`). Ele guarda o que o Alexandre aprovou e recusou, com imagens de referência: elegância de consultoria, um acento laranja queimado, uma ideia por imagem, pouca coisa na tela e movimento contínuo e fluido. Onde esta skill e o guia divergirem nas peças dele, vale o guia.

Domínio `imersivo`. Os módulos `cena-3d`, `renderizacao`, `assets-3d`, `sistema-vivo`, `fluxo-agentico` e `direcao-de-fluxo` ficam em `src/algoritmos/imersivo/`. Grafo de conhecimento em WebGL é do domínio `diagramas` (`graphEngine`).

Para mostrar uma execução entre agentes, use `node src/cli.mjs fluxo-agentico --html saida/fluxo.html`. Personalize `receitas/imersivo/fluxo-agentico.json` e passe `--espec` para mostrar os agentes e as entregas do projeto. O módulo `imersivo/fluxo-agentico.mjs` calcula a cronologia por dependência (`agentFlowTimeline`) e reconstrói qualquer instante (`agentFlowFrame`). Em um registro real, informe os horários de início e fim das tentativas. Confira a passagem em que duas entregas liberam a próxima etapa e volte ao instante de uma falha. [Guia 55](../../orientacoes/imersivo/55-sistemas-vivos-em-escala.md#reproduzir-uma-execução-entre-agentes)

Para dirigir o trabalho de agentes, use `--roteiro` para localizar uma passagem pelos horários reais da especificação. O circuito mostra a sequência de dependências e a órbita destaca o agente que concentra mais conexões. As duas vistas permitem inspecionar uma entrega e voltar à mesma posição na cronologia. Experimente a exposição de três frentes com `--espec receitas/imersivo/fluxo-curadoria.json`. `--cena` escolhe a composição inicial e `--semente` repete a direção visual.

## Sistema vivo: muitos elementos trabalhando ao mesmo tempo

Quando o pedido é mostrar uma plataforma funcionando (frota de agentes ou robôs, pacotes, UML que se mexe, logos de integrações, roadmap, contadores), comece por `node src/cli.mjs sistema-vivo "<pedido>"` (`livingSystemPlan`) e gere a página de referência com `--espec <json> --html <arquivo>`. Categoria do pipeline: `sistemas-vivos`. Guia principal: 55.

1. **Camada pela contagem** (`liveSceneRenderer`, medida em 02/12/2026 no Chromium com placa de vídeo): HTML e SVG seguram cerca de 300 elementos se movendo, Canvas 2D 3.000, PixiJS 8.23 100 mil, WebGL2 com a posição no shader 1 milhão. Cada grupo ocupa no máximo metade da camada; a carga somada fica abaixo de 1. Texto e botões no HTML, robôs e pacotes no Canvas 2D, fluxo de dados no WebGL2; vídeo gravado pede tudo o que se move em canvas.
2. **Uma simulação move tudo** (`initWork`, `stepWork`, `workMetrics`): fila por ordem de chegada, rodízio entre agentes livres, etapas com duração sorteada, reprovação que volta ao planejamento, ferramenta lenta. Semente fixa repete a demonstração; número na tela com rótulo "cenário ilustrativo". A Lei de Little confere a contagem.
3. **Frota** (`fleetGrid`, `semanticZoom`): ponto, glifo, ícone, cartão ou robô completo pelo tamanho na tela; frota grande numa camada fora da tela, redesenhada só na célula que mudou.
4. **Pacotes e fluxo** (`packetFlowPlan`): pacotes por aresta pela Lei de Little, cor pelo assunto (entrada, chamada, resposta, verificação, reprovação, entrega) e legenda quando cada ponto vale várias mensagens.
5. **Coreografia** (`liveLoopPlan`, `keynoteActs`): fases pela razão áurea, nenhum par em uníssono, laço mestre sem salto; cinco atos (monta, liga, escala, falha, prova com número) e depois operação contínua.
6. **Logos** (`orbitLayout`, `logoNormalize`, `iconAtlasPlan`): anéis em volta do núcleo, tamanho óptico igual pela área, monocromáticos a partir de seis; kit da marca, Simple Icons ou monograma.
7. **UML vivo** (`sequenceFromWork` com `sequenceTimeline` e `stateMachineCheck`, domínio diagramas): a sequência nasce dos eventos de uma tarefa real e a máquina de estados conta os agentes por estado.

8. **Narrativa com visual fixo**: os cinco atos em blocos de texto rolam ao lado de um monitor preso que espelha a cena ao vivo; o bloco no meio da tela leva a demonstração ao ato dele. Troca de ato com View Transitions só na narração (`:root { view-transition-name: none }`), para os canvas não congelarem.

9. **Gêmeo digital** (pergunta espacial): a mesma simulação num armazém em Three.js 0.187 com robôs, visores e caixas em três `InstancedMesh`; Three.js só depois do botão, por import map com SRI (remapeando `three.core.js` para o mínimo), pôster isométrico em SVG antes; sombras só no tier vitrine.

10. **App React**: `sistema-vivo --modulo <arquivo.mjs>` gera o módulo (marcação, CSS em `@scope (.sistema-vivo)` e `montarSistemaVivo(raiz, { espec, pixi, three })` com `destruir()`); o componente pronto está em `receitas/imersivo/SistemaVivo.tsx`. Com `pixi` e mais de 3.000 robôs, a frota vai para PixiJS (9.000 robôs a 60 quadros por segundo no teste).

11. **Editor da cena**: a página traz um formulário que vira o JSON da cena (`especDoEditor`, com limites e avisos) e remonta a demonstração com o sistema editado; no artefato do Claude, vídeo e JSON saem pela capacidade `downloads`.

Prova: medidor de quadros dentro da cena (55 ou mais com a frota no tamanho mostrado), capturas de topo, meio e fim em 390 e 1440 px e o vídeo de 10 s do botão "Gravar".

12. **Momentos da execução** (guia 57): para animar o que um agente faz em cada momento (orquestrador e frota, raciocínio, chamada de ferramenta, espera, erro e retentativa, entrega, volume e pessoa no meio), abra o catálogo do guia 57 antes de desenhar: cada momento traz o movimento, a técnica, um exemplo de mercado com data e a versão no gosto do Alexandre, além da gravação quadro a quadro para as redes.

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

- `cenas-imersivas`: `node src/cli.mjs gerar cenas-imersivas --brief ...`.
- `sistemas-vivos`: `node src/cli.mjs sistema-vivo --espec <json> --html <arquivo>` ou `node src/cli.mjs gerar sistemas-vivos --brief ...`.

## Boa escrita

Texto em cena é curto: uma ideia por quadro, resultado na frente, número em destaque. O fecho volta a uma palavra do começo.

## Profundidade

`orientacoes/imersivo/README.md`. Os principais são o 15 (cenas da máquina) e o 55 (sistemas vivos em escala). Receitas: `receitas/imersivo/`, com os laboratórios completos de orquestrador, paralelismo, robô, raias, gravação, grafo e sistema vivo (com o benchmark das camadas de desenho).
