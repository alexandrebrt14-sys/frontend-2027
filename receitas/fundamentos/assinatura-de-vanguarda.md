# Assinatura de vanguarda: código de cada técnica

Receitas do guia 44 (`orientacoes/fundamentos/44-assinatura-pelas-referencias-de-vanguarda.md`). Cada bloco traz a versão exuberante e a reserva no mesmo lugar. O que já estava no guia 07 (Lenis com ScrollTrigger, GSAP com pin, View Transitions, Rive, seção cinematográfica com sticky) não se repete aqui.

## Cena WebGL fixa que reage ao ponteiro (ogl, cerca de 40 linhas)

```html
<div class="cena" data-cena>
  <img class="cena-reserva" src="/img/hero.webp" alt="" width="1600" height="900">
  <canvas class="cena-canvas" aria-hidden="true"></canvas>
</div>
<style>
  .cena { position: fixed; inset: 0; z-index: -1; }
  .cena-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: none; }
  .cena.ligada .cena-canvas { display: block; }
  .cena.ligada .cena-reserva { display: none; }
  .cena-reserva { width: 100%; height: 100%; object-fit: cover; }
</style>
<script type="module">
  import { Renderer, Program, Mesh, Triangle } from 'https://cdn.jsdelivr.net/npm/ogl@1.0.11/src/index.js';
  const raiz = document.querySelector('[data-cena]');
  const canvas = raiz.querySelector('canvas');
  let gl;
  try { gl = new Renderer({ canvas, dpr: 1, alpha: true }).gl; } catch { /* fica a reserva */ }
  if (gl) {
    const renderer = gl.renderer;
    const programa = new Program(gl, {
      vertex: `attribute vec2 position; varying vec2 vUv; void main(){ vUv = position * .5 + .5; gl_Position = vec4(position, 0., 1.); }`,
      fragment: `precision highp float; varying vec2 vUv; uniform float uTempo; uniform vec2 uPonteiro; uniform float uVelocidade; uniform vec3 uCor;
        void main(){ vec2 p = vUv - uPonteiro; float d = length(p); float onda = sin(d * 18. - uTempo * 2.) * .5 + .5;
        float brilho = smoothstep(.45, 0., d) * (.3 + uVelocidade); gl_FragColor = vec4(uCor * (onda * .25 + brilho), 1.); }`,
      uniforms: { uTempo: { value: 0 }, uPonteiro: { value: [0.5, 0.5] }, uVelocidade: { value: 0 }, uCor: { value: [0.98, 0.2, 0.55] } },
    });
    const malha = new Mesh(gl, { geometry: new Triangle(gl), program: programa });
    const ajustar = () => renderer.setSize(innerWidth, innerHeight);
    addEventListener('resize', ajustar); ajustar();
    let alvo = [0.5, 0.5], velocidade = 0, anterior = [0.5, 0.5];
    addEventListener('pointermove', (e) => { alvo = [e.clientX / innerWidth, 1 - e.clientY / innerHeight]; }, { passive: true });
    const quadro = (t) => {
      const u = programa.uniforms;
      u.uTempo.value = t / 1000;
      u.uPonteiro.value[0] += (alvo[0] - u.uPonteiro.value[0]) * 0.08;
      u.uPonteiro.value[1] += (alvo[1] - u.uPonteiro.value[1]) * 0.08;
      velocidade = Math.hypot(alvo[0] - anterior[0], alvo[1] - anterior[1]) * 20; anterior = [...alvo];
      u.uVelocidade.value += (Math.min(1, velocidade) - u.uVelocidade.value) * 0.1;
      renderer.render({ scene: malha });
      requestAnimationFrame(quadro);
    };
    raiz.classList.add('ligada');
    requestAnimationFrame(quadro);
  }
</script>
```

Regule com `dpr: 1`; a cor vem de `vividPalette`. Lighthouse com a cena ligada e desligada (guia 07, regra 20).

## Tema que muda com a rolagem (scroll-timeline numa propriedade registrada)

```css
@property --luz { syntax: '<number>'; inherits: true; initial-value: 1; }
:root {
  --dia: oklch(97% 0.01 80);
  --noite: oklch(18% 0.02 80);
  --fundo: color-mix(in oklch, var(--noite), var(--dia) calc(var(--luz) * 100%));
  --tinta: color-mix(in oklch, var(--dia), var(--noite) calc(var(--luz) * 100%));
  background: var(--fundo); color: var(--tinta);
  transition: background 400ms, color 400ms;
}
@keyframes anoitecer { from { --luz: 1; } to { --luz: 0; } }
@supports (animation-timeline: scroll()) {
  :root { animation: anoitecer linear both; animation-timeline: scroll(root block); animation-range: 20% 80%; }
}
```

Reserva sem scroll-timeline (troca o tema na metade da página):

```js
if (!CSS.supports('animation-timeline: scroll()')) {
  const meio = document.querySelector('[data-meio]');
  new IntersectionObserver(([e]) => document.documentElement.style.setProperty('--luz', e.isIntersecting || e.boundingClientRect.top < 0 ? '0' : '1'), { threshold: 0 }).observe(meio);
}
```

## Tipografia brutal (herói de uma linha)

```css
.heroi-brutal h1 {
  font-family: var(--fonte-display);
  font-size: clamp(76px, 9vw, 160px);
  line-height: 0.92; letter-spacing: -0.04em; text-transform: uppercase; text-wrap: balance;
  font-variation-settings: 'wght' 800, 'wdth' 110;
}
.heroi-brutal .rotulo { font-family: var(--fonte-mono); font-size: 13px; letter-spacing: 0.04em; }
.heroi-brutal { display: grid; grid-template-columns: repeat(12, 1fr); gap: 0; border-block: 2px solid currentColor; }
```

Só em landing ou vitrine com título de até três palavras; página de leitura usa `displayScale({ tipo: 'leitura' })`.

## Fonte variável em movimento

```css
.nav a { font-variation-settings: 'wght' 450; transition: font-variation-settings 220ms cubic-bezier(0.2, 0, 0, 1); }
.nav a:hover, .nav a:focus-visible { font-variation-settings: 'wght' 750; }

@property --peso { syntax: '<number>'; inherits: false; initial-value: 400; }
@keyframes engrossar { from { --peso: 300; } to { --peso: 800; } }
@supports (animation-timeline: view()) {
  .titulo-vivo { font-variation-settings: 'wght' var(--peso); animation: engrossar linear both; animation-timeline: view(); animation-range: entry 0% cover 40%; }
}
```

Só eixos que a fonte tem: confira com `fontPairing` (Inter Variable: wght e opsz; Newsreader Variable: wght e opsz; Bricolage: wght, wdth e opsz).

## Título revelado por linha (máscara, sem biblioteca)

```html
<h1 class="revela"><span>Telas que</span> <span>impressionam</span> <span>em cinco waves</span></h1>
<style>
  .revela span { display: inline-block; overflow: clip; vertical-align: top; }
  .revela span::before { content: attr(data-t); }
  .revela { opacity: 1; }                      /* estado base visível */
  .revela.entrando span { animation: subir-linha 700ms cubic-bezier(0.2, 0, 0, 1) both; animation-delay: calc(var(--i) * 90ms); }
  @keyframes subir-linha { from { translate: 0 110%; opacity: 0; } to { translate: 0 0; opacity: 1; } }
</style>
<script>
  const h = document.querySelector('.revela');
  h.querySelectorAll('span').forEach((s, i) => s.style.setProperty('--i', i));
  new IntersectionObserver(([e], obs) => { if (e.isIntersecting) { h.classList.add('entrando'); obs.disconnect(); } }, { threshold: 0.3 }).observe(h);
</script>
```

Com GSAP: `SplitText.create('.revela', { type: 'lines', mask: 'lines' })` e `gsap.from(split.lines, { yPercent: 110, stagger: 0.09, duration: 0.7, ease: 'power3.out' })`.

## Seções que encaixam

```css
@media (min-width: 900px) {
  .vitrine { scroll-snap-type: y proximity; }
  .vitrine > section { min-height: 100svh; scroll-snap-align: start; scroll-snap-stop: normal; }
}
```

`proximity`, nunca `mandatory`; só nas seções de uma tela; fora dessa faixa a rolagem é livre.

## Cursor próprio e magnético (só ponteiro fino)

```html
<div class="cursor" aria-hidden="true"></div>
<style>
  @media (pointer: fine) {
    .com-cursor { cursor: none; }
    .cursor { position: fixed; inset: 0 auto auto 0; width: 20px; height: 20px; border-radius: 50%; background: var(--acento); mix-blend-mode: difference; pointer-events: none; z-index: 9999; translate: -50% -50%; transition: width 200ms, height 200ms; }
    .cursor.sobre { width: 56px; height: 56px; }
  }
</style>
<script>
  if (matchMedia('(pointer: fine)').matches) {
    document.documentElement.classList.add('com-cursor');
    const c = document.querySelector('.cursor');
    let x = 0, y = 0, ax = 0, ay = 0, ima = null;
    addEventListener('pointermove', (e) => { ax = e.clientX; ay = e.clientY; }, { passive: true });
    document.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('pointerenter', () => { c.classList.add('sobre'); ima = el; });
      el.addEventListener('pointerleave', () => { c.classList.remove('sobre'); ima = null; el.style.translate = ''; });
    });
    (function quadro() {
      if (ima) { const r = ima.getBoundingClientRect(); ima.style.translate = `${(ax - (r.left + r.width / 2)) * 0.2}px ${(ay - (r.top + r.height / 2)) * 0.2}px`; }
      x += (ax - x) * 0.18; y += (ay - y) * 0.18;
      c.style.transform = `translate(${x}px, ${y}px)`;
      requestAnimationFrame(quadro);
    })();
  }
</script>
```

Nunca em pagamento ou formulário; no toque nada muda.

## Abertura com progresso (só com cena acima de 2 MB, teto de 2,5 s)

```html
<div class="abertura" data-abertura><span class="abertura-n">0</span></div>
<style>
  .abertura { position: fixed; inset: 0; display: grid; place-items: center; background: var(--fundo); z-index: 10000; font: 700 clamp(48px, 10vw, 140px) / 1 var(--fonte-display); transition: opacity 500ms, visibility 500ms; }
  .abertura.pronta { opacity: 0; visibility: hidden; }
</style>
<script>
  const abertura = document.querySelector('[data-abertura]');
  const n = abertura.querySelector('.abertura-n');
  const pesados = ['/cena/modelo.glb', '/cena/textura.ktx2'];
  let recebido = 0, total = 0, mostrado = 0;
  const fim = () => abertura.classList.add('pronta');
  const teto = setTimeout(fim, 2500);
  const pintar = () => { mostrado += (Math.min(100, total ? (recebido / total) * 100 : 0) - mostrado) * 0.15; n.textContent = Math.round(mostrado); if (!abertura.classList.contains('pronta')) requestAnimationFrame(pintar); };
  requestAnimationFrame(pintar);
  Promise.all(pesados.map(async (url) => {
    const r = await fetch(url); total += Number(r.headers.get('content-length') || 0);
    const leitor = r.body.getReader(); const partes = [];
    for (;;) { const { done, value } = await leitor.read(); if (done) break; partes.push(value); recebido += value.length; }
    return new Blob(partes);
  })).then(() => document.fonts.ready).then(() => { clearTimeout(teto); mostrado = 100; fim(); });
</script>
```

## Letreiro contínuo com pausa (e a versão parada)

```html
<div class="letreiro" data-letreiro><ul class="faixa"><li>Linear</li><li>Stripe</li><li>Vercel</li><li>Mercury</li></ul></div>
<style>
  .letreiro { overflow: hidden; mask-image: linear-gradient(90deg, transparent, #000 10% 90%, transparent); }
  .faixa { display: flex; gap: 48px; width: max-content; padding: 0; list-style: none; animation: correr 28s linear infinite; }
  .letreiro:hover .faixa { animation-play-state: paused; }
  @keyframes correr { to { translate: -50% 0; } }
  .letreiro.parado .faixa { animation: none; overflow-x: auto; width: auto; }   /* reserva: host que veta animação sem fim */
</style>
<script>
  const faixa = document.querySelector('[data-letreiro] .faixa');
  faixa.append(...[...faixa.children].map((li) => li.cloneNode(true)));   /* segunda cópia fecha o loop */
</script>
```

## Perspectiva 3D em cartões (tilt até 8 graus)

```css
.pilha { perspective: 1200px; }
.cartao-3d { transform-style: preserve-3d; transition: transform 300ms cubic-bezier(0.2, 0, 0, 1); will-change: auto; }
```

```js
document.querySelectorAll('.cartao-3d').forEach((el) => {
  el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5; el.style.willChange = 'transform'; el.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg) translateZ(12px)`; });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; el.style.willChange = 'auto'; });
});
```

## Máscaras, recortes e misturas

```css
.foto-revela { clip-path: inset(0 100% 0 0); animation: abrir 900ms cubic-bezier(0.2, 0, 0, 1) both; }
@keyframes abrir { to { clip-path: inset(0 0 0 0); } }
@supports (animation-timeline: view()) { .foto-revela { animation-timeline: view(); animation-range: entry 0% cover 30%; } }

.titulo-sobre-video { background: url(/img/poster.webp) center / cover; -webkit-background-clip: text; background-clip: text; color: transparent; }
.vidro { backdrop-filter: blur(18px) saturate(1.4); background: color-mix(in oklch, var(--fundo), transparent 35%); }
@supports not (backdrop-filter: blur(1px)) { .vidro { background: var(--fundo); } }   /* reserva opaca */
```

## Som de interface sintetizado (desligado por padrão)

```html
<button class="som" aria-pressed="false" data-som>Som: desligado</button>
<script>
  let ctx = null, ligado = false;
  const botao = document.querySelector('[data-som]');
  botao.addEventListener('click', () => { ctx ??= new AudioContext(); ligado = !ligado; botao.setAttribute('aria-pressed', String(ligado)); botao.textContent = `Som: ${ligado ? 'ligado' : 'desligado'}`; if (ligado) tocar(880, 0.06); });
  function tocar(freq, dur) {
    if (!ligado || !ctx) return;
    const osc = ctx.createOscillator(); const ganho = ctx.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(freq, ctx.currentTime);
    ganho.gain.setValueAtTime(0.0001, ctx.currentTime); ganho.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.01); ganho.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(ganho).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + dur);
  }
  document.querySelectorAll('button, a').forEach((el) => { el.addEventListener('pointerenter', () => tocar(660, 0.04)); el.addEventListener('click', () => tocar(520, 0.08)); });
</script>
```

## Atalhos de teclado visíveis

```html
<button data-atalho="k">Buscar <kbd>⌘K</kbd></button>
<script>
  const mapa = { k: () => document.querySelector('[data-busca]')?.showModal(), n: () => location.assign('/novo'), '?': () => document.querySelector('[data-atalhos]')?.showModal() };
  addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, [contenteditable]')) return;
    const tecla = e.key.toLowerCase();
    if ((e.metaKey || e.ctrlKey) && tecla === 'k') { e.preventDefault(); mapa.k(); }
    else if (!e.metaKey && !e.ctrlKey && mapa[tecla]) { e.preventDefault(); mapa[tecla](); }
  });
</script>
<style> kbd { font: 500 11px / 1 var(--fonte-mono); padding: 2px 6px; border-radius: 6px; border: 1px solid color-mix(in oklch, currentColor, transparent 70%); } </style>
```

## Vídeo cinematográfico com poster

```html
<video class="heroi-video" autoplay muted loop playsinline preload="metadata" poster="/img/heroi-poster.webp" width="1920" height="1080">
  <source src="https://r2.exemplo.com/heroi.av1.mp4" type="video/mp4; codecs=av01.0.08M.08">
  <source src="https://r2.exemplo.com/heroi.h264.mp4" type="video/mp4">
</video>
<style> .heroi-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; } </style>
```

Fora do git, 6 a 12 s por loop, corte a cada 3 a 5 s (`pacingCheck`), sem som.
