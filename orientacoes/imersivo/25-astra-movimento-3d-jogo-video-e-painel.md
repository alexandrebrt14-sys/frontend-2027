# Astra: movimento, profundidade, 3D, jogo, vídeo, painel e portfólio
Fonte: curso Astra Profundo, capítulos 17 a 24, 29 (esteira de geração, reaproveitamento e aprovação visual), 30 e 31 (visual do portfólio e da página no ar) (2026).

## Essência

Movimento, profundidade e 3D valem pelo que explicam: uma animação mostra de onde a resposta veio, um plano que se move em velocidade própria cria distância, uma cena que gira revela o que a imagem parada esconde. O curso trabalha um caso único, o Estúdio Aurora (estúdio fictício de experiências culturais, com uma instalação de luz, um pavilhão e uma agenda de oficinas), e percorre sempre o mesmo caminho: estado inicial e final desenhados antes, um conjunto pequeno de peças construídas, capturas em posições fixas para revisar, e uma entrega editável ao lado da imagem pronta. A lente deste repositório sobe o volume: onde o curso usa 180 ms e 8 px como hipótese didática, aqui há coreografia com mola, vários planos, câmera de cinema e render final com luz de exposição; a disciplina de pergunta, estados e capturas continua, porque é ela que torna a exuberância repetível. Vídeo nasce de uma experiência descrita plano a plano; filme montado nasce de um inventário de tomadas; painel nasce de uma pergunta de escolha; e o portfólio amarra tudo numa sequência que se percorre do vídeo à agenda.

## Regras de construção

### Animações que orientam a ação (cap. 17)

1. **Três estados, uma interação.** Defina a sequência abrir, escolher, confirmar (no curso: abrir horários, escolher sábado, confirmar). Cada estado tem um estado inicial, um final e etapas intermediárias, a lógica das animações CSS (`@keyframes`, os quadros-chave que descrevem a passagem).
2. **O painel nasce junto à ação que o acionou.** Abrir horários: painel surge perto do botão, com nome da oficina e botão de retorno permanentes. Escolher data: realce da opção, com a data fixada por texto e borda. Confirmar: o resumo substitui a escolha na mesma região, mostrando oficina, data e próximo passo.
3. **Duração e deslocamento por hipótese, depois ajuste.** O curso parte de 180 ms e 8 px. Versão potente: entrada de painel de 280 a 420 ms com mola (sobreposição leve no final), cascata (stagger, atraso escalonado) de 40 a 60 ms entre itens, realce de seleção de 120 a 160 ms com brilho que se espalha da borda. Mensagem curta pede menos encenação (120 a 180 ms); troca de ambiente inteiro pede mais (500 a 800 ms).
4. **Anime posição e opacidade; use `transform` e `opacity` como base.** O navegador desenha esses dois sem recalcular a distribuição da página. Altura e largura em muitos quadros custam mais; quando o efeito exigir abertura de tamanho, use `grid-template-rows` de `0fr` para `1fr` ou `clip-path`. Confirme a fluidez no celular de entrada.
5. **Continuidade entre telas.** Use View Transitions (a API que anima a troca entre dois estados da página) com `view-transition-name` no cartão da oficina para que o mesmo objeto cresça da lista até o resumo.
6. **Compare duas versões sobre o mesmo componente**: quase imediata e com a transição proposta. Fica a que permite seguir a ação sem esperar o efeito.
7. **Entregue três coisas**: o componente, uma gravação curta das três ações e uma frase sobre duração e curva.

### Profundidade enquanto o visitante rola (cap. 18)

8. **Três planos mínimos, em velocidades diferentes.** Fundo (sala e luz ambiente) com deslocamento discreto; intermediário (a escultura recortada e apoiada) com escala orientada pelo ponto de contato; texto (título completo) em área estável que passa à introdução da galeria. Versão potente: cinco camadas (céu ou fundo, ambiente, objeto, partículas de luz, primeiro plano desfocado) com razões de velocidade em torno de 0,2, 0,5, 1,0, 1,3 e 1,6 do deslocamento da rolagem.
9. **Paralaxe só existe com velocidades diferentes.** Mover a fotografia inteira para cima produz deslocamento, nunca separação espacial.
10. **O ponto de transformação fica no contato com o chão.** Se a escultura toca o piso, `transform-origin` no ponto de apoio; ampliar ao redor do centro faz a base deslizar. O fundo se ajusta de modo compatível, para parecer aproximação da câmera.
11. **Prepare os planos antes de gerar arquivos.** Escolha o fundo, marque o objeto a recortar, reserve a área do título e descreva o fim da sequência. Recorte com transparência real (canal alpha) e reconstrua o fundo atrás do recorte, para que o deslocamento revele fundo contínuo. Planeje fundo, objeto focal e primeiro plano antes de qualquer imagem da abertura.
12. **Sequência curta com começo, transformação e chegada à galeria**: título inteiro no início; relação escultura e fundo no meio; galeria assume a página na saída.
13. **Mecanismo.** Elementos separados, posicionamento `sticky` (o elemento fica preso à tela enquanto a página rola) e transformações; ou `animation-timeline: scroll()` e `view()` (animações guiadas por rolagem, nativas do CSS); ou GSAP com ScrollTrigger para trilhos longos. A biblioteca serve à sequência.
14. **Composição própria para o celular.** Reposicione o recorte e refaça a quebra do título: escultura estreita fica atrás de duas linhas; peça larga vai abaixo delas. O gesto de aproximação permanece, com distância menor.
15. **Folha de contato.** Capture início, meio e fim, mais posições intermediárias (25%, 50%, 75% do trecho), e compare bordas, contato com o chão e leitura do título. A fotografia inicial precisa sustentar a identidade da exposição sozinha.

### Forma de explorar uma cena 3D (cap. 19)

16. **A pergunta do visitante escolhe o formato.** Aparência geral: imagem renderizada (uma câmera e luz definidas). Relação frente e verso: sequência de vistas (enquadramentos comparáveis). Como o espaço muda quando observo: cena interativa (controles e vista inicial). Como alterar a instalação: modelo editável (objetos nomeados e parâmetros).
17. **Escolha do modo de exploração** (a lente exuberante amplia o curso, que cita rotação, aproximação e retorno):
    - Órbita (a câmera gira em torno do objeto com `OrbitControls`): objeto único visto de todos os lados, instalação, produto. Padrão para a instalação dos arcos.
    - Passeio (primeira pessoa, câmera na altura de 1,6 m): ambiente a percorrer, pavilhão, sala de exposição, onde a escala humana é a mensagem.
    - Trilho (a câmera segue uma curva `CatmullRomCurve3` amarrada à rolagem ou a um botão): narrativa dirigida, com enquadramentos autorais, ideal para landing.
    - Vistas fixas com salto (botões que levam a câmera a poses salvas, com interpolação de 600 a 900 ms): comparação entre pontos de vista.
    - Vista explodida (as partes se afastam ao longo de um eixo): explicar a construção, cobertura, pavimento e base.
    - Modelo em elemento HTML (`model-viewer`): objeto pronto, entrada rápida sem montar a cena.
18. **Cena mínima em Three.js**: cena, câmera e renderizador. Controles limitados à pergunta espacial: girar e restaurar a vista inicial que melhor mostra a passagem entre os arcos.
19. **Primeiro volumes, depois acabamento.** Formas simples e material quase neutro até o espaço ficar compreensível; luz e acabamento vêm depois. Formas regulares (três arcos de alturas diferentes atravessados por faixas luminosas) por geometria paramétrica, com altura e distância como valores ajustáveis; objeto detalhado parte de um modelo pronto.
20. **A imagem de capa é a mesma cena.** Mesma câmera, luz e nome da obra na capa renderizada, na versão interativa e no portfólio. A capa explica; a interação aprofunda.
21. **Objetos nomeados.** Cada parte editável separadamente (arco_baixo, arco_central, faixa_luz_1).

### Visualização arquitetônica no Blender (cap. 20)

22. **Distribuição antes de acabamento.** Salão de 12 m por 8 m com entrada na face menor. Piso, paredes, abertura; depois a área da instalação. A primeira revisão acontece em vista superior, onde as relações de posição aparecem sem o efeito persuasivo dos materiais.
23. **Três decisões de percurso.** Recepção junto à entrada, instalação afastada do acesso, circulação que devolve o visitante à saída.
24. **Script em `bpy`** (a API Python do Blender, que controla o aplicativo por código): objetos com dimensões e coordenadas explícitas e nomes claros (`parede_norte`, `arco_central`, `recepcao`). Paredes com espessura coerente, aberturas livres, mesas na altura pretendida.
25. **Câmera na escala humana.** Câmera alta transforma o salão em objeto visto de fora; câmera posicionada no percurso mostra a experiência. Duas vistas: chegada (orientação) e aproximação da instalação (luz e materiais). Versão potente: lente de 24 a 35 mm para interior, altura de olho a 1,6 m, profundidade de campo leve, e um trilho de câmera animado cobrindo entrada, obra e saída.
26. **Poucos materiais, luz que separa.** A luz distingue recepção e exposição: luz neutra e quente na recepção, luz dramática de destaque sobre a instalação. Versão potente: iluminação de exposição com refletores (spots), faixas emissivas, volume de névoa leve para raios de luz e céu HDRI (imagem de iluminação de ambiente) para o exterior.
27. **Render de teste pequeno antes do final.** O preview em baixa resolução responde se a câmera está bem posicionada; a imagem final reaproveita a composição escolhida. Registre o enquadramento aprovado para repetir as vistas após mudanças no espaço.
28. **Entrega**: arquivo editável, planta simples, duas vistas comparáveis e as dimensões adotadas. Alterações viram pedidos específicos (mover a recepção, ampliar a distância entre obras, ajustar a luz de chegada) sem refazer a imagem inteira.

### Jogo curto que revela a exposição (cap. 21)

29. **Uma ação repetível com prazer.** Aproximar-se de um ponto de luz muda sua cor e acrescenta uma camada à composição. O ciclo ação, resposta, novo objetivo é a unidade do jogo (o ciclo clássico: apresentar, aceitar, interpretar, calcular, repetir).
30. **Escopo do protótipo**: sala pequena, três pontos de luz, câmera fixa, interação direta por clique ou toque, indicação de progresso (por exemplo, duas luzes encontradas), conclusão que revela a composição final e leva à agenda, e reinício. Versão potente: sala 3D com luz volumétrica, cada ponto ativado acende uma camada de cor e partículas, e a composição final se monta como a obra real.
31. **Quatro momentos.** Explorar (realce indica possibilidade de ação), ativar (cor muda, progresso avança), completar (composição final aparece), continuar (agenda ou reinício, com o próximo destino explícito).
32. **Separe lógica e apresentação.** A lógica registra pontos ativados e a conclusão; a apresentação desenha luz, som e texto. A cor de um ponto muda sem alterar a regra.
33. **Retorno em camadas**: mudança visual imediata, indicação de progresso e som opcional. Controles de toque cabem sem cobrir o objetivo.
34. **Teste da rodada**: ativar o mesmo ponto duas vezes, ordem diferente de exploração, conclusão após o último objetivo e reinício que devolve o estado inicial. O tempo entre ação e resposta convida a continuar.

### Vídeo a partir da experiência desejada (cap. 22)

35. **Escreva primeiro a experiência que o espectador deve imaginar.** Depois roteiro, storyboard (sequência desenhada de planos com enquadramento e duração) e lista de planos.
36. **Filme de 30 segundos, três escalas.** Abertura: plano aberto da chegada ao pavilhão (situar a visita). Desenvolvimento: plano médio da pessoa ativando a instalação e detalhe da luz (mostrar a experiência). Encerramento: obra completa e programação legível (conectar interesse à agenda). Aberto situa, médio relaciona pessoa e obra, detalhe revela a resposta luminosa.
37. **Descreva ação observável.** Em vez de atmosfera envolvente: a mão se aproxima da superfície e a luz percorre os arcos. Cada plano mostra uma mudança.
38. **Regra de continuidade.** Luz âmbar presente na chegada, na interação e no encerramento; mesma tipografia da landing; registre cor, direção da luz e aparência da obra no documento de produção.
39. **Cronometre o roteiro.** Se a frase pede mais tempo que o plano, ajuste a escrita ou a duração. A placa de programação ganha pausa de leitura; um gesto permanece até ser compreendido.
40. **Separe material disponível de material a produzir**, associando cada plano a um arquivo existente ou a uma produção nova. Informação principal e legendas funcionam também sem trilha.
41. **Versão potente do plano**: movimentos de câmera (travelling, dolly, órbita lenta), transições por luz (o brilho de uma obra vira o corte para a seguinte), correção de cor com um look único (âmbar e azul profundo) e tipografia cinética sincronizada com a música.

### Filme montado a partir do material (cap. 23)

42. **Inventário antes do corte.** Nome do arquivo, duração, orientação e conteúdo principal, com quadros de referência extraídos e folha de contato. Registre ponto de entrada, ponto de saída e o motivo editorial da escolha: um clipe longo pode ter poucos segundos úteis.
43. **Três tomadas-âncora**: uma que situa o pavilhão, outra com a ação de uma pessoa, uma terceira que revela o resultado luminoso.
44. **Corte inicial sem acabamento.** Monte a sequência sem trilha e confirme que chegada, interação e resultado são acompanháveis; depois entram música, texto e enquadramento.
45. **Cortes em função da ação.** Deixe o gesto terminar antes de cortar, a luz completa o percurso antes da troca de plano. Nem toda batida recebe um corte.
46. **Versão vertical com recorte próprio**: pessoa e instalação em lados opostos pedem outro enquadramento da mesma tomada (9:16 contra 16:9).
47. **Revise sobre os quadros exportados** (nome da exposição, programação, endereço), onde o visitante vê as informações. Entregue filme, projeto editável e relação de tomadas.
48. **Transcrição com marcação de tempo** (`faster-whisper`) guia onde cortar; `FFmpeg` e as APIs de vídeo do navegador (`WebCodecs`) cortam, convertem e exportam.

### Painel que ajuda a escolher (cap. 24)

49. **Pergunta de negócio primeiro.** Qual oficina escolher e como a capacidade está sendo usada. O painel responde a ela e mostra de onde vem cada número.
50. **Unidade de linha explícita.** Uma reserva por linha, com sessão, atividade, data, capacidade, lugares reservados e situação. Pedidos (reservas) e lugares reservados são métricas diferentes.
51. **Dois números por oficina, denominador visível.** Ocupação = lugares reservados ÷ capacidade, mostrada com os valores de origem (30 de 40; 18 de 20). Luz tem maior público absoluto; colagem tem maior fração ocupada.
52. **Gráfico pela comparação.** Barras para comparar reservas entre oficinas; tabela ao lado com capacidade e datas; linha para mudança no tempo; um tipo de gráfico só quando facilita uma leitura que a tabela tornava trabalhosa. Versão potente: barras com marcação de capacidade como trilho de fundo, ECharts com animação de entrada, painel denso de vários indicadores por tela.
53. **Filtros e estado vazio.** Filtro de data sem sessões mostra mensagem clara e retorno ao conjunto completo; título da área indica o intervalo observado.
54. **Recomendação ligada aos números.** Colagem aproveita melhor a sala pequena; luz reúne mais participantes.

### Esteira visual: gerar uma vez, reaproveitar, aprovar (cap. 29, parte visual)

55. **Duas camadas.** A peça original (síntese, áudio, vídeo) nasce uma vez na ferramenta cara; derivados saem de programas locais: normalização de áudio, transcrição, audiograma vertical (onda animada sobre a capa), legenda queimada, carrossel de imagens, capa e texto alternativo.
56. **Um episódio rende seis peças visuais**: áudio publicado, transcrição indexável, corte curto, vídeo legendado, carrossel, capa.
57. **Revisão em três passadas, em ordem fixa**: substância (fatos, datas, números), estrutura (arco da peça) e linguagem (ritmo e vícios). Polir frase antes de consertar estrutura desperdiça a passada.
58. **Corrija erro de tela antes de gerar.** Um erro de digitação em vídeo gerado custa uma geração inteira, porque a plataforma não edita o que já produziu; revise texto e roteiro antes.
59. **Aprovação visual por capturas.** Quadros exportados e folha de contato permitem apontar o plano que precisa de ajuste sem reabrir o projeto.

### Portfólio e página no ar (cap. 30 e 31, parte visual)

60. **Percurso único, cinco entregas.** Vídeo (apresenta a visita), landing (situa a exposição), galeria (explora a obra), agenda (seleciona a oficina), proposta (apoia a parceria). A pessoa chega pelo vídeo, abre a landing, explora a instalação e escolhe uma oficina.
61. **Mapa de correspondência.** Nome da exposição, descrição, imagens e programação vêm do mesmo conjunto de materiais; compare entre as peças e atualize a que divergir.
62. **Percorra a versão no ar em tela larga e no celular**, do vídeo à escolha de data, lendo nomes das oficinas e conferindo imagens, navegação e transição entre páginas. Ajustes visuais voltam à versão antes de publicar.
63. **Melhoria final pelo efeito no percurso.** Aproximar o título da agenda da oficina selecionada rende mais que mais uma animação; um vídeo sem próximo passo ganha um encerramento com a agenda.
64. **Demonstração em duas partes.** Primeiro a experiência funcionando, depois um artefato editável aberto, com uma decisão explicada (a separação dos planos de scroll, a estrutura da proposta). Feche com mapa de arquivos, imagens de apresentação e nota de continuidade.

## Especificações

| Tema | Parâmetro | Valor do curso | Versão potente |
|---|---|---|---|
| Transição de painel | duração | 180 ms | 280 a 420 ms com mola |
| Transição de painel | deslocamento | 8 px | 16 a 48 px com escala 0,96 a 1 |
| Cascata entre itens | atraso | não citado | 40 a 60 ms |
| Planos de profundidade | quantidade | 3 (fundo, objeto, texto) | 5 camadas, razões 0,2 a 1,6 |
| Capturas de scroll | posições | início, meio, fim | mais 25%, 50%, 75% |
| Salão didático | dimensões | 12 m por 8 m | mesma base, cena com luz de exposição |
| Câmeras do pavilhão | vistas | 2 (chegada e aproximação) | trilho animado, 24 a 35 mm, 1,6 m |
| Jogo | pontos de luz | 3, câmera fixa | sala 3D com partículas e luz volumétrica |
| Filme | duração | 30 s, três escalas | movimento de câmera e look único |
| Painel | oficinas | Luz 30/40; Colagem 18/20 | painel denso com várias métricas |
| Derivados por episódio | peças | 6 | carrossel, audiograma, capa e legenda queimada |
| Pacote do portfólio | entregas | 5 | percurso do vídeo à agenda |
| Prática | tempo | 30 minutos por exercício | |

## Prompts prontos

**Agenda animada (cap. 17).** Trabalhe na agenda do Estúdio Aurora, estúdio fictício de experiências culturais. Implemente os estados abrir horários, escolher data e confirmar. Use transições de posição e opacidade com mola de 280 a 420 ms, cascata de 40 a 60 ms nos horários e realce de seleção com brilho na borda; use View Transitions para o cartão da oficina crescer até o resumo. Preserve texto e seleção. Use o componente existente, inspecione o resultado no navegador e grave as três ações. Entregue os arquivos e explique a transição escolhida.

**Abertura em camadas (cap. 18).** Construa a abertura da exposição do Estúdio Aurora a partir dos assets anexados. Separe fundo, escultura, partículas de luz e texto em planos independentes, com razões de velocidade de 0,2 a 1,6. Planeje início, aproximação e saída para a galeria. Preserve o contato da escultura com o chão (origem da transformação no ponto de apoio) e mantenha o título completo e legível. Faça uma composição própria para celular. Capture três posições de scroll mais as intermediárias e entregue a folha de contato com os arquivos editáveis.

**Cena 3D explorável (cap. 19).** Crie um protótipo da instalação fictícia do Estúdio Aurora com três arcos de alturas diferentes e faixas luminosas emissivas. A pergunta central é como perceber a distância entre os arcos. Comece por geometria simples, com objetos nomeados e valores ajustáveis; depois material, luz e acabamento. Produza uma imagem inclinada de capa e uma exploração em órbita com retorno à câmera inicial, mais um trilho de câmera autoral. Entregue os arquivos editáveis e recomende onde a interação acrescenta informação em relação à imagem.

**Pavilhão no Blender (cap. 20).** Modele no Blender o pavilhão fictício do Estúdio Aurora, num salão de doze por oito metros. Use `bpy` quando disponível. Separe piso, paredes, recepção e instalação em objetos nomeados. Primeiro apresente a distribuição em vista superior; depois prepare câmeras de chegada e aproximação com lente de 24 a 35 mm na altura de 1,6 m. Poucos materiais, iluminação de exposição com refletores e faixas emissivas, névoa leve para raios de luz. Faça um render de teste pequeno e depois o final. Entregue o arquivo editável, a planta e duas renderizações.

**Jogo curto (cap. 21).** Construa um protótipo jogável para a exposição fictícia do Estúdio Aurora. Uma sala com três pontos de luz que a pessoa ativa por clique ou toque; cada ativação muda a cor do ponto, solta partículas e acrescenta uma camada à composição visual. Separe estado do jogo e apresentação, mostre o progresso e ofereça reinício. Ao concluir, apresente a composição montada e um acesso claro à agenda. Percorra uma rodada inteira, teste outra ordem de ativação e entregue o protótipo com a descrição da regra.

**Plano de vídeo (cap. 22).** Planeje um vídeo de trinta segundos para a exposição fictícia do Estúdio Aurora. Situe a chegada, mostre uma interação com a instalação luminosa e apresente a programação. Produza roteiro e storyboard com enquadramento, ação, duração, movimento de câmera, texto e áudio de cada plano. Mantenha cor (âmbar), obra e tipografia consistentes com as referências. Separe material disponível de material a produzir. Entregue uma lista de planos utilizável na montagem.

**Primeiro corte (cap. 23).** Organize os clipes anexados da oficina fictícia do Estúdio Aurora e produza uma primeira montagem orientada pelo storyboard. Obtenha metadados e quadros de referência, monte uma folha de contato, e selecione chegada, interação e resultado, registrando entrada, saída e motivo de cada corte. Monte primeiro sem música; depois ajuste trilha, texto, correção de cor e enquadramento (versões 16:9 e 9:16). Entregue o filme e o projeto editável.

**Painel de escolha (cap. 24).** Construa um painel para o Estúdio Aurora usando a base fictícia anexada. Uma reserva por linha; diferencie pedidos de lugares reservados. Compare as oficinas por público absoluto e ocupação, com os valores de origem visíveis (30 de 40; 18 de 20). Use barras com a capacidade como trilho de fundo e uma tabela ao lado; ofereça filtros de data com estado vazio claro. Confira uma sessão manualmente. Entregue a base, o painel e uma recomendação de programação ligada aos números.

**Portfólio integrado (cap. 31).** Integre as entregas do Estúdio Aurora numa apresentação final: landing, galeria, agenda, vídeo e proposta. Compare nome da exposição, imagens e programação, e percorra o caminho do vídeo até a escolha de oficina em tela larga e no celular. Priorize uma melhoria com efeito direto no percurso. Prepare uma demonstração que mostre o resultado e abra um arquivo editável. Entregue o mapa de arquivos e a nota de decisões de direção.

## Anti-padrões

- Animação que enfeita sem explicar mudança de estado; confirmação que aparece longe da ação.
- Mover uma fotografia inteira e chamar de paralaxe; ampliar a escultura ao redor do centro, fazendo a base deslizar.
- Recorte sem fundo reconstruído, com buraco aparecendo durante o deslocamento.
- Redução proporcional do desktop para o celular, em vez de composição própria.
- Cena 3D interativa quando uma imagem responde à pergunta; 3D sem capa renderizada do mesmo enquadramento.
- Acabamento (material e luz) antes de aprovar distribuição e escala.
- Câmera alta demais, que mostra o espaço de fora em vez da experiência.
- Jogo com regra que exige explicação longa, sem conclusão ou sem reinício; regra e desenho misturados no mesmo código.
- Vídeo descrito por atmosfera em vez de ação observável; cor, luz e tipografia que mudam de plano para plano.
- Cortar a cada batida da música, interrompendo o gesto que revela a obra.
- Painel com todos os dados e nenhuma conclusão; porcentagem sem denominador; gráfico escolhido para variar a aparência.
- Corrigir erro de tela depois de gerar o vídeo, pagando uma segunda geração.
- Portfólio com peças que divergem em nome, imagem ou programação.

## Referências

- https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_animations/Using_CSS_animations
- https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/CSS
- https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline
- https://github.com/nateherkai/scroll-craft/blob/main/plugins/nateherk-design/skills/scroll-craft/references/hero-depth.md
- https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API
- https://modelviewer.dev/
- https://threejs.org/manual/#en/creating-a-scene
- https://github.com/ashemag/human-atlas
- https://developers.openai.com/blog/architectural-visualization-with-astra
- https://docs.blender.org/manual/en/latest/
- https://developers.openai.com/blog/how-to-build-games-with-astra
- https://developer.mozilla.org/en-US/docs/Games
- https://ffmpeg.org/documentation.html
- https://github.com/SYSTRAN/faster-whisper
- https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API
- https://observablehq.com/plot
- https://echarts.apache.org/examples
- https://vega.github.io/vega-lite/examples/
- https://learn.chatgpt.com/docs/sites
