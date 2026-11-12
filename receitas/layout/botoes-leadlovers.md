# Receitas de botão do leadlovers2026
Fonte: guia Botões do leadlovers2026, brasilgeo.ai/leadlovers2026/design/botoes/ (2026), blocos do guia, literais. Regras e números em `orientacoes/layout/35-botoes-leadlovers.md`. Os blocos de cor, forma e movimento do botão ficam nas receitas de `fundamentos`.

## 1. Contrato em CSS puro: base, variantes por atributo, foco e estados

Variante por `data-v` e `data-t`, hover só em botão ativo, disabled e aria-disabled com o mesmo visual, tudo em `@layer components`.

```css
@layer components {
  :root {
    --marca: #174fc4;
    --marca-forte: #103b96;
    --sobre-marca: #ffffff;
    --superficie: #ffffff;
    --foco: #172554;
    --raio-botao: .5rem;
  }

  .botao {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: .5rem;
    min-block-size: 2.75rem;
    padding: .625rem 1rem;
    border: 2px solid transparent;
    border-radius: var(--raio-botao);
    background: var(--marca);
    color: var(--sobre-marca);
    font: inherit;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
  }

  .botao[data-v="secundario"] {
    background: var(--superficie);
    border-color: var(--marca);
    color: var(--marca);
  }

  .botao[data-t="compacto"] {
    min-block-size: 2.5rem;
    padding: .375rem .75rem;
  }

  .botao:focus-visible {
    outline: 3px solid var(--foco);
    outline-offset: 3px;
  }

  .botao:not(:disabled):not([aria-disabled="true"]):hover {
    background: var(--marca-forte);
  }
  .botao[data-v="secundario"]:not(:disabled):not([aria-disabled="true"]):hover {
    background: color-mix(in oklab, var(--marca) 10%, var(--superficie));
  }

  .botao:disabled,
  .botao[aria-disabled="true"] {
    cursor: not-allowed;
    border-style: dashed;
  }

  .botao[aria-busy="true"] {
    cursor: wait;
  }

  .botao svg {
    inline-size: 1.25em;
    block-size: 1.25em;
    flex: none;
  }
}
```

## 2. Contrato em Tailwind 4: tema, utilitário e uso no HTML

`@theme` gera os utilitários de cor, `@utility botao` guarda a base e as variantes por atributo vão na classe do elemento.

```css
@import "tailwindcss";

@theme {
  --color-marca: #174fc4;
  --color-sobre-marca: #ffffff;
  --color-superficie: #ffffff;
  --color-foco: #172554;
  --radius-botao: .5rem;
}

@utility botao {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .5rem;
  min-height: 2.75rem;
  padding: .625rem 1rem;
  border: 2px solid transparent;
  border-radius: var(--radius-botao);
  background: var(--color-marca);
  color: var(--color-sobre-marca);
  font-weight: 600;
  text-decoration: none;

  &:focus-visible {
    outline: 3px solid var(--color-foco);
    outline-offset: 3px;
  }
}

/* Uso no HTML */
<a href="/colecao"
   data-v="secundario"
   class="botao data-[v=secundario]:bg-superficie
          data-[v=secundario]:text-marca
          data-[v=secundario]:border-marca
          aria-disabled:cursor-not-allowed
          aria-busy:cursor-wait">
  Ver coleção
</a>
```

## 3. Contrato em React 19: link ou ação com estado de carregamento

União discriminada: `href` renderiza `<a>`, sem ele renderiza `<button type="button">`; `carregando` vira aria-busy e aria-disabled e bloqueia a ativação.

```tsx
import type { MouseEventHandler, ReactNode } from "react";

type Base = {
  children: ReactNode;
  variante?: "primario" | "secundario";
  tamanho?: "padrao" | "compacto";
  carregando?: boolean;
  icone?: ReactNode;
};

type Props = Base & (
  | {
      href: string;
      type?: never;
      onClick?: never;
    }
  | {
      href?: never;
      type?: "button" | "submit" | "reset";
      onClick?: MouseEventHandler<HTMLButtonElement>;
    }
);

export function Botao(props: Props) {
  const {
    variante = "primario",
    tamanho = "padrao",
    carregando = false,
    icone,
    children,
  } = props;

  const atributos = {
    className: "botao",
    "data-v": variante,
    "data-t": tamanho,
    "aria-busy": carregando || undefined,
    "aria-disabled": carregando || undefined,
  };

  const conteudo = (
    <>
      {icone && <span aria-hidden="true">{icone}</span>}
      <span>{children}</span>
    </>
  );

  if (props.href !== undefined) {
    return (
      <a
        {...atributos}
        href={props.href}
        onClick={(event) => {
          if (carregando) event.preventDefault();
        }}
      >
        {conteudo}
      </a>
    );
  }

  return (
    <button
      {...atributos}
      type={props.type ?? "button"}
      onClick={(event) => {
        if (carregando) {
          event.preventDefault();
          return;
        }
        props.onClick?.(event);
      }}
    >
      {conteudo}
    </button>
  );
}
```

## 4. Dez estados por atributo

Um botão, dez estados: o atributo manda no visual e uma variável interna carrega fundo e texto (blocos de reduced-motion e forced-colors do guia ficam fora desta receita).

```css
/* Um botão, dez estados. Cor por token; o atributo manda no visual. */
.botao {
  --_bg: var(--marca); --_fg: var(--sobre-marca);
  background: var(--_bg); color: var(--_fg);
  transition: background-color .15s ease, transform .12s ease;
}
@media (hover: hover) {
  .botao:hover { --_bg: color-mix(in oklab, var(--marca) 86%, black); }
}
.botao:active { transform: scale(.97); }
.botao:focus-visible { outline: 3px solid var(--marca); outline-offset: 3px; }

/* Indisponível continua focável; o script impede a ação e o motivo é lido. */
.botao[aria-disabled="true"],
.botao:disabled {
  --_bg: color-mix(in oklab, var(--texto) 10%, var(--fundo));
  --_fg: color-mix(in oklab, var(--texto) 62%, var(--fundo));
  transform: none;
}
.botao[aria-busy="true"] { cursor: progress; }
.botao[data-estado="ok"]   { --_bg: var(--sucesso); }
.botao[data-estado="erro"] { --_bg: var(--fundo); --_fg: var(--perigo);
                             border-color: var(--perigo); }
.botao[aria-pressed="true"] { --_bg: var(--marca); --_fg: var(--sobre-marca); }
```

## 5. Área de toque de 44 px num desenho de 32 px

Pseudo-elemento centrado amplia o clique sem empurrar o layout; mantenha 12 px entre compactos.

```css
/* Desenho de 32 px, área de toque de 44 px, sem empurrar o layout. */
.botao-compacto {
  position: relative;
  min-block-size: 32px;
}
.botao-compacto::after {
  content: "";
  position: absolute;
  inset: 50% auto auto 50%;
  inline-size: max(100%, 44px);
  block-size: max(100%, 44px);
  transform: translate(-50%, -50%);
}
/* Vizinhos: deixe pelo menos 12 px entre botões compactos para as áreas não se cruzarem. */
```

## 6. Teste do círculo de 24 px (console, a 390 px de largura)

Lista os alvos menores que 24 px cujo círculo de 24 px encosta noutro alvo.

```js
// Teste do círculo de 24 px: alvo de 24 × 24 px ou espaço para o círculo de 24 px sem tocar vizinho.
// Rode no console da página publicada, a 390 px de largura.
const alvos = [...document.querySelectorAll("a[href], button, [role=button], input, select, summary")]
  .filter((el) => el.offsetParent !== null && !el.closest("p, li"))   // texto em linha é exceção
  .map((el) => ({ el, r: el.getBoundingClientRect() }));

const centro = (r) => [r.left + r.width / 2, r.top + r.height / 2];
const pequeno = ({ r }) => r.width < 24 || r.height < 24;
const cruza = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

const reprovados = alvos.filter((a) => {
  if (!pequeno(a)) return false;
  const [cx, cy] = centro(a.r);
  const circulo = { left: cx - 12, right: cx + 12, top: cy - 12, bottom: cy + 12 };
  return alvos.some((b) => {
    if (b === a) return false;
    if (pequeno(b)) {                       // dois círculos: centros a menos de 24 px
      const [bx, by] = centro(b.r);
      return Math.hypot(cx - bx, cy - by) < 24;
    }
    return cruza(circulo, b.r);             // círculo encosta num alvo grande
  });
});

console.table(reprovados.map(({ el, r }) => ({
  nome: el.getAttribute("aria-label") || el.textContent.trim().slice(0, 40),
  largura: Math.round(r.width), altura: Math.round(r.height),
})));
```

## 7. Cartão inteiro clicável sem link dentro de link

O link mora no título e o `::after` estica a área; ações extras ficam por cima com z-index.

```css
/* Cartão inteiro clicável sem link dentro de link: o título carrega o <a>,
   e o ::after estica a área até as bordas do cartão. */
.cartao { position: relative; }
.cartao h3 a { color: inherit; text-decoration: none; }
.cartao h3 a::after {
  content: "";
  position: absolute;
  inset: 0;                 /* cobre o cartão inteiro */
  border-radius: inherit;
}
/* Botões secundários (salvar, curtir) ficam por cima do link esticado. */
.cartao .acao-extra { position: relative; z-index: 1; }
/* O foco aparece no cartão, não só no título. */
.cartao:has(a:focus-visible) { outline: 3px solid var(--marca); outline-offset: 3px; }
.cartao h3 a:focus-visible { outline: none; }
```

## 8. Barra fixa no celular com teclado virtual

Meta viewport com safe area e `interactive-widget`, barra sticky com `env(safe-area-inset-bottom)` e reserva por `visualViewport` para o Safari.

```html
<!-- viewport-fit=cover libera a área da barra de gestos; resizes-content faz a página
     encolher quando o teclado virtual abre (Chrome no Android). -->
<meta name="viewport"
      content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">

<div class="barra-acao">
  <p class="barra-preco">R$ 390 <small>ou 3× de R$ 130</small></p>
  <a class="botao" href="/agendar/">Agendar a primeira sessão</a>
</div>

<style>
  .barra-acao {
    position: sticky; bottom: 0;
    display: flex; gap: 12px; align-items: center;
    padding: 12px 16px max(12px, env(safe-area-inset-bottom));
    background: var(--fundo); border-top: 1px solid var(--borda);
  }
  .barra-acao .botao { flex: 1; min-block-size: 48px; }
  /* O conteúdo rola por trás sem esconder o elemento focado. */
  html { scroll-padding-block-end: 96px; }
</style>

<script>
  // Safari: sem interactive-widget, acompanha o teclado pelo visualViewport.
  const barra = document.querySelector(".barra-acao");
  if (window.visualViewport && !CSS.supports("bottom: env(keyboard-inset-height)")) {
    const ajustar = () => {
      const tampa = innerHeight - (visualViewport.height + visualViewport.offsetTop);
      barra.style.transform = `translateY(${-Math.max(0, tampa)}px)`;
    };
    visualViewport.addEventListener("resize", ajustar);
    visualViewport.addEventListener("scroll", ajustar);
  }
</script>
```

## 9. Barra de ferramentas com tabindex rotativo

Um Tab entra na barra, setas, Home e End andam entre os botões; alternâncias guardam `aria-pressed`.

```js
// Barra de ferramentas (padrão Toolbar do APG): um Tab para entrar, setas para andar.
// HTML: <div role="toolbar" aria-label="Formatação"> com <button>s dentro.
export function ligarBarra(barra) {
  const botoes = [...barra.querySelectorAll("button:not([disabled])")];
  botoes.forEach((b, i) => (b.tabIndex = i === 0 ? 0 : -1));

  barra.addEventListener("keydown", (e) => {
    const atual = botoes.indexOf(document.activeElement);
    if (atual < 0) return;
    const destino = {
      ArrowRight: (atual + 1) % botoes.length,
      ArrowLeft: (atual - 1 + botoes.length) % botoes.length,
      Home: 0,
      End: botoes.length - 1,
    }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    botoes[atual].tabIndex = -1;          // só um botão fica na ordem do Tab
    botoes[destino].tabIndex = 0;
    botoes[destino].focus();
  });

  // Alternâncias (negrito, itálico) guardam o estado em aria-pressed.
  barra.addEventListener("click", (e) => {
    const b = e.target.closest("button[aria-pressed]");
    if (b) b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
  });
}
```

## 10. Botão de e-mail: tabela, VML para o Outlook clássico e modo escuro

Tabela para todos, `v:roundrect` em comentário condicional só para o Word, `[data-ogsc]` e `[data-ogsb]` para o Outlook.com, cor escrita (e-mail não lê variável CSS).

```html
<!-- No <head>: declarar os dois temas para os clientes que respeitam. -->
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<style>
  @media (prefers-color-scheme: dark) {
    .botao-email { background-color: #7fd0ea !important; color: #07202b !important; }
  }
  /* Outlook.com e o novo Outlook marcam o modo escuro com estes atributos. */
  [data-ogsb] .botao-email { background-color: #7fd0ea !important; }
  [data-ogsc] .botao-email { color: #07202b !important; }
  @media only screen and (max-width: 600px) {
    .botao-email { display: block !important; width: 100% !important; box-sizing: border-box; }
  }
</style>

<!-- No corpo: tabela, VML só para o Outlook clássico e o link para todos os outros. -->
<table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
  <tr>
    <td align="center" bgcolor="#0f5e7a" style="border-radius:10px;">
      <!--[if mso]>
      <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word"
        href="https://exemplo.com.br/confirmar?utm_source=email" arcsize="21%" stroke="f"
        fillcolor="#0f5e7a" style="height:48px;v-text-anchor:middle;width:240px;">
        <w:anchorlock/>
        <center style="color:#ffffff;font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">
          Confirmar presença
        </center>
      </v:roundrect>
      <![endif]-->
      <!--[if !mso]><!-->
      <a class="botao-email" href="https://exemplo.com.br/confirmar?utm_source=email"
         style="display:inline-block;padding:14px 28px;border-radius:10px;
                background-color:#0f5e7a;background-image:linear-gradient(#0f5e7a,#0f5e7a);
                color:#ffffff;font:bold 16px/20px Arial,sans-serif;text-decoration:none;">
        Confirmar presença
      </a>
      <!--<![endif]-->
    </td>
  </tr>
</table>
<!-- E-mail não lê variável de CSS: aqui a cor vai escrita. O background-image repetindo
     a cor impede que o Gmail do celular inverta o fundo do botão. -->
```

## 11. Invoker Commands: diálogo e comando próprio, com reserva

`commandfor` e `command` abrem e fecham o diálogo sem script; o comando `--somar` dispara o evento `command`; reserva para navegador sem o recurso.

```html
<!-- O botão diz o que fazer (command) e em quem (commandfor). Nenhuma linha de script. -->
<button type="button" commandfor="excluir" command="show-modal">Excluir lista de contatos</button>

<dialog id="excluir" closedby="any" aria-labelledby="excluir-titulo">
  <h2 id="excluir-titulo">Excluir a lista “Leads de outubro”?</h2>
  <p>São 2.340 contatos. Eles podem ser restaurados por 30 dias.</p>
  <button type="button" commandfor="excluir" command="request-close" value="manter">Manter a lista</button>
  <button type="button" commandfor="excluir" command="close" value="excluir">Excluir 2.340 contatos</button>
</dialog>

<!-- Comando próprio: começa com dois traços e dispara o evento "command" no alvo. -->
<button type="button" commandfor="contador" command="--somar">Somar 1</button>
<output id="contador">0</output>

<script>
  document.getElementById("contador").addEventListener("command", (e) => {
    if (e.command === "--somar") e.target.value = Number(e.target.value) + 1;
  });

  // Reserva para navegadores sem Invoker Commands (antes do Safari 26.2, Chrome 135 e Firefox 144).
  if (!("commandForElement" in HTMLButtonElement.prototype)) {
    document.addEventListener("click", (e) => {
      const b = e.target.closest("button[commandfor]");
      if (!b) return;
      const alvo = document.getElementById(b.getAttribute("commandfor"));
      const cmd = b.getAttribute("command");
      if (cmd === "show-modal") alvo.showModal();
      else if (cmd === "close" || cmd === "request-close") alvo.close(b.value);
      else if (cmd.startsWith("--")) alvo.dispatchEvent(Object.assign(new Event("command"), { command: cmd, source: b }));
    });
  }
</script>
```

## 12. Dica por interesse (interestfor) com popover hint, âncora e reserva

Dica de botão só com ícone: `interestfor` no Chromium, ponteiro e foco com 350 ms de espera nos demais.

```html
<!-- Botão só com ícone: o nome vem do aria-label; a dica repete o nome. -->
<button type="button" class="botao-icone" aria-label="Duplicar campanha"
        interestfor="dica-duplicar">
  <svg aria-hidden="true" focusable="false" width="20" height="20"><use href="#i-bt-copy"></use></svg>
</button>
<div id="dica-duplicar" popover="hint" role="tooltip">Duplicar campanha</div>

<style>
  .botao-icone { anchor-name: --duplicar; }
  #dica-duplicar {
    position-anchor: --duplicar;
    position-area: block-start;          /* acima do botão */
    position-try-fallbacks: flip-block;  /* sem espaço, vai para baixo */
    margin: 8px 0;
  }
</style>

<script>
  // Reserva: sem interestfor, mostra a dica no foco e no ponteiro, com 350 ms de espera.
  const b = document.querySelector(".botao-icone");
  const dica = document.getElementById("dica-duplicar");
  if (!("interestForElement" in HTMLButtonElement.prototype) && dica.showPopover) {
    let t;
    const mostrar = () => { clearTimeout(t); t = setTimeout(() => dica.showPopover(), 350); };
    const esconder = () => { clearTimeout(t); t = setTimeout(() => dica.hidePopover(), 150); };
    b.addEventListener("pointerenter", mostrar);
    b.addEventListener("pointerleave", esconder);
    b.addEventListener("focus", mostrar);
    b.addEventListener("blur", esconder);
  }
</script>
```

## 13. Envio seguro: guarda, aviso, foco e Idempotency-Key

Um envio por intenção: guarda no `submit`, `aria-disabled` no lugar de `disabled`, rótulo estável e erro que devolve o botão com o motivo.

```js
// Um envio por intenção: guarda no submit, aviso, foco preservado e volta com o motivo.
const form = document.querySelector("#inscricao");
const botao = form.querySelector("button[type=submit]");
const aviso = document.querySelector("#inscricao-status");   // <p role="status">
const erro = document.querySelector("#inscricao-erro");
let pendente = false;
let chave = crypto.randomUUID();     // uma chave por intenção, não por clique

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (pendente) return;                    // segundo clique: nenhuma requisição nova
  pendente = true;

  const rotulo = botao.querySelector(".rotulo");
  botao.setAttribute("aria-disabled", "true");   // continua focável (disabled tiraria o foco)
  botao.setAttribute("aria-busy", "true");
  rotulo.textContent = "Enviando…";               // min-inline-size no CSS segura a largura
  aviso.textContent = "Enviando a inscrição.";

  try {
    const resposta = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { "Idempotency-Key": chave },   // o servidor recusa o duplicado
    });
    if (!resposta.ok) throw new Error(String(resposta.status));
    rotulo.textContent = "Inscrição enviada";
    chave = crypto.randomUUID();          // próxima inscrição, nova chave
    aviso.textContent = "Inscrição enviada. A confirmação chega por e-mail.";
  } catch {
    rotulo.textContent = "Tentar de novo";
    erro.hidden = false;
    botao.setAttribute("aria-describedby", erro.id);
    aviso.textContent = "Não foi possível enviar. Seus dados continuam no formulário.";
  } finally {
    pendente = false;
    botao.removeAttribute("aria-disabled");
    botao.removeAttribute("aria-busy");
  }
});
```

## 14. Botão de envio no React 19 com useFormStatus

O `pending` vem do `<form action>` pai e vira aria-busy, aria-disabled e guarda do clique.

```tsx
"use client";
import { useFormStatus } from "react-dom";

// React 19: o estado de envio vem do <form action={...}> pai, sem useState.
export function BotaoEnviar({ children = "Enviar inscrição" }: { children?: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      aria-disabled={pending}
      aria-busy={pending}
      onClick={(e) => { if (pending) e.preventDefault(); }}   // guarda contra o segundo clique
      className="botao min-w-56"
    >
      {pending ? (
        <>
          <span className="giro" aria-hidden="true" />
          Enviando…
        </>
      ) : (
        children
      )}
    </button>
  );
}

// Uso:
// <form action={inscrever}>
//   <input name="email" type="email" required />
//   <BotaoEnviar />
// </form>
```

## 15. Botão de IA: gerar, parar no mesmo lugar e gerar outra versão

Segundo clique aborta com `AbortController`, o início e o fim vão para uma região de status e a versão anterior fica guardada.

```js
// Botão de IA: gerar, parar no mesmo lugar, anunciar início e fim, gerar outra versão.
const botao = document.querySelector("#resumir");          // <button>Resumir a conversa</button>
const saida = document.querySelector("#resumo");           // caixa sem aria-live
const aviso = document.querySelector("#resumo-status");   // <p role="status">
const versoes = [];
let controle = null;

botao.addEventListener("click", async () => {
  if (controle) { controle.abort(); return; }              // segundo clique = Parar
  controle = new AbortController();
  botao.querySelector(".rotulo").textContent = "Parar";
  aviso.textContent = "Gerando o resumo.";                // uma vez, não a cada palavra
  saida.textContent = "";

  try {
    const r = await fetch("/api/resumo", { method: "POST", signal: controle.signal });
    const leitor = r.body.pipeThrough(new TextDecoderStream()).getReader();
    for (;;) {
      const { value, done } = await leitor.read();
      if (done) break;
      saida.textContent += value;
    }
    versoes.push(saida.textContent);                       // a anterior não se perde
    aviso.textContent = "Resumo pronto. Revise antes de enviar.";
  } catch (e) {
    aviso.textContent = e.name === "AbortError"
      ? "Geração interrompida. O texto parcial ficou na caixa."
      : "Não foi possível resumir agora. Nenhum crédito foi usado.";
  } finally {
    controle = null;
    botao.querySelector(".rotulo").textContent = "Resumir a conversa";
    botao.focus();
  }
});
// Atenção: abortar a conexão nem sempre interrompe o processamento e a cobrança no servidor;
// se a API tiver rota de cancelamento, chame-a também.
```

## 16. Botão dividido com popover e anchor positioning

Dois alvos irmãos, menu em popover ancorado à seta com `position-try-fallbacks`, `aria-expanded` sincronizado pelo evento `toggle` e setas entre itens.

```html
<div class="dividido" role="group" aria-label="Publicar">
  <button type="button" class="botao" id="publicar-agora">Publicar agora</button>
  <button type="button" class="botao seta" aria-label="Outras formas de publicar"
          popovertarget="menu-publicar" aria-haspopup="menu" aria-expanded="false">
    <svg aria-hidden="true" focusable="false" width="20" height="20"><use href="#i-bt-chevron-down"></use></svg>
  </button>
</div>
<div id="menu-publicar" popover role="menu" aria-label="Outras formas de publicar">
  <button type="button" role="menuitem">Agendar publicação</button>
  <button type="button" role="menuitem">Publicar para teste</button>
  <button type="button" role="menuitem">Salvar como rascunho</button>
</div>

<style>
  .dividido .botao:first-child { border-start-end-radius: 0; border-end-end-radius: 0; }
  .dividido .seta { border-start-start-radius: 0; border-end-start-radius: 0; }
  /* Âncora: o menu nasce embaixo da seta e vira para cima se faltar espaço. */
  @supports (anchor-name: --a) {
    .dividido .seta { anchor-name: --seta-publicar; }
    #menu-publicar {
      position-anchor: --seta-publicar;
      position-area: block-end span-inline-start;
      position-try-fallbacks: flip-block, flip-inline;
      margin: 6px 0; inset: auto;
    }
  }
</style>

<script>
  // aria-expanded acompanha o popover; setas andam entre os itens (padrão Menu Button).
  const seta = document.querySelector(".dividido .seta");
  const menu = document.getElementById("menu-publicar");
  menu.addEventListener("toggle", (e) => {
    seta.setAttribute("aria-expanded", String(e.newState === "open"));
    if (e.newState === "open") menu.querySelector("[role=menuitem]").focus();
  });
  menu.addEventListener("keydown", (e) => {
    const itens = [...menu.querySelectorAll("[role=menuitem]")];
    const i = itens.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); itens[(i + 1) % itens.length].focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); itens[(i - 1 + itens.length) % itens.length].focus(); }
  });
</script>
```

## 17. Os seis casos de elemento

Link com cara de botão, ação, envio, menu, alternância e sair da conta por formulário POST, mais os dois erros a evitar.

```html
<!-- 1. Leva a outro endereço: link, mesmo com cara de botão. -->
<a class="botao" href="/relatorios/outubro/">Ver relatório</a>

<!-- 2. Faz algo na tela: botão com type explícito. -->
<button class="botao" type="button">Aplicar filtro</button>

<!-- 3. Envia o formulário. -->
<button class="botao" type="submit">Enviar inscrição</button>

<!-- 4. Abre um menu: o estado aberto ou fechado vai para o leitor de tela. -->
<button class="botao" type="button" aria-haspopup="menu" aria-expanded="false"
        aria-controls="menu-campanha">Opções da campanha</button>

<!-- 5. Liga e desliga: o nome fica igual, o estado muda. -->
<button class="botao" type="button" aria-pressed="false">Silenciar notificações</button>

<!-- 6. Muda estado no servidor (sair, excluir): formulário POST. -->
<form method="post" action="/sair">
  <button class="botao" type="submit">Sair da conta</button>
</form>

<!-- Nunca: --> <div class="botao" onclick="abrir()">Ver relatório</div>
<!-- Nunca: --> <a class="botao" href="#" onclick="abrir()">Ver relatório</a>
```

## 18. Inventário dos controles da página

Conta no console quantos `a`, `button`, `role=button` e `onclick` existem e quantos `href="#"`.

```js
const sel = 'a, button, [role=button], [onclick]';
const contagem = {};
document.querySelectorAll(sel).forEach((el) => {
  let chave = el.tagName.toLowerCase();
  if (el.getAttribute('href') === '#') chave += '[href=#]';
  if (el.hasAttribute('onclick')) chave += '[onclick]';
  contagem[chave] = (contagem[chave] || 0) + 1;
});
console.table(contagem);
```

## 19. iOS 26: botões em SwiftUI com Liquid Glass

Estilos `.glassProminent` e `.glass`, forma cápsula, retorno tátil e ícone sozinho com alvo de 44 pt.

```swift
import SwiftUI

// iOS 26 · Liquid Glass. Os estilos .glass e .glassProminent são do SDK 26.
struct BotoesDaConsulta: View {
    @State private var confirmou = 0

    var body: some View {
        VStack(spacing: 16) {
            Button("Confirmar consulta") { confirmou += 1 }
                .buttonStyle(.glassProminent)       // ação principal
                .buttonBorderShape(.capsule)
                .controlSize(.extraLarge)
                .sensoryFeedback(.success, trigger: confirmou)

            Button("Remarcar") { }
                .buttonStyle(.glass)                // alternativa
                .controlSize(.large)

            Button("Cancelar consulta", role: .destructive) { }
                .buttonStyle(.bordered)

            // Ícone sozinho: rótulo para o VoiceOver e alvo de 44 pt.
            Button { } label: {
                Image(systemName: "map")
                    .frame(minWidth: 44, minHeight: 44)
                    .contentShape(.rect)
            }
            .accessibilityLabel("Abrir o mapa da clínica")
        }
        .toolbar {
            ToolbarItem(placement: .cancellationAction) { Button("Fechar", role: .cancel) { } }
            ToolbarItem(placement: .confirmationAction) { Button("Salvar", role: .confirm) { } }
        }
    }
}
```

## 20. Android: botões em Jetpack Compose com Material 3 Expressive

Botão com forma que muda ao pressionar, tonal, texto e botão dividido; `LocalMinimumInteractiveComponentSize` garante 48 dp.

```kotlin
// Jetpack Compose · Material 3 Expressive (APIs experimentais anotadas).
@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun BotoesDaConsulta(onConfirmar: () -> Unit) {
    val haptics = LocalHapticFeedback.current
    val altura = ButtonDefaults.MediumContainerHeight          // 56 dp

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        // A forma muda ao pressionar (shapes: repouso e pressionado).
        Button(
            onClick = { onConfirmar(); haptics.performHapticFeedback(HapticFeedbackType.Confirm) },
            shapes = ButtonDefaults.shapesFor(altura),
            contentPadding = ButtonDefaults.contentPaddingFor(altura),
            modifier = Modifier.heightIn(min = altura)
        ) { Text("Confirmar consulta") }

        FilledTonalButton(onClick = { }) { Text("Remarcar") }
        TextButton(onClick = { }) { Text("Cancelar consulta") }

        // Botão dividido: ação padrão + menu com as alternativas.
        SplitButtonLayout(
            leadingButton = {
                SplitButtonDefaults.LeadingButton(onClick = { }) { Text("Enviar lembrete") }
            },
            trailingButton = {
                SplitButtonDefaults.TrailingButton(checked = false, onCheckedChange = { }) {
                    Icon(Icons.Default.KeyboardArrowDown, contentDescription = "Outras formas de enviar")
                }
            }
        )
    }
    // LocalMinimumInteractiveComponentSize garante 48 dp de toque mesmo no botão de 32 dp.
}
```
