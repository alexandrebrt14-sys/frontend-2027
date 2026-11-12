# Códigos das peças gráficas do NotebookLM
Fonte: curso NotebookLM: criar conteúdo, capítulos 26 e 27 (2026).

Blocos de código literais dos capítulos de derivados visuais. Os capítulos 15 e 16 não trazem código. Cada bloco vem com o capítulo e uma linha de contexto.

## 1. Script de legendas
Capítulo 26, Derive legendas, cortes e miniaturas do vídeo. Script legendas.py: transcreve com faster-whisper, agrupa palavras em legendas de até 42 caracteres por linha, duas linhas, 1 a 5 s e 20 caracteres por segundo, e grava o SRT.

```python
# legendas.py: legenda com tempo por palavra, no limite de 42 caracteres por linha,
# até duas linhas, de 1 a 5 s por legenda e até 20 caracteres por segundo.
# Legendas que ficarem fora do limite aparecem na tela para revisão manual.
# Uso: python legendas.py video-overview-audio.m4a video-overview.srt small
import sys
from pathlib import Path
from faster_whisper import WhisperModel

MAX_LINHA, MAX_LINHAS, MIN_S, MAX_S, MAX_CPS = 42, 2, 1.0, 5.0, 20

def tempo_srt(segundos):
    ms = int(round(segundos * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

def quebrar(texto):
    linhas, atual = [], ""
    for palavra in texto.split():
        candidato = f"{atual} {palavra}".strip()
        if len(candidato) <= MAX_LINHA or not atual:
            atual = candidato
        else:
            linhas.append(atual)
            atual = palavra
    linhas.append(atual)
    return linhas

entrada, saida = Path(sys.argv[1]), Path(sys.argv[2])
modelo = sys.argv[3] if len(sys.argv) > 3 else "small"

whisper = WhisperModel(modelo, device="cpu", compute_type="int8")
segmentos, _ = whisper.transcribe(
    str(entrada), language="pt", vad_filter=True, beam_size=5,
    condition_on_previous_text=False, word_timestamps=True,
)
palavras = [p for seg in segmentos for p in seg.words]

def juntar(grupo):
    return " ".join(p.word.strip() for p in grupo)

cues, grupo = [], []
for p in palavras:
    duracao = p.end - (grupo[0].start if grupo else p.start)
    if grupo and (len(quebrar(juntar(grupo + [p]))) > MAX_LINHAS or duracao > MAX_S):
        cues.append([grupo[0].start, grupo[-1].end, juntar(grupo)])
        grupo = []
    grupo.append(p)
if grupo:
    cues.append([grupo[0].start, grupo[-1].end, juntar(grupo)])

# Estende legendas curtas ou rápidas até o início da próxima, sem sobrepor
for i, cue in enumerate(cues):
    limite = cues[i + 1][0] if i + 1 < len(cues) else cue[1] + MAX_S
    alvo = min(max(MIN_S, len(cue[2]) / MAX_CPS), MAX_S)
    if cue[1] - cue[0] < alvo:
        cue[1] = min(cue[0] + alvo, limite)

blocos = []
for i, (ini, fim, texto) in enumerate(cues, start=1):
    blocos.append(f"{i}\n{tempo_srt(ini)} --> {tempo_srt(fim)}\n" + "\n".join(quebrar(texto)) + "\n")
    cps = len(texto) / max(fim - ini, 0.001)
    if cps > MAX_CPS:
        print(f"Revise a legenda {i}: {cps:.0f} caracteres por segundo")
    if fim - ini < MIN_S:
        print(f"Revise a legenda {i}: {fim - ini:.2f} s na tela, abaixo de {MIN_S} s")

saida.write_text("\n".join(blocos), encoding="utf-8")
print(len(cues), "legendas gravadas em", saida)
```

## 2. Legenda no 16:9
Capítulo 26, Derive legendas, cortes e miniaturas do vídeo. Comandos do vídeo 16:9: extrai a trilha, gera o SRT e queima a legenda (Fontsize=16, MarginV=24).

```bash
# 1. Extrair a trilha do vídeo e gerar a legenda do próprio vídeo
ffmpeg -hide_banner -i video-overview.mp4 -vn -c:a aac -b:a 128k video-overview-audio.m4a
python legendas.py video-overview-audio.m4a video-overview.srt small

# 2. Queimar a legenda no 16:9 (rode dentro da pasta de ciclo)
ffmpeg -hide_banner -i video-overview.mp4 -vf "subtitles=video-overview.srt:force_style='Fontname=Arial,Fontsize=16,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,Outline=1,BorderStyle=4,BackColour=&H66000000,Alignment=2,MarginV=24'" -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart video-overview-legendado.mp4
```

## 3. Audiograma, vertical e clipes
Capítulo 26, Derive legendas, cortes e miniaturas do vídeo. Comandos de audiograma 1080x1920, vertical com fundo desfocado, clipe quadrado 1080x1080, folha de 12 quadros e pôster 1280x720.

```bash
# Crie a pasta redes antes, se ela ainda não existir (o FFmpeg não cria pastas)
mkdir redes

# 3. Audiograma 1080x1920 a partir do corte do capítulo de edição de áudio
python legendas.py audio-overview-corte.m4a audio-overview-corte.srt small
ffmpeg -hide_banner -i audio-overview-corte.m4a -loop 1 -i fundo.png -filter_complex "[1:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1[fundo];[0:a]showwaves=s=1080x240:mode=cline:colors=white[onda];[fundo][onda]overlay=0:860[base];[base]subtitles=audio-overview-corte.srt:force_style='Fontname=Arial,Fontsize=14,BorderStyle=4,BackColour=&H66000000,Alignment=2,MarginV=80'[v]" -map "[v]" -map 0:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -r 30 -c:a copy -shortest -movflags +faststart redes/audiograma-916.mp4

# 4. Vertical do vídeo: 16:9 inteiro sobre fundo desfocado, legenda mais alta
#    Se a legenda quebrar em mais de duas linhas na largura de 1080, reduza o Fontsize
ffmpeg -hide_banner -i video-overview.mp4 -filter_complex "[0:v]split=2[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=20:2[fundo];[b]scale=1080:-2[frente];[fundo][frente]overlay=(W-w)/2:(H-h)/2,setsar=1,subtitles=video-overview.srt:force_style='Fontname=Arial,Fontsize=14,BorderStyle=4,BackColour=&H66000000,Alignment=2,MarginV=80'[v]" -map "[v]" -map 0:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart video-overview-vertical-916.mp4

# 5. Clipe quadrado de 75 s a partir de 4min10s (-ss antes do -i, com recodificação)
#    Parte do 16:9 já legendado: com -ss antes do -i, o filtro subtitles perderia a sincronia
#    Depois, normalize o áudio a -14 LUFS em duas passadas, como no capítulo de edição de áudio, e meça
ffmpeg -hide_banner -ss 00:04:10 -i video-overview-legendado.mp4 -t 75 -filter_complex "[0:v]split=2[a][b];[a]scale=1080:1080:force_original_aspect_ratio=increase,crop=1080:1080,boxblur=20:2[fundo];[b]scale=1080:-2[frente];[fundo][frente]overlay=(W-w)/2:(H-h)/2,setsar=1[v]" -map "[v]" -map 0:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart redes/corte-01-1x1.mp4

# 6. Folha com 12 quadros de mudança de cena e pôster no segundo 8
ffmpeg -hide_banner -i video-overview.mp4 -vf "select='gt(scene,0.3)',scale=320:-2,tile=4x3" -frames:v 1 -fps_mode vfr folha-de-quadros.png
ffmpeg -hide_banner -ss 8 -i video-overview.mp4 -frames:v 1 -q:v 4 -vf "scale=1280:-2" video-overview-poster.jpg
```

## 4. Scripts de referência da esteira
Capítulo 27, Transforme infográficos em carrosséis e cards. Comandos de referência para carrossel a partir do deck, carrossel em SVG, card social 1200x630, otimização de imagens (WebP e AVIF) e texto alternativo.

```bash
# Scripts da esteira GEO-Pesquisador (o aluno não tem estes arquivos; servem de referência)
py -3.12 scripts/slides_para_carrossel.py outbox/2026-07-09-geo --paginas 1,3-5
py -3.12 scripts/carrossel_svg.py validar slides.json
py -3.12 scripts/og_card.py --titulo "GEO na semana" --tipo podcast --data 2026-07-11
py -3.12 scripts/otimizar_imagens.py derivar outbox/2026-07-09-geo
py -3.12 scripts/gerar_alt_text.py outbox/2026-07-09-geo
```
