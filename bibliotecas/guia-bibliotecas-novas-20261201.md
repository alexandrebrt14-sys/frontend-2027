# Bibliotecas novas de frontend para vibecoding

Guia de instalação do time Brasil GEO, complemento de 01/12/2026 ao [guia das dez bibliotecas](guia-dez-bibliotecas-20260922.md). Os blocos continuam a numeração dele: 1 a 11 lá, 12 a 23 aqui.

Fonte de autoridade: curso [Frontends com Vibecoding](https://alexandrecaramaschi.com/educacao/frontends-com-vibecoding), radar de tendências de 19/11/2026 (`orientacoes/direcao/52-radar-de-tendencias-fim-de-2026.md`) e a pesquisa "Recursos de frontend moderno" de 21/09/2026, que deu origem aos 146 primeiros recursos do catálogo.

Como foi conferido: versões e licenças lidas no registro npm em 01/12/2026 com `npm view`; as dez bibliotecas novas instaladas no laboratório do frontend-2027 e exercitadas pelo script `conferir-novas-bibliotecas.mjs` (ELK calculou 6 nós em 4 camadas, Color.js mapeou um azul P3 para sRGB, os painéis e o shader renderizaram no servidor). O tempo do ELK foi medido no mesmo dia: 30 ms com 60 nós, 56 ms com 120 e 101 ms com 250, num desktop.

Para quem é: quem constrói interface com Claude Code, Codex, Cursor ou outro agente sobre Next.js 16, React 19.3 e Tailwind 4. As mesmas regras da casa do guia anterior valem aqui: contraste mínimo WCAG AA nos dois temas, fonte a partir de 14 px, animação que respeita `prefers-reduced-motion` e conteúdo que nunca depende de JavaScript para aparecer.

Os agentes não precisam deste texto para usar as bibliotecas: as skills do frontend-2027 (`stack-moderna-2027`, `sistema-visual`, `layout-e-navegacao`, `dados-e-paineis`, `diagramas-e-formatos` e `cenas-da-maquina`) já trazem cada uma pelo sinal que a chama. Este guia é para a pessoa conferir, instalar à mão ou colar o prompt.

## 12. O que mudou nos blocos 1 a 10 desde 22/09/2026

| Pacote | No guia de 22/09 | Em 01/12/2026 | O que fazer |
|---|---|---|---|
| `motion` | 13.4.1 | 14.14.0 | Versão maior: ler o CHANGELOG da 13 para a 14 antes de subir. Traz `pinch`, `press` com pressão longa e `layout` com `mass: "auto"`. |
| `@base-ui/react` | 1.8.0 | 1.9.0 | `npm update`. |
| `shadcn` | 4.21.0 | 4.23.1 | O `npx shadcn@latest` já usa a nova. |
| `tailwindcss` e `@tailwindcss/postcss` | 4.3.3 | 4.3.5 | `npm update`. |
| `lucide-react` | 1.47.0 | 1.85.0 | `npm update`. |
| `@iconify/react` | 6.0.2 | 6.0.4 | `npm update`. |
| `sharp` | 0.35.4 | 0.35.6 | `npm update`. |
| `@vidstack/react` | 1.15.6 | 1.15.7 | `npm update`. Em 01/12 a tag `latest` já aponta para a 1.15.7: o aviso do bloco 10 sobre a 0.6 deixou de valer, e `npm install @vidstack/react` sem sufixo instala a versão certa. |
| `echarts`, `cmdk`, `@number-flow/react`, `svgo` | 6.1.0, 1.1.1, 0.6.2, 4.1.0 | iguais | Nada. |

No brasilgeo-worker, o vendor próprio do bloco 11 (`site/assets/vendor/manifest.json`, gerado em 25/09/2026) ainda fixa `motion` 13.4.1 e `sigma` 3.0.3. A subida é uma versão maior em cada um, com PR separado.

## 13. CSS nativo de 2026 (sem pacote nenhum)

O que faz: entrega o movimento e a forma que antes pediam biblioteca. A revelação pela rolagem com `animation-timeline: view()` e a barra de progresso com `scroll()` funcionam nos três motores desde o Firefox 159 (27/10/2026). Anchor positioning prende o popover ao botão sem cálculo em JavaScript. `@starting-style` anima a entrada de um elemento que acabou de aparecer, e `appearance: base-select` deixa o `<select>` nativo ser desenhado por inteiro. View Transitions trocam de tela animando os elementos compartilhados.

Por que entrou: a escada do movimento do curso (trilha 05) começa no CSS, e o radar de 19/11 põe a revelação nativa pela rolagem em alta com custo baixo. Recursos de um ou dois motores entram como melhoria progressiva, um por seção, sempre dentro de `@supports`: `text-fit: grow` para o título que preenche a largura, `corner-shape: squircle` para canto contínuo.

Quando não usar: quando o efeito precisa de mola física ou de gesto que herda a velocidade do dedo (aí é Motion) ou de linha do tempo longa amarrada à rolagem (aí é GSAP).

Prompt para colar no agente de vibecoding:

> Neste projeto, sem instalar pacote nenhum, aplique na página indicada: revelação das seções com animation-timeline: view() e o estado final parado como reserva fora de @supports; barra de progresso de leitura com animation-timeline: scroll(); popover do menu preso ao botão por anchor positioning, com reserva por posição fixa; entrada do popover com @starting-style. Envolva text-fit e corner-shape em @supports, um recurso por seção. Respeite prefers-reduced-motion e mantenha todo o conteúdo visível sem JavaScript. Ao terminar, liste o que mudou por seção e como confiro no Chrome e no Firefox.

Critério de pronto: no Firefox e no Chrome as seções aparecem ao rolar e a barra acompanha a leitura; com "Reduzir movimento" ligado, tudo aparece parado e legível.

## 14. GSAP com os plugins gratuitos e Lenis (`gsap` 3.15.1, `lenis` 1.3.30)

O que faz: o pacote `gsap` já traz SplitText (título revelado linha a linha), ScrollTrigger (cena presa à rolagem), Flip (troca de layout animada), MorphSVG (uma forma vira outra) e DrawSVG (traço que se desenha). Lenis dá inércia à rolagem e alimenta o ScrollTrigger.

Por que entrou: o guia de 22/09 tratava o GSAP só como último degrau e não citava os plugins, que saíram do plano pago em abril de 2025. A licença continua própria da GSAP: uso comercial sem cobrança, com restrição a construtores visuais que concorram com o Webflow. Não é MIT; registre isso no PR.

Quando não usar: Lenis nunca em painel, aplicativo ou página de leitura longa. SplitText letra por letra, como máquina de escrever, cansa e fica fora.

Instalar:

```
npm install gsap@^3.15.1 lenis@^1.3.30
```

Prompt para colar no agente de vibecoding:

> Com gsap ^3.15.1 e lenis ^1.3.30, em componente cliente carregado por import() quando a seção entra na tela: registre SplitText e ScrollTrigger com gsap.registerPlugin; revele o título do herói linha a linha por máscara em 600 a 900 ms; prenda a seção de método com ScrollTrigger (pin e scrub) por 200% da altura da tela. Ligue o Lenis só nesta landing, com lenis.on("scroll", ScrollTrigger.update). Sem prefers-reduced-motion atendido, nada disso roda: o título aparece inteiro e a seção rola normal. Faça kill() e revert() no cleanup. Rode o typecheck e liste o que criou.

Critério de pronto: o título entra por linha, a seção fica presa enquanto o texto passa, âncoras e busca da página continuam funcionando, e o movimento some com "Reduzir movimento".

## 15. Rive e dotLottie (`@rive-app/react-canvas` 4.41.0, `@lottiefiles/dotlottie-react` 0.22.3)

O que faz: Rive desenha vetor animado com máquina de estados, e o view model liga a animação a dados reais. `useViewModel`, `useViewModelInstance` e `useViewModelInstanceNumber` (também Boolean, String, Trigger, Color e Enum) mudam a peça quando o número muda. dotLottie toca o formato `.lottie`, compactado, com temas e várias animações por arquivo.

Por que entrou: o radar de 19/11 marca "animação dirigida por dados" em alta (Rive Scripting ligado ao view model, desde 16/11). No portal, o exemplo é o avatar da Virginia com estados reais (lendo a base, pensando, esperando o dono) no lugar do spinner. O dotLottie substitui o `lottie-web` quando a peça é só um loop.

Quando não usar: loop decorativo sem estado não precisa de Rive. Os dois rodam em WebAssembly, então num HTML aberto por duplo clique o WASM precisa ir junto (`setWasmUrl` no dotLottie). A licença dos runtimes é MIT, mas o arquivo `.riv` ou `.lottie` segue os termos de quem o desenhou.

Instalar:

```
npm install @rive-app/react-canvas@^4.41.0 @lottiefiles/dotlottie-react@^0.22.3
```

Prompt para colar no agente de vibecoding:

> Instale @rive-app/react-canvas ^4.41.0. Crie src/components/exemplos/AvatarComEstado.tsx, cliente e carregado por import() quando entra na tela, que abre public/animacoes/avatar.riv com useRive e liga o view model por useViewModel, useViewModelInstance e useViewModelInstanceNumber("progresso") e useViewModelInstanceTrigger("respondeu"), recebendo progresso e evento por props. Reserva: SVG parado do primeiro quadro enquanto o WASM carrega e quando ele falha. Respeite prefers-reduced-motion parando a máquina no estado final. Para o loop do rodapé, use DotLottieReact com src="/animacoes/rodape.lottie", loop e autoplay, e setWasmUrl apontando para o WASM servido pelo próprio domínio. Rode o typecheck e diga quantos KB cada arquivo pesa.

Critério de pronto: o avatar muda de estado quando a prop muda, o primeiro quadro aparece sem JavaScript e a aba Rede não mostra chamada a CDN de terceiro.

## 16. Paper Shaders (`@paper-design/shaders-react` 0.0.83, versão exata)

O que faz: 30 shaders prontos em WebGL, entre eles `MeshGradient`, `GrainGradient`, `LiquidMetal`, `Dithering`, `Water` e `GodRays`, com cores por prop. A prop `speed={0}` desliga o laço de animação inteiro, e o shader já pausa sozinho quando a aba fica oculta ou o elemento sai da tela. `maxPixelCount` limita o custo de GPU. Existe a versão sem React (`@paper-design/shaders`) para o site estático.

Por que entrou: entrega superfície de marca com cara de estúdio sem ninguém escrever GLSL, e a licença é Apache-2.0. O radar de 19/11 marca o "shader de fundo sem função" como saturado; por isso o shader só entra onde carrega a marca (o azul luminoso de 2027 na malha) ou responde à rolagem.

Quando não usar: em painel e página de leitura, e em mais de uma superfície por página. A linha 0.0.x pode quebrar a cada versão: fixe o número exato, sem `^`, e leia o CHANGELOG antes de subir.

Instalar:

```
npm install --save-exact @paper-design/shaders-react@0.0.83
```

Prompt para colar no agente de vibecoding:

> Instale @paper-design/shaders-react na versão exata 0.0.83 (sem ^). No herói da página indicada, carregue por import() um MeshGradient com as cores da marca lidas das variáveis CSS do tema, distortion entre 0,6 e 0,9, swirl até 0,4, speed 0,2 e maxPixelCount para no máximo 1,5 de densidade de pixel. Com prefers-reduced-motion ou sem WebGL, renderize StaticMeshGradient com as mesmas cores. O texto do herói fica por cima com contraste WCAG AA nos dois temas. Rode o typecheck e meça o peso que o componente acrescenta ao herói.

Critério de pronto: a malha anda devagar com as cores da marca, para quando a aba fica oculta e vira imagem parada com "Reduzir movimento"; o Lighthouse com a malha ligada fica a no máximo 5 pontos do resultado sem ela.

## 17. Three.js com React Three Fiber em 3D narrativo (`three` 0.187, `@react-three/fiber` 9.8)

O capítulo bônus do guia anterior já instalou three, R3F, drei, rapier e xr. O que muda em 01/12 são as direções que o radar marca em alta:
- 3D narrativo de página única: glTF exportado do Blender, câmera conduzida por GSAP e pela rolagem, com o texto de cada capítulo ao lado (radar de 07/09);
- materiais físicos fiéis: EON no `MeshPhysicalMaterial` do r187 e Forward+ no WebGPURenderer do r185 (radar de 30/10);
- cenas em splats gaussianos, capturas reais navegáveis carregadas sob demanda (radar de 20/10).

Cuidados: modelo e splat ficam no R2, nunca no git, porque mídia acima de 5 MB vai para fora do repositório. A cena entra por `import()`, com densidade de pixel até 1,5, e a reserva é um vídeo em loop com pôster. O radar marca como saturada a "cena 3D de cursor e rolagem sem conteúdo".

## 18. MapLibre com PMTiles e deck.gl (`maplibre-gl` 6.20.0, `pmtiles` 4.5.0, `deck.gl` 9.4.2)

O que faz: o MapLibre desenha mapa vetorial em WebGL com estilo próprio. O PMTiles guarda o mapa inteiro num arquivo só, servido pelo R2 e lido por intervalo de bytes: sem chave e sem cobrança por visita. O deck.gl põe camadas de calor, arcos e milhões de pontos na GPU por cima do mapa.

Por que entrou: a trilha de mapas do curso e a skill `mapas-gps` já usam o MapLibre; faltava fixar as versões e o caminho sem chave. Exemplos: casas parceiras por bairro na Tacheio e contatos por cidade no /admin, agregados por região.

Quando não usar: um endereço só pede imagem estática com link para o mapa. Num HTML aberto por duplo clique o mapa vira SVG estático, porque tiles precisam de servidor. Licenças: MapLibre e PMTiles são BSD-3-Clause, deck.gl é MIT, e os dados do mapa seguem a licença de quem os produziu (OpenStreetMap pede atribuição visível).

Instalar:

```
npm install maplibre-gl@^6.20.0 pmtiles@^4.5.0
npm install deck.gl@^9.4.2   # só quando a camada pesada entrar
```

Prompt para colar no agente de vibecoding:

> Instale maplibre-gl ^6.20.0 e pmtiles ^4.5.0. Crie src/components/exemplos/MapaBairros.tsx, cliente e carregado por import() quando entra na tela, que registra o protocolo com maplibregl.addProtocol("pmtiles", new Protocol().tile), usa o estilo do OpenFreeMap ou um arquivo .pmtiles próprio no R2, e mostra pontos agregados por bairro a partir de um GeoJSON local. Atribuição do OpenStreetMap visível. O contêiner tem altura definida; antes do mapa carregar, mostre uma lista dos bairros com a contagem. Rode o typecheck e liste o peso que o mapa acrescenta.

Critério de pronto: o mapa abre sem chave de API, a aba Rede mostra pedidos de intervalo de bytes ao arquivo .pmtiles (ou ao OpenFreeMap) e a lista de bairros aparece mesmo sem WebGL.

## 19. ELK com React Flow (`elkjs` 0.12.2 e `@xyflow/react` 12.12)

O ELK calcula a posição dos nós em camadas e o traçado ortogonal das arestas. O React Flow pode desenhar o resultado e permitir edição numa aplicação React. Diagramas em HTML podem usar as mesmas coordenadas em SVG.

O repositório já usava ELK no D2, para diagrama estático. A decisão `flowLayout` do frontend-2027 dá prioridade à posição ajustada pela pessoa, usa dagre para árvore sem grupos e escolhe ELK para camadas e grupos aninhados. Em 01/12/2026, o ELK levou 56 ms para calcular 120 nós num desktop. Use Web Worker para recalcular o fluxo quando entradas novas mudam nós ou arestas e para cálculo no navegador acima de 60 nós.

Acima de 300 nós, avalie o motor de rede com `graphEngine` (Sigma ou cosmos.gl). Registre no PR a versão, a origem e a licença do ELK (`EPL-2.0 OR GPL-3.0-or-later`) e preserve os avisos no arquivo distribuído. O React Flow 13 saiu em 16/11 e fica em observação até 16/12. Fique na 12.12.

Instalar:

```
npm install elkjs@^0.12.2 @xyflow/react@~12.12
```

Prompt para colar no agente de vibecoding:

> Instale elkjs ^0.12.2 e @xyflow/react ~12.12. Crie src/components/exemplos/FluxoEmCamadas.tsx. Um hook useLayoutElk importa ELK de elkjs/lib/elk-api.js e recebe dados de nós e arestas. Quando a política de segurança permitir, publique elk-worker.min.js no próprio domínio em um caminho versionado e passe a URL da mesma origem em workerUrl. Use elk.algorithm layered, elk.direction RIGHT e elk.edgeRouting ORTHOGONAL, com 40 px entre nós, 80 px entre camadas e elk.hierarchyHandling INCLUDE_CHILDREN para grupos aninhados. Recalcule o layout quando a entrada mudar, com uma transição de 300 ms entre posições, e preserve as posições ajustadas pela pessoa. Se o Worker estiver indisponível, ofereça as etapas em lista interativa. Rode o typecheck e meça o tempo com 120 nós.

Num HTML único que abre por duplo clique, pré-calcule os layouts dos cenários conhecidos no build e embuta SVG ou coordenadas. Se novas entradas mudarem o grafo, use a abordagem validada no piloto de citações em 01/12/2026. Empacote a API `elkjs/lib/elk-api.js` com esbuild em IIFE e incorpore o código original de `elk-worker.min.js` no mesmo arquivo. Crie o Worker com uma URL de `Blob` passada a `workerFactory`. Libere a URL após a primeira mensagem ou em caso de erro e mantenha a lista interativa para navegadores que bloqueiem a execução. A página abre por `file://` com CSS e JavaScript clássico embutidos.

Confira o traçado ortogonal e a troca de cenário. Na versão dinâmica, confirme que o layout roda no Worker enquanto a rolagem e os controles respondem. Na versão local, abra por `file://` com a rede desligada, force a indisponibilidade do Worker e confira a lista.

## 20. Painéis redimensionáveis (`react-resizable-panels` 4.27.0)

O que faz: divide a tela em painéis que a pessoa ajusta por mouse ou teclado e lembra a divisão. A linha 4.x trocou a API: agora são `Group`, `Panel` e `Separator` (receita antiga com `PanelGroup` e `PanelResizeHandle` não compila). Tamanho em px, %, em, rem, vh ou vw; número puro é px e texto sem unidade é porcentagem. `useDefaultLayout` devolve `defaultLayout` e `onLayoutChanged` para guardar no `localStorage`. É a base do componente Resizable do shadcn.

Por que entrou: telas de investigação e comparação de fontes ganham espaço onde a pessoa está olhando. Exemplo: perguntas, resposta do modelo e fontes das citações GEO lado a lado.

Quando não usar: em painel de filtros (a direção do /admin de 30/11 leva filtro para a conversa com o agente) e no celular, onde os painéis viram abas. Licença MIT.

Instalar:

```
npm install react-resizable-panels@^4.27.0
# ou, pelo shadcn: npx shadcn@latest add resizable
```

Prompt para colar no agente de vibecoding:

> Instale react-resizable-panels ^4.27.0. Crie src/components/exemplos/TelaInvestigacao.tsx com Group (id "investigacao", orientation horizontal), três Panel (lista com defaultSize "25" e minSize "15"; resposta com "45"; fontes com "30", collapsible) e Separator entre eles, com foco visível e ajuste pelas setas do teclado. Guarde a divisão com useDefaultLayout({ id: "investigacao", storage: localStorage }), passando defaultLayout e onLayoutChanged ao Group. Abaixo de 768 px, troque os painéis por abas com a aba ativa na URL. Cores pelos tokens do tema, contraste WCAG AA nos dois temas. Rode o typecheck e liste o que criou.

Critério de pronto: a divisão volta igual depois do F5, o separador anda com as setas do teclado e no celular as três áreas aparecem como abas.

## 21. Color.js no build (`colorjs.io` 0.7.1, devDependency)

O que faz: converte e confere cor com a matemática da especificação. `toGamut({ space: "srgb" })` leva uma cor P3 ou OKLCH que não cabe em sRGB para a mais próxima que cabe, pelo método do CSS Color 4. `Color.contrast(a, b, "WCAG21")` mede a razão de contraste de cada par. No laboratório, um azul `oklch(62% 0.26 262)` não coube em sRGB e saiu `#307aff`, com razão de 3,92:1 contra branco: serve para título grande, não para texto de corpo.

Por que entrou: a paleta vibrante do frontend-2027 nasce no limite do gamut e precisa de uma versão sRGB coerente. O Color.js é mantido por editores da especificação de cor do CSS e serve de referência para conferir o código de cor próprio do repositório. Licença MIT, e nunca chega ao navegador.

Quando não usar: dentro da página. É ferramenta de build.

Instalar:

```
npm install -D colorjs.io@^0.7.1
```

Prompt para colar no agente de vibecoding:

> Instale colorjs.io ^0.7.1 como devDependency. Crie scripts/cores/conferir-tokens.mjs que lê os tokens de cor de src/app/globals.css nos temas claro e escuro, grava para cada token OKLCH fora de sRGB a versão mapeada com toGamut({ space: "srgb" }) como reserva fora de @media (color-gamut: p3), e imprime a razão de contraste (Color.contrast com "WCAG21") de cada par de texto e fundo que o tema usa, apontando os pares abaixo de 4,5:1. Crie o script npm "cores:conferir". Não altere outras dependências.

Critério de pronto: `npm run cores:conferir` lista cada token com a versão sRGB e a razão de cada par, e o CSS gerado mostra a cor P3 só dentro de `@media (color-gamut: p3)`.

## 22. Storybook (`storybook` 10.6.10)

O que faz: mostra cada componente isolado em todos os estados (vazio, carregando, erro, texto longo, tema escuro, celular), com o complemento de acessibilidade rodando o axe por história. Não chega ao visitante.

Por que entrou: segura a regra de que nenhuma tela do /admin regride, porque a foto de cada estado pelo Playwright mostra a regressão no componente que o diff mexeu. O mesmo catálogo é a lista de peças que um agente pode montar quando a tela é gerada na conversa.

Quando não usar: em projeto com menos de dez componentes reaproveitados, e como mais uma etapa de CI: roda na máquina, no componente que mudou. A 11.0.0 saiu em 01/12/2026 e fica em observação até 31/12; o `npm create storybook@latest` já traz a 11, por isso o comando abaixo fixa a 10.6.10. Licença MIT.

Instalar:

```
npx storybook@10.6.10 init
```

Prompt para colar no agente de vibecoding:

> Rode npx storybook@10.6.10 init neste projeto Next.js 16 (não aceite a 11). Escreva histórias para três componentes existentes, cada um com os estados vazio, carregando, erro, texto longo e tema escuro, usando os mesmos tokens do tema. Ligue o complemento de acessibilidade. Crie o script npm "storybook" e diga como abro o catálogo e quanto disco o node_modules ganhou.

Critério de pronto: o catálogo abre com os três componentes em todos os estados, e o painel de acessibilidade mostra o resultado de cada história.

## 23. React Compiler (`babel-plugin-react-compiler` 1.0.0, devDependency)

O que faz: memoiza componentes e valores no build, sem `useMemo`, `useCallback` e `memo` escritos à mão. No Next.js 16 entra pela configuração.

Por que entrou: telas densas (painel, editor de fluxo, tabela grande) renderizam menos sem mudar o código. Licença MIT.

Quando não usar: em componente que quebra as regras do React (mutação de prop, efeito com leitura de ref no render); o compilador pula esses e o lint aponta onde.

Instalar:

```
npm install -D babel-plugin-react-compiler@^1.0.0
```

E no `next.config.ts`: `reactCompiler: true`.

Prompt para colar no agente de vibecoding:

> Instale babel-plugin-react-compiler ^1.0.0 como devDependency e ligue reactCompiler: true no next.config.ts. Rode o build e o typecheck, liste os componentes que o compilador pulou e por quê, e compare o tempo de renderização da tela mais densa no painel Profiler do React antes e depois.

Critério de pronto: o build passa, e a tela mais densa renderiza menos vezes ao digitar num filtro.

## Laboratório: Pretext (`@chenglou/pretext` 1.0.0)

Mede altura e quebra de linha sem tocar no DOM: `prepare(texto, fonte)` uma vez e `layout(preparado, largura, entrelinha)` a cada largura, só com aritmética. `layoutNextLine` aceita uma largura por linha, para o texto contornar uma figura que se move. Dois usos reais: a altura exata de cada linha numa tabela virtualizada antes de pintar, e o balão de chat ajustado à linha mais larga. A versão 1.0 é de 14/10/2026 e está instalada no laboratório; entra num projeto quando uma tela pedir, com a leitura principal sempre em HTML. Licença MIT.

## Licença e forma de entrega

A coluna de entrega segue a legenda da pesquisa de 21/09/2026, agora no catálogo (`bibliotecas/catalogo.json`, campo `entrega`):
- DIRETO: nativo ou ativo final, funciona num HTML aberto por duplo clique;
- EMPACOTAR: preparado no build, com WebAssembly e worker indo junto;
- SERVIDOR: precisa de origem HTTP(S);
- OPCIONAL: ferramenta de autoria ou build.

| Biblioteca | Licença | Entrega |
|---|---|---|
| GSAP com plugins | própria da GSAP, sem cobrança, não é MIT | EMPACOTAR |
| Lenis | MIT | EMPACOTAR |
| Rive (runtime) | MIT; arquivo `.riv` com termos de quem desenhou | EMPACOTAR, com WASM |
| dotLottie | MIT; arquivo `.lottie` com termos de quem desenhou | EMPACOTAR, com WASM |
| Paper Shaders | Apache-2.0 | EMPACOTAR |
| MapLibre e PMTiles | BSD-3-Clause; dados do mapa com licença própria | SERVIDOR |
| deck.gl | MIT | EMPACOTAR |
| elkjs | EPL-2.0 OR GPL-3.0-or-later | EMPACOTAR (posições no build para cenários conhecidos, Worker por `Blob` para cálculo dinâmico em arquivo único) |
| react-resizable-panels | MIT | EMPACOTAR |
| Color.js | MIT | OPCIONAL |
| Storybook | MIT | OPCIONAL |
| React Compiler | MIT | EMPACOTAR |
| Pretext | MIT | EMPACOTAR |

## Comando único das camadas novas

```
npm install react-resizable-panels@^4.27.0 elkjs@^0.12.2 @rive-app/react-canvas@^4.41.0 @lottiefiles/dotlottie-react@^0.22.3 maplibre-gl@^6.20.0 pmtiles@^4.5.0
npm install --save-exact @paper-design/shaders-react@0.0.83
npm install -D colorjs.io@^0.7.1 babel-plugin-react-compiler@^1.0.0
```

Instale só o que a tela pede. O frontend-2027 gera o comando por camada: `node src/cli.mjs stack --camadas componentes,movimento,grafos-e-fluxos,mapas`.
