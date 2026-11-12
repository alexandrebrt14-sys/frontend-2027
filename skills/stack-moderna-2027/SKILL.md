---
name: stack-moderna-2027
description: Domínio codigo do frontend-2027. Escolhe e instala a stack completa e moderna em 11 camadas (Next.js 16, React 19.3, Tailwind 4.3, shadcn com Base UI, Motion, GSAP, ECharts 6, number-flow, cmdk, Three.js com R3F, React Flow, Sigma, MapLibre, deck.gl), com carregamento sob demanda, decide onde mora cada estado e audita vazamento. Use quando o pedido for "qual stack", projeto novo, instalar bibliotecas, modernizar dependências, React, Next, estado, Zustand, TanStack ou PWA.
---

# Stack moderna 2027

Domínio `codigo`. Módulo: `src/algoritmos/codigo/react.mjs`. Stack: `stacks/exuberante.json`. Catálogo: `bibliotecas/catalogo.json`, com 159 recursos classificados em núcleo, "quando a tela pedir" e alternativa.

## Sequência

1. **Base por tipo de página:**
   - conteúdo e campanha: Astro, com ilhas React;
   - login, painel e app: Next.js 16 sobre React 19.3;
   - relatório offline: HTML único.
2. **Stack por camada** (`node src/cli.mjs stack --camadas base,estilo-e-identidade,componentes,movimento`). As camadas são:
   - base;
   - estilo-e-identidade;
   - componentes;
   - movimento;
   - dados-e-paineis;
   - grafos-e-fluxos;
   - 3d-e-imersao;
   - mapas;
   - formularios;
   - icones-e-midia;
   - qualidade.

   Tudo o que é pesado entra por `import()` quando chega na tela: three, R3F, GSAP, ECharts, Sigma, cosmos.gl, MapLibre, deck.gl e React Flow.
3. **Estado** (`stateHome`):
   - o que dá para calcular é derivado;
   - o que vem do servidor vai para o TanStack Query;
   - o que precisa sobreviver ao F5 vai para a URL, com nuqs;
   - fonte externa usa `useSyncExternalStore`;
   - o global fica no Zustand ou no Jotai;
   - Context só para valor que muda pouco;
   - o resto é estado local.
4. **CSS novo** (`baselinePolicy`, do domínio `fundamentos`): Widely entra livre, Newly entra atrás de `@supports` com reserva, e fora do Baseline só sob pedido, sempre com data de revisão.
5. **Vazamento** (`leakAudit`): recursos criados e desfeitos batem, e 10 montagens deixam 1 ouvinte.

## Regras

- **Versões:** beta e RC ficam fora; reconfira com `npm view <pacote> version` antes de fixar.
- **Movimento em escada:** CSS e nativo primeiro, Motion para mola e gesto, GSAP quando a linha do tempo é o produto.
- **ECharts:** `dispose` ao sair da tela.

## Profundidade

`orientacoes/codigo/README.md`. O principal é o 02. Receitas: `receitas/codigo/`, com stacks, React com Tailwind, PWA, segurança e ambiente de agentes. Guia das dez bibliotecas: `bibliotecas/guia-dez-bibliotecas-20260922.md`.
