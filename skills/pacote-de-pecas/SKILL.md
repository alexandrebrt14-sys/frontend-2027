---
name: pacote-de-pecas
description: Monta um pacote de conteúdo visual a partir de uma peça principal (vídeo, áudio, relatório ou infográfico gerado no NotebookLM ou em outro gerador) e deriva slides, carrossel, cards, capas, miniaturas, legendas, cortes verticais e página, com o método do curso NotebookLM criar conteúdo e a lente exuberante do repositório frontend-2027. Use quando o pedido for "carrossel", "card", "capa de podcast", "miniatura", "slides", "deck", "infográfico", "cortes para Reels", "legendas", "pacote de conteúdo", "série de vídeos com a mesma cara" ou "transformar uma peça em várias".
---

# Pacote de peças

## Peça principal e derivadas

- **Formato principal pelo hábito do público** (`mainFormat`): quem ouve recebe áudio, quem vê recebe vídeo explicativo e quem lê recebe relatório com cartões.
- **Árvore de derivação** (`derivationTree`): pelo menos 2 derivados, cada um com origem, transformação e revisor.
- **Identidade de série** (`seriesHues`): grade, tipografia e animação do cartão são idênticas em toda a série. Só o matiz muda, 45 graus por peça, em OKLCH.

## Slides

`checkDeck` confere o deck:

- até 10 slides, com uma ideia por slide;
- título afirmativo de até 8 palavras;
- até 3 tópicos de até 12 palavras cada, com o detalhe nas notas;
- lendo só os títulos, a história precisa fazer sentido;
- dois títulos de rótulo ("Panorama", "Contexto") pedem troca.

O veredito de cada slide (`VEREDITOS_SLIDE`) aponta o destino:

- aprovado: publicar;
- aprovado com ressalva: ajustar o microtexto;
- idioma errado: corrigir localmente;
- dado inventado, marcador vazado ou microtexto deformado: descartar e refazer.

Versão exuberante: monte o deck final localmente, com título display de 96 a 160 px e cor de impacto.

## Vídeo

- **Texto na tela por quadro** (`screenTextVerdict`):
  - há um teto de palavras e uma lista fechada de termos em inglês;
  - os vetos são nomeados ("content", "score", "search");
  - número sem trecho na fonte recebe "sem fonte".
- **Legendas** (`captionCheck`): até 42 caracteres por linha, 2 linhas, de 1 a 5 s na tela e até 20 caracteres por segundo.
- **Legenda queimada** (`LEGENDA_QUEIMADA`): Fontsize 16 e MarginV 24 no 16:9; Fontsize 14 e MarginV 80 no vertical.
- **Vertical a partir do 16:9** (`blurredBackgroundFilter`): o vídeo inteiro vai sobre uma cópia desfocada, sem corte central.
- **Cortes** (`scoreClips`): janelas de 60 a 90 s, fora dos primeiros 20 s. A nota é 0,4 de gancho, 0,4 de valor e 0,2 de autonomia, e ficam as 3 melhores.
- **Folha de quadros** (`contactSheetFilter`): limiar de cena 0,3, grade 4x3, quadros de 320 px. O pôster sai do segundo 8.

## Infográfico, carrossel e cards

- **Infográfico** (`checkInfographic`): até 5 blocos, rótulos de até 12 palavras, título de até 7 palavras e um terço da área como respiro.
- **Fonte mínima** (`minFontForFeed`): 28 px numa peça de 1080 px, porque no feed ela aparece com cerca de 430 px e o texto precisa de 11 px.
- **Carrossel** (`carouselPlan`, `sliceInfographic`):
  - páginas de 1080 x 1080, de 5 a 10 páginas, com aviso acima de 15;
  - margem de 96 px e rodapé livre de 160 px;
  - o infográfico é fatiado só em faixas sem texto, com no mínimo 600 px por fatia.
- **Tamanhos** (`TAMANHOS_PECA`, `TAMANHOS_CANAL`):

  | Peça | Tamanho |
  |---|---|
  | Card social | 1200 x 630 |
  | Capa de podcast | 3000 x 3000 (mínimo de 1400) |
  | Capa do YouTube | 1280 x 720 |
  | Carrossel em retrato | 1080 x 1350 |
  | Vertical | 1080 x 1920 |
  | Newsletter | 600 a 640 px de largura |

- **Imagens da página** (`IMAGENS_PAGINA`): WebP sem perda para gráficos, WebP 82 para fotos, AVIF 60, nas larguras 480, 960 e 1600. Derivado maior que o original é descartado (`keepDerivatives`).

## Distribuição

Para as redes, são 3 formatos com 3 variantes de legenda cada (direta, pergunta e bastidor). Toda legenda tem gancho, contexto, chamada e o link da mesma página, e a página sobe antes das legendas.

## Lente exuberante

- **Cor e tipografia:** cor de série saturada e título display gigante nas capas.
- **Carrossel:** de impacto, com número enorme por página.
- **Miniatura:** contraste de tamanho dramático.

## Apoio

- `orientacoes/26-notebooklm-estilos-slides-e-video.md`
- `orientacoes/27-notebooklm-infografico-mapa-mental-carrossel-e-cards.md`
- `orientacoes/28-notebooklm-peca-principal-derivados-e-distribuicao.md`
- `receitas/notebooklm/codigos-pecas.md`

A skill `notebooklm` da máquina, quando existir, gera as peças pela API.
