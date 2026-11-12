# Gráficos do Leadlovers: catálogo de 54 formas, paleta calculada, galeria densa e oficinas
Fonte: guia Gráficos do leadlovers2026, brasilgeo.ai/leadlovers2026/design/graficos/ (2026).

## Essência

O guia parte da decisão que a tela alimenta e só depois escolhe forma, técnica de desenho e biblioteca. Ele traz um catálogo de 40 formas clássicas e 14 formas densas (somar, cruzar e empilhar muita informação na mesma tela), cada uma com a pergunta que responde, a codificação visual, o caso em que engana e a receita em ECharts, Observable Plot ou SVG. A cor vem de tokens e de uma paleta categórica de 8 cores calculada em OKLCH (espaço de cor em que a distância numérica acompanha o que o olho vê). O movimento tem 7 usos permitidos, cada um com faixa de tempo, e a constância de objeto (a marca continua sendo a mesma marca depois do filtro) decide se a animação ensina ou confunde. Este arquivo acrescenta ao guia 09 (painéis densos) e ao 17 (planilhas visuais) o que eles não trazem: as 54 fichas de tipo, as regras de eixo e título com números de estudo, as contas da oficina de paleta, a galeria viva de 14 figuras, os 36 exemplos interativos, a oficina de série densa e a auditoria visual.

Termos: small multiples é a grade de gráficos pequenos idênticos; tabela equivalente é a tabela com os mesmos números do desenho, alimentada pela mesma fonte; delta E OK é a distância entre duas cores no espaço OKLab (0 = idênticas, maior = mais diferentes); LTTB (Largest-Triangle-Three-Buckets) é a amostragem que guarda os pontos que mais desenham a forma da linha.

## Regras de construção

### Escolha do gráfico

1. Antes de escolher a biblioteca, escreva numa frase a decisão que a tela alimenta e quem a toma. Relatório de leitura (diretoria na segunda) pede poucos gráficos com meta, comparação e recomendação. Painel de exploração (time de mídia caçando a campanha que sangra) pede filtro, drill-down, período comparado e muitas visões. Os dois aceitam densidade quando a hierarquia está pronta: manchete calculada, número principal, malha de visões.
2. Comparação válida exige a mesma base: mesmo evento, mesma janela, mesmo critério de inclusão. Duas séries com período diferente (uma semana contra um mês) se alinham ou se separam com o limite explicado antes de qualquer escolha de cor.
3. Hierarquia de percepção: posição em escala comum e comprimento vencem ângulo, área e cor. Estudos de 2024 e 2021 matizam a ordem: só cerca de 22% de 109 pessoas reproduziram a ordem clássica inteira, mas posição e comprimento ficaram estáveis e a barra liderou as ordens individuais; a quantidade de marcas na tela pesou cerca de uma ordem de grandeza mais que a escolha do canal visual. Consequência prática: em tela densa, distribua as séries em várias visões alinhadas com poucas marcas cada, em vez de empilhar tudo num gráfico.
4. Limites de séries por gráfico: até 4 com legenda; até 5 com rótulo direto na ponta; até 8 só com marcador e traço distintos; acima disso, small multiples ou o grupo "Outros".
5. Ordem das categorias: por valor, do maior para o menor, quando a pergunta é "qual é maior"; categorias ordinais (etapa do funil, faixa de horário, dia da semana) mantêm a ordem natural.
6. Tetos de simplificação adotados no catálogo: 15 categorias na barra ordenada (acima disso, as 10 maiores mais "Outros"), 3 séries por grupo nas colunas agrupadas, 8 degraus no waterfall, 3 fatias na rosca, 8 retas no slope chart, 4 anotações na linha anotada, 5 camadas na área empilhada.
7. Small multiples: a exatidão cai de forma linear a cada painel acrescentado (estudo de 2025 com 2 a 70 painéis, sete tarefas); destacar o painel que diverge atenua a perda. Prefira poucos painéis, escala idêntica em todos e a exceção marcada com cor e rótulo.
8. Painel de uma página: no máximo 11 indicadores, cada um com meta, período comparado e denominador; bullet chart para meta contra realizado, waterfall para variação, variance table para valor exato. Velocímetro, pizza e 3D ficam fora.

### Título, eixo e escala

9. O título afirma a conclusão e coincide com o traço mais saliente do desenho; o subtítulo carrega métrica, recorte e período. Exemplo: "Assistentes de IA já são o segundo canal de leads" com a linha "leads por canal de origem, agosto de 2026, base do CRM". Quando texto e destaque divergem, o leitor segue o gráfico; o texto é lembrado primeiro em 83% dos casos (estudo com 104 pessoas), por isso manchete errada pesa mais que eixo mal escolhido.
10. Em painel que atualiza sozinho, a manchete sai do dado pela mesma regra que gera o número. Manchete escrita à mão envelhece na primeira atualização.
11. Eixo: barra e área partem sempre do zero (codificam comprimento e superfície). Linha e dispersão podem começar acima de zero se o eixo escrever onde começa e o corte parte de número redondo. O mesmo valor parece maior perto da ponta alta do eixo: registre o domínio usado.
12. Fora do catálogo: eixo duplo, eixo invertido e eixo de tempo com intervalos irregulares desenhados como regulares. Única exceção nomeada: o Pareto, cuja escala da direita é o acumulado da mesma grandeza, de 0 a 100, escrito por extenso. Duas grandezas diferentes viram dois gráficos alinhados pelo mesmo eixo X.
13. Média e distância entre séries se desenham, porque o olho erra as duas: a média a olho na linha erra cerca de 3% contra 0,7% nos pontos, e a distância entre duas linhas que sobem juntas é subestimada. A média entra como linha de referência rotulada; a diferença entre séries vira uma série própria.
14. Incerteza aparece no desenho: taxa sobre base pequena ganha intervalo (barra de intervalo) ou pontos de frequência (quantile dotplot, cada ponto vale uma fração igual da distribuição; o leitor conta pontos em vez de estimar área). O subtítulo diz se o intervalo é de confiança ou de predição. Para comparar razões de bases diferentes, a tabela com a razão já calculada ganhou das barras.
15. Antes de publicar, pergunte "o que você conclui deste gráfico?" a 2 ou 3 pessoas de fora do projeto; num estudo, só 41% das respostas coincidiram com o objetivo de quem desenhou.

### Catálogo: do que perguntar à forma

16. Escolha pela pergunta (tabela completa das 54 fichas em Especificações). Famílias: comparar categorias (1 a 11), acompanhar o tempo (12 a 18), meta, variação e parte do todo (19 a 22), relação e distribuição (23 a 29), matriz, calendário e mapa (30 a 40), mais as 14 formas densas (41 a 54).
17. Cada forma do catálogo declara quatro coisas: pergunta que responde, codificação que o leitor usa, caso em que engana e receita. Toda figura nasce com os dados em tabela equivalente e uma frase dizendo como ler.
18. Forma que exige treino (streamgraph, horizon, coordenadas paralelas, Marimekko, chord) vive em painel de investigação, perto de uma visão simples que confirme a leitura. Em reunião de decisão entra como apoio; a manchete continua calculada.
19. Streamgraph leva no subtítulo "mostra a forma geral, sem escala de leitura" e nunca é a única visão de uma decisão.
20. Beeswarm tem teto de 3 cores (qualquer par de marcas encosta). Em dispersão, mapa, beeswarm e matriz de dispersão, use só as 3 primeiras cores da paleta e passe o resto para "Outros", small multiples ou destaque por interação.
21. Quebra de eixo só no eixo de tempo (pausa de campanha, fim de semana em série comercial), com datas reais, início, fim e motivo escritos junto da quebra, no máximo 2 por figura. Quebra no eixo de valor da barra continua vetada. Versão potente (extensão): `breaks` do ECharts 6 em eixo de valor quando um canal gigante esmaga os outros, com recorte em zigue-zague, clique para expandir e o valor escrito na barra.

### Somar e empilhar

22. Só a camada encostada na linha de base se compara com precisão. A camada que a decisão acompanha vai embaixo; o eixo parte de zero; o total ganha rótulo ou linha própria no topo.
23. Ordem das camadas fixa em todos os gráficos da tela e igual à da legenda: a maior e mais estável embaixo, "Outros" sempre no topo. A cor segue a entidade, então filtrar uma série não repinta as outras.
24. Separador de 2 px na cor da superfície entre segmentos e entre áreas (traço da área com `lineStyle.color` igual à superfície).
25. Empilhe só o que soma de verdade: partes de um mesmo total, sem pessoa ou lead contado duas vezes. Nunca empilhe taxas ou médias.
26. Positivo e negativo: `stackStrategy: 'samesign'` (padrão do ECharts) empilha cada sinal para o seu lado. Use a barra empilhada divergente quando os dois lados são a notícia; nela o nível mais forte entra depois do mais fraco em cada lado e o nível neutro fica ao lado, fora da pilha.
27. Absoluto responde "quanto cresceu"; 100% responde "quem ganhou participação". Quando o total muda muito, mostre as duas lado a lado, da mesma tabela.
28. Hora de virar matriz: mais de 5 camadas, camadas que se cruzam, segmento com menos de 2 px, ou a pergunta "qual canal cresceu mais". Saem a pilha e entram a matriz tempo x categoria (coordenada `matrix` do ECharts 6), os small multiples ou o horizon chart.
29. Área empilhada com fantasma e meta: até 5 camadas, ano anterior em linha tracejada sem preenchimento, meta em traço contínuo por cima de tudo (z maior), separador de 2 px. Com 12 pontos ou menos a leitura é ponto a ponto; acima disso, série contínua.

### Camadas no mesmo eixo e visões empilhadas

30. A visão de destaque carrega até 6 camadas sobre o mesmo eixo, sempre na mesma escala e na mesma ordem de desenho, da mais fraca para a mais forte: grade, faixa de intervalo, área do valor, período anterior em fantasma, média móvel, meta, linha atual, marcador do último valor, anotações. Cada camada tem traço próprio: tracejado para o fantasma, pontilhado para a média, contínuo grosso (2,5 a 3 px) para a meta.
31. Faixa de intervalo em ECharts: duas séries com o mesmo `stack`, a primeira com o limite inferior e linha transparente, a segunda com a largura da faixa e `areaStyle` de opacidade 0,14.
32. Grandezas diferentes viram visões empilhadas, um eixo X por coluna, todas com o mesmo eixo de tempo: `axisPointer.link` para o cursor em todas, `dataZoom` com `xAxisIndex` de todas, ou `echarts.connect` entre instâncias com o mesmo `group`. Grade de cada visão com cerca de 170 px de altura e passo de 210 px.
33. Teto de leitura: 12 visões por tela, em até 3 faixas nomeadas (por exemplo Resultado, Explicação, Operação). Acima disso, duas páginas ou carrossel com marcadores.
34. Filtro por clique ou pincel vale para todas as visões; a regra (global, união ou interseção) fica escrita junto do botão Limpar, sempre visível.

### Rótulos, dica e tela cheia

35. Escreva no desenho o último valor, o máximo, o mínimo e os eventos anotados, nunca um número em cada ponto. Grade com 4 a 6 linhas em tom de fundo. Colisão de rótulo se resolve com `labelLayout: { hideOverlap: true, moveOverlap: 'shiftY' }`; a dica devolve o valor escondido.
36. Dica rica: ao passar o mouse num corte, mostra todas as séries daquele corte em ordem de valor, o total, a participação de cada série e a variação contra o mesmo mês do ano anterior. É a tabela daquela coluna aberta no lugar. No toque fica aberta até ser dispensada. Formatação por `Intl.NumberFormat('pt-BR')`.
37. Tela cheia pela Fullscreen API com modo parede (letra maior, sem menu); o gráfico chama `resize()` no evento `fullscreenchange`.
38. Tamanho por papel numa grade de 12 colunas que usa a largura toda em 1280, 1440, 1920 e 2560 px (tabela em Especificações). O curso do guia 09 fixa o número principal em 56 px; o Leadlovers sobe para 48 px ou mais como piso do prompt (extensão exuberante: 88 a 120 px).

### Marcas por pixel e volume

39. Um gráfico de 1.200 px de largura não mostra mais de 1.200 pontos distintos numa linha. Em linha, passe de 1 ponto por pixel e ligue `sampling: 'lttb'`. Em barra, no mínimo 3 px de largura e 2 px de vão; acima de cerca de 60 barras a forma vira linha ou histograma. Em dispersão, marcador de 8 px ou mais com anel de 2 px na cor da superfície, e canvas com `large` acima de cerca de 2 mil marcas.
40. Ordem de uso das seis ferramentas do ECharts 6.1 para muitos dados: mostrar menos pontos (`sampling`), depois `large`, depois `progressive`, depois `animationThreshold`, `dataZoom` com `filterMode` e, por fim, `dataset` (uma fonte para várias visões). Detalhes em Especificações.
41. Agregação não apaga o pico: média por bloco dilui o pico isolado (na oficina, o pico do e-mail das 20h sumiu). Quando limites importam, agregue por extremos (primeiro, mínimo, máximo e último de cada bloco, em ordem de índice) ou use `sampling: 'minmax'`. Média só responde pergunta sobre nível médio. Lacuna em série real quebra o caminho, nunca une os lados.
42. SVG para figuras editoriais e painéis de leitura (até cerca de mil elementos, o limite citado no manual do ECharts); Canvas com `useDirtyRect: true` para milhares de marcas e atualização frequente; WebGL (echarts-gl 2.1.0, deck.gl) para centenas de milhares de pontos. O SVG gasta menos memória e pode ir melhor em Android de entrada: confirme no aparelho mais fraco do público.
43. Carregue o ECharts por `import()` só quando a figura chega perto da tela (`rootMargin` de 300 px), chame `dispose()` quando sai, meça o desenho pelo evento `finished` e as tarefas longas (acima de 50 ms) com `PerformanceObserver`. Meta de resposta: INP de 200 ms ou menos.
44. Em celular de entrada baixe `animationThreshold` para 500 (padrão 2.000); acima do limite a entrada orquestrada some, então o estado final já precisa ler bem.

### Cor

45. Cada cor faz um de quatro trabalhos: categórica (qual série, 8 cores em ordem fixa), sequencial (quanto, um matiz do claro ao escuro), divergente (de que lado de uma referência, dois matizes com cinza no meio) e status (bom, atenção, crítico). Texto nunca usa a cor da série; fica nas tintas de texto e a marca colorida ao lado carrega a identidade.
46. Paleta categórica de 8 em ordem fixa, uma variante por tema (valores em Especificações). A mesma cor para a mesma entidade em gráfico, tabela e legenda. A 9ª série nunca ganha cor gerada: vira "Outros" cinza.
47. Sequencial de 7 passos de um azul: do claro ao escuro no tema claro e do escuro ao claro no escuro, para o valor maior sempre se destacar da superfície. Divergente de 7 passos: 3 de laranja, cinza neutro no meio (`--div-4`, nunca com matiz), 3 de azul. Status usa tons fora da paleta categórica para "crítico" nunca se confundir com a sétima série.
48. Em tela densa, a cor vai para o que muda a decisão. O resto fica em cinza de contexto e ganha cor ao passar o mouse, tocar ou filtrar (padrão das coordenadas paralelas e do horizon).
49. Todo hexadecimal mora num token CSS; o JavaScript lê com `getComputedStyle` e relê ao trocar o tema (`setOption` de novo). Zero `#` nos scripts de gráfico.
50. Textura como segundo sinal (extensão): padrão de hachura em SVG com `pattern` (45 graus numa série, 135 em outra, pontos numa terceira) e `decal` do ECharts, útil em série que precisa se distinguir sem cor, como impressão em preto e branco.

### Paleta calculada (oficina de cores)

51. Roteiro de 6 passos para gerar paleta em OKLCH: (1) 8 matizes bem espaçados, alternando quentes e frios, começando pelo azul da marca; (2) claridade entre 0,50 e 0,62 no tema claro e entre 0,61 e 0,66 no escuro, croma entre 0,11 e 0,19, reduzido quando a cor sai do sRGB; (3) converter para hexadecimal reduzindo o croma em passos de 0,002 até caber; (4) medir a distância entre vizinhas em delta E OK, com piso de 0,15 na visão comum; (5) quando um par vizinho fica perto, reordene antes de trocar a cor (mexer no matiz é o último recurso); (6) gravar um token por posição e por tema, com teste que reprova o build se alguém trocar uma cor sem passar nas contas.
52. O validador da casa confere: claridade OKLCH entre 0,43 e 0,77 no tema claro e entre 0,48 e 0,67 no escuro; croma de 0,10 ou mais (abaixo disso a cor vira cinza); vizinhas a 15 ou mais de distância na escala do validador (delta E OK x 100) na visão comum. Na paleta da casa o par vizinho mais próximo é Magenta e Índigo no claro (delta E OK 0,221) e Lilás e Ouro no escuro (0,217).
53. Entre quaisquer duas das oito cores a separação é menor (no tema claro Azul e Índigo ficam a 0,081). Em pilha, barra e linha só vizinhas se encostam e a ordem fixa resolve; em dispersão, mapa e beeswarm vale o teto de 3 cores (regra 20).
54. A oficina de paleta, no navegador, recebe de 2 a 8 séries (nome, seletor e hexadecimal sincronizados) mais 2 fundos e devolve: a razão entre cada cor e cada fundo, o par mais próximo em delta E OK, o alerta abaixo de 0,1 (cinco vezes o limite de 0,02 que a CSS Color 4 adota como diferença apenas perceptível), a prévia de barras nos dois fundos com o nome escrito ao lado e o botão "Sugerir ajuste", que percorre a claridade de 0 a 1 em 1.000 passos mantendo croma e matiz, reduz o croma até caber no sRGB e escolhe a claridade mais próxima da original que passa nos dois fundos. O ajuste mexe só na claridade para preservar o matiz da marca. As contas completas estão na receita de paleta (arquivo de receitas).
55. Nome escrito junto da marca (ponta da linha, lado da barra) no lugar da legenda separada: a legenda só reforça.

### Movimento nos gráficos: 7 usos

56. Movimento entra no gráfico quando carrega informação (de onde veio, para onde foi, o que mudou). Fora dos 7 usos o gráfico fica parado. Tabela de tempos em Especificações.
57. Constância de objeto: cada série tem `id` estável e cada item tem `name` (ECharts); no D3 a junção `.data(dados, d => d.id)` usa a chave da entidade, nunca o índice. A cor segue a entidade e não a posição.
58. Gatilho declarado em toda animação (ação da pessoa, entrada na tela ou rolagem). No DOM anime só `transform` e `opacity`; em canvas, quadro a quadro por `requestAnimationFrame`. Estado final no CSS base, nunca `opacity: 0` de partida. Nada gira ou pulsa sem dado novo; nada pisca mais de 3 vezes por segundo.
59. Reprodução do tempo começa parada, com passo de 400 a 1.000 ms (galeria: 700 ms), botão de pausa, a posição visível e a matriz ou os small multiples ao lado como leitura completa. No celular, painéis pequenos lado a lado venceram a animação para comparar momentos (estudo com 96 pessoas).
60. Faixas de duração: a maioria das animações cabe em 100 a 500 ms; feedback simples cerca de 100; mudança grande de tela de 200 a 300; acima de 400 a transição vira espera. Entrar demora um pouco mais que sair. A animação explica causa e efeito se começa até 0,1 s depois da ação. Cadeia com stagger: 60 a 90 ms entre itens, até 12 itens, total de até 1.600 ms em painel denso e 800 ms em painel de até 6 itens.
61. Corrida de barras (extensão): `realtimeSort: true`, `label.valueAnimation`, eixo de categoria com `animationDurationUpdate: 300`, easing linear de 650 ms por passo e o mês escrito grande no canto (`graphic`, 36 px).
62. Evite revelar texto com a rolagem e paralaxe em dado: atrasam a leitura e deixam telas vazias. Movimento guiado pela rolagem serve para barra de progresso, revelar ao entrar e narrativa com gráfico, nunca para esconder um dado.

### Dados conferíveis, estados e formato brasileiro

63. A fonte fornece os valores e o agente prepara a visualização. A spec referencia a fonte; nenhum valor digitado à mão; lacuna continua `null`; valor sem origem é rejeitado. Antes de publicar, confira total, mínimo, máximo e número de linhas contra a consulta de origem.
64. Gráfico gerado por IA passa por 3 portões, nesta ordem, e o primeiro não prova os outros: executa (a spec passa no validador e renderiza), é fiel à base (total, extremos e contagem batem, a lacuna segue `null`) e é legível (título com conclusão, eixos honestos, tabela). Estudos mostram alucinação em 6 de 100 gráficos gerados e erro de execução de 4,5%.
65. Contrato de entrada por linha: id único em minúsculas, período `AAAA-MM`, contatos inteiro sem sinal, vendas `null` ou inteiro entre 0 e contatos. Preserve três situações distintas: ausência (`null`), zero e base zero. Um id repetido derruba o conjunto e aponta a linha. Taxa: `null` vira "Sem informação", contatos 0 vira "Sem base: zero contatos", senão vendas / contatos.
66. Sinais do IBGE na tabela: `-` zero exato (desenha zero); `..` não se aplica (não desenha); `...` não disponível (lacuna visível, sem interpolar); `x` omitido (não desenha e não entra em total que o revele); `0`, `0,0` zero por arredondamento (desenha zero e mantém o original na exportação). Uma nota geral explica os sinais usados.
67. Número em português: vírgula decimal, ponto de milhar, mês abreviado em minúsculas, unidade escrita. `notation: 'compact'` dá "1,2 mil", "3,4 mi", "5,6 bi" (espaço inseparável U+00A0 entre número e "mil"); `style: 'percent'` com `maximumFractionDigits: 1` dá "32,8%"; diferença entre taxas em "p.p."; moeda "R$ 1.234,50" (espaço inseparável depois de "R$"); rótulo de eixo "set/26" montado à mão, data completa na dica.
68. Estados do gráfico, cada um com frase de causa e próxima ação: carregando (nada até cerca de 1 s, depois esqueleto com a forma do gráfico, só no primeiro carregamento), atualizando (mantém o desenho anterior e marca a atualização), sem credencial, fonte fora do ar (último valor válido marcado como antigo), sem série (recorte escrito), sem massa (contagem bruta no lugar da taxa quando a base é pequena, por exemplo abaixo de 100), dado atrasado (as duas datas: rotina rodou em e dado mais recente de). Vazio sem explicação parece queda a zero.
69. Fonte, data e dono visíveis junto do gráfico; denominador explícito em toda porcentagem; filtro e período comparado na URL (`URLSearchParams` com `history.pushState`, Voltar e Avançar reaplicam o recorte por `popstate`).

### Celular (390 px)

70. A versão de 390 px é desenhada pela tarefa que preserva (tabela em Especificações). Rótulo de 12 px ou mais medido na tela (14 px no desktop); nenhuma rolagem horizontal da página; dica abre por toque e fica até ser dispensada; zoom vira botão ou controle de período. Figuras do catálogo sem versão própria rolam na horizontal dentro do quadro (largura mínima de 600 a 700 px) com a tabela logo abaixo.

### Exemplos interativos (36)

71. Cada formato do catálogo tem um exemplo interativo em 5 famílias (comparar categorias, acompanhar o tempo, ler metas e variações, investigar distribuições, explorar mapas e fluxos). Padrão de cada exemplo: pergunta na forma de título, seletor de cenário (por exemplo turma de abril ou de maio) que troca os dados mantendo a mesma escala, animação breve com botão "Repetir animação", marcas selecionáveis que mostram o valor, tabela conferível dos mesmos dados do cenário e aviso de dado fictício.
72. Técnica dos exemplos: SVG gerado por funções puras (`rect`, `dot`, `path`, `line`, `text`, `mark`) num `viewBox` de 720 x 360, margens de 70 a 630 px no eixo X e de 84 a 278 px no eixo Y, cor por `var(--gxi-c1)` a `var(--gxi-c8)` e grade por `var(--gxi-grid)`. Cada marca é um grupo com `<title>` e `data-gxi-detail`; o mesmo `render(state)` alimenta a figura e a tabela. Adote esse padrão para biblioteca própria de miniaturas sem dependência.
73. Cenários de um mesmo exemplo nunca mudam os limites do eixo: o leitor compara posições, não escalas.

### Galeria viva (14 figuras)

74. A galeria monta 14 formas funcionando juntas: eixos de tempo alinhados, dica sincronizada, filtro cruzado com a regra escrita, troca de visão no mesmo espaço e tela cheia. Cada figura carrega só quando entra na tela. Dados fictícios por semente fixa (gerador `mulberry32`-like de 32 bits com `gauss()` por Box-Muller), 8 canais, 26 semanas, 6 clientes, 12 meses.
75. Figuras e a técnica de cada uma (lista em Especificações). Tamanhos: figura padrão `clamp(340px, 26vw, 460px)`, figura grande `clamp(480px, 34vw, 640px)`, horizon com 300 px, streamgraph e volume `clamp(360px, 24vw, 480px)`; grade de 12 colunas com figura de 6 colunas e as largas (matriz, splom, volume, rio) em 12.
76. Cada figura vem com título que é a conclusão, descrição curta, opção e código copiável com botão "Copiar código" e, nas de tempo, o botão Reproduzir.
77. Cem mil pontos (extensão): linha com `sampling: 'lttb'` e `progressive: 0`, ou dispersão com `large: true`, `largeThreshold: 2000`, `symbolSize: 2`, `dataZoom` inside com zoom por Ctrl mais roda e slider de 22 px; o tempo de desenho aparece num mostrador durante o desenvolvimento.

### Oficina de série densa

78. A oficina compara SVG e Canvas com a mesma série antes de trocar de renderizador: carga sintética determinística (`60 + sin(i/17) * 20`, mais 100 no índice central), 500, 5.000 ou 50.000 amostras, eixo vertical fixo de 0 a 200, três tratamentos (todos os pontos, média por 50, extremos por 50) e três marcos de `performance.now()` (geração, preparação e envio, até dois quadros).
79. Resultados a esperar: com média por 50 o pico exibido é menor que o original; com extremos por 50 os dois picos são iguais; pontos desenhados são 10, 100 e 1.000 com média e até 40, 400 e 4.000 com extremos. O relatório registra navegador, dispositivo, largura e a mediana de 3 execuções por configuração, e declara que o terceiro intervalo não mede INP nem isola a GPU.
80. Falhas conhecidas e correção: Canvas borrado em tela densa (multiplique largura e altura do bitmap por `devicePixelRatio`, limitado a 2, e `context.scale`); linha some ao trocar o tema (leia a cor com `getComputedStyle` no momento do desenho e redesenhe por `MutationObserver` em `data-theme`); duas medições em sequência misturam resultados (contador de execução); CPU consumida após sair da página (no `pagehide`, cancele o quadro e desconecte `ResizeObserver` e `MutationObserver`).

### Bibliotecas (novembro de 2026)

81. Uma biblioteca principal por projeto para manter paleta, tipografia, dica e animação consistentes; a segunda exige um caso que a primeira não cobre e justificativa de manutenção. Escolha na tabela de Especificações; primeira tentativa para painel operacional é o ECharts 6.1.
82. Observable Plot e Vega-Lite entram para figura editorial e análise declarativa (small multiples por `facet`, slopegraph, dispersão com `Plot.text`); D3 para peça única com anotação e narrativa, onde a chave de junção resolve a constância; visx quando vários painéis React partilham a linguagem visual. Quando o formato pedido não existe em catálogo e carrega narrativa própria, o caso vira D3 com prazo de projeto.
83. Licença conferida antes de integrar: ApexCharts (Community para receita anual abaixo de US$ 2 milhões; senão Commercial ou OEM), Highcharts (comercial), MUI X (recursos pagos).

### Auditoria visual de gráfico

84. Antes de publicar, audite o painel nos dois temas, nesta ordem (itens 1 a 8 abaixo; prompt pronto na seção própria): rótulos e valores de eixo legíveis nos dois fundos, forma distinguida além da cor (rótulo, traço ou marcador), tabela equivalente por gráfico, fonte, data e denominador em todo número, filtro e período sobrevivem à cópia da URL, caça aos truques de eixo e escala pelo nome, título coerente com o traço saliente, estados cobertos.
85. Lista nomeada de truques para varrer gráfico a gráfico: eixo truncado em barra ou área; eixo duplo com grandezas diferentes; eixo invertido; eixo de tempo com intervalos irregulares; ordem inadequada das categorias; dado ausente desenhado como zero ou interpolado; falta de escala ou de unidade. Nomear os truques no prompt melhorou a detecção por modelo.
86. Taxas de erro medidas por truque (ordem de grandeza): eixo de tempo irregular cerca de 15,4 vezes mais erro nas pessoas; eixo Y invertido 7,1 vezes; eixo duplo 6,3 vezes; barra truncada 1,4 vez. Modelos multimodais acertam 33,08% das perguntas com eixo duplo, 32,14% com barra truncada, 25,42% com eixo invertido: entregue a tabela, não só a imagem.
87. Quando o leitor é uma máquina: rastreadores de IA não executam JavaScript, então resumo e tabela vão no HTML entregue pelo servidor; descrição gerada dos dados em 4 níveis (construção: tipo, eixos, unidade, período; estatística: extremos, média, lacunas com o número; tendência: direção, mudança de ritmo, exceção; contexto: causa provável marcada como interpretação); CSV para download quando o dado é real.
88. Auditoria de layout do painel (extensão exuberante): 12 visões no máximo, números principais de 48 px ou mais, nenhuma coluna central estreita, `max-width` de 1100 px proibido, gráfico em largura de 100% da célula, altura declarada em pixels em toda caixa de gráfico.

## Especificações

### Tamanho por papel (grade de 12 colunas em 1280, 1440, 1920 e 2560 px)

| Papel | Altura | Colunas | Letra | O que leva |
|---|---|---|---|---|
| Manchete | uma linha | 12 | 20 a 28 px | Frase com a conclusão, gerada pela mesma regra que calcula o número |
| Número principal | 120 a 160 px | 3 | 48 px ou mais | Valor, denominador, comparação com período anterior e com a meta, fonte e data |
| Gráfico de destaque | 480 a 640 px | 8 a 12 | 14 px nos rótulos | A visão que a decisão usa, com as camadas de referência |
| Gráfico de apoio | 300 a 400 px | 4 a 6 | 13 a 14 px | Explicação do destaque: por canal, segmento, etapa |
| Múltiplo pequeno | 140 a 200 px | 2 a 3 | 12 px | A mesma métrica em vários grupos, mesma escala |
| Linha de tabela com sparkline | 28 a 36 px | 12 | 14 px | Valor exato, variação e forma da série |
| Celular (390 px) | 320 a 400 px por visão | 1 | 12 px medidos na tela | Pilha na ordem da decisão |

### Mapa pergunta, forma e codificação (catálogo 1 a 40)

| # | Forma | Responde | Quando evitar |
|---|---|---|---|
| 1 | Barra ordenada | Qual categoria é maior, em ordem decrescente | Mais de 15 categorias: corte nas 10 maiores e agrupe o resto |
| 2 | Colunas agrupadas | Como 2 ou 3 séries se comparam em cada período | Mais de 3 séries por grupo: small multiples |
| 3 | Colunas empilhadas | Quanto cada segmento soma e como o total muda | Evolução de segmento do meio da pilha |
| 4 | Barras 100% empilhadas | Como o mix muda quando o total pouco importa | Valor absoluto necessário |
| 5 | Barra divergente | Quem ficou acima e quem abaixo da meta, e por quanto, a partir de um zero central | Unidades diferentes sem normalizar |
| 6 | Barra espelhada | Como dois grupos se distribuem na mesma escala (antes e depois) | Escalas diferentes dos dois lados |
| 7 | Lollipop | Ranking com menos tinta; posição do ponto | Diferenças pequenas entre valores |
| 8 | Gráfico de pontos por categoria | Várias séries por categoria sem a tinta de muitas barras | Pontos sobrepostos no mesmo valor |
| 9 | Haltere (dumbbell) | Quanto cada segmento mudou entre dois momentos | Mais de dois momentos: slope ou linha |
| 10 | Slope chart | Quem subiu e quem desceu entre dois períodos | Mais de 8 categorias (novelo de retas) |
| 11 | Bump chart | Como o ranking mudou ao longo do tempo | Quando o valor importa mais que a ordem |
| 12 | Linha com meta | Acima ou abaixo do combinado, e há quanto tempo | Menos de 5 pontos: colunas |
| 13 | Linha multissérie com rótulo direto | Várias séries lado a lado, nome na ponta direita | Mais de 5 séries: small multiples |
| 14 | Linha anotada | O que aconteceu no ponto de inflexão | Mais de 4 anotações |
| 15 | Linha em degrau | Valores que mudam aos saltos (fila, estado) | Série contínua (inventa patamares) |
| 16 | Área | Quanto se acumulou até aqui | Proporção ou taxa |
| 17 | Área empilhada | Total e qual origem puxa o crescimento | Evolução de faixa do meio |
| 18 | Cartão de indicador com sparkline | Número de agora, variação e forma dos últimos meses | Mais de um número principal por cartão |
| 19 | Bullet chart | Meta contra realizado com faixas ruim, aceitável, bom; substitui o velocímetro em todos os casos | Nunca no portal |
| 20 | Waterfall | De onde veio a diferença entre partida e chegada | Mais de 8 degraus: agrupe os pequenos |
| 21 | Pareto | Quais poucas causas explicam a maior parte, marca de 80% | Causas não exclusivas |
| 22 | Small multiples | Qual segmento foge do padrão | Escalas diferentes por painel; painéis demais |
| 23 | Dispersão | Se duas medidas andam juntas | Mais de 2 mil observações: densidade ou canvas |
| 24 | Bolhas | Três medidas, a terceira na área | Terceira medida é a mais importante: merece eixo |
| 25 | Dispersão conectada | Evolução conjunta de duas medidas no tempo | Trajetória se cruza várias vezes |
| 26 | Histograma | Distribuição e cauda | Faixas desiguais sem ajustar a altura pela largura |
| 27 | Box plot | Mediana, quartis e extremos por segmento | Leitor leigo sem frase explicando cada traço |
| 28 | Gráfico de tiras | Cada observação individual, mediana em traço | Centenas de pontos por linha |
| 29 | Barra de intervalo | Estimativa e incerteza contra referência | Intervalos sem método definido |
| 30 | Mapa de calor | Em que dia e hora, com o número na célula | Escala não sequencial de um tom (arco-íris) |
| 31 | Calendário de calor | Ritmo diário em semanas, uma célula por dia | Valor que exige precisão |
| 32 | Mapa de blocos (tile grid) | Geografia sem esmagar estados pequenos | Quando a área real importa |
| 33 | Treemap | Peso de cada família, área; número escrito | Mais de 2 níveis ou retângulos pequenos demais |
| 34 | Funil | Quanto sobra em cada etapa e qual perde mais | Etapas não sequenciais |
| 35 | Sankey | De onde vem e para onde vai | Mais de 2 colunas e 10 nós |
| 36 | Linha do tempo (Gantt) | O que começa quando, progresso e o hoje | Dezenas de tarefas dependentes |
| 37 | Matriz de cem (waffle) | De cada 100, quantos; cada quadrado vale 1% | Casas decimais ou mais de 4 categorias |
| 38 | Rosca de até 3 fatias | Parte contra o todo, total no meio | 4 fatias ou mais, ou dois períodos. Se ficar, marque 1/4, 1/2 e 3/4 no círculo |
| 39 | Tabela de variação com barras embutidas | Valor exato contra plano e período anterior | Pergunta de forma (tendência, sazonalidade) |
| 40 | Marimekko | Duas proporções: volume na largura, composição na altura | Sem frase de explicação em prosa |

### Formas densas (41 a 54)

| # | Forma | Responde | Quando usar | Quando recusar | Receita |
|---|---|---|---|---|---|
| 41 | Área empilhada com fantasma e meta | Quanto somamos, de que canal e contra ano anterior e meta | Partes somam; até 5 camadas | Séries se sobrepõem | `line` com `stack` e `areaStyle` |
| 42 | Barra empilhada divergente | Onde a avaliação pende para o lado ruim | Escala de opinião de 4 níveis | Mais de 2 níveis por lado | `bar` com `stack`, sinal por nível |
| 43 | Streamgraph | Forma geral: o que cresce, o que some | 12 semanas ou mais, até 8 camadas | Leitura de valor | `themeRiver` com `singleAxis` de tempo |
| 44 | Ribbon | Quem subiu de posição e quanto vale | Até 6 categorias, poucos períodos | Posições não mudam | série `custom` com `renderItem` |
| 45 | Ridgeline | Forma da distribuição por grupo | 4 a 20 grupos ordenados | Poucas observações por grupo (< 30): beeswarm | `line` suave com `areaStyle.origin` |
| 46 | Horizon chart | Qual canal desviou, para que lado e quando | 10, 20, 100 séries da mesma unidade em linhas de 40 a 60 px | Leitor de primeira viagem sem explicação | 3 bandas positivas e 3 negativas por série |
| 47 | Beeswarm | Quantos casos por faixa, mediana, quem foge | 20 a poucas centenas de casos por grupo | Milhares de casos | `scatter` com `jitter` do eixo de categoria |
| 48 | Heatmap com marginais | Onde o volume se concentra e totais de linha e coluna | Duas dimensões e total relevante | Valor exato de muitas células | 3 grades: `heatmap` mais 2 `bar` |
| 49 | Matriz tempo x categoria | Evolução de cada categoria lado a lado | Mais de 8 categorias | A soma é a notícia | coordenada `matrix` com um `line` por célula |
| 50 | Matriz de dispersão | Que pares de medida andam juntos | 3 a 6 medidas, 12 casos ou mais | Reunião sem tempo de exploração | N x N grades; histograma na diagonal |
| 51 | Sunburst | Como o todo se divide em 2 ou 3 níveis | Hierarquia que soma, clique abre ramo | Comparar irmãos com precisão | `sunburst` com `emphasis.focus: 'ancestor'` |
| 52 | Chord | Quem troca com quem | 4 a 8 nós com fluxos nos dois sentidos | Fluxo em etapas (Sankey) | série `chord` (ECharts 6) |
| 53 | Coordenadas paralelas | Perfil de cada caso em muitas medidas | 4 a 8 medidas com pincel nos eixos | Duas medidas (dispersão) | `parallel` com cinza de contexto |
| 54 | Linha do tempo com eixo quebrado | Antes e depois de um intervalo sem dado | Pausa declarada, só eixo de tempo | Esconder queda | `xAxis.breaks` com `breakArea` |

### Regras específicas de cada forma densa

| Forma | Regra com número |
|---|---|
| Streamgraph | Aviso no subtítulo "mostra a forma geral, sem escala de leitura"; borda de 2 px na cor da superfície |
| Ribbon | Recalcule a pilha em cada período do menor para o maior; a cor segue a categoria, nunca a posição; o total de cada coluna vai na tabela |
| Ridgeline | Um matiz só em passos com a ordem do tempo, 2 px de superfície no contorno, mesma altura máxima em todas as linhas |
| Horizon | Divida o valor em faixas de altura igual, sobreponha e dobre o lado negativo para cima; com 3 faixas a figura ganha o triplo de resolução na mesma altura; cor mais escura vale mais, da paleta divergente |
| Beeswarm | Altura do enxame só evita sobreposição, a posição horizontal traz o valor; id do caso para o clique abrir o detalhe; teto de 3 cores |
| Heatmap com marginais | Em taxa, a marginal é a taxa da linha, nunca a soma das taxas |
| Matriz tempo x categoria | Cabeçalho em níveis (mês dentro de trimestre, categoria dentro de família) |
| Sunburst | Filhos herdam a cor do pai em passos de opacidade; rótulo só onde cabe (`minAngle` 12 a 14); resto vira "Outros"; 2 px entre fatias e número no centro |
| Chord | Tabela com todas as ligações (a espessura se compara mal); `padAngle` 3 |
| Coordenadas paralelas | Eixo com domínio e início declarados, mesma direção; ordem dos eixos importa; correlação não prova causa |
| Eixo quebrado | `gap` de cerca de 6%; uma quebra por figura, duas no máximo |

### Paleta categórica de 8, sequencial, divergente e status

| Ordem | Cor | Claro (sobre #ffffff) | Escuro (sobre #182230) |
|---|---|---|---|
| 1 | Azul | #0b63b5 | #4a90d9 |
| 2 | Laranja | #d55e00 | #d66b2a |
| 3 | Verde | #0a8a62 | #2c9f70 |
| 4 | Lilás | #a64d9a | #c46fb9 |
| 5 | Ouro | #b07a00 | #b8861f |
| 6 | Ciano | #2b8ab3 | #3a9fc7 |
| 7 | Magenta | #c2356e | #d9457a |
| 8 | Índigo | #5d6bc4 | #7f78e8 |

| Escala | Tema claro | Tema escuro |
|---|---|---|
| Sequencial (`--seq-1` a `--seq-7`) | #e4f0fe #bbd7f8 #8ebbf0 #639fe4 #1a6cbf #01529a #01386c | #143455 #1d4976 #276099 #5196df #75afee #a1cbfa #cfe4fc |
| Tinta dentro da célula | escura (#1f2937) nos passos 1 a 4, branca nos 5 a 7 | clara (#e7ecf5) nos passos 1 a 3, escura (#101827) nos 4 a 7 |
| Divergente (`--div-1` a `--div-7`, `--div-4` neutro) | #853801 #bf5816 #e8a685 #d9dde3 #98bbe4 #357cca #01529a | #f7bb9d #e87e42 #a34d16 #4a566a #2c6bab #5da3ec #a9cef7 |
| Status bom, atenção, crítico | #17693f #8a5a00 #b3261e | #57c78f #e3b341 #f4837d |

Superfície do tema escuro: #182230. Tinta do claro #1f2937, tinta 2 #5b6472, grade #e3e7ed, grade forte #b9c1cd; tinta do escuro #e7ecf5, tinta 2 #a9b4c6, grade #2a3648, grade forte #4a566a.

### Os 7 usos de movimento em gráfico

| Uso | Quando | Tempo | No ECharts ou na web |
|---|---|---|---|
| 1. Entrada orquestrada | Primeira vez na tela | 100 a 500 ms por item, 60 a 90 ms entre itens, até 12 itens; total até 1.600 ms (painel denso) ou 800 ms (até 6 itens) | `animationDuration`, `animationDelay` por índice |
| 2. Transição de dado | Filtro, período ou cenário muda | 300 a 500 ms | `setOption` com os mesmos `id`, `animationDurationUpdate` |
| 3. Morph entre visões | Barra vira treemap, sunburst ou dispersão no mesmo espaço | 400 a 700 ms | `universalTransition` com o mesmo `id` de série |
| 4. Filtro cruzado e destaque | Clique, toque ou pincel | 150 a 250 ms | `emphasis.focus`, `stateAnimation`, `dispatchAction` |
| 5. Contagem do número | Só quando o valor muda | 400 a 800 ms | `<number-flow>` do vendor do portal |
| 6. Reprodução do tempo | Pessoa aperta Reproduzir | passo de 400 a 1.000 ms | componente `timeline` com `playInterval` |
| 7. Ao vivo | Chegou dado novo | pulso de até 300 ms no que mudou | classe CSS aplicada uma vez |

### Recursos do ECharts 6.1 para muitos dados

| Recurso | O que faz | Quando ligar | Cuidado |
|---|---|---|---|
| `sampling: 'lttb'` | Guarda os pontos que mais desenham a forma da linha | Linha com mais pontos que pixels de largura | Só em grade cartesiana e com mais de 10 pontos; `'minmax'` quando pico e vale importam mais que a forma |
| `large`, `largeThreshold` | Desenha barras ou pontos num caminho só | Acima de 400 barras ou 2.000 pontos de dispersão (padrões) | Marcas perdem estilo individual; a dica funciona |
| `progressive`, `progressiveThreshold` | Desenha em blocos, um por quadro | Dezenas de milhares de marcas | Figura aparece em partes; mostre o estado "Desenhando" |
| `animationThreshold` | Desliga animação acima de N elementos | Padrão 2.000; 500 em celular de entrada | A entrada orquestrada some |
| `dataZoom` com `filterMode` | Mostra um período e filtra o resto | Série longa | `'filter'` recalcula o eixo Y; `'none'` mantém a escala (certo para comparar trechos) |
| `dataset` | Uma fonte para várias séries e visões | Painel com várias visões da mesma tabela | A tabela equivalente sai da mesma fonte |

### Renderizador por volume

| Renderizador | Faixa de uso | Ganha | Perde |
|---|---|---|---|
| SVG | Até cerca de 1.000 elementos | Nitidez em qualquer zoom, CSS, texto selecionável, menos memória | Cada marca é um nó do DOM |
| Canvas | Milhares de marcas, atualização frequente | Um bitmap; `large`, `progressive`, `useDirtyRect` | Sem texto selecionável: tabela e resumo em HTML viram obrigatórios |
| WebGL | Centenas de milhares de pontos, mapas densos, 3D | Placa de vídeo desenha | Outro pacote (echarts-gl 2.1.0, deck.gl); teste no aparelho mais fraco |

### Bibliotecas e versões (05/11/2026)

| Biblioteca | Quando escolher | Versão |
|---|---|---|
| Apache ECharts | Painel operacional: filtro, zoom, série longa, atualização frequente | 6.1.0 (19/05/2026); 6.0 trouxe `matrix`, `chord`, jitter, eixo quebrado e `setTheme` |
| Observable Plot / visx | Figura editorial em página de conteúdo, SVG leve por token | Plot 0.6.18 (03/11/2026); visx 4.0.0 (React 18 ou 19) |
| Chart.js | Protótipo e relatório leve em canvas, 6 gráficos comuns | 4.6.1 (22/10/2026) |
| ApexCharts | Painel investigativo: anotação, medição, filtro cruzado | 8.7.0 (31/10/2026) |
| Recharts / MUI X Charts | Projeto React que quer gráfico como componente | Recharts 3.10.1; MUI X 9.17.0 |
| uPlot | Série temporal massiva em tempo real | 1.6.32; cerca de 50 kB; atenção acima de 100 mil pontos visíveis em streaming |
| Lightweight Charts | Candlestick e OHLC | 5.2.1 (12/08/2026) |
| D3.js | Visualização sob medida com anotação e narrativa | d3 7.9.2 |

### As 14 figuras da galeria viva

| id | Forma | Técnica no ECharts |
|---|---|---|
| rio | Streamgraph de 8 canais em 26 semanas | `themeRiver`, `singleAxis` de tempo, `emphasis.focus: 'self'` |
| fita | Ribbon de receita de 6 clientes em 12 meses | série `custom`: `rect` por coluna e `path` cúbico até o mês seguinte, rótulo na última coluna |
| cristas | Ridgeline de dias até fechar, 8 canais | 8 `line` suaves, `areaStyle.origin` no nível de cada faixa |
| horizonte | Horizon do desvio contra a meta, 6 canais em 52 semanas | uma grade por série, 3 bandas por sinal, linhas de 40 px |
| calor | Heatmap dia x hora com marginais | 3 grades: `heatmap`, `bar` no topo, `bar` à direita |
| matriz | Matriz 4 canais x 4 trimestres, cabeçalho de 2 níveis | `matrix` com `grid.coordinateSystem: 'matrix'` |
| splom | Matriz de dispersão de 40 clientes, 4 medidas | 16 grades, histograma na diagonal, `emphasis.focus: 'self'` |
| sol | Sunburst canal e cliente | `sunburst`, `radius: ['12%','94%']`, rótulo tangencial e radial |
| corda | Chord de 6 canais | série `chord` |
| enxame | Beeswarm de ticket por canal | `scatter` com jitter |
| paralelo | Coordenadas paralelas de 40 clientes | `parallel` com pincel nos eixos |
| quebra | Barras com eixo quebrado entre 1.800 e 9.000 | `yAxis.breaks`, `breakArea.expandOnClick` |
| corrida | Corrida de barras de receita acumulada | `realtimeSort`, `valueAnimation`, passo de 700 ms |
| volume | 100 mil pontos | `sampling: 'lttb'` ou `large: true` |

### Da versão de desktop à de 390 px

| Tarefa preservada | No desktop | Em 390 px |
|---|---|---|
| Comparar categorias com nome longo | Colunas verticais | Barra horizontal: nome inteiro à esquerda, valor na ponta |
| Ranquear muitas categorias | 15 barras | As 5 a 8 maiores e "Outros", lista completa na tabela |
| Identificar séries | Legenda no topo | Rótulo direto na ponta; legenda sai |
| Ler a escala | 6 a 10 linhas de grade | 3 a 6 linhas e menos rótulos de eixo |
| Comparar a mesma métrica entre grupos | Small multiples em 3 colunas | Small multiples em 1 coluna |
| Acompanhar série longa | 12 meses com zoom | Período curto por padrão e seletor; altura própria |

### Estados do gráfico

| Estado | Quando | O que mostrar | Texto de exemplo |
|---|---|---|---|
| Carregando | Primeira busca | Nada até cerca de 1 s; depois esqueleto com a forma do gráfico | "Carregando leads por canal." |
| Atualizando | Nova busca com dados na tela | Desenho anterior mantido, atualização marcada | "Atualizando. Valores de 07/10/2026 às 9h." |
| Sem credencial | Integração sem chave | Sem desenho; nome da fonte e quem configura | "Sem credencial do CRM. Peça ao dono da integração." |
| Fonte fora do ar | Erro ou sem resposta | Último valor válido marcado como antigo | "Fonte fora do ar desde 9h10. Último dado válido: 07/10/2026." |
| Sem série | Consulta vazia no recorte | Eixos sem marca e recorte escrito | "Sem registros para Instagram em setembro de 2026." |
| Sem massa | Base pequena demais para taxa | Contagem bruta ou intervalo | "Sem massa: 12 leads no período, abaixo do mínimo de 100 para a taxa." |
| Dado atrasado | Ponto mais recente mais velho que o prazo | Série com aviso e as duas datas | "Rotina rodou em 08/10/2026; dado mais recente é de 05/10/2026." |

### Estudos citados e o que eles pedem do desenho

| Achado | Número | Consequência |
|---|---|---|
| Manchete lida antes do desenho | 83% de 104 pessoas | Título coerente com o traço saliente |
| Média estimada a olho | erro 3% na linha, 0,7% nos pontos | Média desenhada e rotulada |
| Quantile dotplot | 97% do ganho ótimo, 5 pontos acima do controle | Incerteza em pontos de frequência |
| Small multiples | acerto cai linear de 2 a 70 painéis | Poucos painéis, exceção destacada |
| Rosca em tela minúscula | lida rápido com poucas partes; barra radial mais lenta | Rosca só até 3 fatias |
| Painéis pequenos contra animação no celular | 96 pessoas | Reprodução parada por padrão |
| Estratégias responsivas | 76 estratégias em 378 pares de gráficos | Transpor eixos, cortar dados, rótulo direto |

## Receitas

As receitas completas estão em `receitas/dados/graficos-leadlovers.md`: preâmbulo de tokens, ECharts das 54 formas principais, rótulos, dica rica, camadas, visões empilhadas, tela cheia, carga sob demanda, animação dos 7 usos, constância no D3, `large` e `progressive`, paleta OKLCH com delta E OK, contrato de dados, medição SVG contra Canvas, galeria e miniaturas SVG. Os trechos curtos abaixo valem como ponto de partida.

Preâmbulo de cor sem hexadecimal solto:

```js
const estilo = getComputedStyle(document.documentElement);
const tok = nome => estilo.getPropertyValue(nome).trim();
const cor = n => tok('--serie-' + n);   // categórica de 1 a 8
const seq = n => tok('--seq-' + n);     // sequencial de 1 a 7
const dv  = n => tok('--div-' + n);     // divergente de 1 a 7, 4 neutro
```

Barra ordenada com valor na ponta:

```js
option = {
  yAxis: { type: 'category', inverse: true, data: nomes },
  xAxis: { type: 'value', show: false },
  series: [{ type: 'bar', data: valores, label: { show: true, position: 'right' } }]
};
```

## Prompts prontos

Painel denso (versão do guia, com números):

```
Monte o painel denso desta operação em HTML com ECharts 6.1.0, carregado do vendor do
projeto por import() só quando cada visão entra na tela.
Estrutura:
- Manchete de uma frase calculada do dado; número principal com 48 px ou mais, denominador
  e duas comparações (período anterior e meta).
- Até 12 visões em 3 faixas nomeadas (Resultado, Explicação, Operação), numa grade de 12
  colunas que usa a largura toda em 1280, 1440 e 1920 px.
- Destaque de 480 a 640 px de altura; apoio de 300 a 400; múltiplos pequenos de 140 a 200,
  todos com a mesma escala.
- Visões de tempo empilhadas com o mesmo eixo X, cursor ligado (axisPointer.link) e dataZoom
  compartilhado. Nunca dois eixos Y.
- Clique ou pincel filtra todas as visões; a regra (global, união ou interseção) fica escrita
  ao lado do botão Limpar, sempre visível.
- Tabela densa com sparkline embaixo, com os mesmos dados das visões.
- Botão Tela cheia (Fullscreen API) com modo parede: letra maior, sem menu.
- Cores só de tokens (--serie-1 a --serie-8, --seq-*, --div-*), em ordem fixa; a cor segue a
  entidade; 2 px de separador entre fatias.
- Movimento: entrada de até 1.600 ms com 70 ms entre itens; filtro em 300 a 500 ms com os
  mesmos id.
Critérios de aceite: em 390 px a tela vira pilha na ordem da decisão, sem rolagem horizontal e
com letra de 12 px ou mais nos gráficos; sem JavaScript, manchete, números e tabelas aparecem
completos; nenhum hexadecimal no JavaScript (a busca por "#" nos scripts volta vazia).
Armadilha: o modelo tende a pôr dois eixos Y para caber mais; recuse e empilhe as visões.
```

Painel executivo de uma página:

```
Monte o painel executivo desta operação com no máximo 11 indicadores, no formato painel de
uma página. Cada indicador com meta, período comparado e denominador explícito. Meta contra
realizado em bullet chart; variação explicada em waterfall; valor exato em variance table com
algarismos tabulares. Nenhum velocímetro, nenhuma pizza, nenhum efeito 3D. Cores derivadas
dos tokens do projeto: resolva os valores antes de passá-los à option e atualize a paleta ao
trocar o tema. Fonte e data de atualização visíveis junto de cada gráfico. Cada indicador
responde a uma decisão declarada em uma frase.
```

Gráfico denso com camadas e tabela:

```
Desenhe o gráfico de destaque da série anexa em ECharts 6.1.0, com 480 a 640 px de altura e
todas as camadas no mesmo eixo, nesta ordem: grade, faixa de intervalo, área do valor, ano
anterior tracejado, média móvel pontilhada, meta em traço contínuo, linha atual e último
valor rotulado. Anote os eventos da lista com markLine.
Dica com a linha inteira do corte: todas as séries em ordem de valor, total, participação e
variação contra o ano anterior, formatados com new Intl.NumberFormat('pt-BR'). Rótulo direto
até 4 séries; labelLayout com hideOverlap. Acima de um ponto por pixel, sampling 'lttb'; acima
de 2 mil marcas, canvas com large. Se a série for parte de um total, empilhe com 2 px de
separador e a camada da decisão na base; acima de 5 camadas, troque por matriz tempo x
categoria ou múltiplos pequenos.
Aceite: tabela abaixo do gráfico com todos os valores desenhados; cada camada com traço ou
rótulo próprio; título afirma a conclusão e coincide com o traço mais saliente.
```

Gráfico com dados conferíveis:

```
Gere a spec do gráfico (Vega-Lite ou option do ECharts) para a série abaixo, SEM alterar,
completar ou arredondar nenhum valor. A spec referencia os dados da fonte; nenhum valor
digitado à mão. Se um período estiver faltando, o gráfico mostra a lacuna em vez de
interpolar. Para cada número exibido, aponte a linha da fonte de onde veio. Se não tiver
certeza de um valor, diga que não tem.
```

Auditoria de um painel antes de publicar:

```
Audite o painel anexo nos dois temas do site (claro e escuro):
1. Liste todo rótulo e valor de eixo ilegível em algum dos fundos.
2. Aponte séries distinguidas apenas por cor.
3. Verifique se cada gráfico tem resumo em texto e tabela com os dados.
4. Liste todo número exibido sem fonte e data visíveis e toda porcentagem sem denominador.
5. Confira se filtro e período sobrevivem ao copiar e colar a URL.
6. Procure, gráfico a gráfico, estes truques pelo nome e diga onde aparecem: eixo truncado em
   barra ou área, eixo duplo com grandezas diferentes, eixo invertido, eixo de tempo com
   intervalos irregulares, ordem inadequada das categorias, dado ausente desenhado como zero
   ou interpolado, falta de escala ou de unidade.
7. Confira se o título afirma uma conclusão e se ela coincide com o traço mais saliente.
Devolva as correções em ordem de impacto, sem reescrever o painel.
```

Resumo verificável de um gráfico:

```
Escreva o resumo do gráfico a partir da tabela anexa. A imagem serve só para confirmar o
tipo de gráfico. Formato: uma frase de construção (tipo, métrica, unidade, recorte e
período); até três frases com números (extremos, média ou mediana, lacunas), cada número
seguido, entre colchetes, da linha e coluna da tabela de onde veio; uma frase de tendência;
interpretação ou causa provável em parágrafo separado que comece por "Interpretação:".
Todo número do resumo existe na tabela; nenhuma lacuna vira zero; se a tabela não sustenta
uma afirmação, a afirmação sai.
```

Oficina de paleta (adaptação):

```
Gere uma paleta categórica de 8 cores em OKLCH para os temas claro e escuro. Matizes bem
espaçados, alternando quentes e frios, começando pelo azul da marca. Claridade de 0,50 a 0,62
no claro e de 0,61 a 0,66 no escuro; croma de 0,11 a 0,19, reduzido quando sai do sRGB.
Meça a distância entre vizinhas em delta E OK (piso de 0,15) e reordene antes de trocar cor.
Grave tokens --serie-1 a --serie-8 por tema e um teste que reprova o build se uma cor mudar
sem passar nas contas.
```

Série densa (adaptação da oficina):

```
Monte uma comparação SVG e Canvas com entrada idêntica, escala fixa e carga sintética
declarada. Separe geração, envio do desenho e espera por dois quadros. Compare média e
extremos por bloco sem destruir a base; entregue tabela paginada, exportação e descarte de
observadores no pagehide.
```

Dados validados (adaptação da oficina):

```
Implemente este contrato de dados sem completar lacunas. Entregue validação por linha, tabela
e gráfico a partir da mesma seleção, filtros na URL e exportação com fonte. Mostre os testes
de ID repetido, null, zero e período sem linhas.
```

## Anti-padrões

- Escolher a biblioteca antes de escrever a decisão que a tela alimenta.
- Pizza com mais de 3 fatias, velocímetro, gráfico 3D, eixo duplo fora do Pareto, eixo invertido, eixo de tempo irregular desenhado como regular.
- Barra ou área com eixo que não parte de zero; linha cortada sem o início escrito no eixo.
- Número em cada ponto da série; legenda separada quando cabe o nome na ponta.
- Empilhar taxas ou médias; empilhar partes que contam a mesma pessoa duas vezes; pilha com mais de 5 camadas.
- Streamgraph, horizon ou coordenadas paralelas como única visão de uma decisão.
- Média por bloco para "deixar leve" quando o pico importa.
- Vazio, ausência e zero desenhados da mesma forma; interpolar lacuna.
- Manchete escrita à mão num painel que atualiza sozinho.
- Cor decidida pela posição em vez de pela entidade; 9ª série com cor gerada.
- Hexadecimal solto no JavaScript do gráfico.
- Animação sem gatilho, texto revelado pela rolagem, paralaxe em dado, `opacity: 0` como estado inicial, animar `width` ou `height`.
- Transição por índice no lugar da chave da entidade (a barra "Busca" vira outra barra).
- Biblioteca de gráfico nova em painel novo quando o projeto já tem uma.
- Canvas com largura em pixels CSS sem multiplicar por `devicePixelRatio`.
- Taxa calculada sobre base zero ou sobre linhas incompatíveis; valor fabricado pelo agente.
- Desktop encolhido até 390 px em vez de uma versão pela tarefa que sobrevive.

## Referências

- https://brasilgeo.ai/leadlovers2026/design/graficos/
- https://brasilgeo.ai/leadlovers2026/design/
- https://echarts.apache.org/handbook/en/best-practices/canvas-vs-svg/
- https://colorbrewer2.org
- https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams
- https://developer.mozilla.org/en-US/docs/Web/API/History_API
- https://developer.mozilla.org/en-US/docs/Web/API/Performance/now
- https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D
- Estudos citados no guia: Cleveland e McGill (JASA, 1984); Davis e colegas (IEEE TVCG, 2024); McColeman e colegas (IEEE TVCG, 2021); Hosseinpour e colegas (IEEE TVCG, 2025); Brehmer, Lee, Isenberg e Choe (IEEE TVCG, 2020); Kim, Moritz e Hullman (EuroVis, 2021); Fernandes e colegas (CHI, 2018); Lundgard e Satyanarayan (IEEE TVCG, 2022); Lo e Qu (IEEE VIS, 2024).
