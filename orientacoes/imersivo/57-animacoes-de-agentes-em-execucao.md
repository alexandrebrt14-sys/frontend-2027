# Animações de agentes em execução: os oito momentos de uma tarefa e como cada um se move

Fonte: pesquisa documental em 16/12/2026, filtrada pelo gosto do dono em `estilo-aprovado.md`.

## Essência

Este guia diz como mostrar, em movimento, o que um agente de IA está fazendo em cada momento de uma tarefa: receber o trabalho, pensar, usar uma ferramenta, esperar, errar e corrigir, entregar, render em volume e parar para uma pessoa decidir. Para cada um dos oito momentos há o que aparece na tela, como se move, como se desenha por código, um produto do mercado que já mostra isso, com link e data, e a versão no gosto do Alexandre. A peça sai desenhada por código (Canvas 2D, SVG e, quando a quantidade pede, WebGL) e gravada quadro a quadro para as redes; modelo que gera imagem fica de fora.

O guia 55 continua dono da escala: quantos elementos cada tecnologia de desenho aguenta e a simulação que move a frota. O guia 15 continua dono dos laboratórios de orquestrador, raias e gravação. Este guarda a gramática visual de cada estado, e a escolha de qual estado vale uma peça.

Pense na cozinha de um restaurante cheio. O chef reparte as comandas, cada cozinheiro trabalha na sua estação, a comanda volta quando o prato sai errado e a pilha de pratos prontos cresce no passe. Quem olha a cozinha por dez segundos entende quem manda, quem trabalha, o que deu errado e quanto saiu. A comparação deixa de valer quando o assunto é a escala: nenhuma cozinha tem mil cozinheiros, e aí a cena passa a contar pela quantidade, como no guia 55.

Exemplo hipotético, usado do começo ao fim: uma loja online pequena recebe 240 pedidos numa manhã, e uma frota de agentes confere valor, endereço e repetição antes de somar o faturamento. O pedido 104 veio duas vezes, a conferência pega e só um entra na soma, como na peça da linha de produção que o Alexandre aprovou.

## O que o mercado ensinou

A pesquisa de 16/12/2026 olhou documentação e notas de versão de produtos de agentes (Cursor, Claude Code, Codex, Devin, Jules, Replit, Manus, n8n, LangGraph, Langfuse, OpenAI Agents SDK, AI Elements da Vercel, GitHub Copilot e Antigravity). Quase nenhuma fonte descreve a animação em si; o movimento abaixo foi deduzido dos componentes e das telas oficiais. Cinco achados mudam o desenho das nossas peças.

1. **Ninguém mostra o trabalho se dividindo e se juntando.** Os produtos mostram a frota como mosaico de janelas, um painel por agente, ou como rastro depois que tudo terminou. A cena em que o lote se reparte, os agentes trabalham ao mesmo tempo e o resultado volta a um lugar só, com o erro pego no caminho, fica livre para as peças da casa.
2. **O padrão que mais se repete é abrir enquanto trabalha e recolher ao terminar.** O passo ativo cresce e acende; o concluído assenta numa linha com a marca e a duração. Na cena isométrica, o bloco ativo sobe alguns pixels e o feito desce para a pilha, e assim dezenas de passos cabem com pouca coisa na tela.
3. **Nos produtos, cada estado ganha uma cor, e numa peça isso vira arco-íris.** O componente de ferramenta da Vercel tem sete selos de estado, cada um com ícone e rótulo próprios, e a linha do tempo do Langfuse pinta cada tipo de passo de uma cor desde a nota de versão de 28/08/2026. Para o Alexandre, bastam cinco estados marcados pela forma (contorno para o que espera a vez, preenchimento neutro com marca para o feito, o laranja para o que está em foco ou deu erro) e o resto em tinta e cinza.
4. **A espera é o estado pior desenhado do mercado.** Quase todo produto mostra um indicador girando, sem dizer quem espera quem. Mostrar a dependência (a ferramenta lenta, a pessoa que ainda não respondeu) dá à peça uma informação que nenhum painel dá.
5. **Gravar quadro a quadro sem perda já é caminho curto.** A página desenha qualquer instante por uma função, o Playwright pede os instantes em ordem e o ffmpeg codifica; o motor do curso faz isso hoje. O Remotion passa a ser pago acima de três pessoas na empresa, e Theatre.js e Motion Canvas pararam de evoluir.

## Regras que valem para os oito momentos

1. **Uma peça, um momento.** O catálogo abaixo serve de cardápio. Uma peça para redes mostra um momento, no máximo dois encadeados (erro seguido da entrega, por exemplo), e um número. A cena que mostra os oito de uma vez vira painel de desenvolvedor, e o Alexandre recusou duas peças por excesso de informação em 16/12/2026 (o cartaz com lista de etapas e a prancha com réguas e placas).
2. **O estado aparece pela forma e pelo movimento; a cor viva fica com o que muda a conclusão.** Produtos e skills de movimento costumam dar uma cor a cada estado; a skill da LottieFiles, por exemplo, pede verde para sucesso e vermelho para erro. Nas peças dele, tudo fica em tinta, cinza e branco, e o laranja `#E8590C` marca uma coisa só: o erro pego, a tarefa que fecha o lote ou o agente em foco. O erro sai em laranja, com a nuvem de revisão aprovada na linha de produção, e nunca em vermelho. As cores por estado de `ESTADOS_DE_TRABALHO` (guia 55) continuam valendo nas páginas de demonstração; numa peça dele, troque-as por movimento e ícone.
3. **Um relógio só.** Cada elemento é calculado a partir do instante `t`, por uma função sem memória (`desenhar(t)`), e nada se acumula de um quadro para o outro. É isso que deixa gravar quadro a quadro, pular para qualquer instante e fechar o laço sem salto. A história vem de uma lista de acontecimentos com instante e duração, como a de `acontecimentos.mjs` do motor do curso, ou da simulação com semente de `stepWork` (guia 55).
4. **Durações de partida.** Balão entra crescendo a partir do rabicho em 150 a 250 ms, e seta se desenha em 300 a 600 ms, como pede `estilo-aprovado.md`. Cartão de tarefa viaja de 500 a 900 ms, conforme a distância, com aceleração e frenagem suaves. Os números seguintes vêm da skill `motion-design` da LottieFiles (licença MIT, commit 4cc6b0d, de 17/11/2026), no perfil que ela chama de premium, com a curva `cubic-bezier(0.4, 0, 0.2, 1)` e nenhum excesso depois do ponto: a marca de concluído se desenha em cerca de 150 ms, começando 100 ms depois de o cartão pousar; o tremor de erro faz duas ou três oscilações que diminuem, em 300 a 400 ms, com poucos pixels de amplitude para o tamanho do objeto; quem espera respira com a escala entre 0,98 e 1,02 num período de 3 s; a saída leva de 65% a 75% do tempo da entrada. A cena inteira dura de 12 a 18 s.
5. **Nada para.** Enquanto um agente espera ou uma pessoa decide, o resto da frota continua trabalhando, e no fim algo discreto segue andando. A repetição emenda no primeiro quadro.
6. **Texto contado.** No máximo quatro textos dentro da cena além do título e da frase de apoio; rótulo de até três palavras; balão de até oito. O rótulo fica pelo menos 0,8 s na tela, e a frase, cerca de 0,3 s por palavra depois de inteira; quando o texto não cabe no tempo, corte palavras em vez de acelerar (regra da skill `system-diagram-animation`, licença MIT, commit 1aba2ac, de 15/10/2026). Registro que rola na tela, JSON aberto e lista de passos com mais de cinco linhas ficam de fora: são a cara de painel de desenvolvedor que a peça quer evitar.
7. **Um foco por vez.** O olho segue uma coisa só. A cada instante, um movimento principal faz o gesto grande, e no máximo dois ou três elementos estão em ação; a frota em volta continua com amplitude baixa, como fundo. É o orçamento de atenção da skill da LottieFiles e o mesmo princípio do guia 55, em que só um laço de foco fala por vez.

## Os oito momentos

Cada momento traz cinco partes: o que mostrar, o movimento, a técnica de desenho, um exemplo de mercado com link e data, e como fica no gosto do Alexandre. Quem só vai desenhar uma peça lê o momento dela e as regras acima.

### 1. Orquestrador e frota

- **O que mostrar:** quem divide o trabalho, quantos trabalham ao mesmo tempo e para onde vai o que fica pronto. Na loja, o orquestrador recebe o lote da manhã e reparte os pedidos entre 12 agentes.
- **Movimento:** cartões saem do orquestrador em leque pelos conectores, um de cada vez e com fases desencontradas (razão áurea, `liveLoopPlan`), e voltam em fluxo contínuo para a pilha de feitos. Quando o lote cresce, o ritmo acelera aos poucos; nenhum agente fica parado por mais de 2 s.
- **Técnica:** Canvas 2D em projeção isométrica, com as estações em grade (`fleetGrid`) e os conectores em ângulo reto com cantos arredondados. O cartão é uma caixa isométrica pequena que percorre a poligonal pelo comprimento do caminho. O conector se desenha antes de o primeiro cartão andar por ele, e a ponta da seta só aparece quando a linha termina; ponta adiantada flutua no vazio. Até 300 elementos em movimento, o SVG aguenta; acima, Canvas 2D; acima de 3.000, PixiJS (guia 55).
- **No mercado:** o [Cursor 2.0](https://cursor.com/changelog/2-0), de 29/10/2025, roda até oito agentes no mesmo pedido, cada um numa cópia própria do código, listados numa barra lateral; o [Cursor 3.1](https://cursor.com/changelog/3-1), de 13/04/2026, passou a mostrá-los em painéis lado a lado; a documentação de [equipes de agentes do Claude Code](https://code.claude.com/docs/en/agent-teams), lida em 16/12/2026, dá um painel de terminal a cada colega. Os três mostram a frota como mosaico de janelas, e nenhum mostra ao vivo o trabalho se dividindo e se juntando de novo. Essa cena é o espaço aberto para as peças da casa.
- **No gosto do Alexandre:** orquestrador em tinta, maior ou elevado, no alto ou no centro; de 6 a 24 agentes em estações iguais, brancos e cinza; os conectores em cinza fino. O laranja fica para o agente que pegou o erro ou para o cartão que fecha o lote. A leitura é um número, como "240 pedidos conferidos", com a vazão por minuto em linha fina.

### 2. Raciocínio

- **O que mostrar:** que o agente está pensando antes de agir e em que passo do plano ele está. Na loja: "conferir valor", "procurar repetido", "somar".
- **Movimento:** a linha de luz corre de um lado ao outro na viseira do humanoide; acima dele, uma lista de três a cinco passos em que cada um ganha a marca de concluído na sua vez. Quando o pensamento termina, a lista se recolhe numa linha só, com o tempo gasto.
- **Técnica:** lista de passos em SVG ou Canvas 2D com o texto medido antes (a letra condensada cabe em uma linha); marca de concluído como traço que se desenha pelo comprimento (`stroke-dashoffset` no SVG, `setLineDash` com deslocamento no Canvas).
- **No mercado:** os componentes [Reasoning](https://elements.ai-sdk.dev/components/reasoning), [Chain of Thought](https://elements.ai-sdk.dev/components/chain-of-thought) e [Plan](https://elements.ai-sdk.dev/components/plan) do AI Elements, da Vercel (páginas lidas em 16/12/2026), abrem o bloco de raciocínio enquanto o texto chega e o recolhem numa linha com a duração quando ele termina; os passos passam de pendente a ativo a concluído, e o concluído perde opacidade. O [modo interativo do Claude Code](https://code.claude.com/docs/en/interactive-mode) troca os verbos do indicador de trabalho e mostra até cinco tarefas da lista.
- **No gosto do Alexandre:** balão de pensamento em nuvem de contorno fino, com três bolhas decrescentes até a cabeça, e dentro um ícone de traço ou até cinco palavras. Texto corrido do raciocínio nunca aparece na peça.

### 3. Chamada de ferramenta

- **O que mostrar:** o agente pede algo a uma ferramenta (busca, planilha, banco de dados, navegador), espera a resposta e segue com ela.
- **Movimento:** o pedido sai como cartão vazado pelo conector até a estação da ferramenta; o ícone dela acende por um instante; a resposta volta como cartão cheio pelo mesmo caminho. A duração aparece como barra fina que cresce enquanto a ferramenta trabalha.
- **Técnica:** ícones Lucide desenhados com `Path2D` na grade de 24 (guia 55, itens 21 e 43), em traço de 1,5 a 2 px; estações das ferramentas como prateleiras isométricas ao lado da frota; ida e volta no mesmo conector, para o olho ligar pedido e resposta.
- **No mercado:** o componente [Tool](https://elements.ai-sdk.dev/components/tool) do AI Elements (lido em 16/12/2026) põe o nome da ferramenta num cabeçalho com um selo que avança por sete estados, entre eles Pending, Running, Completed, Error e Awaiting Approval; entrada e saída ficam recolhidas, e o erro abre sozinho. O [rastreamento do OpenAI Agents SDK](https://openai.github.io/openai-agents-python/tracing/) registra cada chamada de ferramenta como um trecho com entrada, saída, duração e situação.
- **No gosto do Alexandre:** ícones monocromáticos na tinta, com rótulo de até três palavras só na ferramenta que importa. O nome técnico da ferramenta só entra quando o público vai procurá-la.

### 4. Espera

- **O que mostrar:** o tempo em que nada parece acontecer: a resposta que demora, o modelo que ainda escreve, os pedidos que esperam a vez.
- **Movimento:** quem espera respira devagar e a viseira fica com a linha fina e apagada; os pedidos que esperam andam em degraus curtos numa esteira, sempre em frente; a resposta chega por partes, como texto que se escreve palavra a palavra.
- **Técnica:** respiração por escala periódica com período divisor do laço mestre; esteira como faixa isométrica com marcas que deslizam; texto por partes com a largura medida antes, para a linha não pular.
- **No mercado:** o [Codex](https://openai.com/index/introducing-codex/), no lançamento de 16/05/2025, avisou que cada tarefa roda num ambiente isolado e leva "entre 1 e 30 minutos", e o componente [Queue](https://elements.ai-sdk.dev/components/queue) do AI Elements mostra a contagem do que espera. No resto do mercado, a espera vira um indicador girando, sem dizer quem espera quem. Mostrar a dependência (a ferramenta lenta, a pessoa que ainda não respondeu) é o diferencial que nenhum produto entrega hoje.
- **No gosto do Alexandre:** nada de ícone de carregando nem de ampulheta girando. A espera se lê pelo tamanho do que espera e por um tempo escrito pequeno, em cinza ("34 s").

### 5. Erro e retentativa

- **O que mostrar:** a conferência pega um problema, o item volta, alguém corrige e a segunda tentativa passa. Na loja: o pedido 104 veio duas vezes, a conferência compara os dois e só um entra na soma.
- **Movimento:** o item treme em duas ou três oscilações curtas, a nuvem laranja de revisão se desenha em volta dele, um traço risca o que sai, e o cartão volta pelo conector em arco até o planejamento. A segunda passagem é mais rápida e termina com a marca de concluído.
- **Técnica:** a nuvem é um contorno de arcos sobre o retângulo do item, desenhada pelo comprimento; o risco é uma linha de 2 px que cresce da esquerda para a direita; o arco de volta é uma curva de Bézier acima dos conectores, para não cruzar o caminho de ida.
- **No mercado:** o [n8n](https://docs.n8n.io/build/understand-workflows/understand-executions/debug-executions) marca o nó que falhou e, na nova execução, refaz só os nós que não terminaram; o [LangGraph](https://docs.langchain.com/oss/python/langgraph/use-time-travel) volta a um ponto salvo e abre um ramo novo a partir dele; o [Replit Agent 3](https://replit.com/blog/introducing-agent-3-our-most-autonomous-agent-yet), de setembro de 2025, testa o app num navegador de verdade, corrige em ciclo e guarda o vídeo do teste. Páginas lidas em 16/12/2026.
- **No gosto do Alexandre:** é o momento que mais rende numa peça, porque conta o que o agente pegou. O erro fica no acento laranja e todo o resto da cena esmaece por um instante; a frase de apoio diz o que fazer com o achado ("O robô compara as duas e soma só uma").

### 6. Entrega

- **O que mostrar:** o que saiu do trabalho e onde ficou: o total somado, o relatório, a alteração pronta para revisão.
- **Movimento:** o cartão pousa na pilha de feitos, a marca de concluído se desenha e o bloco do total cresce um degrau, com o número gravado nele mudando por rolagem de dígitos. A última entrega do lote ganha o acento por um instante.
- **Técnica:** a pilha é um volume isométrico cuja altura acompanha a contagem; o número sai na letra condensada, gravado na face do bloco, como no "R$ 500,00" aprovado; a rolagem de dígitos interpola cada casa decimal pelo relógio, sem biblioteca.
- **No mercado:** o [agente de código do GitHub Copilot](https://github.blog/news-insights/product-news/github-copilot-meet-the-new-coding-agent/), de maio de 2025, abre um pedido de alteração em rascunho que vai recebendo os commits e guarda o registro da sessão; o [Antigravity](https://developers.googleblog.com/en/build-with-google-antigravity-our-new-agentic-development-platform/), do Google, de novembro de 2025, entrega a lista de tarefas, o plano, capturas de tela e a gravação do navegador como prova. A entrega chega com a prova presa a ela.
- **No gosto do Alexandre:** um número grande por peça, gravado no próprio objeto, com a legenda "Cenário ilustrativo" quando o dado for inventado.

### 7. Volume e vazão

- **O que mostrar:** quanto trabalho a frota faz e quão rápido: tarefas por minuto, total do dia, quantos agentes ao mesmo tempo.
- **Movimento:** a câmera começa no protagonista, de perto, e recua para revelar a frota inteira; o contador sobe sem parar; a vazão aparece como linha fina que se estende para a direita.
- **Técnica:** zoom semântico (`semanticZoom`, guia 55) para trocar o desenho pelo tamanho na tela: robô completo de perto, glifo de longe. Para mostrar paralelismo com duração, faixas horizontais por agente com barras de início e fim (Gantt) acima de oito agentes, como nas raias do guia 15.
- **No mercado:** o [Langfuse](https://langfuse.com/changelog/2024-06-12-timeline-view) desenha cada execução como barras sobrepostas numa linha do tempo desde 12/06/2024 e, pelas notas de versão de 13/07/2026 e 20/11/2026, ganhou um modo que agrupa repetições e uma vista para "ver o formato de um rastro grande de relance". Na sobreposição se vê o paralelismo, e a barra mais comprida aponta o gargalo sem legenda.
- **No gosto do Alexandre:** a quantidade aparece em blocos, colunas e no número escrito, como na frota isométrica aprovada. Número formado por robôs ou pixels foi recusado ("quadriculada, está confusa").

### 8. Pessoa no meio

- **O que mostrar:** o agente para e pede uma decisão a uma pessoa: aprovar um gasto, escolher entre duas saídas, confirmar antes de enviar. A pessoa decide, e o trabalho segue dali.
- **Movimento:** o agente ergue o cartão em direção à pessoa; o cartão dela fica em destaque; a pessoa inclina a cabeça, confere e marca; o cartão volta e a tarefa continua. O resto da frota não para enquanto ela decide.
- **Técnica:** pessoa e humanoide pelos desenhos da seção Personagens de `estilo-aprovado.md`; o cartão de decisão é a caixa de texto do mesmo guia, com no máximo duas opções escritas.
- **No mercado:** o [Devin 2.0](https://cognition.ai/blog/devin-2), de abril de 2025, e o [Jules](https://blog.google/technology/google-labs/jules/), do Google, de maio de 2025, mostram o plano para a pessoa editar antes de mexer no código; o componente [Tool](https://elements.ai-sdk.dev/components/tool) do AI Elements tem os estados Awaiting Approval e Denied; o [operador de navegador do Manus](https://manus.im/docs/integrations/manus-browser-operator.md) junta as abas da tarefa num grupo com o nome dela, e clicar numa aba devolve o controle à pessoa.
- **No gosto do Alexandre:** a caixa da decisão é a única no acento naquele instante; a pessoa fica em tons chapados, com rosto mínimo, e a postura conta a decisão.

## Desenhar, gravar e emendar

A técnica decide se a peça sai lisa no arquivo das redes. O caminho que já funciona na casa é o do motor do geo-visualcurso2027 (`motor/render/cena/`, na branch local `motor/cenas` em 16/12/2026, ainda fora da `main`), e as escolhas abaixo partem dele.

**Desenho.** A cena move em Canvas 2D e escreve o texto numa camada SVG por cima, para a letra sair nítida; o mesmo desenho gera o pôster em SVG para quando o vídeo não carrega. A projeção isométrica vem de `camera()` em `eixos.mjs`, com o giro de 45 graus da vista de planta, e as curvas de movimento `suave` (aceleração e frenagem do sexto grau) e `comPeso` (o braço recua antes de sair e passa um pouco do ponto antes de assentar) já estão prontas no mesmo arquivo. Cor em hex resolvido antes do desenho, porque canvas e shader não leem variável de CSS.

**Bibliotecas, pela função na cena** (versões lidas no registro npm em 16/12/2026). Quem só vai desenhar pode pular para a gravação; esta lista serve a quem escolhe a pilha.

- **GSAP** monta a sequência de movimentos e as curvas. A licença gratuita da Webflow cobre uso comercial e todos os plugins (MotionPath, DrawSVG, MorphSVG, SplitText, CustomEase); a única proibição que nos toca é usá-lo numa ferramenta sem código que concorra com o construtor de animação da Webflow. Para gravar, a linha do tempo nasce pausada e o relógio da cena chama `tl.seek(t % T)`, com período finito: com `repeat: -1`, a duração total fica enorme e o progresso perde o sentido.
- **Motion** (licença MIT) fica nas telas em React. Desde a versão 15 ele anima no compositor do navegador sempre que pode, onde o relógio controlado pelo Playwright não chega; para gravar, pause os controles e posicione o tempo à mão (`controls.pause()` e `controls.time = t`).
- **Rive** e **dotLottie** (MIT) servem a um ícone ou personagem pequeno que muda de estado, com a arte feita no editor deles. A frota desenhada por código fica fora do alcance dos dois, e o Rive pesa cerca de 3 MB entre WebAssembly e JavaScript.
- **React Flow** (MIT) fica na página em que a pessoa arrasta o fluxo; a 13.0, de 16/11/2026, quebrou compatibilidade, e o repositório ainda usa a 12. A aresta `animated` só faz o tracejado correr. No vídeo, desenhe as arestas no canvas com as posições calculadas pelo ELK (`flowLayout`, domínio diagramas).
- **PixiJS** e **Three.js** entram pela contagem do guia 55: `ParticleContainer` para centenas de milhares de glifos iguais; `InstancedMesh` com câmera ortográfica para o isométrico em 3D.
- **Ficam de fora:** Theatre.js (último commit em 14/08/2024 e editor em AGPL), Motion Canvas (só commits de documentação desde 2024), regl (WebGL 1, parado) e timecut e timesnap (abandonados em 2022). Manim Community vale para aula de matemática em Python, longe da frota isométrica.
- **Remotion** é gratuito para pessoa física e empresa de até três pessoas; acima disso, a licença custa US$ 25 por assento ao mês ou US$ 0,01 por vídeo renderizado, com mínimo de US$ 100 ao mês (preços publicados em remotion.dev, lidos em 16/12/2026), e ele exige React. Confira o número de pessoas da empresa antes de escolher. O **HyperFrames** (Apache-2.0), já instalado como skill, grava pelo mesmo princípio do motor do curso: posiciona cada quadro e proíbe relógio do sistema, `requestAnimationFrame` e temporizadores na composição. O roteiro `agent-progress-theater` dele mostra agente trabalhando em interface de produto, com indicador girando e cor de concluído; nas peças do Alexandre, troque o indicador por movimento do próprio objeto e fique com um acento só.

**Gravação quadro a quadro.** A gravação em tempo real pelo próprio navegador, que filma o canvas enquanto ele roda (guia 15, item 62), perde quadro quando a máquina engasga e sai diferente a cada vez. Para as redes, use o relógio da própria cena: o Playwright pede o instante exato (`irPara(t)`), espera o quadro ficar pronto, tira a captura e manda a imagem para o ffmpeg por um cano, sem arquivo intermediário. É o que faz `gravar.mjs` do motor do curso, com os formatos `9x16` (1080 x 1920), `4x5` (1080 x 1350), `1x1` e `16x9`:

```bash
node motor/render/cena/gravar.mjs cena-aproximacao planta 9x16 saida/frota-9x16.mp4 --fps 60 --placa
```

O `--placa` troca o codificador do processador (`libx264 -crf 19 -preset medium`) pelo da placa de vídeo (`h264_nvenc -cq 20 -preset p6`), como pede a regra da casa de usar a RTX 4060 em vídeo; os dois saem em `yuv420p` com `-movflags +faststart`, que o Instagram, o TikTok e o YouTube aceitam. Ao lado do vídeo fica um JSON com formato, quadros, duração, bytes e o hash da página gravada, que prova de que versão o arquivo saiu.

**Qualidade do arquivo final.** Para a versão que vai ao ar, dois ajustes rendem mais do que qualquer outro. O primeiro é a imagem entre o navegador e o ffmpeg em PNG, sem perda, no lugar do JPEG, que deixa franja em volta do contorno fino. O segundo são os parâmetros que o YouTube pede para H.264 (perfil High, quadro-chave a cada meio segundo, cor em BT.709), que servem também ao Instagram e ao TikTok:

```bash
# conversão de cor, igual nos dois codificadores
-vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709
# processador
-c:v libx264 -profile:v high -preset slow -crf 18 -tune animation -g 30 -movflags +faststart
# placa de vídeo
-c:v h264_nvenc -preset p7 -tune hq -rc vbr -cq 19 -b:v 0 -maxrate 20M -bufsize 40M -profile:v high -g 30 -spatial-aq 1 -movflags +faststart
```

O `-g 30` dá o quadro-chave a cada meio segundo a 60 quadros por segundo; a 30, use `-g 15`. O filtro converte a cor pela mesma tabela (BT.709) que as três marcas declaram; marcar sem converter desloca o laranja do acento. Na placa de vídeo, o `-b:v 0` libera a qualidade constante: sem ele, o teto padrão de taxa de bits passa por cima do `-cq`. A compressão de cor das redes (4:2:0) borra linha colorida de 1 px, então o traço em laranja e os conectores ativos ficam com 2 px ou mais no vídeo.

**Prova de que gravou certo.** Três leituras, nesta ordem: `ffprobe -count_frames` mostra exatamente o número de quadros pedido (duração vezes quadros por segundo); duas gravações seguidas dão o mesmo `-f framemd5`, quadro a quadro; e a diferença entre o último quadro e o primeiro tem o tamanho de um passo comum. Grave do quadro 0 ao N−1, porque o quadro N repete o primeiro. Para um botão "baixar vídeo" na própria página, o Mediabunny (licença MPL-2.0, que permite uso comercial e só pede de volta as alterações nos arquivos dele) codifica o canvas no navegador esperando cada quadro, sem a perda da gravação em tempo real.

**Laço sem emenda.** A cena tem um período mestre, por exemplo 12 s, e todo movimento que repete (respiração, varredura da viseira, esteira, ponteiro de espera) usa um período que divide o mestre, com as fases espalhadas pela razão áurea para nenhum par piscar junto (`liveLoopPlan`, guia 55). O que acontece uma vez (o erro, a entrega que fecha o lote) cabe dentro do período e devolve a cena ao estado do primeiro quadro. Contador que só sobe nunca fecha o laço: ele volta a zero na virada de um lote, como o turno que fecha a caixa, ou a peça mostra a vazão por minuto, que se repete. Sorteio sai de semente fixa por agente, nunca por quadro. Para conferir, grave dois períodos seguidos e compare o último quadro do primeiro com o primeiro do segundo.

**Vertical.** Título e fonte ficam dentro da área segura do formato (`safeArea`, domínio mídia); o protagonista fica no terço de baixo do 9:16, onde o motor do curso já põe o foco no formato vertical, e a frota preenche o meio.

## Skills de fora avaliadas

Em 16/12/2026, a pesquisa procurou skills de agente para animação e visualização nos repositórios oficiais (Anthropic, OpenAI, Remotion, HeyGen, Vercel, GreenSock, PixiJS, LottieFiles, Rive), no catálogo skills.sh e nas listas "awesome". Para instalar, a skill precisava de fonte confiável, licença que permita uso, todos os arquivos lidos antes, nenhum script na instalação, nenhuma chamada de rede ou chave escondida, nada repetido do que já está instalado e ajuda real nas cenas do Alexandre. Nenhuma passou em todos os pontos, e o que as duas melhores ensinam de útil entrou nas regras 4, 6 e 7 e no momento 1 deste guia, com crédito.

| Skill | Origem, commit e licença | Decisão e motivo |
|---|---|---|
| `motion-design` | LottieFiles/motion-design-skill, commit 4cc6b0d (17/11/2026), MIT; os 21 arquivos lidos | Não instalada; números aproveitados. Fonte confiável e sem script, mas o padrão dela para ilustração é o perfil "brincalhão", com quique, verde para sucesso, vermelho para erro, partículas e três camadas de movimento sempre: o contrário do gosto aprovado. Repete as durações e molas da skill `sistema-visual`, e sugere ligar o serviço hospedado Creator MCP quando pedem vídeo. |
| `system-diagram-animation` | PHANTOMTONYT/motion-design-skills, commit 1aba2ac (15/10/2026), MIT; o SKILL.md lido | Não instalada; três regras aproveitadas. Autor individual com um commit e 35 estrelas; repete o HyperFrames instalado; carrega o GSAP por CDN e as fontes do Google no render; usa vermelho para falha e manda segurar a cena parada, contra o movimento contínuo. |
| `pixijs` | pixijs/pixijs-skills, commit a51a3f0 (11/11/2026), MIT, oficial | Fica para quando uma cena passar de 3.000 elementos. Sem script, mas são 63 arquivos e 370 KB só na skill principal, para um volume que as peças aprovadas (dezenas de robôs) não pedem; o guia 55 já decide quando trocar de tecnologia. Leitura completa antes de instalar. |
| `animated-svg` | omkamal/animated-diagrams-skill, commit 3de812d (12/06/2026), Apache-2.0 | Recusada. O preparo roda `npm ci`, baixa o Chrome e consulta api.iconify.design; fixa o HyperFrames 0.6.91, atrás do 0.10.46 instalado; cruza com o UML animado do guia 55. |
| `session-story` e ClaudeAnimationBase | heygen-com/hyperframes-community-skills (bef7fe7) e JohnHeibel/ClaudeAnimationBase (0ac8bf2), Apache-2.0 e MIT | Recusadas. O personagem é um mascote pintado a pincel; a `session-story` lê as sessões em `~/.claude/projects` e `~/.codex/sessions` e pode mandar quadros ao Gemini quando a chave existe. O texto sobre tempo do guia de animação (uma leitura por vez) vale como leitura. |
| `text-to-lottie` | diffusionstudio/lottie (f7d4f9f), MIT | Recusada. Exige o tocador do próprio repositório com servidor local; o caminho de gravação da casa é o canvas. |
| `gsap-skills` | greensock/gsap-skills, MIT, oficial | Recusada. Repete a `sistema-visual` e a `hyperframes-animation` e não trata de gravação. |
| `p5js`, `manim-video` e `manim_skill` | NousResearch/hermes-agent e adithya-s-k/manim_skill, MIT (parte do segundo em CC BY-NC-SA) | Recusadas. p5 e Manim ficam fora da pilha; parte do segundo proíbe uso comercial e o repositório está parado desde 23/01/2026. |

Para conferir uma skill nova no futuro, comece pelo tamanho e pela lista de arquivos (`gh api repos/<dono>/<repo>/git/trees/<commit>?recursive=1`), baixe o pacote do commit numa pasta nova e vazia e leia tudo antes de copiar para `~/.claude/skills`; o Codex enxerga a mesma skill por um atalho em `~/.agents/skills`.

## Antes de mostrar ao Alexandre

As seis perguntas de `estilo-aprovado.md` continuam valendo. Para cena de agente, some quatro, todas de sim ou não, olhando o vídeo gravado:

1. Com o texto coberto, menos o título, dá para dizer qual momento a cena mostra (pensando, usando ferramenta, esperando, errando, entregando)?
2. Quando a tarefa erra, a cena mostra a volta e a segunda tentativa antes da entrega?
3. O último quadro do arquivo emenda no primeiro sem salto, e nada fica parado por mais de 2 s?
4. O laranja aparece em um lugar só por vez, e ele marca o que muda a conclusão?

Um "não" volta ao desenho. A prova de fluidez é o arquivo gravado pelo relógio da cena, a 60 quadros por segundo, conferido em três quadros (começo, meio e fim) e na passagem do fim para o começo.

## Fontes

- Gosto do dono: `skills/direcao-de-arte/estilo-aprovado.md` e as imagens de `referencias/`, de 16/12/2026.
- Produtos, páginas oficiais lidas em 16/12/2026: Cursor (notas de versão 2.0, de 29/10/2025, e 3.1, de 13/04/2026); Claude Code (equipes de agentes e modo interativo, em code.claude.com); OpenAI (lançamento do Codex, 16/05/2025, e rastreamento do Agents SDK); AI Elements da Vercel (Reasoning, Chain of Thought, Plan, Queue e Tool, em elements.ai-sdk.dev); n8n (depuração de execuções); LangGraph (volta no tempo); Langfuse (notas de versão de 12/06/2024, 13/07/2026, 28/08/2026 e 20/11/2026); Replit Agent 3 (setembro de 2025); GitHub Copilot coding agent (maio de 2025); Google Antigravity (novembro de 2025) e Jules (maio de 2025); Devin 2.0 (abril de 2025); Manus Browser Operator.
- Versões e licenças no registro npm, 16/12/2026: gsap 3.15.1, motion 15.0.3, @rive-app/canvas 2.60.0, @lottiefiles/dotlottie-web 0.84.0, @xyflow/react 13.1.0, pixi.js 8.23.0, three 0.187.0, mediabunny 1.66.8 (MPL-2.0), remotion 4.0.550, playwright 1.66.0, hyperframes 0.10.46. Licença do GSAP em gsap.com/licensing; preços do Remotion em remotion.dev/docs/license/pricing; recomendação de envio do YouTube em support.google.com/youtube/answer/1722171.
- Motor do geo-visualcurso2027: `motor/render/cena/` (`eixos.mjs`, `acontecimentos.mjs`, `tomada.mjs`, `gravar.mjs`, `provar.mjs`), branch local `motor/cenas`, commit 33722e2 de 16/12/2026 para `gravar.mjs`.
- Skills avaliadas: os commits e licenças da tabela acima, lidos pela API do GitHub em 16/12/2026.
