# Plataforma web 2026: CSS novo, imagem e 3D com reserva
Fonte: pesquisa do geo-orchestrator (Perplexity, 12/11/2026), com links para os anúncios oficiais.

Complementa `03-identidade-tokens-css-moderno.md` (Baseline e `@supports`) e `07-movimento-assinatura-e-rolagem.md`. Aqui entra o que a plataforma ganhou até 12/11/2026 e como cada recurso entra na peça com reserva. O código vive em `src/algoritmos/fundamentos/plataforma.mjs`.

## Essência

Quinze recursos mudam o que o navegador desenha sozinho: galerias sem JavaScript, título que preenche a largura, variação aleatória em CSS, escalonamento por posição, moldura em gradiente, menu de seleção estilizável e imagem em JPEG XL. Quatro deles pertencem ao domínio `imersivo` (HTML-in-Canvas, `<model>`, Three.js r186 e WebGPU linear) e entram só como referência. A regra de entrada é uma só: o recurso novo vai dentro de `@supports`, a reserva vem antes e fica boa por si. Quem tem o motor recente vê a versão exuberante; quem não tem vê a reserva, sem quebra.

## Regras de construção

1. Escreva a reserva primeiro e o recurso novo depois, dentro de `@supports (propriedade: valor)`. O motor que entende sobrescreve a reserva.
2. A sonda testa a propriedade exata usada no código, com o valor novo. Sonda genérica passa em motor que só conhece o nome.
3. Selo `widely` entra livre; `newly` entra atrás de `@supports` com reserva; `limitado` entra como melhoria progressiva e só onde o ganho visual justifica (função `platformAdoption`).
4. Cada decisão de adoção leva data de revisão. A tabela de suporte envelhece em semanas; releia a coluna de suporte a cada ciclo.
5. Use `progressiveCss(id)` para emitir o bloco pronto de qualquer recurso com CSS; use `staggerCss`, `textFitHero` e `randomScatterCss` quando o seletor for seu.
6. A reserva de variação aleatória é determinística (ciclo de três por `nth-child`), para o layout não mudar entre cargas.
7. Imagem em JPEG XL sai numa cadeia `<picture>` com AVIF e WebP depois; mídia acima de 5 MB fica fora do git.
8. Recurso imersivo (HTML-in-Canvas, `<model>`, splats, cores lineares) sempre tem alternativa: sobreposição HTML, Three.js, vídeo ou WebGL em sRGB.
9. Um destaque de plataforma por seção. Moldura animada, título de pôster e galeria nativa na mesma dobra se anulam.

## Especificações

### CSS e HTML

| Recurso | Suporte (data) | Selo | Reserva |
|---|---|---|---|
| `grid-lanes` e `fit-tolerance` | Safari 27.2, nome adotado em 26/10/2026 | limitado | `columns` com `break-inside: avoid` |
| `text-fit` | Chrome e Edge 150, 30/6/2026 | limitado | `clamp(2rem, 9vw, 9rem)` |
| `random()` | Chrome e Edge 156 (out/2026), Safari 26.2 | limitado | ciclo de três por `nth-child` |
| `sibling-index()` e `sibling-count()` | Chrome 138, Firefox 154, Safari 26.2; Baseline Newly em 18/8/2026 | newly | atrasos por `nth-child` |
| `attr()` tipado | Chrome, Firefox 155 (1/9/2026), Safari em Technology Preview | limitado | variável CSS gravada no `style` |
| `background-clip: border-area` | Chrome 150 (30/6/2026), Safari 18.2 | limitado | borda sólida na cor da marca |
| `text-box` | Chrome 133, Firefox 154, Safari 18.2; Baseline Newly em ago/2026 | newly | `line-height: 1` e margem negativa |
| gap decorations | Chrome e Edge 149 (jun/2026) | limitado | contorno por item |
| `<select>` personalizável | Chrome 135, Safari 27 (set/2026) | limitado | `appearance: auto` com raio e preenchimento |
| JPEG XL | Chrome 155, Firefox 158 (out/2026), Safari 17 estático | newly | AVIF, depois WebP |

### Referência imersiva e de canvas

| Recurso | Estado | Alternativa |
|---|---|---|
| HTML-in-Canvas | Chrome 157 estável desde 3/11/2026 | HTML sobreposto ao canvas |
| `<model>` | Safari 27 estável desde 14/9/2026 | Three.js ou model-viewer |
| Three.js r186, Gaussian Splatting | release de 24/9/2026, TSL com `WebGPURenderer` | vídeo orbitando a captura |
| PixiJS 8.23, `SmoothGraphics` | 11/11/2026, linhas suavizadas sem MSAA | `Graphics` com antialias |
| WebGPU em cores lineares | Chrome 155 a 156 (out/2026), depende do dispositivo | WebGL em sRGB |

## Receitas

Escalonamento de entrada:

```css
.item:nth-child(1) { animation-delay: 60ms; }
.item:nth-child(2) { animation-delay: 120ms; }
@supports (animation-delay: calc(sibling-index() * 1ms)) {
  .item { animation-delay: calc(sibling-index() * 60ms); }
}
```

Título de pôster:

```css
.titulo { font-size: clamp(2rem, 9vw, 9rem); line-height: 0.95; }
@supports (text-fit: grow) { .titulo { text-fit: grow; font-size: inherit; } }
```

Moldura em gradiente sem elemento extra:

```css
.moldura { border: 3px solid var(--marca); }
@supports (background-clip: border-area) {
  .moldura { border-color: transparent; background: linear-gradient(120deg, #ff3d81, #6a5cff, #00d1ff) border-box; background-clip: border-area; }
}
```

Imagem de alta fidelidade:

```html
<picture>
  <source type="image/jxl" srcset="foto.jxl">
  <source type="image/avif" srcset="foto.avif">
  <img src="foto.webp" width="1200" height="800" alt="">
</picture>
```

## Prompts prontos

- "Monte a galeria com `grid-lanes` e `fit-tolerance` sob `@supports (display: grid-lanes)`, com `columns` como reserva, e mostre as duas versões lado a lado."
- "Escalone a entrada dos cartões com `sibling-index()`, passo de 60 ms, e reserva por `nth-child` para os 12 primeiros."
- "Faça o título do hero preencher a largura com `text-fit` e mantenha o `clamp()` como reserva."
- "Espalhe os cartões com `random()` entre -4 e 4 graus e entregue a reserva determinística."
- "Troque o seletor por `appearance: base-select` com ícone nas opções e reserva em `appearance: auto`."

## Revisão de 19/11/2026

Pesquisa em `pesquisa/2026-11-radar/` (fontes W01 a W16). O catálogo passou de 15 para 23 recursos e ganhou detecção na página servida.

**O que virou Baseline no período.** Animações guiadas por rolagem fecharam os três motores com o Firefox 159 (27/10), e `animation-timeline: view()` passa a ser a técnica padrão de revelação, com o estado final estático como reserva. `light-dark()` com imagens (14/9), `contrast-color()` (10/4) e `field-sizing` (16/6) também entraram como Baseline newly.

**O que chegou em um ou dois motores.** `popover="hint"` (Chrome 151, Firefox 153), `corner-shape` com os atalhos `corner` (Chrome 155), `flex-wrap: balance` e `text-fit` (Chrome 150), `random()` com chave (Chrome 156) e `position-visibility: anchor-visible` no singular (Chrome 157 e Safari 27). Entram como melhoria progressiva, um destaque por seção.

**Sintaxe a corrigir quando aparecer no CSS servido.**

| Encontrado | Troca | Fonte |
|---|---|---|
| `anchors-valid` ou `anchors-visible` sem o singular | `anchor-valid` ou `anchor-visible`, com o plural só como segunda declaração | W10 |
| `display: masonry` ou `grid-template-rows: masonry` | `display: grid-lanes` com `fit-tolerance` em `@supports` e reserva em colunas | W03, W02 |
| `::-webkit-scrollbar` sem `scrollbar-width` ou `scrollbar-color` | as duas propriedades padrão como base e o seletor antigo como complemento | W15 |

**Como a captura usa isso.** A inspeção recebe os padrões de `DETECCAO_PLATAFORMA` como argumento e devolve `plataforma.recursos` e `plataforma.renomeados` por página. `platformOpportunities` junta as páginas, pula o que já está em uso e ordena o resto pelo perfil do site (landing, portal, painel, aplicativo) e pelo selo. No diagnóstico, as quatro primeiras viram uma oportunidade da wave 5, e cada sintaxe renomeada vira uma observação com a troca. Com CSS inacessível, a oportunidade sai marcada para confirmar no código, porque ausência na captura não prova ausência no projeto. `detectPlatform` aplica os mesmos padrões fora do navegador, sobre um CSS lido do repositório.

**Medida complementar.** A auditoria de recursos Baseline do Lighthouse (W13) lista o que a página realmente usa, inclusive de scripts de terceiros; rode antes e depois da wave de código.

## Anti-padrões

- Recurso novo sem reserva, ou reserva escrita depois e vencendo o recurso.
- Sonda que testa só o nome da propriedade, passando em motor que não entende o valor.
- Reserva aleatória com `Math.random()` no carregamento, que muda o layout a cada visita.
- Tratar suporte de um motor como suporte geral; ler a coluna do motor de quem vai ver a peça.
- Três recursos limitados empilhados na mesma dobra.
- JPEG XL como única fonte da imagem.

## Referências

- https://webkit.org/blog/18515/webkit-features-for-safari-27-2/
- https://webkit.org/blog/18325/webkit-features-for-safari-27-0/
- https://developer.chrome.com/blog/new-in-chrome-150/
- https://developer.chrome.com/release-notes/150
- https://developer.chrome.com/blog/html-in-canvas
- https://developer.chrome.com/blog/new-in-webgpu-155-156
- https://web.dev/blog/web-platform-06-2026
- https://web.dev/blog/web-platform-08-2026
- https://web.dev/blog/web-platform-10-2026
- https://web-platform-dx.github.io/web-features-explorer/features/sibling-count/
- https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/155
- https://github.com/mrdoob/three.js/releases/tag/r186
- https://github.com/pixijs/pixijs/releases/tag/v8.23.0
- https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/159
- https://developer.chrome.com/release-notes/151
- https://developer.chrome.com/blog/chrome-155-beta
- https://chromestatus.com/release-notes/156
- https://chromestatus.com/release-notes/157
- https://web.dev/blog/web-platform-09-2026
- https://web.dev/blog/baseline-lighthouse-features-audit
