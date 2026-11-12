# Mídia e direção visual

Fonte: curso Frontends com Vibecoding, capítulos 13 e 20 (revisão de 26/10/2026), com os códigos de imagens-formato-peso, use-case-stripe, use-case-apple e benchmark-sites-alto-padrao.

## Essência

Mídia pesada e bonita convive com página rápida quando existe uma esteira: toda imagem, ícone e vídeo passa por um script de build (Sharp, SVGO) que gera AVIF, WebP e JPEG nos tamanhos exibidos, com meta de 150 KB por imagem, e só o quadro parado do vídeo desce antes do toque. A direção visual vem de ler Stripe e Apple pela função de cada decisão: a Stripe ganha sensação premium com uma cor de acento, uma família de letra, aurora em CSS e espaço generoso; a Apple ganha encantamento com escala tipográfica fluida, profundidade e cenas pesadas que o produto justifica. Cada decisão tem uma conta paga por alguém, e copiar o traço sem a conta vira tique. A versão exuberante concentra a ousadia em um elemento levado ao extremo (tipografia gigante, aurora em tela cheia, cena de produto) e mantém o resto quieto, porque duas ousadias competindo se anulam.

## Regras de construção

### Esteira de imagem (capítulo 13)

1. **Ordem de formato: AVIF, depois WebP, depois JPEG**, via `<picture>`; o navegador para no primeiro que reconhece. Meta: abaixo de 150 KB no tamanho em que a foto aparece. JPEG ou PNG puro acima de 150 KB na aba Rede indica `picture` ausente.
2. **Exceções de formato:** ícone, desenho de linha e gráfico simples em SVG; captura de tela com letra pequena em WebP sem perda; foto com fundo transparente em AVIF.
3. **`width` e `height` (ou `aspect-ratio`) sempre declarados** para reservar o espaço e zerar o CLS (deslocamento de layout).
4. **Prioridade:** `fetchpriority="high"` (ou `priority` no `next/image`) só na imagem do topo, a do LCP (maior elemento visível). As demais usam `loading="lazy"` e `decoding="async"`. Marcar todas como prioritárias equivale a não marcar nenhuma.
5. **`srcset` com larguras múltiplas e `sizes` correto** (exemplo: 480w e 960w, `sizes="(max-width: 640px) 100vw, 640px"`). `sizes` errado faz o navegador baixar arquivo maior que o necessário. Recorte fechado para tela estreita via `<source media>` dentro de `picture`.
6. **Preparo no build, nunca na memória de alguém.** Script com Sharp: `resize({ width: 800, withoutEnlargement: true })`, AVIF `quality: 55`, uma vez por imagem. Avatar de 80 px nunca é ampliado. Original guardado, saída batizada pela variante. Squoosh é a alternativa em tela, para comparar antes e depois no tamanho real de exibição.
7. **Placeholder borrado (LQIP):** `resize(16)` + WebP `quality: 20` em data URL, usado como `blurDataURL` no `next/image` com `placeholder="blur"`. Esqueleto de carregamento (react-content-loader ou react-loading-skeleton) no lugar do círculo girando.
8. **SVG:** SVGO com lista de plugins escrita por você, `viewBox` preservado, IDs usados por legenda ou estilo preservados; processe uma cópia e compare antes e depois.
9. **Imagem de compartilhamento (Open Graph) gerada por código:** Satori com `@vercel/og` (`ImageResponse` de `next/og`), 1200x630 px, 500 kB no edge contra 50 MB de um navegador completo; `resvg` para PNG. Cada página com título próprio ganha capa sozinha, sem passar pelo designer.
10. **Ferramentas de ampliar e recortar:** Topaz amplia foto real sem inventar detalhe; Magnific acrescenta detalhe a arte estilizada (nunca em foto que precisa ser fiel). Remoção de fundo no navegador com `transformers.js` (RMBG-1.4 ou ModNet, WebGPU com reserva em Wasm); `MediaPipe` Image Segmenter para pessoa ao vivo na câmera.
11. **Texto dentro da imagem gerada vai por cima, em HTML.** Modelo de imagem erra palavra escrita, pior em português. Alt vazio na imagem que só enfeita, conteúdo real na que informa.
12. **Imagem gerada por modelo carrega Content Credentials (C2PA).** Imagem de banco segue a ordem: CC0, depois atribuição exigida, depois proibições do arquivo. Conferir a licença de uso comercial antes de gerar ou baixar.
13. **Conjunto de ilustrações coerente:** prompt-base reutilizável variando só o tema (traço limpo, cor de destaque `#[hex]` mais neutros, proporção 4:3, fundo transparente ou claro), 4 ilustrações por landing, entregues em alta e passadas depois pela esteira (AVIF/WebP no tamanho certo).
14. **Galeria:** PhotoSwipe 5 com pinça. **Blob decorativo** por código com `fill="currentColor"` para herdar o tema.

### Ícone, vídeo e som

15. **Ícone importado pelo nome** (`import { Play } from "lucide-react"`), nunca a coleção inteira. Uma única família de ícone por interface (Lucide). Cor por `currentColor`, nunca fixa dentro do desenho.
16. **Vídeo curto (até 1 ou 2 minutos) como arquivo próprio:** `poster` (AVIF), `preload="none"` (ou `metadata`), `playsinline`, `<track kind="captions">` em `.vtt`, fontes WebM e MP4. Acima disso, plataforma de streaming com qualidade adaptativa. Critério de pronto: nenhum vídeo nem áudio na lista de rede antes do clique.
17. **Nunca a tag `video` crua com `controls` em página pública.** Player: Vidstack (HLS, DASH, YouTube, Remotion) ou hls.js quando a interface já existe; deve ter controle de velocidade, transcrição no HTML servido e botão de compartilhar. Video.js v10 (beta de março de 2026, 81% menor, mínimo de 5 kB gzip, junta Video.js, Plyr, Vidstack e Media Chrome) para projeto novo após a versão final.
18. **Vídeo de fundo decorativo:** `muted`, `playsinline`, sem controles, poster leve, sem som; teto de peso decidido antes (ver regra 29).
19. **Som:** Howler.js (7 kB) para trilha e efeito; Tone.js só onde o som nasce na hora; wavesurfer.js para onda clicável. Som nunca começa sozinho: toca depois do toque, com botão mostrando estado.

### Stripe: o que faz e o que cobra (capítulo 20)

20. **Poucas decisões repetidas sem exceção:** uma cor de acento, uma família de letra (ou duas bem distintas), espaço generoso entre seções. Teste de contagem antes de liberar tela: sobra uma cor de acento e no máximo duas famílias.
21. **Ousadia em um lugar só.** Na Stripe, o elemento escolhido é a cor de acento. Versão potente: o elemento ousado é levado ao extremo (aurora em tela cheia, título de 10rem a 14rem, painel de 40 números), e tudo em volta permanece quieto.
22. **Herói "premium calma" com aurora só em CSS:** um `conic-gradient` e dois `radial-gradient` sobrepostos, animando apenas `background-position`; `skewY` leve no container com `overflow: hidden`; título em peso 300 a 400; sem canvas, WebGL ou shader. Versão exuberante: acento saturado, gradiente cobrindo 100svh, título em escala de display.
23. **Documentação em duas colunas:** prosa à esquerda, código sobre fundo escuro à direita com abas de linguagem (Node, Python, Ruby), botão copiar, empilha no mobile (prosa primeiro). Fonte monoespaçada aparece porque o produto é código copiável; num produto sem código, sai.
24. **Checkout isolado:** campos hospedados em iframe da Stripe (`@stripe/react-stripe-js`, `loadStripe` uma vez fora do componente, `<Elements>`, um `<PaymentElement>`); `pk_` no front, `sk_` só no servidor; nunca `<input>` próprio para o cartão. Escopo PCI menor depende dos critérios do SAQ A; confirmar com o provedor.
25. **Botão diz o que acontece:** "Pagar R$ 240" em vez de "Enviar"; a ação mantém o mesmo nome no fluxo inteiro ("Publicar" produz "Publicado").
26. **Prova social só com dado real:** mural de logotipos só com permissão (`permissao: true`), número só vindo de dado auditável, toast de prova social só com endpoint real (count-up por `requestAnimationFrame`).

### Apple: o que faz e o que cobra

27. **Três princípios em ordem:** clareza, deferência (a interface recua, o conteúdo manda), profundidade (camada e movimento comunicam hierarquia).
28. **Escala tipográfica fluida em tokens com `clamp()`:** `--fs-large-title`, `--fs-title`, `--fs-headline`, `--fs-body` (cerca de 17 px), `--fs-footnote`, `--fs-caption`. Tracking negativo (cerca de -0,02em) nos títulos grandes (display) e neutro no corpo (text); `line-height` cerca de 1,05 nos títulos e 1,5 no corpo. Stack começa por `system-ui, -apple-system, "Segoe UI", Roboto, Inter, Arial, sans-serif`; SF Pro é proibida fora do ecossistema Apple. Versão exuberante: máximo do `clamp` do large-title entre 8rem e 14rem.
29. **Imersão pesada tem conta:** a cena de produto que se monta usa centenas de imagens numeradas (cerca de 148 arquivos e 55,8 MB num trecho analisado em 2020), todas baixadas antes de o efeito começar. Entra só quando o produto caro justifica o encantamento e o orçamento de banda permite. Medir: aba de rede, filtro por imagem, recarregar sem cache, somar o total; esse número vira o teto do próximo pedido ao agente.
30. **Um momento orquestrado rende mais que efeitos espalhados.** Seção fixa (sticky) com legendas que se revelam por `animation-timeline: view()` e `animation-range` entry/cover, atrás de `@supports`.
31. **Micro-interações baratas:** hover/focus de card com `translateY(-4px)` e sombra mais suave; botão com `:active` `scale(0.98)`; duração 150 a 250 ms; só `transform`, `box-shadow`, `opacity`.
32. **Troca de tela contínua** com View Transitions (`view-transition-name` na imagem do produto), com detecção de suporte.
33. **Oferta com urgência verdadeira:** prazo no servidor (timestamp do backend), estoque só real, sem cronômetro que reinicia.

### Seis traços que viram tique (chrome de template)

34. Reconheça e remova quando copiados sem função: (1) rótulo em caixa alta e espaçado acima de cada título; (2) metadados unidos por ponto médio; (3) rótulo em caixa alta seguido de traço e fragmento; (4) quase-preto tingido no lugar do preto; (5) fonte monoespaçada em rótulo de dado; (6) seta no fim do botão. Origem mecânica: shadcn/ui como componente padrão dos geradores. Critério: se o traço carrega informação (mono em código copiável), fica; se decora, sai.

### Padrão técnico dos sites de alto acabamento

35. **Cinco denominadores:** (a) pré-render estático servido pela borda, conteúdo visível com JavaScript desligado; (b) fontes servidas pelo próprio domínio com `font-display: swap`, subconjunto de caracteres e `preload` apenas do peso do título, um par display e corpo; (c) paleta em OKLCH como custom properties em `:root`, hover e bordas via `color-mix(in oklch, ...)`, um único acento, neutro quente de fundo e texto quase-preto; (d) tokens nomeados, nenhum valor solto de cor, espaço ou raio nos componentes; (e) movimento contido com `transform`/`opacity`. Metas: conteúdo principal abaixo de 2,5 s, CLS perto de zero.
36. **Auditoria de stack de site de referência:** colete cabeçalhos HTTP (`Server`, `Via`, `x-wf-region`, `CF-Ray`, `X-Amz-Cf-Pop`), caminhos (`/_next/`, `cdn.prod.website-files.com`, `framerusercontent.com`, `images.ctfassets.net`, `cdn.sanity.io`, `a.storyblok.com`, `/wp-content/`, `/cdn-cgi/image/`, `imagedelivery.net`), atributos (`__NEXT_DATA__`, `data-wf-page/site`, `data-framer-*`, `meta generator`), cookies, parâmetro `?dpl_` da Vercel, entrega de fonte e bibliotecas (`gsap`, `lottie`, `rive`, `framer-motion`). Classifique cada campo como evidência ou inferência e a família: construtor, Next.js composável ou artesanal.
37. **Referência real vale mais que ajuste de palavra.** Anexe páginas de bibliotecas públicas de design e premiações do setor; declare direção de arte (acento, duas famílias). Sem isso o padrão puxa para verde escuro, pastel e superfície chapada.

## Stack e bibliotecas

| Pacote npm | Versão e data citadas | Para que serve | Quando usar |
|---|---|---|---|
| `sharp` | 0.35.4 (22/09/2026); Node 20.9 ou mais novo; devDependency | Redimensiona, converte (AVIF/WebP), gera LQIP | Script no build, uma vez por imagem |
| `svgo` | 4.1.0 (24/08/2026); devDependency | Limpa SVG sem mudar o desenho | Todo SVG exportado |
| `next/image` (`next`) | Next.js 16 | Cadeia completa numa linha, `priority`, `placeholder="blur"` | Página Next |
| `satori` + `@vercel/og` | Satori 1.0 | Capa de compartilhamento gerada da marcação | Rota `opengraph-image.tsx` |
| `@resvg/resvg-js` | sem versão | SVG para PNG | Junto do Satori |
| `@huggingface/transformers` (transformers.js) | sem versão; modelos RMBG-1.4, ModNet | Remoção de fundo no navegador (WebGPU, reserva Wasm) | Foto que não sai do aparelho |
| `@mediapipe/tasks-vision` | sem versão | Segmentação de pessoa ao vivo | Câmera |
| `photoswipe` | 5 | Lightbox com pinça | Galeria |
| `react-content-loader` / `react-loading-skeleton` | sem versão | Esqueleto de carregamento | No lugar de spinner |
| `lucide-react` | 1.47.0 (22/09/2026) | Ícones por nome | Única família de ícone |
| `@vidstack/react` | 1.15.6 (tag `next`; a `latest` 0.6.15 é beta antiga de 2024) | Player com HLS, DASH, YouTube | Vídeo em página pública |
| `hls.js` | sem versão | Streaming adaptativo sem interface | Interface própria já existente |
| `video.js` v10 | beta de março de 2026 | Player unificado (Video.js, Plyr, Vidstack, Media Chrome) | Projeto novo após versão final |
| `howler` | 7 kB | Trilha e efeito sonoro | Padrão para som |
| `tone` | sem versão | Síntese musical | Camada generativa |
| `wavesurfer.js` | sem versão | Forma de onda interativa | Podcast, áudio longo |
| `@stripe/react-stripe-js` + `@stripe/stripe-js` | sem versão | Checkout com campos isolados | Pagamento |
| `tailwindcss` | 4 | Tokens e utilitários | Base dos componentes |
| Topaz, Magnific, Squoosh, C2PA | serviços/ferramentas | Ampliar, detalhar, comparar compressão, provar origem | Conforme regras 6, 10, 12 |

## Receitas

Imagem com cadeia completa de formato, tamanhos e reserva de espaço.

```html
<picture>
  <source type="image/avif" srcset="tenis-480.avif 480w, tenis-960.avif 960w" sizes="(max-width: 640px) 100vw, 640px">
  <source type="image/webp" srcset="tenis-480.webp 480w, tenis-960.webp 960w" sizes="(max-width: 640px) 100vw, 640px">
  <img src="tenis-960.jpg"
       srcset="tenis-480.jpg 480w, tenis-960.jpg 960w"
       sizes="(max-width: 640px) 100vw, 640px"
       width="960" height="540"
       alt="Tênis de corrida cinza visto de lado, sobre fundo claro"
       fetchpriority="high">
</picture>
<!-- Abaixo da dobra: loading="lazy" decoding="async" no lugar de fetchpriority. -->
```

Script de build com Sharp: variantes AVIF e placeholder borrado.

```js
import sharp from "sharp";

await sharp("entrada.jpg")
  .resize({ width: 800, withoutEnlargement: true })
  .avif({ quality: 55 })
  .toFile("saida-800.avif");

const lqip = await sharp("entrada.jpg").resize(16).webp({ quality: 20 }).toBuffer();
const lqipDataUrl = `data:image/webp;base64,${lqip.toString("base64")}`;
```

Componente `next/image` com prioridade apenas na imagem principal.

```tsx
import Image from "next/image";

<Image
  src="/heroi.avif"
  alt="Equipe analisando um painel de indicadores em uma reunião"
  width={1200} height={630}
  priority
  placeholder="blur"
  blurDataURL={lqipDataUrl}
  className="h-auto w-full rounded-xl"
/>
```

Capa de compartilhamento gerada por página (Satori via `next/og`), com tipografia grande.

```tsx
// app/artigos/[slug]/opengraph-image.tsx
import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Og({ params }: { params: { slug: string } }) {
  const titulo = await tituloDoArtigo(params.slug);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column",
                    justifyContent: "space-between", padding: 64, background: "#0b1020", color: "#fff" }}>
        <span style={{ fontSize: 28, opacity: 0.8 }}>Brasil GEO</span>
        <span style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>{titulo}</span>
        <span style={{ fontSize: 28, opacity: 0.8 }}>alexandrecaramaschi.com</span>
      </div>
    ),
    { ...size },
  );
}
```

Blob decorativo por código, herdando a cor do tema.

```tsx
export function BlobFundo({ className }: { className?: string }) {
  return (
    <svg role="img" viewBox="0 0 200 200" className={className} xmlns="http://www.w3.org/2000/svg">
      <title>Forma decorativa de fundo</title>
      <path fill="currentColor" transform="translate(100 100)"
        d="M44,-62C56,-52,63,-36,67,-20C71,-4,71,14,64,29C57,44,42,55,25,62C8,69,-11,71,-28,65C-45,59,-60,44,-67,26C-74,8,-72,-13,-63,-29C-54,-45,-38,-55,-21,-63C-4,-71,15,-77,28,-72C41,-67,32,-72,44,-62Z" />
    </svg>
  );
}
```

Ícone por nome e vídeo que não baixa nada antes do toque.

```tsx
import { Play, Pause } from "lucide-react";   // nunca: import * as Icones
<button aria-label={tocando ? "Pausar o vídeo" : "Tocar o vídeo"}>
  {tocando ? <Pause aria-hidden size={20} /> : <Play aria-hidden size={20} />}
</button>
```

```html
<video poster="/demo-poster.avif" preload="none" playsinline controls width="1280" height="720">
  <source src="/demo.webm" type="video/webm">
  <source src="/demo.mp4" type="video/mp4">
  <track kind="captions" src="/demo-pt.vtt" srclang="pt-BR" label="Português" default>
</video>
```

Escala tipográfica fluida estilo Apple, com acento exuberante.

```css
:root {
  --fs-large-title: clamp(3rem, 2rem + 6vw, 11rem);
  --fs-title:       clamp(2rem, 1.4rem + 3vw, 5rem);
  --fs-headline:    clamp(1.25rem, 1.1rem + 0.8vw, 1.75rem);
  --fs-body:        clamp(1rem, 0.96rem + 0.2vw, 1.0625rem); /* cerca de 17px */
  --fs-footnote:    0.8125rem;
  --fs-caption:     0.75rem;
  --accent: oklch(0.68 0.25 285);
  --accent-dark: color-mix(in oklch, var(--accent), black 35%);
}
body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, Inter, Arial, sans-serif; font-size: var(--fs-body); line-height: 1.5; }
.large-title { font-size: var(--fs-large-title); line-height: 1.05; letter-spacing: -0.02em; font-weight: 300; }
```

Herói de aurora só em CSS (anima apenas a posição do fundo).

```css
.hero-aurora {
  position: relative; overflow: hidden; min-height: 100svh;
  transform: skewY(-3deg);
  background:
    radial-gradient(60% 50% at 20% 30%, color-mix(in oklch, var(--accent), white 20%), transparent 70%),
    radial-gradient(50% 60% at 80% 70%, var(--accent-dark), transparent 70%),
    conic-gradient(from 210deg at 50% 50%, var(--accent), var(--accent-dark), var(--accent));
  background-size: 140% 140%, 140% 140%, 100% 100%;
  animation: aurora 18s ease-in-out infinite alternate;
}
@keyframes aurora { to { background-position: 100% 100%, 0 0, 0 0; } }
```

Pedido de auditoria de stack de um site de referência: ver Prompts prontos.

## Prompts prontos

Esteira de mídia completa:

```text
Crie a esteira de mídia do projeto (Next.js 16, Tailwind 4, Node 20.9+). Instale como devDependencies sharp@^0.35.4 e svgo@^4.1.0. Em scripts/imagens/otimizar.mjs leia os JPG e PNG de imagens-origem/, gere AVIF (quality 55), WebP e JPEG em 480 e 960 px com withoutEnlargement, mais um LQIP de 16 px em WebP quality 20 como data URL. Processe SVG com svgo preservando viewBox e IDs. Rode no build. Componente de imagem com picture AVIF -> WebP -> JPEG, srcset/sizes, width/height, fetchpriority="high" só no LCP, lazy nas demais. Meta: nenhuma imagem acima de 150 KB no tamanho exibido. No fim, liste o peso total da primeira visita e a origem e licença de cada imagem.
```

Direção visual exuberante com uma ousadia:

```text
Construa a landing de [produto] no padrão técnico das referências de alto padrão, sem clonar nenhum site. Cinco denominadores: pré-render estático na borda; fontes do próprio domínio com font-display swap, subconjunto e preload só do peso do título (um par display e corpo, licenças abertas); paleta em OKLCH em :root com color-mix para hover e bordas, um único acento saturado, neutro quente de fundo; tokens nomeados sem valor solto; movimento por transform e opacity. A ousadia vai num único elemento, levado ao extremo: título em clamp até 12rem sobre aurora CSS em 100svh (conic-gradient + 2 radial-gradient, só background-position animado). O resto da página fica quieto, com espaço generoso entre seções. Meta: conteúdo principal abaixo de 2,5 s, CLS perto de zero. Justifique cada decisão em uma frase.
```

Auditoria de stack de uma referência:

```text
Audite a stack de frontend deste site e devolva um laudo com NÍVEL DE CONFIANÇA por campo, separando evidência direta de inferência. URL: <cole a URL>. Cruze: cabeçalhos HTTP (Server, Via, x-wf-region, CF-Ray, X-Amz-Cf-Pop); caminhos (/_next/, cdn.prod.website-files.com, framerusercontent.com, images.ctfassets.net, cdn.sanity.io, a.storyblok.com, /wp-content/, /cdn-cgi/image/, imagedelivery.net); atributos (__NEXT_DATA__, data-wf-page/site, data-framer-*, meta generator); cookies e ?dpl_; fonte no próprio domínio ou Google Fonts; bibliotecas (gsap, lottie, rive, framer-motion). Classifique framework, CSS, fontes, movimento, hospedagem e conteúdo como EVIDÊNCIA (sinal exato) ou INFERÊNCIA (em que se apoia) e diga a família: construtor, Next.js composável ou artesanal.
```

Limpeza de tiques:

```text
Revise esta página e liste cada ocorrência dos seis traços de chrome de template: rótulo em caixa alta espaçado acima de título, metadados com ponto médio, rótulo em caixa alta com traço e fragmento, quase-preto tingido, fonte monoespaçada em rótulo de dado, seta no fim do botão. Para cada uma, diga se carrega informação (fica) ou só decora (sai) e entregue o diff. Conte também as cores de acento e as famílias de letra em uso (alvo: 1 acento, no máximo 2 famílias) e o peso total das imagens na aba de rede.
```

## Anti-padrões

- JPEG/PNG puro acima de 150 KB; foto de 4,2 MB exibida igual à de 96 KB; `sizes` errado; todas as imagens com prioridade alta.
- Avatar de 80 px ampliado para 800; foto fiel passada pelo Magnific.
- Texto de imagem gerada por modelo em vez de HTML por cima.
- Capa de compartilhamento desenhada página a página.
- Tag `video` crua com `controls`; arquivo de vídeo baixando antes do clique; áudio que toca sozinho.
- Coleção de ícones inteira importada; mistura de famílias de ícone; cor fixa dentro do SVG.
- Várias cores de acento e três ou mais famílias de letra; duas ousadias competindo.
- Fade e slide em cada seção e hover em cada cartão como assinatura de máquina.
- Seis traços de chrome de template (caixa alta espaçada, ponto médio, mono decorativa, seta no botão) copiados sem função.
- Cena de 148 arquivos e 55 MB em página sem orçamento de banda que a justifique.
- Copiar fonte, ícone, render ou marca de terceiro; SF Pro fora do ecossistema Apple.
- Prova social ou urgência fabricada (logo sem permissão, cronômetro que reinicia, número de exemplo).
- Input próprio para número de cartão em vez de campos isolados.
- Número de cores e fontes sem contagem; token de cor solto em componente.

## Referências

- https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images
- https://svgo.dev/docs/introduction/
- https://sharp.pixelplumbing.com/
- https://squoosh.app/
- https://docs.stripe.com/js/including
- https://docs.stripe.com/security/guide
- https://www.pcisecuritystandards.org/faqs/1438/
- https://vidstack.io/docs/player
- Lei 9.610/1998 (portal do Planalto), citada para autoria de imagem gerada por modelo.
- Jurn van Wissen, CSS-Tricks, engenharia reversa da página dos AirPods Pro (2020).
- Skill frontend-design, repositório anthropics/skills, `skills/frontend-design/SKILL.md`, commit 41bbe19 (03/09/2026).
