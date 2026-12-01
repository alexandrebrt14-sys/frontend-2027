# Bibliotecas de frontend para vibecoding

Guia de instalação do time Brasil GEO, versão de 22/09/2026. Cópia governada do guia distribuído ao time; vale para esta máquina e para qualquer outra que trabalhe nos repositórios de Alexandre Caramaschi.

Fonte de autoridade: curso [Frontends com Vibecoding](https://alexandrecaramaschi.com/educacao/frontends-com-vibecoding).

Atualização de 01/12/2026: as versões novas dos blocos 1 a 10 (Motion 14, Base UI 1.9, shadcn 4.23, Lucide 1.85, sharp 0.35.6) e os blocos 12 a 23 (CSS nativo de 2026, plugins do GSAP, Rive e dotLottie, Paper Shaders, 3D narrativo, MapLibre com PMTiles, ELK com React Flow, painéis redimensionáveis, Color.js, Storybook e React Compiler) estão em [guia-bibliotecas-novas-20261201.md](guia-bibliotecas-novas-20261201.md). O aviso do bloco 10 sobre a tag `latest` do Vidstack deixou de valer: em 01/12 ela aponta para a 1.15.7.

Estado nos repositórios (conferido em 22/09/2026):

| Repositório | Hospedagem | Estado |
|---|---|---|
| `landing-page-geo` (alexandrecaramaschi.com) | Vercel | As dez bibliotecas dos blocos 1 a 10 estão no `package.json` e no build de produção. As seis que faltavam entraram pelo PR #672 (mergeado em 22/09/2026). O `shadcn init` ainda não foi rodado: é passo manual, porque regrava `src/app/globals.css`. |
| `brasilgeo-worker` (brasilgeo.ai, portal Leadlovers) | Cloudflare Workers | Bloco 11 implementado pelo PR #569 (mergeado em 22/09/2026): vendor próprio em `site/assets/vendor/`, scripts `build:vendor` e `check:vendor`, gate no CI. Página de prova em `/exemplos/vendor/` pelo PR #570. Governança em `docs/audits/vendor-frontend-20260922.md` daquele repositório. |

Para quem é: qualquer pessoa do time que constrói interface com agente de vibecoding (Claude Code, Codex, Cursor ou similar) sobre Next.js 16, React 19 e Tailwind CSS 4. Cada bloco abaixo traz o que a biblioteca faz, por que o curso a recomenda, o comando de instalação e um prompt pronto para colar no agente. Copie só o que precisar.

Site estático sem framework, como o portal Leadlovers servido por Worker em brasilgeo.ai: vá direto ao bloco 11, com os web components e o vendor próprio.

## Antes de começar (confira uma vez por máquina)

1. Node.js 22 LTS ou 24 LTS instalado. Confira com `node -v` e `npm -v`. Node 25 funciona, mas alguns pacotes avisam que não o homologaram.
2. Um projeto Next.js 16 com React 19 já criado. Se ainda não existe:

```
npx create-next-app@latest meu-projeto --typescript --tailwind --app --src-dir
cd meu-projeto
```

3. Git limpo antes de instalar (`git status` sem pendência), para que a mudança em `package.json` e `package-lock.json` seja fácil de revisar.
4. Regra da casa que vale para todo componente gerado: texto e fundo com contraste mínimo WCAG AA nos dois temas (claro e escuro), fonte legível a partir de 14 px, animação que respeita `prefers-reduced-motion` e conteúdo que nunca fica escondido dependendo de JavaScript.

## Comando único (instala as dez de uma vez, na pasta do projeto)

```
npm install tailwindcss @tailwindcss/postcss @base-ui/react motion echarts cmdk @number-flow/react lucide-react @iconify/react vidstack
npm install -D sharp svgo
npx shadcn@latest init
```

O init do shadcn faz perguntas no terminal: escolha Base UI como base de componentes, cor neutra da sua marca e CSS variables ligadas. Ele grava o `components.json` que os prompts abaixo usam.

Neste repositório (`landing-page-geo`) o player entrou como `@vidstack/react` 1.15.6, não como o pacote `vidstack` de web components; leia o bloco 10.

## Prompt mestre (cola no agente para instalar e validar tudo)

> Neste projeto Next.js 16 com React 19 e Tailwind CSS 4, instale com npm as dependências tailwindcss, @tailwindcss/postcss, @base-ui/react, motion, echarts, cmdk, @number-flow/react, lucide-react, @iconify/react e vidstack (web components; o wrapper @vidstack/react 0.6 ainda declara React 18), mais sharp e svgo como devDependencies. Rode npx shadcn@latest init escolhendo Base UI como base. Depois crie a pasta src/components/exemplos/ com um componente mínimo por biblioteca, cada um com contraste WCAG AA nos temas claro e escuro, prefers-reduced-motion respeitado e sem conteúdo escondido por JavaScript. Crie a rota /exemplos que renderiza todos. Rode npm run typecheck e npm run lint até zerar. Ao final, liste versão instalada de cada pacote, os arquivos criados e como abro /exemplos no navegador. Não altere dependências que já existiam.

## As dez bibliotecas

### 1. Tailwind CSS 4 (`tailwindcss` e `@tailwindcss/postcss`, versão 4.3.3, conferida em 22/09/2026)

O que faz: Tailwind é a coleção de classes prontas de estilo que você escreve direto no elemento (`p-4`, `text-lg`, `bg-marca`). O compilador varre o código, gera só o CSS das classes escritas por inteiro e a tela sai com o visual definido na própria marcação. Na versão 4, cor, fonte e espaço vivem num bloco `@theme` dentro do CSS, e a paleta padrão é OKLCH.

Por que entrou na lista: o curso Frontends com Vibecoding fixa o Tailwind como a camada de estilo da stack da casa: "Seis camadas já têm dona... O estilo é Tailwind, que descreve a aparência em pequenas marcações dentro da própria tela" (trilha 02, escolher a stack). A trilha 03, identidade visual, registra a mudança da v4.0 (22 de janeiro de 2025): configuração no bloco `@theme` no CSS, paleta migrada de hex sRGB para OKLCH, e a estável 4.3.3 de 16 de julho de 2026. As trilhas 03, 08 (estudos de caso) e 10 (publicação, qualidade e revisão) repetem o mesmo alerta: classe montada por concatenação, como `bg-${cor}-500`, some no build porque o compilador só enxerga texto literal; a saída é um mapa de classes completas escolhido por chave. Use Tailwind em todo projeto Next.js 16 do time, porque é a linguagem que o shadcn e os agentes de vibecoding já falam. Para relatório único auditável aberto por duplo clique, HTML autocontido com CSS e JavaScript clássico resolve. Incorpore o script e, se usar dependências, empacote-as como IIFE com esbuild.

Quando não usar: página de uma tela sem build, e-mail HTML (a trilha 13 aponta Maizzle para quem quer Tailwind em e-mail) ou relatório offline em arquivo único. Nunca em projeto que ainda gera nome de classe por string em tempo de execução; corrija isso antes de instalar.

Links: [npm tailwindcss](https://www.npmjs.com/package/tailwindcss), [npm @tailwindcss/postcss](https://www.npmjs.com/package/@tailwindcss/postcss), [docs](https://tailwindcss.com/docs), [guia Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs).

Instalar (na pasta do projeto Next.js 16 + React 19, com npm):

```
npm install tailwindcss@^4.3.3 @tailwindcss/postcss@^4.3.3 postcss
```

Projeto criado por create-next-app com a opção Tailwind já traz os três passos abaixo; confira o `package.json` antes de repetir. Crie `postcss.config.mjs` na raiz do projeto com `const config = { plugins: { "@tailwindcss/postcss": {} } }; export default config;`. Na primeira linha de `src/app/globals.css`: `@import "tailwindcss";`.

Prompt para colar no agente de vibecoding:

> Instale tailwindcss e @tailwindcss/postcss na versão ^4.3.3 neste projeto Next.js 16 com React 19. Configure o PostCSS em postcss.config.mjs com o plugin @tailwindcss/postcss e faça toda a configuração em CSS, dentro de src/app/globals.css: @import "tailwindcss" na primeira linha, um bloco @theme com tokens de cor da marca (fundo, superfície, texto, primária, borda) em OKLCH para o tema claro, a redefinição dessas mesmas variáveis para o tema escuro em @media (prefers-color-scheme: dark) e em :root[data-theme="dark"], e a linha @custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *)) para o prefixo dark: seguir o atributo. Não crie tailwind.config.js, que é o formato antigo. Nunca monte classe por concatenação de string; use um mapa de classes completas. Crie src/components/exemplos/TailwindDemo.tsx com um cartão e um botão que usam só esses tokens, com contraste mínimo WCAG AA (4,5:1) nos dois temas, e a rota src/app/exemplos/tailwind/page.tsx que renderiza o componente. Rode npm run typecheck sem erro. Não altere outras dependências. Ao terminar, liste o que criou e como eu abro o exemplo no navegador.

Critério de pronto: `npm run dev`, abrir http://localhost:3000/exemplos/tailwind, alternar o tema do sistema e ver o cartão e o botão mudarem de cor mantendo o texto legível; `npx next build` termina sem aviso de classe ausente.

### 2. shadcn/ui (`shadcn`, versão 4.21.0, conferida em 22/09/2026)

O que faz: shadcn/ui é uma coleção de componentes (botão, diálogo, cartão, tabela, formulário) que a CLI copia como arquivos `.tsx` para dentro do seu projeto, em vez de instalar uma dependência fechada. Cada peça usa Tailwind no visual e uma primitiva acessível por baixo (Base UI por padrão em projeto novo); editar o arquivo muda a peça em todas as telas. O servidor MCP dá ao agente de vibecoding busca e instalação de componentes a partir de registries públicos e privados.

Por que entrou na lista: a trilha 02, escolher a stack, define a origem do componente: "O componente vem do shadcn, copiado para dentro do projeto em vez de instalado, o que deixa você livre para alterá-lo. Teste cada um de novo com o teclado e com leitor de tela." A trilha 03, identidade visual, traz a tabela de decisão "Projeto novo em React, controle do arquivo: shadcn/ui sobre Base UI, padrão desde julho de 2026; o agente edita arquivo seu", a cronologia de 2026 (CLI v4 em março, registries com validação em maio) e a rotina com o MCP: "O shadcn documenta o próprio MCP. A configuração fica no .mcp.json do projeto, criada por npx shadcn@latest mcp"; "peça quatro opções com restrição antes do código. Instale a escolhida citando os nomes dos seus tokens no mesmo pedido. Leia o diff antes de aceitar." A mesma trilha explica por que o padrão de fábrica é ruído: a Sailop varreu mil sites gerados por IA entre janeiro e março de 2026 e achou Tailwind em 89,2% e a cor primária no arco azul-violeta em 72,1%. Critério de decisão: use shadcn quando o projeto é React e você quer o arquivo do componente no repositório para editar; abaixo disso, uma página sem formulário nem diálogo resolve com HTML semântico e os elementos `dialog` e `popover` nativos, alternativa que a trilha 06 (formulários, busca e idiomas) lista ao lado de cmdk, Sonner e Vaul.

Quando não usar: projeto já construído sobre Mantine, HeroUI ou MUI completo, onde trocar custa mais que manter. E nunca cole o componente como veio de fábrica: raio, cor e tipografia padrão viram a marca da sua tela e o agente repete o padrão na tela seguinte (trilha 03).

Links: [npm](https://www.npmjs.com/package/shadcn), [docs](https://ui.shadcn.com/docs), [instalação Next](https://ui.shadcn.com/docs/installation/next), [MCP](https://ui.shadcn.com/docs/mcp).

Instalar (na pasta do projeto Next.js 16 + React 19, com npm):

```
npx shadcn@latest init --base base
npx shadcn@latest add button card dialog
npx shadcn@latest mcp init --client claude
```

Quando o init perguntar a base do componente, escolha "base", que é o Base UI, padrão para projeto novo desde julho de 2026; o flag `--base base` já responde por você. As outras opções são radix, para projeto antigo, e aria, para React Aria. Troque `claude` por cursor, vscode, codex ou opencode conforme o seu agente; o comando grava o servidor MCP na configuração do projeto, por exemplo `.mcp.json` para o Claude Code; reinicie o agente depois.

Neste repositório o init ainda não foi rodado (decisão de 22/09/2026): ele regrava `src/app/globals.css`, que já carrega o `@theme` e o `@custom-variant dark` do portal. Rode com o diff aberto e devolva os tokens da casa antes de commitar.

Prompt para colar no agente de vibecoding:

> Este projeto Next.js 16 com React 19 e Tailwind CSS 4 já tem o shadcn/ui (versão ^4.21.0) iniciado com base Base UI, com components.json na raiz, e o servidor MCP do shadcn configurado. Preciso de um cartão de indicador (KPI) com título, valor, variação percentual e rodapé com a fonte do dado. Antes de escrever qualquer código, use o MCP do shadcn para pesquisar nos registries e me apresente quatro opções de componente ou bloco que resolvam isso, cada uma com nome, registry de origem, dependências que traz e um risco. Espere a minha escolha. Depois instale a opção escolhida com npx shadcn@latest add, adapte raio, cor e tipografia aos tokens já definidos em src/app/globals.css (nunca deixe o padrão de fábrica), crie src/components/exemplos/KpiCardDemo.tsx e a rota src/app/exemplos/shadcn/page.tsx com três cartões. Garanta contraste WCAG AA nos temas claro e escuro e foco visível ao navegar por Tab. Rode npm run typecheck sem erro. Não altere outras dependências. Ao terminar, liste o que criou, mostre o git diff dos arquivos que o shadcn gravou e diga como eu abro o exemplo no navegador.

Critério de pronto: http://localhost:3000/exemplos/shadcn mostra os três cartões com o raio e a cor da marca, Tab percorre os elementos com foco visível, e o comando `/mcp` no Claude Code (ou o painel de MCP do seu agente) lista o servidor shadcn como conectado.

### 3. Base UI (`@base-ui/react`, versão 1.8.0, conferida em 22/09/2026)

O que faz: Base UI é a biblioteca de primitivas sem estilo do MUI: diálogo, popover, menu, select, slider, tabs, toast, drawer, campo de código OTP. Ela entrega o comportamento difícil (prender o foco dentro do diálogo, devolvê-lo ao fechar, fechar com Esc, falar com o leitor de tela, posicionar o popup) e você desenha a aparência inteira com Tailwind ou CSS. Um pacote só, tree-shakable: o bundle leva apenas os componentes usados.

Por que entrou na lista: a trilha 03, identidade visual, explica o papel da primitiva: "A primitiva decide o que é difícil: prender o foco no diálogo, devolvê-lo ao fechar, fechar com Esc e falar com o leitor de tela. O Base UI, do MUI, está estável desde dezembro de 2025, com Drawer e OTPField estáveis e a camada mais ativa de 2026", e registra que "Base UI é a base padrão para projeto novo desde julho de 2026" no shadcn. O caso de uso vem da mesma trilha: numa imobiliária com agenda de visita pelo site, o diálogo feito com div solto deixava o interessado cair atrás da janela ao apertar Tab; "Trocar o div pela primitiva do Base UI prende o foco, fecha com Esc e devolve o foco ao botão, sem linha própria." Critério de decisão: use Base UI direto quando a marca já tem desenho próprio e nenhum visual pronto serve, ou quando precisa de uma primitiva que o shadcn ainda não embala; abaixo disso, o componente do shadcn (que já traz o Base UI por baixo) resolve, e para um diálogo ou popover simples os elementos `dialog` e `popover` nativos do navegador não pedem pacote nenhum.

Quando não usar: projeto já construído sobre Radix UI 1.6.7, "quando trocar custa mais que manter" (trilha 03); e quando teclado e leitor de tela são requisito de contrato em governo ou finanças, caso em que o curso aponta React Aria. Não instale `@base-ui-components/react`, o pacote antigo que parou em 1.0.0-rc.0.

Links: [npm](https://www.npmjs.com/package/@base-ui/react), [docs](https://base-ui.com), [quick start](https://base-ui.com/react/overview/quick-start).

Instalar (na pasta do projeto Next.js 16 + React 19, com npm):

```
npm install @base-ui/react@^1.8.0
```

Obrigatório para popups: no elemento raiz do layout (o body em `src/app/layout.tsx`, ou um div que envolve tudo), aplique a regra CSS `isolation: isolate`, para que Dialog e Popover fiquem sempre por cima da página. Em Tailwind, a classe `isolate` faz isso.

Prompt para colar no agente de vibecoding:

> Instale @base-ui/react na versão ^1.8.0 neste projeto Next.js 16 com React 19 e Tailwind CSS 4. Não instale @base-ui-components/react, que é o pacote antigo. Aplique isolation: isolate no elemento raiz do layout em src/app/layout.tsx (classe isolate do Tailwind), como a documentação do Base UI pede para os portais. Crie src/components/exemplos/ConfirmacaoDialog.tsx, componente cliente ("use client") com Dialog importado de @base-ui/react/dialog: um botão "Agendar visita" que abre um diálogo com título, descrição, botão de confirmar e botão de cancelar, estilizado só com classes Tailwind e tokens de cor do tema, contraste WCAG AA nos temas claro e escuro e anel de foco visível. Crie a rota src/app/exemplos/base-ui/page.tsx que renderiza o componente. Rode npm run typecheck sem erro. Não altere outras dependências. Ao terminar, liste o que criou e como eu abro o exemplo no navegador.

Critério de pronto: em http://localhost:3000/exemplos/base-ui, abrir o diálogo, apertar Tab várias vezes e o foco não sai da janela; Esc fecha e o foco volta ao botão que abriu.

### 4. Motion (`motion`, versão 13.4.1, conferida em 22/09/2026)

O que faz: Motion, o antigo Framer Motion (pacote `motion`, site motion.dev), anima componentes React por props declarativas: `motion.div` com `initial`, `animate`, `whileHover` e `whileTap`, arrastar com inércia, mola física, entradas coordenadas em sequência e `AnimatePresence` para o elemento que entra e sai da tela. O visitante vê transições que respondem ao dedo e ao mouse, com a velocidade do gesto preservada.

Por que entrou na lista: a trilha 05, animação, imagem e vídeo, monta a escada do movimento em quatro degraus: "O primeiro degrau é o CSS puro, com transition para mudança de estado e @keyframes para o resto. O segundo degrau são os recursos nativos do navegador: transição entre telas, rolagem usada como linha do tempo, popover e dialog. O terceiro degrau é a biblioteca Motion, indicada quando a interface em React precisa de gesto, mola e entradas coordenadas, e ela acrescenta um pacote ao projeto. O quarto degrau é o GSAP, indicado para linha do tempo longa amarrada à rolagem." A mesma trilha fecha a régua: "Quase toda tela de negócio vive nos dois primeiros degraus" e "Três sinais autorizam: gesto que herda a velocidade do dedo, mola física e várias entradas coordenadas." A ficha registra que o Motion 13.1 absorveu Popmotion e Motion One. Critério de decisão: use Motion quando um dos três sinais aparece na sua tela React; abaixo disso, `transition` e `@keyframes` em CSS resolvem sem acrescentar peso ao que o visitante baixa.

Quando não usar: fade de entrada de seção, hover de botão e aparecimento simples ficam no CSS puro. Linha do tempo longa presa à rolagem, quando a animação é o próprio produto, é GSAP, gratuito desde abril de 2025. Em todos os degraus, respeite `prefers-reduced-motion`.

Links: [npm](https://www.npmjs.com/package/motion), [docs](https://motion.dev/docs), [React](https://motion.dev/docs/react).

Instalar (na pasta do projeto Next.js 16 + React 19, com npm):

```
npm install motion@^13.4.1
```

Importe de `"motion/react"` em componente cliente, com `"use client"` na primeira linha do arquivo. Não instale `framer-motion`, nome antigo. Neste repositório o `framer-motion` 12 ainda coexiste com o `motion` 13 em componentes antigos; componente novo importa de `motion/react`.

Prompt para colar no agente de vibecoding:

> Instale motion na versão ^13.4.1 neste projeto Next.js 16 com React 19 e Tailwind CSS 4, importando de "motion/react" em componente cliente ("use client"). Crie src/components/exemplos/ListaAnimada.tsx: uma lista de quatro cartões que entram em sequência (stagger) e um botão que remove e devolve um cartão com AnimatePresence. Regra da casa: o conteúdo nunca pode ficar escondido dependendo de JavaScript; se o gatilho, o hook ou o script falhar, todos os cartões têm de estar visíveis, então o HTML renderizado pelo servidor já mostra os cartões e a animação só acrescenta movimento (nunca parta de opacity 0 sem esse fallback). Respeite prefers-reduced-motion com useReducedMotion ou MotionConfig reducedMotion="user", desligando o deslocamento e mantendo só uma troca curta de opacidade. Contraste WCAG AA nos temas claro e escuro. Crie a rota src/app/exemplos/motion/page.tsx. Rode npm run typecheck sem erro. Não altere outras dependências. Ao terminar, liste o que criou e como eu abro o exemplo no navegador.

Critério de pronto: em http://localhost:3000/exemplos/motion, com o JavaScript desativado no DevTools os quatro cartões aparecem; com o JavaScript ligado eles entram em sequência; com "Reduzir movimento" ativado nas configurações do Windows, não há deslize, só opacidade.

### 5. Apache ECharts 6 (`echarts`, versão 6.1.0, conferida em 22/09/2026)

O que faz: Apache ECharts desenha gráficos em canvas (ou SVG): linha, barra, dispersão, waterfall, histograma, mapa de calor, com zoom, tooltip e legenda interativa. Na versão 6 a renderização é progressiva: séries com milhões de pontos aparecem aos poucos em vez de travar a aba até terminar tudo.

Por que entrou na lista: a trilha 07, dados na tela, resume a regra: "A regra para painel de operação cabe numa frase: tente o ECharts 6.1 antes de inventar moda. Ele aguenta milhões de pontos porque desenha aos poucos, em vez de travar a tela até terminar tudo." A matriz da mesma trilha manda para o ECharts 6.1 as perguntas "Dezenas de milhares de pontos ao vivo?" (linha em canvas, uPlot ou ECharts), "Como os valores se distribuem?" (beeswarm ou histograma) e "O que explica a variação da margem?" (waterfall na investigação). A trilha 02, escolher a stack, separa as duas bibliotecas de gráfico: "O gráfico é Recharts, e painel com milhões de pontos pede ECharts", e "gráfico que muda ao vivo começa no ECharts". A trilha 10, publicação, qualidade e revisão, repete na matriz de decisão: "O dado chega em tempo real? Comece em ECharts". Critério de decisão: use ECharts quando o painel tem dezenas de milhares de pontos, dado ao vivo ou gráfico fora do básico (waterfall, beeswarm, heatmap); abaixo disso, Recharts v3 resolve com a camada de acessibilidade ligada por padrão (trilha 07).

Quando não usar: board mensal fechado para conselho pede HTML e CSS puros com D3 ou Observable Plot e CSS de impressão (trilha 10); peça única com anotação à mão é D3. Nunca use a mesma pilha para o painel e para o editor visual de fluxo (trilha 07). Lembre que gráfico em caixa oculta ou de largura zero sai em branco, sem erro (trilha 10).

Links: [npm](https://www.npmjs.com/package/echarts), [docs](https://echarts.apache.org/en/index.html), [importar por módulos](https://echarts.apache.org/handbook/en/basics/import).

Instalar (na pasta do projeto Next.js 16 + React 19, com npm):

```
npm install echarts@^6.1.0
```

Prompt para colar no agente de vibecoding:

> Instale echarts na versão ^6.1.0 neste projeto Next.js 16 com React 19 e Tailwind CSS 4. Crie src/components/exemplos/GraficoLinha.tsx, componente cliente ("use client") que importa por módulos para reduzir o pacote: echarts/core, LineChart de echarts/charts, GridComponent, TooltipComponent e LegendComponent de echarts/components e CanvasRenderer de echarts/renderers, todos registrados com echarts.use(). Desenhe duas séries com 2.000 pontos gerados localmente. As cores das séries, do texto dos eixos, da grade e do fundo devem ser lidas de variáveis CSS do tema por getComputedStyle(document.documentElement).getPropertyValue(...), nunca hex fixo no código. Observe a troca de tema (mudança do atributo data-theme no elemento html por MutationObserver e a media query prefers-color-scheme) e refaça setOption com as cores novas. Use um ResizeObserver para chamar resize() e destrua a instância com dispose() no cleanup do useEffect. O contêiner precisa de altura definida (por exemplo h-80), senão o gráfico sai em branco. Contraste WCAG AA de rótulos e linhas nos dois temas. Crie a rota src/app/exemplos/echarts/page.tsx. Rode npm run typecheck sem erro. Não altere outras dependências. Ao terminar, liste o que criou e como eu abro o exemplo no navegador.

Critério de pronto: em http://localhost:3000/exemplos/echarts, o gráfico aparece com as cores da marca; ao alternar o tema do sistema, eixos e séries mudam de cor sem recarregar a página; o tooltip segue o mouse sobre as duas séries.

### 6. cmdk (`cmdk` 1.1.1, versão conferida em 22/09/2026)

O que faz: abre uma caixa de busca flutuante quando a pessoa aperta Ctrl+K (Cmd+K no Mac). Ela digita "fat" e vê "Faturamento do mês" e "Fatura em atraso" filtrados enquanto escreve, desce com as setas e entra com Enter. É a base do componente Command do shadcn: o pacote entrega filtro, teclado e ARIA, e deixa o visual para o Tailwind.

Por que entrou na lista: o curso Frontends com Vibecoding, na trilha 02 (escolher a stack), registra que "o cmdk, o Sonner e o Vaul entregam busca por comando, aviso de canto e gaveta inferior, e são o padrão de fato nesse conjunto de peças". A trilha 06 (formulários, busca e idiomas) repete: "paleta de comandos, aviso passageiro e gaveta do rodapé são cmdk, Sonner e Vaul, o trio padrão das telas montadas com shadcn", e a tabela da mesma aula anota o degrau abaixo, `dialog` e `popover` nativos. Critério de decisão: use cmdk quando o painel tiver mais de uma dúzia de telas ou ações que alguém procura digitando; com cinco ou seis destinos, um menu comum ou um `dialog` nativo com lista resolve, e a trilha 02 lembra que "um aviso só dispensa os três".

Versão: a 1.1.1 é a última publicação do pacote, de agosto de 2025; 13 meses sem versão nova numa biblioteca pequena e concluída, que declara React 18 e 19 nas peerDependencies e licença MIT.

Quando não usar: site institucional, blog ou página de conteúdo sem área logada: ninguém aperta Ctrl+K num artigo. Se o projeto já rodou `npx shadcn add command`, o cmdk veio junto e este passo é só conferir a faixa de versão no `package.json`.

Links: [npm](https://www.npmjs.com/package/cmdk), [docs](https://github.com/dip/cmdk) (cmdk.paco.me redireciona para esse endereço).

Instalar (na pasta do projeto Next.js 16 + React 19, com npm):

```
npm install cmdk@^1.1.1
```

Prompt para colar no agente de vibecoding:

> Instale cmdk na versão ^1.1.1 neste projeto Next.js 16 com React 19 e Tailwind CSS 4. Depois crie src/lib/rotas-paleta.ts exportando um array com as rotas do próprio projeto (titulo, href, grupo e palavras de busca), montado a partir das pastas que existem hoje em src/app, e o componente cliente src/components/exemplos/PaletaComandos.tsx que: abre com Ctrl+K no Windows e no Linux e com Cmd+K no Mac, e também por um botão visível "Buscar (Ctrl+K)"; usa Command.Dialog, Command.Input, Command.List, Command.Empty, Command.Group e Command.Item do cmdk; prende o foco dentro do diálogo enquanto ele está aberto; fecha com Esc e devolve o foco ao botão que abriu; navega para a rota escolhida com o router do Next.js ao apertar Enter; mostra "Nenhum resultado" quando o filtro esvazia. Contraste WCAG AA (4,5:1 no texto) nos temas claro e escuro, com as variáveis de cor do projeto, nunca hexadecimal fixo. Crie a página src/app/exemplos/paleta/page.tsx que renderiza o componente. Rode npm run typecheck (ou npx tsc --noEmit, se o script não existir) e corrija até zerar. Não altere outras dependências. Ao terminar, liste o que criou e como eu abro o exemplo no navegador.

Critério de pronto: em http://localhost:3000/exemplos/paleta, Ctrl+K abre a caixa, três letras filtram a lista, Enter navega, Esc fecha e o contorno de foco volta ao botão, tudo sem tocar no mouse.

### 7. number-flow (`@number-flow/react` 0.6.2, versão conferida em 22/09/2026)

O que faz: mostra um número que, ao passar de 1.240 para 1.315, rola cada dígito para cima como o contador da bomba de combustível, com o ponto de milhar e a vírgula decimal no lugar certo. Serve ao KPI de painel que recebe valor novo a cada poucos segundos.

Por que entrou na lista: a trilha 02 (escolher a stack) do curso diz que "o number-flow anima um número dígito a dígito na direção certa, como o contador da bomba de combustível. Ele serve ao indicador que a diretoria acompanha ao vivo, porque o olho percebe a mudança antes mesmo de ler o valor", e a tabela da aula fixa a alternativa: "sem ele, troque o número sem animar". A trilha 05 (animação, imagem e vídeo) fecha o critério: "o número que muda uma vez só por página fica no contador em CSS". Decisão: use quando o valor muda várias vezes na mesma sessão (polling, SSE, WebSocket); número que carrega uma vez e fica parado dispensa a biblioteca, e o contador de entrada única fica em CSS puro.

Versão: 0.6.2 é linha 0.x, com publicação mais recente em 18/07/2026; a API pode mudar entre versões menores, então fixe a faixa ^0.6.2 (que aceita só correções 0.6.x) e leia o changelog antes de subir. As peerDependencies aceitam React 18 e 19; licença MIT. O site oficial documenta `respectMotionPreference` com padrão true.

Quando não usar: texto corrido, tabela com centenas de células (anima tudo e cansa a vista) ou número que só aparece uma vez. O componente não substitui a formatação: quem formata é o `Intl.NumberFormat` que ele recebe pelas props `locales` e `format`.

Links: [npm](https://www.npmjs.com/package/@number-flow/react), [docs](https://number-flow.barvian.me).

Instalar (na pasta do projeto Next.js 16 + React 19, com npm):

```
npm install @number-flow/react@^0.6.2
```

Prompt para colar no agente de vibecoding:

> Instale @number-flow/react na versão ^0.6.2 neste projeto Next.js 16 com React 19 e Tailwind CSS 4. Depois crie o componente cliente src/components/exemplos/KpiAoVivo.tsx que mostra três indicadores (faturamento em reais, pedidos do dia e taxa de conversão em porcentagem) com o componente NumberFlow, atualizados a cada três segundos por um valor simulado que sobe e desce. Formatação pt-BR obrigatória, com vírgula decimal e ponto no milhar, pelas props locales="pt-BR" e format (objeto Intl.NumberFormatOptions: style "currency" com currency "BRL", style "decimal" e style "percent"), que o componente repassa ao Intl.NumberFormat("pt-BR"); confirme que 1234,5 em reais aparece como R$ 1.234,50. Mantenha respectMotionPreference em true (o padrão) e verifique, com a emulação de prefers-reduced-motion no DevTools, que o número troca sem rolar os dígitos. Inclua um botão "Pausar atualização" com aria-pressed. Contraste WCAG AA nos temas claro e escuro com as variáveis de cor do projeto. Página de exemplo em src/app/exemplos/kpi/page.tsx. Rode npm run typecheck (ou npx tsc --noEmit, se o script não existir) e corrija até zerar. Não altere outras dependências. Ao terminar, liste o que criou e como eu abro o exemplo no navegador.

Critério de pronto: em /exemplos/kpi os três números rolam dígito a dígito a cada três segundos e exibem "R$ 1.234,50" com vírgula e ponto nos lugares certos; com prefers-reduced-motion ativo, trocam de valor sem animação.

### 8. Ícones: `lucide-react` e `@iconify/react` (lucide-react 1.47.0 e @iconify/react 6.0.2, versões conferidas em 22/09/2026)

O que faz: lucide-react entrega cada ícone como componente React que desenha um SVG de traço uniforme (a lupa, o sino, a engrenagem da barra) e obedece a `size`, `strokeWidth` e `color`. @iconify/react desenha um símbolo de qualquer um dos mais de 200 conjuntos que o Iconify agrega (logotipo de banco, bandeira, ícone de marca) quando o Lucide não tem aquele desenho.

Por que entrou na lista: a trilha 02 (escolher a stack) do curso é direta: "Ícone é Lucide, e só ele: misturar famílias de ícone faz a interface parecer montada por pessoas diferentes", e o radar da mesma trilha registra o Lucide 1.0 de junho de 2026, com mais de 1.600 ícones, "a primeira versão estável do conjunto de ícones usado aqui, e é o que você fixa no projeto novo". A trilha 03 (identidade visual) traz a licença ISC, a regra "uma família por projeto, e cor por token ou por currentColor, nunca hexadecimal fixo", e o papel do segundo pacote: "o Iconify agrega mais de 200 conjuntos e entra só para o símbolo que falta", "com a mesma espessura de traço". A mesma aula manda pedir o ícone "com quatro amarras: família, tamanho em pixels, espessura do traço e cor por token". Decisão: Lucide para todo ícone de interface; Iconify só para o símbolo que o Lucide não tem (logotipo de terceiro, símbolo de setor), um por vez e com traço igual; se a falta virar uma dúzia, troque a família inteira em vez de misturar.

Versões: lucide-react 1.47.0 publicada em 17/09/2026, peerDependency de React 16.5 a 19, licença ISC. @iconify/react 6.0.2 publicada em 15/09/2025 (um ano sem versão nova), React 16 ou mais novo, MIT. Um detalhe de comportamento pesa na decisão: o componente Icon do Iconify, quando recebe só o nome ("mdi:home"), busca o desenho na API pública api.iconify.design em tempo de execução. Em página pública isso é uma requisição a terceiro por visitante; registre o ícone no build com `addIcon` ou `addCollection`, usando os dados do pacote `@iconify-json` do conjunto (por exemplo `@iconify-json/simple-icons`), ou importe de `@iconify/react/offline`.

Quando não usar: não instale o Iconify "para ter opções": ele existe para o símbolo que falta. Logotipo do próprio cliente entra como SVG em `public/` ou como componente, nunca por biblioteca de terceiro.

Links: [npm lucide-react](https://www.npmjs.com/package/lucide-react), [npm @iconify/react](https://www.npmjs.com/package/@iconify/react), [docs Lucide](https://lucide.dev/guide/react), [docs Iconify](https://iconify.design/docs/icon-components/react/).

Instalar (na pasta do projeto Next.js 16 + React 19, com npm):

```
npm install lucide-react@^1.47.0 @iconify/react@^6.0.2
```

Se o shadcn já instalou o lucide-react, o comando só alinha a faixa. Neste repositório o `lucide-react` está na faixa ^1.7.0 (1.17.0 instalado); a faixa do guia é a mínima recomendada para projeto novo.

Prompt para colar no agente de vibecoding:

> Instale lucide-react na versão ^1.47.0 e @iconify/react na versão ^6.0.2 neste projeto Next.js 16 com React 19 e Tailwind CSS 4. Depois crie src/components/exemplos/BarraDeIcones.tsx com uma barra de ferramentas de seis botões: cinco ícones do Lucide (buscar, notificações, configurações, perfil e sair) e um símbolo que o Lucide não tem, vindo do Iconify e registrado no build com addIcon ou addCollection a partir do pacote @iconify-json do conjunto escolhido, sem requisição à API do Iconify em tempo de execução. Regras: tamanho mínimo de 16 px e padrão de 20 px; mesma espessura de traço em todos (strokeWidth do Lucide igual ao traço do símbolo do Iconify); cor sempre por currentColor ou variável de cor do projeto, nunca hexadecimal fixo; aria-hidden="true" em todo ícone decorativo ao lado de texto; aria-label no botão quando o ícone for o único conteúdo; alvo de toque de 44 por 44 px; contorno de foco visível. Contraste WCAG AA nos temas claro e escuro. Página de exemplo em src/app/exemplos/icones/page.tsx mostrando a barra nos dois temas, lado a lado. Rode npm run typecheck (ou npx tsc --noEmit, se o script não existir) e corrija até zerar. Não altere outras dependências. Ao terminar, liste o que criou, qual símbolo veio do Iconify e por quê, e como eu abro o exemplo no navegador.

Critério de pronto: em /exemplos/icones os seis ícones têm o mesmo peso de traço a olho, a aba Rede do DevTools não mostra chamada a api.iconify.design, e o leitor de tela anuncia o nome de cada botão que não tem texto.

### 9. Imagens: `sharp` e `svgo` (sharp 0.35.4 e svgo 4.1.0, versões conferidas em 22/09/2026)

O que faz: sharp é a biblioteca Node que lê a foto de 4,2 MB da câmera e devolve variantes em AVIF e WebP nas larguras que a tela usa, em milissegundos e sem abrir programa gráfico. svgo lê um SVG exportado do Figma cheio de metadados e devolve o mesmo desenho com uma fração do tamanho. Nenhum dos dois aparece na tela: o resultado é a página que abre rápido no celular.

Por que entrou na lista: a trilha 05 (animação, imagem e vídeo) do curso explica o problema e a saída: "a foto de 4,2 MB aparece na tela igual à de 96 KB, e quem desistiu de esperar no celular não deixa registro nenhum"; "a saída é tirar o preparo da memória de alguém e pôr num script que roda no build. O Sharp redimensiona, converte e gera a versão minúscula e borrada, uma vez por imagem, e o SVGO limpa o vetor". A mesma trilha dá o sinal de alerta: "JPEG ou PNG puro acima de 150 KB é o sinal de que falta a etiqueta picture naquela imagem. Um script do Sharp no build entrega cada foto abaixo desse limite todo dia". A trilha 09 (acessibilidade, desempenho e segurança) fixa o teto: "150 KB no tamanho em que aparece na tela, em AVIF antes de WebP antes de formato legado", e a trilha 10 (publicação, qualidade e revisão) resume a condição de uso: "todo projeto com imagem própria". O `next/image` do Next.js já usa o sharp por baixo para servir a imagem otimizada em tempo de execução; o script deste bloco cobre o que o `next/image` não alcança: arquivo estático em `public/`, capa de compartilhamento e variante fixa que precisa existir antes do deploy. Decisão: use o script quando o projeto tiver foto, capa ou ilustração própria; site só de texto e ícone dispensa; quem prefere tela em vez de script usa o Squoosh, que a trilha 05 aceita como equivalente.

Versões: sharp 0.35.4 publicada em 22/09/2026, exige Node 20.9 ou mais novo, licença Apache-2.0; o pacote sempre viveu em 0.x e é o mesmo motor que o Next.js embute para o `next/image`. svgo 4.1.0 publicada em 24/08/2026, Node 16 ou mais novo, MIT; conferido no código publicado: o preset padrão da linha 4 não inclui mais o plugin `removeViewBox` (a 3.3.2 incluía), então o SVG minificado continua escalando.

Quando não usar: imagem que já chega de CDN com transformação (Cloudinary, Imgix, Cloudflare Images) e passa pelo `next/image` com loader remoto: aí o script duplica trabalho. Foto enviada pelo usuário em tempo de execução também não passa por este script de build; isso é rota de servidor com o próprio sharp, outro assunto.

Links: [npm sharp](https://www.npmjs.com/package/sharp), [npm svgo](https://www.npmjs.com/package/svgo), [docs sharp](https://sharp.pixelplumbing.com), [docs svgo](https://svgo.dev).

Instalar (na pasta do projeto Next.js 16 + React 19, com npm):

```
npm install --save-dev sharp@^0.35.4 svgo@^4.1.0
```

Prompt para colar no agente de vibecoding:

> Instale sharp na versão ^0.35.4 e svgo na versão ^4.1.0 como devDependencies neste projeto Next.js 16 com React 19 e Tailwind CSS 4 (Node 20.9 ou mais novo). Depois crie scripts/imagens/otimizar.mjs que lê todos os JPG e PNG da pasta imagens-origem/ e grava em public/imagens/ variantes em AVIF e em WebP nas larguras 640, 1280 e 1920 (sem ampliar imagem menor que a largura pedida), nomeadas nome-640.avif, nome-640.webp e assim por diante, mais um arquivo public/imagens/manifesto.json com largura, altura e tamanho em bytes de cada variante. Crie o script npm "imagens:otimizar", que roda esse arquivo, e o script npm "svg:minificar", que executa svgo de forma recursiva em public/ com --multipass e preserva o viewBox. Adicione uma imagem de teste em imagens-origem/ e o componente src/components/exemplos/FiguraResponsiva.tsx, que monta picture com source AVIF, source WebP e img de reserva usando srcset e sizes, alt obrigatório e width e height declarados para não deslocar o layout. Página de exemplo em src/app/exemplos/imagens/page.tsx. Rode npm run imagens:otimizar, npm run svg:minificar e npm run typecheck (ou npx tsc --noEmit, se o script não existir) e corrija até zerar. Não altere outras dependências. Ao terminar, liste o que criou, o tamanho de cada variante gerada e como eu abro o exemplo no navegador.

Critério de pronto: `npm run imagens:otimizar` termina sem erro e cria seis arquivos por foto em `public/imagens/`; na aba Rede do DevTools em modo celular, a variante baixada é AVIF ou WebP e pesa menos de 150 KB.

### 10. Vidstack (`@vidstack/react` 1.15.6, linha 1.x na tag next, versão conferida em 22/09/2026)

O que faz: player de vídeo e áudio com interface própria: botão de velocidade, menu de legendas, tela cheia, miniatura ao arrastar a barra de tempo, tudo operável pelo teclado. Reproduz MP4 comum, HLS e DASH (streaming que troca a qualidade conforme a conexão da pessoa) e vídeo do YouTube com a mesma interface, no lugar dos controles cinzas do navegador.

Por que entrou na lista: a trilha 05 (animação, imagem e vídeo) do curso abre com a regra: "A regra da casa vale para toda página pública: nunca a etiqueta video crua, com os controles padrão do navegador. O player precisa de controle de velocidade, transcrição no HTML servido, que o buscador e o leitor de tela leem, e botão de compartilhar". Sobre a escolha: "enquanto ela [a versão unificada do Video.js] não sai, o Vidstack e o hls.js sozinho são as opções estáveis para uma página no ar hoje"; "o Vidstack traz HLS e DASH, além de YouTube. O hls.js cuida só do streaming, e serve quando a interface já existe". A aula fecha: "todo player cru em página pública vira Vidstack ou hls.js, com velocidade, transcrição e compartilhar". A mesma trilha registra que o Video.js v10 reúne os times de Video.js, Plyr, Vidstack e Media Chrome, em beta desde março de 2026: mantenha o player num componente só, para a troca sair barata quando a versão final chegar. Decisão: use Vidstack quando a página pública mostra vídeo ou áudio e você precisa de interface pronta; se a interface já existe e falta só o streaming, hls.js sozinho resolve; página interna de teste pode ficar com o `video` nativo.

Versão, com aviso: no npm a tag latest de `@vidstack/react` ainda aponta para a 0.6.15, publicada em 19/04/2024, uma beta antiga com outra API (MediaOutlet, sem DefaultVideoLayout) e peerDependency só de React 18. A linha em uso está na tag next: 1.15.6, publicada em 10/06/2026, com peerDependencies de React 18 ou 19, Node 18 ou mais novo, licença MIT e os caminhos `player/layouts/default` e `player/styles` no pacote. Por isso o comando abaixo fixa a faixa ^1.15.6: `npm install @vidstack/react` sem sufixo instala o pacote errado e falha no React 19. O curso chama a biblioteca de opção estável; o registro ainda a publica fora de latest, e esse é o aviso honesto ao leitor.

Quando não usar: vídeo de fundo decorativo, sem som e sem controle (aí a etiqueta `video` com `autoplay`, `muted`, `loop` e `playsinline` basta, e sem o atributo `controls`). Página interna que só embute um YouTube para a equipe e não precisa de legenda própria nem de velocidade.

Links: [npm](https://www.npmjs.com/package/@vidstack/react), [docs](https://vidstack.io/docs/player/getting-started/installation/react/).

Instalar (na pasta do projeto Next.js 16 + React 19, com npm):

```
npm install @vidstack/react@^1.15.6
```

Prompt para colar no agente de vibecoding:

> Instale @vidstack/react na versão ^1.15.6 (linha 1.x, tag next do npm; não aceite a 0.6.x que a tag latest devolve) neste projeto Next.js 16 com React 19 e Tailwind CSS 4. Depois crie o componente cliente src/components/exemplos/PlayerVideo.tsx com MediaPlayer, MediaProvider, Poster e Track importados de @vidstack/react, e DefaultVideoLayout e defaultLayoutIcons importados de @vidstack/react/player/layouts/default, com os estilos @vidstack/react/player/styles/default/theme.css e @vidstack/react/player/styles/default/layouts/video.css. Requisitos: legendas em português por arquivo WebVTT em public/legendas/exemplo.pt-BR.vtt (crie um .vtt de teste com três falas), ligado por Track com kind subtitles, idioma pt-BR, label Português e default; menu de velocidade com 0,75, 1, 1,25, 1,5 e 2 vezes; poster; título acessível do player; nenhum vídeo ou áudio baixado antes do clique em play (preload metadata ou none), e a transcrição das três falas em HTML logo abaixo do player. Proibido usar a etiqueta video com o atributo controls em qualquer página pública deste projeto: adicione um teste ou regra de lint que falhe se "<video" com "controls" aparecer em src/app. Contraste WCAG AA dos controles e das legendas nos temas claro e escuro. Página de exemplo em src/app/exemplos/video/page.tsx com um MP4 curto em public/ ou de URL pública. Rode npm run typecheck (ou npx tsc --noEmit, se o script não existir) e corrija até zerar. Não altere outras dependências. Ao terminar, liste o que criou e como eu abro o exemplo no navegador.

Critério de pronto: em /exemplos/video a aba Rede não mostra mídia antes do play, o botão de legendas oferece Português e exibe as três falas, o menu de velocidade oferece 2x, e uma busca por "controls" em `src/app` não encontra etiqueta `video` com esse atributo.

## Sem framework: web components e equivalentes vanilla como assets próprios

Site estático servido por Worker, como o portal Leadlovers em https://brasilgeo.ai/leadlovers2026/.

Para um relatório enviado como arquivo, concentre CSS, dados, SVG e JavaScript clássico no próprio HTML. Use esbuild em IIFE quando houver dependências para empacotar. A receita de vendor a seguir usa uma origem HTTP(S). Confira a entrega em arquivo por `file://`, com a rede desligada e a prévia A4 quando houver impressão. [Guia de apresentações, relatórios e PDF](../orientacoes/midia/14-app-instalavel-apresentacoes-e-pdf.md#apresentações-relatórios-e-pdf-capítulo-32)

### 11. Vendor próprio: as mesmas bibliotecas sem React, servidas pelo próprio domínio (versões conferidas em 22/09/2026)

O que faz: o repositório brasilgeo-worker não tem React nem Next.js. As páginas são HTML com CSS e JavaScript escritos à mão e o Worker da Cloudflare serve os arquivos da pasta `site/`. Nele, "instalar" uma biblioteca tem dois passos: o npm baixa o pacote para `node_modules` (como devDependency, porque o Worker não empacota `node_modules`) e um script copia ou empacota só o arquivo de navegador para `site/assets/vendor/`, de onde a página o carrega por `script type="module"`. A biblioteca passa a existir no mesmo domínio da página, sem unpkg, jsDelivr ou qualquer CDN de terceiro.

Por que entrou na lista: a rodada de desempenho de 18/09/2026 no brasilgeo-worker (`docs/audits/desempenho-20260918-wave4d.md`) trocou o sprite de ícones do unpkg por um sprite Lucide gerado no build, e essa é a regra da casa: asset auto-hospedado, com versão no caminho e gate de verificação. As bibliotecas que o curso Frontends com Vibecoding recomenda existem quase todas em versão sem framework, e são elas que entram aqui. A trilha 05 do curso (animação, imagem e vídeo) lembra que site estático resolve a animação nos dois primeiros degraus da escada (CSS e recursos nativos do navegador), então o Motion fica de fora por padrão neste cenário. Critério de decisão: use o vendor próprio quando a página é HTML servido por Worker ou por hospedagem estática; em projeto Next.js, os blocos 1 a 10 acima resolvem.

Equivalência, biblioteca por biblioteca (React à esquerda, versão sem framework à direita, com o que o vendor do brasilgeo-worker publica desde o PR #569):

| React | Sem framework | Caminho publicado em brasilgeo.ai |
|---|---|---|
| echarts | echarts 6.1.0 (o mesmo pacote) | `/assets/vendor/echarts/6.1.0/echarts.esm.min.js` |
| @number-flow/react | number-flow 0.6.2, web component `<number-flow>` | `/assets/vendor/number-flow/0.6.2/index.js` (o `esm-env` que o dist importa vai copiado para a mesma pasta, com o import reescrito) |
| @vidstack/react | vidstack 1.15.6 (tag next; a latest é beta de 2024), web components `<media-player>` | `/assets/vendor/vidstack/1.15.6/vidstack.js` mais `theme.css`, `video.css`, `audio.css`; as dependências media-icons 1.1.5 e media-captions 1.0.4 vão copiadas para o mesmo vendor (a pasta `cdn/` do pacote apontava para o jsDelivr) |
| @iconify/react | iconify-icon 3.0.3, web component `<iconify-icon>` | `/assets/vendor/iconify-icon/3.0.3/iconify-icon.min.js` (IIFE; `addCollection` vem de `customElements.get("iconify-icon")`) |
| lucide-react | sprite Lucide próprio, já existente no repo (`npm run build:lucide:sprite`) | `/assets/lucide-sprite-<hash>.svg` |
| motion | motion 13.4.1, bundle UMD (`window.Motion`) | `/assets/vendor/motion/13.4.1/motion.js`; disponível, mas a régua do curso é CSS primeiro em site estático |
| cmdk | não se aplica (só React). Equivalente nativo: `<dialog>` com `<input type="search">` e lista filtrada por JavaScript | |
| @base-ui/react | não se aplica (só React). Equivalente nativo: `<dialog>`, atributo `popover` e `<details>` | |
| sharp e svgo | os mesmos, como devDependencies, para os scripts de mídia do build | |

Quando não usar: projeto com React ou Next.js: ali o pacote React da biblioteca entra pelo bundler (blocos 1 a 10). Página que usa um gráfico uma vez só: SVG estático gerado no build pesa menos que o ECharts inteiro (cerca de 1 MB minificado).

Links: [npm vidstack](https://www.npmjs.com/package/vidstack), [npm number-flow](https://www.npmjs.com/package/number-flow), [npm iconify-icon](https://www.npmjs.com/package/iconify-icon), [npm echarts](https://www.npmjs.com/package/echarts), [docs vidstack WC](https://vidstack.io/docs/wc/player/getting-started/installation/), [docs number-flow vanilla](https://number-flow.barvian.me/vanilla), [docs iconify-icon](https://iconify.design/docs/iconify-icon/), [docs echarts](https://echarts.apache.org/handbook/en/basics/import).

Instalar (na raiz do repositório estático, com npm):

```
npm install -D echarts@^6.1.0 number-flow@^0.6.2 vidstack@^1.15.6 iconify-icon@^3.0.3 sharp@^0.35.4 svgo@^4.1.0
npm run build:vendor
npm run check:vendor
```

Os dois scripts npm são os que o PR #569 do brasilgeo-worker criou: `build:vendor` copia os arquivos de navegador para `site/assets/vendor/<nome>/<versão>/` (com o `LICENSE.txt` de cada pacote) e grava `manifest.json` com nome, versão, licença, caminho, bytes e sha256; `check:vendor` confere manifesto x disco (bytes, sha256, 25 MiB por arquivo, 5 MiB no total, nenhum import bare ou de CDN) e, quando há `node_modules`, compara com o que geraria agora. Os motores hls.js e dashjs ficaram fora: fonte HLS ou DASH ainda não tem caminho aprovado. A governança completa está em `docs/audits/vendor-frontend-20260922.md` daquele repositório.

Uso em página HTML (uma linha por biblioteca, caminhos no padrão do vendor; troque a versão pela que o `manifest.json` registrar):

```html
<!-- ECharts -->
<script type="module">
  import * as echarts from "/assets/vendor/echarts/6.1.0/echarts.esm.min.js";
  echarts.init(document.getElementById("grafico")).setOption({ /* ... */ });
</script>

<!-- number-flow -->
<script type="module" src="/assets/vendor/number-flow/0.6.2/index.js"></script>
<number-flow id="kpi"><span>1.240</span></number-flow>
<!-- no JavaScript: kpi.locales = "pt-BR"; kpi.format = {...}; kpi.update(1315) -->

<!-- Vidstack -->
<link rel="stylesheet" href="/assets/vendor/vidstack/1.15.6/theme.css">
<link rel="stylesheet" href="/assets/vendor/vidstack/1.15.6/video.css">
<script type="module" src="/assets/vendor/vidstack/1.15.6/vidstack.js"></script>
<media-player title="Nome da aula" src="/midia/aula.mp4" load="play" playsinline>
  <media-provider>
    <track kind="subtitles" src="/legendas/aula.pt-BR.vtt" srclang="pt-BR" label="Português" default>
  </media-provider>
  <media-video-layout></media-video-layout>
</media-player>

<!-- iconify-icon: registre o conjunto ANTES de gravar o atributo icon. O elemento
     que já nasce com icon="..." pede o desenho a api.iconify.design no instante em
     que é definido; por isso o HTML leva data-icon e o script grava icon depois. -->
<script src="/assets/vendor/iconify-icon/3.0.3/iconify-icon.min.js" defer></script>
<script type="module">
  const { addCollection } = customElements.get("iconify-icon");
  addCollection({ prefix: "brasilgeo", width: 24, height: 24, icons: { alvo: { body: "<circle .../>" } } });
  for (const el of document.querySelectorAll("iconify-icon[data-icon]")) el.setAttribute("icon", el.dataset.icon);
</script>
<iconify-icon data-icon="brasilgeo:alvo" width="20" aria-hidden="true"></iconify-icon>
```

Em página pública registre o conjunto com `addCollection`, a partir do pacote `@iconify-json` do conjunto, antes de o elemento receber o atributo `icon`; sem isso o componente busca o desenho em api.iconify.design a cada visitante (a CSP do brasilgeo.ai bloqueia, mas o erro fica no console).

Prompt para colar no agente de vibecoding:

> Este repositório é um site estático servido por Cloudflare Worker, sem React: HTML em site/, CSS e JavaScript à mão, e a regra da casa proíbe CDN de terceiro (o sprite Lucide já é gerado no build). Instale como devDependencies echarts@^6.1.0, number-flow@^0.6.2, vidstack@^1.15.6 (tag next; recuse a 0.6.x da tag latest), iconify-icon@^3.0.3, sharp@^0.35.4 e svgo@^4.1.0, sem --legacy-peer-deps nem --force. Crie scripts/build-vendor-frontend.mjs que copia de node_modules para site/assets/vendor/<nome>/<versão>/ apenas os arquivos de navegador e grava site/assets/vendor/manifest.json com nome, versão, caminho publicado, bytes e sha256. O script aceita --check e falha se site/ divergir do que node_modules geraria. Registre build:vendor e check:vendor no package.json e inclua o check nos gates rápidos do CI. Nenhum arquivo acima de 25 MiB e total abaixo de 5 MiB. Não altere página existente. Crie a página de exemplo que carrega as quatro bibliotecas pelos caminhos de /assets/vendor/ e mostra um gráfico de linha, um `<number-flow>` que muda a cada três segundos, um `<media-player>` com legenda .vtt e menu de velocidade e um `<iconify-icon>` registrado offline por addCollection. Contraste WCAG AA nos temas claro e escuro, prefers-reduced-motion respeitado e nada escondido por JavaScript. Rode a suíte de testes e os gates até passar. Ao final, liste caminho publicado e bytes de cada arquivo e como eu abro a página de exemplo com wrangler dev.

Critério de pronto: `npm run check:vendor` sai com código zero; a página de exemplo (`/exemplos/vendor/` no brasilgeo.ai) carrega tudo de `/assets/vendor/` e a aba Rede do DevTools não mostra unpkg.com, jsdelivr.net nem api.iconify.design.

## Extra: porta de qualidade (não conta entre as dez, mas o curso exige)

O curso dedica a trilha 09 a acessibilidade, desempenho e segurança e a trilha 10 a publicação e revisão. O par que fecha o ciclo é o Playwright com o axe-core: o primeiro abre a página num navegador de verdade e tira a foto, o segundo aponta cada violação de contraste e de rótulo. Sem os dois, o agente diz que a tela está pronta e ninguém confere. Neste repositório os dois já estão instalados (`@playwright/test` 1.61 e `@axe-core/playwright` 4.11).

```
npm install -D @playwright/test @axe-core/playwright
npx playwright install --with-deps chromium
```

Prompt para colar no agente de vibecoding:

> Crie um teste Playwright em tests/a11y.spec.ts que abre as rotas / e /exemplos nos temas claro e escuro, roda o axe-core em cada uma e falha se houver violação de nível serious ou critical. Adicione o script "test:e2e": "playwright test" ao package.json e rode até passar. Liste as violações encontradas e o que mudou para zerá-las.

## Reservas (entram quando a tela pedir; o curso as cita, o time ainda não precisou)

- driver.js (cerca de 5 kB): tour de primeiro acesso, para a tela vazia que explica o primeiro passo. `npm install driver.js`
- embla-carousel-react (cerca de 4 kB): carrossel, só onde o scroll-snap do CSS não bastar. `npm install embla-carousel-react`
- canvas-confetti (cerca de 6 kB, sem dependências): celebração de conquista, uma vez por evento. `npm install canvas-confetti`
- gsap: último degrau da escada do movimento, só quando a linha do tempo é o próprio produto. Instalado em 25/09/2026 (3.15.0) para a corrida de tokens do capítulo bônus; continua fora do First Load. `npm install gsap`

## Capítulo bônus (25/09/2026): as bibliotecas das cenas que mostram a máquina trabalhando

Instaladas no `landing-page-geo` para os três laboratórios ao vivo do capítulo bônus do curso, todas carregadas sob demanda e nunca no First Load:

- `@xyflow/react` 12.11 (React Flow): grafo do orquestrador com harness, estado por nó, aresta animada só sem movimento reduzido. `npm install @xyflow/react`
- `gsap` 3.15: linha do tempo pausada da corrida de tokens, percurso por `<input type="range">`, `kill()` no cleanup. `npm install gsap`
- `three` 0.184, `@react-three/fiber` 9.6, `@react-three/drei` 10.7: cena do braço robótico, `dpr` até 1,5, `frameloop` sob demanda quando parada. Já estavam no repositório pelo herói 3D do curso.
- `@react-three/rapier` 2.2: física (gravidade, colisão e atrito) sobre o Rapier em Rust, 1,4 MB de WebAssembly, carregada só depois do botão que declara o peso. `npm install @react-three/rapier`
- `@react-three/xr` 6.6: `createXRStore()` e `<XR store>`; botão de entrar em realidade virtual só quando o aparelho oferece a sessão imersiva. `npm install @react-three/xr`

Web Workers, Canvas 2D e OffscreenCanvas não são pacote: são a plataforma. O laboratório de paralelismo cria os workers a partir de um Blob URL, sem configuração de bundler; o de medição e gravação usa `captureStream`, `MediaRecorder` e a Long Animation Frames API.

Terceiro capítulo do bônus (grafo de conhecimento em movimento):

- `sigma` 3.0.3 e `graphology` 0.26.0, com `graphology-layout-forceatlas2` 0.10.1 (ForceAtlas2 em Web Worker) e `graphology-generators` 0.11.2 (sintéticos por aglomerados): grafo com rótulos, destaque de vizinhos e busca, até dezenas de milhares de nós em WebGL. `npm install sigma graphology graphology-layout-forceatlas2 graphology-generators`
- `@cosmos.gl/graph` 3.4.2: força e desenho na GPU para centenas de milhares de pontos, carregado só ao pedido. `npm install @cosmos.gl/graph`

## Como o guia foi montado

Versões conferidas no registro npm em 22/09/2026 com `npm view`. As justificativas vêm do texto das 13 trilhas do curso Frontends com Vibecoding e do playbook de frontend do repositório do portal (`docs/FRONTEND_PLAYBOOK.md`). No mesmo dia, o portal alexandrecaramaschi.com (repositório landing-page-geo, PR #672, mergeado) recebeu as seis que faltavam: echarts, cmdk, @number-flow/react, @base-ui/react, @iconify/react e @vidstack/react 1.15.6, todas aprovadas no typecheck e no build de produção do projeto. As outras quatro (Tailwind 4, Motion, Lucide, sharp e svgo) já estavam lá. No brasilgeo-worker, que publica o portal Leadlovers, a versão sem framework do bloco 11 entrou pelo PR #569 e a página de prova em `/exemplos/vendor/` pelo PR #570. Dúvida ou biblioteca nova para avaliar: abra a aula correspondente do curso antes de instalar, porque cada trilha traz a matriz de decisão com a alternativa mais barata.
