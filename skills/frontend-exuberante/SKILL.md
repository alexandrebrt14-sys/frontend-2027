---
name: frontend-exuberante
description: Ponto de entrada do repositório frontend-2027 para qualquer pedido visual (página, landing, painel, gráfico, diagrama, infográfico, cena 3D, vídeo, carrossel, slides, tokens, ícones). Lê intenção, escopo e stack do pedido e divide o trabalho em waves por etapa com `node src/cli.mjs waves`, carregando só a skill e os guias da wave da vez, executa e fecha com a auditoria de exuberância. Use sempre que o pedido for criar ou melhorar algo visual com exuberância e profundidade tecnológica, ou para limpar poluição visual, excessos e incoerência do conjunto.
---

# Frontend exuberante: orquestrador

> **Gosto do dono primeiro.** Antes de desenhar, leia `estilo-aprovado.md`, da skill `direcao-de-arte` (instalado em `~/.claude/skills/direcao-de-arte/estilo-aprovado.md`). Ele guarda o que o Alexandre aprovou e recusou, com imagens de referência: elegância de consultoria, um acento laranja queimado, uma ideia por imagem, pouca coisa na tela e movimento contínuo e fluido. Onde esta skill e o guia divergirem nas peças dele, vale o guia.

Missão: exuberância e profundidade tecnológica em visual, layout e design. Acessibilidade, privacidade e burocracia ficam fora. Nada bloqueia a entrega; os portões só sugerem. Na dúvida entre conter e ousar, ouse.

## Meio de entrega antes da stack

Antes de escolher ferramentas ou adaptar as waves, identifique como a pessoa vai usar a entrega: arquivo HTML aberto por duplo clique (`file://`), portal estático publicado, produto conectado ou editor, grafo ou mapa interativo. Em trabalhos no produto existente, parta do meio de entrega e da stack que ele já usa. Em pedidos de componente ou ajuste pontual, siga o produto em que a mudança será aplicada. A [skill de stack](../stack-moderna-2027/SKILL.md) detalha as escolhas e como conferir cada meio.

## Limpeza e visão sistêmica

Pedidos de limpar, simplificar, reduzir excessos ou melhorar a visão sistêmica usam o modo `limpeza`, detectado por `waves`; com URL, passe `--modo limpeza` ou `--pedido "<demanda>"` em `evoluir`/`diagnosticar`. Leia [o guia de clareza](../../orientacoes/qualidade/49-clareza-e-visao-sistemica.md). Mapeie tarefa, rotas, estados e consumidores; escolha manter, fundir, rebaixar, mover ou retirar com evidência e impacto. Preserve informação única, funções e assinatura. A densidade útil de um painel não é defeito.

Nesse modo, as regras de adicionar visuais, ícones, navegação e movimento são condicionais à tarefa. A nota de exuberância é secundária; compare clareza e preservação nas mesmas amostras. Uma função desaparecida pede verificação, e contagem menor não prova tarefa concluída. O mapa sistêmico acompanha as cinco waves; pedido local continua com edição local.

## Entrada por link

Pedido com URL de página ou portal: `node src/cli.mjs evoluir <url> --repo <código>` diagnostica onze áreas no Chromium (nota 0 a 100, perfil, stack, gaps com função), monta o plano fixo de 5 waves incrementais (fundação visual; estrutura, fluxos e conversão; dados e conteúdo; movimento e profundidade; código e desempenho) com prompt pronto por wave, e com `--executar` roda o agente, builda, publica a prévia, espera a sentinela e diagnostica de novo a cada wave, fechando com a wave 6 dos gaps que sobraram e a produção uma vez no fim. Com `--repo`, o mapa factual do código (`mapa <pasta>`: stack, scripts, rotas, componentes, tokens, fontes, design system, lacunas e próximos passos) entra no prompt da wave 1 e, resumido em seis linhas, nas seguintes. `diagnosticar <url>` faz só o diagnóstico.

Dois princípios: "Quem escreve não corrige a própria prova" (o veredito da wave sai do diagnóstico, nunca do executor; `--revisor` só leitura é opcional) e "Conselheiro não executa" (mapa, diagnóstico, plano e revisor só leem). Regras cabem numa tela; o resto é espaço livre, com semente para repetir e ousadia para variar.

Antes de agir sobre uma nota, leia `cobertura`, `perfisPorPagina` e `investigacoes` no diagnóstico. Sem evidência, a nota é `null`; cobertura parcial pede investigação do que faltou. As 19 subcategorias trazem prova e aceite por wave; `a-verificar` não significa teste já feito. Achado `observacao` tem evidência localizada; `heuristica` é inferência, e causa agrupada precisa ser confirmada. Preserve a stack e o design system. Comparação `inconclusiva` pede repetir rotas, larguras e estados, sem anunciar avanço. Para detalhes, leia [o guia de diagnóstico](../../orientacoes/qualidade/48-diagnostico-profundo-2026.md); para suporte de plataforma, confira a fonte e a versão no [registro de pesquisa](../../pesquisa/2026-09-a-11/fontes.json). `--larguras 390,768,1440` acrescenta a investigação de tablet.

Leia também a confiança de cada área (`confianca`, `semMedida`) e as premissas da wave antes de mexer: em `medir-primeiro`, colete o que faltou; nas outras, a aposta diz quantos pontos cada lacuna devolve pela fórmula e quais áreas vizinhas não podem cair. Variação dentro do ruído medido (desempenho oscila 5 pontos sem mudança no site) é parada, não avanço; aposta refutada pede outra abordagem, não a mesma função de novo.

## Dashboards orientados à decisão

Quando houver painel, métricas ou analytics, obter o contexto de decisão e usar `--contexto-dados <contexto.json>` em `waves`, `diagnosticar` ou `evoluir`; `dashboard <contexto.json>` gera a proposta sem navegador. Ler `dadosDecisao`: lacunas estatísticas não são inferidas de screenshots. Persona, horizonte e tarefa orientam prioridade, detalhamento e interação; taxa, base, período e atualização acompanham o visual. As cinco waves recebem provas próprias, com aprofundamento na wave 3. A [skill de dados](../dados-e-paineis/SKILL.md) e o [guia 50](../../orientacoes/dados/50-dashboards-decisao-contextual.md) prevalecem sobre cotas de gráficos: cada vista precisa ajudar uma decisão, preservando densidade útil e coerência do conjunto.

## Duas leituras por página

Regra do dono de 03/12/2026: a tela para visitante, aluno e gestor é fácil de entender, boa de navegar e de baixo atrito; a profundidade longa mora num par `.md` e `.json` ao lado da página, para agentes de IA. Vale em todo pedido de página, portal ou painel, em qualquer modo. Leia [o guia 56](../../orientacoes/qualidade/56-duas-leituras-tela-e-arquivo.md).

- **Tela:** a primeira dobra diz o que é, para quem e o que fazer; cada seção acrescenta uma coisa que a anterior não disse; de 5 a 15 seções; detalhe de parte do público atrás de aba ou dobra, com o texto no HTML servido.
- **Arquivo:** gerado da mesma fonte da tela, com revisão por conteúdo, declarado com `<link rel="alternate">` e citado na página. Detalhe novo vai primeiro para ele.
- **Nada único se apaga.** O retrato antigo vai inteiro para subpágina datada, e a âncora antiga redireciona.
- **Medida:** `node src/cli.mjs duas-leituras <arquivo.html|url> --antes <versão anterior>` antes e depois; o veredito `cortou-sem-guardar` pede o arquivo antes de publicar.

## Vistoria recursiva obrigatória

Ao concluir a implementação, capture a entrega real e compare com a linha de base: regressões, achados persistentes, funções perdidas, cobertura, dados e custo. Leia os prints de topo, meio e fim; uma imagem salva não conta como leitura. Entrega sem versão confirmada permanece inconclusiva. Use o [guia 51](../../orientacoes/qualidade/51-vistoria-e-continuidade-recursiva.md); `evoluir --executar` produz a vistoria automaticamente, e execução manual fecha com `vistoriar <inicial.json> <final.json> --evidencias <arquivo.json>`.

Termine com o prompt copiável de continuidade, com exatamente cinco waves novas, escolhidas a partir da vistoria. Preserve ganhos, priorize regressões e lacunas, investigue outras superfícies e atualize fontes necessárias. Use papel, contexto delimitado, tarefa, formato e regras contra invenção. A sugestão não inicia outro ciclo. Na retomada, leia as notas e estabeleça a nova linha de base antes de editar.

## Protocolo (pedido sem link)

1. **Waves.** Rode `node src/cli.mjs waves "<pedido>"` (`--repo <projeto alvo>` para ler a stack que já existe). O algoritmo lê intenção (criar, refazer, ajustar, auditar), escopo (componente, peça, página, produto), arquivos citados, stack e pressa, e devolve as waves na ordem do frontend: direção, sistema visual, estrutura, dados, diagramas, cena, mídia, código e auditoria. Pedido focado ("ajustar os botões") vira poucas waves com só as decisões e guias do assunto; pedido amplo vira uma wave por etapa, cada uma dentro da janela de contexto.
   - Execute uma wave por vez (`--wave <n>` mostra só ela), grave a entrega e um resumo de passagem de até 10 linhas, e só então abra a seguinte.
   - A wave seguinte recebe o resumo e a entrega; os guias da anterior saem do contexto.
2. **Skills.** Carregue só a skill do domínio da wave da vez. Cada domínio tem uma skill só, e elas não se sobrepõem.

   | Domínio | Skill |
   |---|---|
   | direcao | direcao-de-arte |
   | fundamentos | sistema-visual |
   | layout | layout-e-navegacao |
   | dados | dados-e-paineis |
   | diagramas | diagramas-e-formatos |
   | imersivo | cenas-da-maquina |
   | midia | video-e-pecas |
   | codigo | stack-moderna-2027 |
   | qualidade | esta skill |
3. **Decisões.** Resolva as decisões da wave na ordem, chamando a função indicada (importe de `src/algoritmos/index.mjs`) ou o comando de linha. Cada resultado alimenta a decisão seguinte: a paleta entra nos tokens, a escala no herói, o tamanho na peça.
4. **Profundidade sob demanda.** Abra um guia de `orientacoes/<dominio>/` só quando a decisão pedir número ou receita que a skill não traz. Abra as receitas de `receitas/<dominio>/` só para copiar código pronto.
5. **Geração.** Use `node src/cli.mjs gerar <categoria> --brief briefing.md --simular` para ver modelos e custo, e depois sem `--simular`. Ou implemente direto no projeto com a stack de `stacks/exuberante.json`.
6. **Qualidade.** Feche com `node src/cli.mjs exuberancia <artefato>`, mirando 80 ou mais e nenhum sinal de cara de IA. Para HTML servido, rode também `node src/cli.mjs tela <url servida ou prévia>`, que captura 390 e 1440 px no Chromium e mede, antes da cor, a composição (sobreposição, título com mais de duas linhas, parágrafo sem justificar, fonte de sistema, texto cortado, página-muro, mídia na tela) pelas faixas das dez referências de produto, depois cor viva, escala, profundidade, movimento e quadros por segundo, e por fim a assinatura: quais das 18 técnicas das dez referências de vanguarda a tela tem (`presentes`) e quais faltam, por uso nas referências. Meça no host de verdade (bundle, especificidade e tema), nunca com CSS solto. Use `auditar-css` e `auditar-svg` quando houver CSS ou SVG, e `auditButtonCss` e `auditButtonMarkup` quando houver botões. Para a página publicada, `diagnosticar <url>` traz também, desde 19/11/2026, a cara de IA medida na tela (`caraDeIa`, guia 54), o site para agentes de IA (`agentes`, guia 53) e os recursos de plataforma de 2026 em uso e em falta (`plataforma`, guia 38). Aplique as sugestões; nada bloqueia.
7. **Crítica com print, obrigatória.** Capture topo, meio e fim em 1440 e 390 px no host real ou no arquivo local como será entregue. Leia as capturas antes de abrir o PR; uma grade quebrada ou um título em quatro linhas não passa pela nota, passa pelo olho. Compare com o briefing, no modo de evolução, acrescente uma ousadia e retire um enfeite; no modo de limpeza, comprove foco e funções preservadas.

## Revisão da entrega

Com a interface renderizada, use `impeccable` em modo `critique` quando a skill estiver disponível. Examine hierarquia, tipografia, densidade e consistência. Use o modo `audit` quando a revisão também pedir verificação técnica.

Quando o produto exigir testes de uso, confira os fluxos alterados no navegador e no meio de entrega escolhido. Conforme o que mudou, verifique navegação por teclado, foco visível sem obstrução, largura de 320 px CSS, texto ampliado a 200%, temas claro e escuro e preferência por movimento reduzido. Registre as verificações feitas e as lacunas no aceite do produto. A nota de exuberância continua usando os critérios visuais do repositório.

## Escolha da categoria quando o plano hesitar

As fronteiras ficam em `TAXONOMIA.md`. As mais comuns:

- **Gráfico isolado ou tela com muitos números:** `graficos` para o primeiro, `paineis-densos` para o segundo.
- **Diagrama técnico ou peça de comunicação:** `diagramas` para o que vira código (arquitetura, C4, sequência), `formatos-visuais` para o que é feito para ser visto (infográfico, roadmap, funil).
- **Página ou componente:** `paginas` para a página inteira, `componentes-ui` para a peça reutilizável.
- **Peça social ou deck:** `pecas-sociais` para carrossel, card e capa, `apresentacoes` para slides.

## Padrões do modo de evolução

- **Elemento visual em toda seção** (`visualPlan`, guia 45 de dados): fluxo, gráfico, grade de ícones, painel denso, diagrama, linha do tempo ou comparação, pelo conteúdo da seção; ícone em todo título, cartão e item de lista. Seção só com texto é lacuna de severidade 3.
- **Navegação, menus e botões melhorados a cada rodada** (`scoreNavigation`, `navigationPlan`, guia 46 de layout): o que existe fica e entram os próximos itens por peso (CTA no herói, sumário com scroll-spy, progresso, voltar ao topo, breadcrumb, busca ou paleta de comandos, menu fixo que encolhe, menu do celular em popover, botão com estados, rótulo com verbo e objeto).
- **Parágrafos justificados** com `hyphens: auto` e `lang` no html.
- **Thumb e favicon em alta definição** (`thumbSvg`, `thumbTags`, `faviconPlan`, guia 47 de fundamentos): thumb próprio em 2400 x 1260 e favicon completo em vetor em toda página aprimorada.

## Proibido por padrão

- **Cor:** azul-violeta de fábrica (`#3b82f6`, `from-indigo-500 to-purple-500`), creme com terracota e quase-preto com verde-ácido.
- **Tipografia:** Inter sozinha, qualquer fonte só de sistema, título de herói (120 a 168 px) em página de leitura, título com mais de duas linhas, parágrafo sem justificar (todo texto corrido leva `text-align: justify` com `hyphens: auto`: regra do dono, 12/11/2026).
- **Componentes e layout:** cartões com o mesmo raio e a mesma sombra, e herói centralizado com três cartões.
- **Decoração:** eyebrow em caixa alta espaçada, ponto médio decorativo e seta no fim do botão.
- **Texto:** "Eleve", "Desbloqueie", "Transforme".

## Mapa

`TAXONOMIA.md` (gerado de `taxonomia.json`) liga cada domínio às suas decisões, módulos, categorias, skill, guias e receitas.

## Referências

Duas famílias medidas no Chromium em 12/11/2026 orientam a composição e o catálogo das 18 técnicas. Para transformar esse repertório em uma decisão, `signaturePlan` parte da tarefa (`demonstrar`, `narrar`, `explorar`, `investigar` ou `operar`), preserva os efeitos observados no destino e usa a semente entre técnicas que servem ao mesmo objetivo. A direção traz uma reserva funcional e um teste do gesto. Na wave 4, `evoluir --objetivo <id>` explicita a tarefa. Com contexto de dados, `investigar` e `operar` acrescentam sua prova à tarefa do gestor. [Guia 44](../../orientacoes/fundamentos/44-assinatura-pelas-referencias-de-vanguarda.md) · [Benchmarking de dezembro](../../pesquisa/2026-12-ousadia/RELATORIO.md)

## Conversão

Herói com H1 por `displayScale` e CTA na cor de maior contraste de `vividPalette`; o mesmo destino repetido em até três CTAs e barra fixa no celular; mídia do herói como maior conteúdo até 2,5 s. Página com oferta passa por `conversionAudit` e `geoReadiness` (guia 42 de layout).

## Boa escrita

O texto da tela é parte do design: título com a promessa em até 12 palavras, apoio com número amarrado a base, período e comparação, botão com verbo e objeto. Antes de devolver, passe o texto por `auditCopy` (`node src/cli.mjs auditar-texto <arquivo>`).
