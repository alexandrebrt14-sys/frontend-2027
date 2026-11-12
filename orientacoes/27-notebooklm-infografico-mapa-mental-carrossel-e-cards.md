# NotebookLM: infográfico, mapa mental, itens de texto, derivados de vídeo, carrossel e cards
Fonte: curso NotebookLM: criar conteúdo, capítulos 15, 16, 26 e 27 (2026).

## Essência

O infográfico do Studio (a área de geração do Gemini Notebook, antigo NotebookLM) chega como PNG com o texto desenhado pelo modelo de imagem, e o microtexto (rótulos, unidades, nomes de fonte) é onde as letras se trocam. O visual se dirige antes da geração, com números no prompt: blocos, palavras por rótulo, área de respiro e nível de detalhe. Mapa mental, relatório, quiz, cartões e tabelas têm cada um um visual próprio, e todos se multiplicam fora do Studio. Do vídeo saem legenda, audiograma vertical, clipes e miniatura. Do infográfico ou do deck saem carrossel de páginas 1080x1080 e card social 1200x630. A lente exuberante aqui trata cada derivado como peça desenhada: grade fixa, tipografia medida para o feed, recorte que respeita a composição e uma identidade que se repete do primeiro ao último quadro.

## Regras de construção

### Infográfico: densidade controlada no prompt

1. Escreva a densidade como número, nunca como adjetivo. "Sucinto" sem número deixa a quantidade de texto a critério do modelo. Os tetos do curso: no máximo 5 blocos; um dado forte por bloco; número em destaque com a fonte nomeada ao lado; rótulo de até 12 palavras; título de até 7 palavras que afirme a conclusão; um terço da área em respiro, sem parede de texto.
2. Escolha orientação (quadrada, retrato ou paisagem), nível de detalhe (Concise, Standard ou Detailed, este em beta) e estilo antes de gerar. Concise é o padrão; suba de nível só quando faltar um dado principal e confira letra a letra. O Detailed corrompeu texto na rodada de 13/08/2026, com palavras inventadas e letras trocadas.
3. Estilos nomeados disponíveis desde 20/03/2026: Sketch Note, Kawaii, Professional, Scientific, Anime, Clay, Editorial, Instructional, Bento Grid e Bricks, além da escolha automática. Casamento sugerido: Professional (sóbrio, relatório executivo), Editorial (tipografia forte, opinião e newsletter), Instructional (passo a passo), Bento Grid (dados em módulos), Sketch Note (traço manuscrito e didático).
4. Liste no prompt os dados permitidos, cada um com a fonte, e proíba qualquer número, data, preço ou citação fora da lista. Se faltar dado para completar um bloco, o bloco fica de fora.
5. Proíba logotipo de empresa e palavra em inglês fora de uma lista de termos permitidos. Exija português do Brasil com acentuação, inclusive nos rótulos dos ícones, porque o modelo traduz e deforma nome de recurso.
6. Teste A/B de estilo: dois infográficos com o mesmo prompt, as mesmas fontes, a mesma orientação e o mesmo nível; muda só o estilo. Qualquer outra diferença invalida a comparação. Escolha pela contagem de erros de texto, antes de escolher pela beleza, e repita em mais de um ciclo antes de fixar o padrão.
7. Leitura de conferência: amplie a imagem e transcreva todo texto, letra a letra, para uma planilha com as colunas imagem, texto exibido, texto esperado, fonte e veredito (certo, grafia errada, número errado, sem fonte). O olho corrige "aftitude" para altitude sozinho; a transcrição letra a letra não corrige.
8. Reduza a imagem à largura do celular e veja se as linhas pequenas continuam legíveis. Caso real de julho de 2026: PNG retrato de 1080 px exibido a cerca de 430 px (redução de 2,5 vezes) projetou uma linha de 9 px, abaixo do limiar de 11 px. O PNG não tem texto editável: corrigir pede nova geração ou edição externa, que também se confere.
9. Quando houver só um dado forte, use a variante de bloco único. Quando um número estiver em disputa entre fontes, use a variante comparativa, com os dois valores lado a lado.
10. Extensão exuberante: dirija o estilo com a paleta e a tipografia do pacote no próprio prompt (cores em hexadecimal, família tipográfica pelo caráter: geométrica, serifada editorial, manuscrita). Gere o infográfico como "fundo e composição", mantendo os números críticos fora da imagem e compostos depois em SVG sobre ela, com texto vivo e tipografia exata.

### Erros típicos do microtexto e correção

11. Letras trocadas em palavras longas: troque a palavra por outra mais curta no rótulo e mantenha o nível Concise.
12. Acento ausente ou fora do lugar, comum em português: repita no prompt a exigência de acentuação e confira palavra por palavra.
13. Número com casa decimal trocada ou unidade errada: repita a lista de dados no início do prompt e diga que nenhum outro número pode aparecer.
14. Rótulos acima de 12 palavras ou texto pequeno demais: reduza o número de blocos antes de mudar de estilo.
15. Bloco com dado que a fonte não traz: a cláusula de procedência não pegou; reforce a lista fechada.
16. Um bom resultado tem três marcas: o título se lê de longe, cada bloco tem um número com fonte ao lado e nenhuma linha some na largura do celular.

### Mapa mental

17. O mapa mental nasce de um chip junto à área do chat, ramifica os temas das fontes, permite expandir nós e perguntar sobre um nó. O app móvel não gera mapas mentais. Desde setembro de 2026 ele também aparece dentro do relatório interativo.
18. Confira os ramos de primeiro nível contra as fontes; ramo inventado sai.
19. Para o celular, converta o mapa numa página HTML autocontida: árvore indentada com ramos que abrem e fecham, busca que ignora acentos, tema claro e escuro, sem depender de internet. A árvore indentada venceu a radial porque rótulos longos em português continuam legíveis em retrato. A conversão corta mapas grandes em 300 nós, com aviso.
20. Se a conta entrega outro formato, peça ao modo agente do chat um Markdown ou JSON com a mesma árvore e confira os ramos contra o mapa original.
21. Extensão exuberante: ofereça duas leituras do mesmo mapa. A árvore indentada para o celular em retrato e uma versão radial animada para tela larga, com nós que se expandem em arco, cor por ramo de primeiro nível e linha que se desenha ao abrir. Para imagem de feed, exporte a árvore em 1080x1350 com no máximo 7 ramos e 3 níveis visíveis.

### Relatório, quiz, cartões e tabelas: o visual de cada um

22. Relatório documento: modelos FAQ, guia de estudo, documento de briefing, tipo sugerido pelas fontes ou próprio. Cada modelo muda o tom e a estrutura da página. Exporta para o Google Docs, com tabelas internas indo para o Sheets. Relatório interativo (modelo Learning Overview, só na web): resumo, quiz, cartões e mapa numa peça única.
23. Relatório de estudo do caso: resumo dos conceitos, quiz de 10 perguntas com gabarito, 5 questões dissertativas e glossário de 33 termos. Desenhe o relatório como página de leitura: título forte, glossário em duas colunas, perguntas numeradas e resposta recolhida.
24. Quiz: dificuldade, quantidade, prompt e tipos de questão (resposta curta, múltipla seleção e preenchimento de lacuna surgiram em setembro de 2026). Visual do item: um enunciado, quatro alternativas, exatamente uma correta, explicação de até 3 frases abaixo. Uma questão por tela no celular.
25. Cartões (flashcards): frente com pergunta ou situação, verso com a resposta inteira, um fato por cartão. Opções: quantidade (menor, padrão, maior), dificuldade (fácil, média, difícil), idioma, incluir imagens ou só texto. Exporta em CSV; abra com UTF-8 para os acentos aparecerem. No caso do curso, 60 cartões, 51 escolhidos, exibidos como cartões de revisão que abrem por clique em "pergunta" e "resposta".
26. Data Table: uma linha por afirmação, colunas afirmação, número, unidade e condição; células vazias onde a fonte não traz o dado; números sem separador de milhar. Exporta para o Sheets com o conteúdo numa aba e as citações na segunda.
27. Os desenhos prontos do curso para esses itens: acordeão para quiz e cartões (pergunta aberta, resposta recolhida), tabela com cabeçalho e linhas zebradas para Data Table, e guia de passos com "sucesso" e "armadilha" por passo.
28. Extensão exuberante: cartões com virada em 3D (rotação de 180° em Y, 0,5 s), progresso em anel, cor de verso diferente da frente, e quiz com barra de avanço e transição lateral entre questões. Data Table com minigráfico na célula numérica.

### Legendas, cortes e miniaturas derivados do vídeo

29. O Video Overview baixa em 16:9, sem legenda, e o feed roda sem som: legende sempre. A legenda do vídeo sai da transcrição do próprio vídeo; áudio e vídeo são gerações independentes, com falas e durações diferentes (casos: áudios de 915, 1.431 e 1.247 s contra vídeos de 352, 398 e 500 s).
30. Limites de legenda: até 42 caracteres por linha, até 2 linhas, cada legenda de 1 a 5 s na tela, no máximo 20 caracteres por segundo. Legenda curta se estende até o início da próxima, sem sobrepor; legenda abaixo de 1 s ou acima de 20 cps vai para revisão manual. O guia de legendas em português do Brasil da Netflix é a referência pública desse tipo de limite.
31. Posição e corpo da legenda queimada pelo FFmpeg (programa de linha de comando que corta, escala e codifica vídeo): no 16:9, Fontsize=16 e MarginV=24, embaixo, perto da borda; nos formatos verticais, Fontsize=14 e MarginV=80, mais alta, fora da interface das redes. Estilo: Arial, branco com contorno preto de 1, caixa de fundo preta a cerca de 40% de opacidade (BorderStyle=4, BackColour=&H66000000), centralizada (Alignment=2). Na tela vertical uma linha de cerca de 40 caracteres já quebra em duas; se passar de duas linhas, reduza o Fontsize ou o MAX_LINHA e gere de novo.
32. Vertical 1080x1920 do Video Overview: o vídeo é conteúdo de slide, com texto espalhado pela largura; o corte central para 9:16 descarta cerca de dois terços da largura. Use o 16:9 inteiro, escalado a 1080 de largura, centralizado sobre o próprio vídeo ampliado, cortado em 1080x1920 e desfocado (boxblur=20:2). O recorte que segue o assunto quadro a quadro só vale para pessoa ou objeto que precise ficar centralizado.
33. Audiograma 1080x1920 a 30 fps: imagem de fundo fixa (escalada com pad para 1080x1920), onda de áudio animada (showwaves, 1080x240, modo cline, branca) posicionada em y=860, título e legenda acima da faixa inferior. Duração de 60 a 90 s; para Shorts a esteira prefere abaixo de 60 s. Exporte H.264, yuv420p, AAC.
34. Clipe quadrado 1080x1080: mesma técnica do vertical (frente a 1080 de largura sobre fundo desfocado do mesmo vídeo), de 60 a 90 s, a partir do 16:9 já legendado, com -ss antes do -i e recodificação, para manter a legenda sincronizada.
35. Escolha de trechos por nota: cinco janelas candidatas de 60 a 90 s, que começam numa frase completa, terminam numa ideia fechada e não partem dos primeiros 20 s; nota final = 0,4 x gancho + 0,4 x valor + 0,2 x autonomia; ficam as três melhores. A nota é um palpite organizado: ouça a janela antes de cortar.
36. Miniatura: 1280x720. Exporte 5 ou 6 quadros com o cartão de título ou um gráfico legível, ou uma folha com 12 quadros de mudança de cena (limiar 0,3, grade 4x3, cada quadro a 320 de largura), escolha um e ponha o título em faixa de contraste alto. Texto pequeno some na lista do celular. O primeiro quadro costuma ser transição; o pôster da página do curso vem do segundo 8, que já mostra o cartão de título.
37. Peso do vídeo para a página: recompressão com crf 27 reduziu um vídeo de 38,2 MB para 11,4 MB. Para as redes, crf 20 e -movflags +faststart.
38. Extensão exuberante: legenda palavra a palavra com a palavra falada acesa, faixa de título animada na entrada do audiograma, onda reativa em duas camadas (contorno e preenchimento) na cor de destaque do pacote e capa de miniatura com o mesmo sistema tipográfico dos cards. Gere os 3 clipes e as 3 miniaturas como família visual única.

### Infográfico e deck transformados em carrossel e cards

39. Página do carrossel: 1080x1080. Quantidade: de 5 a 10 páginas, aviso acima de 15 (a primeira é o gancho e as últimas raramente são vistas). Estrutura do caso de 13/07/2026: 5 páginas por carrossel, 1 de gancho, 3 de argumento, 1 de fecho. A primeira página traz o dado ou a pergunta mais forte.
40. Tipografia e zonas: fonte mínima de 28 px no quadro de 1080 (equivale a 11 px no celular, com a redução de 2,5 vezes do feed a cerca de 430 px); margem de segurança de 96 px nas bordas; faixa livre de 160 px no rodapé para a interface do app (paginação e marca vão para fora dessa faixa se o destino for o Instagram). Quando o PDF é renderizado de um deck, a margem do encaixe é de 48 px.
41. Recorte do infográfico: abra o PNG, crie quadros 1080x1080 e corte nas faixas sem texto; complete o quadro com a cor de fundo, nunca ampliando a fatia. Evite fatias com menos de 600 px de altura. Sem faixa livre para cortar, mude a origem (deck ou texto exato).
42. Do deck: o PDF já serve como documento do LinkedIn; para o Instagram, exporte cada página como PNG em resolução dobrada e encaixe em 1080x1080 com margem.
43. Modelo fixo para o carrossel de texto exato: arquivo 1080x1080 com fonte de pelo menos 28 px, margens de 96 px e rodapé de 160 px prontos; troque só o texto de cada página. Oito modelos fixos da esteira: capa, dado em destaque, citação, barras, rosca, linha do tempo, funil e chamada final. Reprove texto que invada a margem ou o rodapé. Texto exato vira SVG por página (texto como texto, fonte e margens fixos), rasterizado em PNG a resolução dobrada e convertido em JPEG leve; foram 15 imagens para 3 carrosséis.
44. Escolha da origem: infográfico fatiado (narrativa contínua, poucos blocos, prazo curto, texto desenhado pelo modelo); deck renderizado (uma ideia por página, texto pequeno em slide denso); carrossel de texto exato (número, nome próprio ou citação que precisa sair perfeita, controle total).
45. Card social 1200x630: título em até 3 linhas, data e nome do site, contraste alto entre texto e fundo, título longe das bordas, referenciado na etiqueta og:image. Não reaproveite a capa quadrada do podcast: a rede recorta e deixa o título pela metade. Capas de episódio têm medidas próprias: 3000x3000 para podcast e 1280x720 para YouTube.
46. Formatos de arquivo: WebP sem perda para gráficos e texto; WebP com qualidade 82 para fotos; AVIF com qualidade 60 para ganho extra. Larguras 480, 960 e 1600 px, só as que a página exibe, com largura e altura declaradas no HTML. Descarte todo derivado maior que o original. Para as redes sociais, PNG ou JPEG.
47. Teste de legibilidade: abra cada página no celular, sem zoom, na largura do feed; leia todo texto em voz alta; marque o que exige aproximar a imagem e o que está a menos de 96 px da borda ou dentro dos 160 px do rodapé. Teste no aparelho, nunca só no monitor.
48. Extensão exuberante: grade de 12 colunas por página com ritmo alternado (página de dado grande, página de respiro, página de citação), linha de continuidade que atravessa o corte entre páginas (um elemento gráfico que sai na borda direita de uma página e entra na esquerda da seguinte, para estimular o deslize), numeração discreta em fonte mono e cor de destaque que muda em degradê ao longo das páginas. O card 1200x630 herda tipografia e cor do carrossel.

## Especificações

| Peça | Dimensão ou medida | Quantidade e limites | Observação |
|---|---|---|---|
| Infográfico (Studio) | Quadrada, retrato ou paisagem; PNG | até 5 blocos; título até 7 palavras; rótulo até 12 palavras; 1/3 de respiro | Nível Concise por padrão |
| Linha mínima de texto no feed | 11 px na tela do celular | equivale a 28 px no quadro de 1080 | Redução de 2,5 vezes (1080 para cerca de 430 px) |
| Mapa mental em página | HTML autocontido, árvore indentada | corte em 300 nós | Busca sem acento, tema claro e escuro |
| Mapa mental em feed (extensão) | 1080x1350 | até 7 ramos, 3 níveis | |
| Quiz | uma questão por tela | 4 alternativas, 1 correta, explicação até 3 frases | |
| Cartões | CSV UTF-8 | quantidade menor, padrão ou maior | Um fato por cartão |
| Legenda | Arial 16 (16:9) ou 14 (vertical) | 42 caracteres por linha, 2 linhas, 1 a 5 s, 20 cps | MarginV 24 (16:9) ou 80 (vertical) |
| Audiograma | 1080x1920, 30 fps, H.264 | 60 a 90 s (preferir menos de 60 para Shorts) | Onda 1080x240 em y=860 |
| Vertical do vídeo | 1080x1920 | duração do trecho | Fundo desfocado boxblur 20:2 |
| Clipe quadrado | 1080x1080 | 60 a 90 s | Origem: 16:9 legendado |
| Folha de quadros | 4x3, quadros de 320 px de largura | 12 quadros, limiar de cena 0,3 | |
| Miniatura e pôster | 1280x720 | pôster no segundo 8 | Título em faixa de contraste alto |
| Página do carrossel | 1080x1080 | 5 a 10; aviso acima de 15 | Margem 96 px; rodapé livre 160 px; fonte 28 px ou mais |
| Fatia de infográfico | altura mínima 600 px | | Cortar só em faixa sem texto |
| Card social | 1200x630 | título até 3 linhas | og:image |
| Imagens de página | 480, 960 e 1600 px | WebP 82 (fotos), WebP sem perda (gráficos), AVIF 60 | Nunca maior que o original |

## Receitas

O arquivo de receitas contém, literais, os blocos de código dos capítulos 26 e 27: script de legendas com tempo por palavra, legenda queimada em 16:9, audiograma, vertical, clipe quadrado, folha de quadros e pôster, e os comandos de referência para carrossel, card social e imagens leves. Ver `receitas/notebooklm/codigos-pecas.md`.

Resumo do desenho do filtro vertical e quadrado (FFmpeg), extraído do capítulo 26:

```text
[0:v]split=2[a][b];
[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=20:2[fundo];
[b]scale=1080:-2[frente];
[fundo][frente]overlay=(W-w)/2:(H-h)/2,setsar=1
```

Para o quadrado, troque 1080:1920 por 1080:1080.

## Prompts prontos

Infográfico com densidade controlada (adaptado do capítulo 15, com a lente exuberante):

```text
Contexto: infográfico do notebook [nome] sobre [tema], para [público] que vai ver a imagem em [feed de celular].
Objetivo: em uma imagem, levar a pessoa a [conclusão ou ação].
Insumos: use somente estes dados, cada um com a fonte:
<<<
1. [dado] (fonte: [nome])
2. [dado] (fonte: [nome])
3. [dado] (fonte: [nome])
>>>
Tarefa: no máximo cinco blocos, um dado forte por bloco: número em destaque, rótulo de até doze palavras e fonte nomeada ao lado do número. Título com até sete palavras, que afirme a conclusão.
Formato: orientação [retrato, quadrada ou paisagem]; um terço da área em respiro, sem parede de texto; todo texto em português do Brasil, com acentuação, inclusive rótulos de ícones.
Direção visual: paleta [cores em hexadecimal], tipografia [caráter da família], composição em módulos com hierarquia clara, número gigante como âncora de cada bloco, ícones de traço único na cor de destaque.
Procedência: nenhum número, data, preço ou citação além dos listados. Se faltar dado para um bloco, deixe o bloco de fora.
Proibições: nenhum logotipo de empresa; nenhuma palavra em inglês fora de [lista de termos permitidos].
Critérios de conferência: cada número da imagem corresponde a um dado listado; nenhum rótulo passa de doze palavras; o título tem até sete palavras.
```

Quiz amarrado a afirmações (adaptado do capítulo 16):

```text
Contexto: quiz de revisão do notebook [nome], para [público], ao fim de [aula ou capítulo].
Objetivo: verificar se a pessoa sabe aplicar [critério central] a um caso novo.
Insumos: use somente as afirmações abaixo:
<<<
1. [afirmação] (fonte: [nome])
... até 5
>>>
Tarefa: cinco questões de múltipla escolha, uma por afirmação, cada uma com um caso novo.
Formato: quatro alternativas, exatamente uma correta; cada errada nasce de um erro comum (trocar condição, unidade ou público); depois de cada questão, explicação de até três frases citando o fato da fonte.
Procedência: nenhum número, preço, data ou definição além das afirmações. Se uma afirmação não render questão, escreva que não há.
Idioma: português do Brasil, com acentuação completa.
```

Data Table (decisão do capítulo 16, em forma de pedido): "Uma linha por afirmação central, colunas afirmação, número, unidade e condição. Números sem separador de milhar. Célula vazia quando a fonte não traz o dado."

Escolha de trechos de vídeo para clipes (capítulo 26):

```text
Contexto: transcrição revisada de um Video Overview, com tempos [hh:mm:ss] no início de cada linha, como única fonte.
Objetivo: escolher três trechos de 60 a 90 segundos para clipes de redes.
Público dos clipes: [quem vai ver no feed].
Insumos: duração total [mm:ss]; temas que não podem virar clipe [lista ou "nenhum"].
Tarefa: 1. Proponha cinco janelas que comecem numa frase completa e terminem numa ideia fechada, sem começar nos primeiros 20 segundos. 2. Dê a cada janela nota de 0 a 10 em gancho, valor e autonomia. 3. Nota final = 0,4 x gancho + 0,4 x valor + 0,2 x autonomia; indique as três melhores.
Formato: tabela com início, fim, duração em segundos, primeira frase literal, as três notas, nota final e justificativa de uma linha.
Critérios: início e fim com citação na transcrição; duração entre 60 e 90 s.
```

Páginas do carrossel (capítulo 27, parte visual): "Para cada página, entregue o texto literal em até [N] palavras, a posição do dado em destaque e o elemento gráfico de continuidade com a página seguinte. Fonte de 28 px ou mais no quadro de 1080x1080, margem de 96 px, rodapé de 160 px livre."

## Anti-padrões

1. Pedir "infográfico bonito sobre o tema" sem dados e sem tetos: o modelo escolhe o que mostrar e quanto texto pôr.
2. Subir para Detailed por padrão: mais blocos, mais rótulos, mais erro de microtexto.
3. Mexer no prompt entre as versões do teste A/B, ou gerar a B com outras fontes marcadas.
4. Escolher o estilo pela beleza antes de contar os erros, ou concluir com uma só amostra.
5. Ler a imagem de relance em vez de transcrever letra a letra.
6. Ver o infográfico só no monitor, onde aparece duas ou três vezes maior que no feed.
7. Publicar o Video Overview como veio (16:9, sem legenda) em feed vertical.
8. Cortar o centro do 9:16 de um vídeo de slide: descarta cerca de dois terços da largura e corta o texto.
9. Legenda de três ou quatro linhas, ou colada no rodapé, sob os botões da rede.
10. Primeira miniatura = primeiro quadro do vídeo (tela de transição); miniatura com texto pequeno.
11. Usar a transcrição do áudio como legenda do vídeo.
12. Cortar o infográfico no meio de uma linha de texto, ou ampliar uma fatia pequena para completar o quadro.
13. Reaproveitar a capa quadrada do podcast como card social de 1200x630.
14. Gerar peça gráfica com número crítico num gerador de imagem quando um modelo fixo em SVG entrega texto perfeito.
15. Cartão que dá a resposta na frente, dois cartões que perguntam a mesma coisa, verso que perde a condição ("até", "somente").
16. Quiz com alternativa errada absurda: a questão só mede leitura.
17. Imagem convertida para WebP maior que o original, ou ampliada para uma largura maior que a exibida.

## Referências

- https://support.google.com/youtube/answer/10059070?hl=pt-BR (primeiro Short, formato vertical e duração)
- Guia de estilo de legendas em português do Brasil da Netflix (Partner Help Center, Brazilian Portuguese Timed Text Style Guide)
- Ajuda do YouTube: Adicionar miniaturas personalizadas
- https://ogp.me (protocolo Open Graph)
- Google for Developers: WebP
- Central de Ajuda do Gemini Notebook: Gerar um infográfico, Usar mapas mentais, Gerar relatórios, Gerar cartões didáticos ou testes
- Google Workspace Updates (setembro de 2026) e blog The Keyword (15/09 e 16/10/2026), sobre relatórios interativos, quiz e cartões
