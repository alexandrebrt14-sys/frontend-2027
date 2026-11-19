# Stack e dependências: escolher a base, projetar a árvore e ler a stack dos outros

Fonte: curso Frontends com Vibecoding, capítulos 5 e 6 (revisão de 26/10/2026).

## Essência

A base do projeto (o framework, a estrutura pronta que resolve o trabalho repetido de todo site) se escolhe pelo que a página faz: Astro 7 para conteúdo e relatório, Next.js 16.3.4 sobre React 19.2.8 para login, painel e dado que muda a cada minuto, HTML puro para relatório único offline, e a versão que o time já domina nos demais casos. Cada camada acima da base tem uma peça padrão e um plano B sem biblioteca. A árvore de dependências final é sempre maior que a lista escolhida, e se confere com `npm ls --all` e `npm audit`. O radar do trimestre classifica cada item em 3 rótulos: alerta (esta semana), atualização (janela de manutenção) e novo (próximo projeto). A stack de qualquer site se lê no painel de rede em 15 minutos, separando o que foi visto do que foi deduzido, e 7 decisões iniciais fecham o projeto.

Para a ambição desta biblioteca (painéis densos, gráficos ao vivo, movimento com assinatura, WebGL e mapas), a stack completa e moderna entra por inteiro: o critério de custo continua valendo, e a exuberância vem de escolher a peça certa para cada efeito, com versões datadas.

## Regras de construção

### Escolha da base (cap. 5)

1. Antes do primeiro comando, escreva a tarefa da página, os dados de que ela depende e quem vai cuidar dela. Três coisas decidem a base: o que a página faz, quem cuida dela e por quanto tempo.
2. HTML puro com JavaScript nativo já entrega filtro e clique. O framework compensa quando entram estado (o que a tela lembra), rotas (endereços internos) e componentes (peças reaproveitadas).
3. Duas perguntas eliminatórias: a página precisa aparecer no Google e ser citada por assistente de IA, ou abrir direto de arquivo sem servidor? Quanto JavaScript o celular do cliente aguenta?
4. Tabela de decisão por tipo de página (setembro de 2026):
   - Blog, documentação, site institucional, microsite: Astro 7 (7.3.2, 8/set/2026). HTML pronto, JavaScript só nas ilhas, Fonts API e CSP embutida.
   - Relatório estático de acabamento alto: Astro 7 com MDX (Live Content Collections, publicação em Cloudflare Workers).
   - Login, painel, carrinho, dado que muda a cada minuto: Next.js 16.3.4 sobre React 19.2.8 (Turbopack padrão, até 90% menos RAM em sessão longa, TypeScript 7).
   - Aplicação React vinda de Remix ou Create React App: React Router v7.
   - Aplicação React com tipagem máxima: TanStack Start (suporte beta ao Solid 2.0 desde abril de 2026).
   - Time que já domina Svelte: SvelteKit 2.x (linha 3 em RC desde agosto de 2026; RC fica fora de produção).
   - Formulário pesado em time Angular: Angular 22 (Signal Forms estáveis).
   - Componente de design system para vários frameworks: Lit (Web Components).
   - Página servida pelo servidor com pouco JavaScript: HTMX 2.0.10 e Alpine.js 3.15.
   - Relatório único, auditável e offline: HTML e CSS com script clássico incorporado, sem importações remotas.
   - Time em Vue, Nuxt, SolidStart, Qwik ou Preact: a versão que o time já domina (sem major no trimestre).
   - Site público e painel com login no mesmo negócio: Astro no público e Next.js no painel, com o mesmo arquivo de tokens.
5. Astro: marque as ilhas (as áreas que ganham JavaScript, a "hidratação") só onde há interação. Use `client:visible` para carregar quando a ilha chega à tela. Marcar tudo com `client:load` devolve o peso de qualquer site e anula o motivo de usar Astro.
6. Next.js: decida onde cada informação nasce (geração do site, servidor a cada visita ou navegador). Turbopack é o empacotador padrão. Novidade de versão se avalia no projeto antes da adoção.
7. Versão marcada como beta ou release candidate (RC) não entra em site de cliente. HTMX fica na 2.0.10, porque a linha 4.0 em beta quebra atributos, cabeçalhos e eventos.
8. Trocar de base para acompanhar novidade custa meses e não muda nada que o cliente vê. Custo de saída (o preço de abandonar uma tecnologia já construída) se calcula em número de telas reescritas: trocar depois de 20 telas prontas refaz onde o dado é buscado, onde o estado mora e qual arquivo manda em cada endereço.
9. Dividir site público e painel em 2 projetos dobra a operação. Se dividir, compartilhe o mesmo arquivo de tokens (cor e tipografia com nome).
10. Segurança de versão: peça nome e versão exatos dos pacotes instalados (`package.json` e lockfile) e compare com o comunicado oficial. Exemplo: o alerta de React Server Components atualizado em 26/01/2026 corrigiu 19.0.4, 19.1.5 e 19.2.4; estar acima de 19.2.2 não bastava. Next.js teve novo comunicado em 14/10/2026. Correção responde ao aviso de hoje e não garante proteção futura.
11. Next.js 16.4 saiu em 06/10/2026; os exemplos do curso começam na linha 16.3.

### Peças por camada (cap. 5)

12. Separe as decisões por camada: base, estilo, componentes, ícones e gráficos. Para cada uma peça justificativa ligada à tarefa e ao que a equipe consegue manter. Instale só o que o projeto pede.
13. Peças padrão e plano B:
    - Aba, filtro e paginação: nuqs (estado na URL). Teste: copiar o link e abrir em outra aba; se volta diferente, o estado mora no lugar errado.
    - Lista longa: TanStack Virtual a partir de algumas centenas de itens; abaixo disso, lista comum.
    - Menu flutuante, dica e balão: Floating UI enquanto o público usa navegador anterior ao anchor positioning (Newly Available em 13/01/2026); depois, só CSS.
    - Paleta de comandos, aviso e gaveta: cmdk, Sonner e Vaul.
    - KPI que muda ao vivo: number-flow (dígito a dígito na direção certa).
    - Tour de produto: driver.js (cerca de 5 kB); Shepherd.js só com lógica condicional, atento à licença AGPL ou comercial.
    - Lista que reordena: auto-animate (uma linha); degrau abaixo é a transição de vista do navegador.
    - Dado do servidor em cache: TanStack Query ou SWR.
    - Estado leve da tela: Zustand ou Jotai; Redux Toolkit quando cada mudança precisa de auditoria.
    - Fluxos de eventos combinados: RxJS, só com streams sofisticados.
    - Histórico que sobrevive à aba fechada: IndexedDB com stale-while-revalidate (mostra o de ontem e atualiza por trás).
    - Aviso do servidor em tempo real: SSE (o servidor empurra, o navegador ouve). WebSocket só em conversa intensa nos dois sentidos, com fila controlada (sem controle, o cliente lento acumula mensagens).
    - Cálculo pesado na tela: WebAssembly cirúrgico (layout de grafo, decimação de série, hit testing), nunca o frontend inteiro.
14. Dado do servidor e estado local moram em lugares diferentes. Confundir os dois gera boa parte das telas com número errado.
15. Antes de instalar qualquer pacote, pergunte se o navegador já resolve. Recursos novos do navegador tiram bibliotecas inteiras da lista, e essa é a economia mais barata.
16. Antes de aceitar pacote sugerido pelo agente: `npm ls --all` (árvore inteira), `npm audit` (falhas conhecidas), página do pacote no npm (lançamento recente e licença de uso comercial). Modelos inventam nomes de pacote com confiança total e existe ataque que registra esses nomes. Peça sempre: só cite pacotes que existem no npm, confirme a versão atual.
17. Licença: uma peça liberada pode arrastar outra restritiva; leia antes de instalar.

### Radar do trimestre (cap. 6)

18. Todo item do radar tem 1 de 3 rótulos: alerta (resolve nesta semana), atualização (janela de manutenção), novo (avalia no próximo projeto). Abra o `package.json` e marque cada linha antes de aprovar qualquer atualização. Pronto quando nenhuma linha ficou sem rótulo. Itens novos vão para um arquivo de decisões.
19. Alerta de segurança: triagem imediata (pacotes instalados, exposição, orientação oficial), aplicar a correção. Sem correção imediata, usar só mitigação documentada ou suspender o recurso. Congelar versão vulnerável mantém a vulnerabilidade. O nome React sozinho não comprova exposição: confira versão e uso de Server Components no servidor.
20. Os 8 alertas do trimestre (setembro de 2026):
    - HTMX 4.0 em beta: fique na 2.0.10.
    - Leaflet 2.0 em alfa: fique na 1.x.
    - Chakra UI v3: mantém Emotion e muda recipes e componentes compostos; compare esforço de migrar com o de trocar.
    - Paper.js: última release em julho de 2024; prefira Fabric.js, Konva ou PixiJS.
    - DuckDB-Wasm: defasado do núcleo (base 1.5.4, Arrow 17); DuckDB 2.0 previsto para o fim de 2026 sem data para o Wasm.
    - WeasyPrint abaixo da 69: atualize nesta semana se o pipeline recebe HTML de terceiros (CVE-2026-49452).
    - paged.js: troca de mantenedores e quebras anunciadas; congele e planeje a saída.
    - SVG chamado via img: não herda variável CSS da página; use SVG inline ou compile 2 versões, com fill próprio em todo text.
21. Dois itens mudam a base do próximo projeto: Vite 8 (empacotador numa peça só, em Rust; build de 19 mil módulos caiu de 40,10 s para 1,61 s; em projeto pequeno o ganho fica entre 2x e 5x) e Astro 7 (Live Content Collections e Fonts API).
22. Itens novos de uma linha: MapLibre v6 exige WebGL2 (quem depende do formato antigo congela na v5); Lucide 1.0 é a primeira versão estável e é o que se fixa no projeto novo; Typst 0.15 gera PDF/A-2a (arquivamento, fonte embarcada) e avisa com erro quando o arquivo sai fora da norma; WeasyPrint 69 corrige a CVE-2026-49452.
23. Em CSS, `contrast-color()` escolhe preto ou branco pelo maior contraste; navegador antigo ignora, então escreva a cor de reserva junto.
24. Peça o arquivo de design tokens no formato aberto do W3C Design Tokens Community Group (rascunho), citando a data da leitura. Formato aberto evita prender a identidade a uma ferramenta.
25. Camada semântica (lugar onde a definição de cada métrica é escrita uma vez só) é pré-requisito para painel denso e para assistente de IA: sem ela, duas telas respondem números diferentes para a mesma pergunta.
26. Esteira de build segue a base escolhida: Vite serve Astro, SvelteKit e projeto novo; Turbopack é o padrão do Next.js. Quem mantém configuração antiga e complicada não troca no meio do projeto.
27. Qualidade na esteira (CI, a rotina automática a cada envio de código): Biome (estilo e erros), Storybook (componente isolado em catálogo), Vitest (peças pequenas), Playwright (caminho real do visitante). Esse é o mínimo.

### Ler a stack de um site (cap. 6)

28. A tecnologia aparece em 4 lugares do painel de rede (F12, recarregando com o cache desligado): cabeçalhos do documento (servidor e rede de distribuição), caminho dos arquivos (`/_next/` indica Next.js, `cdn.sanity.io` indica o CMS), a linha `woff2` da fonte e o peso total no rodapé.
29. Só conta como prova sinal técnico direto: cabeçalho de resposta, caminho de arquivo, marca no HTML ou cookie. Todo o resto é dedução e entra no laudo marcado como tal (cada campo: visto ou deduzido). Vaga de emprego prova que a equipe usa a tecnologia, e para aí.
30. O peso total da referência é o teto da sua página: pesar o dobro da referência já é perder antes de qualquer desenho.
31. Princípio que se transfere das grandes (Amazon, Mercado Livre, Apple, Duolingo): menos código no navegador e mais decisão pronta no servidor. A infraestrutura delas não se transfere. O ponto entre servidor e navegador muda de tela para tela na mesma empresa.
32. Três famílias, em 26 sites de alto padrão: construtor de sites (Webflow ou Framer), cerca de 11; código próprio com texto guardado à parte, cerca de 8; artesanal (HTML e CSS à mão), cerca de 4. Construtor cobra caro na saída: deixá-lo exige refazer o site inteiro. Quem mantém o site daqui a 6 meses decide a família.
33. As 7 decisões iniciais, uma por camada, numa folha, uma linha cada, coladas no início de todo pedido ao agente:
    1. Linguagem: TypeScript.
    2. Framework: React com Next.js para aplicação, Astro para conteúdo.
    3. Build: ferramenta moderna (Vite ou Turbopack).
    4. Renderização: página pronta por padrão; montada na hora só para dado que precisa estar fresco (saldo, estoque).
    5. Estilo: aparência resolvida no build, sem cálculo de estilo dentro do navegador.
    6. Estado: cópia do dado do servidor separada do estado que só existe na tela.
    7. Medição: Core Web Vitals sobre visitas reais.
34. Medição (7ª decisão): 75º percentil das visitas reais, celular e computador em separado; pelo menos 75 de cada 100 visitas válidas do segmento atingem o limiar. Limiares de "bom": maior pintura (LCP) de 2,5 s ou menos; resposta ao toque (INP) de 200 ms ou menos; deslocamento de layout (CLS) de 0,1 ou menos. Use "ou menos" (a página exatamente no limiar passa). A janela de 28 dias pertence ao relatório do Search Console, não à definição do limiar. Orçamento de desempenho e medição entram no primeiro sprint.
35. Dez perguntas de triagem fecham a stack numa folha; a matriz de 12 cenários dá a stack recomendada (seção Receitas). Regras de triagem:
    - Aparecer no Google por mérito pede Next.js ou Astro (o robô recebe a página já escrita).
    - Poucos elementos ricos: SVG. Milhares de redesenhos por segundo: Canvas.
    - Editor com conectores: ferramenta própria de diagrama.
    - Gráfico que muda ao vivo: começa no ECharts.
    - Cálculo pesado na tela: WebAssembly.
    - Pouco código de cola: Zustand. Auditoria de cada mudança: Redux Toolkit.

### Empacotamento e arquivo único (cap. 6)

36. Vite prepara o ambiente e gera a saída publicável; não decide rotas, login nem regra de negócio. Site em subpasta: `base: './'` quando caminhos relativos servirem. Build terminado não aprova manual aberto por duplo clique: teste no destino real.
37. esbuild empacota módulos num script clássico (formato IIFE, uma função que roda sozinha). Rollup escolhe o formato da saída e corta código não usado. Nenhum dos dois puxa imagem, fonte ou estilo para dentro do JavaScript. Verifique na saída: import que sobrou, endereço remoto, chamada fetch.
38. Teste do arquivo único: mova o HTML final para outra pasta, desligue a internet e teste os controles. Cuide das sequências que fecham a tag script ao colar código no HTML.

## Stack viva: defasagem medida (19/11/2026)

O catálogo `stacks/exuberante.json` foi conferido no registro npm em 19/11/2026 (fonte N01 de `pesquisa/2026-11-radar/`) e passou a carregar `revisado`, `migracoes` e `previas`. `stackDrift` compara o `package.json` do projeto com ele e devolve os lotes de atualização; o mapa do repositório e a wave 5 do `evoluir` trazem o resultado.

| Pacote | Catálogo antes | Catálogo agora | Major nova desde | O que conferir |
|---|---|---|---|---|
| next | 16.4.1 | 16.4.6 | — | patch |
| motion | 13.4.1 | 14.14.0 | 02/10/2026 | pinch, press e layout com mola; CHANGELOG da 13 para a 14 |
| sigma | 3.0.3 | 4.0.6 | 08/10/2026 | programas de nó e aresta próprios |
| @xyflow/react | 12.11 | 12.12 | 16/11/2026 (13, em observação até 16/12) | receitas de memoização |
| three | 0.184 | 0.187 | 30/10/2026 | o r187 remove o código obsoleto desde o r177 |
| typescript | sem versão fixa | sem versão fixa (7 é a referência) | 08/07/2026 | opções removidas (`deprecatedOptions`) |
| @playwright/test | 1.61 | 1.65 | — | minor |
| tailwindcss | 4.3.3 | 4.3.5 | — | patch |

**Regras da atualização.**

1. Patches e minors sem quebra sobem juntos num PR, com os testes do projeto.
2. Cada major sobe sozinha, com a nota de migração lida antes; a ordem segue as camadas (base, estilo, componentes, movimento, dados, grafos, 3D).
3. Major com menos de 30 dias fica em observação: o catálogo espera e o projeto que já subiu aparece como "adiante".
4. Em 0.x, cada minor pode quebrar e conta como major (Three.js, por exemplo).
5. Faixa `^` ou `~` que já aceita a referência não pede edição do manifesto, só `npm update`.
6. Prévia instalada (GSAP 4 beta, R3F 10 alpha, TypeScript 7.1 beta) fica fora de produção até as notas oficiais.
7. Catálogo com mais de 60 dias avisa para reconferir com `npm view` antes de fixar.

## Stack e bibliotecas

Versões e datas citadas no curso (revisão de 26/10/2026; conferência original de 08/09/2026 e, no guia de bibliotecas, de 22/09/2026).

| Pacote npm | Versão e data citadas | Para que serve | Quando usar |
|---|---|---|---|
| `astro` | 7.3.2 (08/09/2026) | HTML pronto, ilhas, Fonts API, Live Content Collections | Blog, docs, institucional, microsite, relatório estático |
| `next` | 16.3.4 (set/2026); 16.4 anunciado em 06/10/2026 | Framework de aplicação sobre React, Turbopack | Login, painel, carrinho, dado fresco |
| `react` e `react-dom` | 19.2.8 | Componentes e estado | Aplicação com filtro, seleção e resultado juntos |
| `typescript` | 7 (anúncio oficial do TypeScript 7.0) | Erro antes de o site subir | Todo projeto novo |
| `react-router` | v7 | Roteamento, caminho evolutivo de Remix e CRA | Migração de app React existente |
| `@tanstack/react-start` | beta com suporte ao Solid 2.0 (abr/2026) | Aplicação React com tipagem máxima | Time que quer tipagem ponta a ponta |
| `@sveltejs/kit` | 2.x; linha 3 em RC (ago/2026) | Rotas e entrega sobre Svelte 5 | Time Svelte; RC fora de produção |
| `svelte` | 5 (runas `$state`, `$derived`, `$effect`) | Componentes compilados | Não existe Svelte 6 |
| `@angular/core` | 22 (Signal Forms estáveis) | Convenções prontas, formulários pesados | Time Angular |
| `lit` | sem major no trimestre | Web Components entre frameworks | Design system multi-framework |
| `htmx.org` | 2.0.10 (4.0 em beta: evitar) | Trocar trecho de página pelo servidor | Sistema com HTML no servidor |
| `alpinejs` | 3.15 | Interação pequena ao lado da marcação | Revelar filtro, abrir descrição |
| `vite` | 8 (19 mil módulos: 40,10 s para 1,61 s) | Servidor de desenvolvimento e build | Astro, SvelteKit, projeto novo |
| `esbuild`, `rollup` | versão do projeto | Empacotar em IIFE para arquivo único | Relatório offline |
| `nuqs` | versão atual do npm | Estado de aba, filtro e página na URL | Link compartilhável |
| `@tanstack/react-virtual` | versão atual | Desenha só as linhas visíveis | Lista com centenas de itens ou mais |
| `@floating-ui/react` | versão atual | Menu, dica, balão | Público com navegador sem anchor positioning |
| `cmdk` | 1.1.1 (22/09/2026) | Paleta de comandos | Painel com busca por comando |
| `sonner`, `vaul` | versão atual | Aviso de canto e gaveta inferior | Stack shadcn |
| `@number-flow/react` | 0.6.2 (22/09/2026) | KPI animado dígito a dígito | Indicador acompanhado ao vivo |
| `driver.js` | cerca de 5 kB | Tour simples | Apresentação linear |
| `shepherd.js` | licença AGPL ou comercial | Tour com desvios | Só com lógica condicional |
| `@formkit/auto-animate` | versão atual | Lista que reordena em 1 linha | Reordenação simples |
| `@tanstack/react-query`, `swr` | versão atual | Cache do dado do servidor | Todo dado remoto |
| `zustand`, `jotai` | versão atual | Estado leve da tela | Pouco código de cola |
| `@reduxjs/toolkit` | versão atual | Estado com auditoria | Cada mudança registrada |
| `rxjs` | versão atual | Fluxos de eventos | Streams sofisticados |
| `tailwindcss` e `@tailwindcss/postcss` | 4.3.3 (22/09/2026) | Estilo com tokens em CSS | Base de estilo do projeto |
| `shadcn` | 4.21.0 (22/09/2026) | Componentes copiados para o projeto | Reaproveitar com tokens próprios |
| `@base-ui/react` | 1.8.0 (22/09/2026) | Primitivos sem estilo | Componente próprio |
| `motion` | 13.4.1 (22/09/2026) | Animação declarativa | Movimento com assinatura |
| `echarts` | 6.1.0 (22/09/2026) | Gráfico que muda ao vivo | Painel denso |
| `lucide-react` | 1.47.0 (22/09/2026); 1.0 estável | Ícones | Projeto novo |
| `@iconify/react` | 6.0.2 (22/09/2026) | Coleções de ícones sob demanda | Ícone fora do Lucide |
| `sharp`, `svgo` | 0.35.4 e 4.1.0 (22/09/2026) | Imagem e SVG no build | Scripts de mídia |
| `@vidstack/react` | 1.15.6 (tag next, 22/09/2026) | Player de vídeo e áudio | Mídia com controles próprios |
| `maplibre-gl` | v6 (exige WebGL2); v5 para formato antigo | Mapas | Geomarketing |
| `deck.gl` | 9.3 | Mapa com muitos pontos | Camadas WebGL |
| `leaflet` | 1.x (2.0 em alfa: evitar) | Mapa simples | Mapa leve |
| `fabric`, `konva`, `pixi.js` | versão atual | Canvas e cena | Em vez de Paper.js |
| `typst` (CLI) | 0.15 | PDF/A-2a | Relatório de arquivamento |
| `weasyprint` (Python) | 69 ou superior | PDF a partir de HTML | Corrige CVE-2026-49452 |
| `@biomejs/biome`, `storybook`, `vitest`, `@playwright/test` | versão atual | Esteira de qualidade | Todo envio de código |
| `apexcharts` | 7 | Gráficos para painel diário | Marketing performance |
| `univer` | versão atual | Planilha embutida | Produto com planilha real |
| `yjs` | versão atual | Edição colaborativa | Editor simultâneo |

## Receitas

Matriz de 12 cenários e stack (setembro de 2026). Contexto: cole no início do pedido, escolha a linha do cenário.

```text
Board mensal fechado: HTML estático, D3 ou Observable Plot, Print CSS
Investor update: Astro 7, MDX, D3 ou ECharts, PDF via Playwright
Marketing performance diária: React ou Vue, ECharts, Plotly ou ApexCharts 7, APIs
Growth self-service: Looker, Power BI ou Tableau embutido com shell narrativo
MMM e incrementalidade: Python ou R, Meridian ou Robyn, Plotly ou Vega, export HTML
Geomarketing: deck.gl 9.3, MapLibre v6 (WebGL2), Kepler.gl
SaaS B2B analytics: React ou Svelte, headless BI (Cube e dbt), visx ou D3
Relatório offline seguro: HTML único, DuckDB-Wasm ou SQLite Wasm, dados locais
Portal C-level recorrente: Next.js 16.3 ou Astro 7, camada semântica, auth com RLS (permissão por linha)
Relatório de arquivamento: Typst 0.15
Editor colaborativo de fluxograma: React ou Solid, JointJS ou GoJS, Konva ou PixiJS, Yjs, WASM cirúrgico
Planilha embutida no produto: Univer (ou Fortune-sheet em migração de Luckysheet)
```

Projeto Astro do zero. Contexto: terminal, pasta de projetos; o build gera `dist/`, que é o que sobe.

```bash
npm create astro@latest meu-site
cd meu-site
npm run dev       # http://localhost:4321
npm run build     # gera dist/
npm run preview   # confere antes de publicar
```

Ilha Astro que só carrega quando visível. Contexto: o resto da página continua HTML puro.

```astro
---
import Calculadora from '../components/Calculadora.tsx';
---
<h1>Manual de frete</h1>
<Calculadora client:visible />
```

Estado, derivado e efeito no Svelte 5. Contexto: arquivo `.svelte`; `$derived` no lugar de `$effect` para valor calculado.

```svelte
<script lang="ts">
  let { inicial = 0 }: { inicial?: number } = $props();
  let conta = $state(inicial);
  let dobro = $derived(conta * 2);
  $effect(() => {
    document.title = `Conta: ${conta}`;
    return () => { /* limpeza */ };
  });
</script>
<button onclick={() => conta++}>Incrementar</button>
<p>Conta: {conta} - Dobro: {dobro}</p>
```

Carga de dados no SvelteKit. Contexto: `+page.ts` ao lado do `+page.svelte`; o retorno chega em `data`.

```ts
// src/routes/produtos/+page.ts
export async function load({ fetch }) {
  const produtos = await fetch('/api/produtos').then((r) => r.json());
  return { produtos };
}
```

Estado reativo por framework, mesmo exemplo (quantidade e total de 50). Contexto: comparar a sintaxe ao escolher.

```tsx
// React
const [quantidade, setQuantidade] = useState(1);
<button onClick={() => setQuantidade(v => v + 1)}>+</button>
```
```ts
// Vue (script setup)
const quantidade = ref(1);
const total = computed(() => quantidade.value * 50);
```
```ts
// Angular
quantidade = signal(1);
total = computed(() => this.quantidade() * 50);
```
```ts
// Solid: leia sempre chamando a função, dentro do trecho reativo
const [quantidade, setQuantidade] = createSignal(1);
setQuantidade(v => v + 1);
```
```tsx
// Qwik
const quantidade = useSignal(1);
<button onClick$={() => quantidade.value++}>+</button>
```

Alpine e htmx. Contexto: interação pequena e troca de trecho pelo servidor.

```html
<div x-data="{ aberto: false }">
  <button @click="aberto = !aberto" :aria-expanded="aberto">Detalhes</button>
  <div x-show="aberto">Conteúdo</div>
</div>

<button hx-get="/estoque/resumo" hx-target="#resumo" hx-swap="innerHTML">Atualizar</button>
<div id="resumo"></div>
```

Exportação estática por framework. Contexto: publicar em hospedagem comum.

```js
// Next.js: next.config.js, depois next build e publicar out/
module.exports = { output: 'export' };

// SvelteKit: svelte.config.js
import adapter from '@sveltejs/adapter-static';
export default { kit: { adapter: adapter() } };
```

Arquivo único com esbuild. Contexto: relatório que abre por duplo clique, módulos viram script clássico.

```bash
esbuild main.js --bundle --format=iife --platform=browser --outfile=manual.js
# Rollup equivalente: input 'src/manual.js', output { file: 'dist/manual.js', format: 'iife', name: 'Manual' }
```

Auditoria de dependências. Contexto: antes de aceitar pacote do agente e uma vez por mês.

```bash
npm ls --all
npm audit
npm outdated
```

Laudo de stack lido no painel de rede. Contexto: referência do concorrente.

```text
Site: [URL]   Data: [dd/mm/aaaa]
VISTO (prova direta): servidor/CDN pelo cabeçalho [..]; framework pelo caminho [/_next/, /_astro/, ..];
CMS pelo domínio de arquivos [..]; fonte pela linha woff2 [..]; cookie de publicação [..]; peso total [.. MB].
DEDUZIDO (não é prova): [vaga de emprego, depoimento, ..]
Família: construtor / código próprio com texto à parte / artesanal.
Teto da minha página: o peso total acima.
```

Folha das 7 decisões. Contexto: colar no início de todo pedido ao agente.

```text
Linguagem: TypeScript | Framework: Next.js (app) e Astro (conteúdo) | Build: Vite/Turbopack
Renderização: página pronta por padrão, dinâmica só para saldo e estoque
Estilo: resolvido no build (Tailwind 4 + tokens em CSS) | Estado: Query/SWR para servidor, Zustand para tela
Medição: LCP <= 2,5 s, INP <= 200 ms, CLS <= 0,1, no p75 de visitas reais, celular e computador separados
```

## Prompts prontos

Prompt 1, fundação de tokens (primeiro pedido de qualquer projeto). Contexto: rodar antes de qualquer tela.

```text
Antes de qualquer tela, crie a fundação do design system num único arquivo design-tokens.css para React 19 + Tailwind v4 + TypeScript.
Entregue: tokens de cor em OKLCH (fundo, superfície, texto, texto secundário, marca, borda, par sucesso/erro) com paleta SATURADA e ousada, 2 a 3 cores fortes; escala tipográfica com clamp() de título gigante (até 8rem) a legenda, com contraste dramático de tamanho; espaçamentos 4/8/12/16/24/32 e raios 8/12/16; tokens de sombra em 3 níveis de profundidade e de duração/easing de movimento; bloco [data-theme="dark"]; 5 componentes base (Botão, Card, Input, Badge, Callout) que consomem só tokens.
Regra: nenhum valor solto nos componentes. Comente que toda tela importa este arquivo.
```

Prompt 2, escolha de biblioteca comparada. Contexto: qualquer decisão de instalar pacote.

```text
Preciso escolher a biblioteca de [GRÁFICOS / ANIMAÇÃO / UI / CSS] para este caso: [cenário: volume de dados, interação, limite de bundle, landing ou app interno, experiência da equipe].
Compare de 2 a 4 opções reais em tabela: quando usar, prós, contras, tamanho aproximado de bundle, licença. Recomende UMA e justifique o trade-off em 2 frases.
Regras: só cite pacotes que existem hoje no npm (confirme a versão atual); não invente pacotes; se o navegador ou o framework já resolve, diga isso. Rode npm ls --all e npm audit depois de instalar e relate a árvore.
```

Prompt 3, duas superfícies com os mesmos tokens. Contexto: marca e área logada no mesmo produto.

```text
Construa 2 superfícies do mesmo produto importando o mesmo design-tokens.css.
Superfície 1, landing de marca: Astro 7, hero em escala gigante, 3 seções de uma ideia cada, animação de assinatura em transform/opacity, ilhas com client:visible, meta LCP <= 2,5 s e CLS ~0.
Superfície 2, painel autenticado: Next.js 16 + React 19, dado do servidor (TanStack Query) separado do estado da tela (Zustand), KPIs com number-flow, gráfico ECharts 6, lista com TanStack Virtual, estados vazio/carregando/erro.
As duas devem parecer o mesmo produto. Diga a decisão técnica de cada uma em uma frase.
```

Prompt 4, radar de atualização. Contexto: manutenção mensal.

```text
Leia package.json e o lockfile. Para CADA dependência devolva uma linha: nome, versão instalada, versão atual, rótulo (alerta = esta semana, atualização = janela de manutenção, novo = avaliar no próximo projeto) e a ação. Marque alerta para qualquer pacote com aviso de segurança oficial, comparando versões exatas com o comunicado. Não deixe linha sem rótulo. Liste à parte as peças atrasadas há mais de 6 meses.
```

## Anti-padrões

- Escolher a base por moda e não pela tarefa da página; trocar de base para acompanhar novidade (meses de custo, nada visível ao cliente).
- Marcar toda ilha do Astro com `client:load`.
- Usar beta ou RC em site de cliente (HTMX 4.0, SvelteKit 3 RC, Leaflet 2.0 alfa).
- Instalar pacote sugerido sem `npm ls --all`, `npm audit` e checagem de licença; aceitar nome de pacote inventado.
- Estar "acima de 19.2.2" e achar que corrige o alerta de Server Components: a versão exata importa.
- Congelar versão vulnerável como se fosse correção.
- Confundir dado do servidor com estado da tela.
- Lista longa renderizada inteira sem virtualização; WebSocket onde SSE bastava; WebAssembly no frontend inteiro.
- Radar sem rótulo de ação: lista de novidades vira notícia.
- Deduzir stack de vaga de emprego e registrar como fato.
- Pesar o dobro da referência no peso total da página.
- SVG via img esperando herdar variável CSS da página.
- Escrever "menor que 2,5 s" no limiar em vez de "2,5 s ou menos"; colar a janela de 28 dias do Search Console na definição.
- Somar a taxa de itens encontrados por ferramenta automática (57%) com a taxa por critérios (30% a 40%).
- Trocar esteira de build no meio do projeto sem ganho para o cliente.
- Construtor de sites sem medir o custo de saída.

## Referências

- https://docs.astro.build/en/guides/deploy/
- https://www.11ty.dev/
- https://react.dev/
- https://nextjs.org/docs/app/guides/static-exports
- https://vuejs.org/guide/introduction.html
- https://nuxt.com/docs/3.x/getting-started/deployment
- https://svelte.dev/docs/svelte/overview
- https://svelte.dev/docs/kit/adapter-static
- https://angular.dev/overview
- https://docs.solidjs.com/
- https://qwik.dev/docs/concepts/resumable/
- https://alpinejs.dev/
- https://htmx.org/docs/
- https://react.dev/blog/2025/12/11/denial-of-service-and-source-code-exposure-in-react-server-components
- https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components
- https://nextjs.org/blog/next-16-4
- https://nextjs.org/blog/nextjs-security-update-october-14-2026
- https://chakra-ui.com/docs/get-started/migration
- https://vite.dev/guide/build
- https://esbuild.github.io/api/#format
- https://rollupjs.org/configuration-options/#output-format
- https://tr.designtokens.org (W3C Design Tokens Community Group, Design Tokens Format Module)
- Google, web.dev, "New to the web platform in January 2026" e "April 2026 Baseline monthly digest"
- Google, web.dev, "Web Vitals" e "How the Core Web Vitals metrics thresholds were defined"
