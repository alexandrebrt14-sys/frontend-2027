# Cenas da máquina: orquestrador, paralelismo, robô, agentes em raias, medidor de quadros e mídia gerada

Fonte: curso Frontends com Vibecoding, capítulos 33 e 34 (revisão de 26/10/2026).

## Essência

Uma cena da máquina mostra um sistema de IA trabalhando: tarefas correndo lado a lado, modelos cobrando retorno, agentes trocando mensagens, um braço robótico obedecendo à física. Ela ensina em dez segundos o que um parágrafo não entrega, desde que carregue um dado real com fonte e data, um estado por elemento e a volta da reprovação à vista. Toda cena nasce de uma ficha de dez campos preenchida antes do primeiro pedido ao agente, e volta com duas provas: o print do medidor de quadros e o vídeo gravado dela rodando. O lado exuberante entra pela escada de ferramentas (SVG, Canvas 2D, Motion, React Flow, GSAP, Three.js com física e WebXR): sobe-se de degrau quando a interação é o que ensina, e o peso pesado desce só depois de um botão que declara o custo. Imagem e vídeo gerados por IA completam a esteira, com estilo fixo escrito uma vez, nenhum texto dentro da imagem e o dado sempre na legenda.

## Regras de construção

### Princípios de toda cena

1. Preencha a ficha de dez campos antes de pedir qualquer código (seção "A ficha de dez campos"). A ficha cabe numa página e leva cerca de 20 minutos. Ela é uma ordem de serviço de oficina (o que medir para dar a peça por pronta), nunca um briefing criativo (o que sentir).
2. Todo número exibido leva rótulo colado: `medido`, `anunciado` ou `cenário ilustrativo`. Dado sem fonte e data vira cenário ilustrativo.
3. Cada cena dura de 10 a 20 s de roteiro, dividida em quadros de 3 a 8 s, cada um com "o que aparece" e "o que a pessoa percebe".
4. Mostre o que a máquina faz de verdade: no paralelo, o tempo de parede é o da tarefa mais lenta e a soma só aparece no sequencial. Nunca desenhe fila reta de tarefas que deveriam correr juntas.
5. Mostre a reprovação. Um laço que acerta de primeira ensina que agente é sinônimo de acerto. O ciclo do harness (armação que envolve o modelo) tem quatro passos em anel: pedido do modelo, ferramenta executa, verificação confere, retorno ao modelo, com seta tracejada vermelha "reprovado: refaz" da verificação ao pedido e seta verde de resposta só depois da conferência.
6. Escolha o degrau mais barato que resolve e escreva a razão de não ficar no degrau de baixo. Escada: CSS puro, SVG, Canvas 2D, Motion, React Flow, GSAP, PixiJS 8 (milhares de partículas com interação), Three.js, WebGPU (milhões).
7. Código pesado desce só depois de um pedido explícito: `import()` dinâmico por botão ou entrada na tela. Antes do clique o peso é 0 kB; o botão declara o peso que vai descer.
8. Metáfora de negócio no lugar da metáfora que esconde o mecanismo: balcão de despacho (evitar o maestro), porto com guindastes (evitar o caminhão mais veloz), raias de piscina (evitar a fila reta), ensaio numa réplica digital (evitar filme de robô), sala de demonstração (evitar vídeo em 360 graus), atender o telefone e ditar (evitar cronômetro único).
9. Dois tiers em toda cena: tier base (figura SVG estática com a mesma história, que também serve de reserva sem WebGL ou sem a API) e tier vitrine (a cena completa, com teto de partículas, corpos e quadros decidido na ficha para o celular fraco).
10. Teste das duas leituras antes de publicar: no tier base a figura conta a mesma história; no tier vitrine uma pessoa leiga diz em uma frase o que a máquina fez.
11. Palco com resumo do estado em texto, uma única região de status com a narração de cada etapa, botões confortáveis ao toque e cor só por token do tema. Material WebGL e canvas não resolvem `var(--x)` nem `oklch()`: resolva o token para RGB pintando um pixel de sonda, com hex de reserva.
12. Versão potente (lente exuberante): o curso contém a cena em tier de segurança (celular fraco). Em desktop e telas de 120 Hz, suba a densidade de pixels, as partículas e os corpos acima do tier base, sempre medindo no medidor e mantendo o tier base como fallback. O que vale em qualquer tier: laço de quadros só enquanto algo se move, pausa com aba escondida ou cena fora da tela.

### Orquestrador com harness (React Flow)

13. Grafo de 9 nós: pedido, orquestrador (roteador), cinco tarefas/modelos (pesquisa, redação, análise, classificação, revisão), verificação e resposta. Mais uma aresta de volta da verificação ao orquestrador, que reexecuta só a tarefa reprovada.
14. Cada nó carrega o próprio estado: `aguardando`, `executando`, `concluido`, `reprovado` (e `desligado` para verificação off). Estado vira atributo `data-estado` e estilo por atributo, com pulso só no `executando`.
15. Aresta só anda (`strokeDasharray: "6 6"`) enquanto a etapa executa. Aresta de volta tem classe própria (vermelha, tracejada `6 5`).
16. Roteiro determinístico de eventos em "segundos de modelo", agrupados por instante, tocado por `requestAnimationFrame`. Velocidade do laboratório: 25 s de modelo por segundo real (1 s de modelo = 40 ms de animação). Um botão "Avançar etapa" deixa a pessoa conduzir o roteiro à mão.
17. Leituras na tela: tempo de parede (max das durações), soma das durações, número de voltas da verificação, custo. Parede = fim mais tardio menos início mais cedo; soma = somatório de `fim - inicio` de cada corrida, contando a reexecução.
18. Layout responsivo do grafo por largura do palco, medida com `ResizeObserver`: 1150 px ou mais, horizontal; de 560 a 1149 px, grade (3 nós em cima e 2 abaixo); abaixo de 560 px, coluna única. Linhas a 110 px (100 px na coluna), nó de cerca de 160 px de largura, palco com altura fixa (o `fitView` exige tamanho conhecido).
19. Configuração do `<ReactFlow>` de leitura: `fitViewOptions={{ padding: 0.08, minZoom: 0.6, maxZoom: 1 }}` (laboratório: `minZoom 0.6`, `maxZoom 1.5`), `nodesDraggable={false}`, `nodesConnectable={false}`, `zoomOnScroll={false}`, `zoomOnDoubleClick={false}`, `preventScrolling={false}` e `panOnDrag` ligado.
20. Dado real da cena (medição de 25/09/2026, board de cinco modelos): Gemini 3.8 Flash 18,2 s e US$ 0,03; Gemini 3.1 Pro 34,2 s e US$ 0,05; Perplexity sonar-pro 39,3 s e US$ 0,01; GPT-5.5 47,7 s e US$ 0,13; Claude Opus 5 221 s (com nova tentativa por tempo esgotado) e US$ 0,25. Parede paralela 221 s, soma sequencial estimada 360 s (360,4 s pela soma das durações), custo US$ 0,48 nos dois modos. O 360 s é soma, nunca segunda execução medida.
21. Alternância paralelo/sequencial: a barra de parede cresce até 360 s no sequencial e cai para 221 s no paralelo. Interruptor extra troca durações reais por ilustrativas (40, 50, 30, 20 e 60 s).
22. Quando usar outra ferramenta: SVG à mão para figura estática; Rive quando a máquina de estados vem do designer (runtime de cerca de 200 kB em WebAssembly, arquivo `.riv`); dotLottie (40% a 70% menor que o Lottie em JSON, máquinas de estado desde o fim de 2025, controle de fora); Motion 13 para destacar uma etapa por vez.

### Paralelismo com Web Workers e corrida de tokens com GSAP

23. Prova do paralelismo é trabalho real: 1.024 tarefas iguais (grade 32 x 32 de ladrilhos) divididas entre N Web Workers, cada ladrilho pintado com a cor do trabalhador que o resolveu. Cada tarefa conta primos até 48.000 por divisão de tentativa (cerca de 2 ms num notebook comum), com um sal por índice para as tarefas diferirem.
24. Opções de trabalhadores: [1, 2, 4, 8, 16] limitado a `min(16, max(8, hardwareConcurrency ?? 4))`, mais o número exato de núcleos se for até 16. Acima dos núcleos a aceleração para de crescer.
25. Fila dinâmica: cada Worker recebe uma tarefa; quem termina (`onmessage`) pede o próximo índice. Distribuição estática em blocos deixa núcleo ocioso quando uma tarefa demora mais.
26. Worker nasce de um Blob URL (`URL.createObjectURL(new Blob([codigo], { type: "text/javascript" }))`), sem configuração de empacotador. No cleanup: `terminate()` em cada worker e `URL.revokeObjectURL`.
27. Atualização de tela em lote: o contador de tarefas feitas é um ref e o `setState` sai no máximo uma vez por quadro (`requestAnimationFrame`). Com 1.024 mensagens, um `setState` por mensagem bloqueia a thread principal.
28. Fallback sem Worker: fatias de 4 tarefas por quadro na thread principal. Falha de worker (`onerror`) encerra tudo e cai para esse modo.
29. Leituras do painel: tempo total (ms medidos com `performance.now`), tarefas por segundo (`1024 / tempoMs * 1000`) e aceleração (`tempo com 1 trabalhador / tempo atual`). A soma dos 1.024 resultados no fim é sequencial e é o gargalo que o paralelismo não elimina (Lei de Amdahl, 1967).
30. Ilustração de Amdahl (cenário ilustrativo): parte divisível 200 e soma fixa 40; com 1, 4, 8 e 16 trabalhadores o tempo total é 240, 90, 65 e 52.
31. Teto de segurança: se o tempo com 1 trabalhador passar de 10 s no celular mais fraco da equipe, reduza para 256 tarefas.
32. Velocidade tem duas medidas separadas na tela: espera até a primeira palavra (cenário ilustrativo) e ritmo de geração em tokens por segundo. Quem mistura publica um cronômetro que não explica nada.
33. Três pistas da corrida de tokens, resposta de 300 tokens: leitura humana (238 palavras/min, cerca de 5 tokens/s, 60 s; Brysbaert, 2019), Groq LPU com gpt-oss-120B (cerca de 480 tokens/s, 0,6 s) e chip tamanho de wafer da Cerebras (cerca de 1.700 tokens/s medidos, 3.000 anunciados, 0,2 s; Artificial Analysis, consulta de 25/09/2026). A cena usa o número medido, nunca o anunciado. Esperas ilustrativas: 0,6 s, 0,3 s e 0,2 s.
34. Corrida em `gsap.timeline({ paused: true })`: para cada pista, `tl.to(contador, { tokens: 300, duration: 300 / taxa, ease: "none" }, espera)` e `tl.to(barra, { scaleX: 1, ... }, espera)`. Barra anima por `transform: scaleX`, nunca por `width`.
35. Duas escalas de tempo: humana (a janela é a duração da pista mais lenta, cerca de 60 s, comprimida em 12 s de tela por `tl.timeScale(janela / 12)`) e das máquinas (janela de 1 s real, porque na escala humana GPU e wafer terminam antes de o olho perceber). Controle deslizante de 0 a 1000 percorre: `tl.pause((valor / 1000) * janela)`.
36. Contadores com `@number-flow/react` (anima dígito a dígito); para o contador que muda dezenas de vezes por sessão.
37. Canvas 2D desenha os 1.024 ladrilhos; mil elementos no DOM congelam a página. Escala: Canvas 2D até alguns milhares, PixiJS 8 para milhares de partículas com interação, WebGPU para milhões (Chrome desde 2023, Safari 26 desde 2025).
38. Escala de hardware para contextualizar (anunciados): Colossus da xAI com 555 mil GPUs (janeiro de 2026); rack Blackwell Ultra da NVIDIA com 72 chips (anúncio de 18/03/2025).

### Robô simulado e imersão (Three.js, física, WebXR)

39. A cena é um braço de 3 juntas (base, ombro, cotovelo) com garra, que pega 4 cubos de lado 0,3 e empilha numa posição de destino, tudo com geometria procedural. Nenhum arquivo `.glb`.
40. Cinemática inversa analítica de dois elos pela lei dos cossenos, calculada a cada quadro: L1 = 1,0 m (ombro), L2 = 0,8 m (antebraço), ombro a 0,45 m do chão, garra de 0,25. Alcance máximo `L1 + L2 - 0,02`, alcance mínimo `|L1 - L2| + 0,05`; clampe o `acos` em [-1, 1].
41. Ciclo por cubo em 7 fases com duração (s): aproximar 1,2; descer 0,6; pegar 0,35; erguer 0,6; levar 1,3; soltar 0,7; voltar 0,6 (total 5,35 s por cubo). Altura de passeio 0,95. Interpolação com `suavizar(t) = t*t*(3 - 2*t)`.
42. Física com Rapier (`@react-three/rapier`): gravidade `[0, -9.81, 0]`, chão fixo, 4 cubos dinâmicos. Ao pegar, o cubo vira corpo `KinematicPositionBased` e segue a garra; ao soltar, volta a `Dynamic` e cai na pilha. Poucos corpos bastam para ensinar gravidade.
43. Custo conhecido antes de começar: Three.js cerca de 640 kB antes de minificar e comprimir; motor de física 1,4 MB de WebAssembly; o conjunto declarado "cerca de 2,5 MB, só depois do botão". Antes do clique: desenho SVG estático e botão que declara o peso.
44. Quatro decisões de temperatura no tier base: `dpr={[1, 1.5]}`; `frameloop="demand"` com troca para `"always"` só enquanto o ciclo roda, a aba está visível e o canvas está na tela (`visibilitychange` mais `IntersectionObserver`); física pausada junto (`paused`); sombra de contato do drei no lugar de sombra dinâmica. Em sessão XR o laço fica ligado.
45. Versão potente: com `powerPreference: "high-performance"` e tela capaz, suba `dpr` para 2, ligue sombras reais e pós-processamento (bloom) em desktop, mantendo o tier de 1,5 como fallback; o ganho só vale com o medidor mostrando zero quadros longos.
46. Câmera: presets `frente [0, 1.6, 4.2]`, `cima [0.01, 5.2, 0.6]`, `lado [4.4, 1.5, 0.2]`; inicial `[3.2, 2.4, 3.6]`, FOV 42, alvo `(0.2, 0.4, 0.2)`. OrbitControls sem pan, `minDistance 2.2`, `maxDistance 7`, `maxPolarAngle = PI/2 - 0.05`. Velocidades do ciclo: 0,5; 0,75; 1; 1,5; 2.
47. A cena abre em órbita lenta e avança um ciclo por botão quando a pessoa quiser conduzir. Orbitar a câmera com o dedo fica sempre liberado.
48. WebXR: o botão de entrar em realidade virtual só aparece quando `navigator.xr.isSessionSupported("immersive-vr")` resolve verdadeiro. Em celular ou notebook comum ele não existe e a cena continua navegável. `createXRStore({ hand: false, controller: true, emulate: false })` (`emulate: false` desliga o emulador de visor injetado em localhost).
49. Vídeo em 360 graus não é imersão: a perspectiva precisa responder à cabeça e a mão precisa tocar o objeto.
50. Três provas para aprovar cena 3D: peso declarado antes do clique; nota de velocidade da página sem a cena carregada; vídeo de 30 s do celular mais fraco da equipe rodando o ciclo. Se a resposta for cena que abre sozinha e aquece o aparelho, volte ao degrau de baixo: vídeo curto do robô com legenda.

### Agentes em raias (swimlane)

51. Raia é a faixa horizontal de um painel de rastro: uma por agente, barras de execução com início e fim, cartões de mensagem voando de raia em raia, relógio que para quando a mais lenta termina. A raia nasce de eventos com hora de início e fim vindos do rastro, nunca de ilustração feita de memória.
52. A cena distingue seis coisas: agente, tarefa, tentativa, ferramenta, mensagem e estado. As convenções OpenTelemetry para IA generativa nomeiam três trechos de um rastro: chamada ao modelo, execução de ferramenta e invocação de agente; cada trecho traz entradas, saídas, tokens e tempo.
53. Laboratório: 4 raias (agente principal, pesquisa, redação, revisão), 7 barras, 9 mensagens, 60 s de modelo, 1 s de modelo = 60 ms de animação, 14 px por segundo, raia de 72 px, rótulos de 118 px, cartão visível por 4 s. Soma das barras 80 s contra resposta aos 58 s de parede (cenário ilustrativo).
54. A mensagem de volta da revisão à redação ("reprovado: refazer um trecho", em vermelho) é obrigatória. A raia mais lenta manda no relógio. Rótulo "pasta isolada" nas raias que escrevem arquivos, com a fusão como última barra do principal (Codex, 09/09/2026: pasta de trabalho isolada por sessão).
55. Acima de oito agentes a raia vira macarrão: passe a Gantt agregado. Escolha da forma: raias (quem fez o quê, quando e quem falou com quem), Gantt (duração e sobreposição), árvore de subagentes (delegação e profundidade), grafo de mensagens (dependência, perde a ordem temporal).
56. Cartão voa por mola: `{ type: "spring", stiffness: 260, damping: 26 }` com `AnimatePresence`. Linha do tempo rola dentro do próprio contêiner no celular.
57. Controles: reproduzir, pausar, reiniciar, percorrer o tempo, esconder mensagens (a leitura piora, e é isso que ensina). Leitura: agentes ativos, mensagens trocadas, parede contra soma das barras.
58. Quatro erros didáticos: fila reta, mensagem escondida, ausência de reprovação, fusão sem pasta isolada.

### Medidor de quadros e gravação em vídeo

59. Orçamento do quadro: 16,7 ms a 60 Hz e 8,3 ms a 120 Hz para script, estilo, layout e pintura. Quadro longo é o que passa de 50 ms (Long Animation Frames, Chrome e Edge desde a 123, com `blockingDuration`). INP bom é até 200 ms no percentil 75; um bloqueio de 300 ms ao disparar perde 18 quadros.
60. Quatro instrumentos: `requestAnimationFrame` (fps, tempo médio e pior quadro em janela móvel de 1 s), `PerformanceObserver` com `type: "long-animation-frame"` e `buffered: true`, `web-vitals` para INP em campo, painel Performance do Chrome para separar script, layout e pintura. Em Safari e Firefox o medidor cai para `requestAnimationFrame` e avisa.
61. Cena de laboratório do medidor: Canvas 2D com partículas entre três estações (Entrada, Máquinas, Saída), opções de 120, 400, 1.500 e 5.000 partículas, gerador LCG determinístico (semente 2026), `dt` limitado a 200 ms e botão "Sobrecarregar 300 ms" que bloqueia a thread de propósito para o medidor registrar.
62. Gravação no navegador: `canvas.captureStream(30)` alimenta `MediaRecorder` por 6 s, `videoBitsPerSecond` 4.000.000, `start(500)` para receber pedaços, codec escolhido por `isTypeSupported` na ordem AV1, VP9, VP8, H.264 (`video/mp4;codecs=avc1.42E01E`), depois `video/mp4`. Safari só grava WebM, VP9, HEVC e AV1 desde a 18.4. Extensão do arquivo `.mp4` se o mime contém `mp4`, senão `.webm`.
63. Captura funciona para cena em canvas. Animação só de elementos HTML exige captura de tela autorizada ou renderização fora do navegador.
64. Cena 3D pesada ou sequência repetível sem variação grava no servidor: Remotion (componentes React em vídeo, quadro a quadro, em servidor ou esteira de integração) ou Playwright/Puppeteer (tela de navegador controlado, com versão, fontes e parâmetros fixados).
65. Vídeo gravado substitui a cena ao vivo na página de venda, no e-mail e no celular fraco; nunca onde a pessoa precisa mexer, pausar estados ou ler mensagens.
66. Aprovar cena de velocidade exige duas provas juntas: print do medidor sem quadro longo ao disparar a cena no celular de referência, e o arquivo de vídeo com codec e peso anotados.

### Esteira de imagem e vídeo gerados por IA

67. Três regras: estilo fixo escrito uma vez como prefixo de todo pedido, nenhum texto dentro da imagem (número, marca e legenda ficam no HTML, onde têm fonte e data e se corrigem sem regerar) e o dado sempre na legenda.
68. Imagem: modelo `gemini-3-pro-image` (Nano Banana Pro) pela Gemini API, `responseModalities ["IMAGE"]`, `imageConfig { aspectRatio "16:9", imageSize "2K" }`; saída convertida para WebP de 1280 px com teto de 90 kB (qualidade cai de 82 até caber). Manifesto guarda largura, altura e bytes. Script idempotente: imagem existente não regera; `--force` regera.
69. Encomenda por imagem tem quatro campos: `id` (ASCII, vira o nome do arquivo), `cena`, `alt` e `legenda` (a afirmação com o dado).
70. Vídeo: Veo 3.1 Fast (`veo-3.1-fast-generate-preview:predictLongRunning`), 8 s, 1280 x 720, 24 quadros/s, aspecto 16:9. Preço publicado de US$ 0,10 por segundo em 720p (US$ 0,80 pelo clipe), espera de cerca de 3 min, saída de 3,49 MB em H.264 com áudio. Operação assíncrona: consulta a cada 10 s até `done: true`.
71. Conversão para a web sem áudio (peça decorativa toca muda): WebM VP9 de 1,78 MB, MP4 H.264 de 1,34 MB, pôster WebP de 93 kB. Meta: 1 a 2 MB por 8 s em 720p. `<video autoplay muted loop playsinline preload="metadata" poster>` com `<source>` WebM antes de MP4, e o `<img>` do pôster como reserva quando o vídeo não carrega. Vídeo com fala ou dado pede player completo (Vidstack), legenda e transcrição.
72. Toda saída do Veo e do Nano Banana Pro carrega SynthID (marca d'água invisível) e credenciais C2PA assinadas pela Google. Isso diz que foi gerada; licença de uso são os termos do plano da API usado.
73. Prompt de vídeo: estilo e paleta herdados do prompt de imagem, câmera lenta (push-in), e lista do que não pode aparecer ("no people, no text, no letters, no numbers, no logos, no watermarks, no captions").
74. Três caminhos de imersão (setembro de 2026), por pedido: (a) mostrar objeto pronto, com AR no celular: `model-viewer` 4.3.1 (junho de 2026) com GLB e USDZ gerado (Android por WebXR ou Scene Viewer, iPhone por Quick Look); (b) a pessoa mexe numa cena própria, com física, e entra com o visor: WebXR com Three.js, React Three Fiber e `@react-three/xr` (Quest Browser, Chrome no Android XR, visor conectado ao computador; renderização foveada por WebGPU experimental no Quest Browser 150.1, de 28/08/2026), cerca de 2,5 MB só depois do botão; (c) ambiente em volta da página inteira: elemento `model` e Immersive API do Safari 27 no visionOS 27, com arquivo USDZ baixado só por quem entra e o elemento escondido até o pedido. Comece pelo caminho de mostrar; suba só quando a interação ensina.

## A ficha de dez campos

Os dez campos vêm em ordem de decisão. O nome da cena é o título do bloco YAML, não um campo numerado.

1. **objetivo_didatico**: uma frase com o que a pessoa leiga percebe em dez segundos.
2. **metafora**: a imagem de negócio e a imagem a evitar (maestro, cérebro brilhante e robô genérico entram sozinhos quando ninguém os proíbe).
3. **roteiro**: a cena dividida em quadros de 10 a 20 s, cada um com o que aparece e o que a pessoa percebe.
4. **dado_real**: valor com unidade, fonte, data (DD/MM/AAAA), url e rótulo (`medido`, `anunciado` ou `cenário ilustrativo`).
5. **biblioteca**: degrau mais barato, pacote com faixa de versão e a razão de não ficar no degrau de baixo.
6. **tiers**: sem WebGL e celular fraco, com tier base e tier vitrine (com tetos de partículas, corpos e quadros).
7. **orcamento**: peso antes do clique em kB (0 se a biblioteca só desce por botão), peso depois do clique (medido no build, gzip), quadro em ms (16,7 a 60 Hz; 8,3 a 120 Hz) e quadros longos permitidos (0 acima de 50 ms durante a interação).
8. **assinatura**: a ousadia visual da cena, o único momento que a pessoa vai lembrar (escala, cor saturada, profundidade, movimento).
9. **criterio_de_aceite**: lista mensurável, que alguém que não construiu a cena consegue verificar.
10. **prompt_conteiner**: o pedido pronto, montado com assunto, restrições pelo nome, componentes, cenário fixo e a crítica com print.

Antes de mandar o pedido, releia os campos 4 e 9: dado sem fonte e data vira cenário ilustrativo, e critério que só quem construiu mede ainda é desejo. A ficha termina num campo de crítica porque um modelo mediano dentro de um laço com print, lista de conferência e correção entrega mais que um modelo de topo respondendo uma vez; é o campo que o dono do negócio costuma cortar primeiro, então não o corte.

### Ficha da cena 1 (orquestrador com harness), versão curta

```yaml
cena: orquestrador com harness
objetivo_didatico: a pessoa percebe que o tempo de parede é o do modelo mais lento e que a verificação devolve o reprovado ao começo
metafora: balcão de despacho de transportadora; evitar o maestro, que esconde a volta
roteiro:
  - 0-3 s: o pedido entra e o orquestrador parte em cinco tarefas; cinco arestas acendem juntas
  - 3-12 s: as cinco correm; a barra de parede cresce; a soma cresce cinco vezes mais rápido
  - 12-15 s: a verificação reprova uma resposta; a aresta de volta fica vermelha; a tarefa reexecuta
  - 15-20 s: a resposta sai; a leitura compara 221 s de parede com 360 s de soma
dado_real: { valor: "parede 221 s; soma 360 s; US$ 0,48", fonte: "geo-orchestrator, board de 5 modelos", data: "25/09/2026", rotulo: medido }
biblioteca: { degrau: "React Flow", pacote: "@xyflow/react ^12.11.3", por_que_nao_o_de_baixo: "o grafo tem estado por nó, zoom e toque" }
tiers:
  base: figura em SVG do anel do harness com legenda que afirma a volta (reserva sem WebGL)
  vitrine: arestas animadas e botão "Avançar etapa"
  celular_fraco: nove nós; grade 3 mais 2 abaixo de 1150 px
orcamento: { antes_do_clique_kb: 0, depois_kb: 45, quadro_ms: 16.7, quadros_longos: 0 }
assinatura: { momento: "a aresta de volta vermelha acende e o anel inteiro pulsa", escala: "nós gigantes com brilho por estado" }
criterio_de_aceite:
  - no modo paralelo a leitura de parede é igual à maior duração, nunca à soma
  - com a verificação ligada existe exatamente uma volta e a leitura conta uma reexecução
  - no tier base a figura estática conta a mesma volta da cena animada
```

### As sete cenas do bônus, uma linha cada

| Cena | O que a pessoa percebe em 10 s | Degrau |
|---|---|---|
| Orquestrador | O tempo de parede é o do mais lento, e não a soma | React Flow; figura SVG |
| Harness | O resultado reprovado volta ao começo antes de virar resposta | SVG à mão; Motion para destacar etapas |
| Paralelismo | Mil tarefas terminam quase juntas e a soma no fim não encolhe | Canvas 2D com Web Workers |
| Velocidade | Espera pela primeira palavra e ritmo de geração são medidas distintas | GSAP com number-flow |
| Agentes em paralelo | Cada raia anda no próprio ritmo e a mensagem cruza de raia em raia | Motion; SVG estático |
| Robô | A garra obedece a um alvo e o cubo obedece à gravidade | Three.js com Rapier, só depois do botão |
| Imersão | A perspectiva responde à cabeça e a mão toca o objeto | model-viewer; WebXR; elemento model |

## Stack e bibliotecas

| Pacote npm | Versão e data citadas | Para que serve | Quando usar |
|---|---|---|---|
| `@xyflow/react` | ^12.11.3 (React Flow 12; guia de 22/09/2026), cerca de 45 kB comprimido mais CSS | Grafo com nó, conexão, viewport, zoom e toque; nó é componente React com estado | Fluxo com estado por nó, até algumas centenas de nós |
| `gsap` | 3.15.0 (lançada em 13/04/2026; gratuito desde 2025 sob a Webflow) | Linha do tempo pausada, escala de tempo, percurso por controle | Quando a animação é o produto: corrida de tokens, sequência com pausa e scrub |
| `@number-flow/react` | ^0.6.2 (22/09/2026) | Contador que anima dígito a dígito | Número que muda dezenas de vezes na sessão |
| `motion` | ^13.4.1 (22/09/2026), import de `"motion/react"` | Animação declarativa em React, mola, `AnimatePresence`, `MotionConfig` | Cartões de mensagem, destaque de etapa; nunca instale `framer-motion` |
| `three` | 0.184 instalada no repositório; r186 anunciada em 8/09/2026 | Biblioteca 3D do navegador | Cena que a pessoa mexe, orbita ou entra |
| `@react-three/fiber` | 9.6 | Three.js em componentes React, `Canvas`, `useFrame`, `frameloop` | Cena 3D em app React |
| `@react-three/drei` | 10.7 | Câmera orbital, sombra de contato, grade prontas | Cena 3D com controles e sombra barata |
| `@react-three/rapier` | 2.2 (Rapier em Rust, 1,4 MB de WebAssembly) | Física: gravidade, colisão, atrito | Poucos corpos (4 cubos e um chão) |
| `@react-three/xr` | 6.6 | `createXRStore()` e `<XR store>`, entrada em realidade virtual | Botão de VR só quando `isSessionSupported("immersive-vr")` for verdadeiro |
| `@google/model-viewer` | 4.3.1 (junho de 2026) | Exibe GLB; AR por WebXR, Scene Viewer (Android) e Quick Look (iPhone) | Mostrar produto ou modelo pronto |
| `remotion` | citado como opção, sem versão no capítulo | Componentes React em vídeo, quadro a quadro, em servidor ou integração contínua | Cena 3D pesada ou sequência repetível |
| `playwright` / `puppeteer` | citados, sem versão no capítulo | Gravam a tela de navegador controlado | Vídeo da cena com navegador, fontes e parâmetros fixados |
| `web-vitals` | citado, sem versão | INP em campo | Medir interação real depois de publicar |
| `@vidstack/react` | 1.15.6 (linha 1.x na tag `next`; a `latest` é beta de 2024) | Player completo com legenda | Vídeo com fala ou dado |
| `pixi.js` | PixiJS 8 | Milhares de partículas com interação em WebGL | Degrau acima do Canvas 2D |
| Rive | runtime de cerca de 200 kB (WebAssembly) | Máquina de estados desenhada pelo designer | Personagem ou ícone que reage ao toque |
| dotLottie | máquinas de estado desde o fim de 2025 | Vetor exportado do After Effects, 40% a 70% menor que Lottie JSON | Vetor animado com controle de fora |
| `ffmpeg` | 8.1 (25/09/2026) | Conversão do vídeo gerado: VP9, H.264, pôster | Esteira de mídia gerada |
| Gemini API: `gemini-3-pro-image`, `veo-3.1-fast-generate-preview` | 25/09/2026; Veo a US$ 0,10 por segundo em 720p | Imagem e vídeo gerados | Esteira de ilustração com estilo fixo |

Plataforma, sem pacote: Web Workers, Canvas 2D, OffscreenCanvas, `captureStream`, `MediaRecorder`, Long Animation Frames API, `PerformanceObserver`, WebXR, WebGPU.

## Receitas

Nó do React Flow que carrega o próprio estado, e aresta que só anda enquanto a etapa executa:

```tsx
import "@xyflow/react/dist/style.css";
import { BaseEdge, Handle, Position, ReactFlow, getSmoothStepPath,
  type Edge, type EdgeProps, type Node, type NodeProps } from "@xyflow/react";

type Estado = "aguardando" | "executando" | "concluido" | "reprovado";
type DadosNo = { titulo: string; papel: string; estado: Estado; duracao?: string };

function NoEtapa({ data }: NodeProps<Node<DadosNo, "etapa">>) {
  return (
    <div className={estilos.no} data-estado={data.estado}>
      <Handle type="target" position={Position.Top} />
      <strong>{data.titulo}</strong>
      <span>{data.papel}</span>
      <em>{data.estado}{data.duracao ? ` (${data.duracao})` : ""}</em>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

function ArestaFluxo({ data, ...p }: EdgeProps<Edge<{ ativa: boolean; volta?: boolean }>>) {
  const [caminho] = getSmoothStepPath(p);
  return <BaseEdge path={caminho} className={data?.volta ? estilos.volta : undefined}
    style={{ strokeDasharray: data?.ativa ? "6 6" : undefined }} />;
}
// <ReactFlow nodes={nos} edges={arestas} nodeTypes={{ etapa: NoEtapa }} edgeTypes={{ fluxo: ArestaFluxo }}
//   fitView fitViewOptions={{ padding: 0.08, maxZoom: 1, minZoom: 0.6 }} nodesDraggable={false} zoomOnScroll={false} />
```

Leitura de parede e soma a partir das corridas do roteiro (parede é a do mais lento no paralelo):

```ts
function medir(corridas: { inicio: number; fim: number; custo: number; reexecucao: boolean }[], t: number) {
  const iniciadas = corridas.filter((c) => c.inicio <= t);
  if (!iniciadas.length) return { parede: 0, soma: 0, reexec: 0, custo: 0 };
  const inicio = Math.min(...iniciadas.map((c) => c.inicio));
  const fim = Math.max(...iniciadas.map((c) => Math.min(c.fim, t)));
  return {
    parede: fim - inicio,
    soma: iniciadas.reduce((n, c) => n + (Math.min(c.fim, t) - c.inicio), 0),
    reexec: iniciadas.filter((c) => c.reexecucao).length,
    custo: iniciadas.reduce((n, c) => n + c.custo, 0),
  };
}
```

Mil tarefas em Web Workers com fila dinâmica, nascidos de um Blob, sem empacotador:

```js
const CODIGO_WORKER = `self.onmessage = (e) => {
  const { indice, limite } = e.data; let primos = 0;
  for (let n = 2 + (indice % 7); n < limite; n++) { let eh = true;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) { eh = false; break; } if (eh) primos++; }
  self.postMessage({ indice, primos });
};`;
const url = URL.createObjectURL(new Blob([CODIGO_WORKER], { type: "text/javascript" }));
const trabalhadores = Array.from({ length: quantos }, () => new Worker(url));
let proximoIndice = 0;
for (const w of trabalhadores) {
  w.onmessage = ({ data }) => { pintar(data.indice); // quem termina pede o próximo
    if (proximoIndice < TOTAL) w.postMessage({ indice: proximoIndice++, limite: 48000 }); };
  if (proximoIndice < TOTAL) w.postMessage({ indice: proximoIndice++, limite: 48000 });
}
// cleanup: trabalhadores.forEach((w) => w.terminate()); URL.revokeObjectURL(url);
```

Corrida de tokens em GSAP: linha do tempo pausada, três pistas e controle deslizante que percorre:

```js
import { gsap } from "gsap";
const tl = gsap.timeline({ paused: true });
for (const pista of PISTAS) { // taxa: 5 | 480 | 1700 tokens/s; espera: 0,6 | 0,3 | 0,2 s
  tl.to(pista.contador, { tokens: 300, duration: 300 / pista.taxa, ease: "none", onUpdate: pintarContador }, pista.espera);
  tl.to(pista.barra, { scaleX: 1, duration: 300 / pista.taxa, ease: "none" }, pista.espera);
}
tl.timeScale(janelaSegundos / 12); // a corrida inteira cabe em 12 s de tela
range.oninput = (e) => tl.pause((Number(e.target.value) / 1000) * janelaSegundos);
// cleanup: tl.kill()
```

Cinemática inversa de dois elos pela lei dos cossenos, com troca de corpo na hora de soltar o cubo:

```tsx
const L1 = 1.0, L2 = 0.8; // ombro e antebraço, em metros
function cinematicaInversa(alvo: { x: number; y: number; z: number }) {
  const base = Math.atan2(alvo.x, alvo.z);                    // giro da base
  const r = Math.hypot(alvo.x, alvo.z), h = alvo.y - 0.35;
  const d = Math.min(Math.hypot(r, h), L1 + L2 - 0.01);       // alcance limitado
  const cotovelo = Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)); // lei dos cossenos
  const ombro = Math.atan2(h, r) + Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  return { base, ombro, cotovelo: Math.PI - cotovelo };
}
const pegar = () => cubo.setBodyType(rapier.RigidBodyType.KinematicPositionBased, true); // segue a garra
const soltar = () => cubo.setBodyType(rapier.RigidBodyType.Dynamic, true);               // volta a cair
```

Canvas R3F com laço sob demanda, física pausável e XR (botão só se houver visor):

```tsx
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { CuboidCollider, Physics, RigidBody } from "@react-three/rapier";
import { XR, createXRStore } from "@react-three/xr";

export const store = createXRStore({ hand: false, controller: true, emulate: false });
export function Cena({ rodando }: { rodando: boolean }) {
  return (
    <Canvas dpr={[1, 1.5]} frameloop={rodando ? "always" : "demand"} gl={{ alpha: true, powerPreference: "low-power" }}>
      <XR store={store}><Physics gravity={[0, -9.81, 0]} paused={!rodando}>
        <RigidBody type="fixed"><CuboidCollider args={[2, 0.1, 2]} position={[0, -0.1, 0]} /></RigidBody>
      </Physics><OrbitControls makeDefault enablePan={false} minDistance={2} maxDistance={7} /></XR>
    </Canvas>
  );
}
// Carregamento sob demanda e detecção do visor (o módulo leve não importa three):
// const m = await import("./Cena3D");
// const ok = await navigator.xr?.isSessionSupported("immersive-vr");
```

Laço de quadros que para fora da tela e com a aba escondida:

```tsx
useEffect(() => {
  let visivel = document.visibilityState === "visible", naTela = true;
  const aplicar = () => { const rodar = sessaoXR != null || (ativo && visivel && naTela);
    setFrameloop(rodar ? "always" : "demand"); if (!rodar) invalidate(); };
  document.addEventListener("visibilitychange", () => { visivel = document.visibilityState === "visible"; aplicar(); });
  const io = new IntersectionObserver((es) => { naTela = es.some((e) => e.isIntersecting); aplicar(); }, { threshold: 0 });
  io.observe(gl.domElement); aplicar();
  return () => io.disconnect();
}, [ativo, sessaoXR]);
```

Cartão de mensagem que voa de raia em raia por mola:

```tsx
import { AnimatePresence, motion } from "motion/react";

type Mensagem = { id: string; de: Raia; para: Raia; t: number; tipo: "pedido" | "dado" | "reprovado" | "entrega" };
const ALTURA_RAIA = 72, LARGURA_SEGUNDO = 14;
const y = (raia: Raia) => RAIAS.indexOf(raia) * ALTURA_RAIA + 20;

function Cartao({ m }: { m: Mensagem }) {
  const voo = { type: "spring" as const, stiffness: 260, damping: 26 };
  return (
    <motion.div className={estilos.cartao} data-tipo={m.tipo}
      initial={{ x: m.t * LARGURA_SEGUNDO, y: y(m.de), opacity: 0 }}
      animate={{ x: m.t * LARGURA_SEGUNDO, y: y(m.para), opacity: 1 }}
      exit={{ opacity: 0 }} transition={voo}>
      {m.tipo === "reprovado" ? "reprovado: refaz" : m.tipo}
    </motion.div>
  );
}
export function Mensagens({ agora }: { agora: number }) {           // agora = segundos de modelo
  const visiveis = MENSAGENS.filter((m) => m.t <= agora && agora < m.t + 4);
  return (
    <AnimatePresence initial={false}>{visiveis.map((m) => <Cartao key={m.id} m={m} />)}</AnimatePresence>
  );
}
```

Roteiro de raias (cenário ilustrativo; cada barra deveria vir de um evento do rastro com hora):

```ts
const BARRAS = [
  { raia: "principal", inicio: 0,  fim: 3,  rotulo: "parte o pedido",       tom: "executando" },
  { raia: "pesquisa",  inicio: 3,  fim: 28, rotulo: "pesquisa fontes",      tom: "executando" },
  { raia: "redator",   inicio: 3,  fim: 20, rotulo: "redige",               tom: "executando" },
  { raia: "revisor",   inicio: 29, fim: 45, rotulo: "confere as entregas",  tom: "executando" },
  { raia: "redator",   inicio: 38, fim: 44, rotulo: "refaz o trecho",       tom: "refazendo" },
  { raia: "revisor",   inicio: 45, fim: 52, rotulo: "aprova",               tom: "executando" },
  { raia: "principal", inicio: 52, fim: 58, rotulo: "monta a resposta",     tom: "montando" },
];
const SOMA_BARRAS = BARRAS.reduce((s, b) => s + (b.fim - b.inicio), 0); // 80 s
const FIM_DA_RESPOSTA = Math.max(...BARRAS.map((b) => b.fim));          // 58 s
```

Medidor de quadros, gravação da cena em vídeo e quadros longos (APIs da plataforma, sem pacote):

```ts
// 1. O codec em ordem de preferência: o primeiro que o navegador aceita entra.
const PREFERIDOS = ["video/webm;codecs=av1", "video/webm;codecs=vp9", "video/webm;codecs=vp8",
  "video/mp4;codecs=avc1.42E01E", "video/mp4"];
const mimeType = PREFERIDOS.find((m) => MediaRecorder.isTypeSupported(m));

// 2. Seis segundos da cena: o canvas vira fluxo, o gravador junta os pedaços num Blob.
const fluxo = canvas.captureStream(30);
const gravador = new MediaRecorder(fluxo, mimeType ? { mimeType, videoBitsPerSecond: 4_000_000 } : undefined);
const pedacos: Blob[] = [];
gravador.ondataavailable = (e) => { if (e.data.size) pedacos.push(e.data); };
gravador.onstop = () => {
  const blob = new Blob(pedacos, { type: gravador.mimeType });
  video.src = URL.createObjectURL(blob);
  link.download = gravador.mimeType.includes("mp4") ? "cena.mp4" : "cena.webm";
  fluxo.getTracks().forEach((t) => t.stop());
};
gravador.start(500);
setTimeout(() => gravador.stop(), 6000);

// 3. Quadros longos: a API registra o que passou de 50 ms e quanto foi bloqueio.
interface QuadroLongo extends PerformanceEntry { blockingDuration: number }
if (PerformanceObserver.supportedEntryTypes.includes("long-animation-frame")) {
  new PerformanceObserver((lista) => {
    for (const q of lista.getEntries() as QuadroLongo[]) registrar(q.duration, q.blockingDuration);
  }).observe({ type: "long-animation-frame", buffered: true });
}
```

Janela móvel de 1 s para fps e pior quadro:

```ts
const fila: { t: number; dt: number }[] = [];
function quadro(agora: number) {
  const dt = anterior === null ? 16.7 : Math.min(200, agora - anterior); anterior = agora;
  fila.push({ t: agora, dt });
  while (fila.length && agora - fila[0].t > 1000) fila.shift();
  const fps = Math.round((fila.length * 1000) / Math.max(1, agora - fila[0].t + fila[0].dt));
  const pior = Math.max(...fila.map((q) => q.dt)), media = fila.reduce((s, q) => s + q.dt, 0) / fila.length;
  const acimaDoOrcamento = media > 16.7;
  requestAnimationFrame(quadro);
}
```

Pedido real ao modelo de vídeo, com conversão para a web:

```text
POST https://generativelanguage.googleapis.com/v1beta/models/veo-3.1-fast-generate-preview:predictLongRunning
x-goog-api-key: <chave da Gemini API>
{ "instances": [{ "prompt": "Clean 3D rendered animation, soft isometric look with flat colors and gentle shading, palette of blue #0070CA, graphite #1F2937 and a few coral #F2635B accents on an off-white #F7F7F5 background. A modern container port seen from above at a slight angle: dozens of identical blue gantry cranes move hundreds of identical containers at the same time onto a grid of graphite container stacks, all cranes cycling in a steady synchronized rhythm; a large white analog stopwatch with a blue hand sits in the foreground. Smooth slow camera push-in, steady lighting, no people, no text, no letters, no numbers, no logos, no watermarks, no captions." }],
  "parameters": { "aspectRatio": "16:9", "resolution": "720p", "durationSeconds": 8 } }
# resposta é uma operação: GET /v1beta/<name> a cada 10 s até "done": true,
# depois baixe response.generateVideoResponse.generatedSamples[0].video.uri com ?alt=media

ffmpeg -i veo.mp4 -an -c:v libvpx-vp9 -b:v 0 -crf 34 -row-mt 1 saida.webm              # 1,78 MB
ffmpeg -i veo.mp4 -an -c:v libx264 -preset slow -crf 26 -movflags +faststart saida.mp4 # 1,34 MB
ffmpeg -ss 1.5 -i veo.mp4 -frames:v 1 -vf scale=1280:-2 poster.webp                    # 93 kB
```

Vídeo gerado na página, com pôster de reserva:

```html
<div class="video-gerado">
  <style>.video-gerado video{display:block;width:100%;height:auto;border-radius:12px}
  .video-gerado img{display:none;width:100%;height:auto;border-radius:12px}</style>
  <video autoplay muted loop playsinline preload="metadata" width="1280" height="720" poster="poster.webp">
    <source src="clipe.webm" type="video/webm"><source src="clipe.mp4" type="video/mp4">
  </video>
  <img src="poster.webp" alt="descrição da cena" width="1280" height="720">
</div>
```

Estilo fixo de imagem (prefixo de todo pedido) e uma encomenda:

```json
{ "imagens": [ {
  "id": "bonus-agentes-em-raias",
  "cena": "Vista de cima, em isometria suave, de uma piscina olímpica estilizada com quatro raias paralelas; em cada raia uma pessoa nada em ritmo diferente, e entre as raias envelopes azuis e coral cruzam de raia em raia sobre boias; na borda um relógio de parede sem números; fundo off-white, sem texto.",
  "alt": "Piscina vista de cima com quatro raias, uma pessoa nadando em cada uma em ritmo diferente e envelopes cruzando entre as raias.",
  "legenda": "Agentes em paralelo são raias de uma piscina: cada um nada no próprio ritmo, as mensagens cruzam de raia em raia e a prova termina quando o mais lento chega."
} ] }
```

```text
Estilo fixo: "Ilustração editorial moderna, estilo isométrico suave com formas planas, sombras leves e traços limpos, composição horizontal 16:9 com um ponto focal claro e bastante respiro. Paleta obrigatória: azul #0070CA, grafite #1F2937, coral #F2635B como acento pontual e off-white #F7F7F5 como fundo dominante. Elementos concretos de produto digital ao lado de pessoas brasileiras estilizadas; nada de clip-art, nada de robô genérico, nada de cérebro brilhante. PROIBIDO: qualquer texto, palavra, letra, número, sigla, logotipo ou marca reconhecível; telas, placas e gráficos aparecem em branco, com barras de cor ou rabiscos abstratos."
```

## Prompts prontos

Cena do orquestrador com harness:

```text
Você é um engenheiro de frontend sênior. Construa a cena "orquestrador com harness" em React 19 e Next 16 com @xyflow/react ^12.11.3.
Primeiro preencha a ficha de dez campos (objetivo_didatico, metafora, roteiro, dado_real, biblioteca, tiers, orcamento, assinatura, criterio_de_aceite, prompt_conteiner) e só depois escreva código.
Grafo de 9 nós (pedido, orquestrador, pesquisa, redação, análise, classificação, revisão, verificação, resposta) com estado por nó (aguardando, executando, concluido, reprovado), aresta de volta vermelha tracejada da verificação ao orquestrador, roteiro determinístico em segundos de modelo e interruptores paralelo/sequencial, verificação on/off e dado real/ilustrativo.
Dado real, rotulado "medido" com fonte e data: parede 221 s, soma 360 s, US$ 0,48 (Gemini 3.8 Flash 18,2 s; Gemini 3.1 Pro 34,2 s; Perplexity sonar-pro 39,3 s; GPT-5.5 47,7 s; Claude Opus 5 221 s com nova tentativa).
Visual exuberante: nós com profundidade e brilho por estado, pulso no executando, painel denso de leituras (parede, soma, voltas, custo) com número grande e contraste dramático de tamanho, tema escuro profundo com acento saturado.
Tiers: figura SVG de base, tier vitrine com botão "Avançar etapa", grade 3+2 abaixo de 1150 px, coluna abaixo de 560 px. Biblioteca só desce ao entrar na tela.
Entregue também as provas: print do medidor de quadros (0 quadros longos) e gravação de 20 s da cena.
```

Paralelismo e corrida de tokens:

```text
Crie um laboratório com dois painéis, componente cliente, sem empacotador para o Worker.
Painel 1: 1.024 tarefas (contar primos até 48.000) distribuídas entre N Web Workers criados de Blob URL, fila dinâmica (quem termina pede a próxima), canvas 32x32 pintando cada ladrilho com a cor do trabalhador, leituras em number-flow: tempo total, tarefas por segundo, aceleração contra 1 trabalhador. Opções [1,2,4,8,16] limitadas pelos núcleos; fallback sem Worker em fatias de 4 tarefas por quadro; atualização de React no máximo uma vez por quadro; terminate e revokeObjectURL no cleanup. Mostre a soma final sequencial como o gargalo (Amdahl).
Painel 2: gsap.timeline pausada com três pistas de 300 tokens (leitura humana 5 tokens/s, Groq 480, Cerebras 1.700 medidos), espera pela primeira palavra separada do ritmo e rotulada como cenário ilustrativo, duas escalas (60 s em 12 s de tela; 1 s real), controle deslizante que percorre.
Visual com assinatura: barras gigantes por scaleX, contadores enormes, cor saturada por pista, tudo com token do tema.
```

Robô 3D com física e VR:

```text
Construa a cena do braço robótico com Three.js, @react-three/fiber 9.6, drei 10.7, @react-three/rapier 2.2 e @react-three/xr 6.6.
Módulo leve na página (figura SVG e botão que declara "cerca de 2,5 MB"); a cena só entra por import() ao clique. Braço de 3 juntas (L1 1,0 m, L2 0,8 m) com cinemática inversa analítica por lei dos cossenos a cada quadro, 4 cubos, ciclo de 7 fases (1,2; 0,6; 0,35; 0,6; 1,3; 0,7; 0,6 s), cubo cinemático ao pegar e dinâmico ao soltar, gravidade 9,81.
Laço "demand" fora de movimento, aba escondida ou fora da tela; dpr [1, 1.5] no tier base e dpr 2 com sombras e bloom em desktop forte, com medidor provando 0 quadros longos. Controles: iniciar, pausar, avançar um ciclo, velocidade 0,5 a 2, ângulos das juntas em tempo real, três câmeras. Botão de VR só se navigator.xr.isSessionSupported("immersive-vr") for verdadeiro. Sem WebGL, fica o desenho. Cores em hex equivalentes aos tokens, porque material WebGL não lê var().
```

Esteira de mídia gerada e gravação da cena:

```text
Monte a esteira de mídia gerada: um arquivo de encomenda com id, cena, alt e legenda por imagem; um script idempotente que gera pelo gemini-3-pro-image (16:9, 2K), converte para WebP de 1280 px com teto de 90 kB e grava manifesto com largura, altura e bytes. O estilo fixo vai como prefixo de todo pedido, com a paleta e a proibição de texto na imagem; número e legenda ficam no HTML.
Para o vídeo, use Veo 3.1 Fast, 8 s, 720p, sem pessoas, texto ou logotipos; converta com ffmpeg sem áudio para WebM VP9 (alvo 1,8 MB), MP4 H.264 (alvo 1,3 MB) e pôster WebP; publique com autoplay muted loop playsinline e pôster de reserva.
Ao lado de cada cena, entregue o medidor de quadros (rAF, Long Animation Frames, orçamento 16,7 ms) e a gravação de 6 s por captureStream e MediaRecorder com codec escolhido por isTypeSupported (AV1, VP9, VP8, H.264).
```

## Anti-padrões

- Fila reta de tarefas que deveriam correr em paralelo: ensina que orquestrador é esteira e apaga o ponto central (parede = mais lenta).
- Agente que sempre acerta de primeira, sem verificação e sem aresta de volta.
- Metáfora do maestro, do cérebro brilhante, do robô genérico ou do vídeo em 360 graus vendido como imersão.
- Mensagens escondidas nas raias (parece trabalho solitário) e fusão de agentes sem pasta isolada (parece que dois editam o mesmo arquivo sem conflito).
- Número dentro da imagem ou do vídeo gerado: envelhece na primeira correção e viaja sem fonte. O dado fica na legenda.
- Misturar espera até a primeira palavra com ritmo de geração; usar o número anunciado (3.000 tokens/s) no lugar do medido (1.700).
- Soma sequencial apresentada como execução medida; ela é estimativa pela soma das durações.
- Mil elementos no DOM para os ladrilhos; um `setState` por mensagem de Worker; barra animada por `width` em vez de `transform`.
- Cena 3D que abre sozinha, sem declarar o peso (cerca de 2,5 MB), aquece o aparelho, roda com a aba escondida ou sem parar fora da tela.
- Sombras dinâmicas e `dpr` 3 em celular, sem medidor que prove o ganho.
- Mais de 4 corpos na física só para parecer rico no tier base.
- Instalar `framer-motion` junto com `motion`; usar a `latest` do `@vidstack/react` (beta antiga).
- Entregar a cena sem as provas (print do medidor, vídeo gravado, peso declarado) e pedir que acreditem.
- Vídeo gerado no lugar de cena que a pessoa precisa mexer, pausar ou ler.
- Pular o campo de crítica da ficha, ou deixar o critério de aceite sem medida.
- Visual exuberante sem estado: animação decorativa que não explica nada falha o teste das três leituras.

## Referências

- https://reactflow.dev/learn
- https://gsap.com/docs/v3/
- https://r3f.docs.pmnd.rs/
- https://web.dev/articles/inp
- https://opentelemetry.io/blog/2026/genai-observability/
- https://developer.chrome.com/docs/web-platform/long-animation-frames
- https://ai.google.dev/gemini-api/docs/veo
- https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder
- https://motion.dev/docs
- https://number-flow.barvian.me
- https://www.npmjs.com/package/@xyflow/react
