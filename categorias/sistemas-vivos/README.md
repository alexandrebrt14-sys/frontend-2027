# Sistemas vivos em escala

**Quando usar:** demonstrar um sistema funcionando com muitos elementos ao mesmo tempo: frota de agentes ou robôs, pacotes correndo pela arquitetura, UML que se mexe, logos de integrações, roadmap com a linha do agora e contadores ao vivo, no nível das demonstrações de plataforma em keynotes.

Para acompanhar uma execução do início à entrega, gere `node src/cli.mjs fluxo-agentico --html saida/fluxo.html`. A reprodução mostra as dependências entre agentes, tentativas e pausas até a junção dos resultados. O pipeline de geração pode produzir a especificação e o CLI monta a mesma página. [Exemplo de especificação](../../receitas/imersivo/fluxo-agentico.json)

No reprodutor, escolha **Circuito** para seguir as dependências, **Órbita** para inspecionar o agente com mais conexões e **Cronologia** para comparar os tempos. Os capítulos permitem saltar direto à falha, à retomada ou à entrega final quando esses acontecimentos aparecem na execução. [Exemplo de exposição com três frentes em paralelo](../../receitas/imersivo/fluxo-curadoria.json)

A frota em operação sai como página offline com `node src/cli.mjs sistema-vivo --espec <json> --html <arquivo>` ou componente React com Canvas 2D, WebGL2 e PixiJS sob demanda.

## Método

Todo sistema vivo nasce do plano de `livingSystemPlan` (src/algoritmos/imersivo/sistema-vivo.mjs): sinais do pedido, padrões de demonstração, contagem de elementos, camada de desenho de cada grupo, simulação, laços, atos e UML.

A camada de desenho sai de `liveSceneRenderer`, com os limites medidos em 02/12/2026: SVG e HTML seguram cerca de 300 elementos se movendo a cada quadro, Canvas 2D 3.000, PixiJS 8 100 mil e WebGL2 com a posição calculada no shader 1 milhão. Texto e botões ficam no HTML, robôs e pacotes no Canvas 2D, fluxo de dados no WebGL2. Gravação em vídeo pede tudo o que se move em canvas.

Uma simulação só move tudo: `initWork` e `stepWork` (fila FIFO, rodízio entre agentes livres, etapas com duração sorteada, reprovação que volta ao planejamento, ferramenta lenta), `workMetrics` para os números e `sequenceFromWork` com `sequenceTimeline` para o UML de sequência da tarefa em foco.

O movimento contínuo vem de `liveLoopPlan` (fases pela razão áurea, nenhum par em uníssono, laço mestre que fecha sem salto), `packetFlowPlan` (pacotes em trânsito pela Lei de Little, com legenda quando cada ponto vale várias mensagens), `semanticZoom` e `fleetGrid` para a frota, `orbitLayout` e `logoNormalize` para os logos e `keynoteActs` para os cinco atos: monta, liga, escala, falha e prova.

## Critérios

- uma simulação determinística move tudo: frota, pacotes, UML, números e roadmap
- camada de desenho escolhida pela contagem medida (liveSceneRenderer), com a carga somada abaixo de 1
- zoom semântico troca robô por ícone, glifo e ponto pelo tamanho na tela
- a reprovação aparece e volta ao agente antes da entrega
- número na tela com rótulo medido ou cenário ilustrativo
- logos com tamanho óptico igual e monocromáticos a partir de seis
- 55 quadros por segundo ou mais com a frota no tamanho mostrado, no medidor da própria cena

## Ferramentas

- Canvas 2D com sprites e camada fora da tela
- WebGL2 com posição no shader
- pixi.js 8.23 e @pixi/react 9.0 (sob demanda)
- @xyflow/react 12.12 com elkjs 0.12 (editor de fluxo)
- simple-icons 16.39 (logos de marca, dados CC0)
- lucide 1.x (ícones)
- MediaRecorder com captureStream(30)

## Verificação local

- `design react revisar`
- `node src/cli.mjs tela <arquivo.html>` em 390 e 1440 px, com leitura dos prints de topo, meio e fim

Os portões desta categoria (exuberancia) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega.

## Como rodar

```bash
node src/cli.mjs sistema-vivo "frota de 800 agentes com UML e 20 integrações"
node src/cli.mjs sistema-vivo --espec meu-sistema.json --html saida/meu-sistema.html
node src/cli.mjs gerar sistemas-vivos --brief "descrição do pedido" --simular
```
