# Thumb e favicon em alta definição

Fonte: guia de ícones do leadlovers2026 e vistoria de 12/11/2026 da página frontend2027.

Complementa `05-icones-e-ilustracao.md` (família de arquivos de marca, maskable) e o guia 34. O código vive em `src/algoritmos/fundamentos/compartilhamento.mjs`; a medição, no bloco `compartilhamento` de `src/adaptadores/navegador.mjs`; o render, em `renderThumb`.

## Essência

Regra do dono (12/11/2026): toda página que o algoritmo aprimora sai com thumb próprio e favicon moderno, robustos, com ótima definição. O thumb é a primeira impressão da página no WhatsApp, no LinkedIn, no X e nos buscadores: um retângulo de 1200 por 630 com o título em escala display, um a três números e a marca, desenhado em SVG e renderizado em 2x. O favicon é vetor de verdade, com variante escura, e vem no conjunto completo.

## Regras de construção

1. Thumb próprio em toda página: o genérico do site só serve para a página inicial.
2. Desenhe em 1200 x 630 e entregue em 2400 x 1260 (densidade 2), JPEG com qualidade 88, até 600 KB. JPEG porque todos os aplicativos de mensagem leem; WebP e AVIF ficam para a página.
3. Margem de 64 px: o título, os números e a marca ficam dentro dela, porque cada rede corta a borda de um jeito.
4. Título em escala display, de 96 a 52 px, em até três linhas (`tituloQueCabe`); subtítulo de 30 px em até duas; até três números com rótulo.
5. Fundo com a malha dos acentos da paleta e grade discreta: o thumb reconhece a marca de longe.
6. Meta tags completas (`thumbTags`): `og:image`, `og:image:secure_url`, `og:image:type`, `og:image:width` e `og:image:height` com os pixels reais, `og:image:alt`, `twitter:card` como `summary_large_image`, `twitter:image` e `twitter:image:alt`.
7. Favicon em vetor: o SVG desenha a marca com paths, nunca embrulha um PNG; variante escura por `@media (prefers-color-scheme: dark)` dentro do próprio SVG.
8. Conjunto completo (`faviconPlan`, `ARQUIVOS_ICONE_MARCA`): SVG, PNG de 16 e 32, `favicon.ico` legado, `apple-touch-icon` de 180, manifesto com 192, 512 e maskable de 512 (desenho dentro do círculo de 40%).
9. Toda página aponta para o conjunto inteiro, não só para o SVG.

## Especificações

| Peça | Tamanho | Formato | Peso | Função |
|---|---|---|---|---|
| Thumb | 1200 x 630 desenhado, 2400 x 1260 entregue | JPEG 88 | até 600 KB | `thumbSvg`, `renderThumb`, `thumbTags` |
| Favicon vetorial | qualquer | SVG com paths e variante escura | até 4 KB | `faviconPlan` |
| Favicon raster | 16 e 32 | PNG | até 2 KB | `faviconPlan` |
| Legado | 16, 32 e 48 | ICO | até 15 KB | `faviconPlan` |
| iOS | 180 | PNG | até 20 KB | `faviconPlan` |
| Manifesto | 192, 512 e maskable 512 | PNG | até 70 KB | `faviconPlan`, `maskableSafe` |

Pesos de `scoreSharePreview` (subtraídos de 1): sem thumb 0,40; thumb abaixo de 1200 x 630 0,25; thumb em 1x 0,10; thumb genérico 0,15; sem texto alternativo 0,05; card diferente de `summary_large_image` 0,05; favicon SVG com raster embutido 0,15; sem SVG 0,10; sem PNG 0,05; sem apple-touch-icon 0,10; sem manifesto 0,05. No diagnóstico do `evoluir`, a perda tira até 20 pontos da área de identidade e vira lacuna da wave 1.

## Receitas

```text
node src/cli.mjs thumb --titulo "Telas que impressionam em cinco waves" --subtitulo "Diagnóstico em onze áreas e uma rodada final" --rotulo "Material 10 · Design" --marca "Leadlovers 2026" --numeros "93:decisões,356:funções,44:guias" --saida og.jpg --url https://exemplo.com/og.jpg
node src/cli.mjs favicon --base /
```

```js
import { thumbSvg, thumbTags } from './src/algoritmos/index.mjs';
import { renderThumb } from './src/adaptadores/navegador.mjs';
const svg = thumbSvg({ titulo: 'Telas que impressionam', numeros: [{ valor: '93', rotulo: 'decisões' }] });
await renderThumb(svg, 'og.jpg', { css: '@font-face { font-family: "Newsreader Variable"; src: url(...) }' });
```

## Prompts prontos

```text
Gere o thumb desta página com thumbSvg (título da página, subtítulo de uma linha, até três números reais e a marca), renderize em 2x com renderThumb e publique as meta tags de thumbTags. Aponte a página para o conjunto completo de favicons (faviconPlan). Se o favicon SVG embrulhar um PNG, liste como lacuna para redesenhar a marca em vetor.
```

## Anti-padrões

- Thumb genérico do site em todas as páginas.
- Thumb de 1200 x 630 em 1x: mole em tela de alta densidade.
- Texto encostado na borda; título em quatro linhas.
- Favicon SVG que embrulha um PNG de 64 px.
- Página que aponta só para o `favicon.svg`.
- Thumb em WebP ou AVIF: parte dos aplicativos de mensagem não lê.
