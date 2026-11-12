# Navegação, overlays e layout por contêiner

Fonte: curso Frontends com Vibecoding, capítulos 10 e 11 (revisão de 26/10/2026).

## Essência

Menu, popover (caixinha presa a um botão), dialog (janela modal que cobre a tela e exige resposta) e carrossel já vêm prontos no navegador: abrir, fechar ao clicar fora, posicionar e desenhar indicadores se pedem por atributo de HTML e regra de CSS, sem script. A biblioteca entra onde o plano B nativo quebra: Floating UI para posição, Base UI para primitivas, cmdk para paleta de comandos, Embla para carrossel. O layout deixa de obedecer à largura da janela e passa a obedecer ao espaço que o componente recebeu (container query), com grade que conta as próprias colunas, subgrid para alinhar cartões vizinhos e alvenaria nativa por `grid-lanes`. No celular, quatro defeitos cobram caro: altura (`100vh`), recortes do aparelho (safe-area), alvo do dedo e teclado do campo.

A versão potente: painéis densos com muitos números por tela no desktop (densidade compacta por style query), a mesma marcação folgada e de alvos grandes no celular, overlays com entrada animada por `@starting-style`, paleta de comandos como atalho universal e gaveta inferior no polegar. Densidade é decisão por breakpoint e por contêiner, nunca um valor único.

## Regras de construção

### Menu e navegação

1. A palavra menu tem quatro sentidos, e cada um pede código diferente: navegação (lista de links entre páginas), menu de ação (editar, excluir; teclado próprio), mostrar e esconder um bloco (botão que declara `aria-expanded`) e barra de programa (quase nunca cabe num site). Escolha o propósito primeiro e a forma depois.
2. Lista de links de navegação não leva `role="menu"`: o papel de menu de programa obriga a implementar teclado inteiro de setas, e a lista só responde ao Tab. Link de menu continua sendo link dentro de `<nav>`.
3. Forma pelo volume de itens: barra horizontal no topo de 5 a 7 links; lista suspensa até 8 itens por categoria (no máximo 2 níveis de aninhamento); mega menu (painel largo de várias colunas) acima de 50 páginas, com atraso ao passar o mouse; gaveta de três traços como navegação secundária no celular; barra inferior no celular de 3 a 5 seções principais, na zona do polegar; barra lateral vertical para painel e produto por assinatura, com modo estreito recolhido e grupos com nome.
4. Acima de 7 links na barra, agrupe categorias ou use mega menu. No celular, leve as 3 a 5 seções mais usadas para a barra inferior; ação usada toda semana não mora só dentro da gaveta.
5. Rótulo diz o destino: Criar conta grátis no lugar de Continuar, Baixar o PDF no lugar de Enviar, Ver planos e preços no lugar de Saiba mais. Essa pista antes do clique é o aroma de informação.
6. Resposta do clique do menu: INP (tempo entre o toque e a resposta na tela, um dos Core Web Vitals) bom até 200 ms, apurado em visitas reais e separado entre celular e computador. Menu lento tem quase sempre código demais rodando no clique.
7. Pré-carregamento dos links do menu principal pela Speculation Rules API. Link que executa ação (sair da conta) fica de fora, porque o pré-carregamento dispararia a ação sem clique.
8. Aba aberta, filtro aplicado e número da página vivem na URL (`/sofas?aba=tecido&cor=cinza&pagina=2`), nunca só na memória da tela. Em React, `nuqs` faz a ligação; sem React, formulário que envia pela URL resolve. Rolagem infinita sem número de página na URL é proibida: prefira paginação ou botão de carregar mais que grave a página.
9. Menu de ação responde a 5 movimentos de teclado: setas movem o foco (circulando do último ao primeiro), Home e End saltam às pontas, uma letra pula ao item que começa com ela, Enter aciona, Esc fecha devolvendo o foco ao botão que abriu. Só um item fica focável por vez (roving tabindex).
10. Gaveta de celular: abre pelo ícone, prende o foco dentro do painel, fecha com Esc ou toque fora, devolve o foco ao botão de origem. Fecha também no botão voltar do aparelho (receita `useFecharNoVoltar`).
11. Item de menu no celular: alvo de 48 px (o confortável do Android; a Apple pede 44).

### Recursos nativos de overlay

12. `popovertarget` num botão abre a caixinha (`popover="auto"`) e o clique fora fecha sozinho. `popover="manual"` para o que o código fecha.
13. `<dialog>` aberto por `showModal()` sobe para a camada de cima, escurece e congela o fundo e leva o foco ao primeiro campo. Só com o atributo `open` a caixa aparece mas a página atrás segue clicável. Feche com `close()` ou `<form method="dialog">`. Todo modal tem fechar visível e tocável de 44 px, e um cancelar.
14. `closedby="any"` fecha o dialog ao clicar fora; `commandfor` e `command="show-modal"` (Invoker Commands API) abrem e fecham por atributo. Onde o comando por atributo falta, o botão fica parado: entra o script mínimo com `showModal` e `close`.
15. Anchor positioning (`anchor-name`, `position-anchor`, `position-area`, `position-try-fallbacks: flip-block`) prende a caixa ao botão, inclusive o painel de mega menu. Sem suporte a caixa abre no centro da tela e segue utilizável. Floating UI só enquanto o painel de visitas mostrar muito navegador sem âncora nativa.
16. Entrada animada de overlay por `@starting-style` mais `transition` com `display` e `overlay` em `allow-discrete`. Animação de 200 ms em opacidade e `translateY(-6px)` (versão exuberante: 260 a 320 ms com mola `linear()`).
17. `:has()` marca o item ativo do menu sem script (`nav:has(input:checked)`). Onde falta, os itens seguem legíveis, sem o destaque.
18. Customizable select ainda está em desenvolvimento: enquanto isso, use o `<select>` nativo (já sobe o teclado certo no celular) em vez de reimplementar a lista à mão, que é a maior fonte de script de menu a manter.
19. Carrossel simples sem script: `scroll-snap` mais `::scroll-marker` para os pontinhos (cerca de 69% de cobertura; sem suporte rola por toque sem pontinhos). Embla (cerca de 4 kB) quando precisa de mais; Swiper pesa dez vezes isso e só se justifica por efeito 3D pronto.
20. Troca animada entre estados da mesma página: View Transitions same-document antes de qualquer biblioteca (Baseline Newly Available em 14/10/2025). Sem suporte, a troca é seca e nada se perde.
21. Critério de decisão nativo versus biblioteca: o navegador do público, lido no painel de visitas. Nativo quando a maioria do acesso é de navegador atualizado e o plano B cumpre a função; biblioteca onde o plano B quebra.
22. Floating UI: `computePosition` mais `flip` (vira a caixa de lado quando falta espaço) e `shift` (empurra para dentro da tela); `autoUpdate` enquanto a caixa estiver aberta, desligado ao fechar. Informação necessária nunca mora só numa caixa de hover: no celular ela some.
23. Primitivas com comportamento difícil (foco preso, devolução do foco, Esc, posicionamento): Base UI (`@base-ui/react` 1.8.0, base padrão do shadcn em projeto novo desde julho de 2026); aplique `isolation: isolate` na raiz do layout (classe `isolate`) por causa dos portais. Para dialog ou popover simples, o nativo dispensa pacote.
24. Paleta de comandos com `cmdk` quando o painel tem mais de uma dúzia de telas ou ações que alguém procura digitando; com 5 ou 6 destinos, menu comum ou `dialog` nativo com lista resolve. Abre com Ctrl+K (Cmd+K no Mac) e por botão visível "Buscar (Ctrl+K)"; setas descem, Enter navega, Esc fecha e devolve o foco. Site institucional e blog não precisam.
25. Trio padrão das telas montadas com shadcn: cmdk (paleta), Sonner (aviso passageiro de canto) e Vaul (gaveta inferior). Um aviso só dispensa os três.

### Layout por contêiner e celular

26. `100vh` conta a tela sem a barra de endereço e empurra o botão para fora. Use `min-height: 100dvh` (dinâmica, acompanha a barra) no bloco de tela cheia e `100svh` (pequena, conta com a barra à vista) no que precisa estar visível na abertura, como o botão do checkout.
27. Dois passos para os recortes do aparelho: `viewport-fit=cover` na meta de viewport (sem ele os `env()` voltam 0) e `max(16px, env(safe-area-inset-bottom))` no espaçamento de todo elemento fixo nas bordas (`-top`, `-left`, `-right` conforme o lado). O `max()` garante um mínimo em aparelho sem recorte.
28. Container query pergunta pelo espaço que o componente recebeu, não pela tela. O elemento pai declara `container-type: inline-size`; o cartão empilha abaixo de 340 px e põe imagem e texto lado a lado acima disso, com a mesma marcação em qualquer página. Declarar a consulta dentro do próprio cartão não funciona: quem pergunta é o elemento de fora.
29. Style query (`@container style(--densidade: compacta)`) lê o valor de um token: guarde a densidade e o cartão aperta ou afrouxa sozinho. Sem suporte, fica na densidade confortável.
30. Grade que conta as colunas: `grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))`, sem media query. Título fluido: `clamp(1.5rem, 4vw, 3rem)` (versão exuberante: `clamp(2.5rem, 8vw, 7rem)` com `line-height: 1.05`).
31. Subgrid (`grid-template-rows: subgrid`, Baseline Widely Available desde 15/03/2026) alinha título, preço e botão de cartões vizinhos na mesma altura, mesmo com títulos de 1, 2 e 3 linhas. O plano B antigo, altura mínima fixa, sobra espaço num cartão e corta texto no outro.
32. Alvenaria nativa por `display: grid-lanes` (Safari 26; Chrome e Firefox em opção experimental): galeria de alturas diferentes sem buraco e sem biblioteca. Sem suporte, grade comum com vãos e todos os blocos visíveis.
33. Altura que anima de `auto`: `interpolate-size: allow-keywords` (ou `calc-size()`), Chrome e Edge 129. Use em bloco pequeno; animar a página inteira engasga o celular.
34. `reading-flow` faz o Tab seguir a ordem visual da grade (Chrome 137). Reordenar só por CSS sem `reading-flow` faz o foco pular de um canto a outro da tela.
35. Tipografia do cartão: `text-box-trim` remove o espaço fantasma da fonte (Chrome e Edge 133, Safari 18.2) e `text-wrap: pretty` evita a palavra órfã; `text-wrap: balance` em títulos curtos.
36. Cada recurso entra atrás de `@supports` e a coluna de reserva é o que o visitante sem o recurso vê. Ordem de adoção pelo Interop 2026 (19 áreas de foco, 11 delas de CSS).
37. Alvo de toque: 24 por 24 é o piso prático, 44 por 44 o confortável (Apple), 48 o do Android. Espaço entre alvos vizinhos: no mínimo 8 px (três alvos de 24 colados passam no piso e ainda erram o toque). Ícone pequeno cresce a área clicável por `::after { inset: -12px }` ou por padding.
38. Carrossel sem brigar com a rolagem: `touch-action: pan-y`, `overflow-x: auto`, `scroll-snap-type: x mandatory`. Lista dentro de gaveta: `overflow-y: auto` e `overscroll-behavior: contain`.
39. Tabela na tela estreita: caminho 1, rolagem horizontal numa caixa com `tabindex="0"`, `role="region"` e rótulo, com `min-inline-size: 640px` na tabela; caminho 2, cada registro vira cartão abaixo de 640 px (`thead` oculto, `td::before { content: attr(data-rotulo) }`).
40. Campo certo por tipo: CPF, CEP e cartão usam `type="text"` com `inputmode="numeric"` (o `type="number"` perde o zero à esquerda do CEP e traz setas); valor com `inputmode="decimal"`; código de SMS com `autocomplete="one-time-code"` e `maxlength="6"`; CEP com `autocomplete="postal-code"`. Campo em foco sobe ao centro quando o teclado cobre a tela (`scrollIntoView({ block: "center" })` após 250 ms).
41. Imagem no celular: `srcset` com larguras reais (400w, 800w, 1600w), `sizes` descrevendo o layout (`(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px`), `width` e `height` para reservar o espaço. Sem `sizes` o navegador supõe 100vw e baixa mais do que precisa. Nenhuma imagem baixada passa do dobro da largura em que aparece.
42. Densidade por breakpoint: apertada no computador, folgada no celular, porque um valor único erra num dos dois. Painel denso no desktop (muitos números por tela, linhas de 32 px, texto de 13 px) vira, no celular, lista de cartões com alvos de 44 a 48 px.
43. `field-sizing: content` faz o campo crescer com o conteúdo; sem suporte a caixa fica na altura fixa e rola por dentro. Tema escuro por tokens, com o peso da fonte um degrau acima sobre fundo escuro.
44. `ResizeObserver` quando o componente encolhe sem a janela mudar (gráfico ao lado de painel que recolhe): leia `entry.contentRect.width`, compare com o valor anterior antes de escrever (evita laço sem fim) e chame `disconnect` ao desmontar. Para reorganizar layout, container query em CSS resolve sem JavaScript.
45. Critérios de aceite da passada de celular: em 390 px de largura não aparece barra horizontal em nenhum ponto; com teclado aberto o campo em foco segue visível e o botão de enviar é alcançável; nenhum elemento fixo encosta na barra de gestos; testar em aparelho real, não só em simulação do navegador.

## Stack e bibliotecas

| Pacote npm | Versão e data citadas | Para que serve | Quando usar |
|---|---|---|---|
| `@base-ui/react` | 1.8.0 (conferida em 22/09/2026); estável desde dez/2025 | Primitivas sem estilo: dialog, popover, menu, select, tabs, toast, drawer, OTP | Marca com desenho próprio; base padrão do shadcn em projeto novo (jul/2026). Não instalar `@base-ui-components/react` (pacote antigo parado em 1.0.0-rc.0) |
| `shadcn` (CLI) | ^4.21.0 | Copia componentes `.tsx` para o projeto, com Base UI por baixo (`--base base`) | Projeto novo em React com controle do arquivo |
| `cmdk` | 1.1.1 (ago/2025), MIT, React 18 e 19 | Paleta de comandos (filtro, teclado, ARIA) | Painel com mais de uma dúzia de destinos; `npx shadcn add command` já o traz |
| `sonner` | trio padrão com cmdk e Vaul | Aviso passageiro de canto | Confirmação curta sem modal |
| `vaul` | trio padrão | Gaveta inferior | Filtros e ações no celular |
| `@floating-ui/dom` e `@floating-ui/react` | `computePosition`, `flip`, `shift`, `autoUpdate` | Posiciona dica, menu e balão sem cair fora da tela | Enquanto o público não cobre anchor positioning |
| `embla-carousel` | cerca de 4 kB | Carrossel com arrasto e inércia | Quando `scroll-snap` mais `::scroll-marker` não bastam |
| `swiper` | cerca de 40 kB (dez vezes o Embla) | Carrossel com efeito 3D pronto | Só pelo efeito 3D |
| `nuqs` | documentação do pacote | Estado da tela na URL em React | Abas, filtros, página, ordenação |
| `@tanstack/react-virtual` | acima de algumas centenas de itens | Lista que desenha só as linhas visíveis | Lista longa |
| `motion` (`motion/react`) | 13.4.1 | Mola e orquestração de overlay | Quando o CSS com `linear()` não herda velocidade de gesto |
| `tailwindcss` | 4 | Utilitários, `@container`, variantes `@md:` por contêiner | Todo projeto novo |
| Speculation Rules API | recurso do navegador | Pré-carregar a próxima página | Links do menu principal |

Suporte dos recursos nativos (data de referência: manual de setembro de 2026): `:has()` Baseline Widely Available desde junho de 2026; anchor positioning Baseline Newly Available em 13/01/2026 (Firefox 147 fechou o conjunto); `dialog` Widely Available desde setembro de 2024 e `closedby` sem Safari em agosto de 2026; Popover API Newly Available em 27/01/2025; container query de tamanho Widely Available desde 14/08/2025; container query de estilo Newly Available em 19/05/2026 (Firefox 151 fechou); subgrid Widely Available desde 15/03/2026; `grid-lanes` no Safari 26; `calc-size()` e `interpolate-size` em Chrome e Edge 129; `reading-flow` em Chrome 137; `text-box-trim` em Chrome e Edge 133 e Safari 18.2; View Transitions same-document Newly Available em 14/10/2025 (Firefox 144 fechou); `::scroll-marker` com cerca de 69% de cobertura.

Plano B por recurso: `:has()` sem destaque automático; âncora com caixa no centro (ou Floating UI); `dialog` com botão inerte e script mínimo; popover como caixa comum em fluxo; customizable select como `<select>` nativo; `::scroll-marker` com faixa que rola por toque (ou Embla); View Transitions com troca seca; style query com densidade confortável; subgrid com altura mínima fixa; `grid-lanes` com grade comum; `interpolate-size` com abertura sem transição; `reading-flow` com reordenação no HTML.

## Receitas

Popover ancorado com entrada animada, sem script (contexto: botão que abre uma caixinha presa a ele).

```html
<button type="button" popovertarget="mais" class="btn">Mais opções</button>
<div id="mais" popover="auto" class="pop">
  <button class="pop-i">Ver alergênicos</button>
  <button class="pop-i">Trocar acompanhamento</button>
</div>
```

```css
@supports (position-anchor: --x) {
  [popovertarget] { anchor-name: --btn; }
  .pop {
    position: fixed; position-anchor: --btn;
    position-area: bottom span-right;
    margin: 6px 0 0; position-try-fallbacks: flip-block;
  }
}
.pop { transition: opacity .2s, transform .2s, display .2s allow-discrete, overlay .2s allow-discrete; }
.pop:not(:popover-open) { opacity: 0; transform: translateY(-6px); }
@starting-style { .pop:popover-open { opacity: 0; transform: translateY(-6px); } }
```

Dialog modal aberto por atributo, com fundo escurecido (contexto: janela que exige resposta).

```html
<button commandfor="reserva" command="show-modal" class="btn">Abrir a janela</button>
<dialog id="reserva" closedby="any" class="dlg">
  <h2>Reserva de mesa</h2>
  <p>Escolha o dia e quantas pessoas vão à mesa.</p>
  <form method="dialog"><button class="btn">Fechar</button></form>
</dialog>
```

```css
.dlg { border: 1px solid var(--border); border-radius: 12px; padding: 16px; max-width: min(92vw, 360px); }
.dlg::backdrop { background: rgb(0 0 0 / .45); backdrop-filter: blur(6px); }
```

Script mínimo para onde o comando por atributo falta.

```js
document.querySelectorAll("[commandfor]").forEach((b) => {
  if ("command" in HTMLButtonElement.prototype) return;
  b.addEventListener("click", () => document.getElementById(b.getAttribute("commandfor"))?.showModal());
});
```

Item ativo do menu por `:has()` (contexto: barra de abas por rádio, sem JavaScript).

```css
.menu-item:has(:checked) { border-bottom: 2px solid var(--accent); font-weight: 700; }
nav:has(input:checked) { border-top-color: var(--accent); }
.menu-item:has(:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; }
```

Floating UI para posicionar com flip e shift (contexto: público com navegador sem âncora nativa).

```js
import { computePosition, flip, shift, offset, autoUpdate } from "@floating-ui/dom";

const parar = autoUpdate(botao, caixa, async () => {
  const { x, y } = await computePosition(botao, caixa, {
    placement: "bottom-start",
    middleware: [offset(6), flip(), shift({ padding: 8 })],
  });
  Object.assign(caixa.style, { left: `${x}px`, top: `${y}px` });
});
// ao fechar: parar();
```

Paleta de comandos com cmdk (contexto: painel logado com dezenas de telas).

```tsx
"use client";
import { Command } from "cmdk";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function Paleta({ rotas }: { rotas: { titulo: string; href: string; grupo: string; busca?: string }[] }) {
  const [aberta, setAberta] = useState(false);
  const router = useRouter();
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setAberta((v) => !v); }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  return (
    <Command.Dialog open={aberta} onOpenChange={setAberta} label="Buscar">
      <Command.Input placeholder="Buscar tela ou ação" />
      <Command.List>
        <Command.Empty>Nenhum resultado</Command.Empty>
        {[...new Set(rotas.map((r) => r.grupo))].map((g) => (
          <Command.Group key={g} heading={g}>
            {rotas.filter((r) => r.grupo === g).map((r) => (
              <Command.Item key={r.href} keywords={r.busca?.split(" ")} onSelect={() => { router.push(r.href); setAberta(false); }}>
                {r.titulo}
              </Command.Item>
            ))}
          </Command.Group>
        ))}
      </Command.List>
    </Command.Dialog>
  );
}
```

Equivalente nativo da paleta para site estático: `<dialog>` com `<input type="search">` e lista filtrada por JavaScript.

Gaveta que fecha no botão voltar do aparelho (contexto: filtros ou menu lateral em React).

```tsx
"use client";
import { useEffect } from "react";

export function useFecharNoVoltar(aberta: boolean, fechar: () => void) {
  useEffect(() => {
    if (!aberta) return;
    window.history.pushState({ gaveta: true }, "");     // 1. empilha ao abrir
    const aoVoltar = () => fechar();                     // 2. voltar do aparelho fecha
    window.addEventListener("popstate", aoVoltar);
    return () => {
      window.removeEventListener("popstate", aoVoltar);
      if (window.history.state?.gaveta) window.history.back(); // 3. desempilha ao fechar pelo X ou Esc
    };
  }, [aberta, fechar]);
}
```

Altura de tela cheia e recortes do aparelho (contexto: hero e barra de ação fixa).

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
```

```css
.hero { min-height: 100dvh; }
.checkout-acao { min-height: 100svh; }
.barra-acao {
  position: fixed; inset-inline: 0; bottom: 0;
  padding-bottom: max(16px, env(safe-area-inset-bottom));
  padding-inline: max(16px, env(safe-area-inset-left));
}
.cabecalho-fixo { padding-top: max(12px, env(safe-area-inset-top)); }
```

Grade que conta colunas, título fluido e cartão que decide pelo espaço (contexto: vitrine reaproveitada em vários lugares).

```css
.vitrine { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.titulo  { font-size: clamp(1.5rem, 4vw, 3rem); line-height: 1.15; text-wrap: balance; }

.slot-do-cartao { container-type: inline-size; container-name: cartao; }
.cartao { display: grid; gap: 8px; }
@container cartao (min-width: 340px) {
  .cartao { grid-template-columns: 132px 1fr; align-items: center; gap: 12px; }
}
```

Densidade por style query (contexto: o mesmo cartão em painel denso e em página folgada).

```css
.painel { --densidade: confortavel; }
.painel.denso { --densidade: compacta; }

@container style(--densidade: compacta) {
  .cartao { gap: 6px; }
  .cartao-titulo { font-size: 13px; }
  .cartao-btn { min-height: 32px; padding: 6px 10px; }
}
@media (pointer: coarse) { .cartao-btn { min-height: 44px; } }   /* celular sempre com alvo de dedo */
```

Subgrid para título, preço e botão na mesma altura (contexto: comparação de planos).

```css
.planos { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
.plano {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;      /* herda as 3 faixas do pai */
  gap: 8px;
}
/* filhos: título, preço, botão caem nas mesmas linhas em todos os cartões */
```

Alvenaria nativa e altura que anima de `auto` (contexto: galeria e detalhamento de pedido).

```css
.galeria { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 6px; }
@supports (display: grid-lanes) { .galeria { display: grid-lanes; } }

@supports (interpolate-size: allow-keywords) {
  details { interpolate-size: allow-keywords; }
  details::details-content { height: 0; overflow: clip; content-visibility: hidden;
    transition: height 260ms ease, content-visibility 260ms allow-discrete; }
  details[open]::details-content { height: auto; content-visibility: visible; }
}
```

Alvo de toque confortável com ícone pequeno e carrossel sem brigar com a rolagem.

```css
.botao-icone { min-inline-size: 44px; min-block-size: 44px; display: grid; place-items: center; }
.link-compacto { position: relative; }
.link-compacto::after { content: ""; position: absolute; inset: -12px; }
.barra-de-acoes { display: flex; gap: 8px; }
.carrossel { touch-action: pan-y; overflow-x: auto; scroll-snap-type: x mandatory; }
.gaveta-conteudo { overflow-y: auto; overscroll-behavior: contain; }
```

Tabela que vira cartão no celular.

```css
.tabela-rolavel { overflow-x: auto; overscroll-behavior-x: contain; }
.tabela-rolavel table { min-inline-size: 640px; }

@media (max-width: 640px) {
  .como-cartao thead { display: none; }
  .como-cartao tr { display: grid; gap: 4px; padding: 12px 0; border-block-end: 1px solid var(--border); }
  .como-cartao td { display: flex; justify-content: space-between; gap: 12px; }
  .como-cartao td::before { content: attr(data-rotulo); font-weight: 600; }
}
```

Campos com o teclado certo.

```html
<input id="cep" name="cep" type="text" inputmode="numeric" autocomplete="postal-code" maxlength="9" placeholder="00000-000">
<input id="valor" name="valor" type="text" inputmode="decimal" placeholder="0,00">
<input id="codigo" name="codigo" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6">
<script>
document.querySelectorAll("input, textarea, select").forEach((c) =>
  c.addEventListener("focus", () => setTimeout(() => c.scrollIntoView({ block: "center", behavior: "smooth" }), 250)));
</script>
```

Imagem responsiva com espaço reservado.

```html
<img src="/produto-800.jpg"
     srcset="/produto-400.jpg 400w, /produto-800.jpg 800w, /produto-1600.jpg 1600w"
     sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
     width="800" height="600" loading="lazy" decoding="async" alt="Tênis de corrida azul, vista lateral">
```

Estado na URL (contexto: React com nuqs).

```tsx
import { useQueryState, parseAsInteger } from "nuqs";
const [aba, setAba] = useQueryState("aba", { defaultValue: "tecido" });
const [pagina, setPagina] = useQueryState("pagina", parseAsInteger.withDefault(1));
```

Speculation Rules para o menu principal (ação como sair da conta fica de fora).

```html
<script type="speculationrules">
{ "prerender": [{ "where": { "and": [
    { "href_matches": "/*" },
    { "not": { "href_matches": "/sair" } },
    { "selector_matches": "nav a" } ] }, "eagerness": "moderate" }] }
</script>
```

## Prompts prontos

Overlays nativos com plano B.

```
Nesta página de reservas (Next.js 16, React 19, Tailwind CSS 4), implemente quatro recursos nativos num pedido só, cada um com o plano B escrito junto: (1) item ativo do menu por :has(); (2) popover ancorado com anchor-name, position-area e position-try-fallbacks (plano B: caixa centralizada); (3) carrossel com scroll-snap e ::scroll-marker (plano B: rola por toque; Embla se precisar de mais); (4) dialog modal com commandfor/command="show-modal" e closedby="any", botão de fechar visível de 44 px e script mínimo para onde o comando por atributo falta. Entrada animada por @starting-style em 200 a 260 ms. Nenhuma biblioteca de posicionamento. Entregue o diff e a tabela de suporte de cada recurso.
```

Paleta de comandos e navegação do painel.

```
Neste painel (Next.js 16, React 19, Tailwind CSS 4, shadcn com Base UI), instale cmdk ^1.1.1 e crie a paleta de comandos: abre com Ctrl+K (Cmd+K no Mac) e por botão visível "Buscar (Ctrl+K)", usa Command.Dialog, Input, List, Empty, Group e Item, grupos por área (financeiro, marketing, ads, leads), palavras de busca por rota montadas das pastas de src/app, Enter navega pelo router, Esc fecha e devolve o foco ao botão. Visual exuberante: fundo com blur, item selecionado com destaque na cor da marca, atalhos exibidos à direita em cada linha. Na barra lateral, modo estreito recolhido e grupos com nome; no celular, barra inferior com 4 seções e gaveta Vaul para o resto.
```

Layout por contêiner e densidade.

```
Refaça o cartão de indicador (KPI) para decidir o layout pelo espaço recebido: o contêiner pai declara container-type: inline-size; abaixo de 340 px empilha, acima põe lado a lado. Adicione densidade por style query (--densidade: compacta | confortavel): compacta com texto de 13 px e linhas de 32 px para painéis com 12 ou mais números por tela no desktop; confortável no celular com alvos de 44 a 48 px. A grade da fileira usa repeat(auto-fit, minmax(220px, 1fr)) e subgrid para título, número e rodapé caírem na mesma altura. Cada recurso atrás de @supports, com o plano B descrito. Confira em 390, 768 e 1440 px, sem barra de rolagem horizontal.
```

Passada de celular inteira.

```
Revise esta tela para celular. Ela é um [checkout / listagem de produtos / formulário de cadastro] em Next.js com Tailwind, público majoritariamente em Android com rede móvel. Aplique, mostrando o diff de cada arquivo: (1) vh vira 100dvh nos blocos de tela cheia e 100svh no que precisa estar visível na abertura; (2) viewport-fit=cover e max() com env(safe-area-inset-*) em todo elemento fixo nas bordas; (3) grade com auto-fit e minmax no lugar de listas de breakpoints para cartões do mesmo tipo; (4) todo alvo de toque com no mínimo 44 por 44 px e 8 px entre alvos vizinhos, sem aumentar o desenho dos ícones; (5) type, inputmode e autocomplete corretos por campo, com type=text e inputmode=numeric em CPF, CEP e cartão; (6) srcset e sizes em toda imagem por <img>. Critérios de aceite: sem rolagem horizontal em 390 px; campo em foco visível com o teclado aberto e botão de enviar alcançável; nenhuma imagem baixada com mais que o dobro da largura exibida; nenhum elemento fixo encostado na barra de gestos. Diga quando algo depender de aparelho real.
```

## Anti-padrões

- `role="menu"` numa lista de links de navegação.
- Menu de ação só com clique de mouse: sem setas, Home, End, letra, Enter e Esc.
- Gaveta que não prende o foco, não fecha no voltar do aparelho ou deixa um voltar morto no histórico.
- Dialog aberto só com o atributo `open` (o fundo segue clicável) ou sem botão de fechar visível.
- Reimplementar a lista suspensa à mão em vez de usar o `<select>` nativo.
- Biblioteca de posicionamento instalada por reflexo, sem olhar a fatia de navegador antigo do painel de visitas.
- Swiper para carrossel que `scroll-snap` resolve; Embla já cobre o resto com 4 kB.
- Rolagem infinita sem página na URL; aba e filtro só na memória da tela.
- Rótulos genéricos: Continuar, Enviar, Saiba mais.
- Mega menu em site de 40 páginas, ou barra com 10 links no celular.
- `100vh` em bloco de tela cheia; botão fixo sem `env(safe-area-inset-*)` e sem `max()`.
- Container query declarada no próprio cartão em vez do elemento pai.
- Duas versões do mesmo cartão (lista e página interna) em vez de uma que reage ao espaço.
- Altura mínima fixa nos cartões no lugar de subgrid.
- `type="number"` para CPF, CEP e cartão.
- Alvo de 24 px colado em outro de 24 px; ícone redesenhado maior em vez de área clicável maior.
- Densidade única para desktop e celular: painel apertado no dedo ou folgado demais no monitor.
- Animar a página inteira com `interpolate-size`; animar `width`, `height` ou `top` em overlay.
- Informação necessária só em caixa de hover.

## Referências

- https://floating-ui.com/docs/getting-started
- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
- https://developer.mozilla.org/en-US/docs/Web/API/Resize_Observer_API
- https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries
- https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Subgrid
- https://github.com/dip/cmdk
- https://www.npmjs.com/package/cmdk
- https://www.npmjs.com/package/@base-ui/react
- https://www.npmjs.com/package/nuqs
- https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API
- https://web.dev (Baseline monthly digests de março e junho de 2026; Popover API e same-document view transitions Baseline Newly Available)
