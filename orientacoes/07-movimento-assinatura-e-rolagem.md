# Movimento, assinatura e rolagem

Fonte: curso Frontends com Vibecoding, capítulos 12 e 14 (revisão de 26/10/2026).

## Essência

Movimento com presença nasce de duas camadas. A primeira é funcional e cobre toda a página: botão que afunda, item que desliza para dentro da lista, painel que vem da direita, número que rola dígito a dígito. A segunda é a assinatura: um único momento de movimento memorável, no herói, executado em escala máxima (cena de shader, rolagem coreografada, produto que se monta). Todo movimento passa pelo teste de utilidade e fica no degrau mais barato da escada: CSS puro, recurso nativo do navegador, Motion, GSAP. Profundidade (camadas, paralaxe, planos de vídeo) é a forma de dar volume à assinatura sem pagar peso de biblioteca. O custo de velocidade é medido com Lighthouse antes e depois da cena, e a cena é regulada até a nota voltar ao patamar anterior.

## Regras de construção

1. **Teste de utilidade, critério único.** O movimento entra se ajuda quem usa a tela a entender o que acabou de acontecer. Três casos passam: retorno de ação (botão que afunda), transição de estado (item que desliza ao entrar na lista) e orientação espacial (painel que vem da direita e mostra de onde veio). Reprovam: texto que aparece letra por letra, elemento que gira sem motivo e animação que segura o conteúdo até terminar.
2. **Escada de custo, quatro degraus, sempre de baixo para cima.** (1) CSS puro: `transition` e `@keyframes`, peso zero. (2) Nativo do navegador: `dialog`, `popover`, `@starting-style`, scroll-driven animations, View Transitions, Web Animations API, peso zero. (3) Motion (pacote `motion`), um arquivo a mais. (4) GSAP com ScrollTrigger e SplitText, linha do tempo longa amarrada à rolagem. Só sobe de degrau quando o inferior falha naquela tela.
3. **Três sinais autorizam o degrau 3 (Motion):** gesto que herda a velocidade do dedo, mola física, várias entradas coordenadas. Sem um desses, fica em CSS.
4. **Degrau 4 (GSAP) exige:** linha do tempo com cinco ou mais peças amarradas à rolagem, ou animação que é o próprio produto (narrativa, demonstração, corrida de tokens). GSAP é gratuito desde abril de 2025, então o custo é tempo de estudo e peso do pacote.
5. **Uma assinatura por página, no herói.** Uma cena que se mexe atrás do texto, e o resto da página responde a ação da pessoa (abrir, expandir, confirmar). Duas cenas dividem a atenção e dobram o custo. Versão exuberante: a assinatura ocupa o herói inteiro (100svh), com cor de acento da marca vinda do DESIGN.md, tipografia de display gigante por cima e profundidade em camadas.
6. **Padrão genérico a evitar:** toda seção entra com fade e slide de 20 px, mesma curva, mesmo tempo, cartões acendendo a 0,1 s de escalonamento sem ação da pessoa, hover de cor em todo cartão. É a assinatura de página feita por máquina. Escalonamento é aceitável quando coordena uma lista que acabou de ser criada por uma ação.
7. **Anime só `transform` e `opacity`** (compostos na GPU). Nunca `width`, `height`, `top`, `margin`, que forçam refazer o layout. Exceção medida: `background-position` em gradiente de fundo.
8. **Durações e curvas funcionais:** hover e foco 150 a 250 ms com `ease-out`; entrada de bloco 240 ms (`translateY(12px)` para `none`); `:active` com `scale(0.98)`; hover de cartão `translateY(-4px)` com sombra mais suave. Para gesto e mola, Motion com `type: "spring"`, rigidez e amortecimento ajustáveis.
9. **Estado base visível.** O `opacity: 0` mora dentro do `@keyframes`, nunca na classe. Se o script falhar, o conteúdo continua na tela. Antes de aprovar, abra a seção com o JavaScript desligado e confira que tudo aparece.
10. **Scroll-driven animations atrás de `@supports (animation-timeline: view())`.** O Firefox ainda não executa (Limited Availability). Sem o teste, a barra fica parada no zero e a pessoa acha que a página quebrou. Gotcha do WebKit: `animation-timeline` vem DEPOIS do shorthand `animation`.
11. **View Transitions:** troca dentro do mesmo documento é Baseline newly available desde outubro de 2025 (Firefox 144) e roda nos três navegadores principais; entre documentos (`@view-transition { navigation: auto; }`) ainda não é Baseline, então a navegação precisa funcionar sem o efeito. Detecte com `if (!document.startViewTransition) { atualizar(); return; }`. Dê o mesmo `view-transition-name` ao elemento herói nas duas telas (foto da vitrine que continua no detalhe).
12. **Alterações de altura e entrada/saída suaves sem biblioteca:** `@starting-style` descreve o estado de partida do elemento que acaba de aparecer (aviso, menu, toast); o navegador passa a animar altura de bloco que abre (sanfona, detalhamento de pedido) em duas linhas. Onde falta o recurso, o bloco abre na hora, inteiro.
13. **Número que muda ao vivo usa `@number-flow/react`** (dígito a dígito, direção certa). Número que muda uma vez por página fica em contador CSS. Em painel de dados, o movimento acompanha cada mudança do dado.
14. **Sticky scrub (produto que se monta ao rolar).** Wrapper alto cria a pista, `<canvas>` em `position: sticky; top: 0`. Pré-carregue TODOS os frames (`new Image()` + `decode()`) antes de habilitar o efeito, com poster estático enquanto carrega; fração de scroll mapeia o índice do frame; desenhe sempre dentro de `requestAnimationFrame`; listener `{ passive: true }`; `fetchpriority="high"` só no poster. Orçamento de referência da Apple: cerca de 148 arquivos e 55,8 MB só naquela cena (AirPods Pro, 2020). Versão exuberante: use quando o produto é o herói; limite os frames ao necessário (WebP/AVIF no tamanho exibido) e meça o peso total na aba de rede.
15. **Profundidade em camadas.** Cenário, objetos, pessoa em primeiro plano; planos com velocidades diferentes de rolagem criam paralaxe. Camadas de partida: fundo a 0,2x a 0,4x da rolagem, meio a 0,6x, primeiro plano a 1x a 1,2x (valores recomendados, não do curso). Implementar com scroll-driven animations (`animation-timeline: view()`, `translate` com amplitudes diferentes por camada) ou GSAP ScrollTrigger com `scrub`. Sombra e desfoque crescem com a distância da camada.
16. **Vídeo montado por planos.** O modelo monta em vez de inventar imagem: percorre o bruto, escolhe tomadas, puxa a marca existente e devolve o corte. Teste citado: mais de 150 GB de material de evento viraram um corte de um minuto sincronizado com a música em cerca de 35 minutos. Falha registrada: endereço escrito errado na tela, por isso revise nome, endereço, telefone, preço e data no vídeo final.
17. **Briefing de vídeo/página com referência real.** Anexe três referências reais do ramo do cliente (imagens, não frases) de bibliotecas públicas de design e premiações do setor. Peça quatro planos e dois ou três movimentos com propósito. Declare uma cor de destaque e no máximo duas famílias de letra; sem isso o modelo repete verde escuro, tons pastel e superfícies chapadas.
18. **Separe as tomadas boas antes de pedir o corte** e escreva a ordem que se quer ver na tela. Compare primeiro rascunho e entrega aprovada como resultados distintos, com mesmo pedido, mesmas referências, mesmos critérios, registrando tempo até a versão discutível e trabalho até a aprovação.
19. **Cena de shader (Unicorn Studio) com botões de custo:** `data-us-production="true"` sempre; `data-us-lazyload="true"` só abaixo da dobra (herói fica sem); `data-us-scale` entre 0,5 e 0,75 para cena suave e 0,25 para fundo de herói; `data-us-dpi` 1 (teto 1,5); `data-us-fps` 30 (60 só para mouse e movimento rápido); rótulo curto no contêiner; menos de dez cenas por página (navegadores param em cerca de 16 contextos WebGL). Efeitos mais caros: forma 3D, rastro de mouse, bloom, godrays, bokeh.
20. **Medir a cena.** Caso do curso: fundo animado no herói derrubou o Lighthouse para 94 (computador) e 91 (celular); com cena só na página inicial, escala 0,25, carregamento adiado e produção ligada, voltou a 100 e 99. Rode Lighthouse no computador e no celular com a cena ligada e desligada; as duas notas voltam ao patamar anterior, senão corte uma camada de efeito ou baixe escala e dpi.
21. **Imagem estática de reserva** (poster `.webp`) entra no lugar da cena quando WebGL falha ou o celular não aguenta o quadro. Mesma informação, parada.
22. **Efeitos de celebração:** `canvas-confetti` (6 kB) para compra e conquista, uma vez por evento. `tsparticles` só se o fundo animado é parte do produto.
23. **Cursor customizado** só em vitrine, nunca em página de pagamento (esconde o que é clicável).
24. **Limpeza.** Cancele animações, observadores e instâncias (`kill()`, `destroy()`, `unobserve()`) ao desmontar a tela. Em Motion e React, chave estável no item.
25. **Vídeo de fundo decorativo:** sem som, sem controles, `muted`, `playsinline`, `poster` leve; o poster cobre o primeiro quadro até o vídeo carregar. Vídeo é peça de montagem: gerado por Remotion, servido por player (ver arquivo de mídia).
26. **Fim do Sora 2:** a API de vídeos da OpenAI e os modelos Sora 2 foram encerrados em 24/09/2026. O GPT-6 Astra não gera vídeo; ele dirige ferramentas de edição. Verifique modelo, editor e serviço de geração separadamente.

## Stack e bibliotecas

| Pacote npm | Versão e data citadas | Para que serve | Quando usar |
|---|---|---|---|
| `motion` (import de `motion/react`) | 13.1 no capítulo; 13.4.1 conferida em 22/09/2026 | Animação declarativa em React: `motion.div`, `initial/animate/whileHover/whileTap`, arrastar com inércia, mola, entradas coordenadas. Absorveu Popmotion e Motion One | Degrau 3: gesto com velocidade, mola, sequência. Não instalar `framer-motion` (nome antigo) |
| `gsap` (+ `gsap/ScrollTrigger`, SplitText) | 3.15.0, instalado em 25/09/2026; gratuito desde abril de 2025 | Timelines, `scrub`, `pin`, texto dividido | Degrau 4: linha do tempo longa amarrada à rolagem |
| `@number-flow/react` | 0.6.2 (22/09/2026), faixa `^0.6.2` | Número animado dígito a dígito | KPI ao vivo em painel |
| `lenis` | citado sem versão (nicho) | Rolagem suave | Narrativa por rolagem com GSAP; casar com `ScrollTrigger.update` |
| `scrollama` | citado sem versão | Passos de narrativa por rolagem (gráfico muda enquanto o texto desce) | Reportagem interativa |
| `animejs` (Anime.js) | 4.5 | Física leve, sequências, SVG | Nicho; exemplo de outra geração da biblioteca falha antes de mover algo |
| `react-spring` | 10 | Mola física | Cartão que balança ao ser solto |
| `@rive-app/react-canvas` (Rive) | versão não citada | Personagem animado com máquina de estados, `.riv` menor que Lottie | Mascote que reage a foco, acerto, erro |
| `lottie-web` | versão não citada | Animação JSON exportada do After Effects | Ilustração curta (confirmação de cadastro) |
| `theatre` (Theatre.js) | citado sem versão | Sequenciador visual de linha do tempo | Cena montada com editor |
| `canvas-confetti` | 6 kB | Celebração | Compra, conquista |
| `tsparticles`, `party.js` | citados sem versão | Partículas de fundo; efeito preso a elemento | Quando é parte do produto |
| `remotion` | 4.0 (licença muda na v5; ler antes) | Vídeo em React com Studio, keyframes e editor de easing | Vídeo em série a partir de dados |
| `@motion-canvas/core` | 3.x | Vídeo em TypeScript puro, sem React | Explicação animada |
| `revideo` | sem versão | Terceira opção de vídeo por código | Quando os dois anteriores não servem |
| `p5` | 2.0 (padrão do editor após agosto de 2026) | Canvas criativo, arte generativa | Revisar material feito para 1.x |
| `roughjs` | sem versão | Estética de desenho à mão | Rascunho, gráfico de caderno |
| `pixi.js` | v8 | WebGL para milhares de peças em alta taxa | Jogo, partícula, visualização |
| Unicorn Studio (embed `unicornStudio.umd.js`) | plano pago US$ 14/mês anual; lib cerca de 50 kB | Cena de shader com mais de 75 efeitos, agente de shader por texto | Assinatura do herói |
| `lucide-react` | 1.47.0 (22/09/2026) | Ícones por nome | Importar um a um |
| Nativos | Baseline / Limited | CSS scroll-driven, View Transitions, `@starting-style`, WAAPI, IntersectionObserver | Degrau 2 |

Nichos de comunidade citados: Framer Marketplace (peças prontas de rolagem suave e revelação de texto) e 21st.dev (categoria que mais cresce: heróis animados).

## Receitas

Degrau 1: hover e entrada de bloco em CSS puro, com estado base visível.

```css
.cartao {
  opacity: 1;
  transform: none;
  transition: transform 200ms ease-out, opacity 200ms ease-out;
}
.cartao:hover,
.cartao:focus-visible { transform: translateY(-4px); }

.cartao.entrando { animation: subir 240ms ease-out both; }
@keyframes subir {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: none; }
}
```

Degrau 2: indicador que cresce ao entrar na área visível (scroll-driven, sem script) e barra de progresso da página.

```css
@supports (animation-timeline: view()) {
  .barra-indicador {
    transform-origin: left;
    animation: crescer linear both;
    animation-timeline: view();          /* depois do shorthand */
    animation-range: entry 0% cover 40%;
  }
  .progresso-pagina {
    position: fixed; inset: 0 0 auto 0; height: 4px;
    transform-origin: left;
    background: var(--accent);
    animation: crescer linear both;
    animation-timeline: scroll(root);
  }
}
@keyframes crescer { from { transform: scaleX(0); } to { transform: scaleX(1); } }
```

Degrau 2: paralaxe em camadas só com CSS (amplitudes diferentes por camada; valores de partida).

```css
@supports (animation-timeline: view()) {
  .camada { animation: deriva linear both; animation-timeline: view(); animation-range: cover; }
  .camada.fundo   { --dy: 8vh;  }
  .camada.meio    { --dy: 18vh; }
  .camada.frente  { --dy: 32vh; }
}
@keyframes deriva {
  from { transform: translateY(calc(var(--dy) * -1)); }
  to   { transform: translateY(var(--dy)); }
}
```

Degrau 2: seção cinematográfica, visual fixo enquanto as legendas se revelam; sem suporte, tudo visível.

```css
.cena { display: grid; grid-template-columns: 1fr 1fr; }
.cena .visual { position: sticky; top: 0; height: 100svh; }
.cena .legenda { min-height: 100svh; }
@supports (animation-timeline: view()) {
  .cena .legenda {
    animation: revela linear both;
    animation-timeline: view();
    animation-range: entry 10% cover 40%;
  }
}
@keyframes revela { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: none; } }
```

Aviso e bloco que abrem com `@starting-style` (onde falta o recurso, aparece direto).

```css
.toast { opacity: 1; transform: none; transition: opacity 240ms, transform 240ms, display 240ms allow-discrete; }
@starting-style { .toast { opacity: 0; transform: translateY(12px); } }
details::details-content { transition: block-size 240ms, content-visibility 240ms allow-discrete; block-size: 0; overflow: clip; }
details[open]::details-content { block-size: auto; }
```

Degrau 2: View Transitions com desligamento automático.

```ts
function irParaDetalhe(atualizar: () => void) {
  if (!document.startViewTransition) { atualizar(); return; }
  document.startViewTransition(() => atualizar());
}
// CSS: .foto-produto { view-transition-name: foto-produto; }
// Entre páginas: @view-transition { navigation: auto; }
```

Degrau 2: IntersectionObserver para iniciar demonstração na hora certa (figura visível no estado inicial).

```js
const obs = new IntersectionObserver((entradas) => {
  for (const e of entradas) {
    if (!e.isIntersecting) continue;
    e.target.classList.add("entrando");
    obs.unobserve(e.target);              // apresentação acontece uma vez
  }
}, { threshold: 0.25 });
document.querySelectorAll(".cartao").forEach((el) => obs.observe(el));
```

Degrau 3: Motion, cartão com entrada, hover e mola.

```tsx
"use client";
import { motion } from "motion/react";

export function CartaoPlano({ titulo }: { titulo: string }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="rounded-xl border p-6"
    >
      <h3>{titulo}</h3>
    </motion.article>
  );
}
```

Degrau 3: mola ajustável e cartão arrastável que continua na velocidade do dedo.

```tsx
<motion.button whileTap={{ scale: 0.94 }}
  transition={{ type: "spring", stiffness: 400, damping: 22 }}>Confirmar</motion.button>

<motion.div drag dragMomentum dragElastic={0.2}
  dragTransition={{ bounceStiffness: 300, bounceDamping: 20 }} />
```

Degrau 3: número animado em painel.

```tsx
import NumberFlow from "@number-flow/react";
<NumberFlow value={faturamento} locales="pt-BR"
  format={{ style: "currency", currency: "BRL" }} />
```

Degrau 4: GSAP, linha do tempo amarrada à rolagem, com pin (versão exuberante) e verificação de movimento.

```js
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const linha = gsap.timeline({
  scrollTrigger: {
    trigger: ".secao-cena",
    start: "top 80%",
    end: "bottom 40%",   // com pin: end: "+=300%", pin: true
    scrub: true,         // o progresso segue a rolagem
  },
});
linha
  .to(".cena-titulo",  { y: -20, opacity: 1, duration: 0.4 })
  .to(".cena-produto", { scale: 1.05, duration: 0.6 }, "<0.1")
  .to(".cena-legenda", { opacity: 1, duration: 0.4 });
```

Degrau 4 com rolagem suave: Lenis alimentando o ScrollTrigger (padrão de integração dos dois pacotes).

```js
import Lenis from "lenis";
const lenis = new Lenis();
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
```

Sticky scrub com canvas (produto que se monta).

```tsx
// frames pré-carregados e decodificados antes de ligar o efeito
useEffect(() => {
  const imgs = urls.map((u) => { const i = new Image(); i.src = u; return i; });
  Promise.all(imgs.map((i) => i.decode())).then(() => setPronto(true));
}, [urls]);

useEffect(() => {
  if (!pronto) return;
  let raf = 0;
  const onScroll = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = pista.current!.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      ctx.drawImage(imgs[Math.round(p * (imgs.length - 1))], 0, 0);
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  return () => removeEventListener("scroll", onScroll);
}, [pronto]);
```

Cena de shader no herói com custo regulado e reserva estática.

```html
<div id="hero-cena"
  data-us-project="seu-id-de-projeto"
  data-us-lazyload="true"
  data-us-production="true"
  data-us-scale="0.5"
  data-us-dpi="1"
  data-us-fps="30"
  data-us-arialabel="Onda de vinho tinto em movimento lento sobre o fundo do herói">
  <img class="hero-reserva" src="/img/hero-vinho.webp" alt="Taça de vinho tinto sobre a mesa da adega">
</div>
<script src="/js/unicornStudio.umd.js" defer></script>
<style>
  #hero-cena .hero-reserva { display: none; }
</style>
```

Vídeo por código com Remotion (composição de quatro planos, estrutura de partida).

```tsx
import { AbsoluteFill, Sequence, useCurrentFrame, interpolate } from "remotion";

const Plano = ({ texto }: { texto: string }) => {
  const f = useCurrentFrame();
  const y = interpolate(f, [0, 20], [40, 0], { extrapolateRight: "clamp" });
  const o = interpolate(f, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
    <h1 style={{ fontSize: 160, transform: `translateY(${y}px)`, opacity: o }}>{texto}</h1>
  </AbsoluteFill>;
};

export const Video = () => (
  <>
    <Sequence from={0}   durationInFrames={90}><Plano texto="Plano 1" /></Sequence>
    <Sequence from={90}  durationInFrames={90}><Plano texto="Plano 2" /></Sequence>
    <Sequence from={180} durationInFrames={90}><Plano texto="Plano 3" /></Sequence>
    <Sequence from={270} durationInFrames={90}><Plano texto="Plano 4" /></Sequence>
  </>
);
```

Rive e Lottie (reação a evento; mensagem escrita em HTML comum).

```tsx
import { useRive, useStateMachineInput } from "@rive-app/react-canvas";
const { rive, RiveComponent } = useRive({ src: "/mascote.riv", stateMachines: "form", autoplay: true });
const enviado = useStateMachineInput(rive, "form", "enviado");
// ao concluir o envio: enviado && (enviado.value = true)
```

```js
import lottie from "lottie-web";
const anim = lottie.loadAnimation({ container: el, renderer: "svg", loop: false, autoplay: true, animationData });
// ao desmontar: anim.destroy();
```

Web Animations API: destaque cancelável.

```js
const a = el.animate([{ outline: "0 solid var(--accent)" }, { outline: "6px solid transparent" }], { duration: 600 });
// outra seleção antes do fim: a.cancel();
```

## Prompts prontos

Assinatura exuberante no herói:

```text
Construa o herói desta página com UMA assinatura de movimento em tela cheia (100svh), exuberante e de marca própria.
- Cena: shader do Unicorn Studio (ou aurora CSS com conic-gradient + dois radial-gradient animando só background-position), na cor de acento do DESIGN.md.
- Profundidade em 4 camadas (fundo, meio, objeto, título) com paralaxe por scroll-driven animations (animation-timeline: view(), amplitudes diferentes por camada), tudo atrás de @supports.
- Título de display gigante (clamp até 12rem) cruzando as camadas.
- Parâmetros de custo: production true, scale 0.5, dpi 1, fps 30, lazyload false no herói.
- Reserva: imagem .webp estática para quando não há WebGL.
Fora do herói, movimento só em resposta a ação (abrir, expandir, confirmar). Justifique cada escolha em uma frase e liste o peso na aba de rede e as notas de Lighthouse com a cena ligada e desligada.
```

Narrativa por rolagem coreografada:

```text
Crie uma seção de narrativa por rolagem com GSAP + ScrollTrigger (gsap 3.15): trigger ".secao-cena", pin true, scrub true, end "+=300%", timeline com 5 ou mais peças (título, produto com scale, três legendas, número com @number-flow/react). Rolagem suave com Lenis ligado ao ScrollTrigger.update. Estado base visível, limpeza com kill() ao desmontar, e @supports/matchMedia com a mesma informação parada para quem pediu menos movimento. Anime apenas transform e opacity.
```

Movimento funcional completo em React:

```text
Anime o painel com a escada de custo. Comece em CSS puro (transition no hover/foco, @keyframes de entrada 240ms). Use Motion (motion/react) só nos três sinais: cartão arrastável que mantém a velocidade do gesto, botão com mola (stiffness 400, damping 22) e quatro cartões em sequência. Use @number-flow/react nos KPI. Troca de tela com document.startViewTransition e view-transition-name na imagem do produto. Estado base visível em toda entrada. Liste o que conferir na aba de rede.
```

Vídeo montado por planos com alternativa estática:

```text
Monte um vídeo de 4 planos e 2 a 3 movimentos com propósito (sem enfeite solto sobre a imagem principal) para [marca/produto]. Referências: 3 imagens reais do ramo anexadas. Cor de destaque [hex]; no máximo duas famílias de letra. Tomadas aprovadas, na ordem: [lista]. Entregue o roteiro por plano (duração, enquadramento, movimento), o código Remotion 4.0 (Sequence, interpolate) e o poster estático. Marque em lista separada todo texto de contato na tela (nome, endereço, telefone, preço, data) para revisão humana.
```

## Anti-padrões

- Fade e slide de 20 px em toda seção, mesma curva e tempo; cartões acendendo a 0,1 s sem ação; botão que não muda ao clique.
- Duas ou três cenas WebGL na mesma página, escala 1 e 60 fps; cena com `dpi` 2 (custa quatro vezes mais que 1).
- `opacity: 0` na classe base: falha de script apaga o conteúdo.
- `motion.div` em tudo, inclusive no que nunca anima: painéis longos ficam lentos ao rolar.
- Scroll-driven sem `@supports`: barra parada no zero no Firefox.
- `import * as Icones from "lucide-react"`: arrasta a coleção inteira.
- Texto que aparece letra por letra, giro sem motivo, animação que segura o conteúdo.
- Biblioteca de animação instalada por hábito, sem um dos sinais de subida de degrau.
- `animation-duration` zerado em tudo: quebra código que espera o evento de fim.
- Quadro de animação como única memória do que a pessoa fez (a seleção mora no estado do programa e em texto).
- Animar `width`, `top`, `margin`.
- Cursor customizado em página de pagamento.
- Vídeo de agente sem revisão humana nos campos de contato.
- Dependência do Sora 2 / Videos API (encerrados em 24/09/2026).
- Esperar que o modelo varie sozinho: modelos ajustados por preferência humana reduzem a variedade do conteúdo (Padmakumar e He, ICLR, 2024); declare cor de acento, duas famílias de letra e referências.

## Referências

- https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API
- https://motion.dev/docs
- https://motion.dev/docs/react
- https://gsap.com/docs/v3/
- https://animejs.com/documentation/
- https://rive.app/docs/runtimes/web/web-js
- https://github.com/airbnb/lottie-web
- https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@keyframes
- https://developers.openai.com/api/docs/deprecations#2026-03-24-sora-2-video-generation-models-and-videos-api
- https://developers.openai.com/api/docs/models/gpt-6-astra
- https://vidstack.io/docs/player
- https://number-flow.barvian.me
