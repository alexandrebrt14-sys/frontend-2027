# Montagem, legenda, formatos e revisão visual de vídeo
Fonte: curso Vídeo com IA: Claude Code, Codex e ElevenLabs, capítulos 12 a 14, 17 e 20 (24/10/2026).

## Essência

O corte é linguagem visual: cada pausa removida, cada repetição aparada e cada troca de enquadramento define o ritmo que o olho sente antes de o ouvido entender. Este guia cobre cinco frentes ligadas: a marcação de corte no texto com tempo por palavra, a versão vertical 9:16 que segue o rosto, a legenda com a palavra acesa no instante em que é dita, a revisão quadro a quadro com uma rubrica escrita e a exportação com ffmpeg (a ferramenta de linha de comando que corta, junta, escala e codifica vídeo). A regra que amarra tudo: a legenda nasce do vídeo já cortado, nunca do bruto, e o MP4 final é conferido em quadros e em números (ffprobe, o leitor de metadados que acompanha o ffmpeg) antes de ir às plataformas. A lente exuberante aqui é legenda cinematográfica, janela vertical que acompanha o assunto com suavidade de câmera virtual e revisão que não deixa passar nem uma piscada preta de 0,5 s.

## Regras de construção

### Ritmo e corte como linguagem visual

1. Marque o corte no texto, não na linha do tempo: a transcrição com início e fim de cada palavra (em segundos) vira a lista de cortes. Há três tipos de candidato: pausa (intervalo entre o fim de uma palavra e o começo da seguinte), repetição (mesma palavra duas vezes em sequência) e retake (a mesma sequência de três palavras recomeçada até 14 palavras adiante).
2. Toda pausa acima de 0,6 s é candidata no vídeo longo (16:9). No corte vertical 9:16, o limiar sobe para 1,0 s: abaixo disso o corte soa picotado, e o vertical já pede ritmo mais enxuto por outros meios (legenda viva, troca de enquadramento).
3. Cada corte deixa respiro: 0,15 s depois da palavra anterior e 0,05 s antes da seguinte no vídeo longo; 0,12 s no vertical. O respiro protege consoantes iniciais (o "p" de "plano") e impede a fala de colar.
4. Preserve a pausa quando ela é parte da mensagem: o silêncio antes do número principal dá peso à frase, e o intervalo sem palavra com a mão apontando um gráfico é ação visual. Intervalo sem palavra não prova silêncio.
5. Todo candidato nasce com `aprovado: false`. Ouça os cinco primeiros antes de aprovar o resto da lista. Num exemplo de 3 minutos para 60 s: 42 candidatos, 35 aprovados, 64 s de saída, e os 4 s restantes saem no ajuste de ritmo seguinte.
6. Retake: o detector propõe conservar a tentativa posterior. Para manter a anterior, rejeite a sugestão e registre o intervalo da tentativa que sai, com os tempos da transcrição original.
7. Trecho mantido só entra se tiver mais de 0,04 s; fragmentos menores que isso viram estalo visual e são descartados na montagem.
8. Quando não há fala para guiar (plano de apoio, som ambiente), corte pelo volume do áudio com um comando de limiar (auto-editor) e registre o limiar para repetir o corte.
9. Corte sem recomprimir (`-c copy`) para separar blocos; recomprima só o trecho que precisa começar no quadro exato de uma fala (`-c:v libx264 -crf 20`). Com `-c copy` o corte começa no quadro completo (I-frame, o quadro que o codec grava inteiro) anterior ao instante pedido; o libx264 padrão grava um a cada até 250 quadros, cerca de 8 s a 30 fps.
10. Gere o vídeo cortado e a legenda do mesmo comando e da mesma lista: cada corte desloca tudo o que vem depois, e nenhum deslocamento único acerta a legenda de um vídeo com vários cortes. Tratar 29,97 fps como 30 desloca a legenda cerca de 0,06 s por minuto (0,5 s no oitavo minuto).
11. Conferência de ritmo: legenda no lugar no início, no meio e no fim, extraindo quadros a 10%, 50% e 90% da duração.

### Versão vertical e reenquadramento

12. Reenquadrar é transformar 16:9 em 9:16 mantendo o assunto dentro da janela estreita. A janela 9:16 usa a altura inteira do bruto: largura = altura × 9/16, forçada a número par (exigência do H.264).
13. Recorte central fixo (`crop=ih*9/16:ih:(iw-ih*9/16)/2:0`) serve para assunto parado no centro. Para pessoa que anda ou gesticula, a janela segue o rosto: detecção do maior rosto (mínimo 80 × 80 px) a cada 0,5 s, quem é maior é quem fala.
14. Suavize a câmera virtual com média exponencial: 85% da posição anterior mais 15% da nova. Sem suavização, cada detecção nova dá um pulo na janela. Sem rosto no quadro, mantenha a última posição conhecida. Prenda a janela entre 0 e (largura − janela).
15. As posições vão para um arquivo de comandos lido por `sendcmd` (uma linha `tempo crop x valor;` por amostra); o mesmo filtro escala para 1080 × 1920 com Lanczos e define `setsar=1` (pixel quadrado).
16. Matriz de decisão do recorte: pessoa parada no centro, recorte fixo; pessoa em movimento, segue o rosto; objeto parado, posição do crop definida à mão por cena; objeto em movimento, refaça a cena já em 9:16 ou grave de novo na vertical.
17. Pessoa no terço esquerdo ou direito do 16:9 pede ajuste do `x` do crop; o recorte central corta metade do rosto quando o diretor dá um passo para o lado.
18. O texto vertical respeita área segura de 10% nas bordas (108 px nas laterais e 192 px em cima e embaixo em 1080 × 1920) e, embaixo, sobe acima da interface do Reels e do TikTok: o curso usa 320 px de margem inferior com 80 px nas laterais em cartelas e `MarginV=180` na legenda queimada.
19. Um gradiente escuro de baixo (de transparente em 40% da altura a preto com 85% de opacidade) atrás do texto garante leitura sobre qualquer b-roll.

### Legenda com palavra acesa

20. A legenda mantém a frase na tela e acende só a palavra dita. Tempos vêm do vídeo já cortado (campos `startMs` e `endMs` por palavra).
21. Agrupamento em páginas: palavras que caem dentro de 800 ms entram na mesma página (`combineTokensWithinMilliseconds: 800` no `createTikTokStyleCaptions` do Remotion). Cada página dura do início da primeira palavra ao fim da última.
22. Tamanho: 72 px, peso 800, centralizada, com 320 px de margem inferior em tela 1080 × 1920. Em legenda queimada com ffmpeg, `FontSize=14,Outline=2,Alignment=2,MarginV=180` (Alignment 2 = base centralizada).
23. Cor: palavras em branco `#FFFFFF`, palavra ativa em amarelo `#FFD400`. Contorno de 2 unidades e, quando o fundo é movimentado, faixa sólida atrás.
24. Palavras por linha: o curso fixa o corte de bloco em 42 caracteres para SRT e agrupa por 800 ms na legenda acesa. Pela largura útil de 920 px (1080 menos 80 de cada lado) e fonte de 72 px em peso 800, cabem cerca de 20 a 23 caracteres, ou 2 a 3 palavras por linha (estimativa derivada do curso; confira no quadro).
25. Estilos prontos do Remotion para escolher conforme a marca: Basic Captions, Rounded Captions, Moving Pill Captions e Popping Word Captions (os dois últimos com a palavra falada destacada em azul). A decisão é o estilo, e a animação à mão fica dispensada.
26. Legenda queimada não sai mais do vídeo: guarde o SRT separado para publicar também como faixa.
27. Caminho do SRT no filtro sem acento nem dois-pontos; com eles, o filtro `subtitles` quebra.
28. Versão potente: no componente React, dê à palavra ativa um pulso de escala (por exemplo 1 para 1,12 com `spring()` nos primeiros 6 quadros) e brilho de contorno na cor de acento; mantenha o amarelo `#FFD400` como acento único por vídeo.

### Revisão quadro a quadro

29. O Claude lê imagens, não vídeo. O vídeo vira pilha de quadros rotulados ("Quadro 1 (aprox. 0 s)") e o rótulo vem antes de cada imagem para o relatório citar o quadro certo.
30. Amostra por tempo: 1 quadro a cada 2 s (`fps=0.5`), maior lado em 960 px, até 40 quadros (cobrem 80 s). Amostra por corte: `select='eq(n,0)+gt(scene,0.3)'`, limiar de 0 a 1 (0 = nada mudou, 1 = imagem toda nova); suba para 0,4 se vierem quadros demais e desça para 0,2 se vierem poucos.
31. Use a amostra por corte quando o vídeo tem mais de 80 s ou cortes rápidos (texto que entra e sai): o quadro preto de 0,5 s só aparece nessa amostra. Plano longo de câmera parada se resolve com tempo fixo.
32. Lista de critérios visuais (rubrica) exata, com gravidade e conserto:

| Defeito (id) | O que procurar no quadro | Gravidade | Conserto |
|---|---|---|---|
| Legenda cortada (`legenda_cortada`) | Alguma letra toca ou ultrapassa a borda do quadro | Alta | Quebrar a linha ou reduzir o corpo da legenda |
| Texto ilegível (`texto_ilegivel`) | Contraste baixo, letra pequena para celular ou texto sobre área movimentada | Alta | Aumentar corpo e contraste ou pôr faixa sólida atrás |
| Tela preta (`tela_preta`) | Quadro preto ou quase preto fora da abertura e do fechamento | Alta | Conferir o tempo de entrada da cena e o arquivo de origem no ponto marcado |
| Assunto cortado (`assunto_cortado`) | Quem fala, o produto ou o gráfico em destaque sai do quadro | Média | Reenquadrar o plano ou escolher outro trecho do bruto |
| Grafia errada (`grafia_errada`) | Palavra do texto na tela sem acento ou com erro em português | Média | Corrigir no roteiro e na composição, nunca só no quadro |
| Marca fora do padrão (`quebra_de_paleta`) | Texto, fundo ou logotipo em cor fora da paleta declarada | Baixa | Trocar pela cor da paleta declarada |

33. A rubrica vive num arquivo JSON versionado com `versao`, `idioma_do_texto_na_tela` (pt-BR), `limiar_confianca` (0,85), `paleta` (no exemplo: `#1F2937`, `#F59E0B`, `#FFFFFF`), `categorias` (id, critério observável, gravidade, ajuste) e `proibicoes`. Item que você não consegue consertar por escrito ainda não está claro: "ficou profissional" não entra; "alguma letra toca a borda do quadro" entra.
34. Cada quadro volta com uma lista de problemas (categoria, gravidade, evidência) e uma confiança de 0 a 1. Abaixo de 0,85 o quadro vai para uma pessoa. Todo quadro enviado volta exatamente uma vez.
35. Triagem em duas etapas: modelo barato olha todos os quadros e marca os duvidosos; o revisor mais forte olha só os marcados, com a mesma rubrica. Quadro pulado pela triagem segue para o revisor.
36. Quadros abaixo de 200 px de lado maior perdem confiabilidade; legenda que parece ilegível em 960 px se confirma extraindo o mesmo instante em resolução maior. Posições e contagens vêm aproximadas.
37. Limites de envio: lado máximo de 8.000 px por imagem (2.000 px quando há mais de 20 imagens), 600 imagens por requisição, 10 MB por imagem em base64. Tokens visuais por quadro: arredonde para cima largura ÷ 28, o mesmo com a altura, e multiplique (960 × 540 dá 35 × 20 = 700).
38. Só uma pessoa assistindo com som confere: fala batendo com boca e legenda, volume entre cenas, a mensagem central depois dos cortes, movimento e sincronismo. Quadro sem achado ainda espera essa pessoa.
39. Proibições que acompanham a rubrica: não identificar pessoas pelo rosto, não afirmar se a imagem foi gerada por IA, não avaliar áudio, movimento ou sincronismo a partir de imagens paradas.

### Exportação e padrão de entrega

40. Padrão de entrega visual: H.264 (`libx264`), `yuv420p`, 30 fps, `-crf 20` (qualidade constante, menor número é melhor), AAC 192k, `-movflags +faststart` (índice no começo do arquivo para tocar antes de baixar inteiro), em 1920 × 1080 (16:9) ou 1080 × 1920 (9:16), com 10% de área segura.
41. `pix_fmt` diferente de `yuv420p` deixa tela preta em alguns players do Instagram.
42. Se o bruto chegou em 29,97 fps, exporte o longo em 29,97 e só os cortes 9:16 em 30 com `-r 30` depois do `crop`; gere a legenda do arquivo final.
43. Para ler a versão do ffmpeg e escolher a opção: no ffmpeg 9 a opção `-vsync` não existe mais; use `-fps_mode vfr` (no lugar de `-vsync vfr`), `-fps_mode passthrough` e `-fps_mode cfr`. A opção nova existe desde o ffmpeg 5.0.
44. Em todo comando de script ou agente: `-nostdin -v error -y`. Leia o arquivo com ffprobe antes e depois de qualquer comando que o altere.
45. Juntar com `concat` e `-c copy` exige mesmos fluxos, codecs, resolução, fps e base de tempo; cenas de geradores diferentes se padronizam antes ou se juntam com `trim` e `concat` no `-filter_complex`.

## Especificações

### Padrão de entrega do curso

| Item | Valor |
|---|---|
| Codec de vídeo / áudio | H.264 (libx264) / AAC 192k |
| Formato de cor | yuv420p |
| Quadros por segundo | 30 (29,97 reprova no verificador) |
| Qualidade | `-crf 20`, `-preset medium` |
| Resolução 16:9 / 9:16 | 1920 × 1080 / 1080 × 1920 |
| Área segura | 10% nas bordas (108 px lateral e 192 px vertical em 1080 × 1920) |
| Legenda queimada | `FontSize=14,Outline=2,Alignment=2,MarginV=180` |
| Legenda no componente | 72 px, peso 800, base a 320 px, ativa `#FFD400`, resto `#FFFFFF` |
| Contêiner | MP4 com `+faststart` |
| Duração | a até 0,5 s do áudio de referência |

### Por plataforma de publicação

| Plataforma | Proporção e resolução | Mídia aceita | Duração | Capa |
|---|---|---|---|---|
| YouTube (longo) | 16:9, 1920 × 1080 | Arquivo até 256 GB, envio resumível | O curso não fixa limite; Shorts não têm endpoint separado, entram pelo mesmo `videos.insert` | Miniatura até 50 MB desde 14/09/2026; a API devolve tamanhos `fhd`, `qhd` e `uhd` desde 11/09/2026 |
| YouTube Shorts | 9:16, 1080 × 1920 | Mesmo envio do longo | O curso não fixa limite | Mesma miniatura |
| Instagram Reels | 9:16, 1080 × 1920 | MP4 em URL pública; container até `FINISHED` | O curso não fixa limite | Legenda sobe acima da interface (`MarginV=180`) |
| TikTok | 9:16, 1080 × 1920 | MP4, WebM ou MOV, 23 a 60 fps, 360 a 4.096 px por lado, até 4 GB | Envio admite até 10 min; a duração publicável depende da conta (lida em `creator_info`) | O curso não fixa capa |

Onde o curso não fixa duração ou capa, siga a regra visual: capa é um quadro forte dentro da área segura de 10%, com o assunto inteiro e o texto sem tocar a borda, validado pela mesma rubrica. Valores de duração e proporção de capa de cada rede mudam com frequência; confira o histórico de revisões da plataforma antes de automatizar o envio.

### Revisão visual

| Parâmetro | Valor |
|---|---|
| Amostra por tempo | 1 quadro a cada 2 s, maior lado 960 px, até 40 quadros |
| Amostra por corte | limiar de cena 0,3 (faixa 0,2 a 0,4) |
| Quadros de conferência de legenda | 10%, 50% e 90% da duração |
| Limiar de confiança | 0,85 |
| Quadro mínimo | lado maior 200 px |
| Tokens por quadro 960 × 540 | 700 |

## Receitas

### Ler o bruto

```bash
ffprobe -v error -show_streams -of json midia/raw/bruto.mp4
# codec_name h264/aac, width e height, r_frame_rate (30/1 ou 30000/1001), pix_fmt, duration
```

### Cortar sem recomprimir e juntar

```bash
ffmpeg -nostdin -v error -y -ss 00:01:10 -to 00:02:10 -i midia/raw/bruto.mp4 -c copy renders/corte01.mp4
ffmpeg -nostdin -v error -y -ss 00:04:30 -to 00:05:00 -i midia/raw/bruto.mp4 -c copy renders/corte02.mp4

printf "file '../renders/corte01.mp4'\nfile '../renders/corte02.mp4'\n" > edicao/partes.txt
ffmpeg -nostdin -v error -y -f concat -safe 0 -i edicao/partes.txt -c copy renders/junto.mp4
```

### Corte exato por lista aprovada (recomprime)

```python
partes = [f"[0:v]trim=start={a:.3f}:end={b:.3f},setpts=PTS-STARTPTS[v{i}];"
          f"[0:a]atrim=start={a:.3f}:end={b:.3f},asetpts=PTS-STARTPTS[a{i}];"
          for i, (a, b) in enumerate(trechos)]
rotulos = "".join(f"[v{i}][a{i}]" for i in range(len(trechos)))
filtro = "".join(partes) + f"{rotulos}concat=n={len(trechos)}:v=1:a=1[v][a]"
# ffmpeg -nostdin -y -i bruto.mp4 -filter_complex "<filtro>" -map "[v]" -map "[a]" \
#   -c:v libx264 -crf 20 -c:a aac -b:a 192k renders/cortado.mp4
```

Trechos mantidos são o complemento dos cortes aprovados (cortes sobrepostos se fundem antes), e cada palavra mantida desconta o tempo removido antes dela para sair no tempo novo.

### Lista de candidatos (propor)

```bash
python scripts/cortar_por_palavra.py propor --pausa-max 0.6 --respiro 0.15   # vídeo longo
python scripts/cortar_por_palavra.py propor --pausa-max 1.0 --respiro 0.12   # vertical
# edite edicao/cortes.json: "aprovado": true só no que foi ouvido
python scripts/cortar_por_palavra.py executar   # renders/cortado.mp4 + legendas/palavras_cortado.json
```

### Janela vertical que segue o rosto

```python
cw = int(H * 9 / 16) // 2 * 2                  # largura par
passo = max(1, int(fps / 2))                   # detecção a cada 0,5 s
# maior rosto: max(rostos, key=lambda r: r[2] * r[3]), minSize=(80, 80)
s = 0.85 * s + 0.15 * x                        # suavização exponencial
x_crop = int(min(max(s - cw / 2, 0), W - cw))  # prende a janela no quadro
# edicao/crop_cmds.txt:  "{t:.2f} crop x {x};"
filtro = (f"sendcmd=f=edicao/crop_cmds.txt,crop={cw}:{H}:{x0}:0,"
          "scale=1080:1920:flags=lanczos,setsar=1,"
          "subtitles=legendas/palavras_cortado.srt:force_style='FontSize=14,Outline=2,Alignment=2,MarginV=180'")
# ffmpeg -nostdin -y -i renders/cortado.mp4 -vf "<filtro>" -c:v libx264 -crf 20 \
#   -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart renders/final_9x16.mp4
```

### Recorte central, escala e legenda queimada

```bash
ffmpeg -nostdin -v error -y -i renders/mix_16x9.mp4 \
  -vf "crop=ih*9/16:ih:(iw-ih*9/16)/2:0,scale=1080:1920:flags=lanczos,setsar=1,subtitles=legendas/narracao.srt:force_style='FontName=Inter,FontSize=14,Outline=2,Alignment=2,MarginV=180'" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -r 30 \
  -c:a copy -movflags +faststart renders/saida_9x16.mp4
```

As unidades de `force_style` seguem a escala de ASS (a resolução de referência da legenda, 384 × 288 por padrão em SRT). Para controlar em pixels reais, acrescente `original_size=1080x1920` ao filtro `subtitles` e confira a posição num quadro extraído antes de aprovar.

### SRT palavra a palavra (um bloco por palavra, tempo novo)

```python
for n, p in enumerate(palavras, 1):
    f.write(f"{n}\n{tempo_srt(p['startMs'])} --> {tempo_srt(p['endMs'])}\n{p['text']}\n\n")
```

### Legenda com a palavra acesa no Remotion

```tsx
import { createTikTokStyleCaptions, type Caption } from "@remotion/captions";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";

const PaginaLegenda: React.FC<{ page: Pagina }> = ({ page }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const agoraMs = page.startMs + (frame / fps) * 1000;
  return (
    <div style={{ position: "absolute", bottom: 320, width: "100%", textAlign: "center",
                  fontSize: 72, fontWeight: 800, color: "white" }}>
      {page.tokens.map((t) => (
        <span key={t.fromMs}
              style={{ color: agoraMs >= t.fromMs && agoraMs < t.toMs ? "#FFD400" : "white" }}>
          {t.text}
        </span>
      ))}
    </div>
  );
};

export const Legendas: React.FC<{ palavras: Palavra[] }> = ({ palavras }) => {
  const { fps } = useVideoConfig();
  const captions: Caption[] = palavras.map((p) => ({
    text: " " + p.text, startMs: p.startMs, endMs: p.endMs, timestampMs: null, confidence: null,
  }));
  const { pages } = createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: 800 });
  return (
    <AbsoluteFill>
      {pages.map((p, i) => (
        <Sequence key={i} from={Math.round((p.startMs / 1000) * fps)}
                  durationInFrames={Math.max(1, Math.round((p.durationMs / 1000) * fps))}>
          <PaginaLegenda page={p} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
```

O espaço inicial em `" " + p.text` e os dois campos nulos são exigência do formato `Caption`. Instale todos os pacotes `@remotion/*` na mesma versão exata.

### Quadros para revisão

```bash
# por tempo: 1 quadro a cada 2 s, até 40
ffmpeg -nostdin -v error -i renders/revisao.mp4 \
  -vf "fps=0.5,scale=960:960:force_original_aspect_ratio=decrease" \
  -frames:v 40 -q:v 3 qa/frames/qa11-fps/q_%03d.jpg

# por troca de cena: primeiro quadro + todo quadro acima do limiar; showinfo registra pts_time
ffmpeg -nostdin -i renders/revisao.mp4 \
  -vf "select='eq(n,0)+gt(scene,0.3)',showinfo,scale=960:960:force_original_aspect_ratio=decrease" \
  -fps_mode vfr -frames:v 40 -q:v 3 qa/frames/qa11-cenas/c_%03d.jpg 2> qa/frames/qa11-cenas/showinfo.log
grep -o 'pts_time:[0-9.]*' qa/frames/qa11-cenas/showinfo.log | cut -d: -f2 | head -40

# três quadros de conferência de legenda (10%, 50%, 90%)
for p in 0.1 0.5 0.9; do
  T=$(python -c "import subprocess;d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','renders/final_9x16.mp4']));print(d*$p)")
  ffmpeg -nostdin -v error -y -ss "$T" -i renders/final_9x16.mp4 -frames:v 1 qa/frames/conf_$p.jpg
done
```

Opção por versão: `MODO=(-fps_mode vfr)` no ffmpeg 5 ou superior; `-vsync vfr` só no 4.x.

### Rubrica em JSON

```json
{
  "versao": "2026-10-24",
  "idioma_do_texto_na_tela": "pt-BR",
  "limiar_confianca": 0.85,
  "paleta": ["#1F2937", "#F59E0B", "#FFFFFF"],
  "categorias": [
    {"id": "legenda_cortada", "criterio": "Alguma letra da legenda toca ou ultrapassa a borda do quadro.", "gravidade": "alta", "ajuste": "Quebrar a linha ou reduzir o corpo da legenda na composição."},
    {"id": "texto_ilegivel", "criterio": "Texto na tela com contraste baixo, pequeno demais para celular ou sobre área movimentada.", "gravidade": "alta", "ajuste": "Aumentar corpo e contraste ou pôr uma faixa sólida atrás do texto."},
    {"id": "assunto_cortado", "criterio": "A pessoa que fala, o produto ou o gráfico em destaque sai do quadro quando deveria aparecer inteiro.", "gravidade": "media", "ajuste": "Reenquadrar o plano na composição ou escolher outro trecho do bruto."},
    {"id": "tela_preta", "criterio": "Quadro preto ou quase preto fora da abertura e do fechamento.", "gravidade": "alta", "ajuste": "Conferir o tempo de entrada da cena e o arquivo de origem no ponto marcado."},
    {"id": "quebra_de_paleta", "criterio": "Texto, fundo ou marca em cor fora da paleta declarada.", "gravidade": "baixa", "ajuste": "Trocar a cor pela da paleta declarada na composição."},
    {"id": "grafia_errada", "criterio": "Palavra do texto na tela sem acento ou com grafia errada em português.", "gravidade": "media", "ajuste": "Corrigir o texto no roteiro e na composição, nunca só no quadro."}
  ],
  "proibicoes": [
    "Não identificar pessoas pelo rosto.",
    "Não afirmar se a imagem foi gerada por IA.",
    "Não avaliar áudio, movimento ou sincronismo a partir de imagens paradas."
  ]
}
```

### Formulário de resposta do revisor (ferramenta com esquema)

Esquema de saída por quadro: `quadro` (inteiro), `confianca` (número de 0 a 1) e `problemas` (lista de `categoria` com enum dos ids da rubrica, `gravidade` com enum alta, media e baixa, e `evidencia`). Rótulos "Quadro N (aprox. S s):" antes de cada imagem; lista vazia quando não há defeito. O validador confere cobertura (cada quadro uma vez), faixa da confiança e categoria, e o campo de autorização de publicação sai sempre falso.

### Verificador de entrega (seis critérios)

```python
criterios = {
    "codec de vídeo h264": video["codec_name"] == "h264",
    "codec de áudio aac": audio is not None and audio["codec_name"] == "aac",
    "pix_fmt yuv420p": video.get("pix_fmt") == "yuv420p",
    "fps = 30": abs(fps - 30) < 0.01,
    f"dimensões {alvo[0]}x{alvo[1]}": (video["width"], video["height"]) == alvo,   # (1080,1920) ou (1920,1080)
    "duração a até 0,5 s do áudio": abs(dur_video - dur_audio) <= 0.5,
}
```

```bash
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt \
  -show_entries format=duration -of default=nw=1 renders/saida_9x16.mp4
```

## Prompts prontos

### Marcar os cortes no texto (ritmo)

```
Na raiz do projeto de vídeo, prepare o corte por palavra a partir da transcrição com tempo por palavra. Proponha a lista de pausas acima de 0,6 s, repetições e retakes (a mesma sequência de três palavras recomeçada logo adiante), todos com aprovado false, e não execute nenhum corte até eu editar edicao/cortes.json. Mantenha pausas que carregam peso (silêncio antes de um número principal) e ações visuais sem fala (mão apontando um gráfico). Depois que eu aprovar, execute o corte, confira o fps real com ffprobe, compare as durações antes e depois, gere a cópia de revisão com a legenda queimada e extraia três quadros (10%, 50% e 90%) para conferir a legenda nas imagens.
```

### Versão vertical que segue o rosto, com legenda acesa

```
Na raiz do projeto de vídeo, proponha os cortes do vertical com --pausa-max 1.0 e --respiro 0.12 e me mostre cada candidato com tipo, tempo e contexto, apontando os retakes. Faça primeiro um piloto só com os 3 primeiros minutos. Não remova ações importantes só porque não têm fala. Depois da minha aprovação, execute o corte e o reenquadramento 9:16 que segue o rosto (detecção a cada 0,5 s, suavização 85/15, saída 1080x1920 com legenda palavra a palavra), abra três quadros da pasta de revisão e diga se o rosto e a legenda ficaram dentro do quadro. A legenda usa 72 px, peso 800, palavra ativa em #FFD400 e margem inferior de 320 px dentro de área segura de 10%.
```

### Legenda cinematográfica (versão potente)

```
Monte um componente React de legenda para 1080x1920 a 30 fps que receba palavras com startMs e endMs no tempo do vídeo já cortado. Agrupe palavras em páginas de até 800 ms (createTikTokStyleCaptions), 72 px, peso 800, centralizada, base a 320 px, laterais de 80 px. Palavras em #FFFFFF; a palavra ativa em #FFD400 com pulso de escala de 1 para 1,12 por spring nos primeiros 6 quadros e contorno brilhante na mesma cor. Gradiente escura de baixo (transparente em 40% da altura até preto a 85%) atrás do texto. Renderize três quadros (início, meio, fim) e confira que nenhuma letra toca a borda.
```

### Revisão quadro a quadro

```
Conduza a revisão visual do render renders/revisao.mp4 com a rubrica config/rubrica.json. Não renderize de novo e não altere o bruto.
1. Rode ffprobe e diga duração, dimensões e fps. Acima de 80 s use a amostra por corte (limiar 0.3); abaixo, a amostra por tempo (a cada 2 s, 960 px).
2. Abra três quadros extraídos e confirme que não estão vazios, pretos por erro de extração ou pequenos demais (lado maior abaixo de 200 px).
3. Leia a rubrica e confirme que cada categoria tem um critério observável; se faltar critério, proponha a redação e pare.
4. Envie os quadros rotulados e valide o relatório (cada quadro uma vez, confiança contra 0,85, categorias da rubrica).
5. Para cada achado, abra a imagem citada e classifique como confirmado, não confirmado ou inconclusivo, com uma frase de evidência. Para legenda ilegível em 960 px, extraia o mesmo instante em resolução maior antes de concluir.
6. Proponha correções apenas na composição e liste o que só se confere assistindo com som: sincronismo, continuidade, volume.
Não identifique pessoas pelo rosto e não diga se uma imagem foi gerada por IA. Termine com uma tabela de três colunas (quadro, achado, classificação).
```

### Exportação vertical e verificação

```
Escreva e execute scripts/entrega.sh, rodado da raiz, que: (1) lê o bruto com ffprobe e imprime codec, resolução e r_frame_rate, parando se o fps não for 30/1; (2) corta de 00:01:10 a 00:02:10 com -ss e -to antes do -i e -c copy; (3) reenquadra para 1080x1920 com crop central, scale com flags=lanczos e setsar=1, e queima a legenda com MarginV=180; (4) exporta em H.264 com -crf 20, -pix_fmt yuv420p, -r 30, AAC 192k e -movflags +faststart; (5) roda o verificador de entrega e mostra o resultado completo. Use -nostdin -v error -y em todo ffmpeg e -fps_mode no lugar de -vsync. Antes de executar, mostre o script e explique cada filtro em uma linha.
```

### Conferência de especificações antes de publicar

```
Revise o MP4 final contra a tabela de especificações visuais por plataforma: proporção e resolução (1920x1080 ou 1080x1920), codec, yuv420p, fps entre 23 e 60 (entrega em 30), lado entre 360 e 4096 px, duração, texto dentro da área segura de 10% e capa com o assunto inteiro. Liste o que passou, o que falhou e o ajuste de cada falha. Não publique.
```

## Anti-padrões

1. Reaproveitar a legenda do bruto no vídeo cortado, ou adiantar a legenda inteira alguns segundos: cada corte remove um tempo diferente.
2. Aprovar todos os cortes de uma vez; remover a primeira tentativa correta e manter a repetida; tratar todo intervalo sem palavra como silêncio e cortar a demonstração.
3. Ligar `no_verbatim` na transcrição de corte: ele apaga do texto hesitações que continuam no áudio e a lista deixa de refletir o que se ouve.
4. Recorte central fixo em pessoa que anda, que mostra metade do rosto; recorte seguindo rosto sem suavização, que pula a cada detecção.
5. Tratar 29,97 fps como 30 e deixar a legenda escorregar 0,06 s por minuto.
6. Cortar só o áudio e perder o sincronismo; concatenar partes com fps ou resolução diferentes com `-c copy`.
7. Recomprimir o arquivo inteiro por esquecer `-c copy` num corte que não precisa de precisão de quadro; usar `-c copy` quando o corte precisa começar no quadro exato.
8. Escrever `-vsync` por hábito no ffmpeg 9, onde a opção não existe mais.
9. Legenda queimada sem SRT guardado separado; caminho do SRT com acento ou dois-pontos.
10. Aprovar o vertical por poucas imagens soltas: amostra não mostra áudio, ritmo nem o instante em que o rosto sai do quadro. Assistir ao arquivo inteiro com som é etapa final.
11. Perguntar "o vídeo ficou bom?" em vez de dar uma rubrica; critério vago ("ficou profissional") sem conserto escrito.
12. Tratar quadro sem achado como aprovado; usar a triagem barata como veredito final.
13. Revisar só com amostra por tempo em vídeo de cortes rápidos: a inserção de 0,8 s e o quadro preto de 0,5 s passam entre uma amostra e outra.
14. Texto vertical colado na borda ou sobre a interface do Reels e do TikTok; letra pequena sobre fundo movimentado sem faixa sólida.
15. `pix_fmt` fora de `yuv420p`: tela preta em alguns players.

## Referências

- FFmpeg, FFmpeg Filters Documentation (trim, atrim, concat, subtitles, select, loudnorm): https://ffmpeg.org/ffmpeg-filters.html
- FFmpeg, FFmpeg Formats Documentation (demuxer concat): https://ffmpeg.org/ffmpeg-formats.html#concat-1
- FFmpeg, download: https://ffmpeg.org/download.html
- Remotion, createTikTokStyleCaptions: https://www.remotion.dev/docs/captions/create-tiktok-style-captions
- Remotion, Captions (Elements): https://www.remotion.dev/elements/captions/
- Remotion, releases: https://github.com/remotion-dev/remotion/releases
- Google Research, AutoFlip (reenquadramento): https://research.google/blog/autoflip-an-open-source-framework-for-intelligent-video-reframing/
- auto-editor: https://github.com/WyattBlue/auto-editor
- Anthropic, visão no Claude: https://platform.claude.com/docs/en/build-with-claude/vision
- YouTube Data API, videos.insert: https://developers.google.com/youtube/v3/docs/videos/insert
- YouTube Data API, histórico de revisões (miniatura até 50 MB, tamanhos fhd, qhd e uhd): https://developers.google.com/youtube/v3/revision_history
- Meta, publicação de conteúdo com Instagram Login: https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/content-publishing/
- TikTok, Content Posting API Direct Post: https://developers.tiktok.com/docs/en/content-posting-api-reference-direct-post
- TikTok, guia de transferência de mídia: https://developers.tiktok.com/docs/en/content-posting-api-media-transfer-guide
