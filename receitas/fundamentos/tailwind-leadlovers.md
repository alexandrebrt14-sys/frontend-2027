# Receitas de Tailwind do leadlovers2026
Fonte: guia Tailwind do leadlovers2026, brasilgeo.ai/leadlovers2026/design/tailwind/ (2026), blocos do guia e das oficinas, literais. Regras e números em `orientacoes/fundamentos/32-tailwind-leadlovers.md`.

Linhas de acessibilidade e de movimento reduzido presentes nos originais foram omitidas dos blocos.

## 1. Instalação e compilação do Tailwind 4 com versão fixa

Uma vez por pasta de exercício; a CLI transforma as diretivas em CSS e o lockfile repete a instalação.

```bash
npm init -y
npm install --save-dev --save-exact tailwindcss@4.3.3 @tailwindcss/cli@4.3.3
node resolver-tokens.mjs cores.tokens.json tokens.css
npx @tailwindcss/cli -i ./entrada.css -o ./saida.css --minify
```

## 2. Migração da linha 3

Em branch novo, Node 20 ou superior, revisando o diff.

```bash
npx @tailwindcss/upgrade
```

## 3. Lightning CSS no CSS escrito à mão

O CSS que o motor do Tailwind não toca passa pelo mesmo compilador, com o alvo de navegadores declarado uma vez.

```bash
# o CSS de plataforma, o que o Tailwind não toca, tratado pelo mesmo compilador
npx lightningcss --minify --bundle --browserslist \
  src/estilos/plataforma.css -o public/estilos/plataforma.css
```

## 4. Variante dark por atributo de tema

O padrão de `dark:` é `prefers-color-scheme`; com botão na tela, sobrescreva.

```css
@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));
```

## 5. Mapa de variantes com classes completas (adaptado do guia)

O compilador lê texto; cada classe aparece inteira e escolhida por chave, nunca montada por `bg-${cor}`.

```js
const variantes = {
  azul: "bg-action text-on-action",
  verde: "bg-primary text-on-primary",
  neutro: "bg-surface text-ink",
};
const classe = variantes[cor] ?? variantes.neutro;
```

## 6. Estados por token com style query

O pai guarda o estado num token semântico e os filhos o leem; o visual normal fica fora do bloco, atrás de `@supports` entra a camada de alerta.

```css
/* o pai guarda o estado num token semântico */
.painel-de-status { --estado: normal; }
.painel-de-status[data-estado="alerta"] { --estado: alerta; }

/* qualquer elemento já é contêiner de estilo; só o nome precisa ser declarado */
.cartao { container-name: status; }

@container status style(--estado: alerta) {
  .cartao__titulo { color: var(--cor-alerta-texto); }
  .cartao__selo   { background: var(--cor-alerta-fundo); }
}
```

## 7. @scope com raiz e limite

Os seletores param no limite; fonte e cor herdadas continuam atravessando.

```css
/* raiz: o contêiner do widget · limite: o conteúdo da casa aninhado nele */
@scope (.widget-terceiro) to (.conteudo) {
  :scope { font-family: var(--fonte-base); background: var(--surface-2); }
  a      { color: var(--color-marca); text-decoration: underline; }
  button { border-radius: var(--raio-md); }
}
/* Os seletores param no limite; a herança de fonte e cor continua. */
```

Prova da herança, redeclarando a fonte no conteúdo interno:

```css
@scope (.widget) to (.conteudo-interno) {
  :scope { font-family: ui-monospace, monospace; }
  a { text-decoration: underline; }
}
.conteudo-interno { font-family: system-ui, sans-serif; } /* declara de novo se quiser outra fonte */
```

## 8. Animar altura automática pela plataforma

Só Chromium 129 ou mais; onde `@supports` falha, o painel abre sem animação.

```css
@supports (interpolate-size: allow-keywords) {
  :root { interpolate-size: allow-keywords; }

  /* block-size é a altura na família lógica, e vale a mesma interpolação */
  .painel { block-size: 0; overflow: hidden; transition: block-size 240ms ease; }
  .painel[data-aberto] { block-size: auto; }

  /* teto de altura preservando a medida intrínseca do conteúdo */
  .painel--teto[data-aberto] { block-size: calc-size(auto, min(size, 24rem)); }
}
```

## 9. Política de adoção para colar no CLAUDE.md

Cinco linhas com a data da revisão.

```markdown
## Política de CSS de plataforma (Baseline) — revisada em 18/08/2026
- Widely Available: use livremente, sem @supports.
- Newly Available: SEMPRE atrás de @supports com fallback funcional.
- Fora do Baseline: só se EU pedir, como progressive enhancement que degrada.
- Antes de afirmar o selo de um recurso, confirme no webstatus.dev ou caniuse;
  não presuma pelo treinamento.
- Prefira o nativo do navegador a uma dependência nova (carrossel, acordeão,
  posicionamento, animação de altura) quando ele cobrir o requisito.
```

## 10. Resolvedor de tokens DTCG com alias e erro nomeado

Gera `tokens.css` a partir de `cores.tokens.json`; recusa caminho fora do contrato, ciclo e tipo errado. A razão de luminância sai como diagnóstico e o script no guia encerra com código diferente de zero abaixo de 4,5:1.

```js
// Gera tokens.css a partir de cores.tokens.json (subconjunto DTCG desta oficina).
// Uso: node resolver-tokens.mjs cores.tokens.json tokens.css
import { readFile, writeFile } from "node:fs/promises";

const PAPEIS = ["surface", "text", "action", "on-action"];
const [, , entrada = "cores.tokens.json", saida = "tokens.css"] = process.argv;
const raiz = JSON.parse(await readFile(entrada, "utf8"));

// Segue o alias até a cor; recusa caminho fora do contrato, ciclo e tipo errado.
function resolver(caminho, vistos = new Set()) {
  if (vistos.has(caminho)) throw new Error(`Referência circular em ${caminho}.`);
  if (!/^(primitive|semantic)\.(surface|text|action|on-action)$/.test(caminho)) {
    throw new Error(`Caminho fora do contrato: ${caminho}.`);
  }
  const [grupo, nome] = caminho.split(".");
  const token = raiz[grupo]?.[nome];
  if (!token || token.$type !== "color") throw new Error(`Token ausente ou sem tipo color: ${caminho}.`);
  vistos.add(caminho);
  if (typeof token.$value === "string") {
    const alias = /^\{([^{}]+)\}$/.exec(token.$value);
    if (!alias) throw new Error(`Alias inválido em ${caminho}.`);
    return resolver(alias[1], vistos);
  }
  const cor = token.$value;
  const ok = cor?.colorSpace === "srgb" && Array.isArray(cor.components) && cor.components.length === 3
    && cor.components.every((n) => Number.isFinite(n) && n >= 0 && n <= 1) && (cor.alpha ?? 1) === 1;
  if (!ok) throw new Error(`Use cor sRGB opaca com três componentes de 0 a 1 em ${caminho}.`);
  return cor.components.map((n) => Math.round(n * 255));
}

// Luminância relativa e razão de contraste, conforme a WCAG 2.2.
const luminancia = (rgb) => rgb
  .map((n) => { const v = n / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
  .reduce((soma, v, i) => soma + v * [0.2126, 0.7152, 0.0722][i], 0);
const contraste = (a, b) => { const [alto, baixo] = [luminancia(a), luminancia(b)].sort((x, y) => y - x); return (alto + 0.05) / (baixo + 0.05); };

const cores = Object.fromEntries(PAPEIS.map((p) => [p, resolver(`semantic.${p}`)]));
const pares = [["text", "surface"], ["on-action", "action"]];
for (const [frente, fundo] of pares) {
  const razao = contraste(cores[frente], cores[fundo]);
  if (razao < 4.5) throw new Error(`Contraste ${frente}/${fundo} = ${razao.toFixed(2)}:1, abaixo de 4,5:1. CSS não gerado.`);
}
const css = `:root {\n${PAPEIS.map((p) => `  --demo-${p}: rgb(${cores[p].join(" ")});`).join("\n")}\n}\n`;
await writeFile(saida, css);
console.log(`${saida} gerado com ${PAPEIS.length} variáveis.`);
```

## 11. entrada.css com a ponte @theme inline

A ponte fica no nível superior, uma única vez; o escuro entra em `layer(base)` e a troca de `data-theme` muda a cor sem mudar classe.

```css
@import "tailwindcss";

/* Variáveis resolvidas pelo conversor. Um arquivo por tema, se houver dois. */
@import "./tokens.css";
@import "./tokens-escuro.css" layer(base);

/* O Tailwind só emite as classes que encontra em texto nestes arquivos. */
@source "./index.html";
@source "./componentes";

/* Ponte: o nome que o utilitário usa aponta para a variável do token.
 * "inline" faz o utilitário carregar var(--demo-action) em vez do valor
 * copiado, então a troca de tema em :root[data-theme="dark"] continua valendo. */
@theme inline {
  --color-surface: var(--demo-surface);
  --color-ink: var(--demo-text);
  --color-action: var(--demo-action);
  --color-on-action: var(--demo-on-action);
}

/* tokens-escuro.css, gerado pelo mesmo script com o preset escuro:
 * :root[data-theme="dark"] {
 *   --demo-surface: rgb(16 24 39);
 *   --demo-text: rgb(240 244 255);
 *   --demo-action: rgb(145 203 255);
 *   --demo-on-action: rgb(16 24 39);
 * }
 */
```

## 12. Página de teste dos tokens com botão de tema

As classes não mudam; só as variáveis.

```html
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Teste de tokens</title>
<link rel="stylesheet" href="./saida.css">
<main class="bg-surface text-ink min-h-screen p-6 text-base">
  <h1 class="text-2xl font-semibold">Marca fictícia em CSS compilado</h1>
  <p class="mt-2 max-w-prose">Texto sobre superfície. Alterne o tema.</p>
  <button type="button" class="bg-action text-on-action min-h-11 px-4 mt-4 rounded-md">Conferir</button>
  <button type="button" id="tema" class="ml-3 min-h-11 px-4 mt-4 border border-ink rounded-md">Alternar tema</button>
</main>
<script>
  // Troca o tema no elemento raiz; as classes não mudam, só as variáveis.
  const raiz = document.documentElement;
  document.getElementById("tema").addEventListener("click", () => {
    raiz.dataset.theme = raiz.dataset.theme === "dark" ? "light" : "dark";
  });
</script>
</html>
```

## 13. Componente portátil: contêiner, variáveis e camadas

Mede o contêiner e nunca a janela; o tema redefine as variáveis e os descendentes herdam.

```css
/* Ordem das camadas declarada uma vez, no topo da folha global.
 * O Tailwind v4 usa theme, base, components e utilities; a camada do
 * componente entra antes de utilities para que utilitários a sobrescrevam. */
@layer theme, base, components, utilities;
@import "tailwindcss";

@layer components {
  /* Quem envolve o componente vira contêiner. O nome permite consultar
   * este contêiner mesmo que outro ancestral também seja contêiner. */
  .coluna { container: briefing / inline-size; }

  /* O componente só conhece variáveis. Sem valor literal de cor aqui. */
  .briefing {
    --ot-bg: #ffffff; --ot-ink: #172238; --ot-line: #718096; --ot-accent: #185c96;
    background: var(--ot-bg); color: var(--ot-ink);
  }
  /* O tema redefine as variáveis; todos os descendentes herdam. */
  .briefing[data-tone="dark"] { --ot-bg: #101827; --ot-ink: #f0f4ff; --ot-line: #94a3b8; --ot-accent: #91cbff; }
  .briefing[data-size="large"] { font-size: 20px; }

  .briefing .campos { display: grid; gap: 1rem; grid-template-columns: 1fr; }
  .briefing :is(input, textarea, button) { color: var(--ot-ink); background: var(--ot-bg); border: 1px solid var(--ot-line); min-height: 44px; }
  .briefing :is(input, textarea, button):focus-visible { outline: 3px solid var(--ot-accent); outline-offset: 3px; }

  /* Mede o contêiner, nunca a janela. */
  @container briefing (min-width: 480px) {
    .briefing .campos { grid-template-columns: 1fr 1fr; }
  }
}
```

## 14. Experimento de cascata: 6 px com camadas, 1 px com regra solta

Duas camadas e uma regra fora de camada; a solta vence mesmo com seletor simples, então restrinja-a ao experimento.

```css
@layer base-da-oficina, utilitarios-da-oficina;
@layer base-da-oficina { .amostra { border-width: 2px; } }
@layer utilitarios-da-oficina { .amostra { border-width: 6px; } }
/* Fora de camadas, esta regra normal vence as duas, apesar do seletor
 * de classe simples. Restrinja-a ao experimento para não vazar. */
.com-conflito .amostra { border-width: 1px; }
```

## 15. Comportamento do componente portátil: medição de contêiner e validação local

Um `ResizeObserver` relata largura e colunas calculadas do estilo computado; o envio é interceptado e os valores permanecem.

```js
const form = document.querySelector(".briefing");
const palco = document.querySelector(".coluna");
const campos = form.querySelector(".campos");
const abrir = form.querySelector("[aria-controls]");
const painel = document.getElementById(abrir.getAttribute("aria-controls"));
const status = form.querySelector("[role='status']");
let animacao = null;

const encerrar = () => { if (animacao) { animacao.cancel(); animacao = null; } };

abrir.addEventListener("click", () => {
  encerrar();
  const abrindo = abrir.getAttribute("aria-expanded") !== "true";
  // Ao fechar com o foco dentro do painel, devolve o foco ao botão.
  if (!abrindo && painel.contains(document.activeElement)) abrir.focus();
  abrir.setAttribute("aria-expanded", String(abrindo));
  painel.hidden = !abrindo;
  if (abrindo && typeof painel.animate === "function") {
    animacao = painel.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
    animacao.onfinish = () => { animacao = null; };
  }
});

// Mede o contêiner e conta as colunas que o grid calculou.
new ResizeObserver(() => {
  const largura = Math.round(palco.getBoundingClientRect().width);
  const colunas = getComputedStyle(campos).gridTemplateColumns.split(" ").length;
  status.textContent = `Contêiner: ${largura} px. Colunas: ${colunas}. O viewport não foi alterado.`;
}).observe(palco);

// Validação local: nenhum dado sai do navegador; os valores permanecem.
form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  if (!form.reportValidity()) return;
  status.textContent = "Rascunho validado neste navegador. Nenhum envio foi feito.";
});
```

## 16. DESIGN.md: esqueleto com tokens em YAML e oito seções

Cor entre aspas e indentação com espaços; o bloco entre `---` é o que o conversor lê.

```markdown
---
# Tokens: valores exatos que o agente e o conversor leem.
name: Ateliê Barro Vivo
colors:
  primary: "#9C3D1E"       # terracota da marca; sempre entre aspas
  on-primary: "#FFFFFF"    # texto sobre primary, e só sobre primary
  ink: "#2B1E16"
  ink-muted: "#6B5A4E"
  canvas: "#FBF6EF"
  surface: "#FFFFFF"
  accent: "{colors.primary}"
typography:
  body: { fontFamily: "Nunito Sans, system-ui, sans-serif", fontSize: "1rem", fontWeight: 400, lineHeight: 1.6 }
  display: { fontFamily: "Georgia, serif", fontSize: "2.5rem", fontWeight: 700, lineHeight: 1.1 }
rounded: { sm: "4px", md: "8px", full: "9999px" }
spacing: { xs: "4px", sm: "8px", md: "16px", lg: "24px" }
---

# Ateliê Barro Vivo

## 1. Visão geral
Marca de cerâmica artesanal que vende um curso on-line. Tom caloroso, pouco contraste de cor, muito contraste de texto.

## 2. Cores
primary só em ações e títulos de destaque. on-primary nunca sobre canvas ou surface (1,08:1 e 1,00:1).

## 3. Tipografia
display para títulos de página; body para o restante. Nada abaixo de 1rem no corpo.

## 4. Layout
Coluna de leitura até 68 caracteres; grade de duas colunas acima de 480px de contêiner.

## 5. Elevação e profundidade
Uma sombra suave em cartões; sem sombras em botões.

## 6. Formas
rounded.md em cartões e campos; rounded.full só em avatares e selos.

## 7. Componentes
Botão primário: bg-primary text-on-primary rounded-md. Cartão: bg-surface text-ink.

## 8. O que fazer ou evitar
Fazer: toda cor por token. Evitar: classes arbitrárias como bg-[#hex] e cor literal em CSS.
```

## 17. Comandos do DESIGN.md

Referência do catálogo só para estudar a estrutura; `lint` no `prebuild` e `export` gera o tema.

```bash
# grava um arquivo de referência para estudar a estrutura
npx getdesign@latest add stripe

# depois de trocar os valores pelos da sua marca
npx @google/design.md lint
npx @google/design.md export
```

## 18. @theme gerado pelo conversor (exemplo do Ateliê Barro Vivo)

Uma variável por token, com os prefixos que o Tailwind 4 transforma em utilitários; nunca editado à mão.

```css
@import "tailwindcss";

@theme {
  --color-primary: #9C3D1E;
  --color-on-primary: #FFFFFF;
  --color-ink: #2B1E16;
  --color-ink-muted: #6B5A4E;
  --color-canvas: #FBF6EF;
  --color-surface: #FFFFFF;
  --color-accent: #9C3D1E;
  --font-body: Nunito Sans, system-ui, sans-serif;
  --text-body: 1rem;
  --text-body--line-height: 1.6;
  --font-weight-body: 400;
  --font-display: Georgia, serif;
  --text-display: 2.5rem;
  --text-display--line-height: 1.1;
  --font-weight-display: 700;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-full: 9999px;
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
}

/* Base mínima: a página inteira nasce dos tokens. */
@layer base {
  body { background: var(--color-canvas); color: var(--color-ink); font-family: var(--font-body); }
  h1, h2 { font-family: var(--font-display); }
}
```

## 19. Conversor de DESIGN.md: núcleo determinístico

Remoção de comentário fora de aspas, resolução de referência com 8 saltos e ciclo, nome CSS em kebab, papéis por nome e razão de luminância (trechos da oficina, sem a parte de interface).

```js
/* Remove comentário fora de aspas: # no início ou precedido de espaço. */
function semComentario(texto) {
  var aspas = null;
  for (var i = 0; i < texto.length; i++) {
    var c = texto[i];
    if (aspas) { if (c === aspas) aspas = null; continue; }
    if (c === "\"" || c === "'") { aspas = c; continue; }
    if (c === "#" && (i === 0 || /\s/.test(texto[i - 1]))) return texto.slice(0, i);
  }
  return texto;
}

/* Resolve {secao.nome} em cadeia, com limite e detecção de ciclo. */
function resolver(dados, valor, origem, avisos) {
  var visto = [origem]; var atual = valor;
  for (var passo = 0; passo < 8; passo++) {
    if (typeof atual !== "string") return atual;
    var m = atual.trim().match(/^\{([A-Za-z0-9_.-]+)\}$/);
    if (!m) return atual;
    if (visto.indexOf(m[1]) !== -1) { avisos.push({ tipo: "erro", texto: "Referência circular em " + origem + ": " + visto.concat(m[1]).join(" → ") + "." }); return null; }
    var alvo = buscar(dados, m[1]);
    if (alvo === undefined) { avisos.push({ tipo: "erro", texto: "Referência inexistente em " + origem + ": {" + m[1] + "} não existe no bloco colado." }); return null; }
    if (typeof alvo === "object") { avisos.push({ tipo: "erro", texto: "Referência em " + origem + ": {" + m[1] + "} aponta para um grupo, não para um valor." }); return null; }
    visto.push(m[1]); atual = alvo;
  }
  avisos.push({ tipo: "erro", texto: "Referência longa demais em " + origem + "." }); return null;
}

function nomeCss(nome) { return String(nome).trim().replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, ""); }

function hexParaRgb(hex) {
  var h = hex.slice(1); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return [0, 2, 4].map(function (i) { return parseInt(h.slice(i, i + 2), 16); });
}
function luminancia(hex) {
  var c = hexParaRgb(hex).map(function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function razao(a, b) { var la = luminancia(a), lb = luminancia(b); var cl = Math.max(la, lb), es = Math.min(la, lb); return (cl + 0.05) / (es + 0.05); }

var PARECE_TEXTO = /(^|-)(ink|text|fg)(-|$)|^on-/;
var PARECE_FUNDO = /(^|-)(canvas|bg|background|surface|paper|white)(-|$)/;
```

## 20. conferir-cores.mjs: hex fora do @theme

Reprova com arquivo e linha qualquer hexadecimal da tela que não conste no tema; roda no CI.

```js
// Reprova qualquer hexadecimal no código da tela que não exista no @theme.
// Uso: node conferir-cores.mjs app.css src
import { readFile, readdir } from "node:fs/promises";
import { join, extname } from "node:path";

const [, , folhaTema = "app.css", pasta = "src"] = process.argv;
const EXTENSOES = new Set([".html", ".css", ".jsx", ".tsx", ".astro", ".vue", ".svelte"]);
const HEX = /#(?:[0-9a-f]{3}|[0-9a-f]{6})\b/gi;

// Normaliza #abc para #AABBCC, para comparar sem depender da grafia.
const normalizar = (hex) => {
  let h = hex.slice(1).toUpperCase();
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  return "#" + h;
};

// Lê as cores declaradas no bloco @theme.
const tema = await readFile(folhaTema, "utf8");
const bloco = tema.match(/@theme\s*\{([\s\S]*?)\}/)?.[1] ?? "";
const declaradas = new Set([...bloco.matchAll(HEX)].map((m) => normalizar(m[0])));
if (!declaradas.size) { console.error(`Nenhuma cor encontrada no @theme de ${folhaTema}.`); process.exit(2); }

// Percorre a pasta da tela e acusa cada hexadecimal fora do tema.
async function* arquivos(dir) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const caminho = join(dir, item.name);
    if (item.isDirectory()) yield* arquivos(caminho);
    else if (EXTENSOES.has(extname(item.name))) yield caminho;
  }
}
const problemas = [];
for await (const arquivo of arquivos(pasta)) {
  const linhas = (await readFile(arquivo, "utf8")).split("\n");
  linhas.forEach((linha, i) => {
    for (const m of linha.matchAll(HEX)) {
      const cor = normalizar(m[0]);
      if (!declaradas.has(cor)) problemas.push(`${arquivo}:${i + 1}: ${cor} não é um token do tema`);
    }
  });
}
if (problemas.length) { console.error(problemas.join("\n")); process.exit(1); }
console.log(`Conferência concluída: toda cor em ${pasta} vem de um dos ${declaradas.size} tokens do tema.`);
```

## 21. Cabeçalho que encolhe: sticky, sombra e transform

Duas rotas movem só sombra e `transform`, nunca altura: scroll-timeline onde existe e uma sentinela de 120 px com observador onde não existe.

```css
.palco { overflow: auto; }
.topo { position: sticky; top: 0; transition: box-shadow 240ms; }
.topo[data-compacto] { box-shadow: 0 6px 18px color-mix(in oklch, var(--ink) 12%, transparent); }
.topo[data-compacto] .logo { transform: scale(.82); }
@supports (animation-timeline: scroll()) {
  .palco { scroll-timeline: --rolagem block; }
  .topo { animation: encolher linear both; animation-timeline: --rolagem; animation-range: 0 120px; }
}
@keyframes encolher { to { box-shadow: 0 6px 18px color-mix(in oklch, var(--ot-ink) 12%, transparent); } }
.sentinela { position: absolute; top: 0; height: 120px; width: 1px; pointer-events: none; }
```

```js
const temScrollTimeline = CSS.supports && CSS.supports("animation-timeline: scroll()");
if (!temScrollTimeline) {
  new IntersectionObserver((registros) => {
    registros.forEach((registro) => {
      if (registro.isIntersecting) topo.removeAttribute("data-compacto");
      else topo.setAttribute("data-compacto", "");
    });
  }, { root: palco, threshold: 0 }).observe(sentinela);
}
```

## 22. Índice "Nesta página" com a seção atual marcada

O primeiro alvo visível na ordem do documento vira o atual; a faixa de observação ignora os 72 px do cabeçalho e a metade inferior da tela.

```js
const ligacoes = $$(".lldn-indice a");
const alvos = ligacoes.map((a) => $(a.getAttribute("href"))).filter(Boolean);
let atual = null;
const marcar = (id) => {
  if (atual === id) return;
  atual = id;
  ligacoes.forEach((a) => {
    if (a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
};
const visiveis = new Map();
const observador = new IntersectionObserver((registros) => {
  registros.forEach((r) => visiveis.set(r.target.id, r.isIntersecting));
  const primeiro = alvos.map((el) => el.id).find((id) => visiveis.get(id));
  if (primeiro) marcar(primeiro);
}, { root: palco, rootMargin: "-72px 0px -55% 0px", threshold: 0 });
alvos.forEach((el) => observador.observe(el));
```

```css
@container lldn-palco (min-width: 640px) {
  .lldn .lldn-corpo { grid-template-columns: 200px 1fr; }
  .lldn .lldn-indice { position: sticky; top: 4.5rem; align-self: start; }
}
.lldn .lldn-conteudo h4 { margin: 1.5rem 0 .5rem; font-size: 1.05rem; scroll-margin-top: 5rem; }
.lldn .lldn-indice a[aria-current="true"] { color: var(--lldn-marca); border-color: var(--lldn-marca); font-weight: 600; }
```

## 23. Menu amplo: popover preso ao botão por âncora

O navegador abre, fecha e troca de lado; a entrada usa `@starting-style` e `allow-discrete`.

```html
<button popovertarget="mega" class="mega-botao">Menus</button>
<div id="mega" popover>…</div>
```

```css
@supports (position-area: bottom) {
  .mega-botao { anchor-name: --menu; }
  [popover]#mega { position-anchor: --menu; position-area: bottom span-right;
                   position-try-fallbacks: flip-block, flip-inline; }
}
[popover]#mega { opacity: 0; transform: translateY(-6px);
  transition: opacity 240ms, transform 240ms, overlay 240ms allow-discrete, display 240ms allow-discrete; }
[popover]#mega:popover-open { opacity: 1; transform: none; }
@starting-style { [popover]#mega:popover-open { opacity: 0; transform: translateY(-6px); } }
```

Reserva de posição por JavaScript onde não há anchor positioning:

```js
mega.addEventListener("toggle", (ev) => {
  if (ev.newState === "open" && !temAncora) {
    const caixa = megaBotao.getBoundingClientRect();
    mega.style.position = "fixed";
    mega.style.top = Math.round(caixa.bottom + 6) + "px";
    mega.style.left = Math.round(Math.max(8, Math.min(caixa.left, window.innerWidth - mega.offsetWidth - 8))) + "px";
  }
});
```

## 24. Paleta de comandos em dialog com busca sem acento

Ctrl+K ou botão, filtro por texto normalizado, setas circulares e Enter; fundo por `::backdrop`.

```js
const normalizar = (texto) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const visiveis = () => itens.filter((li) => !li.hidden);
const selecionar = (indice) => {
  const lista = visiveis();
  if (!lista.length) return;
  cursor = (indice + lista.length) % lista.length;
  itens.forEach((li) => li.setAttribute("aria-selected", "false"));
  lista[cursor].setAttribute("aria-selected", "true");
  lista[cursor].scrollIntoView({ block: "nearest" });
};
const filtrar = () => {
  const termo = normalizar(campo.value.trim());
  itens.forEach((li) => { li.hidden = termo !== "" && !normalizar(li.textContent).includes(termo); });
  const total = visiveis().length;
  if (resultado) resultado.textContent = total ? total + (total === 1 ? " destino" : " destinos") : "Nenhum destino com esse texto. Tente outra palavra.";
  selecionar(0);
};
const abrir = () => { campo.value = ""; filtrar(); paleta.showModal(); campo.focus(); };
raiz.addEventListener("keydown", (ev) => {
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k") { ev.preventDefault(); abrir(); }
});
campo.addEventListener("input", filtrar);
paleta.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowDown") { ev.preventDefault(); selecionar(cursor + 1); }
  else if (ev.key === "ArrowUp") { ev.preventDefault(); selecionar(cursor - 1); }
  else if (ev.key === "Enter") { ev.preventDefault(); executar(); }
});
```

```css
.lldn dialog.lldn-paleta { width: min(560px, 92vw); padding: 0; border: 1px solid var(--ot-line); border-radius: 14px; background: var(--ot-bg); color: var(--ot-ink); box-shadow: 0 24px 60px color-mix(in oklch, var(--ot-ink) 24%, transparent); opacity: 0; transform: translateY(8px) scale(.98); }
.lldn dialog.lldn-paleta[open] { opacity: 1; transform: none; }
@starting-style { .lldn dialog.lldn-paleta[open] { opacity: 0; transform: translateY(8px) scale(.98); } }
.lldn dialog.lldn-paleta::backdrop { background: color-mix(in oklch, #000 35%, transparent); }
.lldn .lldn-paleta ul { list-style: none; margin: 0; padding: .4rem; max-height: 300px; overflow: auto; }
.lldn .lldn-paleta li[aria-selected="true"] { background: var(--lldn-marca-suave); color: var(--ot-ink); }
```

## 25. Acordeão exclusivo nativo

Três `details` com o mesmo `name` abrem um de cada vez, sem script; o conteúdo entra por opacidade no pseudoelemento.

```css
.lldn details.lldn-dobra { border: 1px solid var(--ot-line); border-radius: 8px; margin-block: .5rem; background: var(--ot-bg); }
.lldn details.lldn-dobra summary { cursor: pointer; padding: .7rem .9rem; font-weight: 600; list-style: none; display: flex; justify-content: space-between; align-items: center; }
.lldn details.lldn-dobra summary::-webkit-details-marker { display: none; }
.lldn details.lldn-dobra summary::after { content: "+"; color: var(--lldn-marca); font-size: 1.2rem; transition: transform var(--llx-motion-state, 240ms) var(--llx-motion-ease-out, ease-out); }
.lldn details.lldn-dobra[open] summary::after { transform: rotate(45deg); }
.lldn details.lldn-dobra::details-content { padding: 0 .9rem .9rem; opacity: 0; transition: opacity var(--llx-motion-state, 240ms) var(--llx-motion-ease-out, ease-out), content-visibility var(--llx-motion-state, 240ms) allow-discrete; }
.lldn details.lldn-dobra[open]::details-content { opacity: 1; }
```

## 26. Abas com View Transition

A troca é direta onde a API não existe; saída de 160 ms e entrada de 220 ms.

```js
function trocar(indice) {
  const aplicar = () => { /* marca aria-selected e esconde os outros painéis */ };
  if (document.startViewTransition) document.startViewTransition(aplicar);
  else aplicar();
}
```

```css
[role="tabpanel"] { view-transition-name: painel; }
::view-transition-old(painel) { animation: 160ms ease-out both sair; }
::view-transition-new(painel) { animation: 220ms ease-out both entrar; }
@keyframes lldn-sair { to { opacity: 0; transform: translateX(-8px); } }
@keyframes lldn-entrar { from { opacity: 0; transform: translateX(8px); } }
```

## 27. Tabela longa: cabeçalho preso e filtro com atraso de 120 ms

O filtro espera a pausa da digitação e ignora acentos; a contagem muda só depois.

```css
.lldn .lldn-tabela { max-height: 240px; overflow: auto; border: 1px solid var(--ot-line); border-radius: 8px; }
.lldn .lldn-tabela thead th { position: sticky; top: 0; z-index: 1; background: var(--ot-soft); box-shadow: inset 0 -1px 0 var(--ot-line); }
.lldn .lldn-tabela tbody tr[hidden] { display: none; }
```

```js
let temporizador = 0;
const aplicar = () => {
  const termo = normalizar(filtro.value.trim());
  let total = 0;
  linhas.forEach((tr) => { const mostra = termo === "" || normalizar(tr.textContent).includes(termo); tr.hidden = !mostra; if (mostra) total += 1; });
  if (contagem) contagem.textContent = total === linhas.length ? "Mostrando as " + total + " linhas." : total === 0 ? "Nenhuma linha contém esse texto." : "Mostrando " + total + " de " + linhas.length + " linhas.";
};
filtro.addEventListener("input", () => { clearTimeout(temporizador); temporizador = setTimeout(aplicar, 120); });
```

## 28. Vitrine bento por contêiner: 6, 2 e 1 colunas

A grade lê a largura do próprio contêiner (640 e 400 px), por isso serve na página larga e na coluna lateral.

```css
.lldn .lldn-vitrine { container: lldn-vitrine / inline-size; resize: horizontal; overflow: auto; max-width: 100%; min-width: 260px; border: 1px dashed var(--ot-line); padding: .75rem; border-radius: 8px; }
.lldn .lldn-bento { display: grid; gap: .75rem; grid-template-columns: repeat(6, minmax(0, 1fr)); }
.lldn .lldn-bento article { grid-column: span 2; padding: .9rem; border: 1px solid var(--ot-line); border-radius: 12px; background: var(--ot-bg); transition: transform var(--llx-motion-feedback, 160ms) var(--llx-motion-ease-out, ease-out), box-shadow var(--llx-motion-feedback, 160ms); }
.lldn .lldn-bento article:hover, .lldn .lldn-bento article:focus-within { transform: translateY(-2px); box-shadow: 0 10px 24px color-mix(in oklch, var(--ot-ink) 12%, transparent); }
.lldn .lldn-bento article.lldn-destaque { grid-column: span 4; background: linear-gradient(135deg, var(--lldn-marca-suave), var(--ot-bg)); }
@container lldn-vitrine (max-width: 640px) { .lldn .lldn-bento { grid-template-columns: repeat(2, minmax(0, 1fr)); } .lldn .lldn-bento article { grid-column: span 1; } .lldn .lldn-bento article.lldn-destaque { grid-column: span 2; } }
@container lldn-vitrine (max-width: 400px) { .lldn .lldn-bento { grid-template-columns: 1fr; } .lldn .lldn-bento article, .lldn .lldn-bento article.lldn-destaque { grid-column: span 1; } }
```

Medidor de largura do contêiner (a mesma regra em JavaScript):

```js
new ResizeObserver((registros) => {
  const largura = Math.round(registros[0].contentRect.width);
  larguraVitrine.textContent = largura + " px: " + (largura > 640 ? "seis colunas, destaque em quatro" : largura > 400 ? "duas colunas" : "uma coluna");
}).observe(vitrine);
```

## 29. Esqueleto finito: três pulsos e entrada por opacidade

Pulsa 1 s, três vezes, e para; o conteúdo entra só por opacidade. Nada abaixo de 1 s de espera.

```css
.lldn .lldn-esqueleto { display: grid; gap: .6rem; }
.lldn .lldn-esqueleto span { display: block; height: .9rem; border-radius: 6px; background: var(--ot-soft); animation: lldn-pulso 1s ease-in-out 3; }
.lldn .lldn-esqueleto span:nth-child(2) { width: 85%; }
.lldn .lldn-esqueleto span:nth-child(3) { width: 60%; }
@keyframes lldn-pulso { 50% { opacity: .45; } }
.lldn .lldn-carregado { opacity: 0; transition: opacity var(--llx-motion-state, 240ms) ease-out; }
.lldn .lldn-carregado[data-pronto] { opacity: 1; }
```

```js
botaoCarregar.addEventListener("click", () => {
  botaoCarregar.disabled = true;
  carregado.removeAttribute("data-pronto");
  carregado.hidden = true;
  esqueleto.hidden = false;
  const clones = $$("span", esqueleto);
  clones.forEach((s) => { s.style.animation = "none"; void s.offsetWidth; s.style.animation = ""; });
  setTimeout(() => {
    esqueleto.hidden = true;
    carregado.hidden = false;
    requestAnimationFrame(() => carregado.setAttribute("data-pronto", ""));
    botaoCarregar.disabled = false;
  }, 1200);
});
```

## 30. Tokens exuberantes sobre o esqueleto de 26 sites (extensão, adaptada)

Mantém 1200, base 4, 80, 24 e 16 do guia e sobe cor, brilho e escala; cada decisão é um token nomeado.

```css
@import "tailwindcss";
@theme {
  --color-marca: oklch(0.62 0.27 295);
  --color-marca-2: oklch(0.72 0.25 25);
  --color-canvas: oklch(0.98 0.01 80);
  --color-ink: oklch(0.2 0.02 290);
  --container-max: 1200px;
  --spacing-section: 80px;
  --radius-card: 16px;
  --shadow-brilho: 0 20px 60px color-mix(in oklch, var(--color-marca) 40%, transparent);
}
:root[data-theme="dark"] {
  --color-canvas: oklch(0.16 0.03 290);
  --color-ink: oklch(0.96 0.01 80);
}
.cartao { padding: 24px; display: grid; gap: 16px; border-radius: var(--radius-card); box-shadow: var(--shadow-brilho); }
.cartao:hover { background: color-mix(in oklch, var(--color-marca) 88%, white); }
```
