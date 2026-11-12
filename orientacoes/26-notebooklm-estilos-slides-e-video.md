# NotebookLM: estilos, pedido visual, slides e vídeo
Fonte: curso NotebookLM: criar conteúdo, capítulos 10, 11, 13 e 14 (2026).

## Essência

O Gemini Notebook (antigo NotebookLM, do Google) gera vídeo e apresentação a partir de fontes, e o visual nasce de quatro alavancas: o prompt de foco (o texto escrito no campo de personalização de uma geração do Studio, o painel de saídas), o estilo visual do vídeo, o formato do deck e o roteiro revisado antes da renderização. Quem deixa o pedido vago recebe o visual padrão do modelo; quem escreve restrições testáveis (número de slides, palavras por quadro, idioma do rótulo, lista de termos permitidos) recebe uma peça que dá para conferir quadro a quadro. Cada quadro de vídeo e cada slide é desenhado por um modelo de imagem, por isso o texto dentro da imagem pode sair deformado, em outro idioma ou com marcador interno vazado. O fluxo vencedor é: pedido com teto numérico, roteiro revisado, geração, conferência visual por tempo ou por slide, e acabamento local quando o texto precisa sair exato. Neste repositório o objetivo é ir além do padrão: estilo escolhido de propósito, cena com identidade, deck final montado com tipografia de escala dramática e camadas, e o rascunho do Gemini Notebook tratado como matéria-prima.

## Regras de construção

### Pedido que dirige o visual

1. Escreva um prompt de foco por formato. Vídeo tem prompt próprio: acrescente ao modelo de áudio as regras de texto na tela, uma cena por dado e o que pode aparecer em cada quadro. Colar o prompt do áudio no vídeo deixa o texto na tela sem regra, e é ali que o vídeo mais erra.
2. Estruture o prompt de vídeo nesta anatomia: abertura (formato, idioma, título), público concreto (cargo, conhecimento prévio, decisão), ângulo (recorte que decide a questão), blocos em ordem (cada bloco apoiado numa imagem simples que a fonte descreve), peso especial em um ou dois mecanismos, procedência, texto na tela, proibições, tom e fecho. Os 80 prompts de áudio e vídeo do caso variam de 262 a 1.635 palavras, e a anatomia se repete.
3. Declare o texto na tela em quatro linhas: todo rótulo em português do Brasil, inclusive os de ilustração; contraste forte; um número máximo de palavras por quadro (troque "poucas palavras" por um número); lista fechada de termos em inglês permitidos. Vete por nome as palavras que o modelo costuma desenhar em ícones ("content", "score", "search").
4. Vete no prompt o que o modelo inventa em imagem: calendário ou relógio com data que não está no texto, medidor ou percentual sem fonte, logotipo de empresa, selo e etiqueta decorativa em inglês, mesmo em letra pequena.
5. Peça "uma cena por dado, sem cena de preenchimento" e fixe o dado de abertura (o mais forte da fonte) e o de fecho (a fonte mais forte nomeada na tela). Se a abertura saiu fraca, o prompt precisa dizer qual é o dado de abertura.
6. Peça que o roteiro não vaze: a narração e a tela não podem dizer que "o material divide em etapas" nem numerar os blocos. Em 59 dos 80 prompts do caso essa frase existe, porque sem ela os apresentadores narram a estrutura do prompt.
7. Escreva restrição como comportamento que vira sim ou não ("nenhum quadro passa de 12 palavras"), nunca como desejo ("seja envolvente", "tenha bom ritmo"). Separe cinco restrições testáveis do prompt e marque cada uma depois de assistir.
8. Mude uma restrição por vez entre gerações. Duração pedida é preferência: o caso mediu áudios de 15 a 24 minutos para alvo de 11 a 13, então meça a peça entregue.
9. Para deck, ponha tetos numéricos no início do prompt: no máximo 10 slides, uma ideia por slide, título afirmativo de até 8 palavras (com número quando a fonte tiver), até 3 tópicos por slide, cada um com até 12 palavras, detalhe nas notas do apresentador, todo texto em português do Brasil, inclusive rótulos de ícones e gráficos. Prompt sem número não restringe e o deck volta com parede de texto. Se passou de 10 slides, repita o número no começo do prompt.
10. Dê ao deck títulos que contam a história sozinhos quando lidos em sequência. Rótulos de tópico ("Panorama", "Próximos passos") são defeito; troque o exemplo do prompt por um título afirmativo do tema ("Citações da marca caíram 30% em 2026", em vez de "Panorama de citações").
11. Guarde o prompt usado junto da peça (nome com data e formato; ou "View custom prompt" no menu de três pontos do item, quando a opção aparecer) para comparar rodadas.
12. Extensão exuberante: acrescente ao prompt de vídeo uma direção de arte por bloco (paleta saturada, escala tipográfica grande, uma figura dominante por cena, profundidade em camadas) e uma identidade que se repete (mesmas cores, mesmo tratamento de título, mesmo rodapé) em todas as peças do pacote. O modelo obedece melhor a "um número grande ocupando metade do quadro" do que a "visual moderno".

### Estilo e formato do vídeo

13. Escolha o formato pelo uso. Explainer é o vídeo explicativo estruturado, de uso geral (teste de 23/10/2026: 7 min 41 s, cerca de 25 minutos de geração; o caso mediu cerca de 10 minutos em outra rodada). Short é vertical, cerca de 60 s, sem estilo visual. Cinematic tem narrativa e visual mais elaborados, aceita só inglês e leva de 30 a 40 minutos.
14. Estilos visuais (só no Explainer): Classic, Whiteboard, Watercolor, Retro Print, Heritage, Paper-craft, Kawaii, Anime, Custom, além de Auto-select. Escolha o estilo pelo tema e pelo tom: Whiteboard para método e passo a passo (o vídeo do curso usou Whiteboard, 7 min 30 s), Classic para visão executiva, Retro Print e Heritage para história e marca, Paper-craft e Watercolor para tom humano, Kawaii e Anime para público jovem, Custom para identidade própria descrita em texto.
15. Use o mesmo estilo em todos os vídeos de um pacote; a identidade visual que se repete vale mais que variar a cada peça.
16. Abra a chave Review producer notes (notas de produção: o plano de cenas, com o que cada cena mostra e diz) antes de renderizar. Corrigir nesse ponto custa zero geração. Escolha Generate now para passar pela revisão; Generate later agenda a peça e pula essa etapa. Sem a chave na conta, peça o roteiro como texto no chat e corrija ali.
17. Nas notas de produção, corrija por cena: nomeie a cena e a mudança ("na cena 4, troque a tabela em inglês por uma tabela de 3 linhas em português; retire o gráfico de economia"). "Deixe melhor" não muda nada.
18. Deixe marcadas só as fontes que o vídeo deve usar. Todas as fontes marcadas misturam material de apoio com o tema e espalham o foco das cenas. O brief editorial entra como orientação de tom, não como fonte de fato (o modelo às vezes narra o brief como se fosse fonte).

### Roteiro revisado

19. Passe por três etapas antes do arquivo final: plano de conteúdo (cada parte contribui para a decisão), orientação visual (o que entra no slide ou na cena e o que fica na fala) e arquivo gerado (texto, números e narração batem com o plano).
20. Peça o plano em texto primeiro: ordem, mensagem de cada parte, afirmação sustentada, fonte e sugestão visual, separando o que vai na tela do que será dito. Em slides, abra "Review outline notes" (liga "Review slide outline"); em vídeo, "Review producer notes". Depois da revisão, "Proceed" libera a geração final.
21. Leve a decisão principal para o início: a primeira tela precisa permitir entender a reunião. Ordem sugerida: decisão, evidência, condição, próximo responsável; use a mesma ordem na narração do vídeo.
22. Em cada correção do roteiro escreva o texto novo completo e a parte afetada ("na parte 3, substitua X por Y"). Condição da fonte nunca some do título: "Piloto aprovado; renovação depende da proposta comercial", em vez de "Serviço aprovado para renovação".
23. Gráfico só entra quando a fonte traz base de comparação, período e cálculo; sem isso, a cena mostra a pendência em texto legível.
24. Guarde o roteiro aprovado junto da versão final.

### Conferência quadro a quadro (vídeo)

25. Assista primeiro sem pausa para decidir se o vídeo leva a uma decisão. Depois volte ao início e pause a cada troca de cena.
26. Monte a planilha com as colunas: quadro, tempo, texto exibido, fonte, veredito (certo, errado ou sem fonte). Uma linha por quadro com texto, nos dois vídeos (Short e Explainer).
27. Confira imagem e som em separado. A voz pode passar na escuta e o quadro só passa quando alguém lê cada rótulo. No vídeo do curso, 2 dos 7 quadros conferidos tinham erro de tela (tabela e etiquetas em inglês) e 1 era promessa sem fonte na abertura.
28. Defeitos típicos de quadro: rótulo de ilustração em inglês ou com letra trocada; número arredondado ou sem fonte; data em calendário desenhado; ícone ou logotipo que a fonte não cita; cena final com conclusão nova; coluna de tabela sem sentido (Data com "Acesso" e "Criação"); etiqueta decorativa em inglês (Fact, Gap, Citation link, Checkmark); marca do produto aparecendo em todos os quadros.
29. Defeito de imagem pede corte do trecho ou nova geração com regra mais explícita. Legenda por cima deixa dois textos na mesma tela. Se a maioria dos erros está no texto na tela, a regra do prompt ficou vaga: ponha um número de palavras e a lista de termos em inglês permitidos.
30. Arquivo: nomeie MP4 com data e formato (nunca "video.mp4"); registre a duração real. O caso recebeu os arquivos em 1280x720 (16:9).
31. Extensão exuberante: quando o texto na tela precisa sair perfeito, use o Video Overview como rascunho de ritmo e narração e refaça as cenas num vídeo renderizado localmente (HyperFrames, Remotion) sobre a trilha de áudio, com tipografia, paleta e movimento próprios e sem nova geração.

### Apresentação montada e corrigida slide a slide

32. Escolha o formato do deck pelo uso. Detailed Deck é mais textual e se explica sozinho (e-mail, leitura). Presenter Slides é mais limpo e visual, apoia quem fala; enviado por e-mail, os slides limpos não se explicam.
33. Defina layout por tipo de slide (extensão, vale para o deck final montado fora do Studio):
   - Abertura: título afirmativo grande, uma figura dominante, no máximo 1 linha de apoio.
   - Conteúdo: 1 ideia, título de até 8 palavras, até 3 tópicos de até 12 palavras.
   - Dado: 1 número gigante com rótulo e denominador; gráfico só com fonte, período e cálculo.
   - Comparação: duas colunas com cabeçalho e 3 a 5 itens.
   - Processo: 3 a 5 etapas em sequência.
   - Fecho: o próximo passo que a fonte defende, sem tese nova.
34. Densidade: o gerador local do caso aplica limites de montagem de título até 90 caracteres, até 5 tópicos por slide, até 18 palavras por tópico e afirmação factual ligada a uma fonte. Use como teto máximo; o ideal é 3 tópicos de 12 palavras.
35. Exporte PDF e PPTX da v1 antes de revisar, com data e versão no nome. Abra o PPTX e tente selecionar o texto de um título: se nada se seleciona, cada slide é uma imagem de página inteira (1376x768 no caso), sem camada de texto.
36. Revise um slide por vez com instrução completa e o texto certo já conferido, numa só instrução por slide: "No título, troque 500 por 50. Mantenha os demais tópicos, a ordem e a ilustração". A revisão por slide cria um deck novo, consome limite e não consulta as fontes, então nunca escreva "corrija conforme as fontes".
37. Compare o slide revisado com o da v1, inclusive o que você não pediu para mudar (números, ícones, ordem dos tópicos, grafia). Não revise a revisão: volte à v1 e escreva uma instrução melhor, ou corrija localmente. Ao encadear, guarde o identificador do deck novo a cada revisão.
38. Correção local: no PPTX, corrija o texto no editor; se o slide for imagem, refaça o slide com texto real. Regerar o deck depois apaga a correção local.
39. Veredito por slide e destino: aprovado (publicar); aprovado com ressalva (ajuste de microtexto, como "Web Page" por "Página web"); idioma errado (corrigir localmente); dado inventado, marcador vazado ou microtexto deformado (descartar e refazer). No deck de 10 slides do curso: 2 aprovados (slides 1 e 9), 2 aprovados com ressalva (7 e 10), 1 de idioma errado (5), 3 de dado inventado (2, 3 e 6), 1 de marcador vazado (4) e 1 de microtexto deformado (8).
40. Extensão exuberante: o deck final sai de um gerador local sobre o texto conferido, com tipografia display em escala dramática, paleta saturada, camadas e malha de gradiente, mantendo os limites de densidade acima; o Gemini Notebook entrega o conteúdo e a ordem, o gerador entrega o visual.
41. Mantenha PDF e PPTX com identidade que se repete (mesmo grid, mesma paleta, mesmo rodapé) em todos os decks do pacote.

## Especificações

| Item | Valor |
|---|---|
| Formatos de vídeo | Explainer (geral), Short (vertical, cerca de 60 s), Cinematic (só inglês) |
| Estilos do Explainer | Classic, Whiteboard, Watercolor, Retro Print, Heritage, Paper-craft, Kawaii, Anime, Custom, Auto-select |
| Idioma do vídeo | Português (Brasil) no Explainer e (conforme a conta) no Short; Cinematic só inglês |
| Geração de vídeo | Explainer cerca de 10 a 25 min; Cinematic 30 a 40 min; pode passar de 30 min |
| Resolução entregue (caso) | 1280x720 (16:9) |
| Duração do vídeo do curso | 7 min 41 s no teste; 461 s no player; 9 capítulos |
| Tamanho do prompt de foco (caso) | 262 a 1.635 palavras |
| Formatos de deck | Detailed Deck (textual), Presenter Slides (visual); tamanhos Short e Default |
| Download do deck | PDF ou PPTX |
| Imagem de slide (caso) | 1376x768 WebP, 16:9 |
| Teto do deck no prompt | 10 slides; 1 ideia por slide; título até 8 palavras; até 3 tópicos de até 12 palavras |
| Teto do gerador local | título até 90 caracteres; até 5 tópicos; até 18 palavras por tópico |
| Planilha de vídeo | quadro, tempo, texto exibido, fonte, veredito |
| Tabela de deck | slide, rota, texto antes, texto depois, efeito colateral, limite consumido |
| Veredito de vídeo | certo, errado, sem fonte |
| Veredito de slide | aprovado; aprovado com ressalva; idioma errado; dado inventado; marcador vazado; microtexto deformado |
| Restrições testáveis por prompt | 5 |
| Mudança por rodada | 1 restrição |
| Rotas de deck | Detailed, Presenter, PPTX pelo modo agente do chat, deck local, ChatGPT Slides (exporta PowerPoint, PDF e Google Slides) |
| Chaves de revisão | Review outline notes (slides), Review producer notes (vídeo), Proceed |

## Receitas

Conferência de aparência do deck sem camada de texto: o PPTX é um arquivo compactado; extraia as imagens da pasta de mídia e confira à vista (receita do caso, quando o checador de texto não enxerga os slides).

```bash
# o PPTX é um zip: as imagens dos slides ficam em ppt/media
mkdir deck-v1 && cd deck-v1
unzip ../apresentacao-v1.pptx "ppt/media/*"
ls ppt/media   # abra cada PNG e confira título, número e rótulos
```

Montar PDF a partir das imagens extraídas quando o download em PDF de um deck revisado falha (mensagem "Could not find PDF download URL"): reúna as imagens em ordem de slide num PDF local.

Automação experimental de vídeo e áudio (biblioteca não oficial notebooklm-py, versão 0.7.3, fixada pela esteira):

```bash
notebooklm generate audio --prompt-file focus-prompt-audio.txt -n <notebook_id> --format deep-dive --language pt_BR --no-wait
notebooklm artifact get-prompt <artifact_id> -n <notebook_id>   # série 0.8, recurso experimental
```

O fluxo é assíncrono (dispara, acompanha, baixa só com o vídeo concluído), porque a espera padrão de 20 minutos expira antes de um Cinematic de 30 a 40 minutos.

Algoritmo de veredito de quadro (extensão, determinístico): para cada quadro com texto, extrair o texto exibido; se contém palavra fora da lista de termos em inglês permitidos, veredito "errado"; se contém número ou data sem trecho na fonte, "sem fonte"; se passa do número máximo de palavras por quadro, "errado"; senão "certo".

## Prompts prontos

Prompt de foco de vídeo (modelo do curso, adaptado com direção de arte):

```
Videoaula em português do Brasil sobre [tema], com o título "[título da peça]". Quem assiste é [cargo ou situação], que precisa decidir [decisão concreta] e conhece [nível de conhecimento prévio].

Ângulo deste vídeo: [recorte que decide a questão dessa pessoa]. Tudo que estiver fora desse recorte fica de fora.

A sequência abaixo é o roteiro deste vídeo, montado pela produção. Não diga que a aula ou o material definem etapas e não numere a ordem do vídeo na narração.

Percorra o conteúdo nesta ordem, cada bloco apoiado numa imagem simples que o próprio material descreve:
[Bloco 1: a decisão e o custo de ignorá-la, com a resposta em uma frase.]
[Bloco 2: o conceito central, com a analogia ou o exemplo que a fonte usa.]
[Bloco 3: a tabela, lista ou comparação da fonte, numa tela só.]
[Bloco 4: o caso, dito em voz alta como ilustrativo quando a fonte o marca assim.]
[Fecho: o exercício ou próximo passo que a fonte defende.]

Dê peso especial a [um ou dois mecanismos], porque são eles que mudam a decisão de quem assiste.

Direção de arte (extensão): paleta saturada e consistente em todas as cenas [cores]; título em tipografia grande ocupando o terço superior; uma figura dominante por cena; profundidade em camadas, com primeiro plano nítido e fundo suave; mesmo tratamento de título e mesmo rodapé em todos os quadros.

Texto na tela: todo texto em português do Brasil, inclusive rótulos de ilustração, com contraste forte e no máximo [12] palavras por quadro. Em inglês, só podem aparecer estes termos, que a fonte usa: [lista de termos]. Nenhum outro ícone, balão ou etiqueta com palavra em inglês, nem em letra pequena (nada de "content", "score", "search"). Nenhum calendário, relógio, medidor ou número que não esteja no texto. Nenhum logotipo de empresa.

Regras de procedência: use exclusivamente fatos, nomes e números que estejam literalmente na fonte.

Tom: professor experiente conversando com quem vai decidir, direto e concreto. Feche com o exercício e não acrescente reflexão nova no final.
```

Prompt de vídeo completo, com critérios de conferência (variante do capítulo 11):

```
Contexto: vídeo do notebook [nome], cujas fontes tratam de [tema]. A primeira fonte é o brief editorial; ele orienta o tom e não é fonte de fato.
Objetivo: um vídeo [Explainer ou Short] em português do Brasil que leve [público concreto] a [decisão ou ação].
Insumos: use somente as fontes selecionadas: <<< [títulos das fontes marcadas] >>>
Tarefa: percorra, nesta ordem, [bloco 1], [bloco 2] e [bloco 3]. Abra com o dado mais forte das fontes e feche com a fonte mais forte nomeada na tela. Uma cena por dado, sem cena de preenchimento.
Texto na tela: todo rótulo em português do Brasil, inclusive em ilustrações; no máximo [número] palavras por quadro; nenhum calendário com data que não esteja nas fontes; nenhum logotipo; termos em inglês permitidos somente: [lista].
Lacunas: se as fontes não cobrem [ponto], diga em uma frase que o material não cobre esse ponto.
Critérios de conferência: cada número na tela tem trecho correspondente nas fontes; nenhum quadro passa de [número] palavras; nenhuma palavra fora da lista de termos em inglês.
```

Prompt de plano em texto antes da geração (slides ou vídeo):

```
Prepare o plano de [slides/vídeo] para [público], usando somente as fontes selecionadas. A decisão é [decisão].
Apresente primeiro o roteiro em texto: ordem, mensagem de cada parte, afirmação sustentada, fonte e sugestão visual. Separe o que vai na tela do que será dito. Preserve números, períodos e condições. Se faltar evidência, indique a pergunta pendente.
Aguarde minha revisão do plano antes da geração final. Minha correção é: na parte [número ou título], substitua [texto atual] por [texto aprovado], porque a fonte [nome e trecho] sustenta apenas esse alcance.
```

Prompt de deck:

```
Contexto: apresentação do notebook [nome] sobre [tema], para [público concreto], que vai [ler sozinho ou assistir a uma fala].
Objetivo: ao fim do deck, a pessoa deve [decisão ou ação].
Insumos: use somente as fontes selecionadas: <<< [títulos das fontes marcadas] >>>
Tarefa: monte no máximo dez slides, uma ideia por slide, nesta ordem: [mensagem 1], [mensagem 2], [mensagem 3]. Cada título afirma a conclusão do slide em até oito palavras, com número quando a fonte tiver; evite títulos de tópico como "Panorama" ou "Próximos passos".
Formato: até três tópicos por slide, cada um com até 12 palavras; o detalhe vai nas notas do apresentador. Todo texto em português do Brasil, inclusive rótulos de ícones e gráficos.
Visual (extensão): um número ou uma figura dominante por slide, tipografia de título grande, paleta [cores] repetida em todos os slides, mesmo rodapé.
Procedência: nenhum número, percentual, data, preço, estudo ou citação que não esteja literalmente nas fontes. Se não houver prova, escreva no slide que a fonte não informa.
Proibições: [o que o deck não deve tratar]; nenhum logotipo de empresa.
Fecho: o último slide traz o próximo passo que as fontes defendem, sem tese nova.
Critérios de conferência: lendo só os títulos em sequência, a história se sustenta; nenhum slide passa de três tópicos; todo número tem trecho correspondente nas fontes.
```

Instrução de revisão de um slide:

```
No título do slide [N], troque [texto atual] por [texto certo]. Mantenha os demais tópicos, a ordem e a ilustração.
```

## Anti-padrões

1. Pedido vago ("faça algo didático e envolvente", "slides enxutos"): ninguém consegue dizer se foi cumprido.
2. Colar o prompt de áudio no vídeo.
3. Deixar "poucas palavras por quadro" sem número e sem lista de termos em inglês permitidos.
4. Gerar com todas as fontes marcadas.
5. Aprovar as notas de produção ou o roteiro sem ler.
6. Escolher Generate later quando precisa aprovar o roteiro antes.
7. Conferir só a narração; o texto na tela erra mesmo com a narração correta.
8. Procurar estilo visual no Short ou no Cinematic.
9. Prometer duração exata ao modelo.
10. Mudar várias restrições entre uma rodada e outra.
11. Revisar slide antes de baixar a v1, ou revisar a revisão para consertar efeito colateral.
12. Pedir à revisão que corrija "conforme as fontes" (ela não consulta as fontes e pode trocar um erro por outro).
13. Regerar o deck depois de uma correção local (a geração nova não conhece a edição).
14. Presenter Slides enviado por e-mail, ou Detailed Deck como apoio de fala.
15. Título de slide como rótulo de tópico ("Panorama", "Próximos passos").
16. Slide com mais tópicos do que o prompt permitia; teto numérico ausente do início do prompt.
17. Gráfico, medidor ou calendário sem base na fonte (30%, "15 OCT 2024", "Q3 Projection").
18. Marcadores internos vazados na imagem ("[<IMAGE_0>]") ou microtexto deformado (palavra de letras trocadas): descarte e refaça.
19. Rótulo, ícone ou etiqueta em inglês num vídeo ou deck em português.
20. Cena ou slide final com tese nova.
21. Nomes genéricos de arquivo (video.mp4) que misturam versões.
22. Visual genérico por falta de direção: sem estilo escolhido, sem paleta, sem escala tipográfica.

## Referências

- https://support.google.com/notebooklm/answer/16454555 (Video Overviews)
- https://support.google.com/notebooklm/answer/16757456 (Slide Decks)
- https://support.google.com/notebooklm/answer/16179559 (chat, Configure Chat e modo agente)
- https://support.google.com/notebooklm/answer/17670842 (limites de uso)
- https://support.google.com/notebooklm/answer/16213268 (planos e marca d'água)
- https://blog.google/innovation-and-ai/products/gemini-notebook/co-create-slides-videos/ (cocriação de slides e vídeos, 19/10/2026)
- https://workspaceupdates.googleblog.com/2026/10/gain-more-creative-control-over-slide-Decks-and-Video-Overviews-in-Gemini-Notebook.html
- https://blog.google/innovation-and-ai/products/gemini-notebook/new-study-tools-september-2026/ (vídeos curtos em mais de 80 idiomas)
- https://help.openai.com/en/articles/6825453-chatgpt-release-notes (ChatGPT Slides)
- https://github.com/teng-lin/notebooklm-py (biblioteca não oficial)
- https://alexandrecaramaschi.com/notebooklm.html (guia público do Gemini Notebook)
