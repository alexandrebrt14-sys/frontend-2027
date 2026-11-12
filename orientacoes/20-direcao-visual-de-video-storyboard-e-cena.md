# Direção visual de vídeo: storyboard, miniatura e cena em cinco partes
Fonte: curso Vídeo com IA: Claude Code, Codex e ElevenLabs, capítulos 01, 03, 06, 10 e 11 (revisão de outubro de 2026), com leitura de termos visuais dos capítulos 05 e 27.

## Essência

O vídeo nasce como plano visual no papel e só ganha movimento depois que a imagem está aprovada. A ordem é fixa: roteiro de uma página, amostra de 20 segundos, seis quadros-chave com a miniatura, e então o clipe. Trocar uma frase de roteiro custa minutos; trocar a mesma decisão depois de voz, cena e legenda prontas obriga a refazer as três camadas. Imagem é o rascunho barato do movimento: refazer um quadro custa centavos, refazer um clipe custa por segundo.

A identidade visual é um contrato escrito uma vez e repetido igual em todo pedido: personagem, cenário, paleta, lente e luz moram num bloco fixo, e uma folha de referência com a pessoa em três ângulos entra como primeira imagem de toda edição. Cada cena é pedida em cinco partes (enquadramento, câmera, luz, ação e som). Cada tipo de cena escolhe seu gerador: o modelo de topo fica com o plano que o público mais olha, o modelo enxuto cobre os planos de apoio.

Lente exuberante deste repositório: o contrato de identidade serve para aumentar a ambição visual sem perder coerência. Quanto mais potente a paleta, a luz e o movimento, mais o bloco fixo precisa ser rígido, porque é ele que permite arriscar em cada plano. Os itens marcados como "versão potente" ou "extensão" estendem o curso nessa direção; o restante vem do curso.

## Regras de construção

### Roteiro de uma página como plano visual

1. Escreva o roteiro numa página: mensagem central, fatos, ação esperada do público e critério de pronto. A coluna de storyboard pode ser só uma coluna da tabela do roteiro, sem imagem gerada, nessa fase. (cap. 01)
2. Peça ao assistente, junto com a fala por cena, a "informação visual necessária" de cada cena e a indicação de onde há imagem gerada, tela real ou pessoa gravada. Cada cena desenvolve a mensagem central; uma cena que não serve à mensagem sai. (cap. 01)
3. Decida o que o público precisa ver (tela nova, gesto, lugar) antes de decidir o que a voz diz. Vídeo compensa quando há algo a ver ou um tom a ouvir; uma regra com data e prazo cabe em texto. (cap. 01)
4. Cronometre a fala em voz alta, em ritmo de conversa. Se não cabe na duração pretendida, corte uma ideia secundária; acelerar a voz estraga o ritmo visual. (cap. 01)
5. Reserve no plano o lugar de tudo o que entra só na montagem: título, número, legenda, chamada final. Texto gerado dentro de imagem de IA sai impreciso, então todo texto visível nasce na montagem. (caps. 01 e 10)
6. Versão potente: escreva o roteiro já com uma linha de intenção visual por cena (uma palavra de emoção, uma cor dominante, um movimento de câmera) para que o storyboard herde direção, e não só conteúdo. (extensão)

### Amostra de 20 segundos como prova de estilo

7. A amostra tem voz, uma cena e legenda, em até 20 segundos (cerca de 300 caracteres de fala, a 15 por segundo). Escolha o trecho de maior dificuldade do roteiro: nome próprio, sigla, número, condição. Uma frase fácil esconde o problema. (cap. 03)
8. Assista à amostra no tamanho de uso: celular na vertical para o 9:16, tela cheia para o 16:9. Aprovar com o vídeo minimizado ou no fone invalida o teste. (cap. 03)
9. Critérios de aprovação da amostra, todos juntos: nome e sigla soam como a empresa fala; tom compatível com a mensagem, sem urgência inventada; legenda legível no celular e sem cobrir a ação; data e condição presentes na fala e na legenda; cena que não sugere resultado inexistente. Teste final: uma pessoa de fora assiste uma vez e repete a mensagem sem ajuda. (cap. 03)
10. Compare a amostra em dois modelos de voz (o padrão e o Turbo) antes de fixar o do lote. Tags de áudio entre colchetes, como [whispers] e [excited], e efeitos de ambiência (sala, distância, ruído de fundo) ajustam a atmosfera sonora que combina com a cena. (cap. 03)
11. Registre o padrão aprovado (voz, tags, efeitos, formato, versão) num lugar só. Trocar voz ou texto central pede amostra nova. (cap. 03)
12. Quando a imagem sugere resultado que não existe, troque por ilustração identificada ou tela real. (cap. 03)

### Gerador de cenas escolhido pelo tipo de cena

13. Monte uma tabela de decisão fixa: para cada tipo de cena, um modelo padrão e uma reserva, revistos por data. Critérios que pesam: resolução de entrega, duração aceita por geração, presença de som, número de imagens de referência, formato vertical nativo. (cap. 06)
14. Escolha o modelo mais barato que passa na revisão de quadros e guarde o modelo de topo para a cena que o público mais vê. Diferenças de 10 a 20 pontos de Elo (pontuação de votos às cegas) entre o 3º e o 8º lugar raramente aparecem num plano de apoio de 6 segundos. O placar compara modelos entre si e não prevê a sua cena: teste a cena mais difícil no playground. (cap. 06)
15. Respeite os limites que decidem a cena sozinhos: Veo 3.1 gera 4, 6 ou 8 s e só entrega 1080p em 8 s; Gemini Omni gera 3 a 10 s com áudio; Seedance 2.5 vai até 30 s com fala sincronizada; Wan 3.0 gera até 30 s; Grok Imagine 1.5 Lite faz 1 a 15 s sem imagem de referência; Runway Aleph 2 edita gravação real em vez de gerar do zero, até 30 s por tarefa. (cap. 06)
16. Explicativo com diagrama e texto na tela não usa modelo de vídeo: monta em HyperFrames ou Remotion, onde tipografia, gráfico e cartela saem nítidos e exatos. Um b-roll gerado pontual completa. (cap. 06)
17. Escreva id e parâmetros de modelo numa configuração (um arquivo TOML com resolução, durações, referências, áudio, negative_prompt e uso por modelo), nunca chumbados no script. Troca de modelo muda só o arquivo. (cap. 06)
18. Versão potente: no plano de abertura e no plano-herói (o primeiro segundo decide a retenção), suba o modelo e a resolução e use referências; no apoio, rascunhe barato em 480p e só suba o que for aprovado. Sobra fidelidade onde o olho fica. (caps. 06 e 11, extensão)

### Storyboard e miniatura aprovados antes do movimento

19. Aprove seis quadros-chave e a miniatura antes de qualquer gasto com movimento. A conferência que decide é uma: a mesma pessoa, com a mesma roupa e a mesma luz, em todos os quadros. (cap. 10)
20. Gere a folha de referência primeiro: a pessoa em três ângulos (frente, perfil, três quartos), fundo neutro, 1024x1024, qualidade alta. Aprove-a antes do lote. Ela entra como PRIMEIRA imagem em todo pedido de edição. (cap. 10)
21. Repita a descrição física, a luz e a paleta com as mesmas palavras em todos os pedidos: consistência é metade texto, metade imagem. Peça "sem texto, sem logotipos" em cada quadro. (cap. 10)
22. Seis painéis cobrem 60 segundos: abertura, contexto, ação, detalhe, resultado, chamada. Cada painel herda do anterior a luz, a roupa, o objeto em cena e a direção do olhar; se o painel 3 termina com a pessoa à direita, o 4 começa com ela no mesmo lugar. (cap. 10)
23. Evite multidão (multiplica rostos inconsistentes), logotipo gerado, número escrito na imagem, troca de cenário sem motivo. O painel de chamada deixa o terço direito vazio para o título da montagem. (cap. 10)
24. Rascunhe quadros com o modelo rápido (Flare) em qualidade média, e use o modelo fiel (Sunburst) para corrigir um quadro e fechar a miniatura. Qualidade alta ou superior só na peça final. (cap. 10)
25. Conferência de continuidade antes de aprovar. Pessoa: mesmo rosto, cabelo e idade aparente; mesma roupa e acessórios da folha; mãos em close sem dedo a mais nem a menos. Cena: luz vem do mesmo lado em todos os painéis; cada painel herda posição, objeto ou olhar do anterior; nenhum texto ou logotipo dentro da imagem. Miniatura: terço livre para o título. (cap. 10)
26. Corrija na proporção do erro: um quadro destoa, refaça só ele com a folha na frente; todos destoam, o defeito está no texto base, então reescreva a descrição física. Nunca aprove para corrigir na fase de vídeo: o gerador de vídeo copia o quadro errado. (cap. 10)
27. Valide o ritmo com um slideshow antes do movimento: cada quadro fica na tela pelo tempo da sua cena, sobre a narração. Quem aprova sente o ritmo antes de pagar por movimento. O vídeo deve ficar a até 0,5 s da duração da narração. (cap. 10)

### Miniatura

28. Miniatura 16:9 em 1536x864, gerada por edição com duas referências: a folha da pessoa (primeira imagem) e a imagem de paleta da marca (segunda). A pessoa diante de uma parede clara da sede, paleta da marca aplicada, terço direito vazio, nenhum texto gerado. (cap. 10)
29. O título entra na montagem, nunca na geração, porque letra gerada sai torta. O terço direito vazio é o espaço reservado do título. (cap. 10)
30. Composição, texto, rosto e contraste de tamanho, em versão potente (extensão, sem número no curso): rosto grande no terço esquerdo, olhando para o espaço do título; título de 3 a 5 palavras em corpo muito maior que qualquer outro elemento, de modo que a hierarquia seja lida em tamanho de celular; fundo com contraste forte de luz e cor contra o rosto e contra o título; uma só ideia visual por miniatura. Confira a miniatura reduzida ao tamanho de feed: se a hierarquia some, o contraste de tamanho está fraco.

### Cena pedida em cinco partes

31. Todo pedido de cena tem cinco partes fixas, na ordem em que uma equipe de filmagem decide uma tomada. As cinco, com exatidão (cap. 11):
   1. SHOT (enquadramento): o plano, a lente e onde o assunto fica no quadro, mais proporção (por exemplo "Medium close-up, vertical 9:16, ... centered in the lower third, 35mm lens, shallow depth of field").
   2. CAMERA (movimento): o que a câmera faz e por quanto tempo, por exemplo "Slow push-in over 8 seconds, subtle handheld feel... Continuous take, no cuts".
   3. LIGHT (luz): a fonte e a temperatura, por exemplo "soft late-morning daylight from the window on the left, 4500K, gentle shadows, no artificial light".
   4. ACTION (ação): UMA única ação por clipe, com objeto e movimento nomeados.
   5. AUDIO (som): fala entre aspas, ambiente e o que deve ficar de fora ("No music. No dialogue. No on-screen text, no subtitles"). A parte sai inteira quando o modelo não gera som.
32. Cenário, paleta, lente e personagem não são camadas da cena: moram no bloco fixo (chaves cenario, paleta, lente, luz, personagem), que se repete em todos os pedidos. SHOT e LIGHT vêm do bloco fixo; só ACTION muda a cada clipe. O bloco cabe em até 80 palavras. (cap. 11)
33. Um verbo de câmera por plano e o que a câmera não faz ("the camera does not move"). Nada de duas ações no mesmo clipe curto; o verificador reprova pares opostos como enters e leaves, opens e closes. (cap. 11)
34. Escreva as camadas em inglês (os exemplos oficiais dos fabricantes estão em inglês); a fala em português vai entre aspas, e só em modelo que gera som. A fala de pessoa real fica fora do pedido, porque é gravação. (cap. 11)
35. Negativos: no campo negative_prompt quando o modelo tem (Veo 3.1: "cartoon, distorted hands, extra fingers, text overlays, watermark, logo"); numa linha "Avoid:" no fim do texto nos demais (Omni, MiniMax, Seedance, Wan). Edição de clipe já gerado: "Keep everything else the same". (cap. 11)
36. Prompt montado tem no máximo 1800 caracteres. A fonte da verdade é o JSON (base mais array de cenas); nunca edite o .txt à mão. (cap. 11)
37. O tamanho do texto muda com o modelo. Seedance 2.5 (média de 386 palavras): lista de planos com tempo, blocos de cerca de 1,2 s com ação, reação e movimento de câmera, 300 a 400 palavras num clipe de 10 s. Grok Imagine (média de 43 palavras): uma frase de cerca de 40 palavras com sujeito, ação e câmera. (cap. 11)
38. Plano-sequência de transformação para variações de produto: objeto sempre visível e em foco, câmera orbitando em velocidade constante, só a embalagem ou o estilo troca em cadeia. (cap. 11)
39. Conferência do prompt antes de enviar, por frequência nos 309 prompts testados: verbo de câmera e o que a câmera não faz (61%); estilo ou película nomeado no bloco base (60%); restrição negativa (55%); duração em segundos (54%); cortes ou "Continuous take, no cuts" (47%); referência ou personagem do bloco (38%); áudio (36%); proporção no texto quando o modelo não tem o campo (33%); fala entre aspas (26%). (cap. 11)

### Identidade visual que se mantém entre cenas

40. Cinco âncoras: personagem (descrição física fixa mais folha de referência), paleta (nomeada, com o que fica de fora: "neutral grays and white with deep-green accents, no saturated reds"), luz (mesma fonte, lado e temperatura em Kelvin), lente (mesma focal e profundidade de campo), referência (imagens do storyboard como entrada). (caps. 10 e 11)
41. Referências por modelo: Veo 3.1 até 3 imagens; MiniMax H3 até 9 imagens, 3 vídeos e 3 áudios, mais primeiro e último quadro; Wan 3.0 até 10 imagens, 5 vídeos e 5 áudios; Luma Ray 3.2 até 16 quadros-guia por clipe; Runway Aleph 2 até 5 imagens; Seedance 2.5 na Replicate até 30 imagens, 10 vídeos e 10 áudios, citados como [Image1], [Video1], [Audio1]; Gemini Omni imagens e até 3 vídeos de 3 s, com papel por tag. Com imagem de referência, a camada de personagem descreve menos e aponta mais para a imagem. (cap. 11)
42. Encadeie clipes pelo último quadro: o último quadro do clipe anterior vira o primeiro quadro do seguinte, então cor da mesa e posição do objeto chegam iguais. Extração: `ffmpeg -sseof -0.1 -i clip.mp4 -update 1 -frames:v 1 ultimo.png`. (cap. 11)
43. Omni com mais de um arquivo ganha um sexto bloco depois das cinco camadas, com tags de papel: `[# Sources <FIRST_FRAME>@Image1]`, `[# Sources <LAST_FRAME>@Image2]`, `[# References <IMAGE_REF_0>@ImageN]`, `[# References <VIDEO_REF_0>@Video1]`. Gere por código, a partir do JSON; referência numerada sem arquivo enviado confunde o modelo. (cap. 11)
44. Correção de continuidade: um clipe destoou, ajuste uma frase na camada SHOT nomeando o objeto que mudou (por exemplo "light-oak table visible at the bottom of the frame") e regenere só ele, partindo do último quadro anterior; dois ou mais clipes com o mesmo defeito, o erro está no bloco fixo. A revisão quadro a quadro ganha uma linha de continuidade: cor da parede, cor da mesa, lado da janela, relógio no pulso. (cap. 11)
45. Versão potente da identidade (extensão): defina também uma assinatura de movimento (por exemplo, sempre push-in lento) e uma assinatura de cor (um acento saturado único), para que o conjunto tenha reconhecimento de marca na tela, e não apenas ausência de erro.

## Especificações

| Item | Valor | Capítulo |
|---|---|---|
| Amostra | até 20 s; voz, uma cena, legenda; ~300 caracteres de fala (15 por segundo) | 03 |
| Roteiro | 1 página; mensagem, fatos, ação esperada, critério de pronto | 01 |
| Painéis do storyboard (60 s) | 6: abertura, contexto, ação, detalhe, resultado, chamada | 10 |
| Folha de referência | 1024x1024, qualidade alta, 3 ângulos, fundo neutro | 10 |
| Quadro 9:16 | 864x1536 (múltiplos de 16), qualidade média no rascunho; sobe para 1080x1920 | 10 |
| Quadro e miniatura 16:9 | 1536x864 (1920x1080 falha: 1080 não é múltiplo de 16) | 10 |
| Revisão pelo Claude | quadros em 864x1536 (~1.700 tokens visuais cada, contra 4.784 de um 4K reduzido) | 10 |
| Rascunho animado (slideshow) | 1080x1920, 30 fps, libx264 crf 20, yuv420p, AAC 192k, faststart | 10 |
| Cena: partes | 5 (SHOT, CAMERA, LIGHT, ACTION, AUDIO) mais bloco fixo | 11 |
| Bloco fixo | até 80 palavras, 5 chaves | 11 |
| Prompt montado | até 1800 caracteres | 11 |
| Luz de referência | janela à esquerda, 4500 K | 11 |
| Lente de referência | 35 mm, pouca profundidade de campo | 11 |
| Duração por geração | Veo 4/6/8 s (1080p só em 8 s); Omni 3 a 10 s; Grok Lite 1 a 15 s; Seedance e Wan até 30 s | 06 |
| Bloco por tempo (Seedance) | ~1,2 s por bloco; 300 a 400 palavras em 10 s | 11 |

Modelo por tipo de cena (retrato de 09/10 a 12/10/2026; confira a data antes de usar):

| Tipo de cena | Padrão | Reserva | Entrega visual |
|---|---|---|---|
| B-roll gerado, 3 a 8 s, sem rosto | MiniMax H3 Max, 768p | Grok Imagine 1.5 Lite 720p; Omni 1.1 Flash ou Wan 3.0 em 720p; Wan 2.2 5B local | apoio barato; rascunho em 480p |
| Produto, plano de abertura 1080p | Veo 3.1 Fast | Runway gen4.5 por imagem | 1080p nítido, 9:16 nativo, até 3 referências |
| Anúncio 9:16 com fala | Veo 3.1 Fast em 9:16 | Kling 3.0 Omni 1080p com áudio; Seedance 2.5 720p | fala sincronizada, vertical |
| Avatar falando | HeyGen v3, Avatar III | Mirage, blocos de 6 s | rosto estável por bloco |
| Explicativo, diagrama, texto na tela | HyperFrames ou Remotion | um b-roll gerado pontual | tipografia e gráfico exatos |
| Edição de vídeo gravado | Runway Aleph 2, até 30 s | Wan 3.0 | preserva pessoa, roupa e movimento |

Painéis do storyboard de 60 s:

| Painel | Mostra | Herda / cuidado |
|---|---|---|
| 1 Abertura | pessoa de frente, plano médio, cenário da marca | quem fala e de onde em 2 s; sem logotipo gerado |
| 2 Contexto | lugar ou equipe afetada | mesma luz da abertura |
| 3 Ação | o que muda, em gesto ou tela | roupa e cabelo da folha; sem multidão |
| 4 Detalhe | close em objeto ou número | legível sem texto gerado; número entra na montagem |
| 5 Resultado | como fica depois, no mesmo cenário | conversa visualmente com o contexto |
| 6 Chamada | pessoa de volta, olhando a câmera | terço direito vazio para o título |

## Receitas

Folha de personagem e quadros com consistência (esqueleto do curso, Python com SDK de imagem):

```python
PERSONAGEM = ("porta-voz da diretoria, mulher brasileira de 45 anos, cabelo curto grisalho, "
              "blazer azul-marinho, óculos de armação fina")
CENARIO = ("sala de reunião clara, parede branca com detalhe na cor da marca, "
           "mesa de madeira clara, luz natural de janela à esquerda, paleta neutra")
REGRAS = "fotografia editorial corporativa, sem texto, sem logotipos"

# 1) folha: três ângulos, fundo neutro
client.images.generate(model=MODELO, size="1024x1024", quality="high", output_format="png",
    prompt=f"Folha de personagem: {PERSONAGEM}, de frente, de perfil e de três quartos, "
           f"fundo cinza neutro. {REGRAS}.")

# 2) um quadro por cena, a folha SEMPRE como primeira referência
client.images.edit(model=MODELO, image=[open("storyboard/personagem.png", "rb")],
    prompt=("Mantenha a pessoa da imagem de referência: mesmo rosto, cabelo, roupa e óculos. "
            f"{PERSONAGEM}. {cena_prompt}. {CENARIO}. {REGRAS}."),
    size="864x1536", quality="medium", output_format="png")
```

Correção de um quadro e miniatura 16:9 (curl, modelo fiel):

```bash
# quadro fora de identidade: folha primeiro, quadro ruim depois
curl -s https://api.openai.com/v1/images/edits -H "Authorization: Bearer $OPENAI_API_KEY" \
  -F model="gpt-image-2.5-sunburst" -F "image[]=@storyboard/personagem.png" -F "image[]=@$QUADRO" \
  -F prompt="Refaça a segunda imagem com a mesma pessoa da primeira (rosto, cabelo, roupa, óculos). $INSTRUCAO. Mesma luz e paleta. Sem texto, sem logotipos." \
  -F size="864x1536" -F quality="high"

# miniatura 16:9: pessoa + paleta da marca, terço direito vazio
curl -s https://api.openai.com/v1/images/edits -H "Authorization: Bearer $OPENAI_API_KEY" \
  -F model="gpt-image-2.5-sunburst" -F "image[]=@storyboard/personagem.png" -F "image[]=@marca/paleta.png" \
  -F prompt="Miniatura de YouTube 16:9 com a mesma pessoa da primeira imagem diante de uma parede clara da sede. Aplique a paleta da segunda imagem. Deixe o terço direito vazio para o título. Não adicione texto." \
  -F size="1536x864" -F quality="high"
```

Slideshow de validação de ritmo (duração de cada cena vinda do cenas.json):

```bash
jq -r '.cenas[] | "\(.id) \(.duracao_s)"' storyboard/cenas.json | while read ID DUR; do
  printf "file 'q%02d.png'\nduration %s\n" "$ID" "$DUR" >> storyboard/lista.txt
done
tail -n 2 storyboard/lista.txt | head -n 1 >> storyboard/lista.txt   # o concat ignora a duração do último item
ffmpeg -y -f concat -safe 0 -i storyboard/lista.txt -i audio/narracao.mp3 \
  -vf "scale=1080:1920,format=yuv420p" -r 30 -c:v libx264 -crf 20 \
  -c:a aac -b:a 192k -shortest -movflags +faststart renders/rascunho_storyboard_9x16.mp4
```

Último quadro do clipe anterior como primeiro quadro do próximo:

```bash
ffmpeg -sseof -0.1 -i midia/gerados/clips/c02.mp4 -update 1 -frames:v 1 midia/gerados/frames/c02_last.png
```

Bloco fixo e cena em JSON (fonte da verdade do prompt de cinco partes):

```json
{
  "base": {
    "cenario": "the same open-plan office on a high floor: white walls, a long light-oak table, a floor-to-ceiling window on the left with a city skyline",
    "paleta": "neutral grays and white with deep-green accents from the office plants, no saturated reds",
    "lente": "35mm lens, shallow depth of field",
    "luz": "soft late-morning daylight from the window on the left, 4500K, gentle shadows, no artificial light",
    "personagem": "only hands are visible: sleeves of a dark-gray blazer, a plain steel watch on the left wrist, short clean nails"
  },
  "cenas": [{
    "id": "c01", "tipo": "produto", "modelo": "veo31_fast_vertex", "duracao_s": 8, "resolucao": "1080p", "proporcao": "9:16",
    "referencias": ["storyboard/ref_c01.png", "storyboard/ref_maos.png"],
    "shot": "Medium close-up, vertical 9:16, a printed one-page plan on the light-oak table, centered in the lower third",
    "camera": "Slow push-in over 8 seconds, subtle handheld feel, ending with the page filling most of the frame",
    "light": "base",
    "action": "The hands turn the page to a single bar chart and slide it toward the camera",
    "audio": "Quiet office room tone, a soft paper rustle. No music. No dialogue. No on-screen text, no subtitles.",
    "negative_prompt": "cartoon, distorted hands, extra fingers, text overlays, watermark, logo"
  }]
}
```

Montagem do texto de cada cena (lógica do verificador): linha 1 `SHOT: {shot}, {lente}. Setting: {cenario}. Palette: {paleta}.`; linha 2 `CAMERA: {camera}. Continuous take, no cuts.`; linha 3 `LIGHT: {luz do base ou da cena}.`; linha 4 `ACTION: {action}. Character: {personagem}.`; linha 5 `AUDIO: {audio}` (omitida se o modelo não gera som); linha final `Avoid: {negativos}.` (se o modelo não tem negative_prompt); bloco de papéis só no Omni. Reprova: camada faltando, referência inexistente, ação contraditória, prompt acima de 1800 caracteres.

## Prompts prontos

Cena de abertura em cinco partes, pronta para o Veo 3.1 Fast (versão do curso):

```
SHOT: Medium close-up, vertical 9:16, a printed one-page plan on the light-oak table, centered in the lower third, 35mm lens, shallow depth of field. Setting: the same open-plan office on a high floor: white walls, a long light-oak table, a floor-to-ceiling window on the left with a city skyline. Palette: neutral grays and white with deep-green accents from the office plants, no saturated reds.
CAMERA: Slow push-in over 8 seconds, subtle handheld feel, ending with the page filling most of the frame. Continuous take, no cuts.
LIGHT: soft late-morning daylight from the window on the left, 4500K, gentle shadows, no artificial light.
ACTION: The hands turn the page to a single bar chart and slide it toward the camera. Character: only hands are visible: sleeves of a dark-gray blazer, a plain steel watch on the left wrist, short clean nails.
AUDIO: Quiet office room tone, a soft paper rustle. No music. No dialogue. No on-screen text, no subtitles.
negative_prompt: cartoon, distorted hands, extra fingers, text overlays, watermark, logo
referências (até 3): storyboard/ref_c01.png, storyboard/ref_maos.png
```

Versão potente da mesma abertura (extensão: paleta saturada, luz com contraste, movimento de câmera ambicioso, mesma estrutura de cinco partes):

```
SHOT: Extreme close-up, vertical 9:16, a printed one-page plan on a dark walnut table, centered in the lower third, 35mm lens, razor-thin depth of field, foreground paper edge softly out of focus. Setting: the same open-plan office on a high floor at blue hour, a floor-to-ceiling window on the left with a glowing city skyline. Palette: deep teal shadows, warm amber highlights, one electric-orange accent on the chart bars.
CAMERA: Slow push-in with a gentle arc to the right over 8 seconds, ending with the page filling the frame. Continuous take, no cuts.
LIGHT: warm 3200K practical lamp from the right as key, cool 6500K window light from the left as rim, strong contrast, soft bloom on the highlights.
ACTION: The hands turn the page to a single bar chart and slide it toward the camera. Character: only hands are visible, dark-gray blazer sleeves, a plain steel watch on the left wrist.
AUDIO: Quiet office room tone, a soft paper rustle. No music. No dialogue. No on-screen text.
negative_prompt: cartoon, distorted hands, extra fingers, text overlays, watermark, logo
```

Seedance 2.5 em lista de planos com tempo (6 s, cinco blocos):

```
Setting, palette, lens and light: the fixed block of this chapter, unchanged.
0.0-1.2s: Top-down, static. An open notebook on the light-oak table; a hand enters from the left holding a black pen. The camera does not move.
1.2-2.4s: The pen touches the page and writes a first short line; the hand moves slowly. Slight push-in, no rotation.
2.4-3.6s: The hand writes a second line; the pen catches the window light. The camera holds.
3.6-4.8s: The hand writes a third line and lifts the pen. Slow lateral drift to the right.
4.8-6.0s: The hand rests the pen on the page; the notebook stays under the window light. The camera settles and stops.
Audio: soft pen scratching, quiet office room tone. No music. No dialogue. No on-screen text.
```

Grok Imagine em uma frase:

```
Overhead shot of a hand writing three short lines in a notebook on a light-oak office table, soft window light from the left, static camera, no cuts, six seconds.
```

Cauda de prompt para o Omni (papéis dos arquivos):

```
AUDIO: A soft thud of the notebook cover. No music. No dialogue.
Avoid: text, watermark, distorted hands.
[# Sources <FIRST_FRAME>@Image1]
[# Sources <LAST_FRAME>@Image2]
```

Roteiro com plano visual (cap. 01, adaptado): "Prepare um roteiro de vídeo. Público: [quem]. Ação esperada: [conduta observável]. Duração: [tempo]. Entregue a mensagem central, a fala por cena e a informação visual necessária de cada cena; indique onde há voz sintética, imagem gerada, tela real ou pessoa gravada. Versão potente: acrescente por cena uma intenção visual de uma linha (emoção, cor dominante, movimento de câmera) e o espaço reservado para título e legenda."

Amostra de 20 segundos (cap. 03, adaptado): "Prepare uma amostra do roteiro aprovado. Escolha o menor trecho que contenha a principal dificuldade de voz e imagem. Entregue o trecho, a direção de voz, a cena proposta e a legenda. Confira pronúncia de nomes, preservação das condições e legibilidade no formato final. O padrão só é aprovado depois de ouvirmos e assistirmos ao arquivo."

Pedido para gerar o storyboard consistente (cap. 10, trecho visual): "Rode o script de storyboard e pare para eu aprovar a folha de personagem antes dos quadros. Gere os quadros 864x1536 em qualidade média e a miniatura 1536x864 em alta no modelo fiel. Escreva quality em toda chamada. Monte o rascunho 9:16 em slideshow com a narração e termine mostrando a saída do ffprobe."

Pedido para o Claude Code escrever as cenas (cap. 11): "Para cada trecho do roteiro que pede imagem gerada, crie uma cena no array cenas com as cinco camadas em inglês (shot, camera, light, action, audio), uma única ação por cena; duração permitida pelo modelo no TOML; light base salvo pedido de outra luz; fala em português entre aspas dentro de audio só quando o modelo gerar som; negative_prompt curto; referencias existentes em storyboard/ (no máximo 3 para o Veo); primeiro_quadro apontando para o último quadro da cena anterior quando o objeto continua. Rode o montador de prompts e corrija o JSON até sair sem erro."

## Anti-padrões

- Aprovar storyboard com roupa, cabelo ou luz diferentes entre quadros e corrigir no vídeo: o gerador copia o erro e ele passa a custar por segundo.
- Gerar cada quadro do zero com descrição levemente diferente, em vez de editar com a folha de referência na frente.
- Refazer os seis quadros para corrigir um.
- Pôr texto, número ou logotipo dentro da imagem gerada; abrir com logotipo de IA.
- Pedir multidão (rostos inconsistentes) ou duas ações no mesmo clipe curto.
- Fechar o storyboard com quadro cheio, sem terço livre para a chamada e o título.
- Amostra com a frase mais fácil, aprovada no fone com o vídeo minimizado.
- Miniatura com texto gerado pela IA ou sem espaço reservado para o título.
- Pedido solto ("escritório moderno, diretor anunciando"): luz, lente e paleta ficam a critério do modelo a cada clipe e voltam seis escritórios diferentes.
- Colocar a ação dentro do bloco fixo; negativo no campo errado (negative_prompt no Omni, que não tem o campo).
- Escolher o modelo pelo primeiro lugar do placar ou pela demo do fabricante; usar o modelo de topo em plano de apoio sem rosto.
- Usar identificador de prévia de modelo (desligado em semanas) e id chumbado no script.
- Descrever o rosto de pessoa real no pedido de cena: a cena com a pessoa é gravação real.
- Usar 1920x1080 em geração de imagem (falha) e mandar 4K para revisão (4.784 tokens visuais, sem ganho sobre 864x1536).
- Imagem sugerindo resultado que o roteiro não promete.

## Referências

- https://blog.google/innovation-and-ai/products/gemini-notebook/co-create-slides-videos/ (revisão das notas de produção antes de gerar o Video Overview)
- https://elevenlabs.io/v4 (Eleven v4 e v4 Turbo)
- https://elevenlabs.io/blog/elevenlabs-audio-tags-list (tags de áudio)
- https://elevenlabs.io/docs/changelog (efeitos de ambiência na voz)
- https://ai.google.dev/gemini-api/docs/pricing (Omni 1.1 Flash e Nano Banana 2.1)
- Runway, API Pricing & Costs e API Changelog (catálogo de 58 modelos, Kling e Grok Imagine Lite na Runway)
- LTX, API Changelog (rotas /v1 desligadas em 26/10/2026)
- Artificial Analysis, placar AA-Video-T2V (Elo de texto para vídeo)
- Replicate, bytedance/seedance-2.5
- ByteDance Seed, Seedance 2.5 (30 segundos, controle por referência)
- MiniMax, Video Generation (H3 e H3 Max)
- Luma AI, Luma Introduces Ray3.2 Model & API
- OpenAI Developers, Image generation e GPT-Image-2.5 Flare (modelos Flare e Sunburst)
