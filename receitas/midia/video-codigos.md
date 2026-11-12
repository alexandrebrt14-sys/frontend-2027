# Códigos de vídeo do curso
Fonte: curso Vídeo com IA: Claude Code, Codex e ElevenLabs, capítulos 19 a 23 e 28 (2026).

Blocos literais que geram ou montam visual: regras de projeto, FFmpeg, Remotion e HyperFrames. Cada bloco traz o capítulo e uma linha de contexto. Dimensões de quadro: 1920x1080 (16:9) e 1080x1920 (9:16), 30 fps, H.264 com yuv420p, área segura de 10% nas bordas.

## Regras do projeto visual: CLAUDE.md com formatos de saída, ciclo prévia-aprovação-render e comando de render final

Capítulo 19.

```bash
#!/usr/bin/env bash
# Completa o projeto video-ia (pastas do capítulo de pipeline) com regras e configuração sem segredos.
# Rode na raiz video-ia. Nada que já existe é sobrescrito.
set -euo pipefail

# O catálogo do capítulo do mapa (config/catalogo.json) prova que você está na pasta certa.
test -f config/catalogo.json || {
  printf 'Entre na pasta video-ia antes de continuar.\n' >&2
  exit 1
}

# As pastas de produção vêm do capítulo de pipeline; aqui entram só as do agente.
mkdir -p .claude/hooks .claude/agents .claude/skills .claude/commands

# Mídia pesada e segredos ficam fora do git: acrescenta só o que faltar.
touch .gitignore
for regra in '.env' '.env.*' '!.env.example' 'midia/' 'audio/' 'renders/' \
  'qa/frames/' 'logs/' 'node_modules/' '.venv/'; do
  grep -Fqx "$regra" .gitignore || printf '%s\n' "$regra" >> .gitignore
done

# Modelo por papel e nomes de variáveis, sem nenhuma chave preenchida.
touch .env.example
for linha in 'MODEL_DIRECTOR=claude-opus-5-5' 'MODEL_COMPOSER=claude-sonnet-5-5' \
  'MODEL_FRAME_REVIEWER=claude-haiku-5-5' 'ELEVENLABS_API_KEY='; do
  grep -q "^${linha%%=*}=" .env.example || printf '%s\n' "$linha" >> .env.example
done

if [ -e CLAUDE.md ]; then
  printf 'CLAUDE.md já existe: compare com o modelo do capítulo e mescle à mão.\n'
else
cat > CLAUDE.md <<'EOF'
# Projeto de vídeo: comunicados da diretoria

## O que este projeto entrega
- Vídeos de comunicação: uma versão 16:9 (1920x1080) e cortes 9:16 (1080x1920), sempre a 30 fps.
- Texto na tela, legendas e relatórios em português do Brasil com acentuação completa.

## Onde ler e onde escrever
Todos os comandos rodam na raiz video-ia; scripts ficam em scripts/.
- briefing/: briefing de cada receita. Leia antes de propor qualquer mudança.
- roteiro/: roteiro aprovado. Só leitura.
- storyboard/: cenas e quadros-chave aprovados.
- midia/raw/: brutos da câmera. Imutáveis: nunca editar, mover, renomear nem sobrescrever.
- audio/: narração, trilha e efeitos gerados por API.
- transcricoes/: transcrições do Scribe em JSON.
- legendas/: arquivos SRT ou VTT.
- composicoes/<receita>/: projetos HyperFrames ou Remotion. Seu código mora aqui.
- qa/frames/<video>/: imagens extraídas com ffmpeg para revisão visual.
- renders/: MP4 de revisão e de entrega. Fora do git.
- logs/: saída de comandos longos, relatórios e logs/<receita>-render.json com versões, comandos e caminhos de cada entrega.
- custos/: custo real de cada chamada paga.

## Ciclo de produção
1. Ler roteiro/ e logs/<receita>-render.json.
2. Compor em composicoes/<receita>/ e rodar o CLI do HyperFrames dentro dessa pasta.
3. Rodar npx hyperframes lint e npx hyperframes check --snapshots.
4. Rodar npx hyperframes preview --background, mostrar o endereço e PARAR até um "aprovado" explícito.
5. Render de revisão: npx hyperframes render --quality draft --output ../../renders/<receita>-draft.mp4
6. Conferir duração, dimensões e fps com ffprobe e extrair quadros para qa/frames/<receita>/.
7. Render de entrega só depois de um segundo "aprovado".
Passar no check não é aprovação estética.

## Modelos
- Direção e roteiro: opus (claude-opus-5-5, padrão do Claude Code).
- Composição em volume: sonnet (claude-sonnet-5-5).
- Triagem de quadros e revisão: haiku (claude-haiku-5-5).
- Fable 5.1 só com pedido explícito (/model fable).

## Serviços pagos
- Antes de qualquer API paga (ElevenLabs, fal, Replicate, Gemini), informe fornecedor, ID exato do modelo, parâmetros, unidade de cobrança e custo estimado, e espere o sim.
- Se preço ou limite não estiver disponível, escreva [conferir] e pare.
- Registre o custo real em custos/.

## Limites do Claude em vídeo
- O Claude não gera nem recebe vídeo. Para revisar, extraia quadros JPEG ou PNG com ffmpeg.
- Não use Sora nem /v1/videos da OpenAI: desligados em 24/09/2026.
- Não use os previews do Veo 3.1 no Gemini API: desligados em 22/10/2026.

## Segurança e falhas
- Chaves só no ambiente ou em .env. Nunca peça chave no chat nem leia o .env.
- Não execute git add, git commit nem git push: o versionamento é do usuário.
- Ao falhar, informe comando, código de saída e trecho do erro, sem segredos. Não adivinhe a causa.
EOF
fi

# Slash command /render-final: só você dispara; o agente nunca o chama sozinho.
if [ ! -e .claude/commands/render-final.md ]; then
cat > .claude/commands/render-final.md <<'EOF'
---
description: Renderiza a entrega de uma receita depois do check e do "aprovado" do usuário no preview.
argument-hint: [nome-da-receita]
allowed-tools: Bash(npx hyperframes *), Bash(ffprobe *)
disable-model-invocation: true
---
Receita: $ARGUMENTS. Composição em composicoes/$ARGUMENTS/; rode o CLI dentro dessa pasta.
1. Rode npx hyperframes lint e npx hyperframes check --snapshots. Com erro, mostre os achados e pare.
2. Rode npx hyperframes preview --background, mostre o endereço e PARE até um "aprovado" explícito.
3. Render de revisão: npx hyperframes render --quality draft --output ../../renders/$ARGUMENTS-draft.mp4
4. Confira com ffprobe -v error -show_entries stream=width,height,r_frame_rate:format=duration -of json.
5. Peça um segundo "aprovado" e só então: npx hyperframes render --output ../../renders/$ARGUMENTS.mp4
6. Registre versão, comandos e duração em logs/$ARGUMENTS-render.json. Não rode git.
EOF
fi

printf 'Projeto completado em: %s\n' "$PWD"
```

## FFmpeg: leitura do bruto, cortes, junção, áudio leve e quadros de revisão a cada 2 s

Capítulo 20.

```bash
#!/usr/bin/env bash
# scripts/aula04_cortes.sh: lê o bruto, corta sem recomprimir, junta as partes
# e extrai o áudio leve (transcrição) e os quadros (revisão visual).
# Uso: bash scripts/aula04_cortes.sh   (na raiz video-ia; o bruto fica em midia/raw/ e só é lido)
set -euo pipefail                      # para no primeiro erro, variável vazia ou pipe quebrado

BRUTO="midia/raw/bruto.mp4"

# 1) Raio X do arquivo em JSON: codec, resolução, fps e duração de cada faixa
ffprobe -v error -show_streams -of json "$BRUTO" > logs/ffprobe-bruto.json
echo "fps declarado:"
grep -m1 '"r_frame_rate"' logs/ffprobe-bruto.json   # "30/1" = 30 fps; "30000/1001" = 29,97 fps

# 2) Dois cortes SEM recomprimir
#    -nostdin   não espera teclado (essencial em script e em agente)
#    -v error   só mostra erro de verdade
#    -y         sobrescreve a saída sem perguntar
#    -ss/-to    antes do -i: pula direto para o trecho, sem decodificar o começo
#    -c copy    copia os pacotes; o corte começa no quadro completo ANTERIOR ao -ss
ffmpeg -nostdin -v error -y -ss 00:01:10 -to 00:02:10 -i "$BRUTO" -c copy renders/corte01.mp4
ffmpeg -nostdin -v error -y -ss 00:04:30 -to 00:05:00 -i "$BRUTO" -c copy renders/corte02.mp4

# 3) Juntar: o demuxer concat lê uma lista de arquivos (caminhos relativos à pasta da lista).
#    Com -c copy só funciona se codec, resolução e fps forem iguais (aqui são: vêm do mesmo bruto)
printf "file '../renders/corte01.mp4'\nfile '../renders/corte02.mp4'\n" > edicao/partes.txt
ffmpeg -nostdin -v error -y -f concat -safe 0 -i edicao/partes.txt -c copy renders/junto.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 renders/junto.mp4   # esperado: perto de 90, ou alguns segundos a mais
#   (cada parte traz o trecho desde o quadro completo anterior ao -ss; para a soma exata, recomprima os cortes)

# 4) Áudio leve para o Scribe v2 (capítulo da transcrição): sem vídeo (-vn), mono (-ac 1),
#    16 kHz (-ar 16000), MP3 a 64 kbps. Arquivo pequeno, sobe rápido, mesma transcrição.
ffmpeg -nostdin -v error -y -i renders/junto.mp4 -vn -ac 1 -ar 16000 -b:a 64k audio/junto.mp3

# 5) Quadros para o Claude revisar (capítulo da revisão de quadros): 1 quadro a cada 2 s (fps=0.5),
#    960 px de largura com altura par automática (scale=960:-2). A API aceita JPEG, PNG, GIF e WebP.
mkdir -p qa/frames/junto
ffmpeg -nostdin -v error -y -i renders/junto.mp4 -vf "fps=0.5,scale=960:-2" qa/frames/junto/q_%03d.jpg
ls qa/frames/junto | wc -l                      # 90 s de vídeo dão cerca de 45 quadros
```

## FFmpeg: entrega vertical 9:16 com crop central, lanczos, legenda queimada (MarginV=180), CRF 20 e faststart

Capítulo 20.

```bash
#!/usr/bin/env bash
# scripts/aula04_entrega_9x16.sh: do corte 16:9 com voz e trilha separadas até o MP4 vertical pronto.
# Uso: bash scripts/aula04_entrega_9x16.sh   (na raiz video-ia)
set -euo pipefail

VIDEO="renders/junto.mp4" # imagem 16:9; o áudio original fica de fora
VOZ="audio/narracao.mp3" # narração (ElevenLabs)
TRILHA="audio/trilha.mp3" # trilha instrumental (Eleven Music)
SRT="legendas/narracao.srt" # legenda (Scribe v2); caminho sem acento nem dois-pontos

# Etapa A: mix de som.
#   [2:a]volume=-20dB            trilha 20 dB abaixo da voz
#   amix=inputs=2:duration=first soma voz e trilha e para quando a voz (primeira entrada) acaba
#   normalize=0                  impede o amix de baixar o volume de cada entrada pela metade
#   loudnorm=I=-14:TP=-1.5:LRA=11  -14 LUFS para Reels e TikTok (use I=-16 no YouTube longo)
#   -ar 48000                    o loudnorm sobe o áudio para 192 kHz; o -ar 48000 traz a saída de volta a 48 kHz
#   -map 0:v -map "[a]"          imagem do arquivo 0, som do grafo
#   -c:v copy                    a imagem ainda não muda, então não recomprime
ffmpeg -nostdin -v error -y -i "$VIDEO" -i "$VOZ" -i "$TRILHA" \
  -filter_complex "[2:a]volume=-20dB[m];[1:a][m]amix=inputs=2:duration=first:normalize=0[mix];[mix]loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest renders/mix_16x9.mp4

# Etapa B: imagem vertical.
#   crop=ih*9/16:ih:(iw-ih*9/16)/2:0  janela 9:16 com a altura inteira, centralizada na horizontal
#   scale=1080:1920:flags=lanczos     escala para o tamanho de entrega com um filtro nítido
#   setsar=1                          pixel quadrado (sem isso alguns players esticam a imagem)
#   subtitles=...:force_style=...     queima a legenda; MarginV=180 a afasta da interface do Reels
#   -crf 20 -preset medium            qualidade alta com velocidade razoável
#   -pix_fmt yuv420p                  formato de cor que todo celular toca
#   -r 30                             30 fps de entrega
#   -movflags +faststart              índice no começo: o vídeo começa a tocar antes de baixar inteiro
ffmpeg -nostdin -v error -y -i renders/mix_16x9.mp4 \
  -vf "crop=ih*9/16:ih:(iw-ih*9/16)/2:0,scale=1080:1920:flags=lanczos,setsar=1,subtitles=$SRT:force_style='FontName=Inter,FontSize=14,Outline=2,Alignment=2,MarginV=180'" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -r 30 \
  -c:a copy -movflags +faststart renders/saida_9x16.mp4

# Etapa C: conferir o que saiu
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt \
  -show_entries format=duration -of default=nw=1 renders/saida_9x16.mp4

# Etapa D: medir o loudness final (input_i deve ficar perto de -14)
ffmpeg -nostdin -hide_banner -i renders/saida_9x16.mp4 -af loudnorm=print_format=json -f null - 2>&1 | grep -E 'input_(i|tp)'
```

## Verificador de entrega em Python: H.264, yuv420p, 30 fps e dimensões 1080x1920 ou 1920x1080

Capítulo 20.

```python
"""scripts/verificar_entrega.py: confere um MP4 contra o padrão de entrega do curso.

Uso (na raiz video-ia):
  python scripts/verificar_entrega.py renders/saida_9x16.mp4 audio/narracao.mp3 9:16
Saída: uma linha OK ou FALHA por critério; código de saída 0 só se tudo passar.
Critérios: H.264 e AAC, yuv420p, 30 fps, 1080x1920 (9:16) ou 1920x1080 (16:9)
e duração do vídeo a no máximo 0,5 s do áudio de referência.
Depende só do ffprobe no PATH (vem junto com o FFmpeg).
"""
import json
import subprocess
import sys


def probe(caminho: str) -> dict:
    """Roda o ffprobe e devolve faixas e formato como dicionário."""
    saida = subprocess.run(
        ["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", caminho],
        capture_output=True, text=True, check=True,
    ).stdout
    return json.loads(saida)


arquivo, audio_ref, formato = sys.argv[1], sys.argv[2], sys.argv[3]
alvo = {"9:16": (1080, 1920), "16:9": (1920, 1080)}[formato]

info = probe(arquivo)
video = next(s for s in info["streams"] if s["codec_type"] == "video")
audio = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)

num, den = map(int, video["r_frame_rate"].split("/"))   # "30/1" ou "30000/1001"
fps = num / den
dur_video = float(info["format"]["duration"])
dur_audio = float(probe(audio_ref)["format"]["duration"])

criterios = {
    "codec de vídeo h264": video["codec_name"] == "h264",
    "codec de áudio aac": audio is not None and audio["codec_name"] == "aac",
    "pix_fmt yuv420p": video.get("pix_fmt") == "yuv420p",
    "fps = 30": abs(fps - 30) < 0.01,              # 29,97 (30000/1001) reprova de propósito
    f"dimensões {alvo[0]}x{alvo[1]}": (video["width"], video["height"]) == alvo,
    "duração a até 0,5 s do áudio": abs(dur_video - dur_audio) <= 0.5,
}

for nome, ok in criterios.items():
    print(("OK    " if ok else "FALHA ") + nome)

sys.exit(0 if all(criterios.values()) else 1)
```

## FFmpeg: extração de quadros por troca de cena (scene > 0,3), compatível com FFmpeg 4.x a 9.x

Capítulo 20.

```bash
# Rode na raiz video-ia. FFmpeg 5.0 ou superior: -fps_mode. FFmpeg 4.x: -vsync (removido no 9.0).
# Build de desenvolvimento ("ffmpeg version N-...") não tem número: o teste falha e fica o -fps_mode.
MAIOR=$(ffmpeg -version | head -1 | sed -E 's/^ffmpeg version n?([0-9]+).*/\1/')
if [ "$MAIOR" -lt 5 ] 2>/dev/null; then MODO=(-vsync vfr); else MODO=(-fps_mode vfr); fi

# select guarda só os quadros com troca de cena acima de 30%;
# o modo vfr impede o FFmpeg de duplicar quadros para preencher o tempo entre eles.
mkdir -p qa/frames/cenas
ffmpeg -nostdin -v error -y -i renders/junto.mp4 \
  -vf "select='gt(scene,0.3)',scale=960:-2" "${MODO[@]}" qa/frames/cenas/c_%03d.jpg
ls qa/frames/cenas | wc -l                      # um JPEG por troca de cena
```

## Remotion: projeto em branco, versões fixas, ponto de entrada e pasta public/

Capítulo 21.

```bash
#!/usr/bin/env bash
# scripts/aula05_projeto.sh: cria o projeto Remotion, alinha as versões e prepara as pastas.
# Uso: bash scripts/aula05_projeto.sh   (na raiz video-ia; o projeto nasce em composicoes/cozinha-remotion/)
set -euo pipefail

# 1) Projeto em branco com o modelo oficial. Sempre @latest: sem ele o npx pode
#    reaproveitar um create-video antigo do cache e trazer um modelo velho.
cd composicoes
npx create-video@latest --yes --blank cozinha-remotion
cd cozinha-remotion                     # daqui em diante, a raiz video-ia fica em ../..

# 2) Todos os pacotes do Remotion na MESMA versão exata: a vigente na data, conferida com npm view
#    (4.0.538 em 22/10/2026). Nunca a 4.0.531, que saiu quebrada e foi republicada como 4.0.532.
#    --save-exact grava o número sem ^; versões misturadas são a causa mais comum de erro de build.
V=$(npm view remotion version)          # ex.: 4.0.538
npm install remotion@$V @remotion/cli@$V @remotion/lambda@$V \
  @remotion/captions@$V react react-dom --save-exact
grep -E '"(remotion|@remotion/[a-z-]+)"' package.json   # todas as linhas com o mesmo número

# 3) Ponto de entrada que o Studio, a CLI e o Lambda carregam: só registra a raiz (Root.tsx)
cat > src/index.ts <<'TS'
import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root";

registerRoot(RemotionRoot);
TS

# 4) public/ guarda a mídia que staticFile() lê. O b-roll é uma CÓPIA do bruto: midia/raw/ só é lido.
#    Os MP4 vão para ../../renders/, que o .gitignore da raiz já deixa fora do git.
mkdir -p public
cp ../../midia/raw/broll_massa.mp4 public/broll_massa.mp4

# 5) Studio para a prévia (não conta como render na licença). Abre no navegador.
npm run dev
```

## Remotion: componente Receita com b-roll, gradiente inferior, título em mola, tópicos escalonados e margem inferior de 320 px

Capítulo 21.

```tsx
// src/Receita.tsx
// Cartão de abertura: b-roll ao fundo, título com mola e até cinco tópicos entrando um a um.
// Os nomes dos campos (titulo, cidade, ingredientes) vêm do modelo de exemplo do curso.
import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// "type", não "interface": só um type alias satisfaz o Record<string, unknown>
// que o Remotion exige nas props de uma composição.
export type ReceitaProps = {
  titulo: string; // ex.: "Novo horário de atendimento"
  cidade: string; // ex.: "Unidade Recife"
  ingredientes: string[]; // até 5 tópicos
  broll: string; // nome do arquivo dentro de public/
};

export const Receita: React.FC<ReceitaProps> = ({ titulo, cidade, ingredientes, broll }) => {
  const frame = useCurrentFrame(); // quadro atual, de 0 a durationInFrames - 1
  const { fps, durationInFrames, width } = useVideoConfig(); // vêm da <Composition>

  // Título: mola de 0 a 1 nos primeiros quadros e opacidade de 0 a 1 entre os quadros 0 e 15
  const escala = spring({ frame, fps, config: { damping: 200 } });
  const opacidade = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  // Fonte proporcional à largura: o mesmo componente serve ao 16:9 e ao 9:16
  const base = width / 1080;

  return (
    <AbsoluteFill style={{ backgroundColor: "#1b0f0a" }}>
      {/* b-roll mudo durante a composição inteira; OffthreadVideo extrai o quadro exato */}
      <Sequence from={0} durationInFrames={durationInFrames}>
        <OffthreadVideo
          src={staticFile(broll)}
          muted
          style={{ objectFit: "cover", width: "100%", height: "100%" }}
        />
      </Sequence>

      {/* Escurece a metade de baixo para o texto ficar legível */}
      <AbsoluteFill style={{ background: "linear-gradient(transparent 40%, rgba(0,0,0,0.85))" }} />

      {/* 320 px de margem inferior: o texto fica fora da interface do Reels e do TikTok */}
      <AbsoluteFill style={{ justifyContent: "flex-end", padding: `0 ${80 * base}px ${320 * base}px` }}>
        <h1
          style={{
            color: "#fff",
            fontSize: 110 * base,
            margin: 0,
            lineHeight: 1,
            opacity: opacidade,
            transform: `scale(${escala})`,
            transformOrigin: "left bottom",
          }}
        >
          {titulo}
        </h1>
        <p style={{ color: "#f5c16c", fontSize: 44 * base, margin: `${12 * base}px 0 ${32 * base}px` }}>
          {cidade}
        </p>

        {/* Cada tópico entra 10 quadros depois do anterior e leva 8 quadros para aparecer */}
        {ingredientes.slice(0, 5).map((item, i) => {
          const inicio = 30 + i * 10;
          const faixa = [inicio, inicio + 8];
          const op = interpolate(frame, faixa, [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const dx = interpolate(frame, faixa, [-40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div
              key={item}
              style={{ color: "#fff", fontSize: 48 * base, opacity: op, transform: `translateX(${dx}px)`, marginBottom: 10 * base }}
            >
              {item}
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
```

## Remotion: raiz com as composições Receita16x9 e Receita9x16 (150 quadros a 30 fps)

Capítulo 21.

```tsx
// src/Root.tsx
// A mesma cena registrada em dois formatos: só mudam width e height.
// 150 quadros a 30 fps = 5 segundos.
import React from "react";
import { Composition } from "remotion";
import { Receita, type ReceitaProps } from "./Receita";

const padrao: ReceitaProps = {
  titulo: "Novo horário de atendimento",
  cidade: "Unidade Recife",
  ingredientes: ["Começa em 3 de novembro", "Vale para as 12 unidades", "Atendimento até as 20h", "Canal digital 24 horas", "Dúvidas com o seu gestor"],
  broll: "broll_massa.mp4",
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Receita16x9" // nome que a CLI e o Lambda usam
      component={Receita}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={150}
      defaultProps={padrao} // valores da prévia; --props sobrescreve no render
    />
    <Composition
      id="Receita9x16"
      component={Receita}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={150}
      defaultProps={padrao}
    />
  </>
);
```

## Remotion: render local com --props, bt709 e conferência por ffprobe

Capítulo 21.

```bash
#!/usr/bin/env bash
# scripts/aula05_render_local.sh: render na sua máquina e conferência com ffprobe.
# Uso: bash scripts/aula05_render_local.sh   (na raiz video-ia)
set -euo pipefail
cd composicoes/cozinha-remotion        # o Remotion roda de dentro do projeto; a raiz fica em ../..

PROPS='{"titulo":"Novo horário de atendimento","cidade":"Unidade Recife","ingredientes":["Começa em 3 de novembro","Vale para as 12 unidades","Atendimento até as 20h","Canal digital 24 horas","Dúvidas com o seu gestor"],"broll":"broll_massa.mp4"}'

# 1) Render local: Chrome sem interface + FFmpeg na sua máquina. Não consome token de modelo.
#    src/index.ts   ponto de entrada
#    Receita9x16    id da <Composition>
#    --codec=h264   MP4 que todo celular toca
#    --color-space=bt709  BT.709 em faixa limitada; sem ele, na captura por JPEG (Windows, Mac Intel),
#                         o ffprobe lê yuvj420p (faixa cheia) e o verificar_entrega.py reprova
#    --props        sobrescreve as defaultProps (texto JSON ou caminho de um arquivo .json)
npx remotion render src/index.ts Receita9x16 ../../renders/receita_9x16.mp4 --codec=h264 --color-space=bt709 --props="$PROPS"

# A CLI também aceita --width, --height, --fps e --duration (em quadros) para sobrescrever a composição.

# 2) Conferir contra o padrão do curso (capítulo de FFmpeg)
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt \
  -show_entries format=duration -of default=nw=1 ../../renders/receita_9x16.mp4
# esperado: h264 / 1080 / 1920 / yuv420p / 30/1 / duration perto de 5.0
```

## Remotion: render do mesmo cartão no AWS Lambda

Capítulo 21.

```bash
#!/usr/bin/env bash
# scripts/aula05_render_lambda.sh: o mesmo render na SUA conta AWS, com as mesmas props.
# Uso: bash scripts/aula05_render_lambda.sh   (na raiz video-ia)
set -euo pipefail
cd composicoes/cozinha-remotion

PROPS='{"titulo":"Novo horário de atendimento","cidade":"Unidade Recife","ingredientes":["Começa em 3 de novembro","Vale para as 12 unidades","Atendimento até as 20h","Canal digital 24 horas","Dúvidas com o seu gestor"],"broll":"broll_massa.mp4"}'

# 1) Lambda: roda na SUA conta AWS, com as credenciais e permissões configuradas
#    conforme a página do Remotion Lambda. A documentação recomenda timeout de até 120 s;
#    para vídeo longo, prefira mais concorrência e disco. O teto da AWS é 15 min (--timeout abaixo de 900).
npx remotion lambda functions deploy                                   # cria a função na região
npx remotion lambda sites create src/index.ts --site-name=video-ia-comunicado  # sobe o bundle para o S3
npx remotion lambda render video-ia-comunicado Receita9x16 ../../renders/receita_9x16_lambda.mp4 \
  --codec=h264 --color-space=bt709 --props="$PROPS"
# Referência oficial (Remotion 4.0.381, 2048 MB, us-east-1): 1 min de vídeo custa
# US$ 0,017 a 0,021 só de Lambda; S3, saída de dados, CloudWatch e licença ficam fora.

# 2) As duas saídas devem ser iguais em dimensões, fps, codec e duração
for f in ../../renders/receita_9x16.mp4 ../../renders/receita_9x16_lambda.mp4; do
  ffprobe -v error -show_entries stream=width,height,r_frame_rate -show_entries format=duration -of csv=p=0 "$f"
done
```

## HyperFrames: ambiente, init do projeto em branco, cópia de assets e busca de blocos no registry

Capítulo 22.

```bash
#!/usr/bin/env bash
# scripts/aula06_ambiente.sh: confere o ambiente, cria o projeto e busca blocos prontos.
# Uso: bash scripts/aula06_ambiente.sh   (na raiz video-ia; o projeto nasce em composicoes/cozinha-corte/)
set -euo pipefail

# 1) Pré-requisitos: Node.js 22 ou superior e FFmpeg no PATH
node -v                                   # v22.x ou maior
ffmpeg -version | head -1
npx -y hyperframes@latest doctor          # confere Chrome, FFmpeg e o ambiente

# 2) Skills e plugin do HyperFrames para o agente: instalação no capítulo de skills.

# 3) Projeto. --example blank escolhe o modelo em branco sem perguntar; em script ou CI o init já faz isso sozinho
cd composicoes
npx hyperframes init cozinha-corte --example blank
cd cozinha-corte                          # daqui em diante, a raiz video-ia fica em ../..
mkdir -p assets

# assets/ recebe CÓPIAS: brutos de midia/raw/ (só lidos), vozes e trilha de audio/, fonte de marca/fontes/
for f in ../../midia/raw/broll_massa.mp4 ../../midia/raw/broll_enrolar.mp4 ../../audio/voz_abertura.mp3 \
         ../../audio/voz_massa.mp3 ../../audio/voz_enrolar.mp3 ../../audio/trilha.mp3 ../../marca/fontes/fonte-titulo.woff2; do
  cp "$f" assets/ 2>/dev/null || echo "Falta $f: grave ou gere o arquivo antes do render"
done

# 4) Procure bloco pronto antes de escrever animação à mão (~400 blocos e componentes).
#    A busca é local e funciona melhor com a frase em inglês.
npx hyperframes catalog --type block --tag social
npx hyperframes catalog --query "lower third"
# npx hyperframes add <nome-do-bloco-que-o-catalog-devolveu>
```

## HyperFrames: composição index.html de 6 s em 1080x1920 com variáveis, clips, painel escuro e timeline GSAP pausada

Capítulo 22.

```html
<!doctype html>
<!-- index.html: cartão de abertura de 6 s, 1080x1920, com b-roll, voz, trilha e texto animado.
     As variáveis declaradas no <html> deixam o lote (render --batch) trocar título, b-roll e voz. -->
<html
  lang="pt-BR"
  data-composition-variables='[
    {"id":"titulo","type":"string","label":"Título","default":"Novo horário"},
    {"id":"broll","type":"string","label":"B-roll","default":"assets/broll_massa.mp4"},
    {"id":"voz","type":"string","label":"Voz","default":"assets/voz_abertura.mp3"}
  ]'
>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=1080, height=1920" />
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
  <style>
    /* Fonte local em assets/: não depende de rede no instante do primeiro quadro.
       Fonte nomeada sem @font-face faz o lint reclamar (font_family_without_font_face). */
    @font-face { font-family: "Titulo"; src: url("assets/fonte-titulo.woff2") format("woff2"); }
    body { margin: 0; background: #1b0f0a; color: #fff; font-family: "Titulo", system-ui, sans-serif; }
    /* A raiz usa 100%: quem define o tamanho do quadro é data-width e data-height */
    #root { position: relative; width: 100%; height: 100%; overflow: hidden; }
    .clip { position: absolute; inset: 0; }
    #broll { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    #sombra { background: linear-gradient(transparent 40%, rgba(0, 0, 0, 0.85)); }
    /* 320 px embaixo e 80 px nas laterais: fora da interface do Reels e dentro da área segura */
    #texto { display: flex; flex-direction: column; justify-content: flex-end; padding: 0 80px 320px; }
    /* Painel escuro atrás do texto: o título se destaca sobre qualquer b-roll */
    .painel { background: rgba(20, 10, 6, 0.86); border-radius: 24px; padding: 40px 48px; }
    h1 { font-size: 110px; margin: 0; line-height: 1; }
    .sub { color: #f5c16c; font-size: 44px; margin: 12px 0 32px; }
    .item { font-size: 48px; margin-bottom: 10px; }
  </style>
</head>
<body>
  <!-- Raiz: id da composição, tamanho do quadro, duração em segundos e fps -->
  <div id="root" data-composition-id="corte" data-start="0"
       data-width="1080" data-height="1920" data-duration="6" data-fps="30">

    <!-- B-roll mudo. Vídeo sem som leva muted; nunca use crossorigin em mídia.
         data-var-src troca o arquivo no lote; o src escrito é o reserva. -->
    <video id="broll" src="assets/broll_massa.mp4" data-var-src="broll"
           data-start="0" data-duration="6" data-track-index="0" muted playsinline></video>

    <div id="sombra" class="clip" data-start="0" data-duration="6" data-track-index="1"></div>

    <!-- Todo <audio> precisa de id: sem ele o mixer ignora a faixa e o render sai mudo -->
    <audio id="voz" src="assets/voz_abertura.mp3" data-var-src="voz"
           data-start="0.3" data-duration="5.5" data-track-index="3"></audio>
    <!-- data-volume 0.1 = trilha a 10% do volume original -->
    <audio id="trilha" src="assets/trilha.mp3"
           data-start="0" data-duration="6" data-track-index="4" data-volume="0.1"></audio>

    <section id="texto" class="clip" data-start="0" data-duration="6" data-track-index="2">
      <div class="painel">
        <h1 id="titulo" data-var-text="titulo">Novo horário</h1>
        <p class="sub">Comunicado da diretoria</p>
        <div class="item">Começa em 3/11</div>
        <div class="item">Vale para as 12 unidades</div>
        <div class="item">Atendimento até 20h</div>
        <div class="item">Canal digital 24h</div>
        <div class="item">Dúvidas com o gestor</div>
      </div>
    </section>
  </div>

  <script>
    // Uma timeline GSAP pausada por composição: o motor, não o relógio, decide cada instante.
    // Anime os filhos do .clip (h1, .sub, .item), nunca o próprio .clip.
    const tl = gsap.timeline({ paused: true });
    tl.fromTo("#titulo", { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 0.2)
      .fromTo(".sub", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.6)
      .fromTo(".item", { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, stagger: 0.33 }, 1.0);
    // A chave tem de ser igual ao data-composition-id da raiz
    window.__timelines["corte"] = tl;
  </script>
</body>
</html>
```

## HyperFrames: ciclo check, prévia, aprovação, rascunho, entrega e conferência

Capítulo 22.

```bash
#!/usr/bin/env bash
# scripts/aula06_ciclo.sh: check -> preview -> aprovação humana -> render -> conferência.
# Uso: bash scripts/aula06_ciclo.sh   (na raiz video-ia)
set -euo pipefail
cd composicoes/cozinha-corte              # o HyperFrames roda de dentro do projeto; o MP4 vai para ../../renders/

# O lint (estrutura, mídia sem id, crossorigin, fonte) fica para enquanto você escreve; o check já roda o lint
npx hyperframes check --snapshots             # portão final: roda o lint, abre o navegador e gera quadros anotados
npx hyperframes preview --background          # Studio em http://localhost:3002, segue rodando

# A skill proíbe renderizar só porque o check passou: alguém precisa ver e ouvir o preview.
read -r -p "Você viu e ouviu o preview e aprova (s/n)? " ok
[ "$ok" = "s" ] || { echo "Render cancelado"; exit 1; }

# Rascunho rápido para revisar no celular
npx hyperframes render --quality draft --output ../../renders/corte_draft.mp4

# Entrega: --quality delivery, 30 fps, 4 workers (cada um abre um Chrome de cerca de 256 MB; o teto é 24)
npx hyperframes render --quality delivery --fps 30 --workers 4 --output ../../renders/corte_final.mp4

# Conferir contra data-duration="6" e o tamanho 1080x1920
test -s ../../renders/corte_final.mp4         # existe e não está vazio
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate \
  -show_entries format=duration -of default=nw=1 ../../renders/corte_final.mp4
# esperado: video h264 1080x1920 30/1, uma faixa audio e duration perto de 6.0

# Nuvem, quando precisar (leia antes a página de cada caminho):
# npx hyperframes cloud render                                  # nuvem HeyGen, 4K a 1,5x, projeto até 200 MB
# npx hyperframes lambda deploy                                 # função na SUA conta AWS
# npx hyperframes lambda render ./ --width 1080 --height 1920 --wait
# npx hyperframes lambda destroy                                # o bucket S3 fica; apague à mão
```

## HyperFrames: lote com rows.json, um MP4 por linha

Capítulo 22.

```bash
#!/usr/bin/env bash
# scripts/aula06_lote.sh: duas versões 9:16 do comunicado em um comando, um MP4 por linha.
# Uso: bash scripts/aula06_lote.sh   (na raiz video-ia)
set -euo pipefail
cd composicoes/cozinha-corte              # rows.json fica ao lado do index.html

# Cada linha é o conjunto de variáveis de um render. As chaves titulo, broll e voz
# são as declaradas em data-composition-variables; "name" só nomeia o arquivo de saída.
cat > rows.json <<'JSON'
[
  { "name": "corte1_comunicado_recife",   "titulo": "Novo horário: Recife",   "broll": "assets/broll_massa.mp4",   "voz": "assets/voz_massa.mp3" },
  { "name": "corte2_comunicado_curitiba", "titulo": "Novo horário: Curitiba", "broll": "assets/broll_enrolar.mp4", "voz": "assets/voz_enrolar.mp3" }
]
JSON

# {name} vira o nome do arquivo. Não misture --batch com --variables.
# --batch-concurrency 1 (padrão): cada render já usa vários workers.
# --batch-fail-fast para o lote na primeira linha que falhar: uma chave errada aparece logo.
npx hyperframes render --batch rows.json --output "../../renders/{name}.mp4" --batch-concurrency 1 --batch-fail-fast

# O comando grava ../../renders/manifest.json com o estado de cada linha. Confira as durações:
for f in ../../renders/corte*_comunicado_*.mp4; do
  printf "%s " "$f"; ffprobe -v error -show_entries format=duration -of csv=p=0 "$f"
done
```

## HyperFrames: render com --gpu e verificação

Capítulo 22.

```bash
#!/usr/bin/env bash
# scripts/aula06_gpu.sh: entrega codificada na GPU, conferida do mesmo jeito que a da CPU.
# Uso: bash scripts/aula06_gpu.sh   (na raiz video-ia, depois do scripts/aula06_ciclo.sh)
set -euo pipefail
cd composicoes/cozinha-corte

# 1) O que mudou desde a sua aprovação, inclusive o que o agente fez; volte por aqui se precisar
npx hyperframes history

# 2) --gpu usa NVENC, VideoToolbox, AMF, VAAPI ou QSV; sem encoder suportado, cai para a CPU.
#    Não combine com --format hls, que recusa --gpu.
npx hyperframes render --gpu --quality delivery --fps 30 --output ../../renders/corte_final_gpu.mp4

# 3) A GPU muda o arquivo byte a byte: quem decide é o verificador do capítulo de FFmpeg.
#    A referência de duração é a entrega da CPU, que já foi aprovada.
cd ../..
python scripts/verificar_entrega.py renders/corte_final_gpu.mp4 renders/corte_final.mp4 9:16
```

## Skill de ficha de edição com medidas visuais conferíveis (ritmo, legenda, tela real)

Capítulo 23.

```markdown
---
name: modelo-fala-16x9
description: Edita vídeo falado em 16:9 no estilo da empresa. Use quando o bruto for uma fala gravada, como o comunicado do diretor; não use em cortes 9:16 curtos.
disable-model-invocation: true
---
# Ficha: fala gravada em 16:9

## Bom para
- Comunicado ou explicação com fala contínua de uma pessoa.

## Quando não usar
- Corte 9:16 de até 30 s: use o modelo de corte curto.
- Bruto sem fala: pare e pergunte qual modelo usar.

## Medidas (confira cada uma num quadro)
- Ritmo: um plano novo a cada 3 a 5 s; nenhum plano acima de 8 s.
- Legenda: no máximo duas linhas, no terço inferior, sem cobrir o rosto de quem fala.
- Som: trilha abaixo da fala durante toda a narração.
- Tela real: página ou documento citado entra como captura verdadeira, nunca recriado.

## Entrega
- Composição em composicoes/<peca>/ e relatório em logs/<peca>-ficha.md com cada medida conferida.
```

## Prompt de cena de b-roll em cinco partes

Capítulo 28 (orquestrador de vídeo).

```python
"SHOT: Close-up, 50mm, vertical 9:16. CAMERA: slow push-in. "
"LIGHT: soft window light from the left. ACTION: a hand turns the page of a "
"printed plan on a light-oak office table. AUDIO: quiet office ambience. No music. "
"No on-screen text."
```
