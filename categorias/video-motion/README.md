# Vídeo e motion graphics programáticos

**Quando usar:** vídeo curto de produto, abertura de aula, explicação animada de dado, Reels, Shorts, TikTok e série de vídeos a partir de dados.

**Formato de saída:** composição em código (Remotion ou HyperFrames) ou prompt de cena em cinco partes, com roteiro e storyboard de cenas.

## Método

O curso Vídeo com IA (Claude Code, Codex e ElevenLabs) dá a ordem: roteiro de uma página, amostra de 20 segundos, storyboard e miniatura aprovados, e só então movimento.

**Storyboard de 6 painéis** para 60 s (`storyboard` em `src/algoritmos/video.mjs`): abertura, contexto, ação, detalhe, resultado e chamada.

- Cada painel herda luz, roupa, objeto e direção do olhar do anterior.
- O último painel deixa o terço direito vazio para o título.
- A folha de referência do personagem (1024 x 1024, 3 ângulos) entra como primeira imagem em toda cena.
- As dimensões são sempre múltiplas de 16: 864 x 1536 no 9:16 e 1536 x 864 no 16:9 e na miniatura.

**Cena em cinco partes** (`buildScenePrompt`): SHOT, CAMERA, LIGHT, ACTION e AUDIO. Elas vêm junto de um bloco fixo de identidade (cenário, paleta, lente, luz e personagem), com até 80 palavras, igual em todas as cenas.

- Uma ação por clipe.
- O último quadro de um clipe vira o primeiro do seguinte.
- O prompt inteiro tem até 1.800 caracteres.

**Ritmo e legenda:**

- Um plano novo a cada 3 a 5 s, nenhum acima de 8 s (`pacingCheck`).
- Cortes nas pausas acima de 0,6 s, ou de 1,0 s no vertical (`pauseCuts`).
- Legenda com palavra acesa (`LEGENDA_ACESA`): 72 px, peso 800, base a 320 px do fundo, laterais de 80 px, palavra ativa em `#FFD400` sobre branco, páginas de 800 ms.
- Área segura de 10% (`safeArea`).

**Vídeo programático:**

- **HyperFrames:** a cena é uma página web com `data-composition-id`, `data-width`, `data-height`, `data-duration` e `data-fps`, e uma timeline GSAP pausada em `window.__timelines`. O ciclo é lint, `check --snapshots`, prévia, aprovação e render.
- **Remotion:** escala pela largura (`remotionScale`): título de 110, subtítulo de 44 e itens de 48 vezes `largura/1080`. Entrada escalonada de 10 quadros por item (`staggerFrames`).

**Exportação e revisão:**

- Exportação em H.264, yuv420p, 30 fps, crf 20, AAC 192k e `+faststart` (`ffmpegExport`).
- Revisão por quadros a cada 2 s em 960 px (`frameSampling`).
- Rubrica de seis defeitos visuais (`RUBRICA_VISUAL`).

Lente exuberante:

- paleta saturada no bloco fixo;
- tipografia display nos cartões;
- gradiente inferior forte sob o texto;
- motion blur do motor nas entradas;
- um plano-herói com o modelo de topo.

Guias: `orientacoes/20-direcao-visual-de-video-storyboard-e-cena.md`, `orientacoes/21-montagem-legenda-formatos-e-revisao-visual.md` e `orientacoes/22-video-programatico-remotion-e-hyperframes.md`. Códigos: `receitas/video/codigos-video.md`.

## Critérios

- storyboard de 6 painéis aprovado antes de pagar por movimento, com a folha de referência em toda cena
- cena em cinco partes (SHOT, CAMERA, LIGHT, ACTION, AUDIO) mais bloco fixo de identidade com até 80 palavras
- um plano novo a cada 3 a 5 s e nenhum acima de 8 s
- legenda com palavra acesa em 72 px, peso 800, #FFD400 sobre branco, dentro da área segura de 10%
- versões 16:9 e 9:16 com reenquadramento pelo rosto, H.264 yuv420p 30 fps crf 20

## Ferramentas

- HyperFrames (cena como página web, GSAP, prévia e render)
- Remotion (modelo programado, props, série a partir de dados)
- ffmpeg (corte, vertical, legenda queimada, exportação)
- @vidstack/react 1.x para o player no site
- geradores de cena por tipo de plano (Veo, Seedance, Wan, Kling, Runway)

## Verificação local

- `hyperframes check --snapshots`
- `ffmpeg` para amostrar quadros e conferir a entrega

Esta categoria não tem portão automático no pipeline; a revisão cruzada sugere como deixar o vídeo mais forte e nada bloqueia a entrega.

## Como rodar

```bash
node src/cli.mjs video --formato 9:16
node src/cli.mjs gerar video-motion --brief "Reels de 30 s do lançamento do curso" --simular
```
