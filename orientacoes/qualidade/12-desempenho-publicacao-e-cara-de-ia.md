# Desempenho, publicação e cara de IA

Fonte: curso Frontends com Vibecoding, capítulos 23, 24 e 25 (revisão de 26/10/2026).

## Essência

Desempenho é um orçamento escrito antes da primeira tela: LCP, CLS e INP no percentil 75, imagem com teto de 150 KB no tamanho exibido, uma fonte variável hospedada no próprio site, tempo de servidor acompanhado por rota. Cada linha do orçamento vira reprovação automática na esteira; sem a linha escrita, o teto é opinião. Visual exuberante (WebGL, vídeo, animação com assinatura, painéis densos) cabe dentro do orçamento quando cada peça pesada é carregada sob demanda e tem plano B.

A modernização de um site existente sai em cinco ondas com portão entre elas: onda zero fixa o orçamento, depois diagnóstico (só mede), UX e navegação, sistema visual, movimento e 3D, desempenho e deploy. Cada onda cuida de uma camada; o portão é o comando `verify` encadeado com `&&` (tipos, lint, testes) mais build e Lighthouse CI; a reversão para a publicação anterior é testada antes de precisar.

O projeto final sai em três pedidos: plano de tokens sem código, revisão do plano contra o briefing com o teste do prompt vizinho, e construção com autocrítica. A cara de IA é medida em sete dimensões (cor, tipografia, espaçamento, layout, componentes, decoração, conteúdo), com evidência por captura, e cada defeito do checklist tem um antídoto nomeado que vai direto para o pedido ao agente.

## Regras de construção

### Orçamento de desempenho e Core Web Vitals

1. O orçamento entra no primeiro sprint (ciclo de 1 a 2 semanas), antes de qualquer tela. Produto visual sem orçamento degrada em silêncio: cada componente soma alguns kB, ninguém mede, meses depois o site está lento sem culpado.
2. LCP (quando o maior bloco da tela aparece): 2,5 s ou menos, limiar incluído. Vilão típico: imagem grande no topo.
3. CLS (quanto a página pula sozinha): 0,1 ou menos. Vilão: imagem ou anúncio sem altura reservada. Defina `width` e `height` (ou `aspect-ratio`) de toda imagem e contêiner de gráfico.
4. INP (tempo entre toque e resposta): 200 ms ou menos. Vilão: rotina longa de JavaScript. Correção na raiz com `scheduler.yield()` para quebrar tarefas longas.
5. Os três valem pelo percentil 75 das visitas, separados entre celular e computador. A média esconde o celular antigo na rua. Quem fica exatamente no número está na faixa boa.
6. Lighthouse (laboratório) serve de diagnóstico, nunca de nota final, e não mede INP de visita real. Rode em modo celular com rede simulada, repita 3 vezes e compare os diagnósticos, não a nota redonda. Search Console lê dados de campo numa janela móvel de 28 dias e só aprova com os três sinais na faixa boa.
7. Lighthouse CI roda a cada publicação e reprova o envio que estoura o alvo. A biblioteca `web-vitals` mede os três sinais no aparelho do visitante e envia ao painel.
8. Imagem: teto de 150 KB no tamanho em que aparece, AVIF antes de WebP antes de formato legado, conversão no build com Sharp ou Squoosh, SVG minificado com SVGO preservando o `viewBox`. Manifesto JSON de variantes (formato, largura, altura, bytes); `<picture>` declara AVIF e WebP; `sizes` informa o espaço ocupado e o navegador multiplica pela densidade do aparelho. Exemplo do curso: JPEG de 1920 px vira variantes de 480, 960 e 1440 px, cada uma medida contra 150 KB.
9. Fonte variável é o piso: um arquivo só substitui de 6 a 12 arquivos estáticos. Hospede no próprio site (Fontsource com subsetting, o recorte dos caracteres usados), `font-display: swap`, preload do peso do H1. Fonte remota do Google em documento confidencial avisa um terceiro a cada abertura (sentença de Munique tratou o envio do IP como vazamento de dado pessoal).
10. Profiling (gravação de onde o navegador gasta cada milissegundo) aponta a rotina longa por trás do INP; OpenTelemetry (padrão aberto de métricas, traces e logs) mostra a lentidão do lado do servidor. Sem os dois, o Lighthouse diz que está lento e ninguém sabe onde.
11. Seis tetos viram reprovação automática no Lighthouse CI: LCP, CLS, INP, imagem, fonte, servidor (tempo de resposta por rota).
12. Cardápio publicado direto da câmera (8 megapixels) vira sozinho o maior contribuinte do LCP. Corrija convertendo para AVIF e redimensionando, sem trocar de fornecedor.
13. Exuberância dentro do orçamento: anime só `transform` e `opacity` (compositor, 60 fps); WebGL e 3D com carregamento sob demanda (`lazy`) e fallback 2D; hero com vídeo ou Canvas leve antes de WebGL quando entregam a mesma sensação; `will-change` com parcimônia; alvo de LCP abaixo de 2,5 s mesmo com hero imersiva.
14. Segurança técnica mínima que cabe no código da tela: chave de API nunca em variável `NEXT_PUBLIC_*` (o componente chama uma rota do servidor, como `/api/clima`, e o servidor usa a chave); sessão em cookie `httpOnly`; HTML de terceiro ou saída de modelo passa por DOMPurify (navegador) ou sanitize-html (servidor) na gravação; permissão conferida dentro da função que lê o banco (trocar o id na URL não pode abrir dado alheio); `npm audit` limpo de alta e crítica antes de publicar.

### Esteira e portões (capítulo 24)

15. Comando `verify` encadeado com `&&`: `tsc --noEmit && biome check && vitest run`. Meta de 10 segundos; portão lento é portão pulado na sexta-feira. O primeiro que falha impede os seguintes.
16. Sequência local: `git checkout -b feat/...`, `npm run verify`, `npm run build`, `git add` só dos arquivos intencionais, `git commit`, `git push`. Na esteira: `npm ci`, `npm run verify`, `npm run build`, `npx lhci autorun`.
17. GitHub Actions: `pull_request` e `push` na main; `concurrency` com `cancel-in-progress`; `setup-node` com `lts/*` e cache de npm (Node 20 chegou ao fim de vida em 30/04/2026); job de deploy com `needs` do CI, só na main, token em `${{ secrets.VERCEL_TOKEN }}`; source maps enviados ao Sentry (`SENTRY_AUTH_TOKEN`) e nunca publicados no site.
18. Portão só protege quando bloqueia: ligue a proteção do ramo principal. Fixe a versão do Chromium da esteira (atualização de motor muda paginação e fonte). Dispare PDF ou captura só após marcador de estado estável, nunca no evento de carregamento.
19. Chave que autoriza publicar nunca entra no repositório; commit que a vazou exige trocar a chave no provedor (o histórico a preserva).
20. Reversão: Vercel Instant Rollback aponta os domínios para uma publicação anterior elegível. Antes de contar com ela, confira compatibilidade com banco, arquivos, serviços externos e configuração (voltar código não desfaz mudança de banco). Registre a publicação escolhida e teste a página servida depois.
21. Teste por fronteira da dúvida: função (Vitest), componente (Testing Library, achando por rótulo e papel), navegador (Playwright, fluxo inteiro), pessoa (revisão manual). Espere por condição da tela, nunca por tempo fixo; quando falhar, abra o rastro e a captura antes de aumentar a espera.
22. Último portão: o agente testa a tela como usuário com a skill `webapp-testing` (Playwright em Python): sobe o servidor com `with_server.py` (rode `--help` antes, trate scripts como caixa-preta), navega, espera `networkidle`, só então tira print ou inspeciona o DOM e escolhe os seletores. Chromium sempre sem janela, navegador fechado no fim, viewport 390 x 844 no celular.
23. Lighthouse e o painel do Chrome medem LCP, INP e CLS com o mesmo motor; rode antes e depois de cada onda de visual e compare os três números.

### Modernização em cinco ondas

24. Onda zero fixa o orçamento (peso e tempo), o profiling e o OpenTelemetry antes de qualquer mudança. Sem ela, a onda cinco chega sem saber se o site ficou mais rápido ou apenas diferente. O portão de cada onda compara o número medido com o teto da onda zero.
25. Ordem fixa: onda 1 diagnóstico e mapa (100% somente leitura, nenhum arquivo muda, saída é um relatório com 3 números de partida e backlog priorizado); onda 2 UX e navegação; onda 3 sistema visual e identidade; onda 4 movimento, 3D e microinterações; onda 5 desempenho e deploy. Cada onda fecha antes de a seguinte começar; aprovação humana entre uma e outra.
26. Uma onda cuida de uma camada. Atacar frentes juntas produz, semanas depois, a mesma lista de problemas com coisas quebradas em cima. Onda 2 não mexe em cor nem tipografia (senão repinta duas vezes).
27. Dentro de uma onda, vários subagentes em paralelo com escopo disjunto (lista de arquivos exclusiva de um agente). Pasta de trabalho separada por agente com `git worktree`, um ramo por agente, incorporação de um ramo por vez. Dois agentes citando o mesmo arquivo significa recorte mal feito. Quem precisa de algo fora do escopo relata, não edita.
28. Onda 1 despacha 4 agentes: STACK (linguagem, framework, bundler, versões, modo de render SSG/SSR/CSR/ilhas, legado), PERFORMANCE (CWV no p75 e 5 maiores ofensores com número), DESIGN (tokens e componentes nos dois temas, hardcode, duplicação), FLUXOS (rotas, estados ausentes, CTAs genéricos). Relatório separa fato medido de inferência; tabela de achados com severidade (alta, média, baixa), esforço (P, M, G) e impacto.
29. Onda 2: 4 agentes (SCENT/MICROCOPY, FLUXOS/IA, ESTADOS, NAVEGAÇÃO). Rótulo descreve ação e destino ("Criar conta grátis", "Ver planos", "Baixar PDF"), nunca "Saiba mais" ou "Enviar". Navegação de site usa `<nav>` com links (`role="menu"` só para menu de ação); drawer no secundário do mobile; bottom nav de 3 a 5 itens na zona do polegar; paleta de comandos Ctrl/Cmd K; breadcrumbs em hierarquia profunda; alvo de toque de 44 px; item ativo marcado por cor e forma.
30. Onda 3: 5 agentes (TOKENS, ÍCONES, TIPOGRAFIA, ILUSTRAÇÃO, IMAGEM). Tokens em OKLCH com escala por luminosidade, par semântico sucesso e erro, tema escuro real por `[data-theme=dark]` reatribuindo superfície e texto, nada de hex solto. Ícones com mesmo tamanho e `strokeWidth` (Lucide), emoji nunca como ícone. Tipografia variável self-host. SVG inline com `fill` próprio. Imagem AVIF e WebP com dimensões para CLS zero. É a onda de maior efeito por hora investida.
31. Onda 4: 5 agentes (NATIVO, MICROINTERAÇÃO, 3D, VETOR, PERFORMANCE-DE-ANIMAÇÃO). Reveal com CSS scroll-driven (`animation-timeline`) e View Transitions nativos; `opacity: 0` só dentro do keyframe com `animation-fill-mode: both` (estado base sempre visível, senão o conteúdo some da tela e do buscador); Motion (`motion/react`) com spring para movimento dirigido por input e easing curto para mudança de estado; 3D com React Three Fiber, Three.js e drei, com orçamento de polígonos, peso e fps, `lazy` e fallback 2D; Rive (state machines) ou Lottie/dotLottie; só `transform` e `opacity`. Cada animação tem função declarada.
32. Onda 5: 3 agentes (PERFORMANCE, GATES, DESCOBERTA). Alvos no p75: LCP 2,5 s ou menos, INP 200 ms ou menos, CLS 0,1 ou menos; correção na raiz (imagem com `fetchpriority` no hero, fonte, corte de JS, `scheduler.yield`); correção por tokens propagada aos irmãos; script `verify` mais Lighthouse CI com orçamento; JSON-LD da entidade, sitemap só com URLs 200 (canonical e `og:url` batendo, sem URL que faça 301) e IndexNow após o deploy. Rode os portões localmente antes do build na nuvem (FinOps).
33. Ao fim de cada onda entregue 4 itens: o que mudou e por quê, números antes e depois, arquivos tocados, o que fica para a próxima. Se o portão reprova, a onda volta e corrige; o programa pode parar no meio sem perder o entregue.
34. Matriz decisória, o cenário escolhe a stack de destino da onda de visual: board mensal fechado, HTML estático + D3 ou Observable Plot + CSS de impressão; investor update, Astro 7 + MDX + D3 ou ECharts + PDF via Playwright; marketing diário, React ou Vue + ECharts, Plotly ou ApexCharts 7 + APIs; growth self-service, Looker, Power BI ou Tableau embutido com camada narrativa; MMM e incrementalidade, Python ou R + Meridian ou Robyn + Plotly ou Vega + export HTML; geomarketing, deck.gl 9.3 + MapLibre v6 + Kepler.gl; SaaS B2B analytics, React ou Svelte + Cube + dbt + visx ou D3; relatório offline seguro, HTML único + DuckDB-Wasm ou SQLite Wasm; portal C-level recorrente, Next.js 16 ou Astro + camada semântica + autenticação e RLS; relatório de arquivamento, Typst 0.15 (PDF/A-2a); editor colaborativo de fluxograma, React ou Solid + JointJS ou GoJS + Konva ou PixiJS + Yjs + WASM cirúrgico; planilha embutida, Univer (ou Fortune-sheet em migração de Luckysheet). Site que atende dois cenários recebe duas ondas de visual, uma por stack.

### Projeto final em três pedidos

35. Antes do primeiro pedido, escreva a decisão que a tela ajuda a tomar (uma decisão por tela, no topo) e o briefing com conteúdo real: o que a tela faz, para quem, com que dados. Tela com conteúdo de mentira vira template.
36. Pedido 1 (plano compacto, sem código): cor com 4 a 6 hexadecimais nomeados, cada um um token; tipografia com 1 ou 2 famílias e o papel de cada; layout com o conceito numa frase, wireframe em texto e alinhamento; princípios (o que torna esta tela diferente de qualquer outra). Pedir o gráfico antes do plano obriga refazer, porque cor e grade mudam.
37. Pedido 2 (revisão contra o briefing): "um briefing parecido daria o mesmo plano?" O agente refaz o plano com um pedido semelhante; onde chega ao mesmo lugar, aquela parte é padrão em vez de escolha, e é trocada com explicação do que mudou. Se o seu briefing fixou o visual, ele vence; se deixou o eixo livre, a liberdade não pode ir para um padrão.
38. Pedido 3 (construção com autocrítica): ousadia num lugar só (um elemento memorável, o resto quieto, um enfeite a menos antes de entregar), responsivo até o celular, e captura de tela revisada quando o agente tem navegador. Sem captura possível, registre a revisão visual como pendente; não declare aprovação só pela leitura do código. A versão exuberante: um elemento hero com movimento de assinatura, números grandes, cor saturada, e o restante em densidade alta e silencioso.
39. Painel: fundação com as cores dos dois temas e a pergunta; cartões com tendência marcada por ícone e por palavra; gráfico com largura e altura definidas no contêiner (caixa de largura zero aparece em branco, sem erro) e cor própria em cada texto.
40. Dez perguntas de triagem antes de publicar, cada resposta aponta uma ferramenta: (1) busca do Google importa? HTML estático ou renderização no servidor; (2) poucos elementos ricos? SVG; (3) milhares de redesenhos por segundo? Canvas ou WebGL com camada de texto paralela; (4) editor com conectores entre caixas? JointJS ou GoJS; (5) dado em tempo real? começar em ECharts; (6) velocímetro com identidade própria? D3 sobre SVG; (7) servidor só empurra novidade? SSE; (8) cálculo pesado no navegador? WASM só nesse trecho; (9) quanto boilerplate de estado a equipe aceita? pouco, Zustand ou Pinia; auditoria, Redux Toolkit; (10) orçamento e medição já entraram? entram no primeiro sprint, antes de qualquer tela. A resposta que muda de ferramenta volta ao plano.

### Medir a cara de IA em sete dimensões

41. Revisão por evidência: guarde versão, briefing, dados de exemplo e capturas nos tamanhos combinados (390 px e largura de desktop, nos dois temas). Em cada dimensão registre elemento, problema, consequência e correção. Preferência (campo "prefiro outra fonte") e defeito (campo "texto cortado a 390 px") ficam em campos separados.
42. As sete dimensões, o que observar e o que pedir ao agente:
    1. **Cor**: cor diverge do token aprovado ou prejudica a leitura. Pedir: a primária pelo hexadecimal da marca e um acento com papel nomeado.
    2. **Tipografia**: fonte, tamanho ou peso não cumprem a hierarquia definida. Pedir: a fonte de letreiro no título, uma segunda no corpo e a escala escrita.
    3. **Espaçamento**: espaçamento não separa grupos nem destaca a tarefa principal. Pedir: a escala de espaçamento do sistema de design, com a seção principal mais larga.
    4. **Layout**: a ordem das seções não acompanha a decisão do leitor. Pedir: a ordem que a tarefa do leitor dita; cortar a seção sem tarefa.
    5. **Componentes**: estados e comportamento do componente não foram conferidos. Pedir: componente adaptado aos tokens da marca; cartão só onde há item repetido.
    6. **Decoração**: efeito visual compete com a informação. Pedir: tirar um acessório por rodada e gastar o movimento numa única assinatura.
    7. **Conteúdo**: texto genérico, sem dado verificável ou ação clara. Pedir: texto com o vocabulário do ramo e as quatro frases proibidas pelo nome.
43. Comece pela tarefa principal (a pessoa entende o que fazer? título e botão ajudam?) e só depois avalie aparência. Paleta comum pode estar correta para a marca; composição original pode continuar ilegível.
44. Cinco sinais de tela gerada por padrão (nenhum é proibido; todos são padrão em vez de escolha): (a) fundo creme perto de `#F4F1EA`, serifa alta e acento terracota perto de `#D97757`; (b) quase-preto com um único acento ácido ou vermelhão; (c) broadsheet com fios finos, canto reto e colunas densas de jornal; (d) kit de cartões SaaS com mesmo raio, mesma sombra cinza e lavagem de gradiente em tudo; (e) chrome de template: eyebrow em caixa alta, ponto médio entre metadados, seta no botão, monoespaçada nos rótulos e cinza-escuro no lugar do preto. Confira procurando os cinco sinais na tela e os dois hexadecimais no código.
45. Laço de avaliação em 4 passos (Vercel, 31/08/2026): cenário fixo (7 cenários congelados com o mesmo pedido, mesmos dados falsos, mesma janela; no projeto próprio, 3 telas com pedido e dados guardados em arquivo); gerar a cada mudança do `design.md` (a Vercel roda em Claude Opus 4.8 e em Codex com GPT-5.5); julgar (pessoas julgam hierarquia, composição e tarefa; checagens determinísticas pegam falha mecânica, como tabela que ignora a largura) e medir; corrigir no lugar mais estreito: julgamento vira prosa no `design.md`, mecânica repetível vira CSS, o que dá para checar vira teste, pedido novo vira cenário novo. O `design.md` nomeia os padrões gerados que a empresa nunca quer ver, porque o nome faz o agente reconhecê-los. Mude uma condição por vez; guarde todas as tentativas, inclusive as que falharam.
46. Cor conferida na página renderizada, depois da cascata (a soma das regras de estilo aplicadas), nos dois temas: texto cinza que some no escuro é defeito visual e se corrige no token. Gere e depois verifique, nessa ordem.
47. Vocabulário de componentes executivos para o agente reconhecer: `kpi-card`, `variance-table`, `risk-matrix`, `waterfall-bridge`, `decision-card`, `confidence-badge`, `methodology-note`.

### Estados que a tela precisa mostrar

Uma captura em repouso perde metade da exuberância: a tela só mostra o que tem quando a pessoa passa o ponteiro, abre o menu, foca um campo, troca o tema ou abre um modal. No diagnóstico, `captureStates` (adaptador do site) provoca cada estado na página já aberta, mede com o mesmo `MEDIR` do repouso e tira uma captura só do viewport; `scoreStates` compara cada estado com o repouso e `mergeStatesIntoMetrics` soma o que apareceu aos eixos `movimento` e `profundidade` antes de `auditRenderedExuberance`. Estado ausente (página sem cartão, sem gatilho de modal) não é defeito e não gera sugestão. Teto de 6 s por página, com `duracaoMs` e os estados pulados no registro.

| Estado | Como a captura provoca | O que deve mudar na tela | Como `scoreStates` mede |
|---|---|---|---|
| Hover no botão primário e no cartão | ponteiro parado 400 ms sobre o primeiro visível | cor viva nova, sombra colorida, leve escala ou translate, com transição de 200 a 300 ms | `deltaCor` (croma OKLab da cor que apareceu), `deltaProfundidade` (sombra, vidro ou 3D a mais), `animou` (transição em curso ou transform novo) |
| Menu aberto em 390 px | clique em `button[aria-expanded]`, `.menu-toggle`, hambúrguer ou `summary` | gaveta entra com mola, fundo em vidro, itens em escala grande | `detalhes.aberto` (mais links visíveis ou `aria-expanded`), `deltaEscala` (maior fonte), `animou` |
| Foco no primeiro campo ou botão | `focus()` | anel na cor de acento com brilho, nunca o azul padrão do navegador | `coresNovas` e `deltaProfundidade` |
| Tema escuro | `prefers-color-scheme: dark` e `data-theme="dark"` quando o atributo existir | superfície, texto e acento reatribuídos em tokens OKLCH | `detalhes.mudou` (fundo do `body` antes e depois) |
| Modal | clique em `[data-modal]` ou `[aria-haspopup=dialog]` | `dialog` com fundo desfocado, entrada com mola e sombra profunda | `detalhes.aberto`, `deltaProfundidade`, `animou` |

O resumo traz `reagemAoPonteiro` (0 a 2), `menuAbre`, `temaEscuro`, `modalAbre`, `focoVisivel` e `sugestoes[]` no tom do repositório ("o botão não reage ao ponteiro: mola em transform e sombra colorida no hover"; "o cartão reage ao ponteiro só em cinza: cor viva da paleta e sombra colorida no hover"). Na soma dos eixos, cada hover que reage vale uma animação a mais no `movimento`, cada estado com transição em curso vale outra, e sombra, vidro ou 3D que aparecem entram na `profundidade` com o mesmo peso do repouso (1, 2 e 2).

Antes de qualquer medida, `scrollToEnd` rola a página inteira em passos de uma tela (300 ms por passo, teto de 4 s) e volta ao topo, para que imagens `loading="lazy"` e animações guiadas por rolagem (`animation-timeline: view()`) já existam quando `MEDIR` conta `imagensCarregadas` e `alturaPagina`. O registro da página guarda `rolagem: { passos, alturaFinal, duracaoMs, completa }`.

### Checklist de defeito com antídoto nomeado

48. Marque a linha pelo sintoma; o antídoto é o pedido ao agente (tabela completa na seção Receitas). Famílias: código, painel e métrica, gráfico, marketing report, texto e tabela, tema, estilo, tempo real e documento, navegação.
49. Veracode (jul/2025, mais de 100 modelos): código gerado traz falha do OWASP Top 10 em 45% dos casos; XSS passa de 85% de falha. Todo trecho que injeta conteúdo dinâmico entra em revisão manual. Código gerado compila e roda em mais de 95% dos casos, com aprovação de segurança de 55%; modelo mais novo melhora sintaxe, não segurança.
50. Contraprova da entrega boa: painel de decisão para conselho (narrativa, materialidade, risco, recomendação) e painel de crescimento para marketing, nunca a mesma tela; fonte, definição, data e dono de cada número a dois cliques; barra com meta em vez de velocímetro; cascata para variação de margem ou receita; small multiples e tabela de variância; HTML e CSS puros para conselho, ECharts ou D3 no painel, JointJS ou GoJS no editor de fluxo; lógica da métrica em código versionado (Cube ou dbt); Canvas e WebGL com camada de texto paralela; WASM só como acelerador pontual.

## Stack e bibliotecas

| Pacote npm ou serviço | Versão e data citadas | Para que serve | Quando usar |
|---|---|---|---|
| `vite` + Rolldown | Vite 8, Rolldown 1.0 (estável desde mar e mai/2026); 8.2.2 de 20/08/2026 | Empacotador de motor único em Rust; cerca de 25x mais rápido em 19 mil módulos, 2 a 5x em projeto pequeno | Projeto novo ou Vite antigo |
| `next` (Turbopack) | Next.js 16 (21/10/2025); 16.3.4 de 31/08/2026, cache de build desde a 16.3 | Turbopack padrão | Quem já está no Next.js 16 |
| `@rspack/core` | Rspack 2.2 | Compatível com configuração webpack | Projeto webpack grande |
| `@biomejs/biome` | Biome 2.3+ (mais de 423 regras) | Lint e formatação no lugar de ESLint e Prettier | Todo projeto novo |
| `lightningcss` | set/2026 | Compila e minifica CSS fora do Tailwind | CSS próprio |
| `storybook` | Storybook 10 (só ESM, 29% menor) | Catálogo de componentes e teste visual | Componente repetido em várias telas |
| `vitest` | set/2026 | Testes de unidade; runner do `verify` | Todo projeto |
| `@playwright/test` | set/2026 | Ponta a ponta e captura entre propostas; Chromium fixo em CI | Fluxo com clique, formulário, gráfico |
| `@lhci/cli` | set/2026 | Orçamento de peso e tempo | Bloqueia publicação |
| `web-vitals` | set/2026 | LCP, CLS, INP no aparelho real | Painel de campo |
| `msw` | set/2026 | Simula a rede em teste | Tela com dado assíncrono |
| `@testing-library/react`, `@testing-library/user-event` | set/2026 | Teste por rótulo e papel | Componente |
| `sharp` | 0.35.4 (22/09/2026), Node 20.9+ | Variantes AVIF e WebP no build | Todo projeto com imagem própria |
| `svgo` | 4.1.0 (24/08/2026) | SVG limpo, `viewBox` preservado | Todo SVG exportado |
| `@fontsource-variable/*` | set/2026 | Fonte variável hospedada, subsetting | Padrão tipográfico |
| `@opentelemetry/api` | set/2026 | Métricas, traces e logs de servidor | Orçamento de servidor |
| `dompurify`, `sanitize-html` | set/2026 | Sanitização de HTML de terceiro e de saída de modelo | Antes de qualquer HTML cru na tela |
| `astro` | Astro 7 (08/09/2026); Astro 6 com CSP embutida | Site estático e investor update | Cenário da matriz |
| `d3`, `@observablehq/plot`, `echarts`, `apexcharts` | ApexCharts 7 | Gráficos por cenário | Matriz decisória |
| `deck.gl`, `maplibre-gl` | deck.gl 9.3, MapLibre v6 | Geomarketing | Cenário da matriz |
| `@react-three/fiber`, `three`, `@react-three/drei` | set/2026 | 3D leve com orçamento e fallback 2D | Onda 4, hero e produto |
| `motion` | `motion/react` | Microinteração, `AnimatePresence`, gestos | Onda 4 |
| `@rive-app/react-canvas`, `lottie-react` | set/2026 | Vetor animado com estado | Mascote, ícone animado |
| Typst | 0.15 | PDF/A-2a, fonte embarcada | Relatório de arquivamento |
| GitHub Actions, Vercel Instant Rollback | set/2026 | Esteira e reversão | Publicação |

## Receitas

Script `verify` e orçamento no `package.json`.

```json
{
  "scripts": {
    "verify": "tsc --noEmit && biome check . && vitest run",
    "build": "vite build",
    "ci": "npm ci && npm run verify && npm run build && npx lhci autorun"
  }
}
```

Esteira do GitHub Actions com portão e deploy condicionado ao CI.

```yaml
name: ci
on: { pull_request: {}, push: { branches: [main] } }
concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }
jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: lts/*, cache: npm }
      - run: npm ci
      - run: npm run verify
      - run: npm run build
      - run: npx lhci autorun   # LCP < 2,5 s reprova o job
  deploy:
    needs: ci
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npx vercel deploy --prod --token=${{ secrets.VERCEL_TOKEN }}
```

Orçamento do Lighthouse CI como reprovação automática.

```json
{ "ci": { "assert": { "assertions": {
  "largest-contentful-paint": ["error", { "maxNumericValue": 2500 }],
  "cumulative-layout-shift":  ["error", { "maxNumericValue": 0.1 }],
  "interaction-to-next-paint": ["error", { "maxNumericValue": 200 }]
} } } }
```

Imagem responsiva com AVIF, WebP e reserva JPEG.

```html
<picture>
  <source type="image/avif" srcset="hero-480.avif 480w, hero-960.avif 960w, hero-1440.avif 1440w" sizes="(min-width: 960px) 960px, 100vw">
  <source type="image/webp" srcset="hero-480.webp 480w, hero-960.webp 960w, hero-1440.webp 1440w" sizes="(min-width: 960px) 960px, 100vw">
  <img src="hero-960.jpg" width="1440" height="810" fetchpriority="high" alt="Abertura do curso">
</picture>
```

Medir os três sinais no aparelho do visitante.

```js
import { onLCP, onCLS, onINP } from "web-vitals";
const enviar = (m) => navigator.sendBeacon("/vitals", JSON.stringify({ n: m.name, v: m.value, id: m.id }));
onLCP(enviar); onCLS(enviar); onINP(enviar);
```

Quebrar tarefa longa para o INP.

```js
async function processar(itens) {
  for (const item of itens) {
    trabalhar(item);
    if ("scheduler" in window && scheduler.yield) await scheduler.yield();
  }
}
```

Reveal com CSS scroll-driven e estado base visível (onda 4).

```css
@keyframes revelar { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
.revelar { animation: revelar both linear; animation-timeline: view(); animation-range: entry 0% cover 30%; }
```

Roteiro Playwright para o agente testar a tela como usuário.

```python
# python scripts/with_server.py --server "npm run dev" --port 5173 -- python testar_frete.py
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    navegador = p.chromium.launch(headless=True)
    pagina = navegador.new_page(viewport={"width": 390, "height": 844})
    pagina.goto("http://localhost:5173/carrinho")
    pagina.wait_for_load_state("networkidle")          # só agora olhe o DOM
    pagina.screenshot(path="carrinho-antes.png", full_page=True)
    pagina.get_by_label("CEP").fill("01310-100")
    pagina.get_by_role("button", name="Calcular frete").click()
    pagina.wait_for_load_state("networkidle")
    valor = pagina.get_by_test_id("valor-frete").inner_text()
    assert valor.strip() != "", "a caixa do frete veio vazia"
    navegador.close()
```

Worktree por agente dentro de uma onda.

```bash
git worktree add ../site-onda3-tokens  -b onda3/tokens
git worktree add ../site-onda3-icones  -b onda3/icones
# cada agente edita só a própria lista de arquivos; incorpore um ramo por vez
```

Tabela do checklist por família (sintoma e antídoto).

| Família | Sintoma na tela | Antídoto que você pede |
|---|---|---|
| Código | Funcionou e ninguém explica por quê | Explicação de cada trecho não óbvio antes de aprovar |
| Código | Pacote importado que o npm não encontra | Confirmar cada dependência no registro, na versão citada |
| Código | Ordenar a lista move a marcação para outro item | Identificador do dado como `key`, no lugar da posição |
| Painel e métrica | 40 indicadores e nenhuma decisão | Uma pergunta por tela; cortar o número que não sustenta a decisão |
| Painel e métrica | Número sem fonte, meta, base ou dono; abrir em partes sem fim | Fonte, definição, data e dono a dois cliques; profundidade limitada |
| Gráfico | Velocímetro em tudo, pizza de muitas fatias, 3D de enfeite | Barra com meta, cascata para variação, tabela alternativa |
| Gráfico | Área em branco onde o gráfico deveria estar | Largura e altura definidas no contêiner antes de desenhar |
| Gráfico | SVG some no tema escuro | SVG inline com cor por variável do tema, em vez de `img` |
| Marketing report | Sem custo de aquisição, prazo de retorno, incrementalidade ou qualidade do funil | As quatro medidas e camada de narrativa sobre o BI embutido |
| Texto e tabela | Árvore em texto ou cerca de código quebrada no celular | Converter para `pre` ou tabela que rola dentro do bloco |
| Texto e tabela | Tabela estoura a tela abaixo de 390 px | Rolagem dentro do próprio bloco, testada a 390 px |
| Tema | Texto cinza que some no escuro | Cores que se adaptam ao tema e conferência visual nos dois |
| Estilo | Classe `bg-${cor}-500` montada na hora some no build | Nomes de classe completos no código, num mapa de variantes |
| Tempo real e documento | Tela congela quando o servidor acelera | Fila com limite de mensagens antes de desenhar |
| Tempo real e documento | PDF gerado na hora derruba o servidor | Fila assíncrona e navegador reutilizado |
| Tempo real e documento | Fonte do Google num documento confidencial | Fonte embutida no arquivo |
| Navegação | `role="menu"` numa navegação comum confunde o teclado | Lista de links em `nav`; `role="menu"` só em menu de ação |
| Navegação | Aba, filtro ou página somem ao recarregar | Estado no endereço da página |
| Navegação | Rolagem infinita sem rodapé nem paginação | Paginação ou botão de carregar mais |
| Navegação | Janela modal sem fechar tocável | Botão de fechar de 44 px e tecla Escape |

## Prompts prontos

Projeto final em três pedidos (cole um por vez).

```text
PEDIDO 1 (só plano, sem código). Painel que responde: "vou bater a meta do mês?". Decisão no topo, detalhe embaixo. Entregue: (a) cor com 4 a 6 hexadecimais nomeados, cada um um token, saturados, com dois temas; (b) tipografia com 1 ou 2 famílias, papel de cada e escala com salto dramático (display grande contra corpo pequeno); (c) layout em uma frase, wireframe em texto e alinhamento; (d) princípios: o que torna este painel diferente de qualquer outro. Use conteúdo real: [colar briefing e dados].

PEDIDO 2. Revise o plano contra o briefing. Refaça o plano a partir de um briefing parecido; onde chegar ao mesmo lugar, aquela parte é padrão: troque e diga o que mudou e por quê. Evite os cinco sinais de tela gerada (creme com terracota perto de #F4F1EA e #D97757; quase-preto com um acento ácido; broadsheet; kit de cartões SaaS; chrome de template).

PEDIDO 3. Construa segundo o plano revisado. Ousadia num lugar só: um elemento memorável com movimento de assinatura (transform e opacity), o resto denso e quieto, e retire um enfeite antes de entregar. Gráfico com largura e altura definidas no contêiner, cor por variável do tema. Responsivo a 390 px. Capture a tela (se não puder, registre a revisão visual como pendente), critique a própria entrega nas sete dimensões e passe as dez perguntas de triagem.
```

Auditoria de cara de IA em sete dimensões.

```text
Revise a tela renderizada [url] a 390 px e a 1440 px, nos dois temas. Para cada uma das sete dimensões (cor, tipografia, espaçamento, layout, componentes, decoração, conteúdo) registre elemento, problema, consequência e correção. Procure os cinco sinais de tela gerada e os hexadecimais #F4F1EA e #D97757 no código. Separe PREFERÊNCIA de DEFEITO em campos distintos. Confira a cor na página renderizada, nos dois temas. Aplique cada correção no lugar mais estreito: julgamento no design.md, mecânica no CSS, checagem em teste. Repita com o mesmo pedido, os mesmos dados e as mesmas larguras, e compare a mesma região.
```

Orçamento de desempenho e esteira.

```text
Gere o workflow de GitHub Actions para Vite 8 + React 19 + TypeScript: CI em pull_request e push na main; setup-node lts/* com cache npm; npm ci; script verify (tsc --noEmit && biome check && vitest run); npm run build; Lighthouse CI reprovando LCP > 2,5 s, CLS > 0,1 e INP > 200 ms; concurrency com cancel-in-progress; deploy na Vercel só na main com needs: ci e token em secrets.VERCEL_TOKEN; source maps ao Sentry sem publicar no site. Explique cada env, os secrets a cadastrar e como reverter com Instant Rollback conferindo banco e serviços externos. Imagens em AVIF abaixo de 150 KB no tamanho exibido e fonte variável hospedada com Fontsource.
```

Modernização em cinco ondas.

```text
Programa de modernização em 5 ondas para o projeto [repo ou url]. Você é o orquestrador. Onda zero: fixe orçamento (LCP 2,5 s, INP 200 ms, CLS 0,1, imagem 150 KB), profiling e OpenTelemetry. Onda 1 só mede (read-only, relatório com 3 números de partida e backlog). Ondas 2 a 5: UX e navegação; sistema visual (tokens OKLCH, ícones Lucide, fonte variável, SVG com fill próprio, AVIF); movimento e 3D (scroll-driven, View Transitions, Motion, React Three Fiber com orçamento e fallback, Rive); desempenho e deploy (CWV na raiz, verify, Lighthouse CI, JSON-LD, sitemap só com URLs 200, IndexNow). Subagentes em paralelo com escopo disjunto e git worktree por agente. Ao fim de cada onda: o que mudou, números antes e depois, arquivos tocados, o que fica. Espere meu OK para avançar.
```

## Anti-padrões

- Orçamento só em intenção ("deixe leve"): sem teto numérico escrito e sem reprovação automática, o agente não tem alvo e a regressão chega como reclamação.
- Foto de câmera de vários MB no topo; imagem e anúncio sem altura reservada; fonte remota; rotina longa de JavaScript sem `scheduler.yield`.
- Portão lento ou sem proteção do ramo: ou é pulado, ou só avisa. Chromium sem versão fixa na esteira; PDF ou captura disparados no evento de carregamento.
- Reversão contada como garantia sem conferir banco, arquivos e serviços externos.
- Atacar as cinco frentes ao mesmo tempo; mexer em cor na onda de UX; dois agentes no mesmo arquivo; onda seguinte iniciada sem o portão da anterior.
- Onda 4 com `opacity: 0` fora do keyframe (o conteúdo carrega e some); animar `width`, `height`, `top`, `left`.
- Pedir o gráfico antes do plano de tokens; aprovar a tela por leitura de código sem captura; ajustar o pedido a cada rodada (esconde se a melhora veio do sistema ou da sorte).
- Cara de IA: fundo creme com terracota, quase-preto com acento ácido, broadsheet, kit de cartões idênticos com mesma sombra cinza e degradê, chrome de template (eyebrow em caixa alta, ponto médio entre metadados, seta no botão, monoespaçada nos rótulos).
- Painel com 40 indicadores sem decisão, velocímetro em tudo, pizza de muitas fatias, 3D decorativo, número sem fonte, meta, base ou dono, drill-down infinito.
- Pacote inventado pelo agente; código aceito sem leitura; `key` pelo índice; HTML injetado sem sanitização; chave em `NEXT_PUBLIC_*`.

## Referências

- https://web.dev/articles/vitals-field-measurement-best-practices
- https://developer.chrome.com/docs/lighthouse/overview/
- https://sharp.pixelplumbing.com e https://svgo.dev
- https://github.com/cure53/DOMPurify
- https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components
- https://playwright.dev/docs/intro, https://testing-library.com/docs/, https://vitest.dev/guide/
- https://vercel.com/docs/instant-rollback
- https://vercel.com/blog/how-our-agents-build-on-brand-pages-with-design-md
- https://github.com/anthropics/skills/blob/41bbe19/skills/frontend-design/SKILL.md
- Veracode, GenAI Code Security Report (jul/2025) e Spring 2026 update; GitGuardian, State of Secrets Sprawl 2026 (28,65 milhões de segredos novos em 2025, 34% acima do ano anterior); Booplex, "What Is AI Design Slop?" (09/06/2026)
- Códigos do curso: do-prototipo-ao-deploy.txt, ondas-melhoria-agentes.txt, prompt-de-frontend.txt
