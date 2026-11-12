# React do Leadlovers: componente, estado, dado, movimento, portal denso e scrub de rolagem
Fonte: guia React do leadlovers2026, brasilgeo.ai/leadlovers2026/design/react/ (2026).

Complementa `02-stack-e-dependencias.md` (escolha da base e das bibliotecas), `04-componentes-e-catalogo.md` (catálogo e design system) e `07-movimento-assinatura-e-rolagem.md` (escada de custo do movimento, GSAP, Lenis, View Transitions). Aqui entram os cinco padrões de componente com o sinal que reprova cada um, o quadro de onde mora cada estado, o que o React 19 e o Next 16 mudaram, as quatro oficinas do guia com o que cada uma calcula e a leitura exuberante de cada tema. Os blocos de código literais ficam em `receitas/codigo/react-leadlovers.md`.

## Essência

O guia serve a quem encomenda telas a um agente e precisa revisar o que volta. O agente escreve o React de dois anos atrás: acerta a estrutura e erra a atualidade. A revisão cabe em cinco padrões de componente (props, children, estado local, lista com key, campo controlado) e numa pergunta de trinta segundos antes de qualquer `useState`: onde mora a verdade deste dado (no componente, calculada no render, num store de cliente, no cache do servidor ou na URL). As oficinas medem quatro mecanismos que decidem a sensação de uma tela viva: o portal denso (dez padrões que mostram muito sem assustar), a operação cancelável, a lista com identidade (FLIP e View Transitions) e o scrub de rolagem (atraso de suavização de 0,5 a 2 s, calculado por interpolação exponencial). A lente exuberante do repositório entra como extensão marcada: o guia pede discrição no volume de movimento, e as extensões dizem onde subir a profundidade (camadas de scrub, transições com elementos nomeados, cartões que respondem ao cursor) sem quebrar o que as oficinas mediram.

Glossário de primeira aparição: Compiler é a ferramenta de build do React que memoiza sozinha; scrub é a animação presa ao progresso da rolagem, com atraso de chegada; FLIP é a técnica First, Last, Invert, Play (mede antes, deixa o React pintar a nova ordem, desloca de volta e anima até zero); anchor positioning é o posicionamento de uma caixa colada a outro elemento só com CSS; `view()` é a linha do tempo CSS que mede o progresso de um elemento dentro da janela.

## Regras de construção

### Estado: onde mora cada dado

1. Faça a pergunta de trinta segundos antes de criar estado. Local (aba de um cartão, campo aberto): `useState` ou `useReducer`. Derivado (total, lista filtrada): calcule no render e nunca guarde, porque guardar cria duas fontes da verdade que divergem na primeira alteração. Compartilhado de baixa frequência (tema, sessão, modal global): Context com `useReducer`. Compartilhado de alta frequência (carrinho, estado de funcionalidade): Zustand com seletor e `useShallow`. Compartilhado granular (formulário ou editor complexo): Jotai por átomos. Filtro, aba, página e busca: URL, por nuqs. Servidor: TanStack Query no cliente ou o cache do framework no servidor. Fonte externa (tamanho da janela, store própria): `useSyncExternalStore`.
2. Dado do servidor tem um dono só: o cache da biblioteca. Copiar dado de servidor para Zustand ou `useState` cria duas cópias do mesmo número, e o sintoma é uma tela com um saldo e outra com outro. No estado local fica só o que é da tela (filtro aberto, aba selecionada).
3. Cada consulta tem `queryKey` própria. A mesma chave para consultas diferentes faz uma tela mostrar o dado da outra sem aviso.
4. Zustand: cada componente assina uma fatia pelo seletor. Seletor que devolve objeto ou array novo a cada chamada gera loop ("Maximum update depth exceeded"); use `useShallow` para devolver referência estável.
5. Antes de migrar do Context, três saídas na ordem: quebrar o Context grande em vários por frequência de mudança; estabilizar o `value` com `useMemo`; trocar por store com seletores.
6. Atualização que disputa com a digitação: `useTransition` marca como baixa prioridade e expõe a pendência; `useDeferredValue` deixa o valor digitado chegar na hora e adia o derivado.
7. Dado que muda várias vezes por segundo (cotação, cronômetro, cursor colaborativo) fica fora do ciclo de render: signals (`@preact/signals-react`) atualizam o ponto da tela que lê o sinal sem repintar a árvore. Teste de um minuto: no painel de componentes do React, o pai não pode redesenhar a cada atualização. Convivência de signals com o Compiler se verifica no projeto antes de adotar os dois.
8. Filtro, aba e busca na URL: `useQueryState` do nuqs substitui `useState`; `parseAsInteger` converte número; o valor default fica interno ao React e só vai ao endereço se for setado. Erro de estreia: esquecer o `NuqsAdapter` na raiz, e o valor nunca chega ao endereço. O ganho de negócio é o link do filtro que o cliente manda a um colega e o suporte que reproduz a tela exata.
9. `useEffect` só com sistema externo nomeado (widget de fora do React, rede, DOM do navegador). Transformar dado para renderizar acontece no topo do componente; lógica causada por uma interação específica vai no event handler; lógica causada por o usuário ver o componente na tela vai no Effect. `useEffectEvent` (19.2) separa a parte de evento do Effect e fica fora do array de dependências. `<Activity>` esconde a interface e guarda o estado interno dos filhos (destrói os Effects, oculta com `display: none`, restaura ao voltar): o formulário continua preenchido ao alternar.
10. Formulário: `react-hook-form` a partir de 3 campos (campo único de busca resolve com `useState`), `mode: "onTouched"` (valida no primeiro blur e depois a cada mudança; `onChange` valida a cada tecla e tem impacto de desempenho), `Controller` para campo controlado, que isola o re-render ao próprio campo.
11. Hooks de envio do React 19: `useActionState` unifica envio, pendência e erro (erro lançado cancela as ações enfileiradas e aciona o Error Boundary); `useFormStatus` só funciona em componente filho renderizado dentro do `<form>`; `useOptimistic` mostra o valor temporário e reverte na falha (curtir, marcar, arrastar; pagamento fica de fora). `use()` lê Promise no render, pode aparecer em condicional e laço, e dentro de try-catch falha: Promise pendente aciona o `<Suspense>`, rejeitada aciona o Error Boundary.
12. Resposta de modelo que chega em pedaços: o servidor abre um fluxo (SSE ou corpo de `fetch` lido em stream), a tela pinta o texto parcial conforme chega, e o estado final entra num commit único quando o fluxo fecha. Guardar cada token como estado novo transforma cada token em um render.

### Cinco padrões de componente e o sinal de reprovação

13. Props: função tipada que devolve JSX, a prop decide a classe aplicada. Reprova com mais de meia dúzia de props que cresce a cada tela.
14. Children: invólucro genérico que cuida só de enquadramento, borda, fundo e espaçamento. É o padrão mais reutilizável. Reprova quando o invólucro recebe props do que carrega.
15. Estado local: atualize a partir do valor anterior, `(v) => v + 1`. Reprova quando o DOM é alterado na mão em vez de reconciliado.
16. Lista: `key` vem do id do dado, nunca índice nem `Math.random()` (recria todo o DOM e perde o que a pessoa digitou). Trate o caso de lista vazia.
17. Campo controlado: `value` do estado, `onChange` atualiza, o erro aparece na borda e no atributo de erro ao mesmo tempo, e valida antes do envio.
18. Classe montada não existe para o Tailwind: `bg-${cor}-500` e `'text-' + tom` produzem classe nenhuma. Use mapa estático de variantes com strings inteiras (`variantes[variante]`).
19. Widget fora do catálogo (combobox com filtro, seletor de data, tabela navegável) herda comportamento de biblioteca (React Aria Components, Base UI, Radix); nunca uma `div` com `onClick` e setas escritas à mão.
20. Sinais de reprovação na revisão: `useEffect` sem sistema externo; `useMemo` e `useCallback` em tudo (com o Compiler ativo são válvula de escape); copiar servidor para store; mesma `queryKey`; `"use client"` em todo arquivo; `middleware.ts` novo (agora `proxy.ts`), `params`, `cookies()` e `headers()` síncronos, `experimental.ppr`; `useFormStatus` no mesmo componente do form; `use()` em try-catch; `useLegacyTable`; citar React 20 ou TanStack Query v6 (não existem); key por índice em lista reordenável; animação que sobrevive à desmontagem.

### React 19, Compiler e Next 16

21. Compiler 1.0 (7/10/2025): memoização em build, sem reescrita. Em código novo, confie nele e reserve `useMemo` e `useCallback` para controle fino; em código existente, mantenha ou teste antes de remover. Ele acelera re-render, nunca o primeiro carregamento. Confira quais componentes ele otimizou com `eslint-plugin-react-hooks` no preset `recommended-latest`: o compilador pula componentes que violam as regras e segue nos demais.
22. Quadro de versões de 21/10/2026 (reconfira no registro antes de citar; os quadros de 18/08 e 21/10 divergem): React 19.3.1 (`<ViewTransition>` estável, Fragment Refs, Trusted Types, Context em Server Components); Next 16.4.2, com piso de segurança 16.2.11 (ou 15.5.21 na linha antiga) por causa do July Security Release de 9 CVEs; Motion 14.5.0; GSAP 3.15.0 (gratuito com todos os plugins desde a 3.13); TanStack Virtual 3.14.21; TanStack Query 5.x; TanStack Table 9.x; react-hook-form 7.85; nuqs 2.9; Zustand 5.0; Jotai 2.20; Base UI 1.9.0; Radix 1.8.1; React Aria Components 1.22.1; cmdk 1.1.1; driver.js 1.10.2.
23. Next 16: Turbopack é o bundler padrão; `proxy.ts` substitui `middleware.ts` (roda em Node.js); `params`, `cookies()` e `headers()` exigem acesso assíncrono; Cache Components com a diretiva `use cache` (opt-in por `cacheComponents: true`). O 16.3 trouxe até 90% menos memória no dev server e o helper `instant()` para Playwright.
24. Fronteira servidor/cliente: `"use client"` no topo do arquivo, antes de qualquer import, só nos arquivos de fronteira, com props serializáveis. Em todo arquivo, joga o componente inteiro para o navegador e perde o ganho do framework. Server Function autentica por cookie ou header (nunca token por parâmetro), autoriza antes de operação sensível e devolve só o necessário, porque o retorno é serializado.
25. Lista longa sobe um degrau por vez, com medição: tabela nativa (alguns milhares de linhas); TanStack Table + Virtual (cerca de 100 mil); fatias pelo servidor; imagem como último recurso. O Table v9 inverte o modelo: `tableFeatures()` declara só o usado e parte de 5 KB; `useLegacyTable` inclui tudo e fica maior que o v8. Rode o analisador de pacote antes e depois. Virtualizar tira a busca do navegador (Ctrl+F deixa de achar): ofereça busca própria.
26. Biblioteca por tema: TanStack Router e React Router 8 fora do Next; shadcn/ui gera sobre Base UI desde julho de 2026 (`-b radix` mantém Radix); MSW para controlar a rede em teste; `react-error-boundary` para dispensar a classe própria (Error Boundary é o único caso em que a classe sobrevive em 2026).
27. Testes: `getByRole` como primeira escolha; Vitest 4 com Browser Mode; Playwright com `mount()` e galeria de stories; o teste que não acha o botão pelo papel denuncia a tela. MSW deixa o mesmo teste afirmar os três estados que a pessoa vê (carregando, falhou, chegou).

### Portal denso: o que a oficina mede

28. Dez padrões, na ordem de leitura de quem chega (saber onde está, achar, ler, agir): mapa da página com posição de leitura; paleta Ctrl+K; resumo "em 30 segundos" com detalhe em `<details>` e contagem no título; navegação de primeiro nível visível; dica ancorada; transição entre abas; revelação na rolagem; tabela longa; tour; estado vazio com o próximo passo.
29. Números do portal: navegação de primeiro nível até 5 itens no computador e 4 no celular (o resto num painel que abre por botão); mapa só com 2 ou mais títulos (USWDS indica o mapa a partir de 3 seções ou mais de 3 alturas de tela); tabela em lotes de 10 linhas com "mostrando N de M"; acima de 2.000 linhas, virtualização; tour de até 4 passos, nunca abre sozinho; larguras de revisão de 1.280 e 390 px.
30. Paleta: filtro sem acento (`normalize("NFD")` e remoção da faixa de marcas combinantes), `"medicao"` acha "Medição"; acha qualquer seção em até 3 letras; é atalho de quem volta e nunca o único caminho (o GitHub recuou da aposentadoria da sua em 16/7/2025).
31. Medição de suporte em vez de suposição: a página testa `startViewTransition`, `CSS.supports("animation-timeline: view()")`, `popover` em `HTMLElement.prototype`, `anchor-name` e `position-anchor`, e `showModal`, e mostra por medidor qual caminho entrou (nativo ou alternativa em JavaScript). Suporte de referência: Popover Chrome 114, Firefox 125, Safari 17; anchor Chrome 125, Firefox 147, Safari 26; View Transitions Chrome 111, Safari 18, Firefox 144; scroll-driven Chrome 115, Safari 26, Firefox 161 prevista.
32. Evidência que sustenta a densidade visível: NN/g 2016 (179 pessoas, 6 sites): menu escondido no computador, tarefas ao menos 39% mais lentas, uso de 27% contra 48% do menu à vista; GOV.UK 31/1/2025: lista de texto com 3 a 6 links no topo vence a grade de cartões; Baymard 13/10/2026 (180 lojas): 61% no computador e 65% no celular medíocre ou ruim em navegação.

### Scrub de rolagem: o que a oficina calcula

33. Atraso de suavização por papel: 0,5 a 1 s para conteúdo e profundidade; 1,5 a 2 s para fundos e camadas distantes; acima de 2 s o elemento parece desligado do gesto; 0 cola no gesto. A oficina oferece os valores 0, 0,5, 1, 2 e 3 s e recusa qualquer outro, voltando a 0,5.
34. Interpolação exponencial por quadro: `atual += (alvo - atual) * (1 - exp(-dt / tau))`, com `tau = atraso / 3`. Em `atraso` segundos a posição cobre cerca de 95% do caminho (1 - e^-3 = 0,9502). Derivação útil: o tempo para chegar dentro de 0,5 px de uma distância D é `t = tau * ln(D / 0,5)`; com atraso de 1 s e D de 400 px, cerca de 2,2 s de laço.
35. `dt` limitado a 0,1 s (aba em segundo plano não gera salto); primeiro quadro assume 1/60 s; o laço encerra quando a distância cai abaixo de 0,5 px, encaixa no alvo e zera o relógio.
36. O progresso é `scrollTop / (scrollHeight - clientHeight)`, preso entre 0 e 1, e o alvo em px é `progresso * (largura da pista - largura do cartão)`. O ouvinte de rolagem é `passive` e só reinicia o laço se ele estiver parado.
37. Laço sob demanda: `IntersectionObserver` cancela o `requestAnimationFrame` quando a oficina sai da tela e `ResizeObserver` remede a pista. Os três estados do laço são "rodando", "em espera" e "parado fora da tela".
38. Só `transform` e `opacity` mudam. `will-change` entra só em quem se move o tempo todo (cem elementos com `will-change` derrubam um celular).
39. Aceite de limpeza: montar e desmontar dez vezes termina com 1 ouvinte de rolagem; StrictMode roda a animação uma vez por elemento; a função de limpeza é o espelho do efeito (um `removeEventListener` por `addEventListener`, um `disconnect` por observador, um `cancelAnimationFrame` pelo quadro pendente). Se a lista de criados e a de desfeitos têm tamanhos diferentes, há vazamento. A oficina contabiliza ouvintes ativos e recusa simular mais de 4 ouvintes esquecidos. Em produção, memória da aba após 20 navegações: curva que só sobe denuncia o ouvinte órfão.
40. Três implementações, na ordem de escolha: CSS com `animation-timeline: view()` e `animation-range: entry 0% entry 60%` (sem JavaScript, sem laço) dentro de `@supports`; `useGSAP` com ScrollTrigger quando a página já usa GSAP; gancho nativo (`useRolagemSuave`) quando o peso do pacote importa. No GSAP, `scrub` fica entre 0,5 e 1 (`Math.min(1, Math.max(0.5, atraso))`), `start: "top 80%"`, `end: "bottom 60%"`, `stagger: 0.1`, `y: 48`.
41. `useGSAP` reverte os tweens e o ScrollTrigger sozinho na desmontagem, inclusive no ciclo duplo do StrictMode; `gsap.matchMedia()` registra a animação por condição de mídia. O estado inicial (`opacity: 0`, `translateY(48px)`) só entra dentro da condição de mídia que roda a animação; sem a condição o conteúdo nasce invisível.

### Operação cancelável e lista com identidade

42. Dois mecanismos que costumam ser confundidos: o `AbortController` interrompe a espera (quem está em `await` recebe a rejeição); o número de série protege a tela (resposta de série antiga é descartada antes de tocar o estado, mesmo que a fonte ignore o cancelamento). Os dois juntos cobrem a rede lenta e o provedor que responde depois de abortado.
43. Contrato: um pedido ativo por vez; `executar` aborta o anterior, incrementa o serial e guarda `{serial, controlador}`; `restaurar` zera a referência ativa antes de abortar, para que conclusão atrasada não repinte; o `finally` libera os controles protegido pela comparação de série; o Effect de limpeza aborta o ativo ao sair da tela. Seis fases com frase própria: inicial, enviando, recebendo, concluído, cancelado, falhou.
44. Aceite: cancelar em menos de 1 s; o texto parcial fica; desmontar aborta; a falha libera os controles. Sinal de produto: mais de 1 em cada 5 pedidos cancelados indica assunto mal explicado.
45. Lista com identidade: `key = id`; FLIP com `useFlip` em 180 ms, `easing: "ease-out"`, medindo `getBoundingClientRect().top` em `useLayoutEffect` e animando de `translateY(delta)` a `translateY(0)`; foco preso ao id, nunca ao índice; desfazer guarda item e posição (rascunho junto) e reinsere com `Math.min(posicao, tamanho)`. Alternativa: View Transitions com `view-transition-name: item-<id>` único e estável, `flushSync` dentro do callback para a foto "depois" sair com o DOM atualizado, `::view-transition-group(*)` em 180 ms. Sinal de produto: desfazer acima de 1 em cada 10 exclusões indica botão mal posicionado.

### Extensões exuberantes (a leitura potente do repositório)

46. Extensão. Cada camada de profundidade tem o seu atraso: primeiro plano 0,5 s, plano médio 1 s, fundo 1,5 a 2 s. A diferença entre camadas é o que dá paralaxe sem biblioteca; mantenha 3 a 4 camadas e só `transform`. Em CSS puro, `animation-timeline: view()` com `animation-range` diferente por camada reproduz o efeito sem laço.
47. Extensão. Reordenação de lista e troca de aba com elemento compartilhado: o mesmo `view-transition-name` na miniatura da lista e no cabeçalho do detalhe faz a imagem viajar entre as duas telas. Limite de 180 ms para reordenação; 300 a 400 ms para troca de tela com elemento compartilhado.
48. Extensão. Motion (`motion/react`) para o que o CSS não resolve: `layout` e `layoutId` (o FLIP pronto, com a mesma regra de 180 ms para itens de lista), `AnimatePresence` para saída antes da desmontagem, `useScroll` e `useTransform` para scrub com o atraso das regras 33 e 34, `whileHover` em cartões. Use `LazyMotion` com `domAnimation` quando o peso importar.
49. Extensão. Cartão que responde ao cursor: inclinação de até 8 graus por `transform` em `pointermove`, medida em `requestAnimationFrame`, com o mesmo laço sob demanda e a mesma limpeza simétrica da regra 39. Brilho que acompanha o cursor por variáveis CSS `--x` e `--y` atualizadas no ouvinte, sem re-render do React.
50. Extensão. Paleta de comandos como cena de abertura: a camada entra com `scale(0.96)` e `opacity` em 140 a 180 ms, a lista filtrada anima cada item por `stagger` de 20 ms, até o limite de 8 itens visíveis. O dialog nativo mantém o foco e o Esc; a animação é só pele.
51. Extensão. Tour com realce de alvo: recorte de sombra grande (`box-shadow: 0 0 0 9999px` com 60% de preto) em volta do alvo, e a caixa do passo ancorada ao alvo por `position-anchor`. Quatro passos no máximo, cada um com título "N de 4: frase de ação".
52. Extensão. Dica ancorada com entrada animada: `@starting-style` e `transition` em `opacity` e `transform` sobre `[popover]:popover-open`; `position-try-fallbacks: flip-block` inverte a caixa quando falta espaço. Sem suporte a anchor, o `getBoundingClientRect` do `toggle` posiciona em JavaScript (receita 12).

## Especificações

### Onde mora cada estado

| Tipo de estado | Exemplo | Ferramenta | Evite |
|---|---|---|---|
| Local | aba de um cartão, campo aberto | `useState`, `useReducer` | biblioteca global |
| Derivado | total, lista filtrada | calcular no render | guardar em `useState` |
| Compartilhado, baixa frequência | tema, sessão, modal global | Context com `useReducer` | store pesado |
| Compartilhado, alta frequência | carrinho, estado de funcionalidade | Zustand com seletor e `useShallow` | Context (cascata de re-render) |
| Compartilhado, granular | formulário ou editor complexo | Jotai por átomos | store monolítico |
| Filtro, aba, página, busca | `?busca=...&pagina=2` | nuqs | `useState` que some no recarregamento |
| Servidor | lista de produtos, perfil | TanStack Query; cache do framework | cache montado à mão |
| Fonte externa | tamanho da janela, store própria | `useSyncExternalStore` | `useEffect` improvisado |

Quem redesenha quando o valor muda: Context repinta todos os consumidores; Zustand repinta só quem assina a fatia; Jotai repinta só quem lê o átomo alterado.

### Adoção (State of React 2025)

| Biblioteca | Uso | Retenção |
|---|---|---|
| TanStack Query | 68% | 97% |
| Zustand | 50% | 94% |
| Jotai | 18% | 92% |
| Redux | 75% | 34% |
| Redux Toolkit | 54% | 57% |

### Números de decisão

| Item | Valor |
|---|---|
| Atraso de scrub, conteúdo | 0,5 a 1 s |
| Atraso de scrub, fundo | 1,5 a 2 s (acima de 2 s parece desligado) |
| Constante de tempo | `tau = atraso / 3` (95% do caminho no atraso) |
| Corte do laço | distância abaixo de 0,5 px |
| `dt` máximo por quadro | 0,1 s |
| FLIP e reordenação | 180 ms, `ease-out` |
| GSAP revelação | `y: 48`, `stagger: 0.1`, `start: "top 80%"`, `end: "bottom 60%"` |
| `animation-range` da revelação em CSS | `entry 0% entry 60%` |
| Limiares do mapa de leitura | `threshold: [0.25, 0.5, 0.75]` |
| Lote da tabela | 10 linhas; virtualizar acima de 2.000 |
| Tour | até 4 passos, driver.js cerca de 5 KB |
| Navegação de primeiro nível | até 5 itens no computador, 4 no celular |
| Operação cancelável | cancelar em menos de 1 s |
| Larguras de revisão | 1.280 e 390 px |
| Ouvintes após 10 montagens | 1 |

### Oficinas do guia

| Oficina | Entrada | O que calcula e mostra |
|---|---|---|
| Portal denso | 6 seções, tabela de 40 linhas, 4 passos de tour | suporte nativo por recurso (cinco testes), caminho escolhido por medidor (transição, rolagem, dica), controles ao alcance na primeira tela de 640 px, seção atual "N de M", progresso da rolagem em porcentagem, "mostrando N de M" da tabela |
| Operação cancelável | assunto, falha simulada, 4 trechos a 650 ms, 1,3 s, 1,95 s e 2,6 s | serial da operação, trechos recebidos de 4, fase, texto parcial preservado, descarte de resposta de serial antigo |
| Lista com identidade | 3 tarefas, subir, descer, excluir, desfazer | posição por id, deslocamento FLIP em px, foco no mesmo nó, restauração com rascunho |
| Scrub de rolagem | atrasos 0, 0,5, 1, 2 e 3 s; remontar; esquecer ouvinte | distância entre alvo e cartão em px por quadro, maior distância do gesto, ouvintes ativos, estado do laço |

### Suporte dos recursos nativos usados

| Recurso | Chrome | Firefox | Safari |
|---|---|---|---|
| Popover | 114 | 125 | 17 |
| Anchor positioning | 125 | 147 | 26 |
| View Transitions | 111 | 144 | 18 |
| `animation-timeline` | 115 | 161 (prevista) | 26 |

## Receitas

Os blocos literais do guia e das oficinas estão em `receitas/codigo/react-leadlovers.md`, numerados:

| Nº | Bloco | Contexto |
|---|---|---|
| 1 | `useForm` com Zod e `onTouched` | formulário a partir de 3 campos |
| 2 | `esperar` e `respostaLocal` | transporte que respeita `AbortSignal` |
| 3 | `useOperacaoCancelavel` | serial, controlador, limpeza |
| 4 | `OperacaoCancelavel.jsx` | tela da operação cancelável |
| 5 | `useFlip` | FLIP com Web Animations API |
| 6 | `ListaComIdentidade.jsx` | lista com foco por id e desfazer |
| 7 | `reordenarAnimado` | View Transitions com nome por item |
| 8 | `RevelacaoNaRolagem.jsx` | GSAP + ScrollTrigger com `useGSAP` |
| 9 | `useRolagemSuave` | scrub nativo com limpeza simétrica |
| 10 | `revelacao.css` | `animation-timeline: view()` |
| 11 | `PortalDenso.jsx` | cmdk, motion, driver.js |
| 12 | Dica ancorada e alternativas | popover, anchor, plano B em JavaScript |
| 13 | Medição de suporte | cinco testes de recurso nativo |
| 14 | Filtro sem acento, mapa de leitura e lotes | pedaços do portal denso |
| 15 | Mapa de variantes do Tailwind | classe que o Tailwind enxerga |

## Prompts prontos

Um passo por vez, conferindo no navegador antes do seguinte. O prompt leva o nome do componente e o comportamento esperado.

1. Inventário: "Leia o repositório e liste em uma tabela todas as páginas, menus e ações. Marque as cinco mais usadas. Não escreva código ainda."
2. Seção: "Crie o componente `Secao` com props `titulo`, `resumo`, `itens` e `proximaAcao`. O resumo aparece sempre; os itens ficam em um `details` com a contagem no `summary`."
3. Mapa: "Crie `MapaDaPagina`: lista fixa das seções, marca a visível com `IntersectionObserver` (limiares 0,25, 0,5 e 0,75) e barra de progresso da rolagem. Clicar rola até a seção e move o foco ao título."
4. Paleta: "Adicione uma paleta com cmdk dentro do Dialog do shadcn/ui, aberta por Ctrl+K e por botão visível. Itens: todas as seções e as cinco ações. O filtro ignora acentos. Ao fechar sem escolher, o foco volta ao botão."
5. Dica: "Transforme cada termo técnico em botão com popover nativo e anchor positioning (`position-anchor`, `position-area`, `position-try-fallbacks: flip-block`). Sem suporte a âncora, posicione por JavaScript no evento `toggle`."
6. Transição e revelação: "Troque de aba dentro de `document.startViewTransition` quando existir. Revele os blocos com `animation-timeline: view()` dentro de `@supports` e `IntersectionObserver` como alternativa. A versão sem animação mostra o mesmo conteúdo."
7. Tabela: "Crie `TabelaLonga` com cabeçalho fixo, filtro por texto, ordenação por coluna, lotes de dez linhas, frase 'mostrando N de M' e foco na primeira linha nova. Acima de 2.000 linhas, use `@tanstack/react-virtual`."
8. Tour: "Adicione um tour com driver.js de até quatro passos (paleta, mapa, modo síntese, catálogo) em componente `use client` com import dinâmico. O foco volta ao botão ao fechar."
9. Scrub: "Crie `RevelacaoNaRolagem` com `useGSAP`, `ScrollTrigger`, `scrub` entre 0,5 e 1, `y: 48`, `stagger: 0.1`; o estado inicial só nasce dentro do `gsap.matchMedia`. Em seguida, `useRolagemSuave` com `tau = atraso/3` e limpeza simétrica."
10. Estado: "Antes de escrever estado, classifique cada dado em local, derivado, compartilhado (frequência), servidor ou URL, e diga a ferramenta. Dado de servidor fica no TanStack Query com `queryKey` própria; filtro e aba vão para o nuqs."
11. Revisão de entrega: "Confira a data da entrega (React 19.3, Next 16.2.11 ou acima), o padrão de cada componente, o Compiler, cada `useEffect` (qual sistema externo), onde mora cada estado, `use client` só na fronteira, `proxy.ts`, key por id, `useShallow`, `tableFeatures()` e teste por `getByRole`."
12. Extensão exuberante: "Leve a revelação a três camadas com atrasos de 0,5, 1 e 1,5 s, cartões com inclinação de até 8 graus ao cursor e troca de aba com elemento compartilhado por `view-transition-name`. Só `transform` e `opacity`; um ouvinte por efeito e limpeza simétrica."

## Anti-padrões

1. `useEffect` para calcular estado derivado ou para tratar clique.
2. Copiar dado de servidor para `useState` ou Zustand.
3. Seletor do Zustand que devolve objeto novo sem `useShallow`.
4. Context em alta frequência (cada mudança repinta todos os consumidores).
5. `bg-${cor}-500` e qualquer classe montada por concatenação.
6. `"use client"` em todo arquivo; `middleware.ts` novo; `params` síncrono.
7. Key por índice ou `Math.random()` em lista reordenável.
8. Elemento escondido com `opacity: 0` inicial sem a condição de mídia que o anima.
9. Ouvinte de rolagem sem `removeEventListener` na limpeza; laço de `requestAnimationFrame` rodando fora da tela.
10. Scrub acima de 2 s em conteúdo, ou `will-change` em dezenas de elementos.
11. Animar largura, altura ou posição em vez de `transform` e `opacity`.
12. Resposta antiga que sobrescreve o pedido novo (sem serial) e botão de cancelar que só troca o rótulo.
13. Cada token de streaming como estado novo.
14. Mesma `queryKey` para consultas diferentes.
15. `useLegacyTable` e `tableFeatures()` com todos os recursos ligados.
16. Citar React 20 ou TanStack Query v6, versões que não existem.
17. Paleta como único caminho para uma ação.
18. Tour que abre sozinho; mais de 4 passos.

## Referências

- brasilgeo.ai/leadlovers2026/design/react/
- brasilgeo.ai/leadlovers2026/design/navegacao/ (menus, abas, paginação e tabela longa)
- react.dev (versões, Choosing the State Structure, You Might Not Need an Effect, referência de `use`, `useFormStatus`, `useOptimistic`)
- nextjs.org/blog (Next 16, 16.3, July 2026 Security Release)
- tanstack.com (Query, Table v9, Virtual, Router)
- gsap.com (useGSAP, `gsap.matchMedia()`, ScrollTrigger)
- developer.mozilla.org (`animation-timeline`, View Transitions API, Popover API, anchor positioning)
- testing-library.com (consultas por papel), mswjs.io
- State of React 2025; NN/g 2016 (menu escondido); GOV.UK 31/1/2025 e 8/6/2026; Baymard 13/10/2026; Interop 2026 (12/2/2026)
