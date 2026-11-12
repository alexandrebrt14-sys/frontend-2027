---
name: stack-moderna-2027
description: Escolhe e instala a stack de frontend completa e moderna do repositório frontend-2027 (Next.js 16, React 19.3, Tailwind 4.3, shadcn com Base UI, Motion, GSAP, ECharts 6, number-flow, cmdk, Three.js com R3F, React Flow, Sigma, MapLibre, deck.gl), com versões conferidas e carregamento sob demanda. Use quando o pedido for "qual stack", "instalar bibliotecas", "projeto novo de frontend", "modernizar a stack" ou quando faltar uma biblioteca para o efeito pedido.
---

# Stack moderna 2027

## Comandos

```bash
node src/cli.mjs stack                                   # todas as camadas
node src/cli.mjs stack --camadas base,estilo-e-identidade,componentes,movimento
node src/cli.mjs stack --camadas dados-e-paineis,grafos-e-fluxos,3d-e-imersao
```

Camadas em `stacks/exuberante.json`: base, estilo-e-identidade, componentes, movimento, dados-e-paineis, grafos-e-fluxos, 3d-e-imersao, mapas, formularios, icones-e-midia, qualidade. O catálogo completo, com os 146 recursos do curso e o nível de cada um (núcleo, quando a tela pedir, alternativa), está em `bibliotecas/catalogo.json`.

## Base por tipo de página

- Conteúdo, campanha e relatório estático: Astro, com ilhas React para as peças vivas.
- Login, painel, dado fresco e app: Next.js 16 sobre React 19.3.
- Relatório offline de duplo clique: HTML único com as bibliotecas embutidas.
- Público em Astro e painel em Next.js compartilham o mesmo arquivo de tokens.

## Regras que mantêm a stack potente e rápida

- Tudo o que é pesado (three, R3F, GSAP, ECharts, Sigma, cosmos.gl, MapLibre, deck.gl, React Flow) entra por `import()` quando chega na tela.
- CSS moderno primeiro: OKLCH, `color-mix`, `@property`, `@layer`, container queries, subgrid, `:has()`, scroll-driven animations, View Transitions, anchor positioning e popover nativo. Recurso recém-chegado entra atrás de `@supports`.
- Movimento em escada: CSS e nativo, Motion para mola e gesto, GSAP quando a linha do tempo é o próprio produto.
- Estado em cinco lugares: local, derivado (calculado, nunca guardado), compartilhado (Zustand), de servidor (TanStack Query) e de URL (nuqs).
- Versão beta ou RC fica fora de projeto de cliente; reconfira versões com `npm view <pacote> version` antes de fixar.

## Apoio

`orientacoes/02-stack-e-dependencias.md`, `bibliotecas/guia-dez-bibliotecas-20260922.md` (instalação e prompt de cada uma das dez bibliotecas principais), `receitas/curso/stacks-e-frameworks.txt`, `receitas/curso/benchmark-stacks-frontend.txt`.
