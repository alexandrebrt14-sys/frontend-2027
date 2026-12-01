# App instalável, apresentações e PDF

Fonte: curso Frontends com Vibecoding, capítulos 31 e 32 (revisão de 26/10/2026).

## Essência

Instalar o site como aplicativo e fazê-lo funcionar sem rede são duas conquistas separadas: o manifesto (cartão de identidade do site) coloca o atalho na tela do celular, e o service worker (porteiro entre a tela e a rede) guarda cópias e decide o que entregar quando o sinal cai. O cache resolve ler sem rede; gravar sem rede pede local-first, com o dado morando no aparelho (Dexie sobre IndexedDB para o caso comum) e subindo ao servidor quando o sinal volta. A estratégia de cache é escolhida por tipo de arquivo, e o arquivo é identificado pelo conteúdo, nunca pelo endereço. No documento, a ferramenta segue o destino: Slidev para deck com código ou hospedagem, Marp para deck que vira só arquivo, Astro para relatório e microsite, HTML puro com CSS de impressão para o que viaja por e-mail e abre daqui a anos. O texto-fonte único em git gera página, PDF e slide de uma correção só. PDF nunca é gerado dentro da requisição: entra numa fila e um trabalhador separado produz o arquivo.

## Regras de construção

### Aplicativo instalável e resiliente (capítulo 31)

1. Separe as duas entregas no pedido: (a) instalável (manifesto, ícones, `display: standalone`) e (b) funciona sem rede (service worker com cache e fallback). Pedir só uma e esperar as duas é o erro mais comum.
2. PWA exige HTTPS. Arquivo aberto do disco não conta como publicação e não registra service worker. O service worker funciona numa aba comum, sem instalar nada. Teste: visitar conectado, reabrir sem rede. Quem chega pela primeira vez já sem sinal vê vazio, porque nada foi guardado.
3. Loja de aplicativos só compensa em 1 de 2 gatilhos: o site precisa de câmera, sensores e biometria, ou a venda depende da vitrine da loja. Fora disso, instalar pela web mantém um código só para web, Android e iPhone e publica correção em segundos.
4. Instalação por sistema: no Chrome para Android o navegador oferece e o site monta o convite (`beforeinstallprompt`, guardado e disparado por botão próprio). No iPhone e iPad não há convite automático: a pessoa abre o menu de compartilhar e toca em Adicionar à Tela de Início, e o site ensina isso por escrito (dica exibida só no iOS).
5. Notificação no iPhone e no iPad só chega depois que a pessoa adicionou o app à Tela de Início. Quem depende de aviso de pedido pronto pede a instalação primeiro.
6. Manifesto (`public/manifest.webmanifest`): `name`, `short_name`, `display: standalone`, `theme_color` e `background_color` coerentes com o tema, ícones 192 e 512 mais um maskable 512.
7. Estratégia de cache por tipo de arquivo, nunca uma só para o site inteiro: imagens em stale-while-revalidate com teto de 60 entradas e 30 dias; rotas `/api/` em network-first com timeout de 3 s e fallback no cache; fontes e assets versionados em cache-first; precache do app shell mais `/offline.html` como fallback de navegação.
8. Regras de decisão: Cache First para o que é versionado (fontes, ícones); Network First só onde resposta antiga é aceitável; Stale-While-Revalidate para o resto, com validade explícita; NetworkOnly para autenticação, pagamento e resposta sensível, com a interface explicando a impossibilidade quando não há rede. Preço exibido a partir de cópia leva validade indicada e confirmação no servidor antes da compra.
9. Cache preso ao endereço é o segundo erro mais comum: a correção publicada mantém o endereço e o cliente segue vendo a tela de ontem. Identifique o arquivo pelo conteúdo (hash no nome, nome de cache versionado como `manual-v1`) e limpe caches velhos na ativação. Teste: publique uma correção pequena, recarregue no celular; texto antigo na tela significa cache preso ao endereço.
10. Registre o service worker só em produção e só se `'serviceWorker' in navigator`. Escopo conferido; `event.waitUntil` no `install` para esperar `caches.open` e `addAll`; no `fetch`, atenda só os pedidos previstos.
11. CSS de aplicativo (3 ajustes): `min-height: 100dvh` no lugar de `vh` (a barra de endereço faz o bloco estourar); `viewport-fit=cover` na meta de viewport primeiro e depois `max(16px, env(safe-area-inset-bottom))` no botão fixo (sem o primeiro passo o segundo devolve zero); `touch-action: pan-y` no carrossel e `overscroll-behavior: contain` na lista.
12. O botão cortado aparece no celular do cliente, nunca no seu: teste em aparelho real.
13. Cache resolve ver, local-first resolve gravar. Vendedor sem sinal mostra o catálogo de ontem com cache, mas só registra o pedido com local-first. A última caixa vendida duas vezes continua sendo regra de negócio no servidor.
14. Escolha da camada de dado local pelo critério: edição simultânea de texto ou quadro: Yjs (CRDT, estrutura que funde edições sem decidir quem venceu; cerca de 920 mil downloads semanais; motor de Notion, TipTap e BlockNote); auditoria de quem editou: Automerge (histórico estilo Git; documento grande carrega o histórico inteiro); tabelas com regra de conflito: ElectricSQL, Zero ou TinyBase (SQLite no aparelho com sincronização; filtro de permissão por usuário obrigatório); relatório offline leve: SQLite Wasm 3.53 (cerca de 400 KB gzip); Postgres real no navegador: PGlite 0.5.8 (cerca de 3,3 MB, só quando extensões e tipos justificam); análise colunar de milhões de linhas: DuckDB-Wasm (base 1.5.4, Arrow 17); protótipo: TanStack DB 0.6 (beta, nunca em produção).
15. Dexie.js é a camada padrão sobre o IndexedDB para o caso comum (rascunho, coleção maior que preferência). Declare a estrutura com versão (`db.version(1).stores({ notas: 'id,capitulo' })`), indexe todo campo de consulta (sem índice a consulta varre tudo), mudança de estrutura pede versão nova e às vezes migração. Dexie não sincroniza com servidor: deixe exportação e recuperação prontas quando o dado importa. Durabilidade muda com limpeza de dados e janela anônima.
16. `localStorage` só para preferência de perda barata (tema, último capítulo): leitura síncrona, sem volume, sempre em `try/catch`, valor validado (aceitar só `claro` ou `escuro`), falha de gravação não pode quebrar a tela. Nunca senha nem documento.
17. IndexedDB cru: `indexedDB.open('manual', 1)`, depósito criado em `onupgradeneeded`, transação `readwrite` para `put`, confirmação em `transaction.oncomplete`; trate `onerror`.
18. Yjs funde edições; transporte, login, gravação, regra de negócio e controle de acesso continuam por conta do projeto, e estado só na memória some ao fechar.
19. Critérios de aceite do pedido de PWA: instala no Android e no desktop; abre offline mostrando `/offline.html`; não serve cache velho após deploy; passa na auditoria PWA do Lighthouse; limitações do iOS apontadas pelo agente.

### Apresentações, relatórios e PDF (capítulo 32)

20. Um número corrigido uma vez sai certo na página, no PDF e no slide quando os três nascem do mesmo texto-fonte em git. A economia nasce da segunda correção em diante: para deck feito uma vez, quase não aparece; para material que volta todo mês, acumula.
21. Escolha pelo destino. Para deck com código rodando ou hospedado, use Slidev. Para deck que vira só arquivo (PDF ou PPTX), use Marp. Para relatório e microsite trimestral com fonte própria e publicação em Cloudflare Workers, use Astro 6 com MDX. Para relatório auditável ou board mensal que precisa abrir por duplo clique, entregue um HTML autocontido, com CSS de impressão e JavaScript clássico embutidos. Quando houver dependências, empacote o JavaScript como IIFE com esbuild e valide o arquivo por `file://`, com a rede desligada.

    Se o relatório alterna entre grafos conhecidos, calcule os layouts no build e incorpore o SVG ou as posições ao HTML. Quando novas entradas alterarem o grafo, use a [receita de ELK em Web Worker](../../bibliotecas/guia-bibliotecas-novas-20261201.md#19-elk-com-react-flow-elkjs-0122-e-xyflowreact-1212) com `Blob` e lista interativa de reserva.
22. Confira a versão corrente do Astro antes de instalar (o curso cita Astro 6 com MDX e uma release 7.3.2 de 08/09/2026 do repositório). Armadilha: framework inteiro para página que muda 4 vezes ao ano.
23. Exportação do Slidev: `npx slidev export` gera PDF com texto selecionável; `--format pptx` gera PPTX com os slides como imagem (texto deixa de ser selecionável); `npx slidev build` gera página hospedável na Vercel ou na Cloudflare. Quem precisa copiar texto recebe PDF.
24. Cada `---` separa um slide; comentário HTML vira nota do apresentador; layouts `two-cols`, `center`; destaque de linhas com `{1|2-3|all}`. Marp é Markdown puro com `marp: true` e não tem componentes nem interatividade.
25. Regras de projeção do curso: fundo sólido, nunca gradiente atrás do texto; corpo a partir de 24 px na tela e 36 px projetado; títulos de 48 a 72 px; uma ideia por slide; no máximo 5 tópicos; trecho de código com mais de 6 linhas vira 2 slides. Versão potente desta biblioteca: título de abertura de 96 a 160 px com contraste dramático contra o corpo, cor saturada em bloco sólido de grande área, número gigante com denominador e uma única imagem sangrando; a regra de fundo sólido sob texto continua, porque título sobre foto sem camada sólida some na projeção.
26. Board e painel de relatório: cartão e tabela de variação em HTML e CSS comuns vencem gráfico cheio de filtros. O leitor quer número, variação e origem do dado em 2 cliques. Painel denso com muitos números por tela cabe aqui, com os números de largura fixa alinhados.
27. Tipografia de relatório: `clamp(1.75rem, 1rem + 3vw, 3.5rem)` no título (cresce entre 28 e 56 px; no formato potente suba o teto); `font-variant-numeric: tabular-nums` na coluna de número; `text-wrap: balance` em título curto (suporte amplo) e `text-wrap: pretty` no corpo como bônus (suporte parcial; onde faltar, quebra normal).
28. Tema de cor e fonte pela skill `theme-factory` (10 temas com paleta e par de fontes): o agente mostra os temas num PDF, aplica o escolhido ou monta um novo a partir da descrição. O tema resolve cor e fonte; hierarquia, tom e o que fica fora do slide seguem o briefing.
29. E-mail é o documento mais hostil: Gmail, Outlook e modo escuro ignoram metade do CSS moderno. Plano B: tabela HTML, fonte do sistema, fundo sólido nos dois modos. React Email (produto próprio), MJML (agência multi-cliente, aguenta Outlook), Maizzle (quem já escreve Tailwind). Teste em Gmail e Outlook, claro e escuro.
30. Três provas distintas que um PDF pode entregar: arquivamento de longo prazo, fidelidade à tela e recibo simples de uma página. Decida qual antes de escolher a ferramenta, e junto decida se a fonte vai embarcada e se o navegador roda isolado.
31. Typst 0.15: compõe a página pelo texto e entrega PDF/A-2a (arquivamento, a fonte vai embarcada, abre daqui a 10 anos) com erro explícito quando o arquivo sai fora da norma; gráfico entra como imagem exportada; não copia a tela pixel a pixel.
32. Fidelidade à tela, com SVG ou Canvas: Playwright ou Puppeteer com Chromium fixado em versão na esteira (atualização de motor muda paginação e fonte sem avisar) e impressão disparada só após sinal explícito de página montada (o aviso padrão chega antes do gráfico). Gotenberg e IronPDF vendem o mesmo modelo por API, sem manter navegador no servidor.
33. HTML vindo de fora (enviado por cliente ou colado de outro sistema) em Python: WeasyPrint 69, versão obrigatória pela CVE-2026-49452; exporta com `--output-intent` e perfil ICC para gráfica. Editorial e PDF/A comercial: PrinceXML 16.2, PDFreactor (ECMAScript 2025 via GraalJS, ZUGFeRD) ou Antenna House, com suporte contratual; pague quando volume e prazo justificarem.
34. Paged.js (CSS Paged Media gratuito) serve a protótipo e a relatório ou livro curto com regras de página finas; o curso o classifica como sem prova para produção por transição de mantenedores e quebras anunciadas: troque antes de publicar. Cópia local do polyfill, `@page` A4 com caixa `@bottom-center` e `counter(page)`, espere a paginação terminar antes de imprimir, fonte e imagem disponíveis antes da diagramação.
35. Recibo de uma página no navegador: jsPDF 4.2.1 (corrige path traversal) e pdfMake 0.3.11 (`setUrlAccessPolicy()`): só as versões corrigidas. Relatório com norma volta ao Typst ou ao navegador com versão fixada.
36. Nunca gere PDF dentro da requisição de produção: o pedido entra numa fila e um trabalhador separado produz o arquivo; sobem mais trabalhadores quando a fila cresce e um conjunto de navegadores já abertos atende os pedidos em vez de abrir um por vez. O arquivo já está pronto quando o cliente clica. Roda o navegador isolado da rede interna e limpa o HTML recebido antes de imprimir.
37. Fonte do PDF hospedada no próprio servidor e embarcada. Buscar fonte no Google durante a geração entrega o endereço de rede de quem gera (sentença de Munique tratou como dado pessoal).
38. CSS de impressão. Dentro de `@media print`, esconda navegação e botões, remova posicionamento fixo e use a largura toda. Use `@page { size: A4; margin: 18mm; }`, `break-inside: avoid` em figuras pequenas e `thead` para repetir o cabeçalho de tabelas longas. Preserve fontes e legendas dos dados na impressão. `window.print()` abre a prévia. Blocos maiores que uma folha precisam de quebras próprias. Confira todas as páginas no navegador ou no gerador de PDF da entrega. Para o HTML local, abra a prévia A4 a partir de `file://`.
39. Skill `pdf` do repositório anthropics/skills (Python, source-available) para ler, preencher e montar PDF pelo agente: extrair a tabela do balancete antigo antes de compor o novo.

## Stack e bibliotecas

| Pacote ou ferramenta | Versão e data citadas | Para que serve | Quando usar |
| --- | --- | --- | --- |
| `workbox` | estratégias oficiais, consulta de 26/10/2026; presente em 54% dos sites mobile | service worker com Cache First, Network First, Stale-While-Revalidate | site que abre sem rede |
| `dexie` | 21/09/2026 | IndexedDB com promessas e esquema declarado | rascunho, coleção local, relatório offline simples |
| `yjs` | 21/09/2026; cerca de 920 mil downloads semanais | CRDT para edição simultânea | texto ou quadro em tempo real |
| `@automerge/automerge` | manual de set/2026 | CRDT com histórico | auditoria de quem editou |
| ElectricSQL, Zero, `tinybase` | manual de set/2026; TinyBase pacote único MIT | SQLite no aparelho com sincronização | app com tabelas e regra de conflito |
| `@tanstack/db` | 0.6, beta | coleção reativa local | protótipo |
| `@sqlite.org/sqlite-wasm` | 3.53, cerca de 400 KB gzip | SQLite no navegador | relatório offline com dados locais leves |
| `@electric-sql/pglite` | 0.5.8, cerca de 3,3 MB | Postgres 16 no navegador | extensões e tipos do Postgres |
| `@duckdb/duckdb-wasm` | base 1.5.4, Arrow 17 | análise colunar no navegador | somar milhões de linhas |
| `@slidev/cli` | npm init slidev@latest | deck em Markdown com site e export | apresentação com código |
| `@marp-team/marp-cli` | tema gaia citado | deck Markdown para PDF e PPTX | destino só arquivo |
| `astro` | Astro 6 com MDX; release 7.3.2 em 08/09/2026 | relatório e microsite estáticos | conteúdo trimestral com fonte própria |
| `typst` | 0.15 | PDF/A-2a | arquivamento de longo prazo |
| `@playwright/test` / `puppeteer` | Chromium fixado | PDF fiel à tela | SVG ou Canvas no relatório |
| Gotenberg, IronPDF | manual de set/2026 | navegador como serviço por API | sem manter Chromium |
| `weasyprint` | 69 (CVE-2026-49452) | HTML de terceiro em Python para PDF | HTML recebido de fora; gráfica com ICC |
| PrinceXML 16.2, PDFreactor, Antenna House | manual de set/2026 | editorial e PDF/A comercial | volume e prazo que justificam licença |
| `pagedjs` | 21/09/2026 | paginação CSS Paged Media | protótipo |
| `jspdf` | 4.2.1 | recibo no navegador | uma página; só versão corrigida |
| `pdfmake` | 0.3.11 | recibo no navegador | uma página; `setUrlAccessPolicy()` |
| `@react-email/components`, `mjml`, `@maizzle/framework` | manual de set/2026 | e-mail | produto próprio, agência, Tailwind |
| skill `theme-factory`, skill `pdf` | catálogo anthropics/skills, 03/09/2026 | tema de deck; ler e montar PDF | antes de aplicar tema; fluxo de PDF no agente |

## Receitas

Pedido completo de PWA instalável com Workbox (colar no agente):

```text
Transforme meu projeto Next.js (App Router, React 19, Tailwind v4) em uma PWA
instalável, usando Workbox. Entregue, com explicação curta de cada arquivo:
1. public/manifest.webmanifest com nome, short_name, display standalone,
   theme_color e background_color coerentes com meu tema, e ícones 192/512
   + um maskable 512. Liste os arquivos de ícone que devo gerar.
2. Um service worker com estratégias por tipo de recurso:
   - imagens: stale-while-revalidate, teto de 60 entradas / 30 dias;
   - rotas /api/: network-first com timeout de 3s, fallback no cache;
   - fontes e assets versionados: cache-first;
   - precache do app shell + página /offline.html como fallback de navegação.
3. O registro do service worker no cliente, só em produção e só se
   'serviceWorker' existir em navigator.
4. Um componente React <BotaoInstalar> que escuta beforeinstallprompt,
   guarda o evento e só aparece quando dá para instalar; no iOS (sem o
   evento), mostra a dica de "Adicionar à Tela de Início".
5. A meta viewport com viewport-fit=cover e exemplos de safe-area-inset
   na barra superior e na barra de ação inferior.
Critérios de aceite: instala no Android/desktop; abre offline mostrando
/offline.html; não serve cache velho após deploy (cache versionado); passa na
auditoria PWA do Lighthouse. Use min-height: 100dvh nos containers de tela
cheia. Aponte qualquer limitação no iOS.
```

CSS de aplicativo instalado (altura, área segura, gestos):

```css
/* 1. altura que acompanha a barra do navegador */
.abertura { min-height: 100dvh; }

/* 2. área segura: exige viewport-fit=cover na meta de viewport
   <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"> */
.barra-acao {
  padding-bottom: max(16px, env(safe-area-inset-bottom));
}

/* 3. gestos: o carrossel arrasta de lado e a lista não vaza para a página */
.carrossel { touch-action: pan-y; }
.janela-lista { overscroll-behavior: contain; }
```

Service worker mínimo com cache versionado e limpeza na ativação (esqueleto do ciclo `install`, `activate`, `fetch`):

```js
const VERSAO = 'app-v1'; // troque o sufixo a cada deploy, ou use o hash do build
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(['/', '/offline.html'])));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) =>
    Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))));
});
```

Registro do service worker só em produção:

```js
if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}
```

Dexie com índice no campo consultado:

```js
const db = new Dexie('manual');
db.version(1).stores({ notas: 'id,capitulo' });
await db.table('notas').put({ id: 'nota-a', capitulo: 'cores', texto: 'Conferir contraste' });
const doCapitulo = await db.table('notas').where('capitulo').equals('cores').toArray();
```

Preferência em `localStorage` com falha tolerada:

```js
try { localStorage.setItem('tema', 'escuro'); } catch { /* guarde na memória da visita */ }
const t = (() => { try { return localStorage.getItem('tema'); } catch { return null; } })();
const tema = t === 'claro' || t === 'escuro' ? t : 'sistema';
```

Yjs: duas cópias trocando atualizações até convergir:

```js
const a = new Y.Doc(), b = new Y.Doc();
a.getText('nota').insert(0, 'Revisar proposta');
Y.applyUpdate(b, Y.encodeStateAsUpdate(a));
console.log(b.getText('nota').toString()); // "Revisar proposta"
```

Deck mínimo em Slidev (`slides.md`):

````markdown
---
theme: seriph
title: "Frontends com Vibecoding"
author: Alexandre Caramaschi
highlighter: shiki
lineNumbers: true
---

# Frontends com Vibecoding
Do prompt ao deploy

<!-- Nota do apresentador: abrir com a promessa do módulo -->

---
layout: two-cols
---

# Código e resultado

::left::
```ts {1|2-3|all}
const app = createApp(App)
app.use(router)
app.mount('#app')
```

::right::
- createApp cria a instância
- use() registra plugins
- mount() conecta ao DOM

---
layout: center
class: text-center
---

# Obrigado
````

O mesmo deck em Marp (Markdown puro, vira PDF ou PPTX):

```markdown
---
marp: true
theme: gaia
class: lead
paginate: true
backgroundColor: "#ffffff"
color: "#111111"
---

# Introdução ao Frontend com IA
**Alexandre Caramaschi**, Brasil GEO, 2026

---

# O que é vibecoding?
- Você dirige, a IA executa
- Stack: Claude Code + editor + git
- Foco: especificar, revisar, iterar
```

Exportação nos três formatos:

```bash
npx slidev export                 # PDF com texto selecionável
npx slidev export --format pptx   # PPTX, com os slides como imagem
npx slidev build                  # página hospedável na Vercel ou na Cloudflare
npx skills add https://github.com/anthropics/skills --skill theme-factory
```

Tipografia de relatório e coluna de números:

```css
/* título que cresce com a tela, entre 28px e 56px */
h1 { font-size: clamp(1.75rem, 1rem + 3vw, 3.5rem); }

/* coluna de número: algarismos de largura igual */
td.numero, .scorecard strong { font-variant-numeric: tabular-nums; }

/* título sem linha órfã; corpo sem palavra solta no fim */
h1, h2 { text-wrap: balance; }
p { text-wrap: pretty; }
```

CSS de impressão com Paged.js (contador de folhas):

```css
@page { size: A4; margin: 18mm;
  @bottom-center { content: counter(page); } }
@media print {
  nav, .botoes { display: none; }
  .fixo { position: static; }
  figure { break-inside: avoid; }
  thead { display: table-header-group; }
}
h2.capitulo { break-before: page; }
```

Esteira de PDF fora da requisição (esqueleto do contrato):

```text
POST /relatorios        -> grava pedido na fila, devolve { id, status: "na fila" }
trabalhador (separado)  -> pega o pedido, abre Chromium fixado em versão, carrega a página,
                           espera o sinal de página montada, imprime, grava o arquivo
GET /relatorios/:id     -> { status: "pronto", url } quando o arquivo existe
```

## Prompts prontos

Deck exuberante em Slidev com texto-fonte único:

```text
Crie um deck em Slidev (theme seriph ou tema próprio) sobre <assunto> para <público>,
em um slides.md versionado no git. Regras: 1 ideia por slide, máximo 5 tópicos, trecho
de código com mais de 6 linhas vira 2 slides. Abertura com título de 96 a 160 px sobre
bloco de cor saturada sólida, um número gigante com denominador por slide de dado, fundo
sólido atrás de todo texto, corpo a partir de 36 px projetado, nota do apresentador em
comentário HTML. Entregue o PDF (npx slidev export), o PPTX (--format pptx) e o site
(npx slidev build), avisando que no PPTX o texto vira imagem.
```

Relatório mensal em HTML puro com CSS de impressão e painel denso:

```text
Monte o relatório de <mês> em um único HTML autocontido. Incorpore CSS, fontes e SVG.
Use JavaScript clássico embutido. Caso empacote dependências, gere IIFE com esbuild.
Monte um painel de 12 a 20 números por tela. Use cartões com valor, variação e
origem do dado e uma tabela de variação com
font-variant-numeric: tabular-nums e coluna de números alinhada; título com clamp() e
text-wrap: balance. CSS de impressão com @page A4 margem 18mm, thead repetido, figuras
com break-inside: avoid e navegação escondida. Abra o arquivo por file:// com a rede
desligada, confira as interações e revise todas as páginas da prévia A4.
```

PWA instalável com banco local e fila de envio:

```text
No projeto Next.js (App Router, React 19, Tailwind v4), entregue o pedido de PWA com
Workbox (manifesto, ícones 192, 512 e maskable, service worker com estratégia por tipo
de recurso, registro só em produção, BotaoInstalar com dica de iOS, viewport-fit=cover e
safe-area). Some a isso Dexie (versão 1, índices nos campos de consulta) para registrar
<pedido, anotação> sem rede com uma fila de envio que sobe ao servidor quando o sinal
volta; o servidor decide conflito e estoque. Cache versionado por conteúdo, NetworkOnly
em autenticação e pagamento. Critérios de aceite: instala, abre offline em /offline.html,
não serve cache velho após deploy, passa no Lighthouse PWA. Aponte limitações do iOS.
```

Escolha da ferramenta de PDF por prova:

```text
O relatório <nome> vai gerar PDF a partir da página. Decida com base em qual das 3
provas ele precisa: (a) arquivamento de longo prazo (Typst, PDF/A-2a), (b)
fidelidade à tela com gráfico (Playwright ou Puppeteer com Chromium fixado e sinal de
página montada, ou Gotenberg), (c) recibo de uma página (jsPDF 4.2.1 ou pdfMake 0.3.11).
Responda também se a fonte vai embarcada, se o navegador roda isolado da rede interna, e
desenhe a fila com trabalhadores e conjunto de navegadores abertos. Nunca gere o PDF
dentro da requisição.
```

## Anti-padrões

- Uma estratégia de cache só para o site inteiro; cache guardado pelo endereço, deixando o cliente na tela de ontem depois do deploy.
- Confundir manifesto (instalar) com service worker (sem rede); testar PWA em arquivo aberto do disco; esperar offline na primeira visita sem sinal.
- Guardar autenticação, pagamento ou resposta sensível no cache do service worker; exibir preço de cópia sem validade nem confirmação no servidor.
- `100vh` em tela cheia; botão fixo sem `env(safe-area-inset-bottom)` ou sem `viewport-fit=cover`; carrossel sem `touch-action: pan-y`.
- Dexie sem índice no campo consultado; mudar o esquema sem versão nova; tratar Yjs como banco de consulta; sincronizar tudo sem filtro de permissão por usuário; TanStack DB beta em produção; PGlite de 3,3 MB para uma tabela de contatos; só memória, perdendo tudo ao fechar a aba.
- `localStorage` como cofre de senha ou de documento; leitura sem `try/catch`.
- Entregar PPTX achando que o texto segue selecionável.
- Colar o parágrafo inteiro no slide; título sobre foto sem camada sólida; mais de 5 tópicos; código de mais de 6 linhas num slide só.
- Framework inteiro para página que muda 4 vezes ao ano; gráfico com filtros onde o conselheiro queria número, variação e origem.
- Tema pronto decidindo a hierarquia do briefing (Midnight Galaxy num balancete); fonte ou gráfico de servidor externo no relatório offline.
- E-mail testado só no Gmail claro; ignorar Outlook e modo escuro.
- Gerar PDF na hora, dentro do servidor de produção, no dia de pico; abrir um navegador por pedido; Chromium sem versão fixada; imprimir antes do sinal de página montada; buscar fonte no Google durante a geração.
- WeasyPrint abaixo da 69, jsPDF e pdfMake desatualizados; paged.js em produção sem plano de troca; esperar que o Typst copie a tela pixel a pixel.

## Referências

- https://developer.chrome.com/docs/workbox/modules/workbox-strategies
- https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers
- https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
- https://dexie.org/
- https://docs.yjs.dev/
- https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Printing
- https://pagedjs.org/en/documentation/
- https://github.com/anthropics/skills (theme-factory, pdf)
- Google web.dev, PWA installation e Android installation (atualizados em 29/03/2026 e 19/08/2026); WebKit, Web Push for Web Apps on iOS and iPadOS (atualizado em 26/08/2026)
