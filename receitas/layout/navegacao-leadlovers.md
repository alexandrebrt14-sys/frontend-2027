# Receitas de navegação do leadlovers2026
Fonte: guia Navegação do leadlovers2026, brasilgeo.ai/leadlovers2026/design/navegacao/ (2026), blocos do guia e das oficinas, literais. Regras e números em `orientacoes/layout/29-navegacao-leadlovers.md`.

## 1. Mega menu: atraso de hover que cancela o agendamento anterior

Pointer entra agenda a troca; focus e click trocam na hora e limpam o agendamento pendente (atraso de 300 a 500 ms em produção).

```js
var atraso = 300, marcador = null, atual = -1;
function pintar(i) {
  if (i === atual) return;
  atual = i;
  itens.forEach(function (b, j) { b.setAttribute("aria-expanded", i === j ? "true" : "false"); });
  /* ...monta o painel do item i... */
}
function agendar(i) {
  if (marcador) clearTimeout(marcador);
  if (!atraso) { pintar(i); return; }
  marcador = setTimeout(function () { pintar(i); }, atraso);
}
itens.forEach(function (b, i) {
  b.addEventListener("pointerenter", function () { agendar(i); });
  b.addEventListener("focus", function () { if (marcador) clearTimeout(marcador); pintar(i); });
  b.addEventListener("click", function () { if (marcador) clearTimeout(marcador); pintar(i); });
});
```

## 2. Painel de menu: só transform e opacity, com reserva para navegador sem linear()

Bézier de saída vem primeiro e o `linear()` de 30 pontos (expo.out amostrado) vem depois; vale a última que o navegador entende.

```css
/* Painel do menu: só transform e opacity, resolvidos na composição. */
.menu-painel {
  --menu-ms: 220ms;
  opacity: 0;
  transform: translateY(-8px) scale(0.98);
  transform-origin: top center;
  /* Reserva: Bézier de saída para quem ignora linear(). */
  transition:
    transform var(--menu-ms) cubic-bezier(0.215, 0.61, 0.355, 1),
    opacity var(--menu-ms) cubic-bezier(0.215, 0.61, 0.355, 1);
  /* expo.out amostrado: o navegador que entende linear() fica com esta. */
  transition-timing-function: linear(
    0, 0.213, 0.38, 0.512, 0.616, 0.697, 0.762, 0.812, 0.852, 0.884,
    0.908, 0.928, 0.943, 0.955, 0.965, 0.972, 0.978, 0.983, 0.986, 0.989,
    0.992, 0.993, 0.995, 0.996, 0.997, 0.997, 0.998, 0.998, 0.999, 1
  );
}
.menu-painel.is-aberto {
  opacity: 1;
  transform: none;
}
.menu-painel[hidden] { display: none; }
```

## 3. Abrir e fechar o painel com o estado inicial fixado

Primeira abertura anima igual às seguintes porque o reflow fixa o estado inicial; o fechamento esconde depois da duração mais 40 ms; Esc devolve o foco ao botão.

```js
const botao = document.querySelector("#menu-botao");
const painel = document.querySelector("#menu-painel");
let temporizador = 0;

function duracaoMs() {
  // Lê a duração do próprio CSS, para a espera do fechamento acompanhar o token.
  const valor = getComputedStyle(painel).getPropertyValue("--menu-ms").trim();
  return parseInt(valor, 10) || 220;
}

function abrir() {
  clearTimeout(temporizador);
  painel.hidden = false;
  painel.classList.remove("is-aberto");
  painel.style.transition = "none";
  void painel.offsetWidth; // força o reflow: o estado inicial fica registrado
  painel.style.transition = "";  // devolve a transição declarada no CSS
  painel.classList.add("is-aberto");
  botao.setAttribute("aria-expanded", "true");
}

function fechar(devolverFoco) {
  clearTimeout(temporizador);
  botao.setAttribute("aria-expanded", "false");
  painel.classList.remove("is-aberto");
  // Esconde só depois de a transição terminar.
  temporizador = setTimeout(() => {
    if (botao.getAttribute("aria-expanded") === "false") painel.hidden = true;
  }, duracaoMs() + 40);
  if (devolverFoco) botao.focus();
}

botao.addEventListener("click", () => {
  botao.getAttribute("aria-expanded") === "true" ? fechar(false) : abrir();
});
painel.closest(".menu").addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && botao.getAttribute("aria-expanded") === "true") {
    evento.preventDefault();
    fechar(true);
  }
});
```

## 4. Gerador de linear() e diagnóstico de ultrapassagem (cálculo da oficina de curva)

Converte qualquer função de easing em CSS `linear()` de 30 amostras e acusa curva que passa do ponto final.

```js
const c1 = 1.70158, c3 = c1 + 1, c4 = (2 * Math.PI) / 3;
const CURVAS = {
  power3: { css: "cubic-bezier(0.215, 0.61, 0.355, 1)" },
  expo:   { fn: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)) },
  back:   { fn: (t) => 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2) },
  elastica: { fn: (t) => (t <= 0 ? 0 : t >= 1 ? 1
    : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1) }
};

const PONTOS = 30; // amostras igualmente espaçadas no tempo
const arredondar = (v) => String(Math.round(v * 1000) / 1000);

function linearAmostrado(fn) {
  const valores = [];
  for (let i = 0; i < PONTOS; i++) valores.push(arredondar(fn(i / (PONTOS - 1))));
  return `linear(${valores.join(", ")})`;
}

function cssDaCurva(chave) {
  const curva = CURVAS[chave];
  return curva.css || linearAmostrado(curva.fn);
}

function ultrapassa(fn) {
  for (let i = 0; i <= 100; i++) {
    const y = fn(i / 100);
    if (y > 1.001 || y < -0.001) return true;
  }
  return false;
}

const suportaLinear = CSS.supports("transition-timing-function", "linear(0, 1)");
export function easingAoVivo(chave) {
  const curva = CURVAS[chave];
  if (curva.css) return curva.css;
  return suportaLinear ? cssDaCurva(chave) : "cubic-bezier(0.16, 1, 0.3, 1)";
}
export { cssDaCurva, ultrapassa };
```

## 5. Bézier cúbica por bisseção e traçado da curva em SVG

A oficina resolve `x(t)` por 40 iterações de bisseção e desenha 121 pontos num SVG de tempo por posição.

```js
function bezier(x1, y1, x2, y2) {
  function coord(a, b, t) { var u = 1 - t; return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t; }
  return function (x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    var lo = 0, hi = 1, t = x;
    for (var i = 0; i < 40; i++) {
      t = (lo + hi) / 2;
      if (coord(x1, x2, t) < x) lo = t; else hi = t;
    }
    return coord(y1, y2, t);
  };
}

function desenhar() {
  var fn = CURVAS[estado.curva].fn, d = [];
  for (var i = 0; i <= 120; i++) {
    var t = i / 120, x = 30 + t * 200, y = 160 - fn(t) * 120;
    d.push((i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1));
  }
  traco.setAttribute("d", d.join(" "));
}
```

## 6. Avaliação da duração e da curva (os avisos da oficina)

Limite de 400 ms, ultrapassagem e faixa de 150 a 300 ms viram mensagens com nível ok ou alerta.

```js
function avaliar() {
  var msgs = [];
  var fn = CURVAS[estado.curva].fn;
  if (estado.ms > 400) msgs.push("Menu lento demais para uso diário: " + estado.ms + " ms passa do limite de 400 ms que este guia adota.");
  if (ultrapassa(fn)) msgs.push("A curva " + CURVAS[estado.curva].nome + " tem ultrapassagem: o painel passa do lugar final e volta, e o balanço chama atenção para si.");
  if (estado.curva === "linear") msgs.push("Velocidade constante parece mecânica; uma curva de saída responde mais rápido ao clique.");
  if (estado.curva === "ease-in") msgs.push("Começar devagar atrasa justo o instante em que a pessoa espera resposta.");
  if (!msgs.length) {
    msgs.push(estado.ms < 150
      ? "Curva de saída em " + estado.ms + " ms: rápido a ponto de o movimento quase sumir, o que também é aceitável."
      : estado.ms <= 300
        ? "Curva de saída em " + estado.ms + " ms: dentro da faixa de 150 a 300 ms que este guia recomenda para menu."
        : "Curva de saída em " + estado.ms + " ms: aceitável, perto do limite de 400 ms.");
  }
  aviso.textContent = msgs.join(" ");
  aviso.setAttribute("data-nivel", (estado.ms > 400 || ultrapassa(fn)) ? "alerta" : "ok");
}
```

## 7. CSS gerado pela oficina (curva power3.out em 220 ms)

Saída padrão da oficina: duas propriedades animadas, uma só curva.

```css
/* Painel do menu: anima só transform e opacity. */
.menu-painel {
  transition:
    transform 220ms cubic-bezier(0.215, 0.61, 0.355, 1),
    opacity 220ms cubic-bezier(0.215, 0.61, 0.355, 1);
}
```

## 8. Gaveta que respeita o botão voltar (estado mesclado, entrada própria, sincronização)

Abrir faz `pushState` com estado mesclado e chave de namespace; fechar chama `history.back()` só quando a entrada é da gaveta; `popstate` sincroniza sem empurrar.

```js
const CHAVE = "brasilgeoOficinasV1";
const gaveta = document.querySelector("#of-gaveta");
const gatilho = document.querySelector("#of-gaveta-abrir");

const estado = () => (history.state && typeof history.state === "object" ? history.state : {});
const proprio = () => estado()[CHAVE] || {};
const mesclado = (valor) => ({ ...estado(), [CHAVE]: { ...proprio(), ...valor } });

let fechando = false; // bandeira contra dois back() seguidos

function abrir() {
  if (fechando || gaveta.open) return;
  history.pushState(mesclado({ drawer: true }), "", location.href);
  sincronizar();
}

function fechar() {
  if (fechando) return;
  if (proprio().drawer) {
    fechando = true;
    history.back();
  } else {
    // Sem entrada própria (chegou por link, por exemplo): fecha direto.
    gaveta.close();
    gatilho.focus({ preventScroll: true });
  }
}

// A sincronização só lê o histórico; nunca empurra entrada.
function sincronizar(devolverFoco = false) {
  fechando = false;
  const aberta = proprio().drawer === true;
  if (aberta && !gaveta.open) gaveta.showModal();
  if (!aberta && gaveta.open) {
    gaveta.close();
    if (devolverFoco) gatilho.focus({ preventScroll: true });
  }
  gatilho.setAttribute("aria-expanded", String(aberta));
}

// Esc dispara "cancel" no dialog; interceptamos para passar pela regra.
gaveta.addEventListener("cancel", (evento) => { evento.preventDefault(); fechar(); });

// Clique no fundo escurecido: o alvo é o próprio dialog, fora da caixa.
gaveta.addEventListener("click", (evento) => {
  if (evento.target !== gaveta) return;
  const r = gaveta.getBoundingClientRect();
  const fora = evento.clientX < r.left || evento.clientX > r.right
    || evento.clientY < r.top || evento.clientY > r.bottom;
  if (fora) fechar();
});

gatilho.addEventListener("click", abrir);
gaveta.querySelector("[data-of-close]").addEventListener("click", fechar);
window.addEventListener("popstate", () => sincronizar(true));
sincronizar(); // estado inicial: cobre recarga com drawer já gravado
```

## 9. CSS mínimo da gaveta modal

Dialog centralizado com fundo escurecido clicável e entrada de 180 ms.

```css
#of-gaveta {
  width: min(92vw, 420px);
  margin: auto;                /* centraliza no viewport */
  padding: 20px;
  border: 1px solid var(--of-line);
  border-radius: 12px;
  color: var(--of-ink);
  background: var(--of-bg);
}
#of-gaveta::backdrop {
  background: rgb(0 0 0 / 0.45); /* fundo escurecido clicável */
}
#of-gaveta[open] { animation: of-gaveta-entrar 180ms ease-out; }
@keyframes of-gaveta-entrar {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}
```

## 10. Catálogo que mora na URL: leitura normalizada e construção do próximo endereço

A URL é a única fonte do estado: ordem só `az` ou `za`, página de 1 a 99, busca com no máximo 80 caracteres, chave vazia removida.

```js
function ler() {
  const p = new URL(location.href).searchParams;
  const bruto = p.get("of_pagina") || "1";
  const valido = /^\d+$/.test(bruto) && Number(bruto) >= 1;
  return {
    q: (p.get("of_busca") || "").slice(0, 80),
    sort: p.get("of_ordem") === "za" ? "za" : "az",
    page: valido ? Math.min(99, Number(bruto)) : 1,
    item: p.get("of_item") || "",
    invalido: !valido
  };
}

function urlPara(valores) {
  const url = new URL(location.href);
  for (const [chave, valor] of Object.entries(valores)) {
    if (valor === "" || valor == null) url.searchParams.delete(chave);
    else url.searchParams.set(chave, String(valor));
  }
  url.hash = valores.of_item ? "of-catalogo-detalhe" : "oficina-catalogo-url";
  return url;
}
```

## 11. Navegar guardando o contexto de retorno e restaurar rolagem e foco

`replaceState` grava rolagem e foco na entrada atual antes do `pushState`; `popstate` relê a URL, renderiza e repõe os dois em `requestAnimationFrame`.

```js
function navegar(valores, idFocado) {
  history.replaceState(mesclado({
    catalogue: { x: scrollX, y: scrollY, focus: idFocado || document.activeElement?.id || "" }
  }), "", location.href);
  history.pushState(mesclado({ catalogue: null, catalogueEntry: true }), "", urlPara(valores));
  renderizar(false, true);
}

window.addEventListener("popstate", () => renderizar(true));

function restaurar() {
  const salvo = proprio().catalogue;
  if (!salvo) return;
  requestAnimationFrame(() => {
    document.getElementById(salvo.focus)?.focus({ preventScroll: true });
    window.scrollTo({ left: salvo.x || 0, top: salvo.y || 0, behavior: "instant" });
  });
}
```

## 12. Renderização com serial, cancelamento, falha com repetição e página corrigida

Resposta atrasada é descartada pelo número de série; página inválida é corrigida por `replaceState` sem criar entrada; falha mantém a busca.

```js
let serial = 0;
let controlador = null; // AbortController da busca em voo, quando há API

async function renderizar(doHistorico = false, moverFoco = false) {
  const pedido = ++serial;
  const v = ler();
  campoBusca.value = v.q;
  campoOrdem.value = v.sort;
  lista.setAttribute("aria-busy", "true");
  botaoRepetir.hidden = true;

  controlador?.abort();
  controlador = new AbortController();
  let itens;
  try {
    itens = await buscar(v, controlador.signal); // fetch(...) ou filtro local
  } catch (erro) {
    if (erro.name === "AbortError" || pedido !== serial) return; // já superada
    lista.removeAttribute("aria-busy");
    status.textContent = "A busca falhou. Seu termo foi preservado; tente novamente.";
    botaoRepetir.hidden = false; // repetir = renderizar() com a mesma URL
    return;
  }
  if (pedido !== serial) return; // chegou atrasada: descarta sem tocar na tela

  const paginas = Math.max(1, Math.ceil(itens.length / 4));
  const pagina = Math.min(v.page, paginas);
  if (pagina !== v.page || v.invalido) {
    history.replaceState(estado(), "", urlPara({ of_pagina: pagina, of_item: "" }));
  }
  desenharLista(itens.slice((pagina - 1) * 4, pagina * 4), pagina, paginas);
  lista.removeAttribute("aria-busy");
  status.textContent = `${itens.length} materiais; página ${pagina} de ${paginas}.`
    + (v.invalido ? " A página inválida foi ajustada ao intervalo disponível." : "");

  if (doHistorico) restaurar();           // repõe rolagem e foco guardados
  else if (moverFoco) status.focus({ preventScroll: true });
}
```

## 13. Contrato do servidor: mesma URL, mesma lista no HTML, links de página reais

Handler de rota (Next.js App Router, Astro ou Hono) com validação dos parâmetros, `aria-current` na página atual e `noindex` em busca livre.

```ts
export async function GET(request: Request) {
  const url = new URL(request.url);
  const termo = (url.searchParams.get("of_busca") ?? "").slice(0, 80);
  const ordem = url.searchParams.get("of_ordem") === "za" ? "za" : "az";
  const paginaBruta = url.searchParams.get("of_pagina") ?? "1";
  const pagina = /^\d+$/.test(paginaBruta) ? Math.min(99, Math.max(1, Number(paginaBruta))) : 1;

  const { itens, total } = await catalogo.buscar({ termo, ordem, pagina, porPagina: 12 });
  const paginas = Math.max(1, Math.ceil(total / 12));

  // Links de página no HTML: rastreáveis e utilizáveis sem JavaScript.
  const links = Array.from({ length: paginas }, (_, i) => {
    const u = new URL(url); u.searchParams.set("of_pagina", String(i + 1));
    return `<a href="${u.pathname}${u.search}"${i + 1 === pagina ? ' aria-current="page"' : ""}>Página ${i + 1}</a>`;
  }).join("");

  // Busca livre fica fora do índice; páginas sem busca podem ser indexadas.
  const robots = termo ? "noindex, follow" : "index, follow";
  return new Response(renderizarHtml({ itens, links, robots }), {
    headers: { "content-type": "text/html; charset=utf-8" }
  });
}
```

## 14. Filtro por texto sem acento, ordenação em português e página de 4 itens

Núcleo local da oficina de catálogo (troque pelo `fetch` em catálogo grande).

```js
const normal = value => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const filtered = cards
  .filter(card => normal(card.textContent).includes(normal(value.q)))
  .sort((a, b) => a.querySelector("h3").textContent.localeCompare(b.querySelector("h3").textContent, "pt-BR") * (value.sort === "za" ? -1 : 1));
const pages = Math.max(1, Math.ceil(filtered.length / 4));
const page = Math.min(value.page, pages);
filtered.slice((page - 1) * 4, page * 4).forEach(card => { card.hidden = false; list.append(card); });
```

## 15. Speculation Rules para o menu principal

Pré-renderização dos links do menu, de fora os que executam ação (sair); no celular de dados use `prefetch` fora do destino de alta probabilidade.

```html
<script type="speculationrules">
{ "prerender": [{ "where": { "and": [
    { "href_matches": "/*" },
    { "not": { "href_matches": "/sair" } },
    { "selector_matches": "nav a" } ] }, "eagerness": "moderate" }] }
</script>
```

## 16. Estado de aba e página na URL com nuqs

Em React, a aba e a página vivem no endereço e o valor padrão vale quando o parâmetro falta.

```tsx
import { useQueryState, parseAsInteger } from "nuqs";
const [aba, setAba] = useQueryState("aba", { defaultValue: "tecido" });
const [pagina, setPagina] = useQueryState("pagina", parseAsInteger.withDefault(1));
```

## 17. Sumário pegajoso: CSS da área que rola, do sumário e da trilha

Seção com margem de rolagem, título pegajoso, item atual com barra lateral e trilha que cresce com a rolagem dentro de `@supports`; a reserva em JavaScript atualiza `--oa-lido`.

```css
.oa-doc-rolagem { position:relative; height:360px; overflow:auto; scroll-behavior:smooth; overscroll-behavior:contain; scroll-timeline:--oa-doc block; }
.oa-doc-rolagem section { scroll-margin-top:52px; padding-top:8px; }
.oa-doc-rolagem h4 { position:sticky; top:0; background:var(--oa-bg); margin:0; padding:10px 0; border-bottom:1px solid var(--oa-line); z-index:1; }
.oa-doc-rolagem section:target h4 { box-shadow:inset 4px 0 0 var(--oa-accent); padding-left:10px; }
.oa-doc-toc { position:sticky; top:0; align-self:start; }
.oa-doc-toc a { display:flex; align-items:center; min-height:40px; padding:4px 10px; border-left:3px solid transparent; border-radius:0 6px 6px 0; }
.oa-doc-toc a[aria-current="true"] { border-left-color:var(--oa-accent); background:var(--oa-soft); font-weight:700; }
.oa-trilha { position:sticky; top:0; z-index:2; height:6px; background:var(--oa-soft); margin:0 -16px; }
.oa-trilha-barra { display:block; height:100%; background:var(--oa-accent); transform-origin:left; transform:scaleX(var(--oa-lido,0)); }
@supports (animation-timeline: scroll()) {
  .oa-trilha-barra { animation:oa-trilha linear both; animation-timeline:--oa-doc; }
}
@keyframes oa-trilha { from { transform:scaleX(0); } to { transform:scaleX(1); } }
```

## 18. Scroll-spy por IntersectionObserver e trilha por JavaScript como reserva

Limiares 0,1, 0,35, 0,6 e 0,9 com raiz no contêiner; a seção de maior razão visível recebe `aria-current` e o rótulo "Você está em N de M".

```js
function marcar(id) {
  if (id === ativo) return; ativo = id;
  links.forEach(function (a) { if (a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  var s = secoes.filter(function (x) { return x.id === id; })[0];
  var n = secoes.indexOf(s) + 1;
  anunciar(aqui, "Você está em " + n + " de " + secoes.length + ": " + (s ? s.querySelector("h4").textContent : ""));
}
if ("IntersectionObserver" in window) {
  var visiveis = {};
  var obs = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) { visiveis[e.target.id] = e.isIntersecting ? e.intersectionRatio : 0; });
    var melhor = secoes.slice().sort(function (a, b) { return (visiveis[b.id] || 0) - (visiveis[a.id] || 0); })[0];
    if (melhor && visiveis[melhor.id] > 0) marcar(melhor.id);
  }, { root: rolagem, threshold: [0.1, 0.35, 0.6, 0.9] });
  secoes.forEach(function (s) { obs.observe(s); });
}
var temTimeline = false;
try { temTimeline = CSS.supports("animation-timeline: scroll()"); } catch (e) {}
if (!temTimeline) {
  rolagem.addEventListener("scroll", function () {
    var max = rolagem.scrollHeight - rolagem.clientHeight;
    var pct = max > 0 ? Math.min(1, rolagem.scrollTop / max) : 1;
    barra.style.setProperty("--oa-lido", pct.toFixed(3));
  }, { passive: true });
}
```

## 19. Paleta de comandos: normalização, pontuação, Recentes e atalho

Prefixo vale 3, "contém" vale 2, subsequência vale 1, no máximo 14 resultados, cinco Recentes em `localStorage` antes de digitar.

```js
function normalizar(t) { return String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
function pontuar(item, q) {
  if (!q) return 1;
  var alvo = normalizar(item.titulo + " " + (item.grupo || "") + " " + (item.sinonimos || ""));
  if (alvo.indexOf(q) === 0) return 3;
  if (alvo.indexOf(q) > -1) return 2;
  // subsequência: "cfg" acha "configurações"
  var i = 0; for (var j = 0; j < alvo.length && i < q.length; j++) if (alvo[j] === q[i]) i++;
  return i === q.length ? 1 : 0;
}
// filtro final: itens com pontuação > 0, ordem decrescente, slice(0, 14)
filtrados = base.map(function (it) { return { it: it, p: pontuar(it, q) }; })
  .filter(function (x) { return x.p > 0; })
  .sort(function (a, b) { return b.p - a.p; })
  .map(function (x) { return x.it; }).slice(0, 14);

function executar(it) {
  recentes = [it.id].concat(recentes.filter(function (x) { return x !== it.id; })).slice(0, 5);
  guardar(CHAVE, JSON.stringify(recentes));
  dlg.close();
}
raiz.addEventListener("keydown", function (ev) {
  if ((ev.ctrlKey || ev.metaKey) && (ev.key === "k" || ev.key === "K")) { ev.preventDefault(); if (dlg.open) dlg.close(); else abrirPaleta(); }
});
entrada.addEventListener("keydown", function (ev) {
  if (ev.key === "ArrowDown") { ev.preventDefault(); selecionar(selecionado + 1); }
  else if (ev.key === "ArrowUp") { ev.preventDefault(); selecionar(selecionado - 1); }
  else if (ev.key === "Enter") { ev.preventDefault(); if (filtrados[selecionado]) executar(filtrados[selecionado]); }
});
dlg.addEventListener("click", function (ev) { if (ev.target === dlg) dlg.close(); });
dlg.addEventListener("close", function () { abrir.focus(); });
```

## 20. Camadas de leitura: tempo por camada a 200 palavras por minuto

O contêiner guarda a camada em `data-mostrar`; o contador soma as palavras dos blocos visíveis.

```js
function aplicar(n) {
  texto.setAttribute("data-mostrar", n);
  botoes.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.nivel === n ? "true" : "false"); });
  var visiveis = $$("[data-nivel]", texto).filter(function (p) { return Number(p.dataset.nivel) <= Number(n); });
  var palavras = visiveis.reduce(function (s, p) { return s + p.textContent.trim().split(/\s+/).length; }, 0);
  anunciar(status, "Camada " + n + " de 3: " + visiveis.length + " blocos visíveis, cerca de " + Math.max(1, Math.round(palavras / 200)) + " minuto(s) de leitura.");
  guardar(CHAVE, n);
}
```

## 21. Sanfona exclusiva e bloco pesquisável pelo Ctrl+F

Mesmo `name` no `<details>` fecha o irmão sem script; `hidden="until-found"` deixa a busca do navegador abrir o bloco e dispara `beforematch`.

```html
<details name="secao-x"><summary>Por que a sanfona exclusiva?</summary>
  <div hidden="until-found">Porque o leitor novo perde o fio quando quatro blocos ficam abertos.</div>
</details>
<details name="secao-x"><summary>Quando ela atrapalha?</summary>
  <div hidden="until-found">Quando a pessoa precisa comparar o conteúdo de dois blocos.</div>
</details>
```

```js
var oculto = $("[hidden='until-found']", raiz);
var suporta = oculto && ("onbeforematch" in oculto);
oculto.addEventListener("beforematch", function () { oculto.classList.add("oa-achado"); });
```

## 22. Movimento sem biblioteca: revelação ao rolar, painel com fade e dobra de altura automática

Estado base visível; `view()` depois do shorthand; `display` e `overlay` em `allow-discrete`; `block-size` na dobra.

```css
.oa-cartoes { display:grid; gap:12px; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); }
.oa-cartao { padding:14px; border:1px solid var(--oa-line); border-radius:8px; background:var(--oa-bg); opacity:1; transform:none; }
@supports (animation-timeline: view()) {
  .oa-cartao { animation:oa-entrar linear both; animation-timeline:view(); animation-range:entry 0% entry 40%; }
}
@keyframes oa-entrar { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:none; } }

.oa-painel { transition:opacity .22s ease-out, transform .22s ease-out, display .22s allow-discrete, overlay .22s allow-discrete; }
.oa-painel[hidden] { opacity:0; transform:translateY(-8px); }
@starting-style { .oa-painel { opacity:0; transform:translateY(-8px); } }

.oa-dobra { interpolate-size:allow-keywords; overflow:clip; block-size:auto; }
.oa-dobra[data-fechada="1"] { block-size:3.2em; }
.oa-dobra { transition:block-size .3s ease-out; }
```

## 23. Painel de capacidade do navegador

Mostra o que o navegador atual entende antes do teste manual de movimento.

```js
suporte.push("view(): " + (CSS.supports("animation-timeline: view()") ? "sim" : "não"));
suporte.push("allow-discrete: " + (CSS.supports("transition-behavior: allow-discrete") ? "sim" : "não"));
suporte.push("@starting-style: " + (typeof CSSStartingStyleRule !== "undefined" ? "sim" : "não"));
suporte.push("interpolate-size: " + (CSS.supports("interpolate-size: allow-keywords") ? "sim" : "não"));
```

## 24. Popover ancorado para glossário, com reserva em JavaScript

Termo é botão com `popovertarget`; a âncora CSS posiciona e vira de lado; sem `anchor-name` o script posiciona por `getBoundingClientRect`.

```css
.oa-popover { padding:12px 14px; border:1px solid var(--oa-line); border-radius:8px; background:var(--oa-bg); max-width:min(320px, calc(100vw - 32px)); box-shadow:0 10px 30px rgba(0,0,0,.18); margin:0; }
.oa-popover::backdrop { background:transparent; }
@supports (anchor-name: --x) {
  .oa-popover[data-ancora] { position:fixed; position-area:block-end; margin-top:6px; position-try-fallbacks:flip-block, flip-inline; }
}
.oa-termo { text-decoration:underline dotted; text-underline-offset:3px; cursor:help; background:transparent; border:0; padding:0; font:inherit; color:var(--oa-accent); }
```

```js
$$("[popovertarget]", raiz).forEach(function (b) {
  var alvo = $("#" + b.getAttribute("popovertarget")); if (!alvo || suportaAncora) return;
  alvo.addEventListener("toggle", function (ev) {
    if (ev.newState !== "open") return;
    var r = b.getBoundingClientRect(); alvo.style.position = "fixed"; alvo.style.transform = "none"; alvo.style.inset = "auto";
    alvo.style.left = Math.max(8, Math.min(r.left, window.innerWidth - alvo.offsetWidth - 8)) + "px";
    alvo.style.top = (r.bottom + 6 + alvo.offsetHeight > window.innerHeight ? r.top - alvo.offsetHeight - 6 : r.bottom + 6) + "px";
  });
});
```

## 25. Gaveta inferior no celular (dialog modal)

Painel que sobe do rodapé, alça de 44 por 5 px, centralizada a partir de 760 px; o dialog devolve o foco ao botão ao fechar.

```css
.oa-gaveta { position:fixed; inset:auto 0 0 0; margin:0; width:100%; max-width:none; max-height:70vh; border:0; border-radius:16px 16px 0 0; padding:18px; background:var(--oa-bg); color:var(--oa-ink); box-shadow:0 -12px 40px rgba(0,0,0,.25); }
.oa-gaveta::backdrop { background:rgba(10,20,30,.45); }
@media (min-width:760px) { .oa-gaveta { inset:auto auto 0 50%; transform:translateX(-50%); width:min(560px,100%); } }
.oa-gaveta .oa-alca { width:44px; height:5px; border-radius:999px; background:var(--oa-line); margin:0 auto 12px; }
.oa-gaveta { transition:opacity .25s ease-out, display .25s allow-discrete, overlay .25s allow-discrete; }
.oa-gaveta:not([open]) { opacity:0; }
@starting-style { .oa-gaveta[open] { opacity:0; } }
```

```js
abrir.addEventListener("click", function () { if (typeof gaveta.showModal === "function") gaveta.showModal(); else gaveta.setAttribute("open", ""); });
gaveta.addEventListener("click", function (ev) { if (ev.target === gaveta) gaveta.close(); });
gaveta.addEventListener("close", function () { abrir.focus(); });
```

## 26. Tabela longa: cabeçalho preso, corte em 12 e cartões abaixo de 600 px

Contêiner de 380 px com rolagem; linhas `data-extra` escondidas até `data-tudo="1"`; cada célula vira linha de grade com o rótulo da coluna.

```css
.oa-tabela-wrap { max-height:380px; overflow:auto; border:1px solid var(--oa-line); border-radius:8px; background:var(--oa-bg); }
.oa-tabela { width:100%; border-collapse:separate; border-spacing:0; }
.oa-tabela thead th { position:sticky; top:0; background:var(--oa-soft); z-index:1; }
.oa-tabela th:first-child, .oa-tabela td:first-child { position:sticky; left:0; background:var(--oa-bg); z-index:1; }
.oa-tabela thead th:first-child { z-index:2; background:var(--oa-soft); }
.oa-tabela tr[data-extra] { display:none; }
.oa-tabela-wrap[data-tudo="1"] tr[data-extra] { display:table-row; }
.oa-tabela tr[data-oculta="1"] { display:none !important; }
.oa-tabela mark { background:#ffe58a; color:#172b40; }
.oa-tabela td.oa-num { text-align:right; font-variant-numeric:tabular-nums; }
@media (max-width:600px) {
  .oa-tabela thead { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); }
  .oa-tabela, .oa-tabela tbody, .oa-tabela tr, .oa-tabela td { display:block; }
  .oa-tabela-wrap[data-tudo="1"] tr[data-extra] { display:block; }
  .oa-tabela tr { border-bottom:4px solid var(--oa-soft); padding:6px 0; }
  .oa-tabela td { border:0; padding:4px 12px; display:grid; grid-template-columns:9em 1fr; gap:8px; }
  .oa-tabela td::before { content:attr(data-rotulo); font-weight:650; color:var(--oa-muted); }
  .oa-tabela td:first-child { position:static; font-weight:700; }
  .oa-tabela td.oa-num { text-align:left; }
}
```

## 27. Tabela longa: contador, busca com destaque e cópia em CSV com ponto e vírgula

A busca abre todas as linhas quando há filtro; o CSV leva só as linhas visíveis, com `;` trocado por `,` dentro das células.

```js
function contar() {
  var visiveis = linhas.filter(function (tr) { return tr.getAttribute("data-oculta") !== "1" && (wrap.getAttribute("data-tudo") === "1" || !tr.hasAttribute("data-extra")); }).length;
  var escondidasPorCorte = wrap.getAttribute("data-tudo") === "1" ? 0 : linhas.filter(function (tr) { return tr.hasAttribute("data-extra") && tr.getAttribute("data-oculta") !== "1"; }).length;
  anunciar(status, visiveis + " de " + linhas.length + " linhas na tela" + (escondidasPorCorte ? ", " + escondidasPorCorte + " escondidas pelo corte de 12" : "") + ".");
  if (botao) botao.textContent = wrap.getAttribute("data-tudo") === "1" ? "Mostrar só as 12 primeiras" : "Mostrar todas as " + linhas.length + " linhas";
}
busca.addEventListener("input", function () {
  var q = busca.value.trim().toLowerCase();
  linhas.forEach(function (tr) {
    var tds = $$("td", tr); tds.forEach(function (td) { td.innerHTML = td.textContent; });
    var bate = !q || tr.textContent.toLowerCase().indexOf(q) > -1;
    tr.setAttribute("data-oculta", bate ? "0" : "1");
    if (q && bate) tds.forEach(function (td) {
      var t = td.textContent, i = t.toLowerCase().indexOf(q); if (i < 0) return;
      td.innerHTML = ""; td.appendChild(document.createTextNode(t.slice(0, i)));
      var m = document.createElement("mark"); m.textContent = t.slice(i, i + q.length); td.appendChild(m); td.appendChild(document.createTextNode(t.slice(i + q.length)));
    });
  });
  if (q) wrap.setAttribute("data-tudo", "1");
  contar();
});
copiar.addEventListener("click", function () {
  var cab = $$("thead th", tabela).map(function (th) { return th.textContent.trim(); }).join(";");
  var corpo = linhas.filter(function (tr) { return tr.getAttribute("data-oculta") !== "1"; }).map(function (tr) { return $$("td", tr).map(function (td) { return td.textContent.trim().replace(/;/g, ","); }).join(";"); });
  var csv = [cab].concat(corpo).join("\n");
  navigator.clipboard.writeText(csv);
});
```

## 28. Trilha por papel com tempo somado

Seções fora da trilha ganham `data-fora="1"` (esmaecidas, no DOM); o total soma `data-min` (palavras divididas por 200).

```css
.oa-secoes li[data-fora="1"] { opacity:.45; }
.oa-secoes li[data-fora="1"] span:first-child { text-decoration:line-through; }
```

```js
function aplicar(papel) {
  var min = 0, n = 0;
  lista.forEach(function (li) {
    var papeis = (li.dataset.papeis || "").split(" ");
    var dentro = papel === "todos" || papeis.indexOf(papel) > -1;
    li.setAttribute("data-fora", dentro ? "0" : "1");
    if (dentro) { min += Number(li.dataset.min || 0); n++; }
  });
  botoes.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.papel === papel ? "true" : "false"); });
  anunciar(total, "Trilha " + (botoes.filter(function (b) { return b.dataset.papel === papel; })[0] || {}).textContent + ": " + n + " seções, cerca de " + min + " minutos.");
  guardar(CHAVE, papel);
}
```

## 29. Tour de três passos com balão ancorado e lista de progresso

Balão `popover="manual"` ancorado a cada alvo (`--oa-tour-N`), com reserva por `getBoundingClientRect`; a lista grava o feito em `localStorage` e o medidor cresce por `scaleX`.

```css
.oa-tour-alvo { outline:3px dashed transparent; outline-offset:4px; border-radius:6px; }
.oa-tour-alvo[data-tour-ativo="1"] { outline-color:var(--oa-warn); }
.oa-tour { padding:14px 16px; border:2px solid var(--oa-warn); border-radius:10px; background:var(--oa-bg); color:var(--oa-ink); max-width:min(340px, calc(100vw - 32px)); margin:0; box-shadow:0 10px 30px rgba(0,0,0,.2); }
@supports (anchor-name: --x) { .oa-tour[data-ancora] { position:fixed; position-area:block-end span-inline-end; margin-top:10px; position-try-fallbacks:flip-block, flip-inline; } }
.oa-medidor { height:10px; border-radius:999px; background:var(--oa-soft); overflow:hidden; margin-top:10px; }
.oa-medidor i { display:block; height:100%; background:var(--oa-ok); transform-origin:left; transform:scaleX(var(--oa-feito,0)); transition:transform .3s ease-out; }
```

```js
passos.forEach(function (p, i) { p.style.anchorName = "--oa-tour-" + i; });
function mostrar(i) {
  if (i >= passos.length) { feito.tour = true; atualizarProgresso(); fechar(); return; }
  atual = i; var p = passos[i];
  passos.forEach(function (x) { x.removeAttribute("data-tour-ativo"); }); p.setAttribute("data-tour-ativo", "1");
  titulo.textContent = p.dataset.tourTitulo; texto.textContent = p.dataset.tourPasso; indice.textContent = "Passo " + (i + 1) + " de " + passos.length;
  prox.textContent = i + 1 === passos.length ? "Concluir" : "Próximo";
  if (suportaAncora) caixa.style.positionAnchor = "--oa-tour-" + i;
  if ("popover" in HTMLElement.prototype) { if (!caixa.matches(":popover-open")) caixa.showPopover(); } else { caixa.hidden = false; }
  if (!suportaAncora) { var r = p.getBoundingClientRect(); caixa.style.position = "fixed"; caixa.style.inset = "auto"; caixa.style.left = Math.max(8, Math.min(r.left, window.innerWidth - caixa.offsetWidth - 8)) + "px"; caixa.style.top = Math.min(r.bottom + 10, window.innerHeight - caixa.offsetHeight - 8) + "px"; }
  prox.focus();
}
function atualizarProgresso() {
  var n = 0; progresso.forEach(function (li) { var ok = !!feito[li.dataset.tarefa]; li.setAttribute("data-feito", ok ? "1" : "0"); if (ok) n++; });
  if (medidor) medidor.style.setProperty("--oa-feito", (n / Math.max(1, progresso.length)).toFixed(2));
  guardar(CHAVE, JSON.stringify(feito));
}
```

## 30. Marcos de leitura: ponto único de medição e relatório de uso

Um só `medir(nome, params)` chama `gtag` quando existe; eventos por elemento da camada de orientação.

```js
function medir(nome, params) {
  if (typeof gtag === "function") gtag("event", nome, params);
}
// nav_sumario {secao} · nav_paleta {item, tipo} · nav_camada {nivel}
// nav_trilha {papel} · nav_tabela {tabela, acao} · nav_tour {passo}
medir("nav_trilha", { papel: "analista" });
```

## 31. Botão que copia o prompt da receita

Botão que copia o texto do bloco de receita e volta ao rótulo original em 1,8 s.

```js
b.addEventListener("click", function () {
  var alvo = $("#" + b.getAttribute("data-alvo")); if (!alvo) return;
  var t = alvo.innerText || alvo.textContent || "", r = b.getAttribute("data-rotulo") || b.textContent; b.setAttribute("data-rotulo", r);
  function ok() { b.textContent = "Prompt copiado"; setTimeout(function () { b.textContent = r; }, 1800); }
  function falha() { b.textContent = "Selecione e copie"; setTimeout(function () { b.textContent = r; }, 2200); }
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, falha); else falha();
});
```
