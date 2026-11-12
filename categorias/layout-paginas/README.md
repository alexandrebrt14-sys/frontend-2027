# Páginas e layouts

**Quando usar:** Landing page, página de artigo, página de curso, painel administrativo e página de captura.

**Formato de saída:** HTML semântico com CSS em camadas, ou página Next.js 16.

## Método

Estrutura antes de estilo: header, nav, main, sections com heading em ordem e footer. Um só h1 por página.

Layout fluido de 390 px a 1440 px sem rolagem horizontal, com gutter de 16 px no celular. Componente que muda de forma conforme o espaço usa container query, não media query da página.

A tipografia sai de src/algoritmos/tipografia.mjs (fluidScale) e a paleta, de paleta.mjs. O LCP fica abaixo de 2,5 s e o INP, abaixo de 200 ms.

## Critérios de aceite

- HTML semântico com um h1 e headings em ordem
- sem rolagem horizontal de 390 px a 1440 px
- herói em escala display e paleta vibrante por token
- LCP abaixo de 2,5 s e imagens com dimensões declaradas

## Ferramentas

- Next.js 16
- Tailwind 4
- container queries
- Playwright

## Verificação local

- `design navegacao auditar`
- `design tailwind baseline`
- `vistoria`

Os portões desta categoria (css) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega. Os comandos acima pertencem aos kits instalados na máquina e completam a checagem antes da publicação.

## Como rodar

```bash
node src/cli.mjs gerar layout-paginas --brief "descrição do pedido" --simular
node src/cli.mjs gerar layout-paginas --brief brief.md --teto 0.50
```
