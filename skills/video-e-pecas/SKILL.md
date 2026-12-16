---
name: video-e-pecas
description: Domínio midia do frontend-2027. Dirige vídeo com IA (storyboard de 6 painéis, cena em cinco partes com bloco de identidade, ritmo, cortes nas pausas, vertical pelo rosto, legenda com palavra acesa, exportação e revisão quadro a quadro, Remotion e HyperFrames) e deriva peças de uma principal (carrossel, cards, capas, miniaturas, deck), tudo no catálogo único de tamanhos. Use quando o pedido for vídeo, Reels, Shorts, TikTok, YouTube, legenda, storyboard, miniatura, carrossel, card, capa, slides, apresentação, imagem, ilustração, podcast ou cortes.
---

# Vídeo e peças

> **Gosto do dono primeiro.** Antes de desenhar, leia `estilo-aprovado.md`, da skill `direcao-de-arte` (instalado em `~/.claude/skills/direcao-de-arte/estilo-aprovado.md`). Ele guarda o que o Alexandre aprovou e recusou, com imagens de referência: elegância de consultoria, um acento laranja queimado, uma ideia por imagem, pouca coisa na tela e movimento contínuo e fluido. Onde esta skill e o guia divergirem nas peças dele, vale o guia.

Domínio `midia`. Módulos em `src/algoritmos/midia/`: `tamanhos`, `video`, `legenda` e `pecas`.

## Sequência

1. **Tamanho** (`TAMANHOS`, `PROPORCOES`, `safeArea`; `node src/cli.mjs video --formato 9:16`):
   - o catálogo `TAMANHOS` é único (og 1200 x 630, miniatura 1280 x 720, capa de podcast 3000 x 3000, carrossel 1080 x 1080 ou 1080 x 1350);
   - os tamanhos de geração de imagem são múltiplos de 16, com o sufixo `-geracao` (`snapTo16`);
   - a área segura é de 10%.
2. **Direção do vídeo:**
   - amostra de 20 s (`sampleScript`);
   - storyboard de 6 painéis (`storyboard`), com o terço direito vazio no último;
   - cena em cinco partes (`buildVideoScenePrompt`: SHOT, CAMERA, LIGHT, ACTION e AUDIO), com bloco de identidade de até 80 palavras (`BLOCO_IDENTIDADE_VIDEO`) e uma ação por clipe;
   - o modelo de topo fica só no plano-herói.
3. **Ritmo:**
   - plano novo a cada 3 a 5 s, nenhum acima de 8 s (`pacingCheck`);
   - cortes nas pausas acima de 0,6 s, ou de 1,0 s no vertical (`pauseCuts`);
   - clipes escolhidos pela nota de gancho, valor e autonomia (`scoreClips`).
4. **Vertical** (`reframeStrategy`, `verticalWindow`, `smoothFaceTrack`, `blurredBackgroundFilter`):
   - pessoa: o enquadramento segue o rosto;
   - tela ou slide: fundo desfocado;
   - objeto em movimento: refeito já em 9:16.
5. **Legenda** (`midia/legenda.mjs`):
   - palavra acesa (`LEGENDA_ACESA`): 72 px, peso 800, `#FFD400` sobre branco, páginas de 800 ms;
   - leitura (`captionCheck`): 42 caracteres, 2 linhas, de 1 a 5 s e até 20 caracteres por segundo;
   - `LEGENDA_ASS` usa unidades ASS, não px.
6. **Peças derivadas** (`midia/pecas.mjs`):
   - formato principal pelo hábito do público (`mainFormat`) e árvore de derivação (`derivationTree`);
   - carrossel de 5 a 10 páginas com margem de 96 px (`carouselPlan`), e infográfico fatiado em faixas sem texto (`sliceInfographic`);
   - fonte mínima de 28 px em peça de 1080 (`minFontForFeed`);
   - deck de até 10 slides com títulos afirmativos (`checkDeck`), revisado pelos vereditos de `VEREDITOS_SLIDE`;
   - texto do post com três variantes (`VARIANTES_TEXTO_POST`).
7. **Exportação e revisão:**
   - exportação (`ffmpegExport`): H.264, yuv420p, 30 fps e crf 20;
   - revisão (`frameSampling`, `contactSheetFilter`): um quadro a cada 2 s, em 960 px;
   - defeitos (`DEFEITOS_QUADRO_VIDEO`, `triageFrame`): seis tipos, e confiança abaixo de 0,85 vai para uma pessoa;
   - texto na tela (`screenTextVerdict`).

Vídeo programático: o Remotion usa `remotionScale`, `durationInFrames` e `staggerFrames`; no HyperFrames, a cena é uma página web com timeline GSAP pausada.

## Executar

- `video`: vídeo e cortes.
- `pecas-sociais`: carrossel, card, capa e miniatura.
- `apresentacoes`: deck.
- `ilustracao-imagem`: imagem isolada.

## Boa escrita

Legenda e roteiro abrem com o resultado nos 3 primeiros segundos (3 a 12 palavras por quadro), com um número em destaque. Post e e-mail: conclusão na frente, prova com base, fecho com ação e volta ao gancho.

## Profundidade

`orientacoes/midia/README.md`. Os principais são o 20 e o 21 (vídeo) e o 27 (carrossel e cards). Receitas: `receitas/midia/`, com os códigos de vídeo, de peças e de imagens.
