# Peças sociais

**Quando usar:** carrossel, card de rede social, card og, capa de podcast, capa de YouTube, miniatura e série de peças com a mesma cara. Deck de slides vai para `apresentacoes`; vídeo e cortes vão para `video`.

**Formato de saída:** HTML ou SVG por peça (carrossel, card, capa, miniatura), exportável em PNG no tamanho do catálogo TAMANHOS.

## Método

A peça nasce de uma peça principal (`mainFormat`, `derivationTree` em `src/algoritmos/midia/pecas.mjs`).

1. **Tamanho:** sai de `TAMANHOS` em `src/algoritmos/midia/tamanhos.mjs`.
2. **Corpo da letra:** é de pelo menos `minFontForFeed()` px, porque a peça aparece com cerca de 430 px no feed.
3. **Carrossel:** segue `carouselPlan`.
4. **Infográfico longo:** é fatiado por `sliceInfographic`, só em faixas sem texto.
5. **Série:** usa a mesma grade e a mesma tipografia em todas as peças, e só o matiz muda, por `seriesHues`.
6. **Texto do post:** tem três variantes (`VARIANTES_TEXTO_POST`), cada uma com gancho, contexto, chamada e link.

Lente exuberante:

- título display gigante;
- número de destaque com brilho;
- fundo com malha de gradiente da paleta vibrante.

Guias: `orientacoes/midia/27-notebooklm-infografico-mapa-mental-carrossel-e-cards.md` e `orientacoes/midia/28-notebooklm-peca-principal-derivados-e-distribuicao.md`. Códigos: `receitas/midia/pecas-codigos.md`.

## Critérios

- tamanho exato do catálogo TAMANHOS para o canal
- fonte mínima de 28 px numa peça de 1080 px (minFontForFeed)
- carrossel de 5 a 10 páginas com margem de 96 px e rodapé livre de 160 px
- mesma grade e tipografia em toda a série, com o matiz da peça por seriesHues
- título display gigante e número de destaque com brilho

## Ferramentas

- HTML e CSS com Tailwind 4
- Satori para card og
- sharp para exportar
- Playwright para captura

## Verificação local

- `design graficos paleta`

Os portões desta categoria (css, exuberancia) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega.

## Como rodar

```bash
node src/cli.mjs gerar pecas-sociais --brief "Carrossel de 7 páginas sobre entregabilidade" --simular
```
