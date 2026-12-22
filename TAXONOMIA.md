# Taxonomia do frontend-2027

Arquivo gerado por `npm run indices` a partir de `taxonomia.json`. Não edite à mão.

Como um agente usa este mapa:

1. Rode `node src/cli.mjs plano "<pedido>"`. Ele devolve os domínios na ordem, a categoria do pipeline, as skills a carregar, as decisões com a função de cada uma e os guias principais.
2. Carregue a skill `frontend-exuberante` e depois a skill de cada domínio do plano.
3. Resolva as decisões na ordem, chamando a função indicada. Abra um guia só quando a decisão pedir mais profundidade.
4. Gere com `node src/cli.mjs gerar <categoria>` e feche com `node src/cli.mjs exuberancia <artefato>`.

Ordem dos domínios: `direcao` > `fundamentos` > `layout` > `dados` > `diagramas` > `imersivo` > `midia` > `codigo` > `qualidade`. `direcao` abre todo plano, `fundamentos` entra como base visual (as 3 primeiras decisões quando o pedido não a aciona) e `qualidade` fecha.

| Domínio | Pergunta | Skill | Categorias | Módulos |
|---|---|---|---|---|
| `direcao` | O que esta peça precisa provocar, para quem, e qual ousadia a torna própria da marca? | `direcao-de-arte` | - | `direcao/briefing.mjs`, `direcao/iteracao.mjs`, `direcao/arte.mjs`, `direcao/tendencias.mjs`, `direcao/escrita.mjs`, `direcao/radar.mjs` |
| `fundamentos` | Que cor, tipografia, tokens, movimento e ícones dão potência à peça? | `sistema-visual` | `tokens-tema`, `movimento`, `icones` | `fundamentos/cor.mjs`, `fundamentos/paleta.mjs`, `fundamentos/superficies.mjs`, `fundamentos/tipografia.mjs`, `fundamentos/tokens.mjs`, `fundamentos/movimento.mjs`, `fundamentos/rolagem.mjs`, `fundamentos/assinatura.mjs`, `fundamentos/icones.mjs`, `fundamentos/plataforma.mjs`, `fundamentos/compartilhamento.mjs` |
| `layout` | Como a página se organiza, se navega e se adapta da tela larga ao celular? | `layout-e-navegacao` | `paginas`, `componentes-ui` | `layout/bento.mjs`, `layout/navegacao.mjs`, `layout/botoes.mjs`, `layout/conversao.mjs`, `layout/navegabilidade.mjs` |
| `dados` | Que gráfico responde à pergunta, como desenhar o volume e como mostrar muitos números por tela? | `dados-e-paineis` | `graficos`, `paineis-densos` | `dados/visuais.mjs`, `dados/graficos.mjs`, `dados/tabelas.mjs`, `dados/estados.mjs`, `dados/diagnostico-decisao.mjs` |
| `diagramas` | É um diagrama técnico mantido como código, uma peça visual de comunicação ou uma rede de nós? | `diagramas-e-formatos` | `diagramas`, `formatos-visuais`, `grafos-rede` | `diagramas/diagramas.mjs`, `diagramas/formatos.mjs`, `diagramas/quadros.mjs`, `diagramas/grafos.mjs`, `diagramas/svg-legivel.mjs`, `diagramas/uml.mjs` |
| `imersivo` | Que cena 3D ou sistema vivo mostra a máquina trabalhando, com quantos elementos ao mesmo tempo, e roda lisa? | `cenas-da-maquina` | `cenas-imersivas`, `sistemas-vivos` | `imersivo/cena-3d.mjs`, `imersivo/renderizacao.mjs`, `imersivo/assets-3d.mjs`, `imersivo/sistema-vivo.mjs`, `imersivo/fluxo-agentico.mjs`, `imersivo/direcao-de-fluxo.mjs` |
| `midia` | Em que tamanho, ritmo e série a peça de mídia sai, e o que se deriva dela? | `video-e-pecas` | `video`, `pecas-sociais`, `apresentacoes`, `ilustracao-imagem` | `midia/tamanhos.mjs`, `midia/video.mjs`, `midia/legenda.mjs`, `midia/pecas.mjs` |
| `codigo` | Com que stack, onde mora cada estado e como o código fica limpo? | `stack-moderna-2027` | - | `codigo/react.mjs`, `codigo/typescript.mjs`, `codigo/defasagem.mjs`, `codigo/agentes.mjs`, `codigo/fronteira.mjs`, `codigo/orcamento.mjs` |
| `qualidade` | A peça ficou potente, sem cara de IA, e o código está limpo? (só sugere, nunca bloqueia) | `frontend-exuberante` | - | `qualidade/exuberancia.mjs`, `qualidade/css.mjs`, `qualidade/svg.mjs`, `qualidade/tela.mjs`, `qualidade/referencias.mjs`, `qualidade/diagnostico.mjs`, `qualidade/clareza.mjs`, `qualidade/continuidade.mjs`, `qualidade/cara-de-ia.mjs`, `qualidade/premissas.mjs`, `qualidade/duas-leituras.mjs`, `qualidade/rastro.mjs`, `qualidade/aceite.mjs`, `qualidade/revisao.mjs`, `qualidade/calibracao.mjs`, `qualidade/passagem.mjs`, `qualidade/licoes.mjs` |

## Fronteiras entre categorias vizinhas

| Entre | Regra |
|---|---|
| `diagramas` e `formatos-visuais` | Diagrama técnico mantido como código (arquitetura, C4, sequência, ER, estados, fluxo que vai ser editado) vai para diagramas; peça de comunicação desenhada para ser vista (infográfico, roadmap, funil, matriz, canvas, linha do tempo, fluxograma de apresentação) vai para formatos-visuais. |
| `diagramas` e `grafos-rede` | Até 300 nós com posição pensada é diagrama; rede com layout de força, busca e exploração (de centenas a milhões de nós) é grafos-rede, com o motor dado por graphEngine. |
| `graficos` e `paineis-densos` | Um gráfico isolado (option do ECharts ou SVG) é graficos; uma tela com vários números, KPIs e gráficos em grade é paineis-densos. |
| `paginas` e `paineis-densos` | Página para ler e converter (landing, artigo, curso, captura) é paginas; tela de operação e decisão com muitos números é paineis-densos. |
| `paginas` e `componentes-ui` | Uma página inteira é paginas; uma peça reutilizável (botão, campo, cartão, modal) com variantes é componentes-ui. |
| `movimento` e `video` | Micro-interação e animação de interface em CSS ou Motion é movimento; peça audiovisual com cenas, ritmo e exportação é video. |
| `pecas-sociais` e `apresentacoes` | Carrossel, card, capa e miniatura são pecas-sociais; deck de slides é apresentacoes. |
| `ilustracao-imagem` e `pecas-sociais` | Imagem gerada ou ilustração isolada é ilustracao-imagem; a peça montada com texto, grade e tamanho de canal é pecas-sociais. |
| `cenas-imersivas` e `grafos-rede` | Cena 3D, física e simulação são cenas-imersivas; grafo de conhecimento em WebGL é grafos-rede. |
| `cenas-imersivas` e `sistemas-vivos` | Cena 3D, física e imersão são cenas-imersivas; sistema em operação com muitos elementos ao mesmo tempo (frota, pacotes, UML que se mexe, logos, roadmap, contadores) é sistemas-vivos. Gêmeo digital em 3D começa em cenas-imersivas e usa a simulação de sistemas-vivos. |
| `diagramas` e `sistemas-vivos` | Diagrama UML mantido como código e visto parado é diagramas; UML que se mexe com os eventos de uma simulação ao vivo é sistemas-vivos. |

## Direção (`direcao`)

O que esta peça precisa provocar, para quem, e qual ousadia a torna própria da marca?

Skill: `skills/direcao-de-arte/SKILL.md`. Guias: `orientacoes/direcao/`. Receitas: `receitas/direcao/`.

### Decisões em ordem

1. Montar o briefing em sete partes (a sexta é a ousadia) com 3 a 5 referências de fora do algoritmo — `buildBriefingPrompt`
2. Dar a cada referência a dimensão que ela empresta e o que permanece próprio — `referenceRoles`
3. Fixar a direção de arte em três decisões e testar em quatro situações — `DECISOES_DIRECAO`
4. Iterar mudando uma variável por rodada, com hipótese e lista do que fica preservado — `iterationRound`
5. Comparar versões pela rubrica de cinco critérios definida antes da preferência — `compareVersions`
6. Escolher 2 a 3 tendências visuais de 2026 para o briefing, pela ousadia pedida — `trendMenu`
7. Consultar o radar datado de 19/11/2026: adotar o que está em alta pelo frescor e trocar o que está saturando — `trendRadar` — `node src/cli.mjs radar --dominio <d> --ousadia <1..3>`
8. Montar o pedido ao redator com leitor, promessa, conclusão na frente, provas e esqueleto do gênero — `writingBrief`
9. Gerar de 5 a 8 variantes de headline por fórmula e escolher pela promessa com prova — `headlineVariants`
10. Escrever botão com verbo e objeto em 2 a 4 palavras — `ctaLabel`
11. Escrever vazio, erro, carregando e sucesso como "o que aconteceu + o que fazer", sem culpa — `microcopySet`
12. Auditar o texto da tela: frase longa, enchimento, antítese, número sem comparação e vícios de máquina (só sugere) — `auditCopy` — `node src/cli.mjs auditar-texto <arquivo>`

### Módulos e funções

- `src/algoritmos/direcao/briefing.mjs`: `PARTES_BRIEFING`, `REPERTORIO`, `ESTADOS_OBRIGATORIOS`, `PADROES_PROIBIDOS`, `ORDEM_CONTEINER`, `validateBriefing`, `buildBriefingPrompt`, `referenceRoles`
- `src/algoritmos/direcao/iteracao.mjs`: `iterationRound`, `NOTA_CONTINUIDADE`, `ROTULOS_ITEM`, `FUNCOES_TIPO_COR`, `AMOSTRA_TIPOGRAFIA`, `ETAPAS_FLUXO`, `RUBRICA_INTERFACE`, `compareVersions`, `reviewWidths`
- `src/algoritmos/direcao/arte.mjs`: `DECISOES_DIRECAO`, `SITUACOES_TESTE`, `ELEMENTOS_FOTO`, `PASSOS_EDICAO`, `COLECAO`, `collectionCheck`
- `src/algoritmos/direcao/tendencias.mjs`: `TENDENCIAS_2026`, `trendMenu`
- `src/algoritmos/direcao/escrita.mjs`: `LIMITE_FRASE`, `PRINCIPIOS_ESCRITA`, `GENEROS`, `ENCHIMENTO`, `LOCUCOES`, `VICIOS_DE_MAQUINA`, `auditCopy`, `RUBRICA_ESCRITA`, `PEDIR_AO_LLM`, `writingBrief`, `promptForWriter`, `FORMULAS_HEADLINE`, `headlineVariants`, `REGRA_BOTAO`, `ctaLabel`, `microcopySet`, `PASSADAS`, `revisionPasses`
- `src/algoritmos/direcao/radar.mjs`: `RADAR_REVISAO`, `RADAR_MEIA_VIDA_DIAS`, `RADAR_2026_11`, `trendFreshness`, `trendRadar`

## Fundamentos visuais (`fundamentos`)

Que cor, tipografia, tokens, movimento e ícones dão potência à peça?

Skill: `skills/sistema-visual/SKILL.md`. Guias: `orientacoes/fundamentos/`. Receitas: `receitas/fundamentos/`.

### Decisões em ordem

1. Gerar a paleta no limite do gamut, com harmonia, malha de gradiente e brilho — `vividPalette` — `node src/cli.mjs vibrante --matiz <h> --esquema neon --vars`
2. Dar cor à página de leitura por superfícies alternadas por seção: base, tingida, invertida e uma malha no herói — `sectionSurfaces`
3. Gerar a escala display pelo tipo: herói de 120 a 168 px numa peça de uma linha; página de leitura com título de 48 a 96 px e seções até 48 px, pela coluna — `displayScale` — `node src/cli.mjs display --hero 168 --vars`
4. Escolher a família display e a de texto pelo tom e pela ousadia, usando o que o projeto já carrega; nunca só fonte de sistema — `fontPairing`
5. Levar cor, tipografia, raio e espaço para tokens no @theme do Tailwind 4 — `designTokensToTheme`
6. Dar a cada movimento a duração do seu papel e uma curva (mola ou bezier em linear()) — `durationFor` — `node src/cli.mjs mola --tipo elastica`
7. Escalonar entradas pelo perfil (interface ou painel) — `stagger`
8. Ligar revelação, profundidade e scrub à rolagem — `parallaxCss`
9. Compor a interação pela tarefa e pelo perfil, com técnicas que cabem no orçamento, uma reserva funcional e uma prova no destino — `signaturePlan` — `node src/cli.mjs assinatura --perfil landing --objetivo demonstrar --ousadia 3`
10. Escolher entrega e traço dos ícones — `iconDelivery`
11. Dar à página um thumb de compartilhamento próprio em alta definição (1200 x 630 renderizado em 2x, JPEG 88, até 600 KB) e o favicon completo em vetor — `thumbSvg` — `node src/cli.mjs thumb --titulo "<título>" --numeros "93:decisões" --saida og.jpg`
12. Derivar da marca os estados, o rótulo legível, o raio e o movimento dos botões — `buttonStateTokens`
13. Escolher os recursos de plataforma de 2026 que entram e a reserva de cada um, pelo selo Baseline — `platformAdoption`
14. Emitir o bloco @supports com a reserva de cada recurso novo — `progressiveCss`
15. Medir na página servida os recursos de plataforma revisados em 19/11/2026, adotar os que faltam na ordem do perfil e corrigir a sintaxe renomeada (anchors- no plural, masonry antigo, só ::-webkit-scrollbar) — `platformOpportunities`
16. Escalonar a entrada de irmãos em CSS puro com sibling-index() — `staggerCss`
17. Título de pôster que preenche a largura com text-fit — `textFitHero`
18. Variar posição e rotação de elementos com random() — `randomScatterCss`

### Módulos e funções

- `src/algoritmos/fundamentos/cor.mjs`: `hexToRgb`, `rgbToHex`, `relativeLuminance`, `contrastRatio`, `inSrgbGamut`, `oklchToHex`, `maxChroma`, `oklchCss`, `hexToOklab`, `deltaEOK`, `parseCssColor`
- `src/algoritmos/fundamentos/paleta.mjs`: `tonalScale`, `categoricalSeries`, `paletteToCss`, `vividColor`, `vividScale`, `ESQUEMAS`, `harmony`, `vividPalette`, `linearGradient`, `mulberry32`, `meshGradient`, `glow`, `vividPaletteToCss`, `paletteNeighbors`, `statusPalette`, `seriesHues`, `PALETA_GALERIA`, `mixHex`, `buttonStateTokens`, `readableLabel`, `brandForLabel`
- `src/algoritmos/fundamentos/superficies.mjs`: `SUPERFICIES`, `RITMO_SUPERFICIES`, `sectionSurfaces`, `sectionSurfacesCss`
- `src/algoritmos/fundamentos/tipografia.mjs`: `RAZOES`, `fluidClamp`, `lineHeightFor`, `trackingFor`, `weightFor`, `fluidScale`, `displayScale`, `FONTES_DISPLAY`, `fontPairing`, `sizeContrast`, `displayScaleToCss`
- `src/algoritmos/fundamentos/tokens.mjs`: `resolveDtcg`, `designTokensToTheme`, `cascadeWinner`, `baselinePolicy`, `derivedStatesCost`, `RAIO_POR_TOM`, `RAIO_POR_TAMANHO`, `buttonRadius`, `ESCALA_EXPRESSIVE`, `buttonTokensCss`
- `src/algoritmos/fundamentos/movimento.mjs`: `CURVAS`, `durationMs`, `transition`, `springSamples`, `springEasing`, `MOLAS`, `ORCAMENTO_MS`, `durationFor`, `choreograph`, `cubicBezier`, `bezierToLinear`, `actionPanelMotion`, `PERFIS_ESCALONAMENTO`, `stagger`, `durationCheck`, `MOVIMENTO_BOTAO`, `buttonMotionCheck`
- `src/algoritmos/fundamentos/rolagem.mjs`: `scrollRevealCss`, `scrollProgressCss`, `CAMADAS_PROFUNDIDADE`, `parallaxCss`, `PONTOS_CAPTURA_ROLAGEM`, `scrubStep`, `scrubSettleSeconds`, `ATRASOS_SCRUB`, `scrubDelay`, `scrubDelayForRole`
- `src/algoritmos/fundamentos/assinatura.mjs`: `PERFIS_ASSINATURA`, `TECNICAS`, `tecnicaPorId`, `OBJETIVOS_CRIATIVOS`, `techniquesOnScreen`, `techniqueUsage`, `eligibleTechniques`, `compareTechniques`, `signaturePlan`, `techniquesTable`
- `src/algoritmos/fundamentos/icones.mjs`: `strokeForSize`, `iconDelivery`, `spriteGate`, `SVGO_SPRITE`, `symbolsKept`, `iconLabel`, `ARQUIVOS_ICONE_MARCA`, `maskableSafe`, `EMOJI_POR_CANAL`, `emojiCheck`, `twoToneCheck`
- `src/algoritmos/fundamentos/plataforma.mjs`: `REVISAO_PLATAFORMA`, `RECURSOS_PLATAFORMA_2026`, `platformFeature`, `platformAdoption`, `progressiveCss`, `staggerCss`, `textFitHero`, `randomScatterCss`, `DETECCAO_PLATAFORMA`, `PLATAFORMA_RENOMEADOS`, `detectPlatform`, `platformOpportunities`
- `src/algoritmos/fundamentos/compartilhamento.mjs`: `THUMB`, `quebrarLinhas`, `tituloQueCabe`, `thumbSvg`, `thumbTags`, `faviconPlan`, `scoreSharePreview`

### Categorias do pipeline

- `tokens-tema`: Tokens de design e temas. Gatilhos: tokens, tema, paleta, tipografia, design.md, tailwind, fonte, escala tipografica, variaveis css, regras visuais, gradiente, contraste, modo escuro, cores, modo claro, sombras, espacamento, raios de borda, guia de estilo, padronizar, padronizac, variaveis de, cor da marca, identidade de cor.
- `movimento`: Movimento e microinterações. Gatilhos: animacao, movimento, microinteracao, transicao, mola, motion, shimmer, skeleton, hover, parallax, rolagem, scroll, easing, animac, revelacao, transicoes, animar, animad, anima , anime , mexer, balanc, pular, quicar, deslizar, piscar, pulsar, tremer, infla, efeito ao, ao tocar, ao clicar, ao passar, quando tocar, quando eu tocar, quando eu clicar, suavemente, surgir, aparecer aos poucos, ganhe vida, girando, encolhe, enquanto rola, chacoalh, fade, balanco, transic, cresce, sumir, entrando, saindo, girar ao.
- `icones`: Ícones, sprites e favicons. Gatilhos: icone, sprite, favicon, pictograma, emoji, biblioteca de icones, simbolo, traco fino, icones de, conjunto de icones, sinaletica, desenhinhos, pequenos desenhos, simbolos, logotipinhos.

## Layout e navegação (`layout`)

Como a página se organiza, se navega e se adapta da tela larga ao celular?

Skill: `skills/layout-e-navegacao/SKILL.md`. Guias: `orientacoes/layout/`. Receitas: `receitas/layout/`.

### Decisões em ordem

1. Escolher a forma da navegação pelo número de destinos — `navForm`
2. Medir a navegação, os menus e os CTAs e listar o que falta, por peso — `scoreNavigation`
3. Melhorar a navegação de forma incremental: manter o que existe e acrescentar os próximos itens por peso a cada rodada — `navigationPlan`
4. Montar a grade: bento de 12 colunas para painel, grade pelo contêiner para cartões — `bentoLayout` — `node src/cli.mjs painel itens.json`
5. Emitir a marcação do bento pelo contrato do CSS gerado (data-id), nunca grid-area à mão — `bentoHtml`
6. Definir cada botão: elemento (botão ou link), nível na hierarquia, tamanho, dez estados e rótulo com verbo e objeto — `buttonElement`
7. Dar paleta de comandos e estado na URL quando houver muitos destinos ou filtros — `commandSearch`
8. Guiar a leitura longa com sumário que acompanha a rolagem — `scrollSpyPick`
9. Limitar o tour a 3 passos e menos de 30 s — `tourCheck`
10. Montar a sequência de seções da landing pela oferta, pelo nível de consciência e pelo canal — `landingAnatomy`
11. Compor o herói na ordem headline, subheadline, CTA, prova e mídia, visível em 390 e 1440 px — `heroSpec`
12. Contar, posicionar e colorir os CTAs, com barra fixa no celular — `ctaPlan`
13. Escolher 3 a 4 gatilhos mentais com componente, evidência e o que desgasta a marca — `persuasionLayer`
14. Distribuir a prova social por tipo, posição e densidade — `socialProofPlan`
15. Dimensionar o formulário: campos, etapas, inline ou modal, WhatsApp, quiz ou calculadora — `formPlan`
16. Montar a tabela de planos com um destaque, âncora e alternância mensal e anual — `pricingTable`
17. Preparar a página para ser citada por motores generativos: resposta no topo, FAQ e schema.org — `geoReadiness`
18. Desenhar o pós-conversão: agradecimento, próximos passos e continuação por e-mail e WhatsApp — `postConversion`
19. Pontuar a conversão da página por eixo e comparar com a mediana do setor (só sugere) — `conversionAudit`

### Módulos e funções

- `src/algoritmos/layout/bento.mjs`: `PEGADAS`, `bentoLayout`, `bentoCss`, `bentoHtml`, `densityScore`, `containerBento`
- `src/algoritmos/layout/navegacao.mjs`: `navForm`, `batchSize`, `MEGA_MENU_ATRASO_MS`, `commandScore`, `commandSearch`, `validateUrlState`, `readingMinutes`, `LIMIARES_SCROLL_SPY`, `scrollSpyPick`, `CONCLUSAO_TOUR`, `tourCheck`, `readingMapEnabled`, `RESUMO_ACIMA_DE_PALAVRAS`
- `src/algoritmos/layout/botoes.mjs`: `buttonElement`, `TAMANHOS_BOTAO`, `PISOS_TOQUE`, `iconForHeight`, `target24Check`, `touchArea`, `HIERARQUIA_BOTAO`, `hierarchyCheck`, `ESTADOS_BOTAO`, `auditButtonMarkup`, `submitMachine`, `labelCheck`, `emailButtonHtml`, `ATRASOS_DICA_MS`
- `src/algoritmos/layout/conversao.mjs`: `OFERTAS`, `VIEWPORTS`, `CONSCIENCIA`, `landingAnatomy`, `heroSpec`, `ctaPlan`, `TRIGGERS`, `persuasionLayer`, `socialProofPlan`, `formPlan`, `pricingTable`, `exitAndTiming`, `geoReadiness`, `postConversion`, `BENCHMARKS_2026`, `benchmarkSetor`, `conversionAudit`
- `src/algoritmos/layout/navegabilidade.mjs`: `PERFIS_NAVEGACAO`, `BOTAO_MODERNO`, `MENU_MODERNO`, `ITENS_NAVEGACAO`, `scoreNavigation`, `navigationPlan`

### Categorias do pipeline

- `paginas`: Páginas. Gatilhos: pagina, landing, site, lancamento, artigo, captura, vitrine, home , institucional, portfolio, blog, e-commerce, landing page, conversao, oferta, pagina de vendas, lead magnet, pricing, pagina de agradecimento, pagina unica, uma tela so, one page, hotsite, inscricao, confirmar presenca, cair num, link na bio, agendar, marcar horario, cardapio online, loja online, meu negocio, endereco, apresentar meu, meus servicos, as pessoas entrarem.
- `componentes-ui`: Componentes de interface. Gatilhos: botao, cta, componente, formulario, modal, card de interface, design system, variante, input, dropdown, toast, tooltip, tabs, select, card de produto, catalogo de componentes, checkbox, seletor, datepicker, calendario, campo de, caixa de selecao, menu, barra de busca, autocompletar, upload, controle deslizante, slider, sanfona, acordeao, interruptor, combobox, breadcrumb, paginacao, avaliacao por estrelas, lista suspensa, botoes, caixinha, caixa de texto, tela de login, liga e desliga, chave para ligar, anexar, enviar arquivo, arrastar arquivo, barra de progresso, estrelas, carrinho, contador, notificacao, janelinha, popup, ao selecionar, filtro, editavel, campos, selecionar, escolher, digitar, preencher, clicar em, caixa de, lista de opcoes, abrir e fechar, aviso, tela de cadastro, assinatura digital.

## Dados e painéis (`dados`)

Que gráfico responde à pergunta, como desenhar o volume e como mostrar muitos números por tela?

Skill: `skills/dados-e-paineis/SKILL.md`. Guias: `orientacoes/dados/`. Receitas: `receitas/dados/`.

### Decisões em ordem

1. Diagnosticar decisão, contratos de métricas, qualidade e limites estatísticos antes de desenhar o painel — `diagnoseDecisionData`
2. Planejar visuais contextualizados, interações e provas que ligam sinal, explicação e ação do gestor — `planDecisionDashboard` — `node src/cli.mjs dashboard <contexto.json>`
3. Dar a cada seção um elemento visual pelo conteúdo dela (fluxo, gráfico, grade de ícones, painel denso, diagrama, linha do tempo ou comparação), sem repetir o tipo em seções vizinhas — `visualPlan`
4. Escolher o gráfico pela pergunta de quem lê — `chartForQuestion` — `node src/cli.mjs decidir --pergunta <texto>`
5. Escolher a técnica pelo volume e reduzir séries longas — `renderTechnique` — `node src/cli.mjs decidir --pontos <n>`
6. Conferir marcas por pixel, orçamento de séries e pilha ou matriz — `formBudgetCheck`
7. Escolher a estratégia da tabela pelo número de linhas — `tableStrategy` — `node src/cli.mjs decidir --linhas <n>`
8. Tratar ausência, zero, base zero e espera — `rate`
9. Aplicar o tema do ECharts a partir da paleta vibrante — `echartsTheme`

### Módulos e funções

- `src/algoritmos/dados/visuais.mjs`: `TIPOS_VISUAIS`, `visualForSection`, `visualPlan`, `scoreVisualCoverage`
- `src/algoritmos/dados/graficos.mjs`: `chartForQuestion`, `LIMITES_DESENHO`, `renderTechnique`, `lttb`, `minMaxAggregate`, `marksPerPixel`, `ORCAMENTO_FORMA`, `formBudgetCheck`, `stackOrMatrix`, `axisCheck`, `echartsTheme`
- `src/algoritmos/dados/tabelas.mjs`: `tableStrategy`, `CSV_SEPARADOR`, `ABAS`, `conditionalScale`, `dataBar`, `FILTRO_TABELA_MS`
- `src/algoritmos/dados/estados.mjs`: `chartState`, `skeletonPolicy`, `rate`
- `src/algoritmos/dados/diagnostico-decisao.mjs`: `diagnoseDecisionData`, `planDecisionDashboard`

### Categorias do pipeline

- `graficos`: Gráficos e painéis de dados. Gatilhos: grafico, barra, linha, dispersao, chart, histograma, rosca, pizza, donut, plot, barras, heatmap, mapa de calor, echarts, sparkline, serie temporal, series temporais, comparativo, proporcao, porcentagem, percentual, fatia, mais escuro, distribuicao, curva de, colunas, gastos, vendas por, ao longo do, mapa de arvore, velas, radar chart, comparar, barrinha, queda, quanto cada, ver os numeros, evolucao.
- `paineis-densos`: Painéis densos de dados. Gatilhos: painel, dashboard, kpi, indicadores, cockpit, metricas, dash, okr, painel executivo, acompanhamento de indicadores, tempo real, na tv, acompanhar, monitorar, monitoramento, central de controle, visao geral, resumo do dia, meta por, numa tela so, todos os numeros, placar, diretoria, bater a meta, todo dia, gestao, controle diario, relatorio diario, numeros do.

## Diagramas e formatos visuais (`diagramas`)

É um diagrama técnico mantido como código, uma peça visual de comunicação ou uma rede de nós?

Skill: `skills/diagramas-e-formatos/SKILL.md`. Guias: `orientacoes/diagramas/`. Receitas: `receitas/diagramas/`.

### Decisões em ordem

1. Separar: diagrama técnico mantido como código (diagramTool) ou peça de comunicação (chooseVisualFormat) — `diagramTool`
2. Escolher o formato visual pela intenção entre os 18 da galeria — `chooseVisualFormat` — `node src/cli.mjs formato --intencao <texto>`
3. Respeitar os tetos do tipo de diagrama — `diagramLimitCheck`
4. Montar o prompt visual em seis blocos — `buildVisualPrompt` — `node src/cli.mjs formato --id <formato>`
5. Distribuir quadros e matrizes — `boardLayout`
6. Escolher o motor de grafo pelo número de nós — `graphEngine` — `node src/cli.mjs decidir --nos <n>`
7. Organizar o editor de fluxo: posição da pessoa, dagre para árvore ou ELK em camadas, em Web Worker quando pesa — `flowLayout`
8. Garantir letra legível no SVG — `effectiveFontPx`
9. Escolher o tipo UML pela pergunta de quem assiste, entre os 14 da UML 2.5, com o jeito de cada um se mover — `umlForQuestion`
10. Montar a linha do tempo da sequência com ativações aninhadas e acusar retorno sem chamada — `sequenceTimeline`
11. Conferir a máquina de estados: inalcançável, sem saída e evento ambíguo — `stateMachineCheck`

### Módulos e funções

- `src/algoritmos/diagramas/diagramas.mjs`: `LIMITES_DIAGRAMA`, `diagramLimitCheck`, `diagramTool`, `refuseConnection`, `incompletePath`
- `src/algoritmos/diagramas/formatos.mjs`: `FORMATOS_VISUAIS`, `chooseVisualFormat`, `visualFormat`, `ESCALA_GALERIA`, `BLOCOS_PROMPT_VISUAL`, `buildVisualPrompt`
- `src/algoritmos/diagramas/quadros.mjs`: `boardStates`, `QUADROS`, `CAMPOS_CARTAO`, `boardLayout`, `matrix2x2`, `weightedMatrix`, `validateTimeline`
- `src/algoritmos/diagramas/grafos.mjs`: `graphEngine`, `ELK_WORKER_ACIMA_DE_NOS`, `flowLayout`, `sigmaSettings`, `nodeSize`
- `src/algoritmos/diagramas/svg-legivel.mjs`: `fontFixFactor`, `fixFontSize`, `resolveFontPx`, `transformScale`, `effectiveFontPx`, `wrapLabel`
- `src/algoritmos/diagramas/uml.mjs`: `UML_DIAGRAMAS`, `umlForQuestion`, `sequenceTimeline`, `stateMachineCheck`

### Categorias do pipeline

- `diagramas`: Diagramas de fluxo, arquitetura e processo. Gatilhos: diagrama, arquitetura, c4, sequencia, mermaid, d2, er , estados, plantuml, fluxo de, passo a passo, caminho de, esquema, organograma, etapas do processo, quem fala com, sistema conversa, diagramar, integracao entre, mapear, bpmn, fluxo para, quem aprova, banco de dados, tabelas do banco, como funciona, desenho do processo, o que acontece, for reprovad, infografia, ciclo de, historia da empresa, quem faz o, como os sistemas, conversam, servidores, estrutura do sistema, entidades e, ordem das.
- `formatos-visuais`: Formatos visuais: quadros, infográficos e diagramas de negócio. Gatilhos: infografico, roadmap, funil, matriz, canvas, linha do tempo, mapa mental, iceberg, blueprint, swimlane, raias, fluxograma, quadrante, priorizac, swot, cronograma, gantt, piramide, jornada, numa folha, resumo visual, modelo de negocio, versus, mapa de ideias, fases do, quadro comparativo, mapa estrategico, infografia, historia da empresa, pros e contras, lado a lado, em circulo, ciclo de, uma pagina so, explicar visualmente, passos para, raci, cronologia, numa imagem, em uma imagem, resumir em, em etapas, fases, organograma, tabela comparativa.
- `grafos-rede`: Grafos, redes e fluxos vivos. Gatilhos: grafo, rede, entidades, conhecimento, conexoes, network, cluster, rede de relacionamento, citacoes, layout de forca, centralidade, topologia, nos ligados, ligacoes, bloquinhos, ligar blocos, editor de fluxo, arrastar os blocos, quem conhece quem, quem esta ligado, teia, vinculos, dependencias entre, mil nos, nos e arestas, blocos, fios, nos e ligacoes, conectad, relacoes entre, ligad, quem indica, mapa de relacionamentos, rede de.

## Cenas imersivas (`imersivo`)

Que cena 3D ou sistema vivo mostra a máquina trabalhando, com quantos elementos ao mesmo tempo, e roda lisa?

Skill: `skills/cenas-da-maquina/SKILL.md`. Guias: `orientacoes/imersivo/`. Receitas: `receitas/imersivo/`.

### Decisões em ordem

1. Preencher a ficha de dez campos antes do código — `validate3dSceneSpec`
2. Escolher o formato 3D e o caminho de imersão pela pergunta — `explore3d`
3. Escolher o tier do canvas e respeitar o orçamento de quadro — `canvasTier`
4. Organizar palco do orquestrador, paralelismo e raias de agentes — `stageLayout`
5. Escolher o backend de renderização (WebGPU com TSL ou WebGL 2) e o pós-processamento dentro de metade do quadro — `chooseRenderBackend`
6. Dimensionar Gaussian Splatting por tier (1, 2, 4 ou 8 milhões de splats) — `gaussianSplatPlan`
7. Comprimir malhas e texturas (Draco ou meshopt, KTX2 ETC1S ou UASTC) e caber no orçamento de VRAM — `gltfBudget`
8. Usar HTML-in-Canvas e o elemento <model> onde o navegador já entrega — `htmlInCanvasPlan`
9. Planejar o sistema vivo: padrões de keynote, contagem de elementos, simulação contínua da frota (stepWork), laços sem uníssono (liveLoopPlan), pacotes pela Lei de Little, zoom semântico, logos em órbita e cinco atos (keynoteActs) — `livingSystemPlan` — `node src/cli.mjs sistema-vivo "<pedido>"`
10. Reproduzir o fluxo de trabalho agêntico com dependências, etapas em paralelo, falhas, novas tentativas e entrega de cada agente — `agentFlowTimeline` — `node src/cli.mjs fluxo-agentico --espec <arquivo.json> --html <arquivo.html>`
11. Dirigir a cena do fluxo agêntico pela topologia e montar um roteiro navegável dos acontecimentos da execução — `agentFlowStoryboard` — `node src/cli.mjs fluxo-agentico --espec <arquivo.json> --roteiro --json`
12. Escolher a camada de desenho de cada grupo pela contagem medida em 02/12/2026 (HTML 300, Canvas 2D 3.000, PixiJS 100 mil, WebGL2 1 milhão), com a carga somada abaixo de 1 — `liveSceneRenderer`
13. Gerar a página única e offline da cena viva a partir de um JSON — `node src/cli.mjs sistema-vivo --espec <json> --html <arquivo>`

### Módulos e funções

- `src/algoritmos/imersivo/cena-3d.mjs`: `CAMPOS_FICHA_CENA_3D`, `validate3dSceneSpec`, `frameBudget`, `stageLayout`, `parallelTiming`, `workerPool`, `laneLayout`, `immersionRoute`, `canvasTier`, `explore3d`
- `src/algoritmos/imersivo/renderizacao.mjs`: `chooseRenderBackend`, `postProcessingPlan`, `gaussianSplatPlan`, `htmlInCanvasPlan`, `linearColorTarget`
- `src/algoritmos/imersivo/assets-3d.mjs`: `selectMeshCompression`, `textureTranscodeTarget`, `estimateVramBytes`, `gltfBudget`, `modelElementPlan`
- `src/algoritmos/imersivo/sistema-vivo.mjs`: `MEDICAO_CAMADAS`, `CAMADAS_DE_DESENHO`, `phoneCapacities`, `liveSceneRenderer`, `ESTADOS_DE_TRABALHO`, `TRANSICOES_DE_TRABALHO`, `FERRAMENTAS_PADRAO`, `initWork`, `stepWork`, `workMetrics`, `continuousWork`, `sequenceFromWork`, `liveLoopPlan`, `packetFlowPlan`, `semanticZoom`, `fleetGrid`, `orbitLayout`, `logoNormalize`, `iconAtlasPlan`, `keynoteActs`, `GRAMATICA_DE_DEMO`, `isAgentFlowRequest`, `livingSystemPlan`
- `src/algoritmos/imersivo/fluxo-agentico.mjs`: `agentFlowTimeline`, `agentFlowFrame`
- `src/algoritmos/imersivo/direcao-de-fluxo.mjs`: `CENAS_DE_FLUXO`, `agentFlowStoryboard`, `agentFlowMap`, `agentFlowRoute`

### Categorias do pipeline

- `cenas-imersivas`: Cenas imersivas 3D e WebGL. Gatilhos: 3d, webgl, imersiv, realidade virtual, robo, fisica, orquestrador, simulacao, blender, three, particula, showroom, vr , orbit, shader, cena 3d, cena imersiv, andar , caminhar, passear, navegavel, maquete, 360, por dentro, explorar o, tour , museu virtual, ambiente virtual, oculos de realidade, metaverso, girar o objeto, girar, ambiente, em tres dimensoes, galeria virtual, passeio, visita virtual, tridimensional, visitar, 360 graus, girar o, modelo do.
- `sistemas-vivos`: Sistemas vivos em escala. Gatilhos: sistema funcionando, sistema vivo, sistemas vivos, demonstracao de plataforma, demo de plataforma, keynote, frota, agentes trabalhando, agentic, fluxo de agente, fluxos de agente, fluxo animado de agente, fluxos animados de agente, replay de agentes, passagem entre agentes, passagem de trabalho entre agentes, robos trabalhando, trabalho continuo, simultane, ao mesmo tempo, muitos elementos, uml animad, uml que se mexe, logos de integra, integracoes, pacotes, fluxo de dados, sala de controle, linha do agora, gemeo digital, fluxo animad, fluxos animad, simul, sem parar, circulando, rodando, robozinho, em movimento, publico virtual, milhares de, centenas de, recalculando, formar filas, operacao funcionando, trabalhando sozinhos, linha de producao, transito, acontecendo, funcionando, em operacao, trabalhando, atendendo, chegando, lotando, drones, caminhoes, entregadores, bonequinhos, andando pel, agentes, cada um, filas.

## Mídia: vídeo, imagem e peças (`midia`)

Em que tamanho, ritmo e série a peça de mídia sai, e o que se deriva dela?

Skill: `skills/video-e-pecas/SKILL.md`. Guias: `orientacoes/midia/`. Receitas: `receitas/midia/`.

### Decisões em ordem

1. Pegar o tamanho e a área segura do catálogo único — `safeArea` — `node src/cli.mjs video --formato 9:16`
2. Aprovar storyboard de 6 painéis e pedir cada cena em cinco partes com bloco de identidade — `buildVideoScenePrompt`
3. Dar ritmo: plano novo a cada 3 a 5 s, cortes nas pausas, melhores clipes por nota — `pacingCheck`
4. Reenquadrar para o vertical pelo assunto — `reframeStrategy`
5. Gerar e conferir a legenda — `captionCheck`
6. Derivar as peças da principal (carrossel, cards, deck) — `derivationTree`
7. Exportar e revisar quadro a quadro — `ffmpegExport`

### Módulos e funções

- `src/algoritmos/midia/tamanhos.mjs`: `safeArea`, `snapTo16`, `cropProof`, `IMAGENS_PAGINA`, `keepDerivatives`, `PROPORCOES`, `TAMANHOS`
- `src/algoritmos/midia/video.mjs`: `PAINEIS_STORYBOARD`, `storyboard`, `sampleScript`, `PARTES_CENA_VIDEO`, `BLOCO_IDENTIDADE_VIDEO`, `buildVideoScenePrompt`, `remotionScale`, `durationInFrames`, `staggerFrames`, `pauseCuts`, `pacingCheck`, `verticalWindow`, `smoothFaceTrack`, `reframeStrategy`, `EXPORTACAO`, `ffmpegExport`, `frameSampling`, `DEFEITOS_QUADRO_VIDEO`, `triageFrame`, `frameTokens`, `FOLHA_QUADROS`, `contactSheetFilter`, `blurredBackgroundFilter`, `scoreClips`, `screenTextVerdict`
- `src/algoritmos/midia/legenda.mjs`: `LEGENDA_ACESA`, `captionPages`, `srtBlocks`, `toSrt`, `captionCheck`, `LEGENDA_ASS`
- `src/algoritmos/midia/pecas.mjs`: `mainFormat`, `derivationTree`, `VARIANTES_TEXTO_POST`, `PARTES_TEXTO_POST`, `LIMITES_INFOGRAFICO`, `checkInfographic`, `minFontForFeed`, `CARROSSEL`, `carouselPlan`, `sliceInfographic`, `LIMITES_DECK`, `checkDeck`, `VEREDITOS_SLIDE`, `DERIVADOS_POR_ORIGINAL`, `REVISAO_TRES_PASSADAS`

### Categorias do pipeline

- `video`: Vídeo. Gatilhos: video, reels, shorts, tiktok, storyboard, legenda, cortes, reel, roteiro, webinar, trilha, render, edicao de video, filme, filminho, segundos, mp4, clipe, vinheta, teaser, trailer, gravacao, edicao do, gravei, filmagem, gravar, narracao, locucao, editar o.
- `pecas-sociais`: Peças sociais. Gatilhos: carrossel, card, capa, miniatura, post, thumb, post , posts, story, stories, feed , instagram, linkedin, thumbnail, arte vertical, arte quadrada, arte pro, arte para, status, insta, pro lado, banner, flyer, panfleto, folheto, encarte, divulgar, divulgacao, anuncio, figurinha, convite, cartao, selo de, zap .
- `apresentacoes`: Apresentações e slides. Gatilhos: apresentacao, deck, palestra, slide, pitch, convencao, apresenta, projetar, projetor, telao, seminario, powerpoint, power point, lamina, plateia, conferencia, para a turma, pra turma, banca, aula , reuniao com.
- `ilustracao-imagem`: Ilustrações e imagens geradas. Gatilhos: imagem, foto, fotografia, arte gerada, ilustra, mascote, personagem, aquarela, gerada, prompt de imagem, a lapis, fundo transparente, pintura, cartoon, quadrinho, estampa, retrato de, vetorial, caricatura, colagem, desenho, desenha um, desenha uma, desenhad, desenhar, ilustrar.

## Código e stack (`codigo`)

Com que stack, onde mora cada estado e como o código fica limpo?

Skill: `skills/stack-moderna-2027/SKILL.md`. Guias: `orientacoes/codigo/`. Receitas: `receitas/codigo/`.

### Decisões em ordem

1. Instalar a stack por camada, com o pesado carregado sob demanda — `node src/cli.mjs stack --camadas <lista>`
2. Medir a defasagem do package.json contra o catálogo de 19/11/2026 e atualizar em lotes: patches e minors num PR, uma major por PR com a nota de migração, major com menos de 30 dias em observação, 0.x com minor contando como major — `stackDrift` — `node src/cli.mjs defasagem --repo <pasta>`
3. Decidir onde mora cada estado — `stateHome`
4. Adotar recurso novo de CSS pela política de Baseline — `baselinePolicy`
5. Auditar vazamento de efeitos e ouvintes — `leakAudit`
6. Escolher o tsconfig pelo cenário (Vite, Next, Node sem build, biblioteca, monorepo, script) com as catorze chaves de rigor — `tsconfigFor` — `node src/cli.mjs tsconfig <cenario>`
7. Trocar no tsconfig as opções descontinuadas no TypeScript 6.0 e removidas no 7.0 — `deprecatedOptions`
8. Decidir se o arquivo roda com node arquivo.ts ou precisa de tsx ou bundler, pela sintaxe apagável — `runStrategy`
9. Tipar os tokens do tema com as const, satisfies e template literal types — `tokensToTypes`
10. Descrever as variantes de um componente como união discriminada de props — `variantPropsType`
11. Modelar o botão de envio como máquina de estados sem envio duplo — `buttonStateMachine`
12. Pôr o tsc --noEmit no laço do agente, com rodadas máximas e correção pelo código de erro — `agentTypeLoop` — `node src/cli.mjs ts-erro <TSxxxx>`
13. Passar as doze conferências de TypeScript antes de publicar, como sugestão — `preDeployChecks`
14. Medir o site para agentes de IA em quatro eixos (descoberta, conteúdo, controle, capacidades): robôs de busca das IAs liberados, Markdown e JSON-LD, política de uso e ações e campos nomeados; falha de leitura fica sem leitura — `agentReadiness`
15. Escolher a superfície para agentes pelo objetivo (ser citado, agente executa a tarefa, peça na conversa, tela gerada pelo agente, copiloto): HTML semântico, robots e sinais, Markdown negociado, WebMCP, MCP Apps, A2UI ou AG-UI — `agentSurfacePlan`

### Módulos e funções

- `src/algoritmos/codigo/react.mjs`: `stateHome`, `leakAudit`
- `src/algoritmos/codigo/typescript.mjs`: `TS_VERSOES`, `CHAVES_RIGOR`, `tsconfigFor`, `deprecatedOptions`, `runStrategy`, `erasableSyntaxCheck`, `TS_ERROS`, `tsErrorFix`, `PASSOS_MIGRACAO`, `migrationPlan`, `tokensToTypes`, `variantPropsType`, `buttonStateMachine`, `nextButtonState`, `agentTypeLoop`, `preDeployChecks`
- `src/algoritmos/codigo/defasagem.mjs`: `OBSERVAR_MAJOR_DIAS`, `CATALOGO_VELHO_DIAS`, `parseVersion`, `versionGap`, `catalogFromStack`, `stackDrift`, `upgradeOrder`
- `src/algoritmos/codigo/agentes.mjs`: `ROBOS_IA`, `parseRobots`, `agentReadiness`, `SUPERFICIES_AGENTES`, `agentSurfacePlan`
- `src/algoritmos/codigo/fronteira.mjs`: `asData`, `oneLine`, `asPath`, `safeVersion`, `safePackage`, `safePath`, `dataBlock`, `AVISO_DE_DADO`
- `src/algoritmos/codigo/orcamento.mjs`: `JANELA_PADRAO`, `contextBudget`

## Qualidade (`qualidade`)

A peça ficou potente, sem cara de IA, e o código está limpo? (só sugere, nunca bloqueia)

Skill: `skills/frontend-exuberante/SKILL.md`. Guias: `orientacoes/qualidade/`. Receitas: `receitas/qualidade/`.

### Decisões em ordem

1. Medir potência e cara de IA, mirando 80 ou mais — `auditExuberance` — `node src/cli.mjs exuberancia <arquivo>`
2. Medir a cara de IA na página renderizada (Inter sozinha, gradiente azul-violeta, herói centralizado com selo, título em gradiente, trio de cartões com ícone, emoji como ícone, eyebrow em série, texto genérico) e situar a página nas faixas medidas em 1.590 landing pages — `aiLookFromRender`
3. Limpar cor solta e classe dinâmica — `auditCss`
4. Varrer CSS e HTML dos botões: hex cru no hover, disabled no envio, animação de layout, vidro sem reserva — `auditButtonCss`
5. Conferir SVG: viewBox, fill e letra efetiva — `auditSvg`
6. Medir a tela renderizada em 390 e 1440 px: cor viva, escala, profundidade, movimento e quadros por segundo — `auditRenderedExuberance` — `node src/cli.mjs tela <arquivo.html>`
7. Mapear o repositório alvo antes da wave 1: stack, rotas, componentes, tokens, fontes e scripts — `node src/cli.mjs mapa <pasta>`
8. Diagnosticar um site pelo link em onze áreas e montar o plano de cinco waves incrementais mais a rodada final — `node src/cli.mjs evoluir <url>`
9. Escrever as premissas de cada wave antes de executar: confiança da medida por área, ganho de cada lacuna pela fórmula, modo da wave (medir primeiro, reconstruir, ampliar, polir ou preservar), guardas das áreas vizinhas e a conferência depois da wave — `wavePremises`
10. Medir o ruído da nota repetindo o diagnóstico do mesmo site sem mudança, para separar avanço de oscilação — `scoreNoise` — `node src/cli.mjs ruido <diagnostico-1.json> <diagnostico-2.json>`
11. Medir a composição da tela antes da cor: sobreposição, título com mais de duas linhas, parágrafo sem justificar, fonte de sistema, texto cortado, página-muro e mídia na tela — `scoreComposition`
12. Comparar a página com as faixas das dez referências de produto (título, seções, parágrafo, altura, tabelas, mídia, fonte) e com as técnicas das dez de vanguarda — `compareWithReferences`
13. Medir na tela a assinatura de movimento e as técnicas de vanguarda presentes, apontando as que as referências usam e a página não tem — `scoreSignature`
14. Medir na tela a cobertura visual: seções com fluxo, gráfico, ícones, painel ou diagrama, ícones e gráficos desenhados — `scoreVisualCoverage`
15. Medir o thumb (presença, pixels reais, genérico ou próprio, texto alternativo) e o conjunto de favicons (vetor, PNG, apple-touch, manifesto) — `scoreSharePreview`
16. Separar evidência válida, cobertura parcial e dado não medido antes de recomendar alterações — `diagnosticCoverage`
17. Escolher investigações por subcategoria, com prova observável e critério de aceite em cada wave — `diagnosticProbePlan`
18. Diagnosticar excesso, redundância e coerência entre rotas sem confundir densidade útil com poluição — `auditClarity`
19. Comparar clareza e preservação de funções em demandas de limpeza — `compareClarity`
20. Vistoriar a entrega real contra o diagnóstico inicial e preservar evidências e limites — `inspectDelivery` — `node src/cli.mjs vistoriar <inicial.json> <final.json>`
21. Selecionar cinco waves dinâmicas para o próximo ciclo sem repetir ganhos validados — `planNextCycle`
22. Encerrar com prompt de continuidade estruturado por contexto, tarefa e provas — `continuationPrompt`
23. Separar a tela para gente do arquivo para agentes de IA e medir seções, títulos, peso e o par .md e .json — `twoReadingsAudit` — `node src/cli.mjs node src/cli.mjs duas-leituras <arquivo.html|url> --antes <versão anterior>`

### Módulos e funções

- `src/algoritmos/qualidade/exuberancia.mjs`: `auditExuberance`
- `src/algoritmos/qualidade/css.mjs`: `looseColors`, `dynamicClasses`, `auditCss`, `auditButtonCss`
- `src/algoritmos/qualidade/svg.mjs`: `auditSvg`
- `src/algoritmos/qualidade/tela.mjs`: `chromaOf`, `pageProfile`, `scoreComposition`, `scoreSignature`, `auditRenderedExuberance`, `scoreStates`, `mergeStatesIntoMetrics`, `combineAudits`
- `src/algoritmos/qualidade/referencias.mjs`: `REFERENCIAS`, `familiaDe`, `faixasDeReferencia`, `FAIXAS`, `compareWithReferences`
- `src/algoritmos/qualidade/diagnostico.mjs`: `classifyResourceFailure`, `compareResources`, `diagnosticCoverage`, `DIAGNOSTIC_PROBES`, `diagnosticProbePlan`, `diagnosticFindings`, `compareDiagnosticSamples`, `clsSessionValue`
- `src/algoritmos/qualidade/clareza.mjs`: `refinementIntent`, `CLARITY_GUIDE`, `CLARITY_WAVES`, `clarityWavePlan`, `auditClarity`, `compareClarity`
- `src/algoritmos/qualidade/continuidade.mjs`: `CONTINUATION_SOURCE`, `inspectDelivery`, `planNextCycle`, `continuationPrompt`, `inspectionToMarkdown`
- `src/algoritmos/qualidade/cara-de-ia.mjs`: `FAIXAS_CARA_DE_IA`, `SINAIS_CARA_DE_IA`, `aiLookFromRender`
- `src/algoritmos/qualidade/premissas.mjs`: `RUIDO_DA_NOTA`, `noiseOf`, `confidenceLabel`, `areaConfidence`, `effectiveGain`, `overallGain`, `expectedGains`, `EFEITOS_CRUZADOS`, `MODOS_DA_WAVE`, `waveMode`, `wavePremises`, `checkPremises`, `rankDecisions`, `scoreNoise`, `baselineNoise`
- `src/algoritmos/qualidade/duas-leituras.mjs`: `FAIXAS_DUAS_LEITURAS`, `twoReadingsAudit`, `compareTwoReadings`
- `src/algoritmos/qualidade/rastro.mjs`: `summarizeTrace`
- `src/algoritmos/qualidade/aceite.mjs`: `describeFunction`, `acceptanceCriteria`, `checkAcceptance`, `auditSummary`
- `src/algoritmos/qualidade/revisao.mjs`: `reviewContract`, `parseReview`, `criteriaFromStyle`, `judgePrompt`, `parseJudgment`, `medianJudgment`
- `src/algoritmos/qualidade/calibracao.mjs`: `agreement`, `drawPreferencePairs`, `preferenceScore`
- `src/algoritmos/qualidade/passagem.mjs`: `handoffFromRecord`
- `src/algoritmos/qualidade/licoes.mjs`: `stackOf`, `lessonKey`, `lessonState`, `functionForArea`, `lessonPrint`, `sameStack`, `lessonTransition`, `lessonEvent`, `validLessons`, `lessonsForPrompt`, `latestLessons`, `crossSiteLessons`, `learningTable`, `corridasNaBase`, `learningTableToMarkdown`, `learningProposal`
