# Navegação do leadlovers2026: menus, abas, paginação, sumário, paleta, tabela longa, tour e movimento
Fonte: guia Navegação do leadlovers2026, brasilgeo.ai/leadlovers2026/design/navegacao/ (2026).

Complementa `06-navegacao-overlays-e-layout.md` (menu, overlay nativo, container query, celular) e `07-movimento-assinatura-e-rolagem.md`. Aqui entra o que o guia acrescenta: números de decisão por padrão, estado na URL com histórico, as oito camadas de uma página densa e o cálculo da oficina de curva.

## Essência

Navegação resolvida mostra o que a pessoa usa muito na superfície, rotula cada link com o destino e guarda aba, filtro e página na URL. O guia mede cada decisão: menu escondido no desktop cai a 27% de uso contra 48% do menu visível; hover de mega menu sem atraso erra em 60% dos sites; carregar mais com lazy-load vence paginação e rolagem infinita em lista de produto. Para página densa (32 seções, 163 tabelas, 9,9 MB no exemplo do guia) a receita é manter o conteúdo inteiro e pôr por cima uma camada de oito elementos: mapa que acompanha a leitura, paleta de comandos, revelação em dois níveis, movimento que orienta, camadas sem briga de z-index, tabela que cabe no celular, trilha por papel e primeiro acesso guiado. O movimento do painel de menu cabe em dois números (curva e duração) e a oficina de curva converte esses dois números em CSS pronto. A versão potente desta leitura marca como extensão onde o guia para: o guia pede discrição, a missão do repositório pede profundidade, e as extensões abaixo dizem onde subir o volume sem quebrar o que foi medido.

## Regras de construção

### Menu, mega menu e rótulo

1. Ação de alta frequência mora na superfície; o secundário desce para a gaveta. Hambúrguer no desktop: uso de 27% contra 48% da navegação visível e 50% da combinada (parte dos itens exposta), descoberta de conteúdo 20% menor, tarefas ao menos 39% mais lentas. No celular o custo é de 15%, e o padrão é tolerável. (NN/g, 2016, 179 pessoas, seis sites.)
2. Navegação combinada (links principais expostos, resto agrupado) é o desenho padrão do desktop. Gaveta de três traços fica para celular e para o secundário.
3. O ícone de gaveta leva a palavra "Menu" ao lado do desenho. No celular, a ação frequente vive na barra inferior, na zona do polegar.
4. Rótulo diz o destino (aroma de informação: o link anuncia, antes do clique, o que existe do outro lado). Teste de uma frase: leia cada rótulo isolado do resto da tela e pergunte se dá para saber o que vem depois do clique. Trocar "Saiba mais" por "Ver planos e preços" é a melhoria mais barata de uma navegação.
5. Mega menu (painel largo com colunas) é o padrão de e-commerce grande: 88% dos maiores dos EUA o usam por hover (Baymard, 2025), e testes do NN/g desde 2009 mostram que supera o dropdown comum porque mostra tudo de uma vez. O defeito mora na implementação: 60% dos sites servem o hover sem atraso (Baymard, 2023) e o painel abre e fecha sozinho quando o cursor cruza a barra ou desce em diagonal.
6. Atraso de 300 a 500 ms antes de abrir e antes de fechar o painel de hover. Regra de implementação: `pointerenter` agenda a troca com `setTimeout`, cada novo agendamento limpa o anterior, e `focus` e `click` trocam na hora (sem atraso) cancelando o agendamento pendente.
7. No celular o mega menu vira acordeão ou gaveta; a grade de colunas não é replicada.
8. Quatro sentidos de "menu" e o código de cada um: (a) navegação de site: `<nav>` com lista de links, sem `role="menu"`; (b) área que abre e fecha: botão com `aria-expanded` e `aria-controls`, padrão que resolve a maioria dos mega menus; (c) menu de ação (editar, duplicar, excluir): `role="menu"` com teclado completo (setas circulando, Home e End, letra que pula, Enter, Esc devolvendo o foco); (d) barra de menu de aplicativo (Arquivo, Editar): rara na web, quase sempre escolhida por engano. Gerador de código tende a aplicar (c) em (a): escreva no próprio pedido "a navegação primária usa `<nav>` e links, sem papel de menu".
9. Select estilizável (`appearance: base-select`) entra como melhoria progressiva sobre o `<select>` nativo; sem Baseline, só Chromium.
10. Item pai aceso pelo filho com `:has()`: `nav :has(a[aria-current="page"])`. Marque um único item corrente por conjunto de links relacionados (menu principal e breadcrumb contam como dois conjuntos). O destaque soma peso de traço, fundo ou barra lateral, nunca só cor.
11. INP (tempo entre o toque no item de menu e a resposta na tela) até 200 ms no percentil 75, lido no campo e separado entre celular e desktop. Deixe a marcação do painel pronta no HTML e revele no clique; lista montada no clique paga dentro da janela medida. Meça o INP do gatilho do menu à parte do resto da página.

### Abas

12. Aba alterna visões paralelas do mesmo objeto e fica fora da navegação de topo. Quando a pessoa precisa comparar painéis, a troca repetida cobra memória de curto prazo e uma página única vence (NN/g, revisão 2024). Quanto menos abas, melhor; conteúdo de aba não padrão é suplementar, nunca crítico. Baymard (2018): 21% dos participantes não viram informação guardada em abas horizontais.
13. Troca ao focar só quando o painel já está no HTML (sem latência). Painel que busca na rede exige ativação manual (Enter ou Espaço). Setas circulam entre as abas.
14. Aba ativa mora na URL (`?aba=`), é validada ao ler e usa `replaceState` por padrão, de modo que o botão voltar continua saindo da página em vez de desfazer clique por clique. Em React, `nuqs` faz o vínculo (`history: 'push'` e `shallow: false` são escolhas explícitas).
15. Caso de aplicação: abas de intenção na caixa de busca (produto herda os dados já digitados) e abas de linguagem em painel de código, ambas grupos de abas de verdade.

### Lista longa e paginação

16. Lista de produtos: botão "Carregar mais" com lazy-load (Baymard 2016, mantido na atualização de 2024 com mais de 5.550 horas de teste). Lote por carga, medido em 2020: desktop de 100 a 150 itens em produto visual e de 50 a 100 em produto de especificação; celular de 15 a 30. 52% dos sites desktop do benchmark erram essa quantidade.
17. Rolagem infinita só em feed homogêneo sem tarefa específica (NN/g, 2022). Fora dele cobra três vezes: rodapé inalcançável, SEO e acessibilidade. Em resultado de busca o Baymard a desaconselha desde 2016.
18. Paginação numerada vence em consulta com destino, comparação e volta ao ponto, e em grade de dados (o AG Grid a recomenda para volume grande).
19. Por baixo de qualquer padrão: links `<a href>` reais entre páginas, uma URL única por página com a numeração fora do `#`, e `rel="canonical"` de cada página apontando para ela mesma (nunca tudo para a página 1). O Google aposentou `rel=next/prev`. Rastreadores não clicam nem rolam; agentes de IA também leem: a Cloudflare mediu cerca de 71.000 requisições de página por visita referida para a Anthropic na semana de 19 a 26/06/2025 (limite superior declarado).
20. Voltar da página de produto devolve a mesma posição: 13% dos grandes e-commerces perdem (Baymard, 2020). Com lista dinâmica, repovoe os itens antes de restaurar a rolagem (`history.scrollRestoration`); gravar só pixels reconstrói pouco.
21. Página 2 pronta antes do clique pela Speculation Rules: `prerender` só no destino de alta probabilidade (link da próxima página) e `prefetch` no resto; Chromium aplica e os demais ignoram. Link de ação (sair da conta) fica de fora.
22. Virtualização (desenhar só linhas visíveis) só acima de algumas centenas de linhas (limite do guia: abaixo de 300, corte em 12 e busca própria). O TanStack Table v9 (estável em 04/08/2026) reduz até 86% do heap retido a 1 milhão de linhas, por benchmark do fornecedor. `content-visibility: auto` pula a pintura sem remover o nó, mantendo Ctrl+F.

### Estado, histórico e gaveta

23. URL é a única fonte do estado: parâmetros `of_busca` (corte em 80 caracteres), `of_ordem` (`az` ou `za`, o resto vira `az`), `of_pagina` (inteiro de 1 a 99, fora disso vira 1 e a URL é corrigida por `replaceState`) e `of_item`. Toda ação gera um novo endereço e a tela renderiza sempre da leitura da URL.
24. Ordem de gravação ao abrir uma ficha: `replaceState` grava na entrada atual rolagem (x, y) e id do elemento focado; só então `pushState` empurra a entrada nova. Voltar dispara `popstate`, relê a URL, renderiza e repõe rolagem e foco em `requestAnimationFrame`.
25. Digitar na busca não cria entrada de histórico: `pushState` só no envio do formulário; durante a digitação, `replaceState`.
26. Resposta antiga não pode vencer a nova: serial incrementado a cada renderização, resposta com número diferente é descartada; com API, `AbortController` cancela a requisição anterior. Falha de rede mantém a busca na URL e oferece "Tentar novamente" que renderiza o mesmo endereço.
27. Servidor entrega a mesma lista no HTML para a mesma URL. Busca livre sai do índice (`noindex, follow`); páginas sem busca ficam indexáveis (`index, follow`).
28. Gaveta que respeita o botão voltar: abrir faz `pushState` com estado mesclado (`{ ...history.state, [CHAVE]: { drawer: true } }`) mantendo a URL e chama `showModal()`; fechar por X, Esc ou clique no fundo chama `history.back()` quando a entrada atual é da gaveta e fecha direto quando não é (chegou por link). `popstate` apenas sincroniza o dialog com a entrada e nunca empurra. Bandeira booleana (`fechando`) contra dois `back()` seguidos. Estado próprio fica sob chave de namespace e o espalhamento preserva os campos do roteador. Dentro do painel, lista com `overflow-y: auto` e `overscroll-behavior: contain`.

### Movimento do menu

29. O movimento de um painel cabe em dois números: duração em ms e curva. Curva de saída (rápida no começo, macia no fim) entre 150 e 300 ms; acima de 400 ms é lento para uso diário. Anime só `transform` e `opacity` (resolvidos na composição); `height`, `top` e `margin` forçam layout a cada quadro.
30. Curva com ultrapassagem (back, elastic, bounce) em controle de uso repetido vira espera e disputa o olhar com os links; reserve para peça de destaque vista uma vez. Extensão: no hero e na primeira entrada da página, mola amostrada em `linear()` entre 260 e 320 ms (a função `springEasing` do repositório gera os pontos); no menu aberto dezenas de vezes por visita, fique na curva de saída sem ultrapassagem.
31. Primeira abertura anima igual às seguintes: mostre o painel com `transition: none`, leia `offsetWidth` para forçar o reflow, devolva a transição e só então adicione a classe aberta. Fechamento esconde com `hidden` após `duração + 40 ms`.
32. Curva que não é Bézier cúbica (expo, back, elástica) sai como `linear()` de 30 pontos amostrados com três casas; declare antes a Bézier de saída como reserva e, na linha seguinte, o `linear()`: o navegador fica com a última que entende.
33. Durações do guia para página densa (NN/g, 2020): a maioria das animações entre 100 e 500 ms; feedback simples perto de 100; modal entre 200 e 300; 500 já é arrasto; entrada mais lenta que a saída. Painel que aparece e some: 220 ms.

### Camada de orientação da página densa

34. Escaneamento: 79% das pessoas escaneiam cada página nova, 16% leem palavra por palavra (NN/g, 1997); o visitante médio lê 28% das palavras (2015); o padrão de olhar mais eficiente é o bolo em camadas (títulos e subtítulos). Subtítulo a cada três a cinco parágrafos.
35. Sumário pegajoso no trilho esquerdo a partir de 1.024 px, visível desde o topo, com a seção atual marcada (NN/g, 2023); em largura menor, `<details>` fechado no topo. Link com o texto igual ao título de destino; `scroll-margin-top` nos `h2` igual à altura do cabeçalho fixo. O sumário persistente ficou em primeiro entre cinco protótipos (Wikimedia, 2022) e "voltar ao topo" em último.
36. Scroll-spy por `IntersectionObserver` com raiz no contêiner que rola e limiares 0,1, 0,35, 0,6 e 0,9; a seção de maior razão visível recebe `aria-current="true"` e o rótulo "Você está em N de M". Trilha de leitura: `transform: scaleX` com `animation-timeline: scroll()` dentro de `@supports`; listener passivo atualizando `--oa-lido` como reserva. `scroll-behavior: smooth` só no contêiner que rola, nunca no `html` inteiro.
37. Paleta de comandos: botão visível "Buscar seção ou ação" com a dica "Ctrl K" ao lado e atalho Ctrl/Cmd+K com `preventDefault`. A paleta do GitHub foi removida em 16/07/2025 e restaurada em 21/07 depois de três anos e meio em beta oculto: atalho sem botão visível não é descoberto. Dentro: resultados agrupados por tipo, busca tolerante e Recentes (5 últimos ids em `localStorage`) antes de digitar. No máximo 14 resultados.
38. Busca da paleta: normalizar com NFD sem acentos e minúsculas; pontuação 3 para prefixo, 2 para "contém", 1 para subsequência (`cfg` acha "configurações"), 0 descarta; ordenar por pontuação decrescente. Índice em `<script type="application/json">` com `{id, grupo, titulo, href, sinonimos}` para cada `h2`, cada tabela com `caption` e cada ação.
39. Revelação progressiva: no máximo dois níveis (seção visível e um bloco fechado); três níveis perdem a volta (Nielsen, 2006). Camadas de leitura: `data-nivel` 1 (tese em uma frase), 2 (cerca de 3 minutos) e 3 (o resto), estado em `data-mostrar` no contêiner, escolha em `localStorage`. Nenhuma frase do nível 3 é pré-requisito do nível 1; se for, sobe de camada. Quando o leitor precisa da maior parte do conteúdo, mostrar tudo vence esconder (NN/g, 2014).
40. Sanfona exclusiva sem script: vários `<details>` com o mesmo `name` (Baseline desde 03/09/2024). Bloco pesquisável fechado: `hidden="until-found"` mais `beforematch` abrindo o `details` pai; `display: none` nesses blocos anula o recurso. Impressão abre tudo (`details[open]` forçado no `@media print`). Summary com altura mínima de 44 px.
41. Movimento que orienta, sem biblioteca, com o estado base sempre visível (`opacity: 1; transform: none`): revelação ao rolar com `animation: entrar linear both; animation-timeline: view();` (declarado depois do shorthand, senão a timeline zera) e `animation-range: entry 0% entry 40%`, em `@supports`; painel com `transition: opacity .22s, transform .22s, display .22s allow-discrete, overlay .22s allow-discrete` e `@starting-style`; dobra "mostrar mais" com `interpolate-size: allow-keywords` transicionando `block-size` (nunca `height`, `width`, `top`, `left`, `margin`), `overflow: clip` e abertura seca onde falta suporte. Sem loop infinito e sem `transition: all`.
42. Camadas sem guerra de z-index: `popover` e `<dialog>` modal sobem para a camada superior do navegador. Termo técnico é `<button class="termo" popovertarget="def-x" style="anchor-name:--x">` e a definição é `<div id="def-x" popover style="position-anchor:--x">`; `position-area: block-end` e `position-try-fallbacks: flip-block, flip-inline`; reserva em JavaScript por `getBoundingClientRect` quando `CSS.supports("anchor-name: --x")` é falso. `abbr title` não abre no toque. Nenhum z-index acima de 10 na página. Gaveta inferior é `<dialog>` com `showModal`.
43. Tabela longa: quatro tarefas (localizar, comparar, filtrar ou ordenar, agir). Cabeçalho e primeira coluna presos com `position: sticky` num contêiner de `max-height: 380px` com `overflow: auto` e `tabindex="0"`. Corte em 12 linhas visíveis (linhas a partir da 13ª com `data-extra`), botão "Mostrar todas as N linhas" que informa quantas faltam, busca com `<mark>` que abre todas as linhas quando há filtro, e botão "Copiar CSV" das linhas visíveis com separador `;` (o do Excel em português) e retorno em menos de 2 s. Abaixo de 600 px cada linha vira cartão (`td::before { content: attr(data-rotulo) }`, coluna do rótulo de 9em). Regra dos dois cliques: qualquer linha a dois cliques de quem chega.
44. Trilha por papel: `trilhas.json` com `{ id: { papeis: [...], min } }`, onde `min` é palavras divididas por 200. Barra fixa com botões Tudo, Quem decide, Quem analisa, Quem constrói; seções fora recebem `data-fora="1"` (`opacity: .45`), permanecem no DOM e no Ctrl+F, e o sumário mostra "N seções, cerca de M minutos (a 200 palavras/min)". Troca em menos de 100 ms e escolha que sobrevive ao reload. Nunca `display: none` nas seções fora da trilha. Rótulo de seção prevê o conteúdo; a regra dos três cliques nunca teve estudo a favor (NN/g, 2019) e pessoas deram até 25 cliques sem perder a satisfação quando cada clique confirmava o caminho (Porter, 2003).
45. Primeiro acesso: tour de no máximo 3 passos, só sobre orientação (sumário, busca, trilha), com balões `popover="manual"` ancorados ao alvo, botões Próximo e Sair, alvo com outline tracejado. Conclusão mediana por tamanho do tour (Produktly, 464 empresas, 15,8 milhões de interações, jan a jun/2026): 73% com 1 a 2 passos, 38% com 3 a 5, 25% com 6 a 8, 8% com 9 ou mais. Tour inteiro em menos de 30 s e sem reaparecer após o reload. Complemento: lista "Primeiros cinco lugares para ir" (checkbox mais `localStorage`, medidor por `transform: scaleX`, some ao completar) e ajuda dentro da seção, sem sobreposição sobre o conteúdo.
46. Medição que fecha o ciclo: tree test (árvore de seções em texto mais 10 tarefas "onde você acharia X") com primeiro clique certo em mais de 8 de cada 10 nas tarefas críticas. Primeiro clique certo prevê sucesso: 87% contra 46% (Sauro, 2023), 78% contra 70% na replicação de 750 pessoas, 81% contra 14% em tree testing com 137 tarefas. Um único ponto de disparo `medir(nome, params)` chama `gtag("event", ...)` se existir, com eventos por elemento (`nav_sumario`, `nav_paleta`, `nav_camada`, `nav_trilha`, `nav_tabela`, `nav_tour`). Clarity para mapa de calor por seção. Releitura em D+7 e D+14, reescrevendo só o que o uso apontar.

### Extensões exuberantes (marcadas como extensão, fora do que o guia mediu)

47. Extensão: densidade e profundidade ao mesmo tempo. O limite de dois níveis vale para esconder conteúdo; o painel pode mostrar muito mais por tela se tudo continuar visível: mega menu de três a quatro colunas com ícone, miniatura e linha de resumo por item (modelo das listas de documentação de MDN, web.dev e Mintlify).
48. Extensão: paleta de comandos como centro de navegação (modelo Linear, Raycast, Vercel e Notion), com atalhos exibidos à direita de cada linha, fundo com blur e item selecionado na cor da marca, mantendo o botão visível e a regra de Recentes.
49. Extensão: sumário e trilha como assinatura visual. A trilha de leitura pode virar anel de progresso no ícone do sumário, e a barra de `scaleX` pode trocar de matiz por seção sem custo, porque só `transform` e uma variável de cor mudam.
50. Extensão: mesmo conteúdo, N caminhos (Stripe, Notion, Fluent): seletor de papel ou plataforma que troca a documentação inteira mantendo a mesma base de URL, e cada página servida também em Markdown (`.md` no fim da URL ou menu "copiar página" ao lado do título). O GitBook mediu leitores automáticos subindo de menos de 10% para mais de 40% das visitas em 2025; humanos ainda eram 60% no início de 2026 (dado de um só fornecedor).

## Especificações

### Qual forma de navegação para qual volume

| Situação | Forma | Número |
|---|---|---|
| 5 a 7 links principais | barra horizontal com navegação combinada | desktop |
| Mais de 50 páginas | mega menu com atraso de 300 a 500 ms | hover |
| Celular, seções frequentes | barra inferior | 3 a 5 destinos |
| Celular, secundário | gaveta com a palavra "Menu" | foco, Esc, fora, voltar |
| Comandos sobre a tela | menu de ação com `role="menu"` | teclado completo |
| Lista de produtos | carregar mais mais lazy-load | desktop 100 a 150 (visual) ou 50 a 100 (spec); celular 15 a 30 |
| Consulta ou grade de dados | paginação numerada | URL por página |
| Feed homogêneo | rolagem infinita | só sem tarefa específica |
| Mais de 12 painéis, telas ou ações procuradas digitando | paleta de comandos | botão visível mais Ctrl+K |

### Estudos citados e o que cada um decide

| Fonte e ano | Número | Decisão |
|---|---|---|
| NN/g 2016 (179 pessoas) | 27% contra 48% e 50%; 39% mais lento; 15% no celular | navegação visível no desktop |
| Baymard 2023 | 60% sem atraso de hover; 300 a 500 ms | atraso do mega menu |
| Baymard 2025 (mais de 16.000 avaliações) | 88% mega menu; 58% desktop e 67% mobile medíocres ou ruins | fazer o básico bem |
| Baymard 2020 | 100 a 150, 50 a 100, 15 a 30; 52% erram; 13% perdem a posição | lote e volta ao ponto |
| Baymard 2018 | 21% não viram conteúdo em abas horizontais | abas escondem |
| NN/g 1997, 2015, 2019 | 79% escaneiam; 16% leem tudo; 28% das palavras | camadas e subtítulos |
| NN/g 2020 | 100 a 500 ms; modal 200 a 300 | durações |
| Produktly 2026 | 73%, 38%, 25%, 8% | passos do tour |
| MeasuringU 2023 | 87% contra 46%; 78% contra 70%; 81% contra 14% | primeiro clique certo |
| web.dev | INP até 200 ms no p75 | resposta do menu |

### Baseline dos recursos usados (webstatus.dev e web-features, 21/10/2026)

| Recurso | Estado | Mínimos (Chrome, Safari, Firefox) |
|---|---|---|
| `<details name>` | Newly, 03/09/2024 | 120, 17.2, 130 |
| `hidden="until-found"` | Limited (sem Safari); `beforematch` Newly em 12/12/2025 | 102, ausente, 148 |
| scroll-driven animations | Limited | 115, 26, ausente |
| View Transitions no mesmo documento | Newly, 14/10/2025 | 111, 18, 144 |
| `@starting-style` e `allow-discrete` | Newly, 06/08/2024 | 117, 17.5, 129 |
| `interpolate-size` | Limited (Chromium) | 129, ausente, ausente |
| Anchor Positioning (núcleo) | Newly, 13/01/2026 | 125, 26, 147 |
| Popover API | Newly, 27/01/2025 | 116, 17, 125 |
| `content-visibility: auto` | Newly, 15/09/2025 | 85, 26, 125 |
| Invoker Commands | Newly, 12/12/2025 | 135, 26.2, 144 |
| `scrollend` | Newly, 12/12/2025 | 114, 26.2, 109 |
| `@scope` | Newly, 24/03/2026 | 143, 26.4, 146 |
| Navigation API | Newly, 13/01/2026 | 102, 26.2, 147 |
| `scroll-target-group` (scroll-spy nativo) | Limited | 140, ausente, ausente |
| Speculation Rules | Limited (Chromium) | 109, ausente, ausente |
| `text-wrap: balance` e `pretty` | balance Newly, 13/05/2024; pretty Limited | 114, 17.5, 121 |

Regra de adoção: o estado final funciona sem o recurso, e o recurso entra dentro de `@supports`.

### Bibliotecas (npm e bundlephobia, 21/10/2026)

| Pacote | Versão | Peso gzip | Quando |
|---|---|---|---|
| TanStack Virtual | 3.14.21 | 10,1 KB | acima de algumas centenas de linhas |
| Pagefind | 1.5.2 | lançador de 37 KB | busca estática em portal de dezenas de páginas |
| cmdk | 1.1.1 | 14,9 KB | React com shadcn |
| nuqs | 2.10.2 | 6,5 KB | estado na URL em React |
| GSAP com ScrollTrigger | 3.15.0 | 27,4 KB o núcleo | efeito de rolagem que precisa rodar no Firefox |
| Motion | 14.5.0 | 56,9 KB (animate mini 3,2 KB) | React com transição de layout |
| Floating UI | 1.8.0 | 8,2 KB | reserva do Anchor Positioning |
| Driver.js | 1.10.2 | 8,0 KB | tour com mais de três alvos (Shepherd e Intro.js são AGPL) |
| Vaul | 1.1.2 | 18,5 KB | gaveta inferior no celular |
| TanStack Table | 9.3.1 | 31,6 KB | tabela interativa em React |
| Base UI | 1.9.0 | por componente | base do shadcn desde 07/2026 (prop `render` no lugar de `asChild`) |
| Auto Animate | 0.10.0 | 3,2 KB | lista que anima entrada, saída e reordenação |

Decisão em quatro perguntas: página estática fica sem biblioteca; abaixo de 300 linhas corte em 12 com busca própria e acima disso virtualize; efeito de rolagem que precisa rodar no Firefox hoje pede GSAP, senão CSS em `@supports`; licença MIT, ISC, Apache ou a do GSAP libera uso comercial.

### Referências de navegação de grande porte (leitura de 21/10/2026) e o que copiar

| Site | Elemento copiável |
|---|---|
| MDN | selo Baseline com data ao lado do título; breadcrumb mais sumário fixo |
| Stripe Docs | três colunas, um conteúdo com N caminhos por parâmetro de URL e cada variante em `.md` |
| GOV.UK | faixa de serviço separada do cabeçalho, item atual por mais de um sinal |
| web.dev | índice único com uma linha de resumo por lição e quiz ao final |
| Linear docs | dois blocos de cartões na entrada, "Popular" e "basics" |
| Notion Help | duas árvores sobre o mesmo conteúdo, por categoria e por caso de uso |
| Material 3 Expressive | forma que muda ao selecionar; tamanho como hierarquia; 46 estudos, mais de 18 mil participantes (pesquisa interna do Google, sem replicação independente) |
| Fluent 2 | seletor de plataforma que troca a documentação mantendo a base de URL |
| Vercel Geist e Mintlify | `.md` em toda URL e menu "copiar página" |
| Astro Starlight | Ctrl+K sobre Pagefind; sumário com nível mínimo e máximo; anterior e próximo |
| Docusaurus 3 | dropdown de versão com arquivo de versões antigas |

### Alvos de toque e o dono de cada número

| Valor | Dono |
|---|---|
| 24 por 24 CSS | piso de tamanho de alvo |
| 44 por 44 | Apple (mínimo listado 28 por 28) |
| 48 por 48 dp | Android |
| 3 a 5 destinos | barra inferior no Material 3 |
| 8 px | folga entre alvos vizinhos (curso Frontends com Vibecoding) |

## O que a oficina de curva calcula

A oficina "Movimento do menu com número" mantém um estado de dois campos, `curva` e `ms`, e deriva tudo dele.

| Etapa | Cálculo |
|---|---|
| Curvas | sete: `linear`, `ease-in` (`cubic-bezier(0.42, 0, 1, 1)`), `ease-out` do CSS (`cubic-bezier(0, 0, 0.58, 1)`), `power3.out` (`cubic-bezier(0.215, 0.61, 0.355, 1)`), `expo.out` (`1 - 2^(-10t)`), `back.out` (`1 + c3(t-1)^3 + c1(t-1)^2`, com c1 = 1,70158 e c3 = c1 + 1) e elástica aproximada (`2^(-10t) sin((10t - 0,75) 2π/3) + 1`) |
| Bézier | resolve `x(t)` por bisseção de 40 iterações e devolve `y` |
| Traçado SVG | 121 pontos (i de 0 a 120): `x = 30 + t*200`, `y = 160 - f(t)*120` |
| CSS gerado | `cubic-bezier` quando a curva tem essa forma; senão `linear()` com 30 amostras igualmente espaçadas, arredondadas a 3 casas, em linhas de 6 valores |
| Ultrapassagem | avalia a curva em 101 pontos e acusa se `y > 1,001` ou `y < -0,001` |
| Duração | inteiro de 100 a 900 ms; fora disso a oficina mantém o valor anterior e explica |
| Aviso | acima de 400 ms ou com ultrapassagem acende o nível alerta; `linear` e `ease-in` ganham aviso próprio; abaixo de 150 ms o movimento quase some; de 150 a 300 ms é a faixa recomendada; de 300 a 400 ms é aceitável |
| Transição ao vivo | sem suporte a `linear()`, usa a Bézier `cubic-bezier(0.16, 1, 0.3, 1)` como reserva |
| Abertura | `transition: none`, `offsetWidth` para forçar reflow, transição com a curva, classe aberta; fechamento esconde após `ms + 40` |

Valor inicial: `power3.out` em 220 ms. Experimentos de comparação do guia: mover `power3.out` de 220 para 600 ms (a mesma curva vira espera e o aviso muda acima de 400); trocar para `back.out` (a linha passa do alvo e volta); copiar `expo.out` (sai como `linear()` de 30 valores).

## Receitas

Os blocos literais do guia e das oficinas estão em `receitas/layout/navegacao-leadlovers.md`: atraso de hover do mega menu, painel com curva e `linear()`, sequência de abertura, gerador de `linear()`, gaveta com histórico, URL como estado, servidor paginado, Speculation Rules, scroll-spy e trilha, paleta, camadas de leitura, movimento, popover ancorado, tabela longa, trilhas, tour e medição.

Painel de menu com reserva para navegador sem `linear()` (o último valor que o navegador entende vence):

```css
.menu-painel {
  transition-timing-function: cubic-bezier(0.215, 0.61, 0.355, 1);
  transition-timing-function: linear(0, 0.213, 0.38, 0.512, 0.616, 0.697, 0.762, 0.812, 0.852, 0.884,
    0.908, 0.928, 0.943, 0.955, 0.965, 0.972, 0.978, 0.983, 0.986, 0.989,
    0.992, 0.993, 0.995, 0.996, 0.997, 0.997, 0.998, 0.998, 0.999, 1);
}
```

Pontuação da paleta: prefixo vale 3, "contém" vale 2, subsequência vale 1 e o resto é descartado; o código testado está em `receitas/layout/navegacao-leadlovers.md`.

## Prompts prontos

Mega menu e papel de menu correto:

```
Torne este menu suspenso totalmente operável por teclado: Enter ou Espaço no gatilho abre; Esc fecha e devolve o foco ao botão; o botão expõe aria-expanded e aria-haspopup. A navegação primária usa <nav> e links, SEM role="menu"; role="menu" só no menu de ações. No painel de hover use atraso de 300 a 500 ms antes de abrir e antes de fechar, com focus e click trocando na hora. Anime só transform e opacity, de 150 a 300 ms, curva de saída. Mostre o TSX.
```

Gaveta que fecha no botão voltar:

```
Implemente uma gaveta de filtros para celular com o botão voltar do aparelho significando "fechar o painel": (1) ao abrir, registre uma parada no histórico preservando history.state, com chave própria; (2) escute popstate e sincronize a gaveta com a entrada atual, incluindo reabrir ao avançar, sem outro push nesse listener; (3) se fechar pelo X ou pelo Esc, chame history.back() quando o estado atual for da gaveta. Complete com foco preso, Esc fecha, clique fora fecha, foco devolvido ao gatilho e lista interna com overflow-y: auto e overscroll-behavior: contain.
```

Lista longa que o Google enxerga:

```
Implemente a lista com botão "Carregar mais" e lazy-load: URLs paginadas reais por baixo (cada lote avança ?pagina=N, com <a href> para a próxima página no HTML e canonical próprio por página); ao voltar do detalhe, repovoe os itens carregados antes de restaurar a rolagem (history.scrollRestoration); estado de filtro e página na URL com validação (em nuqs, declare history e shallow). Aceite: com JavaScript desligado, a página 2 existe e tem conteúdo.
```

Sumário pegajoso com scroll-spy e trilha:

```
Na página /roadmap, crie um sumário "Nesta página": um link por h2 (texto igual ao título, href="#id"); sticky no trilho esquerdo a partir de 1024px; no celular, <details> fechado no topo; scroll-spy com IntersectionObserver (thresholds 0.1/0.35/0.6/0.9): a seção de maior área visível recebe aria-current="true" e o rótulo "Você está em N de M"; trilha de leitura com transform: scaleX e animation-timeline: scroll() dentro de @supports, com listener de scroll passivo como reserva; scroll-margin-top nos h2 igual à altura do cabeçalho fixo. Aceite: 390px de largura e zero CLS.
```

Paleta de comandos sem biblioteca:

```
Implemente uma paleta de comandos para a página /roadmap, sem biblioteca: (1) índice em script type="application/json" com {id, grupo, titulo, href, sinonimos} para cada h2, cada table com caption e cada ação (topo, FAQ, exportar); (2) <dialog> com showModal(), input role="combobox" mais aria-activedescendant, <ul role="listbox"> com grupos, setas, Enter, Esc e foco devolvido ao botão; (3) busca com normalize("NFD") sem acentos, pontuação prefixo > contém > subsequência, no máximo 14 resultados; (4) Recentes: 5 últimos ids em localStorage, exibidos antes de digitar; (5) botão visível "Buscar seção ou ação  Ctrl K" e atalho Ctrl/Cmd+K com preventDefault. Sem JS o botão é um <a href="#sumario">. Aceite: achar "tabela 12" e "cfg" para configurações.
```

Camadas de leitura e sanfona pesquisável:

```
Para cada seção longa da página /roadmap: (1) classifique os parágrafos com data-nivel="1|2|3" (1 = tese em uma frase; 2 = leitura de 3 minutos; 3 = o resto; nenhuma frase do 3 pode ser pré-requisito do 1) e mostre a classificação antes do código; (2) seletor com três botões aria-pressed, estado em data-mostrar no contêiner, escolha em localStorage; (3) blocos secundários em <details name="secao-x">, summary com min-height 44px, print.css abre todos; (4) dentro de cada details, conteúdo em <div hidden="until-found"> com listener de beforematch que abre o details pai (proibido display:none); (5) texto de capacidade "este navegador pesquisa dentro do fechado: sim/não". Teto de dois níveis. Aceite: camada 1 cabe em 390x844 sem rolar.
```

Movimento sem biblioteca:

```
Movimento para a página /roadmap, sem biblioteca: estado base visível (opacity:1; transform:none), nada nasce com opacity:0; tudo dentro de @supports (animation-timeline: view()). (1) Cartões: animation: entrar linear both; animation-timeline: view() DEPOIS do shorthand; animation-range: entry 0% entry 40%. (2) Painel: transition de opacity .22s, transform .22s, display .22s allow-discrete e overlay .22s allow-discrete, com @starting-style. (3) Dobra "mostrar mais": interpolate-size: allow-keywords, transição em block-size (nunca height, width, top, left ou margin), overflow: clip, abertura seca como reserva. (4) Painel de capacidade com CSS.supports para view(), allow-discrete, @starting-style e interpolate-size. Proibido loop infinito e transition: all. Aceite: CLS 0 e nada acima de 500 ms.
```

Glossário em hover card e gaveta:

```
Glossário em hover card e dicas ancoradas para /roadmap: (1) liste os termos técnicos com definição de até 2 frases e mostre antes; (2) cada termo vira <button class="termo" popovertarget="def-x" style="anchor-name:--x"> e a definição vira <div id="def-x" popover style="position-anchor:--x">; (3) position-area: block-end; position-try-fallbacks: flip-block, flip-inline; reserva em JS por getBoundingClientRect se !CSS.supports("anchor-name: --x"); (4) gaveta de filtros em <dialog> com showModal(), foco no primeiro controle, foco devolvido ao gatilho e popstate fechando. Proibido: abbr title e z-index acima de 10.
```

Tabela longa:

```
Equipe cada <table> com mais de 12 linhas na página /roadmap: (1) <caption>, th scope="col" e data-rotulo="Nome da coluna" em cada td; (2) linhas além da 12ª com data-extra, escondidas por CSS, e botão "Mostrar todas as N linhas" que alterna data-tudo; (3) contêiner com max-height 380px, overflow auto, tabindex="0", role="region", thead th e primeira coluna com position: sticky; (4) busca com <mark>, que abre todas as linhas quando há filtro, e contador; (5) até 600px: thead escondido, tr e td em display:block, td em grid com ::before { content: attr(data-rotulo) }; (6) botão "Copiar CSV" das linhas visíveis, separador ";", retorno em menos de 2 s. Proibido virtualizar abaixo de 300 linhas. Aceite: 390px sem overflow e a busca acha a linha 25.
```

Trilhas por papel e primeiro acesso:

```
Trilhas por papel para /roadmap: (1) gere trilhas.json { "id": { "papeis": ["gestor","analista","dev"], "min": palavras/200 } } e mostre antes de aplicar; (2) barra fixa com botões aria-pressed (Tudo, Quem decide, Quem analisa, Quem constrói), escolha em localStorage; (3) seções fora da trilha com data-fora="1", opacity .45, no DOM e no Ctrl+F, e o sumário mostra "N seções, cerca de M minutos (a 200 palavras/min)"; (4) evento roadmap_trilha com o papel. Proibido display:none nas seções fora da trilha. Aceite: troca em menos de 100 ms e escolha sobrevive ao reload.

Primeiro acesso para /roadmap: (1) tour de no máximo 3 passos, só sobre orientação (sumário, busca, trilha); (2) balão <div popover="manual" role="dialog"> ancorado por anchor-name, reserva por getBoundingClientRect, botões Próximo e Sair, alvo com outline tracejado, balão nunca cobre o alvo; (3) lista "Primeiros cinco lugares para ir" com checkbox, localStorage e medidor com transform: scaleX, que some ao completar; (4) parágrafo "Como usar esta seção" nas seções com tabela ou filtro; (5) eventos tour_inicio, tour_passo (n) e tour_fim. Proibido biblioteca de tour, escurecer a página e mais de 3 passos. Aceite: tour em menos de 30 s e sem reaparecer após o reload.
```

Medição:

```
Medição da navegação de /roadmap: (1) árvore de seções em texto mais 10 tarefas "onde você acharia X" com a resposta certa, meta de primeiro clique certo em mais de 8 a cada 10; (2) um único medir(nome, params) que chama gtag("event", nome, params) se existir, com nav_sumario {secao}, nav_paleta {item, tipo}, nav_camada {nivel}, nav_trilha {papel}, nav_tabela {tabela, acao}, nav_tour {passo}; (3) script que lê o CSV exportado do GA4 e lista seções por uso, as nunca abertas primeiro; (4) releituras em D+7 e D+14. Proibido parâmetro com dado pessoal e chamar clique de conversão.
```

Extensão exuberante do mega menu:

```
Refaça o mega menu com três colunas, ícone e linha de resumo por item, painel ancorado com anchor-name e position-try-fallbacks, entrada por @starting-style em 260 a 320 ms com mola linear() e atraso de hover de 300 ms. Navegação principal em <nav> com links; painel por popover. Mostre a tabela de suporte e a reserva sem âncora.
```

## Anti-padrões

- Hambúrguer escondendo a navegação no desktop; ação frequente só dentro da gaveta.
- Rótulo genérico ("Saiba mais", "Continuar", "Enviar").
- Hover de mega menu sem atraso, ou com atraso que não cancela o agendamento anterior.
- `role="menu"` numa lista de links; menu de ação feito com `div` e `onClick`.
- Aba para conteúdo que a pessoa precisa comparar; aba que não escreve o estado na URL; aba com ativação ao focar quando o painel vem da rede.
- Rolagem infinita fora de feed homogêneo; carregar mais sem URL paginada por baixo; todas as páginas apontando `canonical` para a página 1; `rel=next/prev` como única ligação entre páginas.
- Voltar do detalhe devolvendo a lista ao topo; restaurar rolagem antes de repovoar os itens.
- Gaveta que só esconde o painel e deixa a entrada no histórico (parada vazia); `history.back()` indiscriminado; `pushState` que sobrescreve o `history.state` do roteador; `pushState` a cada tecla da busca.
- Resposta antiga de busca vencendo a mais nova; falha de rede que limpa o campo.
- Animação de menu com mais de 400 ms, com ultrapassagem em controle de uso repetido, ou animando `height`, `top` e `margin`; primeira abertura sem animar por falta de reflow.
- `scroll-behavior: smooth` no `html`; `animation` escrito depois de `animation-timeline`; elemento nascendo com `opacity: 0` que apaga o conteúdo sem suporte.
- Sanfona dentro de sanfona (a dois cliques do texto); `display: none` em bloco que deveria ter `hidden="until-found"`.
- `abbr title` como glossário; tooltip que some quando o ponteiro vai até ela; `z-index` acima de 10 para brigar com overlay.
- Virtualizar tabela de 30 linhas; tabela longa sem cabeçalho preso; busca que não abre as linhas cortadas.
- Seção fora da trilha removida com `display: none`.
- Tour de oito passos escurecendo a página; biblioteca de tour para três passos.
- Atalho de teclado sem botão visível (destino da paleta do GitHub em 2025).
- Medir clique e chamar de conversão; parâmetro de evento com dado pessoal.

## Referências

- https://www.nngroup.com/articles/hamburger-menus/
- https://www.nngroup.com/articles/tabs-used-right/
- https://www.nngroup.com/articles/infinite-scrolling-tips/
- https://baymard.com/blog/dropdown-menu-flickering-issue
- https://baymard.com/blog/ecommerce-navigation-best-practice
- https://baymard.com/blog/number-of-items-loaded-by-default
- https://baymard.com/blog/product-finding-2024-launch
- https://baymard.com/blog/return-same-place
- https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading
- https://blog.cloudflare.com/ai-search-crawl-refer-ratio-on-radar/
- https://tanstack.com/blog/announcing-tanstack-table-v9
- https://web.dev/articles/inp
- https://webstatus.dev/
- https://www.w3.org/WAI/ARIA/apg/patterns/feed/
- https://developer.apple.com/design/human-interface-guidelines/buttons
- https://m3.material.io/foundations/designing/structure
- https://annnimate.com/
