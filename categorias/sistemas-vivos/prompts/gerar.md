# Gerar: Sistemas vivos em escala

Pedido:

{{brief}}

Plano:

{{plano}}

O formato encomendado é {{formato}}. Quando for **cronologia de execução em JSON**, entregue um único bloco `json` com `titulo`, `descricao`, `origem` e `etapas`. Cada etapa tem `id`, `agente`, `nome`, `dependeDe` (lista de IDs), `entrega` e `tentativas`. Com `origem: "simulado"`, cada tentativa traz `duracaoMs`, `resultado` (`sucesso` ou `falha`) e, quando necessário, `esperaMs` antes de começar. Com `origem: "registrado"`, preserve `inicioMs` e `fimMs` inteiros relativos à mesma origem, o `resultado` e a `fonte` informada. `detalhe` explica o desfecho de uma tentativa. A última tentativa decide a entrega. O CLI monta o HTML desse bloco. Conclua a resposta ao fechar o JSON.

A cronologia aceita `direcao` opcional com `cena` (`auto`, `circuito`, `orbita` ou `cronologia`) e `semente` inteira entre 0 e 4294967295. Em `direcao.icones`, associe IDs de etapas a símbolos do kit local quando isso ajudar a distinguir os papéis. O reprodutor extrai os capítulos dos intervalos informados. Inclua uma falha em um registro apenas se a fonte a documentar.

Para a demonstração da frota, use as instruções a seguir.

Produza o artefato completo no formato Página HTML única e offline gerada por `node src/cli.mjs sistema-vivo --espec <json> --html <arquivo>`, ou componente React com Canvas 2D, WebGL2 e, acima de 3.000 sprites com interação, PixiJS 8, dentro de um único bloco de código. Quando o formato for a página do gerador, devolva o JSON da especificação (titulo, subtitulo, agentes, agentesMax, ferramentaLenta, entradas, nucleo, ferramentas, integracoes, roadmap). Siga o método:

Todo sistema vivo nasce do plano de `livingSystemPlan` (src/algoritmos/imersivo/sistema-vivo.mjs): sinais do pedido, padrões de demonstração, contagem de elementos, camada de desenho de cada grupo, simulação, laços, atos e UML.

A camada de desenho sai de `liveSceneRenderer`, com os limites medidos em 02/12/2026: SVG e HTML seguram cerca de 300 elementos se movendo a cada quadro, Canvas 2D 3.000, PixiJS 8 100 mil e WebGL2 com a posição calculada no shader 1 milhão. Texto e botões ficam no HTML, robôs e pacotes no Canvas 2D, fluxo de dados no WebGL2. Gravação em vídeo pede tudo o que se move em canvas.

Uma simulação só move tudo: `initWork` e `stepWork` (fila FIFO, rodízio entre agentes livres, etapas com duração sorteada, reprovação que volta ao planejamento, ferramenta lenta), `workMetrics` para os números e `sequenceFromWork` com `sequenceTimeline` para o UML de sequência da tarefa em foco.

O movimento contínuo vem de `liveLoopPlan` (fases pela razão áurea, nenhum par em uníssono, laço mestre que fecha sem salto), `packetFlowPlan` (pacotes em trânsito pela Lei de Little, com legenda quando cada ponto vale várias mensagens), `semanticZoom` e `fleetGrid` para a frota, `orbitLayout` e `logoNormalize` para os logos e `keynoteActs` para os cinco atos: monta, liga, escala, falha e prova.

Ferramentas preferidas: Canvas 2D com sprites e camada fora da tela, WebGL2 com posição no shader, pixi.js 8.23 e @pixi/react 9.0 (sob demanda), @xyflow/react 12.12 com elkjs 0.12 (editor de fluxo), simple-icons 16.39 (logos de marca, dados CC0), lucide 1.x (ícones), MediaRecorder com captureStream(30).

Na dúvida entre conter e ousar, ouse. Não explique o código fora do bloco. Texto visível em português do Brasil com acentuação completa e sem emoji.
