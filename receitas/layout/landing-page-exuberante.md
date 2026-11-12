# Receita de landing page exuberante: seções em ordem, CTAs, prova, FAQ com schema e botão fixo no celular
Fonte: pesquisa do geo-orchestrator (Perplexity, 12/11/2026) sobre landing pages, persuasão e conversão; regras e números em `orientacoes/layout/42-landing-pages-persuasao-e-conversao.md`. Código de decisão em `src/algoritmos/layout/conversao.mjs`.

O esqueleto abaixo é o de um trial de SaaS no nível "produto" vindo de anúncio (`landingAnatomy({ oferta: 'trial-saas', consciencia: 'produto', canal: 'anuncio' })`): herói, demonstração, prova, condições do teste, FAQ e CTA final, com três CTAs do mesmo destino e a barra fixa no celular. Troque as seções pela sequência que a função devolver para outra oferta. Todo texto entre colchetes vem de `writingBrief`, `headlineVariants`, `ctaLabel` e `microcopySet` (`src/algoritmos/direcao/escrita.mjs`); as variáveis `--cor-*` vêm de `vividPaletteToCss(vividPalette(...))` e a escala `--texto-*` de `displayScaleToCss(displayScale(...))`.

## 1. Tokens e base em Tailwind 4

```css
@import "tailwindcss";

@theme {
  /* saída de vividPaletteToCss e displayScaleToCss; cor-cta é o acento de maior contraste (ctaPlan) */
  --color-superficie: oklch(0.16 0.02 285);
  --color-texto: oklch(0.96 0.01 285);
  --color-cta: oklch(0.78 0.17 150);
  --color-sobre-cta: #111111;
  --color-destaque: oklch(0.72 0.19 330);
  --text-hero: clamp(2.5rem, 1.2rem + 7vw, 10.5rem);
  --text-h2: clamp(1.75rem, 1rem + 3vw, 3.5rem);
  --ease-clique: cubic-bezier(.2, .8, .2, 1);
}

@layer base {
  html { scroll-behavior: smooth; scroll-padding-block-start: 4.5rem; }
  body { background: var(--color-superficie); color: var(--color-texto); }
}

@layer components {
  .cta {
    display: inline-flex; align-items: center; justify-content: center; gap: .5rem;
    min-block-size: 3.25rem; padding: .75rem 1.5rem; border-radius: .75rem;
    background: var(--color-cta); color: var(--color-sobre-cta);
    font-size: 1.0625rem; font-weight: 700;
    transition: transform 150ms var(--ease-clique), filter 150ms;
  }
  .cta:active { transform: scale(.98); }
  .cta[data-estado="carregando"] { min-inline-size: 11rem; }
  .cta-sec { background: transparent; color: var(--color-texto); border: 1.5px solid color-mix(in oklch, var(--color-texto) 40%, transparent); }
  @media (hover: hover) { .cta:hover { filter: brightness(1.08); } }
}
```

## 2. Esqueleto HTML na ordem da anatomia

Três CTAs (herói, depois da prova, fechamento), mesmo destino `#comecar`, mesma cor e mesmo rótulo; o secundário do herói é contorno. A prova rápida vem logo abaixo do CTA. A barra fixa só existe no celular.

```html
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>[Promessa em até 60 caracteres] | [Marca]</title>
  <meta name="description" content="[Resposta direta de 150 caracteres: o que é, para quem, resultado]">
  <link rel="preload" as="image" href="/img/heroi.avif" fetchpriority="high">
</head>
<body class="font-sans antialiased">

  <!-- 1. Herói: H1, subheadline, CTA, microcopy, secundário, prova rápida, mídia (heroSpec) -->
  <header class="mx-auto grid max-w-7xl gap-10 px-4 pt-6 pb-16 lg:grid-cols-2 lg:items-center lg:px-8 lg:pt-16">
    <div>
      <h1 class="text-(length:--text-hero) leading-[0.95] font-extrabold tracking-tight text-balance">[H1 de headlineVariants]</h1>
      <p class="mt-6 max-w-xl text-lg lg:text-xl text-pretty">[Subheadline de 1 a 2 frases: mecanismo ou complemento]</p>
      <div class="mt-8 flex flex-col gap-3 sm:flex-row">
        <a href="#comecar" class="cta w-full sm:w-auto" data-cta="heroi">[Iniciar meu teste grátis]</a>
        <a href="#demo" class="cta cta-sec w-full sm:w-auto" data-cta="heroi-secundario">[Ver demonstração]</a>
      </div>
      <p class="mt-3 text-sm opacity-80">[14 dias, sem cartão. Cobrança só se você continuar.]</p>
      <ul class="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 opacity-80">
        <li><img src="/logos/a.svg" alt="[Empresa A]" width="96" height="28" loading="lazy"></li>
        <li><img src="/logos/b.svg" alt="[Empresa B]" width="96" height="28" loading="lazy"></li>
        <li><img src="/logos/c.svg" alt="[Empresa C]" width="96" height="28" loading="lazy"></li>
      </ul>
    </div>
    <img src="/img/heroi.avif" alt="[Captura real do produto]" width="1280" height="960" fetchpriority="high" class="w-full rounded-2xl shadow-2xl">
  </header>

  <main>
    <!-- 2. Demonstração e benefícios: uma demo principal, até 3 benefícios -->
    <section id="demo" class="mx-auto max-w-7xl px-4 py-20 lg:px-8">
      <h2 class="text-(length:--text-h2) font-bold text-balance">[Título que nomeia a tarefa resolvida]</h2>
      <div class="mt-10 grid gap-8 lg:grid-cols-3">
        <article class="rounded-2xl border border-white/10 p-6"><h3 class="text-xl font-semibold">[Benefício 1]</h3><p class="mt-2 opacity-85">[Uma frase com resultado]</p></article>
        <article class="rounded-2xl border border-white/10 p-6"><h3 class="text-xl font-semibold">[Benefício 2]</h3><p class="mt-2 opacity-85">[Uma frase com resultado]</p></article>
        <article class="rounded-2xl border border-white/10 p-6"><h3 class="text-xl font-semibold">[Benefício 3]</h3><p class="mt-2 opacity-85">[Uma frase com resultado]</p></article>
      </div>
    </section>

    <!-- 3. Prova: números com unidade, fonte e período; depoimento identificado; CTA repetido -->
    <section id="prova" class="mx-auto max-w-7xl px-4 py-20 lg:px-8">
      <dl class="grid gap-6 sm:grid-cols-3">
        <div><dt class="text-sm opacity-70">[Equipes ativas, jan/2026]</dt><dd class="text-5xl font-extrabold">[12 mil]</dd></div>
        <div><dt class="text-sm opacity-70">[Nota média, 1.240 avaliações em [origem]]</dt><dd class="text-5xl font-extrabold">[4,8]</dd></div>
        <div><dt class="text-sm opacity-70">[Tempo até a primeira tarefa]</dt><dd class="text-5xl font-extrabold">[5 min]</dd></div>
      </dl>
      <figure class="mt-12 max-w-3xl rounded-2xl border border-white/10 p-8">
        <blockquote class="text-xl text-pretty">"[Citação fiel que responde a uma objeção específica]"</blockquote>
        <figcaption class="mt-4 text-sm opacity-80">[Nome], [função], [empresa] · [resultado: 30 horas por mês]</figcaption>
      </figure>
      <div class="mt-10"><a href="#comecar" class="cta" data-cta="meio">[Iniciar meu teste grátis]</a></div>
    </section>

    <!-- 4. Condições do teste: duração, cartão, cobrança posterior -->
    <section class="mx-auto max-w-4xl px-4 py-16 lg:px-8">
      <h2 class="text-2xl font-bold">[Como o teste funciona]</h2>
      <ul class="mt-6 grid gap-3 sm:grid-cols-3">
        <li class="rounded-xl bg-white/5 p-4">[14 dias de acesso completo]</li>
        <li class="rounded-xl bg-white/5 p-4">[Sem cartão para começar]</li>
        <li class="rounded-xl bg-white/5 p-4">[Cancele em um clique antes da cobrança]</li>
      </ul>
    </section>

    <!-- 5. FAQ: 4 a 6 perguntas reais, depois da oferta e antes do CTA final -->
    <section id="faq" class="mx-auto max-w-3xl px-4 py-20 lg:px-8">
      <h2 class="text-(length:--text-h2) font-bold">[Perguntas frequentes]</h2>
      <div class="mt-8 divide-y divide-white/10">
        <details class="py-4" open><summary class="cursor-pointer text-lg font-semibold">[Quanto custa depois do teste?]</summary><p class="mt-2 opacity-85">[Resposta curta com preço, renovação e link para o detalhe.]</p></details>
        <details class="py-4"><summary class="cursor-pointer text-lg font-semibold">[Preciso informar cartão?]</summary><p class="mt-2 opacity-85">[Resposta curta.]</p></details>
        <details class="py-4"><summary class="cursor-pointer text-lg font-semibold">[Como cancelo?]</summary><p class="mt-2 opacity-85">[Resposta curta.]</p></details>
        <details class="py-4"><summary class="cursor-pointer text-lg font-semibold">[Funciona com as ferramentas que já uso?]</summary><p class="mt-2 opacity-85">[Resposta curta.]</p></details>
      </div>
    </section>

    <!-- 6. CTA final: título que retoma a promessa, reforço, o mesmo CTA -->
    <section id="comecar" class="mx-auto max-w-3xl px-4 py-24 text-center lg:px-8">
      <h2 class="text-(length:--text-h2) font-extrabold text-balance">[Título que retoma a promessa]</h2>
      <p class="mt-4 text-lg opacity-85">[Uma frase de reforço]</p>
      <form class="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row" action="/api/lead" method="post">
        <input id="email" name="email" type="email" required autocomplete="email" placeholder="[seu@trabalho.com]"
               class="min-h-13 w-full rounded-xl border border-white/20 bg-transparent px-4">
        <button type="submit" class="cta" data-cta="final">[Iniciar meu teste grátis]</button>
      </form>
      <p class="mt-3 text-sm opacity-80">[14 dias, sem cartão. Cobrança só se você continuar.]</p>
    </section>
  </main>

  <!-- Barra fixa no celular: aparece quando o CTA do herói sai da tela, some quando o final entra -->
  <div id="barra-fixa" class="fixed inset-x-0 bottom-0 z-40 hidden items-center justify-between gap-3 border-t border-white/10 bg-(--color-superficie)/95 px-4 py-3 backdrop-blur lg:hidden" data-oculta="true">
    <div><p class="text-sm opacity-80">[Teste grátis por 14 dias]</p><p class="font-bold">[R$ 0 hoje]</p></div>
    <a href="#comecar" class="cta" data-cta="barra-fixa">[Iniciar teste]</a>
  </div>

  <!-- Schema.org FAQPage gerado das mesmas perguntas e respostas da tela -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      { "@type": "Question", "name": "[Quanto custa depois do teste?]",
        "acceptedAnswer": { "@type": "Answer", "text": "[Mesma resposta curta da tela.]" } },
      { "@type": "Question", "name": "[Preciso informar cartão?]",
        "acceptedAnswer": { "@type": "Answer", "text": "[Mesma resposta curta da tela.]" } },
      { "@type": "Question", "name": "[Como cancelo?]",
        "acceptedAnswer": { "@type": "Answer", "text": "[Mesma resposta curta da tela.]" } },
      { "@type": "Question", "name": "[Funciona com as ferramentas que já uso?]",
        "acceptedAnswer": { "@type": "Answer", "text": "[Mesma resposta curta da tela.]" } }
    ]
  }
  </script>
</body>
</html>
```

## 3. Barra fixa: aparece e some pelo CTA

Sem biblioteca. A barra mostra quando o CTA do herói está fora da tela e esconde quando o formulário final aparece. O espaço do rodapé é reservado para a barra não cobrir o conteúdo.

```js
const heroi = document.querySelector('[data-cta="heroi"]');
const final = document.querySelector('#comecar');
const barra = document.querySelector('#barra-fixa');
const estado = { heroi: true, final: false };
const aplicar = () => {
  const mostrar = !estado.heroi && !estado.final;
  barra.dataset.oculta = String(!mostrar);
  barra.classList.toggle('hidden', !mostrar);
  barra.classList.toggle('flex', mostrar);
};
new IntersectionObserver(([e]) => { estado.heroi = e.isIntersecting; aplicar(); }).observe(heroi);
new IntersectionObserver(([e]) => { estado.final = e.isIntersecting; aplicar(); }, { threshold: 0.2 }).observe(final);
document.body.style.paddingBlockEnd = 'env(safe-area-inset-bottom)';
```

Medir: o evento de cada CTA (`data-cta`) vai ao analytics junto com início e conclusão do envio, para comparar herói, meio, final e barra por visitante, não só por clique.

## 4. Prompt completo para o agente montar a landing

Cole no começo da tarefa. Ele usa `landingAnatomy` e `writingBrief` e devolve a página, a descrição para auditoria e a nota.

```
Você é diretor de conversão e dev front-end sênior de peças expressivas.

Tarefa: montar a landing page de [oferta: lead-magnet | trial-saas | curso | servico | ecommerce]
de [marca], para [leitor], no nível de consciência [inconsciente | problema | solucao | produto |
mais-consciente], vindo de [anuncio | organico | social | email | whatsapp].

Passo 1, estrutura. Rode landingAnatomy({ oferta, consciencia, canal }) de
src/algoritmos/layout/conversao.mjs. Use a sequência de seções, o alvo de palavras, os pontos de
CTA e o "precisa ter" de cada seção exatamente como a função devolver.

Passo 2, texto. Rode writingBrief({ genero, leitor, promessa, conclusao, provas, canal }) com genero 'heroi'
(H1), 'subtitulo', 'secao' (cada seção), 'botao' e 'depoimento', e headlineVariants({ promessa, prova, leitor }) de src/algoritmos/direcao/escrita.mjs. Escolha 1
variante de H1 e escreva as seções seguindo o brief; rótulos de botão por ctaLabel e microcopy por
microcopySet. Sem preâmbulo, sem frase-cola, sem "clique aqui". Texto em pt-BR com acentuação completa.

Passo 3, herói. Siga heroSpec({ oferta, prova, midia }): headline, subheadline, CTA primário,
microcopy, CTA secundário em contorno, prova rápida, mídia real. H1 com displayScale (até 168 px no
desktop e no mínimo 5x o corpo no celular). Imagem do herói sem loading lazy, com fetchpriority alto
e dimensões reservadas.

Passo 4, CTAs. Use ctaPlan({ paginaAltura, telas, oferta, paleta }) com a paleta de vividPalette: um
destino, uma cor (a de maior contraste com a superfície, usada só no CTA) e um rótulo; botão de 48 a
56 px, largura total no celular; barra fixa de 64 a 80 px no celular que aparece quando o CTA do herói
sai da tela e some quando o final entra; scale(.98) em 150 ms ao pressionar, sem animação em laço.

Passo 5, prova e persuasão. Distribua socialProofPlan e persuasionLayer({ oferta }): no máximo 4
gatilhos, 2 visíveis por tela, todos alimentados por dado real que eu informar; sem contador sem fonte.

Passo 6, formulário e preço. Aplique formPlan({ campos, oferta }); WhatsApp como CTA secundário no
Brasil quando fizer sentido. Se houver planos, pricingTable({ planos }): 3 a 4 cartões, um destaque,
toggle mensal e anual com total cobrado, diferença incremental sob o total.

Passo 7, GEO. Resposta direta no topo, H2 em forma de pergunta onde couber, FAQ de 4 a 6 itens com
JSON-LD FAQPage gerado dos mesmos dados da tela, preço e especificações em HTML, data e fonte nos números.
Confira com geoReadiness.

Passo 8, agradecimento. Descreva a página de agradecimento com postConversion({ oferta }).

Aceite numerado:
1. Seções na ordem da anatomia; um CTA visível no herói em 390 x 844 e em 1440 x 900.
2. 3 CTAs com o mesmo destino, cor e rótulo (2 em lead magnet e e-commerce), mais a barra fixa no celular.
3. LCP até 2,5 s, INP até 200 ms e CLS até 0,1 no percentil 75; imagens em AVIF ou WebP no tamanho exibido.
4. conversionAudit(descrição da página) com pontuação por eixo; liste as sugestões de prioridade alta e aplique-as.
5. Entregue o diff, a descrição usada na auditoria e capturas a 390 e a 1440 px.

Proibido: três botões preenchidos na mesma tela, carrossel automático de depoimentos, contador que
reinicia, preço "de" nunca praticado, número sem fonte, mídia pesada no git, caminho de máquina no texto.
Armadilha: copiar a sequência de outra oferta; otimizar o eixo que já está em 100.
```
