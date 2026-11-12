# Gerar: Vídeo e motion graphics programáticos

Pedido:

{{brief}}

Plano:

{{plano}}

Produza o artefato completo, dentro de um único bloco de código. Pode ser a composição HyperFrames ou Remotion, ou a lista de cenas em cinco partes (SHOT, CAMERA, LIGHT, ACTION, AUDIO) precedida do bloco fixo de identidade.

Regras:

- **Ritmo:** um plano novo a cada 3 a 5 s, nenhum acima de 8 s, uma ação por clipe.
- **Área segura:** todo texto fica dentro dos 10% de margem. No 9:16, são 108 px nas laterais e 192 px em cima e embaixo.
- **Título:** tipografia display. No Remotion, o título tem 110 vezes (largura/1080) px.
- **Legenda acesa:** 72 px, peso 800, base a 320 px do fundo e palavra ativa em #FFD400 sobre branco.
- **Entradas:** escalonadas, 10 quadros por item, até 5 itens, com gradiente inferior forte sob o texto.
- **HyperFrames:** raiz com data-composition-id, data-width, data-height, data-duration e data-fps. A timeline GSAP fica pausada e registrada em window.__timelines.
- **Exportação:** H.264, yuv420p, 30 fps, crf 20, AAC 192k e +faststart.

Ferramentas preferidas:

- HyperFrames;
- Remotion;
- ffmpeg;
- @vidstack/react 1.x para o player no site;
- geradores de cena por tipo de plano.

Na dúvida entre conter e ousar, ouse: paleta saturada, contraluz, profundidade de campo e movimento de câmera com intenção. Não explique o código fora do bloco. Texto visível em português do Brasil com acentuação completa e sem emoji.
