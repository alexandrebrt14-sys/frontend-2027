# Componentes, design system e catálogo

Fonte: curso Frontends com Vibecoding, capítulo 8 (revisão de 26/10/2026), com o código prático de componentes e design systems do mesmo curso.

## Essência

Componente é a peça reutilizada da interface, como botão ou cartão, e a decisão central é de quem é o código dela. Três modelos existem: biblioteca instalada em dependência, componente copiado para o repositório (modelo do shadcn/ui, padrão em React desde julho de 2026) e primitiva sem estilo (Base UI, Radix, React Aria), que entrega foco, teclado e comportamento e deixa a aparência para os tokens. O modelo do meio rende mais quando um agente edita, porque ele edita um arquivo seu. Um design system nasce com três a cinco componentes consistentes e quatro passos: tokens, peças que os leem, vocabulário único de variantes e uma página de prova que vira catálogo no Storybook com regressão visual no Playwright. Componente vindo de registro (21st.dev, shadcn) chega com o estilo do autor: adapte aos seus tokens no mesmo pedido de instalação e leia o diff, ou o padrão de fábrica vira o padrão da casa.

## Regras de construção

1. Decida onde mora o código de cada peça antes de instalar. Ponto de partida: projeto novo em React usa shadcn/ui sobre Base UI; desça para React Aria só quando a interação pedir primitiva de comportamento mais fino (arrastar e soltar complexo, seleção em lote, calendário); mantenha Radix UI 1.6.7 em projeto já construído sobre ele, "quando trocar custa mais que manter".
2. Fora do React, use a primitiva do próprio framework: Ark UI com Zag.js, Headless UI, Melt UI, Bits UI ou Kobalte cobrem React, Vue, Svelte e Solid. Para Web Components sem framework, Web Awesome 3.0 (ex-Shoelace; repositório antigo arquivado em 14/05/2026).
3. A primitiva decide o que é difícil: prender o foco no diálogo, devolvê-lo ao fechar, fechar com Esc e posicionar popup. Nunca reescreva isso em `div` solto. Base UI: estável desde dezembro de 2025, com Drawer e OTPField estáveis.
4. Base UI exige `isolation: isolate` no elemento raiz (classe `isolate` do Tailwind) para a janela ficar acima de qualquer camada, sem disputa de z-index. Pacote correto: `@base-ui/react`; nunca o antigo `@base-ui-components/react` (parou em 1.0.0-rc.0).
5. A aparência da primitiva vem dos tokens da marca: cor, raio e sombra saem de variáveis, nunca de hex solto no componente. A biblioteca não traz uma linha de estilo.
6. Para a lente exuberante, a primitiva é a base ideal: monte vidro, gradiente, brilho colorido e movimento com assinatura por cima do comportamento pronto, sem brigar com estilos de fábrica. Biblioteca completa (Mantine, Material UI, Ant Design, Carbon) encurta painéis internos, mas o visual de fábrica volta em toda tela; use com tema reescrito.
7. shadcn/ui: o comando copia os arquivos `.tsx` para o projeto. Troque cores fixas por variáveis com nome de função (ação, superfície). Rode o instalador de novo só depois de ler o `git diff`, porque ele sobrescreve o que você editou. Compare o arquivo com o original antes de aceitar versão nova: colar a atualização por cima perde o ajuste local.
8. Sinal do ritmo do shadcn em 2026: dependências unificadas no pacote `radix-ui` (fevereiro), CLI v4 (março), registries próprios com validação (maio), componentes de chat (junho), componentes React Aria (julho).
9. Abra o arquivo LICENSE antes de instalar qualquer peça: MIT e Apache 2.0 liberam uso comercial. Peça a licença com cada componente.
10. Quatro passos do mini design system, nesta ordem, cada um dependendo do anterior: (1) tokens de cor, tipografia e espaçamento num lugar só; (2) primitivos (Button, Input, Dialog, Card) consumindo tokens; (3) variantes com `cva` ou `tailwind-variants` no mesmo vocabulário em todo componente; (4) página `/styleguide` que mostra cada peça em cada variante e estado. Quando algo quebra, quebra ali primeiro.
11. Três a cinco componentes consistentes bastam para chamar de design system. Organize antes que cresçam.
12. Vocabulário único de variantes e tamanhos: `principal`, `perigo`, `pequeno`, `médio`, `grande` significam a mesma coisa em todo componente; é assim que o agente acerta. Variante nunca monta nome de classe por concatenação: tudo escrito por inteiro (o compilador do Tailwind lê o texto, não executa).
13. Variante que muda dois elementos ao mesmo tempo (campo inválido altera input e label) usa slots (`tailwind-variants`: `base`, `label`, `input`, `erro`) e uma única variante `invalido`.
14. Quando o mesmo botão aparece em mais de três telas, a página de prova sobe um degrau para o Storybook. Cada estado vira uma história; histórias padrão do campo: vazio, preenchido, com erro, desabilitado, texto comprido que estoura a caixa e tema escuro. `args` é a lista de valores que se troca para montar cada cenário.
15. Storybook 10: só ESM, instalação 29% menor. Use uma história por variante, `play function` que digita e verifica comportamento.
16. Regressão visual: o Playwright fotografa componente e SVG compilado a cada PR e compara com a foto anterior; um pixel trocado barra a mudança. Pega o raio de canto alterado num arquivo compartilhado, invisível na revisão de texto. Fixe fonte e tema antes de fotografar, ou a foto muda sozinha e vira ruído.
17. Fonte única dos tokens em `tokens/*.json` no formato DTCG (`$value`, `$type`), gerado por Style Dictionary (saídas CSS, JS, iOS Swift, Android XML) ou Terrazzo (custom properties por `[data-theme="light"]` e `[data-theme="dark"]`). Não edite os arquivos de `build/`. Bloco de tema do Tailwind ligado às custom properties geradas; zero hex fora de `tokens.json`.
18. Distribuição do catálogo: tokens em DTCG, lidos por Figma, Penpot, Tokens Studio, Style Dictionary e Terrazzo; peças por registro do shadcn (`registry.json` na raiz, itens instaláveis pela CLI). Desde maio de 2026 a validação barra item mal descrito. Publique o primeiro item com `npx shadcn build`.
19. Mudança de componente acompanha um changeset (minor para adição de peça), para o consumidor saber a versão.
20. Vocabulário de componentes executivos para relatório (nomeie no CLAUDE.md antes do primeiro relatório, e o agente reaproveita em vez de inventar): `kpi-card`, `variance-table`, `executive-callout`, `risk-matrix`, `marketing-funnel`, `waterfall-bridge`, `decision-card`, `confidence-badge`, `methodology-note`.
21. Registro versus biblioteca: a biblioteca é pacote instalado, com uma estética e uma versão mantida por alguém; o registro tem muitos autores e estilos, e o código é copiado: você vira o dono e não existe versão para atualizar. 21st.dev: mais de 12 mil componentes React, templates e temas shadcn de mais de 700 autores; cerca de 2 mil blocos de marketing (heróis animados, fundos, degradês); duas cópias por dia no plano grátis.
22. Pedido de componente ao agente segue quatro regras: nomeie a seção e a restrição; diga o que não pode ("sem biblioteca de animação", "compatível com server component"); peça opções antes do código ("mostre quatro heróis que usem CSS em vez de vídeo"); dê os nomes dos seus tokens para a peça entrar adaptada.
23. Riscos do registro: sem versão ninguém avisa correção; dois registros podem sobrescrever o mesmo `button.tsx`; o CLI resolve dependências sem julgá-las (um item que puxa runtime de animação por uma transição instala limpo e custa o runtime em toda página). Leia o diff antes de aceitar.
24. Configuração do MCP do shadcn: `npx shadcn@latest mcp` cria o `.mcp.json` do projeto; registros, inclusive privados com token de acesso, ficam no `components.json`. Com um registro próprio do time, o agente instala o botão da casa em vez de escrever o quarto.
25. Registre cada peça adotada numa linha do DESIGN.md antes da segunda tela, e cite-a pelo nome nos pedidos seguintes.
26. Kits de blocos montam a página inteira sobre o shadcn: Origin UI (primitivas neutras), Magic UI (marketing animado), Aceternity UI (efeito visual), Shadcn Blocks (193 blocos até agosto), 21st.dev com Magic MCP, Tremor Blocks (painéis). Para efeito exuberante, Magic UI e Aceternity são a fonte natural; depois do bloco, refaça a hierarquia (o cartão que importa maior, o resto quieto) e troque raio, cor e sombra pelos tokens.
27. Teste de foco em cinco segundos: aperte Tab várias vezes e veja se dá para saber onde o teclado está. Use `focus-visible:ring-2`, nunca `focus:ring-2`. Não use `role="menu"` em navegação simples: lista de links para navegar, menu de ação para comando.
28. Estados da peça de dados (tabela, painel): carregando, nenhum resultado, falha; cada um escrito com o próximo passo. Identidade de linha por campo estável (`rowKey`), nunca pela posição.
29. Meça o peso baixado antes de trazer mais componentes de uma biblioteca grande (Ant Design, Carbon, MUI X; tabela avançada e calendário do MUI X têm licença paga).

## Stack e bibliotecas

| Pacote npm | Versão e data citadas | Para que serve | Quando usar |
|---|---|---|---|
| `shadcn` | 4.21.0 (22/09/2026); CLI v4 em março/2026 | CLI que copia componentes, registro e MCP | Padrão em React; `npx shadcn@latest init --base base` |
| `@base-ui/react` | 1.8.0 (22/09/2026); estável desde dez/2025 | Primitivas sem estilo do MUI (Dialog, Popover, Menu, Select, Slider, Tabs, Toast, Drawer, OTPField) | Base do shadcn; comportamento sem estilo |
| `radix-ui` (Radix Primitives) | 1.6.7, pacote único | Primitivas (Dialog.Root, Trigger, Content, Title); PasswordToggleField em prévia | Projeto já feito sobre ele |
| `react-aria-components` (React Aria, Adobe) | peça nova todo mês | Primitivas com foco, teclado e interação fina resolvidos | Arrastar e soltar, calendário, seleção em lote |
| `@headlessui/react` | sem versão citada | Dialog, DialogPanel, DialogTitle sem roupa | Time que domina Tailwind; cobre poucos controles |
| `@ark-ui/react` com Zag.js | sem versão citada | Controles como máquinas de estado; React, Vue, Solid | Times com frameworks mistos |
| `@mantine/core`, `@mui/material`, `antd` | sem versão citada | Bibliotecas completas vestidas | Painéis internos onde velocidade pesa mais que visual próprio |
| `@primer/react`, `@carbon/react`, Fluent 2 | sem versão citada | Design systems de referência (GitHub, IBM, Microsoft) | Ferramenta de trabalho, tabela grande de dados |
| HeroUI | v3 em beta | Tema e estilo adaptáveis | Com cautela, ainda beta |
| daisyUI | mais de 30 temas, sem JavaScript | Classes semânticas prontas | Protótipo e site institucional |
| Chakra UI | v3; Emotion segue na estilização; recipes inspiradas no Panda CSS | Biblioteca completa | Compare custos antes de migrar da v2 |
| Web Awesome | 3.0 | Web Components puros | Site que precisa durar mais que o framework |
| `lit` | sem versão citada | Web Components com propriedades reativas | Peça que circula entre sistemas |
| `class-variance-authority` (`cva`) | sem versão citada | Receitas de variantes (base e variants) | Vocabulário fixo de variantes |
| `tailwind-variants` (`tv`) | sem versão citada | Variantes com slots | Peça com vários elementos e variante que afeta todos |
| `storybook` | 10 (ESM, 29% menor) | Catálogo e testes de componente | Botão em mais de três telas |
| `@playwright/test` | sem versão citada no capítulo; `npx playwright install --with-deps chromium` | Fotografia e regressão visual | Em todo PR |
| `style-dictionary` e `@terrazzo/cli` | sem versão citada | Moer DTCG em saídas por plataforma | Fonte única de tokens |
| `@changesets/cli` | sem versão citada | Changeset de versão do design system | Todo componente novo ou alterado |
| `@number-flow/react` e `motion` | 0.6.2 e 13.4.1 (22/09/2026, guia de bibliotecas) | Números animados e movimento com assinatura em cima da primitiva | Painéis e heróis exuberantes |

Fontes de componente pronto:

| Fonte | O que entrega | Formato | Custo ou risco |
|---|---|---|---|
| 21st.dev | Mais de 12 mil componentes, blocos de marketing, temas de mais de 700 autores | Pedido copiável ou comando do shadcn CLI; prévia como imagem; Magic MCP | Duas cópias por dia no grátis; sem versão |
| shadcn MCP e registro próprio | Busca e instalação pelo agente | `.mcp.json` e `components.json` | Sobrescrita do mesmo arquivo; dependência sem julgamento |
| Uiverse | Maior biblioteca aberta de elementos | HTML e CSS, Tailwind, React, Figma | Estilo forte (vidro, neon, retrô) vira tique sem tradução para o token |
| Framer Marketplace | Componentes e plugins do Framer | Dentro do Framer | Parte paga; preso à ferramenta |

## Receitas

Componente Field com slots e variante que atua em dois elementos (padrão do curso; consome tokens por `var(--...)`):

```tsx
import { tv } from "tailwind-variants";

const field = tv({
  slots: {
    base: "flex flex-col gap-1",
    label: "text-sm font-semibold text-[var(--texto)]",
    input: "rounded-[var(--raio-2)] border border-[var(--borda)] bg-[var(--superficie)] px-3 py-2 focus-visible:ring-2",
    erro: "text-sm text-[var(--perigo)]",
  },
  variants: {
    invalido: {
      true: { label: "text-[var(--perigo)]", input: "border-[var(--perigo)]" },
    },
  },
});

export function Field({ label, erro, ...props }: { label: string; erro?: string } & React.ComponentProps<"input">) {
  const s = field({ invalido: !!erro });
  return (
    <div className={s.base()}>
      <label className={s.label()}>{label}</label>
      <input className={s.input()} aria-invalid={!!erro} {...props} />
      {erro && <p className={s.erro()}>{erro}</p>}
    </div>
  );
}
```

Receita de botão com `cva`: a base guarda o que todo botão tem; variants listam as opções permitidas; o compilador gera o CSS de cada variante porque as classes estão escritas por inteiro:

```tsx
import { cva } from "class-variance-authority";

export const botao = cva(
  "inline-flex items-center justify-center font-semibold transition focus-visible:ring-2",
  {
    variants: {
      intencao: {
        principal: "bg-[var(--marca)] text-white hover:bg-[color-mix(in_oklch,var(--marca)_88%,white)]",
        perigo: "bg-[var(--perigo)] text-white",
      },
      tamanho: { pequeno: "h-8 px-3 text-sm", medio: "h-10 px-4", grande: "h-14 px-8 text-lg" },
    },
    defaultVariants: { intencao: "principal", tamanho: "medio" },
  }
);
```

Mapa de classes completas, escolhido por chave (a classe montada em tempo de execução some no build):

```tsx
const FUNDO = { azul: "bg-azul-500", coral: "bg-coral-500" } as const;
// errado: className={`bg-${cor}-500`}
<button className={FUNDO[cor]} />
```

Diálogo com Base UI (Dialog.Root guarda o estado, Trigger abre, Popup desenha o conteúdo que flutua, Title nomeia, Close fecha); o elemento raiz leva `isolate`:

```tsx
import { Dialog } from "@base-ui/react/dialog";

export function AgendarVisita() {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="btn">Agendar visita</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[28px] bg-[var(--superficie)] p-8 shadow-[var(--brilho)]">
          <Dialog.Title>Agendar visita</Dialog.Title>
          <Dialog.Description>Escolha o dia e o horário.</Dialog.Description>
          <Dialog.Close className="btn">Cancelar</Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
/* no layout raiz: <body className="isolate"> */
```

Radix equivalente em quatro peças (`asChild` manda o Radix usar o seu botão; se ele não repassar as propriedades, a janela deixa de abrir):

```tsx
<Dialog.Root>
  <Dialog.Trigger asChild><button>Pedir orçamento</button></Dialog.Trigger>
  <Dialog.Content><Dialog.Title>Orçamento</Dialog.Title></Dialog.Content>
</Dialog.Root>
```

História do Storybook com estado de erro e verificação por `play function`:

```tsx
import type { Meta, StoryObj } from "@storybook/react";
import { userEvent, within, expect } from "storybook/test";
import { Field } from "./field";

const meta = { component: Field } satisfies Meta<typeof Field>;
export default meta;

export const ComErro: StoryObj<typeof Field> = {
  args: { label: "E-mail", erro: "Informe um e-mail válido" },
  play: async ({ canvasElement }) => {
    const campo = within(canvasElement).getByLabelText("E-mail");
    await userEvent.type(campo, "x");
    await expect(campo).toHaveAttribute("aria-invalid", "true");
  },
};
```

Fonte de tokens em DTCG e configuração de saída (pedido de conversão do curso: cor em OKLCH, aliases `accent`, `danger`, `success`, dois temas):

```json
{
  "color": {
    "$type": "color",
    "accent": { "$value": { "colorSpace": "oklch", "components": [0.62, 0.27, 295] } },
    "danger": { "$value": { "colorSpace": "oklch", "components": [0.6, 0.24, 25] } }
  }
}
```

```ts
// style-dictionary.config.ts (saídas por plataforma; build/ nunca se edita à mão)
export default {
  source: ["tokens/**/*.json"],
  platforms: {
    css: { transformGroup: "css", buildPath: "build/css/", files: [{ destination: "tokens.css", format: "css/variables" }] },
    js: { transformGroup: "js", buildPath: "build/js/", files: [{ destination: "tokens.js", format: "javascript/es6" }] },
  },
};
```

Registro próprio: item instalável pela CLI do shadcn no `registry.json` da raiz (estrutura típica; valide com `npx shadcn build`):

```json
{
  "name": "meu-registro",
  "items": [
    { "name": "kpi-card", "type": "registry:component",
      "files": [{ "path": "src/components/ui/kpi-card.tsx", "type": "registry:component" }] }
  ]
}
```

Comandos de instalação e do MCP:

```bash
npx shadcn@latest init --base base
npx shadcn@latest add button card dialog
npx shadcn@latest mcp init --client claude
npx shadcn build
npm install @base-ui/react@^1.8.0
```

Teste de regressão visual no Playwright com fonte e tema fixos (antes de fotografar):

```ts
import { test, expect } from "@playwright/test";

test("botão em todas as variantes", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/styleguide");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("[data-styleguide]")).toHaveScreenshot("botoes-dark.png", { animations: "disabled" });
});
```

Web Component mínimo, para peça que circula entre sistemas (Custom Elements registra o nome; Shadow DOM cerca estrutura e estilos; `slot` recebe o texto da página):

```js
class AvisoEntrega extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `<style>:host{display:block}</style><slot></slot>`;
  }
}
customElements.define("aviso-entrega", AvisoEntrega);
```

## Prompts prontos

Componente completo em uma entrega (as quatro entregas juntas; separadas, nascem desacopladas):

```text
Estou escalando nosso design system. Para o componente Field (label + input + mensagem de erro):
1. Crie a fonte de tokens em tokens/color.json no formato DTCG ($value/$type), com accent e danger, e um style-dictionary.config.ts que gere saídas para CSS, JS, iOS (Swift) e Android (XML). Não edite os arquivos de build/.
2. Implemente src/components/ui/field.tsx com tailwind-variants (tv): slots base, label, input e erro, e uma variante invalido que altera ao mesmo tempo input e label. Consuma os tokens por var(--...), zero hex solto. Acabamento exuberante: foco com anel de brilho da marca, transição de 200 ms, estado de erro com micro-movimento.
3. Gere field.stories.tsx com uma story por estado (normal, com erro, desabilitado, texto comprido, tema escuro), uma play function que digite no campo e verifique aria-invalid.
4. Adicione um changeset (minor) descrevendo a adição do Field.
```

Conversão de tokens e publicação do catálogo:

```text
Vou converter e distribuir nosso design system. Faça em quatro entregas:
1. Converta os tokens atuais para o formato DTCG em tokens/tokens.json ($value/$type), com cor em OKLCH, aliases semânticos (accent, danger, success), camada de componente (botao.fundo apontando para acao.principal) e dois temas (light e dark).
2. Configure o Terrazzo para emitir custom properties escopadas por [data-theme="light"] e [data-theme="dark"] a partir de tokens.json. Trate a pasta de saída como build, sem edição manual.
3. Ligue o bloco @theme do Tailwind 4 às custom properties geradas, sem nenhum hex solto no código.
4. Crie registry.json na raiz expondo nosso KPI card e as convenções do projeto como itens instaláveis pela CLI do shadcn.
Critérios de aceite: nenhuma cor hexadecimal fora do tokens.json; a instalação do KPI card num projeto limpo termina sem erro; npx shadcn build passa.
```

Instalar componente de registro adaptado à marca:

```text
Use o MCP do shadcn (já configurado em .mcp.json). Quero uma seção hero para a home. Mostre quatro opções antes do código, com prévia, usando apenas CSS para o fundo animado (sem vídeo e sem biblioteca de animação), compatíveis com server component. Instale a escolhida adaptada aos meus tokens: botão com {colors.primary}, raio de {rounded.lg}, gradiente var(--gradiente-marca), título com a classe display. Antes de aceitar, mostre o diff; se alguma dependência nova entrar (por exemplo runtime de animação), reescreva a transição em CSS puro e remova a dependência. Ao final, acrescente uma linha sobre a peça no DESIGN.md.
```

Catálogo no Storybook com regressão visual:

```text
Suba o Storybook 10 neste projeto com uma história por variante e por estado de cada componente de src/components/ui (vazio, preenchido, erro, desabilitado, texto comprido, tema escuro) e uma página /styleguide que lista todas as peças em todas as variantes lendo os tokens. Crie um teste Playwright que fotografa o /styleguide nos dois temas com fonte e tema fixos e falha se qualquer pixel mudar. Rode até passar e liste o que foi coberto.
```

## Anti-padrões

1. Diálogo feito com `div` solto: o Tab cai atrás da janela e ninguém sabe se a ação aconteceu. A primitiva prende o foco, fecha com Esc e devolve o foco ao botão.
2. Componente colado do registro como veio: azul do autor ao lado do laranja da marca, raio médio e sombra cinza de fábrica, runtime de animação inteiro por uma transição de entrada; o próximo herói copia este e o padrão vira o da casa.
3. Instalar sem ler o diff, ou rodar o instalador do shadcn por cima de arquivo editado.
4. Dois registros sobrescrevendo o mesmo `button.tsx`.
5. Quarto botão diferente da casa: o agente sem catálogo inventa peça a partir do que mais viu no treino.
6. Kit de cartões SaaS: cartões idênticos, um raio para tudo, mesma sombra cinza embaixo de cada um; nada diz qual cartão importa.
7. Variantes com vocabulário diferente por componente, ou classe montada por concatenação.
8. Cor cravada em arquivo de componente: sobrevive à próxima troca de marca e denuncia a inconsistência.
9. `focus:ring-2` no lugar de `focus-visible:ring-2`; `role="menu"` em navegação simples.
10. Esconder o painel só com CSS sem passar o estado `open` (página presa atrás de camada invisível).
11. Storybook como segundo projeto abandonado: exemplos desalinhados do código real; história verde não prova que a tela real funciona (envio, mensagem e navegação se conferem no produto).
12. Foto de regressão sem fonte e tema fixos: ruído que ninguém confere.
13. Estilo forte de biblioteca (vidro, neon, retrô do Uiverse) sem tradução para os tokens: vira tique.
14. Trocar de Chakra v2 para v3 ou de biblioteca sem comparar inventário, suporte e esforço de testes.
15. Tabela com célula trocada por componente próprio sem manter a estrutura de tabela no HTML gerado.

## Referências

- https://ui.shadcn.com/docs
- https://base-ui.com/react/overview/quick-start
- https://www.radix-ui.com/primitives/docs/overview/introduction
- https://react-aria.adobe.com/
- https://headlessui.com/
- https://ark-ui.com/
- https://mantine.dev/
- https://mantine.dev/styles/styles-api/
- https://mui.com/material-ui/getting-started/
- https://ant.design/docs/react/introduce/
- https://heroui.com/en/docs/react/getting-started/theming
- https://chakra-ui.com/docs/get-started/migration
- https://lit.dev/docs/
- https://developer.mozilla.org/en-US/docs/Web/API/Web_components
- https://storybook.js.org/docs
- https://carbondesignsystem.com/
- https://fluent2.microsoft.design/
- https://primer.style/
- https://design-system.service.gov.uk/
- https://designsystem.digital.gov/
- https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/
- 21st.dev (página inicial, FAQ e blog de 20 e 21/08/2026); uiverse.io; framer.com/marketplace; documentação do MCP do shadcn/ui
