# Benchmarking de ousadia e criatividade visual

Em 6 de dezembro de 2026, a comparação de cinco casos apontou uma mudança para o frontend-2027. A escolha da assinatura começa pelo que a pessoa quer fazer, seja acompanhar uma história, experimentar um atributo, descobrir conexões ou investigar dados. O repertório do motor já descreve técnicas de movimento e profundidade. Os casos abaixo dão critérios para saber quando cada técnica merece protagonismo, que elemento do produto deve orientar a composição e o que a versão leve precisa preservar.

A amostra é intencional. Ela reúne quatro mecanismos diferentes e um exemplo de identidade visual aplicada a vários projetos. A evidência vem dos sites, de relatos das equipes e de registros de premiação. As datas se referem aos relatos ou aos prêmios citados. Os custos são estimativas qualitativas de adaptação, considerando desenvolvimento, ativos, peso transferido e trabalho de renderização. A comparação documental deixa em aberto os tempos de carregamento, o uso de memória e o efeito sobre conversão dos sites originais.

## Produto e narrativa

Escolha a interação pelo que a pessoa precisa entender. Uma sequência de capítulos explica a evolução de uma ideia. Um controle expõe o efeito de uma escolha que ela mesma faz.

### Narrar com capítulos sincronizados · Shopify Spring ’26 Everywhere

Em junho de 2026, Andy Thelander descreveu como a página mantém conteúdo e controles no DOM e usa um canvas WebGL para luz, partículas e transições. Cada capítulo ativa uma configuração de cena. Só a cena atual e as vizinhas ficam montadas. O renderizador tem quatro níveis de qualidade e o primeiro exibe uma versão estática. A equipe também limitou a densidade de pixels e reduziu o tamanho dos ativos no celular. [Relato técnico de Andy Thelander](https://tympanus.net/codrops/2026/06/26/engineering-the-web-experience-behind-shopifys-spring-26-edition-everywhere/)

Use uma cena por capítulo quando a progressão visual ajuda a explicar uma sequência. Uma execução leve pode usar quadros estáticos com legendas, na mesma ordem, e transições CSS onde couberem. O custo é alto para ativos 3D e renderização em tempo real. A versão estática reduz esse custo e mantém o percurso legível.

### Demonstrar com controles reais · Exat Typeface

O Studio Size partiu da geometria e das referências modernistas croatas da fonte para criar a tipografia cinética e os cartazes do microsite. O visitante pode testar a fonte ajustando tamanho, entrelinha e espaçamento entre letras. O Red Dot reconheceu o projeto com Best of the Best em 2026. [Estudo do Studio Size](https://studio-size.com/work/exat/) · [Microsite da Hot Type](https://exat.hottype.co/) · [Registro do Red Dot](https://www.red-dot.org/siegerprofile/studio-size/2026)

Quando a pessoa precisa entender um produto, dê a ela controle sobre um atributo verificável e mostre o resultado na hora. Em uma aplicação nova, isso pode ser comparar duas escalas, variar o período de um cenário ou experimentar um parâmetro do produto. Um controle nativo e uma amostra no DOM têm custo baixo quando os dados e os ativos já existem. A reserva é uma comparação fixa com valores nomeados.

## Acervos e dados

Quando os caminhos de leitura se multiplicam, dê à pessoa uma forma de voltar à seleção. Em acervos, os atributos abrem caminhos de descoberta. Em uma investigação, a seleção delimita os dados que a pessoa vai comparar.

### Explorar por atributos do acervo · Pentagram Archive

Pentagram e AREA 17 organizaram mais de 2.000 projetos em um acervo pesquisável por atributos como cor, forma, objeto e estética. A página de resultados aceita uma cor na URL, o que permite voltar àquela seleção diretamente. O projeto venceu a categoria Best User Experience do Webby Awards 2026. [Acervo da Pentagram](https://www.pentagram.com/archive/results?color=c1c4aa) · [Relato da AREA 17](https://area17.com/clients/pentagram) · [Registro do Webby Awards](https://winners.webbyawards.com/winners/websites-and-mobile-sites/features-design/best-user-experience)

Em acervos, mostre filtros que vêm do conteúdo e permita compartilhar a seleção. Cor, escala ou período podem revelar relações, desde que estejam cadastrados e façam sentido para a consulta. Filtros e uma lista com o mesmo estado na URL têm custo baixo a médio, conforme a preparação dos metadados. Busca semântica acrescenta indexação e manutenção.

### Investigar em mapa e lista · Google Language Explorer

A Hook descreve o globo WebGL como visualização e instrumento de navegação para os dados de `LinguaMeta`, um acervo aberto de amostras e informações linguísticas. Os filtros incluem nome, região, número de falantes e risco de desaparecimento. As buscas e páginas de detalhe oferecem outros caminhos para consultar o catálogo de mais de 7.000 línguas. Em 2026, o caso recebeu reconhecimento do ADC Awards em visualização de dados. [Estudo da Hook](https://byhook.com/work/exploring-the-worlds-languages-with-google-research) · [Descrição dos filtros pela Hook](https://byhook.com/activity/hook-celebrates-three-webby-wins-for-site-design) · [Registro do ADC Awards](https://www.oneclub.org/awards/adcawards/-award/62623/language-explorer/)

Use mapa ou grafo quando posição ou relação ajuda a responder à pergunta. Se a tarefa é comparar, a seleção e os filtros precisam acompanhar a passagem para a lista ou o detalhe. O globo customizado tem custo alto. Um mapa 2D ou um grafo simples tem custo médio quando os dados já vêm com coordenadas ou relações. A lista filtrável mantém a consulta disponível.

## Manter uma assinatura reconhecível · Houmahani Kane

Em novembro de 2026, Houmahani Kane descreveu um portfólio em que os projetos são variações da mesma esfera. A geometria mantém a ordem e a quantidade de vértices entre formas, o que permite interpolar um estado no outro. O ritmo das linhas remete às estampas de tecido da África Ocidental, referência que o autor liga às suas origens. [Relato de Houmahani Kane](https://tympanus.net/codrops/2026/11/26/houmahani-kane-portfolio/)

Procure no produto, no material ou na história da marca a regra que pode reaparecer em vários estados. A referência fornece o princípio de continuidade. Cada projeto escolhe sua própria forma, textura ou ritmo. Uma mesma geometria em CSS ou SVG custa menos que uma cena WebGL, e imagens estáticas podem mostrar os estados quando a transformação dinâmica agrega pouco à tarefa.

## O que entrou no motor

`signaturePlan` gera uma proposta pela tarefa e pelo perfil. Cada proposta diz o que a pessoa faz, o que percebe, como a versão leve funciona e como verificar o resultado. A semente varia as técnicas pertinentes. Assinatura e apoios novos consomem o mesmo orçamento estimado. `evoluir` passa os sinais da rota de entrada à wave de movimento e usa o diagnóstico da prévia mais recente na execução. [Guia 44](../../orientacoes/fundamentos/44-assinatura-pelas-referencias-de-vanguarda.md)

Em interfaces de operação, o objetivo `operar` incorpora a distância até a primeira ação e a conferência de gravação e reversão. A referência é o quadro do roadmap Leadlovers. Em interfaces que resumem dados, `investigar` verifica se o detalhe ainda sustenta a mesma decisão. A prova confere o período, o denominador e a fonte ao passar da visualização para a lista. [Kanban Leadlovers](https://brasilgeo.ai/roadmapleadlovers.html#kanban)

## Comparação do algoritmo

Foram comparados 6.000 planos sintéticos por versão, 1.000 sementes por perfil (`0` a `999`), com ousadia `3`, de `fdb6ad5` para a versão deste trabalho. A chamada é `signaturePlan({ perfil, ousadia: 3, semente })`, sem efeitos existentes, objetivo explícito ou orçamento alternativo. Os números são estimativas do catálogo e contagem de recomendações. Latência, memória, conversão e desempenho em dispositivos continuam sendo medidas da implementação no destino.

| Resultado | Antes | Depois |
|---|---:|---:|
| Planos com peso novo estimado acima de 700 KB | 861 | 0 |
| Aberturas com progresso em vitrines sem cena WebGL | 292 | 0 |
| Combinações de rolagem virtual com encaixe de seções | 204 | 0 |
| Maior peso novo estimado entre os planos | 4.458 KB | 655 KB |

Landing, vitrine e leitura continuaram com assinatura do catálogo nas 1.000 sementes de cada perfil. Nos perfis portal, painel e aplicativo, a proposta padrão passou a ser a própria interação com o conteúdo. O plano também pode conservar uma assinatura já sinalizada na tela. O motor usa os módulos existentes e acrescenta zero dependências, mídia e chamadas de rede.
