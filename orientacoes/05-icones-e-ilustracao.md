# Ícones, ilustração e identidade visual

Fonte: curso Frontends com Vibecoding, capítulo 9 (revisão de 26/10/2026).

## Essência

Um ícone de uma família ao lado de uma engrenagem de outra família denuncia, em três segundos de olhar, um site montado às pressas. A identidade visual exuberante nasce de três peças próprias: uma família de ícones pintada por token (valor de cor guardado com nome, como a etiqueta na lata de tinta), uma ilustração na paleta exata da marca e a fonte servida do próprio site. Ícone se pede com quatro amarras: família, tamanho em pixels, espessura do traço e cor por token. Ilustração vem de catálogo aberto antes de vir de encomenda, e o SVG sob medida entra quando o catálogo fica a dois tons da paleta. Imagem gerada por modelo entra para explorar e para o primeiro rascunho, e só sobe com o selo de procedência conferido.

A versão potente desta orientação: ícones grandes e saturados como peça de composição (60 a 160 px em hero, estado vazio e cartões de destaque), traço desenhado em animação de entrada, gradiente de marca aplicado por token e ilustração que ocupa a tela inteira, sempre da mesma família e da mesma paleta.

## Regras de construção

1. Uma família de ícones por projeto. Troque de família só por identidade, e troque inteira (Phosphor, Heroicons, Tabler, Material Symbols, Radix Icons, Iconoir, Remix Icon, Hugeicons). Misturar famílias produz traço e proporção diferentes na mesma barra.
2. Padrão para projeto novo: Lucide (1.0 estável desde junho de 2026, mais de 1.600 ícones, grade de 24 por 24, traço de 2, licença ISC). O Iconify (mais de 200 conjuntos) entra só para o símbolo que a família não tem, um por vez, com a mesma espessura de traço. Se a falta virar uma dúzia de símbolos, troque a família inteira.
3. Cor por token ou por `currentColor` (cor herdada do texto ao redor, que resolve passar do mouse e desabilitado sem variável extra). Nunca hexadecimal fixo: `#1a1a1a` cravado vira preto sobre preto no tema escuro.
4. Peça o ícone com as quatro amarras num pedido só: família, tamanho em px, espessura do traço, cor por token. Pedido um a um, em conversas separadas, é o jeito mais fácil de o traço variar sem ninguém perceber.
5. Espessura por função, não por gosto do dia: um peso para navegação, outro para ação, outro para destaque, mantidos na tela inteira. A grade de 24 por 24 aceita traço 1, 2 ou 3; fixe uma escala (por exemplo 1,5 em interface densa, 1,75 padrão, 2 em destaque, 3 em ícone-herói).
6. Tamanhos em escala fixa: 16, 20, 24 para interface; 32, 48 para cartões; 64 a 160 para hero e estado vazio (versão exuberante). O ícone de 20 px fica centrado num alvo de toque de 44 px; aumentar a área clicável não aumenta o desenho.
7. Phosphor entrega seis pesos na mesma família: use um peso para navegação, filtros e ações, e guarde o preenchido para o item selecionado. Misturar pesos faz uma ação parecer mais importante sem ninguém ter decidido isso.
8. Tabler cobre painel e interface de trabalho com milhares de símbolos: contorno para um estado e preenchimento para outro, desde que a regra valha na tela inteira. Ter milhares de símbolos decide nada; decida qual ação cada símbolo representa.
9. Iconify chamado só pelo nome (`mdi:home`) busca o desenho em `api.iconify.design` a cada visitante. Registre no build com `addIcon` ou `addCollection` (a partir de um pacote `@iconify-json/...`) ou importe de `@iconify/react/offline`. Resultado: zero chamada a terceiro. Em teste, corte a rede e percorra todos os estados, inclusive o menu que só abre no primeiro clique.
10. Ícone ao lado de texto leva `aria-hidden`; ícone sozinho exige `aria-label` no botão. O rótulo é mecânica do botão: sem ele o controle não tem nome para teste automatizado.
11. Logotipo de marca de terceiros vem do Simple Icons (identificar integração), ao lado do nome escrito, com tamanho e espaçamento iguais para nenhuma marca dominar a composição. Logotipo mexido ou dentro de selo sugere apoio inexistente. Logotipo do próprio cliente entra como SVG local ou componente, nunca por biblioteca de terceiro.
12. Ilustração em ordem de busca: catálogo CC0, depois catálogo com atribuição, depois proibições do catálogo (logotipo e revenda são as mais comuns). Guarde o link da licença junto do arquivo, porque a retirada de imagem chega meses depois.
13. Catálogos de cena e personagem: unDraw (cor personalizável), Storyset (estilos Rafiki, Bro, Amico, Pana), Humaaans, Open Peeps, Open Doodles, DrawKit, Blush, ManyPixels Gallery, Ouch!, SVG Repo, Openclipart, Wikimedia Commons, Pixabay. Para uma série de telas, fique no mesmo conjunto de estilos: misturar estilos confunde.
14. Hierarquia de papéis em cena de personagens se faz por posição e por rótulo, nunca por aparência ou cor de roupa. Cena cheia de detalhe disputa atenção com a instrução e vence; reduza a ilustração e veja se ainda explica.
15. Avatar sem foto de terceiro: DiceBear (`createAvatar`, semente fixa devolve sempre o mesmo boneco) ou Boring Avatars. Gere em build ou localmente; nunca mande nome ou endereço de pessoa real a serviço de fora. O código e o estilo de arte do DiceBear têm licenças diferentes.
16. Fundo e padrão têm gerador próprio: Haikei e BGJar (SVG generativo), Hero Patterns e Pattern Monster (padrão repetido), Shape Divider (divisa entre seções). Exporte em SVG, ponha atrás do conteúdo com espaço livre para o título. Foto vem de Unsplash e Pexels.
17. Movimento de ilustração: LottieFiles (catálogo e editor), Rive (peça interativa), SVGator (anima SVG sem código). Só entra com função, pelo teste da aula de animação.
18. Estado vazio e cena sob medida: SVG inline, cor por variável em cada caminho (`fill="var(--marca)"`), sem atributo `fill` fixo no elemento (ele impede a herança e a cor esperada não chega), com `role="img"` e `<title>` que descreve a cena.
19. SVG baixado de acervo misto é texto e pode trazer script, referência externa e atributo de evento (`onload=`). Antes de incorporar, deixe só o desenho (`<path>`) e o `<title>`; o `<script>`, o `href` externo e o `onload` saem.
20. Limpeza de SVG no build com SVGO (4.1.0): várias passadas (`multipass`), precisão de duas casas e `viewBox` preservado. O preset padrão da linha 4 não inclui mais `removeViewBox`, então o SVG minificado continua escalando.
21. Fonte da marca: variável, servida pelo Fontsource com `font-display: swap`, sem chamada ao Google Fonts. Sem `swap` o texto fica invisível enquanto a fonte carrega, e em celular fraco isso dura segundos. Para imagem de compartilhamento, o Satori só aceita `.ttf` (woff não serve).
22. Imagem de compartilhamento (Open Graph) dinâmica: rota `/og` com `@vercel/og` no edge, 1200 por 630, título pela query string com tamanho limitado, layout só em flexbox (Satori só entende flex), fundo na cor da marca, domínio no rodapé.
23. Imagem gerada por modelo: critério de 2026 é SVG limpo, consistência de estilo entre as peças do mesmo conjunto e licença comercial clara (Adobe Firefly, Iconify AI, SVGMaker têm esse perfil). Os termos variam por plano: leia antes de publicar. Obra gerada sem autoria humana não tem dono claro no Brasil (vácuo da Lei 9.610); a titularidade varia por plataforma (OpenAI, Midjourney, Firefly).
24. Procedência por C2PA (Content Credentials, o selo gravado no arquivo, como a nota fiscal da imagem): adote na geração e verifique antes de publicar. Sem selo ou sem licença comercial, a peça não sobe.
25. Arte própria sem licença de terceiro: skills `canvas-design` (pôster estático) e `algorithmic-art` (arte generativa em p5.js, cuja versão 2.0 vira padrão do editor após agosto de 2026) do repositório `anthropics/skills`. Servem à capa de campanha e de relatório.
26. Mídia em lote: imagem em WebP ou AVIF no tamanho exibido, JPEG ou PNG puro acima de 150 KB é sinal de falta de `<picture>`, mídia pesada (acima de 5 MB) fora do git.
27. Mesmo arquivo, dois destinos: embutido na página pronta costuma estar coberto pela licença; repassado solto (botão de baixar a arte, material bruto, revenda) sai do combinado. Guarde comprovante e origem.
28. A ficha da imagem acompanha a imagem: origem e autor, licença do arquivo, alterações registradas. Mudou cor ou forma de um arquivo CC BY-SA (OpenMoji)? Registre a mudança e os termos da adaptação.

## Stack e bibliotecas

| Pacote npm | Versão e data citadas | Para que serve | Quando usar |
|---|---|---|---|
| `lucide-react` | 1.47.0 (17/09/2026), ISC, React 16.5 a 19 | Ícone como componente SVG com `size`, `strokeWidth`, `color` | Todo ícone de interface em projeto novo |
| `lucide` (sprite) | sprite gerado no build, `/assets/lucide-sprite-<hash>.svg` | Ícone em site estático por `<use>` | Páginas sem React |
| `@iconify/react` | 6.0.2 (15/09/2025), MIT | Símbolo de qualquer dos mais de 200 conjuntos | Só o símbolo que a família não tem |
| `iconify-icon` | 3.0.3, web component `<iconify-icon>` | Iconify sem React | Site estático; registrar o conjunto antes de gravar o atributo `icon` |
| `@iconify-json/simple-icons` (exemplo) | pacote de dados por conjunto | Dados para `addCollection` no build | Evitar chamada a `api.iconify.design` |
| `@phosphor-icons/core` (Phosphor) | seis pesos | Família alternativa com peso ajustável | Identidade que pede variação de presença |
| Tabler Icons | milhares de símbolos | Família alternativa para painel | Interface de trabalho densa |
| `simple-icons` | SVGs de marca | Logotipo de integração | Página de integrações |
| `@vercel/og` | edge runtime | Imagem de compartilhamento dinâmica | Rota `src/app/og/route.tsx` |
| `svgo` | 4.1.0 (24/08/2026), MIT, Node 16+ | Limpar e minificar SVG | Build, com `multipass` e precisão 2 |
| `sharp` | 0.35.4 (22/09/2026), Apache-2.0, Node 20.9+ | Variantes AVIF e WebP em 640, 1280, 1920 | Foto, capa e ilustração raster própria |
| `@fontsource-variable/*` | fonte variável | Fonte da marca servida do próprio site | Sempre, com `font-display: swap` |
| `@dicebear/core` + estilo | `createAvatar` | Avatar por semente | Registro de exemplo e diretório de equipe |
| p5.js | 2.0 (padrão do editor após ago/2026) | Arte generativa | Capa de campanha, fundo único |
| Lottie, Rive, SVGator | serviços e runtimes | Ilustração animada | Só com função clara |

Onde buscar cada peça visual: ícone de interface em Lucide; símbolo faltante em Iconify; cena e personagem em unDraw, Storyset, Humaaans, Open Peeps, Open Doodles, DrawKit, Blush, Ouch!, SVG Repo; avatar em DiceBear e Boring Avatars; fundo em Haikei, BGJar, Hero Patterns, Pattern Monster, Shape Divider; rascunho por IA em Firefly, Iconify AI, SVGMaker; arte própria nas skills `canvas-design` e `algorithmic-art`.

Licença em uma linha por fonte: Lucide ISC (com avisos MIT nas peças derivadas do Feather, preserve-os); unDraw licença própria (sem redistribuir o catálogo nem treinar IA); Open Peeps, Humaaans e Openclipart CC0; OpenMoji CC BY-SA 4.0; Storyset exige atribuição no plano gratuito; Blush depende de coleção e plano.

## Receitas

Ícone da barra pintado por token, com `currentColor` e traço fixo (contexto: React, família Lucide).

```tsx
import { Bell, Settings, User } from "lucide-react";

export function BarraIcones() {
  return (
    <nav className="flex gap-2 text-[--accent]">
      {[Bell, Settings, User].map((Icon, i) => (
        <button key={i} className="grid size-11 place-items-center rounded-xl hover:bg-white/10" aria-label={["Notificações","Configurações","Perfil"][i]}>
          <Icon size={20} strokeWidth={1.75} color="currentColor" aria-hidden />
        </button>
      ))}
    </nav>
  );
}
```

Iconify registrado no build, sem chamada de rede (contexto: símbolo que a família não tem).

```tsx
import { Icon, addIcon, addCollection } from "@iconify/react";
import simpleIcons from "@iconify-json/simple-icons/icons.json";

addCollection(simpleIcons);                 // conjunto inteiro, vindo do pacote
addIcon("meu:selo", { body: '<path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z" fill="none" stroke="currentColor" stroke-width="1.75"/>', width: 24, height: 24 });

<Icon icon="simple-icons:github" width={20} height={20} />
```

Iconify em site estático: registrar o conjunto antes de gravar o atributo `icon` (o elemento que já nasce com `icon="..."` pede o desenho à API no mesmo instante).

```html
<script src="/assets/vendor/iconify-icon/3.0.3/iconify-icon.min.js" defer></script>
```

Ícone-herói que se desenha na entrada (versão exuberante, SVG com `pathLength="1"`).

```css
.heroi-icone path {
  stroke: var(--accent);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  fill: none;
  stroke-dasharray: 1;
  animation: desenha 1.6s ease-out .3s 1 both;
}
@keyframes desenha { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
```

Estado vazio em SVG inline com cor por variável (contexto: tela sem dado, a primeira que todo cliente novo vê).

```html
<svg viewBox="0 0 160 120" role="img" aria-labelledby="vazio-t">
  <title id="vazio-t">Nenhum treino cadastrado</title>
  <path d="M20 90 L80 20 L140 90 Z" fill="var(--marca-suave)" stroke="var(--marca)" stroke-width="2"/>
  <circle cx="120" cy="30" r="12" fill="var(--marca)"/>
</svg>
```

Pintura do SVG por token no CSS (contexto: o desenho herda a cor da marca nos dois temas).

```css
.ilustracao { color: var(--marca); }
.ilustracao .corpo   { fill: var(--marca-suave); stroke: currentColor; }
.ilustracao .destaque { fill: currentColor; }
```

Script de SVGO em múltiplas passadas, de `src/assets/icons` para `public/icons`.

```js
// scripts/svgo.mjs
import { optimize } from "svgo";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

for (const f of readdirSync("src/assets/icons").filter(n => n.endsWith(".svg"))) {
  const { data } = optimize(readFileSync(`src/assets/icons/${f}`, "utf8"), {
    multipass: true,
    floatPrecision: 2,
    plugins: [{ name: "preset-default", params: { overrides: { removeViewBox: false } } }],
  });
  writeFileSync(`public/icons/${f}`, data);
}
```

Rota de imagem de compartilhamento (contexto: Next.js App Router, edge).

```tsx
// src/app/og/route.tsx
import { ImageResponse } from "next/og"; // ou @vercel/og
export const runtime = "edge";

export async function GET(req: Request) {
  const t = (new URL(req.url).searchParams.get("title") ?? "Título padrão").slice(0, 90);
  const fonte = await fetch(new URL("./Fonte.ttf", import.meta.url)).then(r => r.arrayBuffer());
  return new ImageResponse(
    (<div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 1200, height: 630, padding: 72, background: "#0b1020", color: "#fff" }}>
      <div style={{ display: "flex", fontSize: 84, fontWeight: 800 }}>{t}</div>
      <div style={{ display: "flex", fontSize: 32, opacity: .7 }}>dominio.com.br</div>
    </div>),
    { width: 1200, height: 630, fonts: [{ name: "Marca", data: fonte, style: "normal" }] }
  );
}
```

Fonte da marca sem Google Fonts.

```css
@import "@fontsource-variable/inter";   /* ou @fontsource-variable/<sua-fonte> */
:root { --font-marca: "Inter Variable", system-ui, sans-serif; }
@font-face { font-display: swap; }       /* o Fontsource já entrega swap; mantenha */
```

## Prompts prontos

Linguagem de ícones numa frase só.

```
Neste projeto Next.js 16 com React 19 e Tailwind CSS 4, crie a barra do cabeçalho com seis botões: busca, notificações, configurações, perfil, sair e um símbolo que o Lucide não tem (registre-o no build com addIcon do Iconify, sem nenhuma chamada a api.iconify.design). As quatro amarras valem para os seis juntos: família Lucide (lucide-react ^1.47.0), 20 px dentro de um alvo de 44 px, strokeWidth 1,75 e cor por currentColor herdada do token --accent. Entregue também a variante hero com ícones de 96 px, strokeWidth 2 e traço que se desenha na entrada (stroke-dasharray com pathLength 1). Mostre o diff de cada arquivo e confirme, na aba Rede, que nenhuma chamada a terceiro sai da página.
```

Estado vazio e ilustração por token.

```
Crie o estado vazio "Nenhum treino" como SVG inline sob medida, em viewBox 0 0 320 240, com cada caminho pintado por variável (fill="var(--marca)", sem nenhum fill hexadecimal fixo no elemento), cena que ocupa o painel inteiro, role="img" e <title> descrevendo a cena. Use gradiente de marca por token e um botão de ação principal grande abaixo. Se faltar uma peça, busque primeiro em catálogo CC0 (Open Peeps, Humaaans, Openclipart), limpe o SVG (sem script, href externo ou onload) e guarde o link da licença num comentário no topo do arquivo.
```

Rota de compartilhamento e otimização.

```
Crie src/app/og/route.tsx com @vercel/og no edge runtime: 1200x630, título vindo de ?title= (padrão se ausente, máximo 90 caracteres), layout só em flexbox, fundo na cor da marca, título gigante e domínio no rodapé, fonte .ttf carregada por fetch. Em seguida adicione scripts/svgo.mjs com multipass, floatPrecision 2 e viewBox preservado, lendo de src/assets/icons e gravando em public/icons. Mostre como apontar og:image para a rota em generateMetadata.
```

Imagem gerada por modelo com procedência.

```
Gere o conjunto de ilustrações da página de planos (6 peças, mesma paleta e mesmo traço, saída em SVG limpo quando possível). Antes de publicar cada peça, verifique o selo C2PA (Content Credentials) e registre numa ficha: origem, ferramenta e plano, licença comercial, alterações. Peça sem selo ou sem licença comercial não entra na página; liste as que ficaram de fora.
```

## Anti-padrões

- Dois conjuntos de ícones na mesma barra, ou ícone de peso diferente por tela.
- Hexadecimal fixo no ícone ou no `fill` do SVG: some no tema escuro e impede a herança de cor.
- Ícones pedidos um a um em conversas separadas, sem as quatro amarras.
- Iconify chamado só pelo nome em página pública: requisição a terceiro por visitante, e o ícone falha sem rede.
- Instalar Iconify "para ter opções" quando um ou dois símbolos faltam.
- Ícone pequeno resolvido com ícone maior em vez de área clicável maior.
- Catálogo misturado: cada cena de um estilo, uma família de personagens por página.
- Cena de ilustração com detalhe demais, disputando atenção com a instrução.
- Baixar SVG de acervo e incorporar sem limpar script, referência externa e atributo de evento.
- Oferecer um botão de baixar a arte do pacote (muda a finalidade da licença).
- Logotipo de terceiro editado, recolorido ou dentro de selo.
- Imagem gerada publicada sem selo C2PA e sem licença comercial do plano.
- Fonte via Google Fonts sem `swap`, ou fonte woff no Satori.
- Foto de 4,2 MB onde 96 KB bastam; JPEG ou PNG puro acima de 150 KB sem `<picture>`.
- Emoji de sistema como ícone: muda de aparência por aparelho e quebra a família visual.

## Referências

- https://lucide.dev/
- https://lucide.dev/guide/react
- https://github.com/phosphor-icons/core
- https://tabler.io/icons
- https://github.com/iconify/iconify
- https://iconify.design/docs/icon-components/react/
- https://github.com/simple-icons/simple-icons
- https://undraw.co/license
- https://www.openpeeps.com/
- https://www.humaaans.com/
- https://storyset.com/faqs
- https://www.dicebear.com/licenses/
- https://www.svgrepo.com/page/licensing/
- https://github.com/hfg-gmuend/openmoji
- https://www.opendoodles.com/
- https://www.manypixels.co/gallery
- https://www.drawkit.com/license
- https://docs.blush.design/
- https://haikei.app/pricing/
- https://openclipart.org/faq
- https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia
- https://pixabay.com/service/license-summary/
- https://www.npmjs.com/package/lucide-react
- https://www.npmjs.com/package/@iconify/react
- https://www.npmjs.com/package/svgo
- https://www.npmjs.com/package/sharp
- https://svgo.dev
- https://sharp.pixelplumbing.com
