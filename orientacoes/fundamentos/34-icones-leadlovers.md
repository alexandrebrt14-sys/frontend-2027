# Ícones do leadlovers2026: coleções, grade, sprite, favicon, emoji e estados
Fonte: guia Ícones do leadlovers2026, brasilgeo.ai/leadlovers2026/design/icones/ (2026). Orientação complementar a `orientacoes/fundamentos/05-icones-e-ilustracao.md`; código em `receitas/fundamentos/icones-leadlovers.md`.

## Essência

O guia parte de uma pergunta que vem antes do estilo: que trabalho este desenho faz nesta tela? A escolha da família, da grade e da espessura vem depois, e vira contrato curto (biblioteca, versão exata, traço, tamanhos, lista dos símbolos em uso). Quatorze sistemas de design (IBM Carbon, Material 3, Apple, Fluent 2, Atlassian, Polaris, Primer e outros) concordam no método (grade com margem, traço fixo, contorno como estado neutro e preenchido como seleção) e discordam nos números. A entrega técnica se decide pela contagem de repetições: SVG inline até cerca de dez símbolos, sprite com `<use>` acima disso, `<img>` para marca e ilustração, máscara CSS para marcador de lista. Favicon e ícone de app formam uma família de arquivos, com versão simplificada abaixo de 48 px. Este documento acrescenta ao guia 05 o catálogo de 13 coleções com critério de escolha, a conta do traço por tamanho, o sprite e o SVGO com seus defeitos conhecidos, a família de arquivos do ícone de marca, a política de emoji por canal, o pictograma lúdico e elucidativo, o ícone-herói e a gramática de estados com movimento.

## Regras de construção

### Escolha da coleção

1. Decida pelo trabalho do desenho, depois pelo estilo pedido. Seis elementos, uma pergunta cada: ícone de interface (reconhece a ação ao lado do texto?), ícone de estado (o estado se entende sem a cor?), pictograma (representa uma promessa específica deste cartão?), ilustração (a página explica sem ela?), diagrama (as conexões dizem o que passa entre as etapas?) e selo ou logotipo (existe documento que comprove o que o selo afirma?).
2. Pedido de "ícones mais modernos" é pedido de estilo e se resolve dentro da família: raio dos cantos do botão, espessura do traço, peso. Trocar de família é decisão do projeto inteiro, com inventário dos símbolos e novo teste. A troca às cegas por desenhos preenchidos deixa filtro ativo e inativo iguais e some com o ícone escuro do e-mail em fundo escuro.
3. O kit local tem 13 coleções, que correspondem a 11 bibliotecas (Font Awesome entra com três conjuntos: solid, regular e brands), com o Iconify como busca online do símbolo que falta. Use a tabela de especificações para escolher e fixe uma só por projeto.
4. Lucide é o padrão de projeto novo: mais de 1.600 SVGs, grade 24 por 24, traço 2 ajustável, ISC. Heroicons v2 quando o projeto é Tailwind e precisa de sólidos desenhados à mão para 20 e 16 px. Phosphor quando a identidade varia o peso sem trocar de família (seis pesos). Tabler para painel com vocabulário extenso, em contorno e preenchido. Material Symbols quando se quer um eixo variável (peso, preenchimento, tamanho óptico) numa fonte só. Font Awesome 7 Free só em legado que já depende dela, com atribuição preservada. Remix Icon quando os dois estilos pareados (Line e Fill) importam e a licença nova foi lida. Iconoir quando se quer máscara CSS pronta. Radix Icons em interface densa feita com componentes Radix (grade 15 por 15). Bootstrap Icons em projeto Bootstrap que pede sprite e fonte prontos. Simple Icons só para logotipo de terceiro. Iconify só para o símbolo ausente.
5. O símbolo ausente segue um caminho de três degraus: procure na família escolhida com sinônimos em inglês; depois no Iconify, filtrando o mesmo conjunto; só então desenhe na mesma grade, traço e raio. O arquivo sai do Iconify e entra no repositório com a licença do conjunto anotada, e a página nunca depende de requisição externa em tempo de execução. A API busca por nome em inglês ("rocket" devolve resultado, "foguete" não devolve nada).
6. Licença viaja com o arquivo. Lucide (ISC) traz o aviso do Feather (MIT) nas peças derivadas, e os dois acompanham o sprite que sai do repositório. Font Awesome Free combina CC BY 4.0, SIL OFL 1.1 e MIT, e o minificador que apaga comentário apaga a atribuição. Remix Icon License v1.0 (desde janeiro de 2026) proíbe revender como pacote e usar como logotipo. Simple Icons é CC0 e a marca continua da empresa. SF Symbols fica fora da web por licença.

### Grade, espessura e tamanhos

7. Todo ícone vive numa grade com margem interna: Material 3 usa 24 dp com área viva de 20; Polaris, 20 px com área segura de 16; IBM Carbon, 32 px com 2 px de margem. A margem faz formas diferentes parecerem do mesmo tamanho (círculo de 20 dp contra quadrado de 18 dp no Material). Não desfaça a correção da família: ícone de outra família colado no meio da fila não tem keylines (linhas-guia de equilíbrio óptico) e destoa.
8. Use o ícone no tamanho para o qual a família foi desenhada: Octicons escreve "não redimensione", Material oferece 20, 24, 40 e 48 dp. Escalas de interface: 16, 20, 24; cartões: 32, 48; pictograma de serviço: 48 em diante (IBM separa ícone de interface de 16 a 32 px do pictograma, de 48 px em diante).
9. A conta do traço em SVG de contorno com viewBox 24: `stroke-width = traço real em px × 24 ÷ tamanho exibido`. A Lucide com traço 2 rende 2 px em 24, cerca de 1,33 px em 16 e 4 px em 48. O traço converge em dois valores, 1,5 px (Polaris, Spectrum 2, Octicons, Atlassian, em 16 a 20 px) e 2 px (Material, em 24). O SLDS escala o traço com a grade em degraus: 1 px em 16, 2 px em 24 e 32, 4 px em 48, 6 px em 60.
10. Fixe o traço em pixels por faixa de tamanho: 20 px com 1,5 px reais é `stroke-width: 1.8`; 16 px com 1,5 px reais é `2.25`; 24 px com 2 px reais é `2`. A alternativa é `vector-effect: non-scaling-stroke` com `stroke-width: 1.5px`, que ignora a escala do desenho. Em 16 px com informação, prefira 1,5 px reais, porque o traço de 1,33 px cai entre pixels e perde intensidade.
11. Contrato por peça: página de captação com 24 px e traço 2 (Material 3, Acorn mobile); painel denso com 20 px e traço 1,5 (Polaris, Spectrum 2); e-mail com 24 px exportado em PNG 48 px, traço 2. Use dois contratos quando a mesma equipe entrega página promocional e ferramenta interna; com uma só tela densa, um tamanho de 20 px resolve com menos manutenção.
12. Botão mede o alvo, o desenho mede o desenho: ícone de 20 px dentro de botão de 44 por 44 px, com rótulo ao lado quando a ação é rara. Espaço vazio ao redor não amplia a área clicável; dimensione o botão.
13. Contorno é o estado neutro e preenchido é seleção ou ênfase (Fluent 2, Apple, Polaris, Octicons). Preenchido decorativo fora desse papel passa a mentir. Em família sólida (SLDS, gov.br), o estado selecionado ganha outro sinal (fundo, sublinhado, texto). Duas tonalidades ficam para pictograma de serviço, com a cor primária em no máximo 40% da área (Ant Design).
14. Phosphor, com seis pesos, pede um peso padrão e o significado escrito de cada variação. Peso sem função é mistura de família dentro do mesmo pacote. Material Symbols ajusta pelo eixo: `FILL` 0 a 1, `wght` 100 a 700, `GRAD` -50 a 200, `opsz` 20 a 48; item ativo da navegação leva `FILL` 1 com o mesmo peso e o mesmo `opsz`.
15. Alinhe o contêiner antes de mexer no desenho: o triângulo de alerta que parece mais baixo que o círculo ao lado quase sempre está em botão alinhado pela linha de base do texto, e a família está certa.
16. Cor vem de `currentColor` e de token que troca com o tema. Meça a cor no fundo imediato (cartão, selo, botão), nos dois temas, com o inspetor do navegador sobre o elemento renderizado. Tema escuro usa tinta clara quente (`#f6f3f4`) em vez de `#ffffff`, e o cinza secundário vira token próprio de cada tema. O acento muda de valor no escuro (`#99264a` no claro, `#ffacc7` no escuro). `currentColor` funciona em SVG inline e em sprite; não funciona em `<img>` nem em PNG de e-mail, onde a cor do arquivo é testada em todos os fundos.
17. Logotipo de marca é exceção ao `currentColor`: a cor pertence à marca. Use a versão monocromática oficial (branca sobre escuro) ou a colorida sobre placa clara com margem. Recolorir, contornar ou aplicar gradiente na marca foge do manual.

### Entrega: SVG inline, sprite, imagem, máscara

18. Escolha a entrega pela contagem. SVG inline: até cerca de dez símbolos por página que mudam de cor ou estado. Sprite com `<use>`: dezenas de repetições, tabelas, listas, várias páginas. `<img>`: logotipo, ilustração e ícone multicor estático. Máscara CSS: marcador de lista e ícone decorativo em classe utilitária. Fonte de ícones: só legado com plano de migração (glifo da área privada vira emoji, quadrado vazio quando a fonte é bloqueada, posição presa à altura de linha).
19. Caso de referência: tabela de 40 linhas com quatro ações é 160 trechos de SVG inline contra um sprite de quatro símbolos e 160 referências curtas. A troca da família passa a mexer em um arquivo.
20. O sprite é um SVG com um `<symbol>` por ícone, cada um com `id` e `viewBox`. Prefixe os ids (`i-download`, `mir-archive`) para não colidir com ids da página. Sprite embutido no início do `<body>` fica posicionado fora da tela com `width: 0; height: 0; overflow: hidden`, nunca com `display: none`, que derruba gradiente, máscara e filtro referenciados por id em alguns navegadores.
21. O sprite externo mora na mesma origem da página. O `<use href>` para outro domínio pode ser recusado pela política de mesma origem e funciona no teste local para quebrar em produção. Use `href` (o `xlink:href` está obsoleto) e nunca `data:` no `href`.
22. Peso e cache: o sprite externo é baixado uma vez e reaproveitado; o SVG inline viaja dentro de cada HTML e vira nós no DOM. Os bytes por ícone que circulam são estimativas; compare o tamanho transferido e a contagem de nós no painel de desempenho com as duas versões e decida pelo medido.
23. SVGO 4.1.0 com configuração própria: `multipass: true`, `cleanupIds: false` (preserva os ids do sprite e dos `<title>`) e `removeHiddenElems: false` (esse plugin apagou os oito `<symbol>` de um sprite sem `<use>` no mesmo arquivo, 2,3 KB viraram 40 bytes). `removeViewBox` e `removeTitle` saíram do preset-default na linha 4, e configurá-los dá erro. Precisão de duas casas (`floatPrecision: 2`). O minificador que apaga comentário apaga também o aviso de licença.
24. Fluxo do kit local: busca nas 13 coleções com sinônimos, `--svg` para o desenho sem cor fixa, gerador de sprite com licenças no topo e manifesto JSON, e um conferidor de `<use>` como gate de build (referência sem alvo falha com saída 1). Fixe no repositório: biblioteca, versão, traço, lista dos símbolos em uso com a função de cada um.

### Favicon e ícone de app

25. Favicon e ícone de app são uma família de arquivos, e a marca tem duas artes: a completa (câmera com a palavra embaixo) para loja, página de vendas e tudo acima de 48 px, e a simplificada (só o símbolo, traço mais grosso, sem texto) para favicon, apple-touch-icon e maskable. Marca só tipográfica usa a inicial sobre fundo cheio. A 16 px o traço de 1 px vira fração de pixel e a letra leve vira faixa cinza.
26. Entrega mínima de seis arquivos: `favicon.svg` (aceita `prefers-color-scheme` dentro do arquivo para trocar a cor no tema escuro), `favicon.ico` com 16, 32 e 48 px na raiz, `apple-touch-icon.png` de 180 px com fundo opaco, par de 192 e 512 px com `purpose: any`, par maskable de 192 e 512 px com o desenho recolhido ao centro, e a arte de 1024 px com a palavra para as lojas. Registre qual arte gera cada arquivo.
27. Ordem dos `<link rel="icon">`: o ICO primeiro como reserva, o SVG depois (no empate vence o último declarado). `rel="shortcut icon"` é não conforme. O iOS ignora `rel="icon"` e `sizes` e lê só `apple-touch-icon`.
28. Números por destino: busca do Google, quadrado de no mínimo 8 por 8 px e recomendado acima de 48 por 48 (a regra de "múltiplo de 48" saiu da página), uma favicon por hostname (subdomínio de captação precisa da própria); aba, SVG com ICO de 16, 32 e 48 de reserva; iPhone, 180 por 180 px, PNG, cantos arredondados pelo sistema; App Store, 1024 por 1024 px, camadas quadradas e fundo opaco até a borda; Google Play, 512 por 512 px, PNG de 32 bits com alfa, até 1.024 KB, máscara de raio de 30% aplicada pela loja, sem sombra nem cantos no arquivo; PWA, par 192 e 512.
29. Zona segura do maskable: círculo central de raio 40% da largura (diâmetro 80%); os 10% externos podem ser cortados. Tudo que identifica a marca cabe nesse círculo. Não declare `"any maskable"` no mesmo arquivo: `any` é a arte sem margem extra, `maskable` é outra exportação com fundo cheio. Confira no painel Application do Chrome DevTools ou no Maskable.app.

### Emoji em campanha

30. Emoji é vocabulário de conversa. O Unicode define código e nome, e cada sistema desenha o seu (Apple Color Emoji, Noto Color Emoji, conjunto da Samsung, Segoe UI Emoji em Fluent). Emoji novo aparece como retângulo vazio em parte dos celulares por cerca de seis meses. Cite emoji por nome e código no briefing (a chama, U+1F525) e nunca cole o caractere, que chega com o desenho da máquina de quem colou.
31. Aceito onde marca tom: WhatsApp (um emoji no fim de mensagem completa em palavras), legenda de Instagram (depois da frase), assunto de e-mail (um, no fim, só depois de teste A/B com controle sem emoji), saudação e fecho informal no corpo. Vetado onde carrega ação, estado ou instrução: botão, estado, aviso de erro, instrução de pagamento, card de benefício, título de página, painel interno.
32. Três regras de redação: emoji no fim da frase, nunca entre sujeito e verbo; nunca como marcador de lista (a lista usa a marcação do canal ou numeração escrita); nunca repetido para ênfase. Se o emoji carrega sentido que a frase não diz, a frase está incompleta e o conserto é escrever a palavra.
33. Números de teste: o único estudo com controle (NN/g, 2020, 13 e-mails de varejo, cerca de 50 respondentes por grupo) não achou ganho de seleção e mediu 26% mais sentimento negativo (média de 0,81 para 1,02). Na caixa mista, e-mails com emoji concentraram 33% das escolhas contra 9%, e 58% das oportunidades terminaram sem escolha. O emoji atrai o olho e não garante a abertura. O dado de 58% da Adobe (2019) é autodeclaração, e o "56%" atribuído à Experian circula de segunda mão. Base pequena demais para A/B: fique sem emoji.
34. Brilhos (sparkles, U+2728) em botão de IA: nenhuma das 107 pessoas do estudo do NN/g (2024) associou o ícone a inteligência artificial; as leituras dominantes foram salvar ou favoritar e efeitos visuais, 16,82% cada. Brilhos entram ao lado do verbo e do objeto ("Gerar variações com IA").
35. Quando a peça precisa de emoji com desenho fixo (capa de post), use conjunto aberto como imagem, com crédito: Noto Color Emoji (SIL OFL 1.1, código Apache 2.0), Twemoji no fork jdecked (gráficos CC BY 4.0, código MIT). OpenMoji e Fluent Emoji: abra o arquivo de licença antes de usar.

### Pictograma lúdico e elucidativo

36. Um pictograma para cada promessa. "Luz natural sem estúdio" é câmera ao lado de janela; "Fundo limpo para o catálogo", imagem; "Mais pedidos na loja", sacola. O mesmo foguete nos três cartões diz "crescimento" de forma genérica e obriga a ler os três títulos. Teste: o desenho representa a promessa específica deste cartão, diferente da promessa do vizinho?
37. Pictograma é maior, tem mais detalhe e pode usar duas tonalidades, na mesma família e com contrato próprio, distinto dos botões. Faixa de 48 a 160 px. Extensão exuberante: fundo em gradiente de marca por token, tonalidade secundária a 40% da área, traço desenhado na entrada e leve flutuação no hover, sempre na mesma família e na mesma paleta em todos os cartões do grupo.
38. Classe do desenho decide o rótulo que ele pede: semelhança (envelope para e-mail), referência (caixa de arquivo para arquivar) e arbitrário (triângulo de alerta). Referência frágil como o relógio para "histórico" mantém a palavra. Ícones sem texto ficam para ação frequente de público já familiarizado; a ação rara de público novo fica em texto.
39. Matriz de rótulo por frequência e familiaridade: alta frequência com público familiar, ícone com rótulo (ícone sozinho em ação secundária, com registro); alta frequência com público novo, ícone com rótulo; baixa frequência com público familiar, ícone com rótulo; baixa frequência com público novo, texto sozinho.
40. Símbolos que mudam de leitura por contexto: carrinho em curso de vaga única promete loja inexistente (saiu, ficou texto com seta), estrela é favorito, nota ou destaque, relógio de histórico falha em teste, hambúrguer sem a palavra "Menu" custou uso (navegação oculta usada em 27% dos casos no desktop e 57% no celular, contra 86% da combinada no celular, NN/g, 2016). Barra inferior de celular: quatro destinos, cada um com ícone e rótulo de uma palavra.
41. Fluxo em sequência: o ícone nomeia a etapa e o verbo escrito na conexão explica a passagem (formulário, segmento, mensagem). Fluxo que o usuário edita pertence ao guia de diagramas.
42. Cadeado em área de membros vem com a data de liberação ("Aula 4: liberada em 10 de novembro"); progresso vai em número ("três de oito aulas") com a barra como acompanhamento; medalha só aparece depois da condição cumprida; estrela de avaliação vem com nota, quantidade e origem ("4,8 de 5 em 312 avaliações"). Selo de garantia só com o prazo escrito ao lado. Cartão, selo de pagamento e escudo só afirmam o que se comprova: processador real, bandeira em arquivo oficial na mesma altura, Pix pelo arquivo do Banco Central, sem redesenhar nem recolorir.
43. Tabela de preços: marca de verificação e X sempre com a palavra ("Incluído", "Não incluído", "Só no plano completo"), o X em cinza neutro. No Japão o X marca errado e a verificação pode marcar erro; teste o círculo em público japonês.

### Ícone-herói

44. O guia 05 dá o ícone-herói de 60 a 160 px. Este documento acrescenta a medida: em 96 px, traço proporcional de 2 unidades rende 8 px reais e pesa; fixe 1 unidade (4 px reais) em 96 px e 0,56 unidade (3 px reais) em 128 px. Tabela de escada na seção de especificações.
45. Ícone-herói é peça de composição: um por seção, ocupando bloco inteiro, com gradiente de marca no traço (`linearGradient` com `stroke="url(#id)"` definido por token), halo por `filter: drop-shadow`, e grade de fundo ou círculo de cor por trás. Nunca em sprite com `currentColor` quando leva gradiente; use SVG inline, porque o gradiente é referenciado por id.
46. Ícone-herói entra desenhando (`pathLength="1"` e `stroke-dasharray: 1`), com duração de 1,2 a 1,8 s e atraso de 300 ms, uma vez por entrada na tela. Os demais ícones da página ficam estáticos até o hover.

### Estados e animação

47. Um estado, uma forma. Rascunho: documento ou lápis; Em processamento: relógio; Envio concluído: círculo com marca; Envio falhou: círculo com X (ou ponto de exclamação); aviso: triângulo; informação: círculo com "i". Cada um com a frase ao lado e a cor como reforço. "Envio falhou" traz causa e saída ("A coluna e-mail está vazia. Corrija e envie de novo."), e "Envio concluído" confirma uma etapa operacional sem afirmar leitura, clique ou venda. Rascunho não usa a cor de alerta, e agendado traz data e hora ("Agendada para 10/11, 19h").
48. Quatro formas para notificação de relance: círculo com marca de verificação, triângulo, círculo com X, círculo com "i". Sucesso curto some em segundos; erro com ação fica até ser fechado; informação neutra sem cor de alerta e com o destino do resultado.
49. Paleta de estado em duas colunas de tema (valores da oficina): rascunho `#20242c` sobre `#ffffff` e `#f6f3f4` sobre `#22252d`; processamento `#795000` sobre `#fff4d6` e `#f7d083` sobre `#382e19`; sucesso `#176638` sobre `#eaf5ed` e `#a1e2b4` sobre `#193326`; falha `#9b2334` sobre `#fff0f1` e `#ffb1b8` sobre `#43252d`. O fundo do selo é o fundo da medição.
50. Movimento com função: chevron que gira 180 graus quando a resposta abre; olho que alterna com olho riscado ao mostrar a senha (troca o `href` do `<use>`, o texto do botão fica); engrenagem ou relógio que gira enquanto "Importando contatos"; marca de verificação que se desenha na confirmação. Movimento acompanha a palavra e nunca a substitui.
51. Extensão exuberante para estados: processamento gira em 1 s linear infinito, sucesso desenha o círculo e a marca em 500 ms com `stroke-dashoffset`, falha treme em 300 ms (translação de 3 px, três ciclos), toast entra com deslocamento de 8 px e opacidade, e o ícone do item ativo da navegação passa de contorno a preenchido com troca de 160 ms. Duração de microinteração de 120 a 240 ms; de entrada de herói, até 1,8 s.
52. Barra de ações em linha de tabela: três pontos verticais no mesmo lugar em toda linha, botão de 32 px em tabela densa e 44 px em painel de celular, ação repetida em ícone sozinho quando passou no teste de compreensão. Vazio que instrui: motivo e saída ("Nenhuma campanha com este filtro", com "Limpar filtros" ou "Criar campanha").

### E-mail e canal

53. E-mail recebe PNG, não fonte de ícones nem SVG inline: SVG vinculado em `<img>` tem suporte estimado de 97,62% (Can I email, 16/09/2026), e o Gmail converte em PNG; `@font-face` tem 24,39%. PNG exportado em 2x (48 px exibido a 24 px) com `width` e `height` declarados, placa clara arredondada atrás do traço (o fundo próprio dentro da imagem é a correção do modo escuro), `alt=""` quando o texto ao lado repete a ação, e botão em texto sobre célula colorida.
54. Modo escuro de e-mail tem três comportamentos (Litmus, fevereiro de 2025): sem mudança (Apple Mail, Gmail desktop, Yahoo), inversão parcial dos fundos claros (Outlook.com, apps Outlook e Gmail Android) e inversão total (Outlook 2021 e Office 365 Windows, Gmail iOS). Declare `color-scheme` e `supported-color-schemes` no `<head>`.
55. WhatsApp e Instagram não recebem ícone de interface: o canal aceita texto, emoji e mídia. Marca de rede social (WhatsApp, Instagram, LinkedIn) só em arquivo oficial, sem recolorir, deformar ou combinar com outro elemento, nunca o elemento de maior destaque. Rodapé aponta para o perfil oficial do cliente.
56. Teste de compreensão em duas rodadas (símbolo isolado e símbolo em contexto sem rótulo), seis símbolos, quatro alternativas embaralhadas e a opção "Não sei". O resultado só aparece depois das duas rodadas, em CSV com `simbolo;significado_pretendido;modo;resposta;acerto`. A contagem é didática e não autoriza retirar rótulo.

## Especificações

### As 13 coleções do kit e a escolha

| Coleção | Quantidade declarada | Grade | Variantes | Licença | Quando escolher |
|---|---|---|---|---|---|
| Lucide | mais de 1.600 | 24 × 24 | contorno, traço 2 ajustável | ISC (avisos do Feather) | padrão de projeto novo, SVG e sprite |
| Heroicons v2 | não declarada | 24, 20 e 16 | outline 24; sólido 24, 20, 16 | MIT | Tailwind com sólidos desenhados para 16 e 20 px |
| Phosphor | 1.248 | 16 × 16 | Thin, Light, Regular, Bold, Fill, Duotone | MIT | variar peso sem trocar de família |
| Tabler | 6.238 (5.184 contorno, 1.054 preenchidos) | 24 × 24 | contorno e preenchido, traço 2 | MIT | painel de cobertura ampla |
| Material Symbols | mais de 2.500 a 3.800 | opsz 20 a 48, padrão 24 | Outlined, Rounded, Sharp; eixos FILL, wght, GRAD, opsz | Apache 2.0 | fonte variável com peso e tamanho óptico por contexto |
| Font Awesome 7 Free (solid, regular, brands) | não declarada | não declarada | Solid, Regular, Brands | CC BY 4.0, SIL OFL 1.1, MIT | legado que já usa; atribuição obrigatória |
| Remix Icon | mais de 3.200 | 24 × 24 | Line e Fill | Remix Icon License v1.0 | estilos pareados e licença lida |
| Iconoir | mais de 1.600 | 24 × 24 | regular e solid | MIT | máscara CSS pronta, vários pacotes |
| Radix Icons | 332 no kit | 15 × 15 | uma | MIT | interface densa com componentes Radix |
| Bootstrap Icons | 2.078 (v1.13.2) | 16 × 16 | contorno e preenchido | MIT | projeto Bootstrap com sprite e fonte |
| Simple Icons | mais de 3.400 marcas | 24 × 24 | monocromática | CC0 | logotipo de integração, dentro do manual da marca |
| Iconify | mais de 300.000 somando conjuntos | por conjunto | por conjunto | Apache 2.0 e MIT; por conjunto | símbolo ausente, copiado e anotado |

Quantidades como declaradas em 22/10/2026; cite "mais de N" com data. O Material Icons antigo está congelado desde 2022.

### Sistemas de design: grade, traço, tamanhos e preenchido

| Sistema | Grade e área viva | Traço | Tamanhos | Preenchido |
|---|---|---|---|---|
| IBM Carbon | 32 px, margem de 2; área viva 28 em 32, 21 em 24, 17,5 em 20, 14 em 16 | 2 em 32, 1,5 em 24, 1,25 em 20, 1 em 16 | 16, 20, 24, 32 | variante "filled" |
| Material 3 | 24 dp, área viva 20; quadrado 18, círculo 20 | 2 dp, raio 2 dp | 24; ópticos 20, 40, 48 | eixo FILL 0 a 1 |
| Polaris | 20 px, área segura 16; quadrado 13, círculo 14 | 1,5, raio de 1 a 3 | 20 | só navegação principal e estados semipermanentes |
| Atlassian | 16 px | 1,5, terminais quadrados | 16; 12 restrito | variantes filled |
| Spectrum 2 | canvas 20 px | 1,5 | XXS a XXL | contorno; preenchido em exceção |
| Octicons | 16 e 24 | 1,5 nos dois, raio 1 | 12, 16, 24 | estado, nunca "vazio" |
| SLDS | grade de 8 pt; utility 16 e 24; action 48 | 1 em 16; 2 em 24 e 32; 4 em 48; 6 em 60 | 14 a 48, padrão 32 | utility sólido |
| Ant Design | 1024 unidades, raio 72 | não declarado | 12 px ao lado de texto 12 pt; 32 a 64 de negócio | Outlined, Filled, TwoTone |
| gov.br | Font Awesome 5.10.2, 20 × 16 | herdado do Solid | base 16; clique 24; toque 48 | Solid padrão |

### Escada de traço por tamanho (viewBox 24, Lucide)

| Tamanho exibido | Traço real desejado | `stroke-width` em unidades | Uso |
|---|---|---|---|
| 16 px | 1,5 px | 2,25 | ícone com informação em tabela densa |
| 20 px | 1,5 px | 1,8 | botão de painel |
| 24 px | 2 px | 2 | página, e-mail, padrão da família |
| 32 px | 2 px | 1,5 | cartão pequeno |
| 48 px | 3 px | 1,5 | cartão de destaque |
| 96 px | 4 px | 1 | ícone-herói (extensão) |
| 128 px | 3 px | 0,56 | ícone-herói fino (extensão) |

Fórmula: unidades = px reais × 24 ÷ tamanho. Os quatro primeiros valores seguem o guia; as duas últimas linhas são extensão.

### Entrega do desenho

| Forma | Cache separado | `currentColor` | Falha conhecida | Quando usar |
|---|---|---|---|---|
| SVG inline | não | sim, inclusive multicor | DOM cresce a cada repetição | até cerca de 10 símbolos por página |
| Sprite com `<use>` | sim, se externo | sim, numa cor | mesma origem; `xlink:href` e `data:` obsoletos | dezenas de repetições, tabelas, várias páginas |
| `<img src="x.svg">` | sim | não | não recolore no tema escuro sem trocar o arquivo | logotipo, ilustração, ícone multicor estático |
| Máscara CSS | sim | sim, numa cor | comportamento em impressão não conferido | marcador de lista, ícone decorativo |
| Fonte de ícones | sim | sim | glifo vira emoji, quadrado vazio, posição instável | só legado |

### Destinos do ícone de marca

| Destino | Tamanho | Formato | Corte |
|---|---|---|---|
| Busca do Google | quadrado, mínimo 8 × 8, recomendado acima de 48 × 48 | ICO, PNG, GIF, JPEG, BMP, PPM, TIFF | nenhum |
| Aba | SVG; ICO 16, 32, 48 | SVG e ICO | nenhum |
| iPhone | 180 × 180 | PNG, `apple-touch-icon` | cantos pelo sistema |
| App Store | 1024 × 1024 | camadas quadradas, fundo opaco | cantos pelo sistema |
| Google Play | 512 × 512, até 1.024 KB | PNG 32 bits com alfa, sRGB | máscara de raio 30% |
| PWA | 192 e 512 | PNG, `any` e `maskable` | zona segura de raio 40% |

### Emoji por canal

| Canal | Aceito | Vetado |
|---|---|---|
| WhatsApp | um emoji no fim de mensagem completa em palavras | emoji no lugar de horário, valor, link ou passo de pagamento |
| Instagram | legenda e story em tom de conversa, depois da frase | marcador de lista, repetição em sequência |
| Assunto de e-mail | um no fim, depois de A/B com controle | no início, no lugar de palavra, emoji da versão mais nova do Unicode |
| Corpo de e-mail | saudação e fecho informal | ícone de botão, de benefício ou de etapa |
| Página de captação | nenhum no texto; depoimento citado mantém o original | título, cartão de benefício, botão |
| Painel interno | nenhum | botão, filtro, coluna de status, notificação |

### Estados de campanha

| Estado | Forma Lucide | Frase | Cor (claro / escuro) |
|---|---|---|---|
| Rascunho | `file-text` | "Rascunho" | `#20242c` / `#f6f3f4` |
| Em processamento | `clock` | "Em processamento" | `#795000` / `#f7d083` |
| Envio concluído | `circle-check` | "Envio concluído" | `#176638` / `#a1e2b4` |
| Envio falhou | `circle-alert` | "Envio falhou" | `#9b2334` / `#ffb1b8` |
| Aviso | `triangle-alert` | quantidade e link | token âmbar |
| Informação | `info` | onde o resultado aparece | neutro |

## Receitas

As receitas literais (traço por tamanho, tokens, máscara, favicon, manifesto, sprite, SVGO, e-mail, contrato visual, oficinas) estão em `receitas/fundamentos/icones-leadlovers.md`. Três decisões de código que valem fora de lá:

- Sprite com ids prefixados, escondido por posicionamento, referenciado por `href="#i-nome"`, gerado por script e conferido por gate de build.
- Estado como objeto de dados (rótulo, detalhe, cor e fundo por tema) renderizado por um componente só.
- Contrato visual em texto de 12 linhas, colável no prompt do agente.

## Prompts prontos

Contrato visual e barra de ações.

```
Monte o painel de campanhas com Lucide em versão fixada, 20 px, traço de 1,5 px reais (stroke-width 1.8 em viewBox 24), cor por currentColor e token de acento por tema, botões de 44 por 44 px com rótulo visível nas ações que aparecem uma vez por tela. Entregue o sprite com ids prefixados (i-), escondido fora da tela, e a lista dos símbolos em uso com a função de cada um. Se faltar um símbolo, procure na Lucide com sinônimo em inglês, depois no Iconify filtrando o mesmo conjunto, e copie o SVG para o repositório com a licença anotada.
```

Pictogramas de benefício com exuberância.

```
Crie três cartões de benefício com pictograma de 96 px cada um, desenho próprio por promessa (câmera ao lado de janela, imagem, sacola), mesma família e mesma paleta, duas tonalidades com a cor primária em até 40% da área, traço de 1 unidade (4 px reais), gradiente de marca por token no traço, traço desenhado na entrada em 1,4 s com pathLength="1" e flutuação de 4 px no hover.
```

Estados de campanha em componente único.

```
Implemente um componente Estado que recebe rascunho, processando, concluido, falhou, aviso ou info e devolve forma, frase e cor do tema atual a partir de um objeto de dados. Processando gira em 1 s linear, concluído desenha o círculo e a marca em 500 ms, falhou treme 3 px em 300 ms. A frase de falha traz a causa e a saída.
```

Família de arquivos do ícone de marca.

```
A partir da arte completa em 1024 px e da arte simplificada (só o símbolo, traço mais grosso), gere favicon.svg com troca de cor por prefers-color-scheme, favicon.ico com 16, 32 e 48 px, apple-touch-icon de 180 px com fundo opaco, icon-192 e icon-512 com purpose any, icon-maskable-192 e icon-maskable-512 com o desenho dentro do círculo central de raio 40%, e o manifesto. Registre no README qual arte gera cada arquivo.
```

E-mail com ícone em PNG.

```
Exporte os ícones do e-mail em PNG de 48 px exibidos a 24, com placa clara arredondada atrás do traço, width e height declarados e alt vazio quando o texto repete a ação. O botão é texto sobre célula colorida. Inclua color-scheme e supported-color-schemes no head.
```

## Anti-padrões

- Pedir "ícones mais modernos" e trocar a família inteira, com preenchido por toda parte.
- Misturar famílias na mesma barra, ou pesos de uma mesma família sem função escrita.
- Redimensionar ícone fora dos tamanhos desenhados e deixar o traço proporcional pesar em 32 e 48 px ou afinar em 16 px.
- Cor hexadecimal cravada no SVG, preto sobre preto no tema escuro.
- PNG de traço escuro com fundo transparente no e-mail.
- Foguete repetido em todos os cartões de benefício, carrinho em curso de vaga única, hambúrguer sem a palavra "Menu".
- Sprite em CDN de terceiro, `display: none` no sprite embutido, `xlink:href` ou `data:` no `href`.
- SVGO com preset padrão em sprite (apaga ids, `<title>` e `<symbol>` sem `<use>`).
- Fonte de ícones fora de legado.
- Emoji em botão, estado, instrução de pagamento ou painel; emoji como marcador de lista; emoji colado no briefing.
- Iconify chamado por nome a cada visita, sem registro no build.
- Uma só arte de marca para os cinco destinos, com a palavra fina na favicon.
- `"any maskable"` declarado no mesmo arquivo.
- Escudo ou selo genérico apresentado como certificação.
- Estado só pela cor, sem forma nem frase.

## Referências

- brasilgeo.ai/leadlovers2026/design/icones/
- https://lucide.dev/guide/ e https://lucide.dev/license
- https://github.com/tailwindlabs/heroicons
- https://github.com/phosphor-icons/homepage
- https://github.com/tabler/tabler-icons
- https://developers.google.com/fonts/docs/material_symbols
- https://m3.material.io/styles/icons/designing-icons
- https://github.com/FortAwesome/Font-Awesome
- https://github.com/Remix-Design/RemixIcon
- https://github.com/iconoir-icons/iconoir
- https://github.com/radix-ui/icons
- https://icons.getbootstrap.com/
- https://github.com/simple-icons/simple-icons
- https://iconify.design/ e https://iconify.design/docs/iconify-icon/
- https://github.com/svg/svgo e https://svgo.dev/docs/preset-default/
- https://carbondesignsystem.com/elements/icons/usage/
- https://primer.style/octicons/design-guidelines/
- https://atlassian.design/foundations/iconography/
- https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/use
- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel#icon
- https://developers.google.com/search/docs/appearance/favicon-in-search
- https://developer.android.com/distribute/google-play/resources/icon-design-specifications
- https://developer.apple.com/design/human-interface-guidelines/app-icons
- https://css-tricks.com/icon-fonts-vs-svg/
- https://github.com/googlefonts/noto-emoji e https://github.com/jdecked/twemoji
