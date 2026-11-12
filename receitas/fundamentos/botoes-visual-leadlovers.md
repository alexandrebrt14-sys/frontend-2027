# Receitas de botões do leadlovers2026: cor, tokens, forma, movimento e tendências
Fonte: guia Botões do leadlovers2026, brasilgeo.ai/leadlovers2026/design/botoes/ (2026), blocos do guia e do CSS e JS das oficinas, literais, salvo onde marcado "extensão". Regras e números em `orientacoes/fundamentos/36-botoes-visual-e-movimento-leadlovers.md`.

Linhas de movimento reduzido, alto contraste forçado e transparência reduzida presentes nos originais foram omitidas dos blocos.

## 1. Tokens em três camadas, estados derivados e reserva

Primitivos, semânticos e componente num só `@layer`; o rótulo sai de `contrast-color()` e o hover, do `color-mix()`.

```css
@layer tokens {
  :root {
    color-scheme: light dark;
    /* primitivos */
    --azul-600: #2563eb;
    --azul-300: #93c5fd;
    --vermelho-700: #b91c1c;
    --vermelho-300: #fca5a5;
    --cinza-900: #111827;
    --cinza-50: #f9fafb;
    /* semânticos */
    --marca: light-dark(var(--azul-600), var(--azul-300));
    --perigo: light-dark(var(--vermelho-700), var(--vermelho-300));
    --pagina: light-dark(var(--cinza-50), var(--cinza-900));
    --tinta: light-dark(var(--cinza-900), var(--cinza-50));
    /* componente */
    --botao-fundo: var(--marca);
    --botao-texto: contrast-color(var(--botao-fundo));
    --botao-borda: var(--botao-fundo);
    --botao-hover: color-mix(in oklab, var(--marca) 86%, black);
    --botao-pressionado: oklch(from var(--marca) calc(l - .1) c h);
    --botao-foco: var(--tinta);
    --botao-desabilitado: color-mix(in oklab, var(--marca) 40%, var(--pagina));
    --botao-perigo: var(--perigo);
  }

  @supports not (color: contrast-color(red)) {
    :root { --botao-texto: light-dark(white, var(--cinza-900)); }
  }
}
```

## 2. Cor de marca nos quatro estados e nos dois temas, em um só `:root`

Saída da oficina de cor: o sinal do escurecimento troca com o tema por `light-dark(black, white)`, e a reserva entra pelo cálculo de qual extremo separa mais (o hex de reserva é calculado; aqui vai o gabarito com `#0f5e7a`).

```css
:root {
  color-scheme: light dark;
  --marca: light-dark(#0f5e7a, #7fd0ea);
  --sobre-marca: contrast-color(var(--marca));
  --marca-hover: color-mix(in oklab, var(--marca) 86%, light-dark(black, white));
  --marca-press: color-mix(in oklab, var(--marca) 74%, light-dark(black, white));
}
/* Reserva para navegadores sem contrast-color(): a cor escolhida pelo cálculo da oficina. */
@supports not (color: contrast-color(red)) {
  :root { --sobre-marca: #ffffff; }
}
.botao { background: var(--marca); color: var(--sobre-marca); }
.botao:hover { background: var(--marca-hover); }
.botao:active { background: var(--marca-press); }
.botao:focus-visible { outline: 3px solid var(--marca); outline-offset: 3px; }
```

## 3. Escurecer a marca só no botão e clarear no escuro (JavaScript da oficina)

Mistura linear com preto até o rótulo separar o bastante; no tema escuro, mistura com branco até a marca se separar do fundo. A razão usa a luminância relativa em sRGB.

```js
const misturar = (a, b, p) => a.map((v, i) => i < 3 ? v * p + b[i] * (1 - p) : 1);
const PRETO = [0, 0, 0, 1], BRANCO = [255, 255, 255, 1], FUNDO_ESCURO = [24, 34, 48, 1];
const canal = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
const contraste = (a, b) => { const la = lum(a), lb = lum(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
// Qualquer cor CSS (oklch, color-mix, hex) vira sRGB pelo canvas:
function rgb(corCss) {
  const c = new OffscreenCanvas(1, 1).getContext("2d");
  c.fillStyle = corCss; c.fillRect(0, 0, 1, 1);
  return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
}
// Tema claro: escurece a marca até o branco separar 4,5:1.
let base = original;
for (let p = 1; p > 0.3 && contraste(BRANCO, base) < 4.5; p -= 0.02) base = misturar(original, PRETO, p);
// Tema escuro: clareia a marca até separar do fundo.
let baseEscura = original;
for (let p = 0; p < 0.9 && contraste(baseEscura, FUNDO_ESCURO) < 4.5; p += 0.05) baseEscura = misturar(original, BRANCO, 1 - p);
// Estados medidos: hover e pressionado no claro misturam com preto (0,86 e 0,74); no escuro, com branco (0,86 e 0,72).
// contraste(rgb("white"), rgb("#3b82f6")) devolve 3,68
```

## 4. Pressão, hover em camada, squircle e entrada de menu

Pressão em 100 ms, hover em 150 ms numa camada `::before`, squircle com reserva e menu que nasce com `@starting-style`.

```css
.botao {
  position: relative;
  isolation: isolate;
  border-radius: var(--raio-m);
  transition: transform 100ms ease-out;
}
@supports (corner-shape: squircle) {
  .botao { corner-shape: squircle; }
}
.botao::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: var(--botao-hover);
  opacity: 0;
  transition: opacity 150ms ease;
}
.botao:hover::before { opacity: 1; }
.botao:active { transform: scale(.97); }

.menu[popover] {
  opacity: 0;
  transform: translateY(-4px);
  transition-property: opacity, transform, overlay, display;
  transition-duration: 180ms;
  transition-behavior: allow-discrete;
}
.menu[popover]:popover-open { opacity: 1; transform: none; }
@starting-style {
  .menu[popover]:popover-open { opacity: 0; transform: translateY(-4px); }
}
```

## 5. Formas por atributo: pílula, reto e squircle com raio maior

Do CSS das oficinas: o raio vive numa variável local; no squircle, o raio sobe de 18 para 28 px quando a propriedade existe.

```css
.btx[data-forma="pilula"]   { --_r: 999px; }
.btx[data-forma="reto"]     { --_r: 2px; }
.btx[data-forma="squircle"] { --_r: 18px; }
@supports (corner-shape: squircle) { .btx[data-forma="squircle"] { --_r: 28px; corner-shape: squircle; } }
```

## 6. Botão base com transições por propriedade (CSS das oficinas)

Transição de cor em 150 ms e de `transform` em 120 ms, tudo por variável de estado.

```css
.btx {
  --_h: 44px; --_px: 18px; --_fs: 16px; --_gap: 8px; --_r: 10px; --_ico: 20px;
  --_bg: var(--btx-brand); --_fg: var(--btx-on-brand); --_bd: var(--btx-brand);
  position: relative;
  display: inline-flex; align-items: center; justify-content: center; gap: var(--_gap);
  min-height: var(--_h); min-width: var(--_h);
  padding: 0 var(--_px);
  border: 1px solid var(--_bd); border-radius: var(--_r);
  background: var(--_bg); color: var(--_fg);
  font: inherit; font-size: var(--_fs); font-weight: 650; line-height: 1.2; letter-spacing: .005em;
  cursor: pointer; user-select: none; touch-action: manipulation;
  transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease, box-shadow 150ms ease, transform 120ms ease;
}
```

## 7. Desabilitado com cores próprias e hover do fantasma e do neutro

Do CSS das oficinas: nada de `opacity` no botão inteiro; cada estado tem a própria mistura.

```css
.btx:disabled, .btx[aria-disabled="true"] {
  --_bg: color-mix(in oklab, var(--btx-ink) 10%, var(--btx-surface));
  --_fg: color-mix(in oklab, var(--btx-ink) 62%, var(--btx-surface));
  --_bd: color-mix(in oklab, var(--btx-ink) 22%, var(--btx-surface));
  box-shadow: none; transform: none; text-decoration: none;
}
.btx[data-v="fantasma"]:hover  { --_bg: color-mix(in oklab, var(--btx-ink) 8%, transparent); --_bd: var(--btx-ink); }
.btx[data-v="neutro"]:hover    { --_bg: color-mix(in oklab, var(--btx-ink) 7%, var(--btx-surface)); }
.btx[data-v="destrutivo"]:hover { --_bg: color-mix(in oklab, var(--btx-danger) 86%, black); --_bd: transparent; }
```

## 8. Vidro com reserva opaca

Fundo opaco primeiro; o vidro só entra onde o navegador filtra o que está atrás.

```css
.bt-vidro {
  background: var(--superficie); /* reserva opaca */
  color: var(--texto);
  border: 1px solid var(--borda);
  border-radius: 999px;
}

@supports (backdrop-filter: blur(1px)) {
  .bt-vidro {
    background: color-mix(in srgb, var(--superficie) 60%, transparent);
    backdrop-filter: blur(12px) saturate(1.4);
  }
}
```

## 9. Vidro em três camadas, tokens por tema (CSS das oficinas)

Preenchimento e linha trocam por tema; o brilho de borda superior e a sombra completam a camada.

```css
body[data-ll-design="botoes"]                      { --btx-glass-bg: rgb(255 255 255 / .55); --btx-glass-line: rgb(255 255 255 / .75); }
:root[data-theme="dark"] body[data-ll-design="botoes"] { --btx-glass-bg: rgb(24 34 48 / .55);    --btx-glass-line: rgb(255 255 255 / .22); }

.btx[data-v="vidro"] {
  --_bg: var(--btx-glass-bg); --_fg: var(--btx-ink); --_bd: var(--btx-glass-line);
  -webkit-backdrop-filter: blur(14px) saturate(160%);
  backdrop-filter: blur(14px) saturate(160%);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .5), var(--btx-shadow);
}
.btx[data-v="vidro"]:hover { --_bg: var(--btx-glass-bg); filter: brightness(1.05); }
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .btx[data-v="vidro"] { --_bg: var(--btx-surface); }
}
/* Sobre cena escura: rótulo claro e preenchimento translúcido branco. */
.btx[data-v="vidro"][data-sobre="escuro"] { --_fg: var(--btx-sobre-cena); --_bg: rgb(255 255 255 / .16); --_bd: rgb(255 255 255 / .55); }
```

## 10. Gradiente vivo com `@property`

A cor do gradiente é registrada como `<color>` e transita no hover; só `background-position` anima, duas passadas ao carregar e uma no hover.

```css
@property --gv-cor {
  syntax: '<color>';
  inherits: false;
  initial-value: transparent;
}

.bt-gradiente {
  --gv-cor: var(--marca);
  color: var(--marca-contraste);
  background: linear-gradient(110deg, var(--gv-cor), var(--marca-2), var(--gv-cor));
  background-size: 200% 100%;
  transition: --gv-cor 0.3s;
  animation: gv-deslize 1.6s ease-in-out 2;   /* duas passadas e para */
}

.bt-gradiente:hover {
  --gv-cor: var(--marca-3);
  animation: gv-deslize 1.6s ease-in-out 1;   /* uma passada no hover */
}

@keyframes gv-deslize {
  to { background-position: 200% 0; }
}
```

## 11. Botão de IA: gradiente com tokens por tema e brilho que vai e volta

Do CSS das oficinas: o gradiente lê duas cores por tema; o brilho corre duas vezes em 3,2 s e para.

```css
body[data-ll-design="botoes"]                           { --btx-ia-a: #5b3fd0; --btx-ia-b: #0f5e7a; }
:root[data-theme="dark"] body[data-ll-design="botoes"]  { --btx-ia-a: #b7a6ff; --btx-ia-b: #7fd0ea; }

.btx[data-v="gradiente"] { --_bd: transparent; --_fg: #ffffff; background: linear-gradient(120deg, var(--btx-ia-a), var(--btx-ia-b)); }
:root[data-theme="dark"] .btx[data-v="gradiente"] { --_fg: #0b0f1a; }
.btx[data-v="gradiente"][data-brilho] {
  background: linear-gradient(120deg, var(--btx-ia-a), var(--btx-ia-b), var(--btx-ia-a));
  background-size: 220% 100%;
  animation: btx-brilho 3.2s ease-in-out 2;
}
@keyframes btx-brilho { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
```

## 12. Keyframes de gesto: giro, pulo de sucesso, tremor de erro, abertura de menu

Quatro gestos curtos, todos em `transform` e `opacity`.

```css
@keyframes btx-gira  { to { transform: rotate(360deg); } }                                  /* .8s linear infinite */
@keyframes btx-pulo  { from { transform: scale(.4); opacity: 0; } to { transform: none; opacity: 1; } }  /* .32s ease-out */
@keyframes btx-treme { 0%, 100% { transform: none; } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }  /* .32s ease-in-out */
@keyframes btx-abre  { from { opacity: 0; transform: translateY(-4px) scale(.98); } to { opacity: 1; transform: none; } }       /* 160ms ease-out */
```

## 13. Material 3 Expressive: cinco alturas, duas formas e pressão que muda a forma

Extensão. Alturas e raios do guia; a forma pressionada é a extensão exuberante (pílula que vira raio de 14 px em 100 ms, junto da pressão).

```css
.btn-m3 { --h: 40px; --raio-repouso: 999px; --raio-press: 14px; height: var(--h); border-radius: var(--raio-repouso); transition: border-radius 100ms ease-out, transform 100ms ease-out; }
.btn-m3[data-t="xs"] { --h: 32px; }
.btn-m3[data-t="s"]  { --h: 40px; }
.btn-m3[data-t="m"]  { --h: 56px; }
.btn-m3[data-t="l"]  { --h: 96px; }
.btn-m3[data-t="xl"] { --h: 136px; }
.btn-m3[data-forma="square"] { --raio-repouso: 12px; }                       /* XS e S */
.btn-m3[data-forma="square"][data-t="m"]  { --raio-repouso: 16px; }
.btn-m3[data-forma="square"][data-t="l"],
.btn-m3[data-forma="square"][data-t="xl"] { --raio-repouso: 28px; }
.btn-m3:active { border-radius: var(--raio-press); transform: scale(.97); }
```

## 14. Contorno cônico de IA, uma volta e para

Extensão. `@property` registra o ângulo; a animação roda uma vez ao entrar na tela e fica parada.

```css
@property --angulo { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.bt-ia-conico { position: relative; border-radius: 999px; isolation: isolate; }
.bt-ia-conico::before {
  content: ""; position: absolute; inset: -2px; z-index: -1; border-radius: inherit;
  background: conic-gradient(from var(--angulo), var(--marca), var(--marca-2), var(--marca-3), var(--marca));
  animation: bt-volta 3.5s ease-in-out 1 both;
}
@keyframes bt-volta { to { --angulo: 360deg; } }
```

## 15. Pressão com mola e squircle com superelipse

Extensão. Retorno elástico por `linear()` (gere a curva com `springEasing` do domínio fundamentos) e expoente da superelipse em `@supports`.

```css
.botao-mola { transition: transform 220ms linear(0, .55, .95, 1.04, 1); }
.botao-mola:active { transform: scale(.97); }
@supports (corner-shape: superellipse(2.6)) {
  .botao-mola { border-radius: 28px; corner-shape: superellipse(2.6); }
}
```

## 16. Magnetismo contido num botão de campanha

Extensão. Deslocamento máximo de 6 a 8 px por `transform`, com retorno em 200 ms; um botão por peça, nunca o de pagar.

```js
const botao = document.querySelector(".bt-magnetico");
const MAX = 7;
botao.addEventListener("pointermove", (e) => {
  const r = botao.getBoundingClientRect();
  const dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * MAX;
  const dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * MAX;
  botao.style.transform = `translate(${dx}px, ${dy}px)`;
});
botao.addEventListener("pointerleave", () => {
  botao.style.transition = "transform 200ms ease-out";
  botao.style.transform = "";
});
```
