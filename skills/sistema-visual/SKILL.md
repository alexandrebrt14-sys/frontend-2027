---
name: sistema-visual
description: Domínio fundamentos do frontend-2027, a base visual de todo plano. Gera paleta vibrante no limite do gamut, escala tipográfica display, tokens DTCG e @theme do Tailwind 4, movimento com mola e bezier em linear(), escalonamento único, rolagem com parallax e scrub, e ícones com traço, sprite e favicon. Inclui Color.js no build para levar P3 a sRGB, Paper Shaders para superfície da marca, Rive com view model, dotLottie e os plugins gratuitos do GSAP. Use quando o pedido envolver cor, paleta, gradiente, gamut, P3, tipografia, tokens, tema, Tailwind, CSS moderno, animação, movimento, rolagem, parallax, shader, gradiente animado, Rive, Lottie, ícone, sprite ou favicon, e como base de qualquer página ou peça.
---

# Sistema visual

> **Gosto do dono primeiro.** Antes de desenhar, leia `estilo-aprovado.md`, da skill `direcao-de-arte` (instalado em `~/.claude/skills/direcao-de-arte/estilo-aprovado.md`). Ele guarda o que o Alexandre aprovou e recusou, com imagens de referência: elegância de consultoria, um acento laranja queimado, uma ideia por imagem, pouca coisa na tela e movimento contínuo e fluido. Onde esta skill e o guia divergirem nas peças dele, vale o guia.

Domínio `fundamentos`. Módulos em `src/algoritmos/fundamentos/`: `cor`, `paleta`, `superficies`, `tipografia`, `tokens`, `movimento`, `rolagem` e `icones`. As três primeiras decisões entram em todo plano.

## Sequência

1. **Paleta** (`vividPalette`; `node src/cli.mjs vibrante --matiz <h> --esquema neon --vars`):
   - escala de 11 tons no limite do gamut (`vividScale`);
   - harmonias complementar, tríade, tétrade, análoga e neon (`harmony`);
   - neutros tingidos, malha de gradiente (`meshGradient`), conic-gradient e brilho (`glow`).

   Séries de gráfico usam `categoricalSeries` e são validadas com `paletteNeighbors`: distância OKLab de pelo menos 0,15. Estados usam `statusPalette`, e séries de peças usam `seriesHues`.

   **Conferência no build com Color.js** (`colorjs.io` 0.7.1, devDependency do projeto alvo, nunca dentro de `src/algoritmos`): a escala sai em P3 e o build grava a versão sRGB com `new Color(c).toGamut({ space: 'srgb' })`, que segue o mapeamento do CSS Color 4. Esse mapeamento serve de segunda leitura para o `inSrgbGamut` do `cor.mjs`, porque quem escreve não corrige a própria prova. A razão de cada par de texto e fundo dos dois temas entra no relatório como dado (`Color.contrast(a, b, algoritmo)`, com o algoritmo de razão que o projeto adota).
2. **Superfícies por seção** (`sectionSurfaces`, `sectionSurfacesCss`): página de leitura ganha cor pelo fundo de cada seção, não só pelos acentos (acento em título e chip sobre branco contínuo deixa o eixo de cor em 0,25 a 0,30). Quatro superfícies, como Stripe, Linear, Mercury e Supabase: `base`, `tingida` (8 a 24% da marca em `color-mix` sobre o fundo da página), `invertida` (quase-preto sobre página clara, ou o contrário, com a tinta trocada) e `malha` (só no herói, `meshGradient`). Ousadia 1 alterna base e tingida; 2 inverte uma seção a cada 4; 3 põe a malha no herói e inverte a cada 3. Nunca duas invertidas seguidas, a última antes do rodapé nunca inverte, e a semente decide onde o ritmo começa. Tokens por `[data-superficie="..."]` (`--superficie-fundo`, `--superficie-tinta`, `--superficie-acento`, `--superficie-borda`), transição de 320 ms só em fundo e cor, nenhum hex cru.
3. **Tipografia** (`displayScale`; `node src/cli.mjs display --hero 168 --vars`):
   - herói de 120 a 168 px, com pelo menos 5 vezes o corpo no celular;
   - entrelinha (`lineHeightFor`), tracking (`trackingFor`) e peso (`weightFor`) seguem o tamanho;
   - o contraste de tamanho (`sizeContrast`) deve ficar em 8 ou mais, o nível dramático.

   Para páginas de leitura, use `fluidScale`. Todas as razões estão em `RAZOES`.
4. **Tokens** (`designTokensToTheme`, `resolveDtcg`): DTCG em três camadas, com aliases resolvidos até 8 saltos. O DESIGN.md é convertido para o `@theme` do Tailwind 4.
   - Cor derivada sai de `color-mix`, nunca escrita à mão (`derivedStatesCost`).
   - A cascata se resolve com `cascadeWinner`.
   - Recurso novo de CSS entra pela política de `baselinePolicy`.
5. **Movimento** (`durationFor`, `ORCAMENTO_MS`):
   - durações por papel: feedback de 90 a 160 ms, componente de 180 a 320 ms, tela de 320 a 520 ms, entrada de 500 a 900 ms e assinatura de 900 a 1.800 ms;
   - curva por mola (`springEasing`, `MOLAS`) ou por bezier amostrado em `linear()` (`bezierToLinear`);
   - `durationCheck` aceita de 100 a 900 ms;
   - uma assinatura por página, no herói.

   Escada de bibliotecas, do mais leve ao mais pesado: CSS e `animation-timeline`; Motion 14 (mola, `pinch`, `press`, `layout` com `mass: "auto"`); GSAP 3.15 com SplitText, ScrollTrigger, Flip, MorphSVG e DrawSVG, todos no pacote `gsap` e sem custo; Rive 4.41 com view model (`useViewModel`, `useViewModelInstanceNumber`) quando o dado real conduz a animação; dotLottie (`@lottiefiles/dotlottie-react`) para loop sem interação. Rive, dotLottie e GSAP entram por `import()` quando a peça chega na tela.
   **Superfície em shader** (Paper Shaders, `@paper-design/shaders-react` 0.0.83 em versão exata): `MeshGradient`, `GrainGradient`, `LiquidMetal`, `Dithering` e mais 26 prontos, com `colors` vindos da paleta e `maxPixelCount` para limitar a GPU. Só com função: a superfície carrega a marca ou responde à rolagem, porque o radar marca o shader de fundo sem função como saturado. `StaticMeshGradient` com as mesmas cores é a reserva parada.
6. **Escalonamento** (`stagger`): o perfil `interface` usa 40 ms com teto de 400 ms, e o perfil `painel` usa 60 a 90 ms com teto de 1.600 ms. A coreografia de grupos usa `choreograph`, e o painel de ação, `actionPanelMotion`.
7. **Rolagem** (`fundamentos/rolagem.mjs`):
   - revelação (`scrollRevealCss`) e barra de progresso (`scrollProgressCss`), as duas com `animation-timeline`;
   - profundidade em cinco camadas, com velocidades de 0,2 a 1,6 (`parallaxCss`);
   - scrub exponencial (`scrubStep`), com atraso de 0,5 a 1 s para conteúdo e de 1,5 a 2 s para fundo.
8. **Ícones** (`fundamentos/icones.mjs`):
   - traço pelo tamanho (`strokeForSize`), com 2,25 em 16 px e 2 em 24 px;
   - entrega pela contagem (`iconDelivery`);
   - sprite com `spriteGate` e `SVGO_SPRITE`;
   - rótulo por `iconLabel`;
   - família de arquivos de marca (`ARQUIVOS_ICONE_MARCA`) e maskable em 40% (`maskableSafe`);
   - emoji por canal (`emojiCheck`).
9. **Botão visual** (guia 36):
   - **Estados da marca** (`buttonStateTokens`): hover com 86% da marca misturada a preto no tema claro (a branco no escuro), pressionado em 74% (72% no escuro) e desabilitado em 40% da marca sobre a página. Use `color-mix`, nunca hex fixo.
   - **Rótulo legível** (`readableLabel`): branco ou quase-preto `#16202c`, como faz o `contrast-color()`, com reserva em `@supports`.
   - **Marca ajustada** (`brandForLabel`): quando a marca não destaca o rótulo, escureça em passos de 0,02.
   - **Forma** (`buttonRadius`): o raio segue o tom (2 px sério, 8 a 12 px neutro, 999 px amigável), com squircle de 28 px sob `@supports`. As alturas do Material 3 Expressive estão em `ESCALA_EXPRESSIVE`, e o L e o XL ficam só para a ação principal.
   - **Tokens** (`buttonTokensCss`): oito tokens de componente em `@layer tokens`.
   - **Movimento** (`MOVIMENTO_BOTAO`, `buttonMotionCheck`): pressão de 80 a 120 ms com `scale(.97)`, hover de 150 ms, menu de 160 a 200 ms e sucesso de 300 ms, com teto de 500 ms.
   - **Tendências 2026** (versão exuberante): vidro com fundo opaco de reserva, gradiente vivo com `@property` e brilho de IA em até 2 passadas de 1,6 s.

## Thumb e favicon

- Toda página aprimorada sai com thumb próprio (`thumbSvg`, `node src/cli.mjs thumb`): 1200 x 630 desenhado, 2400 x 1260 entregue em JPEG 88 até 600 KB, título em até três linhas, até três números e a marca; meta tags completas por `thumbTags`.
- Favicon completo e vetorial (`faviconPlan`): SVG com paths e variante escura, PNG de 16 e 32, apple-touch-icon de 180, manifesto com 192, 512 e maskable. SVG que embrulha PNG é lacuna. Guia 47.

## Executar

Use as categorias `tokens-tema`, `movimento` e `icones`: `node src/cli.mjs gerar <categoria> --brief ...`.

## Boa escrita

Os tokens de tom valem para o texto: um verbo por rótulo, uma exclamação por tela no máximo, sem travessão em série nem tríade de slogan. Cada estado (vazio, erro, carregando, sucesso) tem título e apoio no padrão "o que aconteceu + o que fazer", sem culpa (`microcopySet`).

## Tipo pelo uso

- `displayScale({ tipo: 'leitura', coluna })` para página que se lê: título de 48 a 96 px, seções até 48 px, nenhum título em mais de duas linhas. `tipo: 'heroi'` (120 a 168 px) só para uma linha de até três palavras.
- `fontPairing({ tom, ousadia, disponiveis })` escolhe display, texto e mono; o que o host já carrega vence. Só fonte de sistema é lacuna de severidade 3; Inter nunca sozinha.
- Parágrafo sempre justificado (`text-align: justify`) com `hyphens: auto` e `lang="pt-BR"` no html, 60 a 75 caracteres por linha, 14 a 21 px. Regra do dono (12/11/2026): toda página aprimorada justifica o texto corrido para leitura regular; os tamanhos vêm das referências (guia 43 de qualidade).

## Assinatura de vanguarda

- `signaturePlan({ perfil, ousadia, semente, presentes })` escolhe a assinatura do herói (cena WebGL fixa, Rive, vídeo, narrativa fixa, tema por rolagem ou tipografia brutal) e dois a quatro apoios (fonte variável em movimento, título revelado por linha, transição de página, snap, letreiro, cursor, máscaras, som, atalhos) entre as 18 técnicas medidas nas referências de vanguarda (Lusion, Unseen, basement.studio, Rive, Runway, Framer, Arc, Daylight, Dropbox Brand, Linear), cada uma com peso, cuidado e reserva. `node src/cli.mjs assinatura --perfil landing --ousadia 3 --semente 7`; `--tecnicas` lista o catálogo.
- O que a tela já tem fica e se aprofunda; o que entra respeita o perfil (nada de rolagem virtual, cursor ou abertura com progresso em painel, aplicativo ou leitura) e o orçamento de peso dos apoios.
- `node src/cli.mjs tela <url>` devolve o eixo `assinatura` e a lista `faltam`, ordenada pelo uso nas referências. Guia 44 traz as dez medições e as regras; a receita `assinatura-de-vanguarda.md` traz o código de cada técnica.

## Plataforma revisada em 19/11/2026

- Revelação pela rolagem é Baseline desde 27/10 (Firefox 159): `animation-timeline: view()` é a técnica padrão, com o estado final estático como reserva (`progressiveCss('scroll-driven')`).
- Recursos de um ou dois motores entram como melhoria progressiva, um por seção: `text-fit`, `corner-shape: squircle`, `random()`, `flex-wrap: balance`, `popover="hint"`, `anchor-visible` no singular.
- `platformOpportunities` lê o que a página servida já usa (`detectPlatform` faz o mesmo sobre um CSS do repositório), ordena o que falta pelo perfil e aponta a sintaxe a corrigir (`anchors-` no plural, `masonry` antigo, só `::-webkit-scrollbar`). Guia 38, seção de 19/11.

## Profundidade

`orientacoes/fundamentos/README.md`. Os principais são o 03 (tokens e CSS moderno), o 07 (movimento), o 44 (assinatura pelas referências de vanguarda) e o 05 (ícones). Receitas: `receitas/fundamentos/`, com Tailwind, ícones e CSS moderno.
