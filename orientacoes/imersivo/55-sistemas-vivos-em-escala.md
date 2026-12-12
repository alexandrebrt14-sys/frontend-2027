# Sistemas vivos em escala: frota, pacotes, UML que se mexe, logos e roadmap na mesma cena

Fonte: pesquisa documental e medição própria no Chromium em 02/12/2026 (laboratório frontend-2027-lab), com as versões conferidas no registro npm na mesma data.

## Essência

Um sistema vivo é a cena que mostra uma plataforma funcionando: dezenas ou milhares de agentes trabalhando ao mesmo tempo, mensagens correndo entre as peças, um diagrama UML que acompanha uma tarefa de verdade, logos das integrações acendendo quando são chamados, contadores que sobem e um roadmap com a linha do agora andando. As demonstrações de plataforma nos keynotes de empresas grandes funcionam por três decisões que este guia transforma em funções: cada grupo de elementos fica na tecnologia de desenho que aguenta a quantidade dele, uma única simulação move tudo (por isso a cena conta uma história só) e o movimento contínuo nunca pisca em uníssono. A página de referência sai pronta do comando `node src/cli.mjs sistema-vivo --html <arquivo>` e roda offline com dois cliques.

Pense numa central de despacho de uma transportadora com 2.000 motoristas: o painel da parede mostra cada caminhão como um ponto colorido, a rota de um caminhão escolhido em detalhe e os números do dia no alto. Ninguém desenha os 2.000 caminhões inteiros; o detalhe vai para quem está em foco. A comparação deixa de valer quando a pessoa precisa clicar em cada elemento: aí a interação por elemento muda a camada (seção "Camadas de desenho").

## O que a medição mostrou

Medimos em 02/12/2026, num notebook com Intel Core i9-13900HX e NVIDIA RTX 4060 Laptop (ANGLE D3D11), Chromium 156 em modo headless com placa de vídeo, DPR 1 e palco de 1440 x 900 px. Cada elemento é um ponto de 6 px que muda de posição a cada quadro ao longo de um caminho ortogonal. O quadro médio é o intervalo entre quadros sem o teto de 60 Hz; nas tecnologias de placa de vídeo, a medida esperou a placa terminar (leitura de um pixel depois do desenho).

| Elementos | SVG | HTML com transform | Canvas 2D | Canvas 2D com rótulo | PixiJS 8.23 | WebGL2, posição no shader |
|---|---|---|---|---|---|---|
| 300 | 5,2 ms | 6,4 ms | 1,0 ms | 2,1 ms | | |
| 1.000 | 61,1 ms | 35,1 ms | 4,3 ms | 12,0 ms | | |
| 3.000 | | 170,5 ms | 10,2 ms | 42,5 ms | | |
| 10.000 | | | 38,9 ms | 142,3 ms | | |
| 100.000 | | | | | 9,3 ms | 2,3 ms |
| 1.000.000 | | | | | 119,4 ms | 5,6 ms |

Daí saem os limites a 60 quadros por segundo (média até 16,7 ms e p95 até 25 ms) que `CAMADAS_DE_DESENHO` guarda: SVG e HTML seguram cerca de 300 elementos se movendo, Canvas 2D 3.000, PixiJS 100 mil e WebGL2 com a posição calculada no shader 1 milhão. O SVG despenca entre 300 e 1.000 elementos (um quadro chegou a 2,4 s com 1.000). Uma medida independente do mesmo dia confirma o limite: a troca de agrupamento de 461 pontos em SVG por transição CSS de `transform` deu p95 de 33 ms e pior quadro de 50 ms (sessão do brasilgeo-worker, Chromium sem outro uso do navegador), aceitável para uma troca de 1 s e no limite. Um rótulo de texto por elemento triplica o custo do Canvas 2D. O PixiJS fica preso ao JavaScript que reposiciona cada partícula: com 1 milhão, o JS gasta 87 ms por quadro. O WebGL2 com a posição no shader não atualiza nada por elemento no JS e por isso passa de 1 milhão com folga.

Com a CPU estrangulada em 4x, para imitar um celular fraco, os limites caem para 100 no SVG, 300 no HTML, 1.000 no Canvas 2D e 30 mil no PixiJS. O estrangulamento atrasa o script e o DOM e não a placa de vídeo, então o WebGL2 no celular continua sem medida: `liveSceneRenderer` avisa quando escolhe uma camada que não foi medida no dispositivo pedido.

Para medir num celular de verdade, abra `pesquisa/2026-12-sistemas-vivos/bench-celular.html` no aparelho (por link publicado ou servidor local), toque em começar e deixe a tela acesa por cerca de 3 minutos. A página usa a mesma cena de pontos, a densidade de pixels 1,5 da cena viva e o quadro da própria tela como orçamento, e devolve um JSON; `phoneCapacities` transforma esse JSON na coluna `celular60`, com o aparelho, a GPU e a taxa de atualização ao lado.

## Regras de construção

### Camadas de desenho

1. Conte os elementos que se movem ao mesmo tempo por grupo (nós, rótulos, logos, agentes, pacotes, partículas) e passe a contagem a `liveSceneRenderer`. Cada grupo vai para a camada mais barata em que ocupa no máximo metade da capacidade medida, porque vários grupos dividem o mesmo quadro; a carga somada das camadas fica abaixo de 1.
2. A pilha de desenho vai do mais pesado ao mais leve: fundo, WebGL2, PixiJS, Canvas 2D e, por cima, o HTML com texto e botões. Texto que a pessoa lê e botão que ela clica ficam no HTML, nítidos e selecionáveis.
3. Vídeo gravado pede tudo o que se move dentro de canvas (`gravarVideo: true`): `captureStream` só enxerga canvas, e o HTML fica de fora do arquivo.
4. Interação por elemento (clicar num robô, arrastar um nó) tira o WebGL2 puro da lista, porque a posição mora no shader. A conta do clique pode ser feita pela grade, como na página de referência: coluna e linha saem da posição do ponteiro.
5. Grupo grande que muda pouco vai para uma camada fora da tela, redesenhada só na célula que mudou. A frota de 2.000 robôs da página de referência redesenha em média algumas dezenas por quadro e custa 6 ms com 1.057 pacotes e 271 mil pontos de dados.

### Uma simulação move tudo

6. A cena inteira lê o mesmo estado de `stepWork`: a tarefa chega por um processo de Poisson (intervalos sorteados como os de clientes entrando numa loja), espera numa fila por ordem de chegada, vai para o próximo agente livre em rodízio e passa por planejamento, chamada de ferramenta, espera, verificação e entrega. A verificação reprova uma parte e devolve ao planejamento, e uma ferramenta pode ficar lenta (`lentidao`). O mesmo estado alimenta a frota, os pacotes, o UML, os contadores e o roadmap.
7. A simulação é determinística pela semente: a mesma semente repete a mesma demonstração, e a pessoa que revisa vê o que o autor viu. Os números ganham o rótulo "cenário ilustrativo" com a semente ao lado.
8. Confira a simulação pela Lei de Little (Little, 1961): o número médio de tarefas no sistema é igual à vazão vezes o tempo médio de cada uma. Em 30 minutos simulados com 24 agentes, L deu 17,21 e lambda vezes W deu 17,16; diferença acima de 10% numa janela longa indica erro de contagem.
9. Agente que não mudou mantém o mesmo objeto entre os passos, então uma frota de milhares avança a cada quadro sem copiar tudo. A simulação de 2.000 agentes avança 10 s em 150 ms no Node.

### Coreografia de trabalho contínuo

10. Laço contínuo (respiração da frota, piscar dos robôs, varredura do radar, troca de trimestre) entra em `liveLoopPlan`: os períodos se ajustam a divisores de um laço mestre, para o vídeo fechar sem salto, e as fases seguem a razão áurea, para nenhum par piscar junto (`emUnissono` igual a 0).
11. Só um laço de foco fala por vez: a sequência UML e o roadmap dividem o laço mestre em turnos. O resto é ambiente, com amplitude baixa.
12. Cada agente tem o próprio movimento pela etapa (`ESTADOS_DE_TRABALHO`): respira quando livre, pulsa ao planejar, gira o anel ao chamar ferramenta, varre o visor ao verificar, treme quando é reprovado e brilha ao entregar.

### Frota e zoom semântico

13. `fleetGrid` acha a maior célula quadrada que cabe a frota na área, e `semanticZoom` decide o desenho pelo tamanho na tela: ponto abaixo de 3 px, glifo até 10 px, ícone até 22 px, cartão até 48 px e robô completo acima disso, com nome, ferramenta em uso e progresso da etapa. A cor da etapa continua em todos os níveis.
14. Distribua o trabalho pela frota inteira (rodízio entre os livres). Com "o primeiro livre", a metade de baixo da grade fica parada e a cena mente sobre a utilização.

### Pacotes e fluxo de dados

15. Cada mensagem da simulação vira um pacote com cor pelo assunto: entrada, chamada de ferramenta, resposta, verificação, reprovação e entrega. `packetFlowPlan` calcula quantos ficam em trânsito por aresta pela Lei de Little (vazão vezes tempo de travessia) e, acima do teto, cada ponto passa a valer várias mensagens, com a legenda na tela.
16. Pacote desenhado custa um sprite e um traço; os rastros da mesma cor saem num único traço por quadro. A página de referência limita a cerca de 1.200 inícios de pacote por segundo no desktop e amostra por tarefa, para a história de uma tarefa aparecer inteira ou não aparecer.
17. O volume vem do fluxo de dados no WebGL2: os pontos guardam caminho, fase e velocidade em atributos fixos, e o vertex shader calcula a posição pelo tempo. Até 32 caminhos de 4 pontos cabem em uniforms; a quantidade sobe em meias oitavas com a frota, para o buffer ser refeito só de vez em quando.

### Logos e ícones

18. Logos lado a lado se igualam pela área (`logoNormalize`), e nunca pela largura: um logotipo largo e um símbolo quadrado ficam com o mesmo peso visual. A partir de seis, ficam monocromáticos no palco e ganham a cor da marca só quando são chamados.
19. Fonte do logo, nesta ordem: kit oficial da marca, Simple Icons (dados em CC0; a marca continua de quem a registrou) e monograma. O uso é nominativo: mostrar que o sistema conversa com a ferramenta, sem sugerir parceria. No gerador, `"logo": "si:github"` resolve pelo pacote `simple-icons` 16.39 quando ele está instalado ou apontado em `SIMPLE_ICONS_MODULE`.
20. Logos em volta de um núcleo ficam em anéis de `orbitLayout`: cada anel comporta o perímetro dividido pelo tamanho do logo mais o vão, e os anéis ímpares deslocam meio passo para os logos não se alinharem em raios.
21. Ícone desenhado em canvas usa o caminho vetorial do Lucide numa grade de 24 (`Path2D`), em traço. Para placa de vídeo, `iconAtlasPlan` monta o atlas em potência de dois até 4.096 px e pede MSDF quando o mesmo ícone aparece em tamanhos mais de duas vezes diferentes.
22. Cor de canvas e WebGL sai em hex ou rgb, resolvida antes: canvas e shader não leem `var()`, e bibliotecas de gráfico também falham com oklch (no kit do /admin, em 02/12/2026, o visualMap do ECharts pintou de preto as cores de tema em oklch). O gerador converte os tokens oklch para hex no Node (`oklchToHex`).

### UML que se mexe

23. Escolha o diagrama pela pergunta de quem assiste com `umlForQuestion`, entre os 14 tipos da UML 2.5. Os mais usados em demonstração são sequência (quem chama quem e em que ordem), máquina de estados (em que etapa cada um está), atividade (passo a passo com divisão e espera conjunta), componentes (por onde passam os pacotes) e implantação (onde cada peça roda).
24. A sequência nasce dos eventos de uma tarefa real: `sequenceFromWork` traduz as transições em mensagens, e `sequenceTimeline` calcula as barras de ativação aninhadas, as mensagens assíncronas e os retornos. A seta nova anda da linha de vida de origem até a de destino em cerca de 450 ms e as anteriores esmaecem. A reprovação aparece em vermelho e volta ao agente.
25. A máquina de estados da frota mostra quantos agentes estão em cada estado e acende a transição a cada passagem. `stateMachineCheck` confere antes da cena: estado inalcançável, estado sem saída e evento que leva a dois destinos.

### Roteiro em cinco atos

26. `keynoteActs` divide a demonstração em monta a arquitetura, liga o fluxo, escala a frota, falha e recupera, e prova com número, cada ato entre 6 e 20 s. Sem o ato de falha, a cena ensina que agente acerta sempre.
27. O número do último ato vem da própria simulação, com a fonte ao lado. Depois dos atos, a cena entra em operação contínua: a simulação segue e nada se repete em laço.
28. Durante a falha, o resto da cena esmaece e a ferramenta lenta fica vermelha; o olho vai para onde a história está.
29. A página ganha uma narrativa com visual fixo: cinco blocos de texto, um por ato, rolam ao lado de um monitor preso na tela que espelha a arquitetura ao vivo (um `drawImage` do canvas da cena por quadro, sem segundo desenho). O bloco que cruza o meio da tela leva a demonstração ao ato dele, então ler e assistir andam juntos. No celular o monitor fica no alto e recorta em volta da frota, porque a arquitetura inteira, reduzida a 40% da altura, vira textura.
30. A troca de ato usa View Transitions só na narração e na legenda do monitor (`:root { view-transition-name: none }`): sem isso, o navegador congela a página inteira numa imagem durante a transição e os canvas param por meio segundo.

### Gêmeo digital em 3D

31. Quando a pergunta é espacial (armazém, fábrica, datacenter), a mesma simulação move robôs num armazém em Three.js 0.187: docas de entrada, torre do orquestrador, pátio da frota, estantes das ferramentas e portal de verificação, na mesma ordem da cena 2D. Cada robô vai para o lugar que a etapa pede (estante ao chamar ferramenta, portal ao verificar, vaga ao entregar) com velocidade limitada, sem teleporte, e leva a caixa da estante até voltar à vaga.
32. Robôs, visores e caixas são três `InstancedMesh` com cor por instância: uma chamada de desenho por tipo, até para 2.000 robôs. Com 480 robôs, a cena medida em 02/12/2026 usou 80 chamadas de desenho e 24 mil triângulos no tier base, a 58 a 60 quadros por segundo.
33. O Three.js desce só depois do botão, por import map com integridade (SRI), e o import map também remapeia o `three.core.js` que o `three.module.min.js` importa para o `three.core.min.js`: sem isso, o download sai de 196 kB para 380 kB comprimidos. Antes do clique, um pôster isométrico em SVG mostra o mesmo armazém sem custo, e fica no lugar se a rede ou o WebGL faltarem.
34. Tier base sem sombras e com densidade 1,5; o vitrine liga sombras (`PCFShadowMap`; o `PCFSoftShadowMap` saiu na 0.187) e densidade 2 depois de 2 s acima de 57 quadros por segundo, e volta ao base abaixo de 45. Rótulos em HTML projetados da cena; o mais próximo da câmera vence e o que colidiria esmaece até a órbita liberar o espaço.

### Levar a cena para um app React

35. `node src/cli.mjs sistema-vivo --modulo src/sistema-vivo/sistema-vivo.mjs` gera um módulo ES de cerca de 200 KB com tipagens (`.d.mts`): `marcacao(espec, { partes })`, o CSS escopado (`cssSistemaVivoEscopado`) e `montarSistemaVivo(raiz, { espec, pixi, three })`, que devolve `destruir()`. A receita `receitas/imersivo/SistemaVivo.tsx` é o componente: injeta o CSS uma vez por `adoptedStyleSheets`, monta no `useEffect` e destrói na limpeza.
36. O CSS do app vem todo dentro de `@scope (.sistema-vivo)`: `html`, `body` e `:root` viram `:scope`, a barra de controles deixa de grudar no topo (não cobre o cabeçalho do app) e as View Transitions ficam só na página, porque no app capturariam a raiz do host. Os `@keyframes` levam o prefixo `sv-`.
37. `destruir()` para o laço de quadros, desliga os nove observadores, remove os ouvintes da `window` (por `AbortController`), perde os contextos WebGL do fluxo e do gêmeo e destrói o PixiJS. No teste de 02/12/2026 (Vite 8.3, React 19.3 com StrictMode), três ciclos de desmontar e montar deixaram 0 canvas depois de cada desmontagem e o host a 61 quadros por segundo.
38. PixiJS e Three.js vêm do app (`pixi` com o módulo, `three` com uma função que importa), para o módulo não importar nada que o bundler precise resolver. Com `pixi` e mais de 3.000 robôs, a frota vai para um `ParticleContainer` com um glifo branco tingido por estado; o clique continua pela conta da grade. Medido no app de teste: 9.000 robôs, 623 pacotes e 192 mil pontos de dados a 60 quadros por segundo, 6,5 ms de trabalho por quadro.
39. A simulação passou a achar o próximo agente a terminar por uma fila de prioridade (heap com remoção preguiçosa), com desempate pelo menor índice: as métricas saíram idênticas às da varredura, e o passo de 1/60 s caiu de 44,5 ms para 2,9 ms com 20.000 agentes (10.000: de 7,4 para 1,3 ms).

### Editor da cena e download no artefato

40. A seção "Monte a cena do seu sistema" é um editor: título, frota, entradas, ferramentas (com a que fica lenta no ato de falha), integrações com monograma ou `si:slug` e marcos do roadmap. `especDoEditor` (função pura em `src/sistema-vivo/marcacao.mjs`) limpa os nomes, gera ids sem acento e sem repetição, limita as listas ao que a cena desenha bem (6 entradas, 8 ferramentas, 24 integrações, 8 trimestres de até 3 marcos, frota até 2.000 na página) e devolve avisos em português. O JSON ao lado é o mesmo que `--espec` aceita.
41. "Aplicar na cena" chama o `destruir()` da cena em uso, reconstrói as partes da página com canvas novos e monta de novo com o sistema editado. Todo ouvinte da cena entra com o sinal do `AbortController`; sem isso, cada remontagem dobraria a ação dos botões. Duas trocas de ato seguidas usam View Transition uma de cada vez e tratam as promessas da que foi pulada.
42. No visualizador de artefatos do Claude, a página não pode iniciar download. O vídeo gravado e o JSON saem pela capacidade `downloads` (`claude.use('downloads')`, depois `save({ filename, data })` com o Blob), declarada no artefato; a pessoa confirma ou recusa. Fora do artefato (arquivo aberto do disco ou dentro de um app) a mesma página usa o link comum de download.
43. Ícones com vários traços: cada elemento do Lucide começa com um `m` minúsculo que só vale como posição absoluta no início de um caminho próprio. Ao juntar os traços num caminho só, o `m` inicial vira `M` e as coordenadas seguintes ganham um `l` relativo (`m15 9-6 6` vira `M15 9l-6 6`); trocar só a letra desenha a segunda parte fora do quadro. `scripts/extrair-icones-lucide.mjs` faz a conversão, e um teste crava o `circle-x` e a `search`.

### Gravação e prova

44. A gravação compõe todos os canvas do palco num só e grava 10 s com `captureStream(30)` e `MediaRecorder`, escolhendo o codec por `isTypeSupported` (MP4 com H.264 primeiro, depois AV1, VP9 e VP8).
45. A prova da cena tem três partes: o medidor de quadros dentro da própria cena (55 quadros por segundo ou mais com a frota no tamanho mostrado), as capturas de topo, meio e fim em 390 e 1440 px lidas antes do PR e o vídeo de 10 s com o formato e o peso anotados.

## Gramática de demonstração

`GRAMATICA_DE_DEMO` guarda os oito padrões que aparecem em roadmaps e demonstrações de plataforma. `livingSystemPlan` escolhe os padrões pelos sinais do pedido.

| Padrão | Quando usar | Armadilha |
|---|---|---|
| Montagem em camadas | explicar uma arquitetura nova | tudo aparecer de uma vez, sem ordem de leitura |
| Hub e raios | mostrar integrações em volta da plataforma | logos de tamanhos desiguais competindo com o dado |
| Frota trabalhando | provar trabalho simultâneo e contínuo | todos piscando juntos ou fila reta de tarefas paralelas |
| Gêmeo digital | pergunta espacial: fábrica, armazém, datacenter | filme de robô sem dado nem estado |
| Roadmap com linha do agora | mostrar o entregue, o em curso e o que vem | roadmap parado, com datas sem estado |
| Sala de controle | dar a sensação de operação com números | número inventado sem rótulo |
| Zoom semântico | ir do sistema inteiro ao detalhe de um agente | encolher tudo até virar pó ilegível |
| Antes e depois | provar ganho de paralelismo ou automação | comparar números de execuções diferentes |

## Como usar o gerador

Quem só precisa da cena pode parar aqui. Copie `src/sistema-vivo/demo.json`, troque entradas, núcleo, ferramentas, integrações e marcos do roadmap pelos do sistema que vai aparecer e rode:

```bash
node src/cli.mjs sistema-vivo "frota de 800 agentes com UML e 20 integrações"
node src/cli.mjs sistema-vivo --espec meu-sistema.json --html saida/meu-sistema.html
```

O primeiro comando devolve o plano: padrões, contagem de elementos, camada de cada grupo, simulação, laços, atos e critérios. O segundo grava um HTML de cerca de 250 KB que abre sem internet, com os algoritmos deste repositório embutidos, os ícones usados e as fontes Geist. Confira no canto da cena a linha de quadros por segundo e, na seção "Quanto cada tecnologia de desenho aguenta", a carga de cada grupo contra a capacidade medida.

Para levar a cena a um produto em React, mantenha as mesmas funções e troque só o desenho: a frota e os pacotes num `<canvas>` controlado por `useEffect`, o fluxo de dados no mesmo shader e, acima de 3.000 sprites com clique por elemento, PixiJS 8.23 com `@pixi/react` 9.0. Editor de fluxo em que a pessoa arrasta nós continua em React Flow com o ELK (`flowLayout`).

## Reproduzir uma execução entre agentes

Use `node src/cli.mjs fluxo-agentico --espec execucao.json --html saida/execucao.html` para acompanhar quem produz cada entrega e quando outro agente pode usá-la. Omita `--espec` para abrir o exemplo do boletim de vendas. A reprodução permite pausar, escolher o ritmo, saltar entre eventos, arrastar o relógio e clicar numa tentativa para ver seu desfecho. [Exemplo completo em JSON](../../receitas/imersivo/fluxo-agentico.json)

Cada etapa tem `id` único, `nome`, `agente`, `dependeDe` (IDs das etapas que fornecem suas entradas), `tentativas` e um texto opcional de `entrega`. A ordem de declaração é livre. Todas as durações e horários são números inteiros em milissegundos.

| Origem | O que informar | Como o tempo é calculado |
|---|---|---|
| `simulado` (padrão) | Em cada tentativa, `duracaoMs`, `esperaMs` opcional antes de começar e `resultado` (`sucesso` por padrão ou `falha`). | A etapa fica disponível após o sucesso de todas as dependências. Ramos independentes podem começar juntos. O modelo admite capacidade para todos os ramos disponíveis. |
| `registrado` | `inicioMs`, `fimMs` e `resultado` de cada tentativa, relativos ao mesmo instante zero. `fonte` identifica o registro. | A reprodução conserva os intervalos informados, inclusive o tempo entre ficar disponível e começar. Use um registro encerrado. Etapas impedidas por falha de outra etapa têm `tentativas: []`. |

Uma falha seguida de outra tentativa mantém os dependentes à espera. Se a última tentativa falhar, só seus descendentes ficam bloqueados, a partir do instante em que a dependência se perdeu. `detalhe` na tentativa explica o ocorrido. No boletim, avance até **4 s** para ver a consulta expirar e até **9 s** para ver a redação receber as duas entregas. Ao voltar no tempo, as barras, o texto e a contagem retornam ao mesmo estado.

`agentFlowTimeline` ordena o grafo sem recursão, compila os intervalos e calcula o pico de tentativas simultâneas. Término e início no mesmo instante contam como uma passagem. Em simulações concluídas com sucesso, `caminhoCritico` aponta uma cadeia de dependências que determina a duração, incluindo as esperas configuradas. Em caso de empate, uma das cadeias aparece. `agentFlowFrame(plano, instanteMs)` consulta a posição por busca binária e devolve o estado de cada etapa. `node src/cli.mjs fluxo-agentico --espec execucao.json --json` expõe a cronologia para outras interfaces.

A camada `fluxos-agenticos` incorpora a fonte, os ícones, os dados e o reprodutor em um HTML. O Node prepara as raias, as conexões e o roteiro. No navegador, o mesmo relógio move o cursor da cronologia e os sinais de entrega no mapa em Canvas 2D. A reprodução conserva sua posição ao trocar de vista ou ocultar a aba. [Relógio de animação no MDN](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/requestAnimationFrame) · [Visibilidade da página no MDN](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)

### Dirigir o mapa e os capítulos

O **Circuito** organiza cada etapa depois de suas dependências. No celular, lê-se de cima para baixo. A **Órbita** aproxima o olhar do agente com mais conexões. Na direção automática, o gerador abre em órbita quando uma etapa reúne ou distribui ao menos três entregas e o percurso tem até quatro níveis. Os demais fluxos abrem em circuito. A **Cronologia** permite ler a duração exata de qualquer tentativa.

A altura do gráfico sob o controle de tempo mostra quantas tentativas estão em execução em cada intervalo. Toque em um degrau para ver as etapas daquele instante. No mapa, `agentFlowRoute` desvia o sinal de entrega de agentes que não participam daquela ligação. O contorno de cada etapa em execução acompanha o progresso da tentativa.

Para gravar uma direção na especificação, acrescente `"direcao": { "cena": "auto", "semente": 47 }`. A opção `--cena` do CLI tem precedência. A semente é um inteiro de 0 a 4294967295. Ela dirige a paleta e a posição dos agentes na órbita. Os tempos vêm das tentativas.

Para dar um símbolo a uma atividade, use `icones` dentro de `direcao`, com o ID da etapa como chave. Na exposição, `"icones": { "som": "headset", "imagem": "eye", "arquivo": "book-open" }` distingue as três frentes. O HTML incorpora apenas os símbolos usados na cena. [Ícones disponíveis no kit do projeto](../../src/sistema-vivo/icones-lucide.json)

`agentFlowStoryboard` encontra o primeiro pico de simultaneidade, uma falha e sua retomada quando houver, a primeira junção iniciada e o desfecho. Fatos no mesmo instante compartilham um capítulo. `agentFlowMap` projeta até sete etapas em torno do foco e exibe as dependências presentes nesse recorte. Em execuções maiores, escolha uma etapa na cronologia para inspecionar outra parte da rede.

```sh
node src/cli.mjs fluxo-agentico --espec receitas/imersivo/fluxo-curadoria.json --roteiro
node src/cli.mjs fluxo-agentico --espec execucao.json --cena orbita --semente 47 --html saida/execucao.html
```

Para conferir o movimento, rode `node src/cli.mjs tela saida/execucao.html` durante a reprodução. Na mesma janela de um segundo que mede os quadros, a captura acompanha até 64 elementos visíveis que já têm transformação aplicada diretamente por estilo ou por atributo SVG. `amostraDeMovimento` informa quantos foram observados e quantos mudaram. Nas capturas rápidas que pulam essa janela, o valor é `null`.

## Critérios de aceite

- Cada número da tela vem da simulação ou de fonte com data e carrega o rótulo medido ou cenário ilustrativo.
- Nenhum par de laços pisca junto e o laço mestre fecha sem salto.
- A reprovação aparece e volta ao planejamento antes da entrega.
- Quadro médio dentro do orçamento com a frota no tamanho pedido, conferido no medidor da própria cena.
- O zoom semântico troca o desenho pelo tamanho na tela, sem texto abaixo de 10 px.
- Logos com tamanho óptico igual e monocromáticos quando são seis ou mais.

## Fontes

- Medição de 02/12/2026: `pesquisa/2026-12-sistemas-vivos/medicao-camadas-de-desenho.json` e o laboratório reproduzível em `receitas/imersivo/lab-sistema-vivo.md`.
- Versões conferidas no registro npm em 02/12/2026: pixi.js 8.23.0, @pixi/react 9.0.0, simple-icons 16.39.0, mermaid 12.4.1, @xyflow/react 13.0.3 (a 12.12 segue na stack até a 13 sair da observação), lucide-static 1.86.0, gsap 3.15.1, three 0.187.0, animejs 5.0.0 (major de 01/12/2026, em observação).
- Lei de Little: John D. C. Little, "A Proof for the Queuing Formula: L = λW", Operations Research 9(3), 1961.
- UML 2.5.1, Object Management Group, dezembro de 2017: 14 tipos de diagrama em três famílias (estrutura, comportamento e interação).
