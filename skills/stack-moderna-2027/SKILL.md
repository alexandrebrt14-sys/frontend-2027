---
name: stack-moderna-2027
description: Escolhe a stack frontend pelo meio de entrega e pelas funções da interface. Use para selecionar ou revisar bibliotecas e versões, empacotar HTML offline, montar portal estático ou aplicação conectada, organizar estado, licenças e custos de execução.
---

# Stack moderna 2027

> **Gosto do dono primeiro.** Antes de desenhar, leia `estilo-aprovado.md`, da skill `direcao-de-arte` (instalado em `~/.claude/skills/direcao-de-arte/estilo-aprovado.md`). Ele guarda o que o Alexandre aprovou e recusou, com imagens de referência: elegância de consultoria, um acento laranja queimado, uma ideia por imagem, pouca coisa na tela e movimento contínuo e fluido. Onde esta skill e o guia divergirem nas peças dele, vale o guia.

Na raiz canônica do `frontend-2027`, consulte `bibliotecas/catalogo.json` e `stacks/exuberante.json`. Leia o nível como prioridade de adoção, a entrega como orientação de empacotamento e o registro de teste como evidência limitada ao caso e ao navegador testados.

## Sequência

1. **Escolha primeiro o meio de entrega.** Em projeto existente, parta da stack e das funções já adotadas.
   - **HTML único por duplo clique.** Use HTML semântico, CSS, dados e SVG incorporados. Quando precisar empacotar JavaScript, use um script clássico em IIFE. Siga a [receita de entrega](references/entrega-frontend.md#arquivo-html-por-duplo-clique).
   - **Portal estático servido.** Use a estrutura existente. Para projetos novos de conteúdo, Astro com ilhas onde houver interação. Prefira assets da própria origem. Avalie Pagefind quando a busca precisar atravessar muitas páginas.
   - **Aplicação conectada.** Use Next.js quando as rotas, a renderização no servidor ou a sessão justificarem. Escolha componentes, estado e dados conforme o produto. Uma PWA é entregue por HTTP(S) em origem confiável e prepara o cache para uso offline posterior.
   - **Editor, mapa ou simulador.** Aplique o meio de entrega do produto. Use layout calculado no build para cenários fixos e um Web Worker quando entradas novas exigirem recalcular o grafo durante o uso.
2. **Stack por camada** (`node src/cli.mjs stack --camadas base,estilo-e-identidade,componentes,movimento`). As camadas são:
   - base;
   - estilo-e-identidade;
   - componentes;
   - movimento;
   - dados-e-paineis;
   - grafos-e-fluxos;
   - `fluxos-agenticos` para reproduzir a execução por SVG, CSS Grid e um relógio nativo. `node src/cli.mjs stack --camadas fluxos-agenticos` lista os recursos. O CLI calcula dependências e intervalos antes de gerar o HTML.
   - 3d-e-imersao;
   - sistemas-vivos;
   - mapas;
   - formularios;
   - icones-e-midia;
   - qualidade.

   Em aplicações servidas, carregue as bibliotecas pesadas sob demanda. No HTML único, adiar a inicialização reduz trabalho na abertura. Para reduzir os bytes do arquivo, retire os runtimes que podem ser substituídos por saídas geradas no build.

   **Bibliotecas de 01/12/2026, cada uma pelo sinal que a chama** (guia `bibliotecas/guia-bibliotecas-novas-20261201.md`):
   - editor de fluxo, simulador ou arquitetura que se reorganiza: `elkjs` 0.12.2 com React Flow, pela decisão `flowLayout`;
   - tela de investigação ou comparação com lista, visualização e detalhe: `react-resizable-panels` 4.27 (Group, Panel, Separator; `useDefaultLayout` guarda o layout; abas no celular);
   - paleta P3 ou OKLCH que precisa sair em sRGB: `colorjs.io` 0.7.1 só no build (`toGamut`, `Color.contrast`);
   - superfície da marca animada: `@paper-design/shaders-react` 0.0.83 em versão exata, com `StaticMeshGradient` de reserva;
   - animação que reage a dado: Rive 4.41 com view model; loop sem interação: `@lottiefiles/dotlottie-react` 0.22.3;
   - mapa: `maplibre-gl` 6.20 com `pmtiles` 4.5 no R2 (`maplibregl.addProtocol`), `deck.gl` 9.4 para camada pesada;
   - catálogo de componentes: Storybook 10.6.10 (a 11 saiu em 01/12 e fica em observação até 31/12);
   - memoização sem `useMemo` à mão: React Compiler 1.0 (`reactCompiler: true` no Next 16, `babel-plugin-react-compiler` em dev);
   - texto medido sem DOM (altura de linha em lista virtualizada, texto que contorna figura): `@chenglou/pretext` 1.0, em piloto.

   **Peso e procedência.** Meça os bytes da entrega e a interação que depende da biblioteca. Para artefatos distribuídos, use o inventário de dependências e o manifesto dos ativos efetivamente enviados da [receita de entrega](references/entrega-frontend.md#peso-e-procedência).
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
6. **TypeScript 6 e 7** (`tsconfigFor`, `deprecatedOptions`, `runStrategy`): tsconfig pelo cenário (Vite e React, Next, Node sem build, biblioteca, monorepo, script) com as catorze chaves de rigor; o 6.0 já traz strict, module esnext e target es2025, e o 7.0 (compilador nativo em Go, 08/07/2026) removeu baseUrl, moduleResolution node, target es5 e outFile. `node arquivo.ts` roda direto quando não há enum, namespace com valor nem parameter property (`erasableSyntaxCheck`).
7. **Tipos a serviço do visual** (`tokensToTypes`, `variantPropsType`, `buttonStateMachine`): tokens do tema em `as const satisfies` com nomes de variável CSS como template literal types; variantes de componente como união discriminada; botão de envio como máquina de estados sem envio duplo.
8. **Laço com o compilador** (`agentTypeLoop`, `tsErrorFix`, `preDeployChecks`): `tsc --noEmit` depois de cada rodada do agente, correção pela causa do código de erro (TS2322, TS2345, TS2339, TS18048...) e as doze conferências antes de publicar, como sugestão.
9. **Stack viva** (`stackDrift`, `node src/cli.mjs defasagem --repo <pasta>`): mede o `package.json` do projeto contra o catálogo conferido no npm em 01/12/2026. Patches e minors sobem juntos num PR; cada major sobe sozinha com a nota de migração (Motion 14, Sigma 4, TypeScript 7, Vitest 5, TanStack Table 9, Three.js 0.187); major com menos de 30 dias fica em observação (React Flow 13 até 16/12); em 0.x, cada minor conta como major; faixa `^` ou `~` que já aceita a referência pede só `npm update`. GSAP 4 e R3F 10 são prévias. O mapa do repositório e a wave 5 do `evoluir` já trazem o resultado.
10. **Site para agentes de IA** (`agentReadiness`, `agentSurfacePlan`): a captura lê `robots.txt`, a página pedida em Markdown, JSON-LD, regiões, ações e campos nomeados e WebMCP; a prontidão sai em quatro eixos (descoberta, conteúdo, controle, capacidades), e falha de leitura fica sem leitura. Robôs de busca das IAs bloqueados viram observação grave; o resto, oportunidade da wave 5. A superfície segue o objetivo: ser citado (HTML semântico, robots e sinais, Markdown), agente executa a tarefa (WebMCP), peça na conversa (MCP Apps), tela gerada pelo agente (A2UI com AG-UI). llms.txt é opcional. Guia 53.

## Regras

- **Versões:** beta e RC ficam fora; reconfira com `npm view <pacote> version` antes de fixar.
- **Movimento em escada:** CSS e nativo primeiro, Motion para mola e gesto, GSAP quando a linha do tempo é o produto.
- **ECharts:** `dispose` ao sair da tela.

## Boa escrita

Ao pedir texto a um LLM, material em cima e pedido embaixo; descreva o alvo em vez de proibir, dê tamanho em número e poda em etapa separada. Para o agente que escreve texto de interface, ofereça `writingBrief`, `promptForWriter` e `auditCopy`.

## Profundidade

`orientacoes/codigo/README.md`. O principal é o 02; TypeScript no 40. Receitas: `receitas/codigo/`, com stacks, React com Tailwind, TypeScript para interface exuberante, PWA, segurança e ambiente de agentes. Guias de instalação para o time: `bibliotecas/guia-dez-bibliotecas-20260922.md` (as dez de base) e `bibliotecas/guia-bibliotecas-novas-20261201.md` (blocos 12 a 23, com prompt e critério de pronto). Conferência das bibliotecas novas no laboratório: `node conferir-novas-bibliotecas.mjs` na pasta do laboratório.
