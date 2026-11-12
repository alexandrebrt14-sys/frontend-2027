---
name: video-exuberante
description: Dirige e produz vídeo com IA com acabamento visual exuberante, a partir do curso Vídeo com IA (Claude Code, Codex e ElevenLabs) e do repositório frontend-2027. Cobre storyboard de 6 painéis, miniatura, cena em cinco partes (SHOT, CAMERA, LIGHT, ACTION, AUDIO) com bloco fixo de identidade, ritmo de corte, versão vertical com reenquadramento pelo rosto, legenda com palavra acesa, revisão quadro a quadro, exportação com ffmpeg e vídeo programático em Remotion ou HyperFrames. Use quando o pedido for vídeo, Reels, Shorts, TikTok, storyboard, miniatura, cena gerada, legenda animada, motion graphics ou série de vídeos a partir de dados.
---

# Vídeo exuberante

Missão: vídeo com identidade forte, ritmo vivo e acabamento de produto caro. Voz, licença e burocracia ficam fora desta skill; aqui entra só o que molda a imagem.

## Ordem de produção

1. **Amostra de 20 s** (`sampleScript`): cerca de 300 caracteres de fala, o trecho mais difícil. Vista em 9:16 no celular e em 16:9 em tela cheia.
2. **Storyboard de 6 painéis** (`storyboard`): abertura, contexto, ação, detalhe, resultado e chamada.
   - Cada painel herda luz, roupa, objeto e direção do olhar do anterior.
   - O último painel deixa o terço direito vazio para o título.
3. **Folha de referência** do personagem: 1024 x 1024, 3 ângulos, fundo neutro. Entra como primeira imagem em toda cena. As dimensões são múltiplas de 16 (`snapTo16`): 864 x 1536 no 9:16 e 1536 x 864 no 16:9 e na miniatura.
4. **Cena em cinco partes** (`buildScenePrompt`):
   - SHOT: plano, lente, posição e proporção;
   - CAMERA: movimento e duração;
   - LIGHT: fonte e temperatura em Kelvin;
   - ACTION: uma ação só;
   - AUDIO: som da cena.

   O bloco fixo de identidade (cenário, paleta, lente, luz e personagem) tem até 80 palavras e é igual em todas as cenas. O prompt inteiro tem até 1.800 caracteres. O último quadro de um clipe vira o primeiro do seguinte.
5. **Modelo por tipo de cena:** o mais barato que passa na revisão de quadros. O modelo de topo fica só no plano-herói.

## Montagem

- **Ritmo:** um plano novo a cada 3 a 5 s, nenhum acima de 8 s (`pacingCheck`). Cortes nas pausas acima de 0,6 s, ou de 1,0 s no vertical (`pauseCuts`).
- **Vertical** (`verticalWindow`, `smoothFaceTrack`, `reframeStrategy`):
  - a janela tem a largura da altura vezes 9/16;
  - o rosto é seguido com suavização de 0,85 e 0,15;
  - objeto em movimento é refeito já em 9:16.
- **Legenda acesa** (`LEGENDA_ACESA`, `captionPages`, `srtBlocks`):
  - 72 px, peso 800, base a 320 px do fundo, laterais de 80 px;
  - palavra ativa em `#FFD400` sobre branco;
  - páginas de 800 ms e blocos de SRT de até 42 caracteres.
- **Área segura de 10%** (`safeArea`): 108 px nas laterais e 192 px em cima e embaixo no 9:16.
- **Exportação** (`ffmpegExport`): H.264, yuv420p, 30 fps, crf 20, AAC 192k, `+faststart`.

## Vídeo programático

- **HyperFrames:**
  - a cena é uma página web, com `data-composition-id`, `data-width`, `data-height`, `data-duration` e `data-fps` na raiz;
  - todo clip tem `data-start`;
  - a timeline GSAP fica pausada em `window.__timelines[id]`;
  - o ciclo é lint, `check --snapshots`, prévia, aprovação, rascunho e entrega;
  - para lote, use `rows.json` com variáveis.
- **Remotion:**
  - `durationInFrames` é segundos vezes fps;
  - a escala segue a largura (`remotionScale`): título de 110, subtítulo de 44 e itens de 48 vezes `largura/1080`;
  - a entrada é escalonada a partir do quadro 30, a cada 10 quadros (`staggerFrames`);
  - 16:9 e 9:16 saem da mesma composição trocando a largura e a altura.

## Revisão quadro a quadro

`frameSampling` amostra um quadro a cada 2 s em 960 px, até 40 quadros. Acima de 80 s, amostra por troca de cena com limiar 0,3. `RUBRICA_VISUAL` lista os defeitos:

- legenda cortada, texto ilegível e tela preta, com gravidade alta;
- assunto cortado e grafia errada, com gravidade média;
- marca fora da paleta, com gravidade baixa.

Confiança abaixo de 0,85 vai para uma pessoa.

## Lente exuberante

- **Imagem:** paleta saturada no bloco fixo, contraluz e profundidade de campo.
- **Texto:** tipografia display nos cartões e gradiente inferior forte sob o texto.
- **Movimento:** motion blur do motor nas entradas e movimento de câmera com intenção.
- **Plano-herói:** um por vídeo, com o melhor modelo.

## Apoio

- `orientacoes/20-direcao-visual-de-video-storyboard-e-cena.md`
- `orientacoes/21-montagem-legenda-formatos-e-revisao-visual.md`
- `orientacoes/22-video-programatico-remotion-e-hyperframes.md`
- `receitas/video/codigos-video.md`

As skills `hyperframes` e `remotion` da máquina, quando existirem, executam a montagem.
