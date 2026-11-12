# Diagramas do leadlovers2026: escolha da ferramenta, SVG legível, tema e densidade
Fonte: guia Diagramas do leadlovers2026, brasilgeo.ai/leadlovers2026/design/diagramas/ (2026).

## Essência

O diagrama começa por uma pergunta: quem monta o desenho? Se você escreve e a máquina desenha, a figura nasce em texto (Mermaid, D2, Graphviz) e vira SVG no build. Se quem usa o produto arrasta as peças, o caso é editor de fluxo (React Flow, tldraw, Excalidraw) e entra como funcionalidade com prazo e teste. Se a informação é a própria rede, o caso é grafo calculado por simulação (Cytoscape.js, Sigma.js com Graphology). Dentro da família de texto, a pergunta que a figura responde escolhe o tipo entre os 36 do catálogo, e o tamanho do conteúdo escolhe a ferramenta. O SVG publicado passa por uma medida: a letra efetiva na largura em que a figura aparece (390 px no celular) decide se o rótulo existe de verdade. Este guia acrescenta o que os guias 10 (mapas e diagramas) e 19 (galeria de 18 formatos) ainda não trazem: o catálogo de 36 tipos com limites de tamanho, o modelo C4 por nível, a conta da letra efetiva, a troca de cor por token com valor de reserva, a exportação autocontida e o editor que recusa conexão com motivo escrito.

## Regras de construção

### Escolha da família e da ferramenta

1. Pergunte antes de instalar: quem monta o desenho? Três famílias. Família 1 (você escreve): Mermaid, D2, Graphviz, entrega em SVG compilado. Família 2 (quem usa arrasta): React Flow, tldraw, Excalidraw, entrega como funcionalidade de produto. Família 3 (a informação é a rede): Cytoscape.js, ou Sigma.js com Graphology.
2. Teste de fronteira, dito em voz alta sobre a figura: quem olha precisa salvar o que montou? Precisa voltar e editar? Precisa mandar outra pessoa mexer? Um sim em qualquer uma coloca o caso na família 2. O erro mais caro da área é montar a família 2 com ferramenta da família 1 (o Mermaid desenha o que você escreveu e nunca entrega ao cliente uma tela onde ele monte algo).
3. Regra de uma dúzia: até cerca de 12 elementos, comece em Mermaid. Acima disso, ou com contêineres aninhados, compare o resultado com D2. É convenção didática, sem limite técnico; decida também por cruzamento de setas, legibilidade dos rótulos, controle de posição e manutenção do código.
4. Graphviz (DOT) para hierarquias e dependências calculadas, e como linhagem do motor dagre. Kroki quando um serviço central compila vários formatos (cerca de 28 ferramentas, self-host em Docker).
5. Extensão exuberante: para a figura de abertura (hero) de uma página de arquitetura, compile com D2 em layout ELK e tema escolhido, e some camadas de acabamento no pós-processo (gradiente de preenchimento, brilho por `filter`, grade de fundo, pulso nas setas). O texto-fonte continua sendo a verdade; o acabamento nasce do script de build, nunca de edição manual do SVG.
6. Plataforma de destino decide o tipo: GitHub renderiza Mermaid; GitLab.com informa Mermaid 11; VS Code nativo desde a 1.121; Obsidian nativo; Notion pelo atalho `/mermaid`. Antes de padronizar um tipo novo (`architecture-beta`, `radar-beta`, `treemap-beta`, `sankey`), confira onde ele precisa renderizar; a versão embarcada é a da plataforma.

### Escolha do tipo pelo catálogo de 36

7. Escolha o tipo pela pergunta que ele responde e pela forma mais simples que a responde. Se dois tipos empatam, vence o que cabe em menos caixas. Uma figura responde a uma pergunta só.
8. Limites de tamanho do catálogo (acima deles, divida a figura):
   - fluxograma: até 15 caixas ou 3 decisões encadeadas;
   - raias: até 5, e sem seta cruzando duas raias de uma vez;
   - sequência: até 8 mensagens;
   - organograma: até 4 níveis (acima, um organograma por diretoria);
   - árvore de decisão: até 3 níveis de pergunta;
   - mapa do site: até 30 folhas (acima, contagem por ramo com link para a lista);
   - ER: até 15 tabelas (acima, uma figura por domínio);
   - Venn: até 3 conjuntos, e a área do círculo não é proporcional;
   - grafo de força: abaixo de 20 nós é exagero (use flowchart); acima de 100 páginas no hub e satélites, passe para a família dos grafos;
   - C4 contêiner: mais de 10 caixas pede um sub-sistema por figura.
9. C4 (Simon Brown): contexto, contêiner, componente, código. Um nível por figura, contexto primeiro. Contexto mostra o sistema e quem conversa com ele; contêiner abre as peças que rodam ou armazenam em separado, com a tecnologia entre colchetes; componente mostra os módulos de um contêiner na ordem de chamada, só o que existe no código; código desce à implementação. O Mermaid tem `C4Context`, `C4Container` e `C4Component`; o Structurizr gera os quatro níveis de um modelo único.
10. Tipo certo para cada decisão de forma: retângulo para ação, losango para decisão, cantos arredondados para início e fim; a resposta da decisão escrita na seta; em DFD, retângulo é entidade externa, círculo é processo numerado, par de linhas é depósito, e a seta carrega o nome do dado.
11. Quando a pergunta é ordem no tempo, use sequência; bifurcação e laço pedem fluxograma; processo linear sem volta é fluxograma e a máquina de estados só acrescenta jargão; estados com volta (sem resposta em 7 dias, reabriu) são o que a máquina de estados mostra e o fluxograma esconde.
12. Proibido na família de texto: cor hexadecimal à mão fora dos tokens; carregar o runtime do Mermaid no navegador do leitor (o `mermaid.min.js` da 11.16.1 pesa 3,4 MiB; o ESM moderno, cerca de 30 KB); jornada com humor inventado; matriz 2×2 com notas inventadas; animar seta ambígua (escreva a condição primeiro); decisão com saída sem condição escrita.
13. O parser confere sintaxe; não detecta condição omitida. Confira à mão entradas, condições, saídas, retornos e exceções. Mostre sempre o caminho de exceção (o que acontece quando o caminho principal não segue).

### Compilar no build

14. Texto versionado no repositório, SVG gerado na publicação: `mmdc -i arquitetura.mmd -o public/arquitetura.svg -I arquitetura`. A flag `-I` dá id único (sem ela todo SVG sai `my-svg` e dois diagramas na mesma página colidem), `-c` passa o JSON com `themeVariables` e `htmlLabels`, `-p` configura o Puppeteer (sandbox em CI Linux).
15. `htmlLabels: false` na configuração para os rótulos saírem em `<text>`; com `foreignObject` o rótulo é HTML dentro do SVG e some fora do navegador.
16. `securityLevel: "strict"` para definição vinda de fora (codifica HTML e desabilita cliques); `"sandbox"` quando precisar de isolamento em iframe. Código gerado por IA passa por `await mermaid.parse()` e depois por conferência do significado.
17. `themeVariables` aceita só cor hexadecimal. `var(--token)` entregue direto ao motor não substitui a configuração: use uma paleta por tema no compilador, ou aplique as variáveis CSS no SVG inline no pós-processo.
18. Diagrama grande no Mermaid: layout `@mermaid-js/layout-elk` (experimental, pacote à parte, ausente nas plataformas hospedadas). D2: `d2 --layout=elk` (motores dagre, ELK e TALA; TALA é proprietário, com marca-d'água sem licença; exporta SVG, PNG, PDF, PPTX, GIF e ASCII).
19. Pipelines que renderizam no build: `rehype-mermaid` (Playwright, saídas `img-png`, `img-svg`, `inline-svg`, `pre-mermaid`) para unified, Astro e Next; `beautiful-mermaid` (MIT, sem navegador, 6 tipos, sem paridade garantida) para CI sem Chromium.
20. Regressão visual no CI: compile o SVG da branch e o da base, compare com pixelmatch (máscara dos pixels que mudaram, com limiar contra ruído de antialiasing) ou Percy e Chromatic, e leve a diferença para a revisão. Uma linha de texto pode reposicionar metade das caixas.

### SVG legível: o que a oficina calcula

21. Letra efetiva = tamanho declarado × largura exibida ÷ largura do viewBox. Piso de 12 px a 390 px; rótulo de leitura confortável com 14 px ou mais na dimensão exibida. Exemplo: 15 px em viewBox de 1200 vira 4,9 px a 390 px; uma nota de 12 px vira 3,9 px.
22. Tamanho declarado se resolve pela cadeia: `style` do elemento, regra de `<style>` interno cujo seletor casa, atalho `font`, atributo `font-size`, herança dos pais. Unidades: pt × 4/3, rem × 16, em × tamanho herdado, % × tamanho herdado, nomes (small 13, medium 16, large 18, x-small 10, xx-small 9, x-large 24). Sem declaração em lugar nenhum, vale 16.
23. `transform` com `scale()` ou `matrix()` em qualquer ancestral multiplica a letra pelo fator `sqrt(|sx × sy|)` (ou `sqrt(|a×d − b×c|)` na matriz). Em `<text>` com `<tspan>` que tem texto próprio, vale a menor letra.
24. Sem viewBox, a largura base vem de `width`; a correção grava `viewBox="0 0 L A"` (altura de `height`, ou a própria largura) e a figura passa a encolher com a tela. Com `width` em porcentagem e sem viewBox, não há largura base.
25. Fator de correção = `ceil(12 ÷ menorLetra × 100) ÷ 100` (exemplo: 12 ÷ 3,9 = 3,08). Cada letra vira `ceil(declarado × fator × 10) ÷ 10` e é gravada em `style` (que vence o atributo). Exemplo corrigido: rótulos 15 para 46,2 (15,0 efetivos), nota 12 para 37 (12,0 efetivos).
26. Letra ampliada exige caixa ampliada ou quebra: se só o texto cresce, o rótulo "Lead entra pelo formulário" ultrapassa a caixa de 300. Duas saídas: aumentar as caixas junto, ou quebrar o rótulo em dois `<tspan>`; em fluxo longo, uma versão vertical para o celular. Extensão exuberante: quebra automática por largura da caixa (caracteres por linha ≈ (largura da caixa − 2 × respiro) ÷ (letra × 0,55)), no script de build, com altura da caixa recalculada pelo número de linhas.
27. Gate de build: falhe a publicação quando houver letra abaixo do piso (`if (r.abaixo) throw ...`). O auditor `qualidade/svg.mjs` do repositório já mede viewBox, `fill` explícito e letra efetiva; falta nele o fator de correção, o mapa de cores e a leitura de `<style>`, `transform` e `tspan` descritos acima.
28. Dois layouts para figuras largas: um viewBox largo (1200) para desktop e uma versão estreita (viewBox 390 a 480, fluxo vertical) para celular, servidas por `<picture>` ou por CSS. Mais barato que ampliar letra até a figura ficar com 3 caixas visíveis.

### Tema e cor do diagrama

29. Variável CSS não alcança `<img src>`: o SVG chamado como imagem abre em documento isolado e `var(--text)` lá dentro resolve para nada. Duas saídas: SVG inline no HTML (enxerga os tokens) ou duas versões compiladas (clara e escura) servidas por `<picture>` com `media="(prefers-color-scheme: dark)"`. Se o tema muda por atributo no `html` (`data-theme`), a consulta de mídia não acompanha; troque o `src` por script com `MutationObserver`.
30. Atributo de apresentação (`fill="..."`) não aceita `var()`. Troque cada cor fixa por `style="fill:var(--diagrama-cor-n, #original)"`: o valor original fica de reserva e a figura continua inteira fora da página. Propriedades cobertas: `fill`, `stroke`, `stop-color`, `flood-color`, `lighting-color`, `color`. Ignore `none`, `transparent`, `inherit`, `currentColor`, `var(` e `url(`. Varra também as regras do `<style>` interno.
31. Cada `<text>` com `fill` explícito (cor própria declarada, sem herança). Cores pelos tokens do projeto (`var(--accent)`, `var(--text)`, `var(--border)`); o mapa gerado (`--diagrama-cor-1 ... n`) é o ponto de partida para ligar cada variável a um token, com o tema escuro redefinindo só o que muda.
32. Paletas gravadas para arquivo exportado (sem página em volta): clara fundo `#ffffff`, texto `#182b3c`, caixa `#edf3f8`, linha `#14589c`; escura fundo `#162536`, texto `#f3f7fc`, caixa `#22374d`, linha `#aed5ff`. Extensão exuberante: paletas de assinatura por tema (fundo profundo, linha em acento saturado, caixa com gradiente de duas paradas), mantendo o mesmo conjunto de quatro papéis (fundo, texto, caixa, linha) para o script de troca continuar valendo.
33. SVG fora da página precisa levar tudo dentro: `xmlns`, `rect` de fundo, `font-family="system-ui,sans-serif"` no próprio elemento (sem herança lá fora), `<style>` interno com `var(--x, reserva)`. A cópia exportada sai sem `id` nem `class` na raiz (ganchos do CSS da página que colidiriam ao reinserir inline).
34. SVG colado de terceiros: sanitize com DOMParser antes de mostrar. Remova `script`, `foreignObject`, mídia embutida, atributos `on*` e endereços externos; mostre a prévia em `<img>` com URL `data:`, nunca como HTML ativo. Limites da oficina: 600.000 bytes de entrada, 80 linhas de relatório.

### Densidade e layout

35. Larguras de teste 390, 768 e 1280. A 390 não há rolagem horizontal; `viewBox` com `width:100%; height:auto`. Detector: `npx impeccable detect --json` em 1280 e em 390 (`--viewport 390x844`), que lê a página renderizada e mede letra pequena e tamanho de texto sem usar modelo de linguagem.
36. Setas rotuladas quando o tipo de chamada não é óbvio; no C4, verbo curto na relação ("lê", "publica", "gera aula"). Ids únicos entre figuras da mesma página; prefixe ao reinserir inline.
37. Anotação por forma: Gantt com `done`, `active` e `after` para dependência sem digitar data; pipeline com `classDef` por estado (ok, andando); eixo de linha do tempo alternando rótulos acima e abaixo; Kanban com o total de cartões no título da coluna (a coluna maior mostra onde o trabalho acumula).
38. Figura publicada leva legenda, a lista de relações (de, relação, para) e o texto-fonte junto do desenho. Os exemplos de catálogo são hipotéticos; ao reutilizar um formato, troque os elementos e confira os dois caminhos de cada decisão.
39. Movimento (gzip, esbuild 0.25, 26/07/2026): CSS/WAAPI 0 KB como primeira escolha; motion/mini 3,4 KB; Anime.js v4 13,2 KB (o `anime` global da v3 sumiu em abril de 2025); Motion 24,7 KB (43,9 em motion/react); GSAP 28,2 KB (46,1 com ScrollTrigger, gratuito desde a 3.13); Lottie-web cerca de 60 KB; Rive para personagem. Biblioteca só para linha do tempo com etapas, scrub ou morph de SVG. Extensão exuberante: seta que "corre" pelo caminho com `stroke-dasharray` e `stroke-dashoffset` em CSS puro, destaque em sequência dos nós de um fluxo (delay por índice) e estado final desenhado completo sem JavaScript.

### Editor de fluxo que recusa conexão (família 2)

40. Ordem de recusa em `motivoDaRecusa()`: nó inexistente; origem igual a destino; tipos proibidos (nada sai do fim, nada entra no início); duplicata; ciclo (DFS a partir do destino com conjunto `vistos`; se alcança a origem, a nova aresta fecha ciclo). Devolve string vazia quando vale, ou o motivo escrito.
41. `percursoIncompleto()`: DFS da entrada; devolve nós inalcançáveis e nós sem saída (exceto o final). Uma conexão válida ainda pode compor um processo incompleto, então valide o percurso à parte.
42. Documento versionado: `{ schemaVersion: 1, nodes, edges }`, limite de 16.000 caracteres na importação, rótulo de 1 a 60 caracteres, campos desconhecidos descartados, e cada aresta importada passa pela mesma `motivoDaRecusa()` da criação. Importação inválida não troca o estado: o desenho anterior fica e o motivo aparece escrito.
43. React Flow 12 (MIT): `isValidConnection` com a mesma DFS (via `getOutgoers`), contêiner com altura declarada (ex.: 480 px), `toObject()` para serializar nós, arestas e viewport, gravando `{ schemaVersion: 1, flow }`. tldraw exige license key em produção (marca "made with tldraw" na licença hobby). Excalidraw: MIT, sem marca, mas a colaboração em tempo real não vem no componente npm e entra no escopo do produto.
44. Extensão exuberante para o editor: três tipos de nó com identidade própria (gatilho, condição, ação) em tokens de cor distintos, minimapa, snap ao soltar, alça de conexão visível com alvo de 24 px ou mais, aresta animada no percurso validado e persistência do grafo em JSON versionado.
45. Cytoscape.js (3.34) roda headless em Node: calcule o arranjo no build e sirva as posições prontas. Layout `cose`, tamanho do nó por grau com `mapData(degree, 1, 6, 12, 36)`. Para milhares de nós, Sigma.js (WebGL) com Graphology; WebGPU (deck.gl 9.4, alpha em 02/09/2026) roda ao lado como experimento, com data de reavaliação.

## Especificações

### Catálogo de 36 tipos: pergunta, família e ferramenta

| Grupo | Tipos (nº do catálogo) | Pergunta que respondem | Ferramenta indicada |
|---|---|---|---|
| Fluxo e processo | fluxograma (1), raias (3), sequência (4), estados (5), jornada (6), casos de uso (7), linha do tempo (8), Gantt (9), Kanban (10) | O que acontece depois; quem faz; em que ordem; em que situação o item está | Mermaid; raias horizontais em D2 ou Graphviz com clusters; casos de uso em flowchart com elipses (PlantUML tem o tipo pronto) |
| Fluxo editável | fluxo de automação (2) | Como o cliente monta a própria sequência de e-mails (gatilho, espera, condição) | React Flow, tldraw, Excalidraw (família 2) |
| Estrutura | C4 contexto, contêiner, componentes (11 a 13), nuvem (14), blocos (15), rede (16), classes (17), ER (18), DFD (19), esteira (20), git graph (21) | O que existe, como se encaixa, por onde o dado passa | Mermaid (`C4Context`, `architecture-beta`, `block-beta`, `classDiagram`, `erDiagram`, `gitGraph`); topologia e nuvem em D2 (ícones e formas prontas) |
| Hierarquia | organograma (22), árvore de decisão (23), mapa mental (24), mapa do site (25), cinco causas (26), espinha de peixe (27), ciclo (28), pirâmide (29) | Quem responde a quem; que resposta para que combinação; causa raiz | Mermaid (`flowchart`, `mindmap`); pirâmide em SVG à mão (polígonos trapezoidais) |
| Relação e rede | matriz 2×2 (30), Venn (31), mapa de jornada (32), círculos concêntricos (33), grafo de força (34), hub e satélites (35), wireframe (36) | Onde cai, o que compartilha, quem liga com quem | Mermaid `quadrantChart`; Venn, concêntricos e wireframe em SVG à mão; jornada em tabela HTML; grafo em Cytoscape.js |

### Tipos de Mermaid citados no guia (11.16.1)

| Situação | Sintaxe | Estado |
|---|---|---|
| Fluxo, sequência, Gantt | `flowchart`, `sequenceDiagram`, `gantt` | estável |
| Blocos, pacote de rede, Kanban, gráfico XY | `block`, `packet`, `kanban`, `xychart` | estável |
| Arquitetura, radar, treemap | `architecture-beta`, `radar-beta`, `treemap-beta` | beta |
| Sankey | `sankey` | experimental |
| Acessibilidade e metadados | `accTitle`, `accDescr` geram `<title>` e `<desc>` no SVG | só se o SVG é preservado (PNG descarta) |

### Ferramentas, versões e custo

| Ferramenta | Versão no guia | Nota de custo ou licença |
|---|---|---|
| Mermaid | 11.16.1 (série 12 já na doc; fixe no `package.json`) | `mermaid.min.js` 3,4 MiB; ESM cerca de 30 KB; "Tiny Mermaid" com metade |
| `@mermaid-js/mermaid-cli` | 11.16.0 | Chromium headless via Puppeteer |
| D2 (Terrastruct) | 0.7.1 no texto; kit local 0.9.0 | open source; TALA fechado, marca-d'água sem licença |
| Graphviz | 16.0.0 (14/08/2026) | manutenção ativa |
| React Flow / xyflow | 12.11 | MIT |
| tldraw | atual | license key em produção |
| Excalidraw | atual | MIT, sem marca |
| Cytoscape.js | 3.34 | roda headless em Node |
| Sigma.js + Graphology | atual | WebGL, milhares de nós |

### Medidas da oficina de SVG legível

| Grandeza | Valor |
|---|---|
| Piso de letra efetiva a 390 px | 12 px |
| Letra de referência na dimensão exibida | 14 px ou mais |
| Larguras de exibição da oficina | 390, 768, 1280 |
| Fator de correção do exemplo | 3,08 (12 ÷ 3,9) |
| Exemplo antes | rótulos 15 px declarados, 4,9 efetivos; nota 12 declarados, 3,9 efetivos; 5 cores fixas em 15 usos |
| Exemplo depois | rótulos 46,2 declarados, 15,0 efetivos; nota 37 declarados, 12,0 efetivos; 5 variáveis com reserva |
| Limite de entrada | 600.000 bytes |
| Prefixo de variável | `--diagrama-cor-1`, `--diagrama-cor-2`, ... |
| Ids gerados | `fig-<slug do título>-titulo` e `fig-<slug>-descricao` |

### Oficinas do guia: o que cada uma calcula

| Oficina | Entrada | Cálculo e saída |
|---|---|---|
| Editor de fluxo que recusa conexão | quatro nós (rascunho, revisão, aprovação, fim), até 12 conexões | `motivoDaRecusa` (nó, autoligação, tipo, duplicata, ciclo por DFS); `percursoIncompleto`; exporta e importa `schemaVersion: 1` (limite 16.000 caracteres) e preserva o desenho se o arquivo for inválido |
| Levar o diagrama para fora da página | SVG inline com `data-od-background`, `data-od-box`, `data-od-line`, `data-od-arrow` | grava a paleta clara ou escura nos atributos, serializa cópia sem `id` e `class`, mostra como `<img>` `data:` e baixa o arquivo `processo-<tema>.svg` |
| SVG legível no celular e no escuro | código SVG colado, largura de exibição, título, descrição, fundo da prévia | sanitiza; tabela de letras ordenada da menor para a maior com a conta escrita; fator; inventário de cores com contagem; versão corrigida com mapa de variáveis |

### Critérios de aceite das oficinas

| Oficina | Aceite |
|---|---|
| Editor | recusa duplicata, ciclo, autoligação, nó ausente e tipo proibido com motivo escrito; arquivo inválido não apaga o desenho; rótulos sobrevivem a exportar e restaurar |
| Exportação | o arquivo abre fora do portal com fundo, cor e fonte; clara e escura usam as mesmas relações |
| SVG legível | nenhuma letra abaixo de 12 px a 390 px; rótulo dentro da caixa; viewBox calculado quando faltar; script, `foreignObject` e `on*` listados como removidos |

## Receitas

As receitas literais (Mermaid dos 36 tipos úteis, D2, DOT, SVG à mão, React Flow, Cytoscape, módulos de medida, cor por token, paletas, `<picture>`, CI) estão em `receitas/diagramas/diagramas-leadlovers.md`. Resumo de uso:

- Escolheu a ferramenta pela regra de uma dúzia: use o bloco do tipo no arquivo de receitas e rode `mermaid.parse()`.
- Figura vai ao celular: rode `medir()` no gate de build e, se falhar, aplique o fator.
- Figura vai para fora da página: `gravarPaleta()` mais `serializar()`.
- Editor de fluxo: `motivoDaRecusa()` na criação e na importação, a mesma função nos dois lugares.

## Prompts prontos

Contrato de qualquer pedido: quem usa, de onde parte, largura de exibição (390 px), fallback sem JavaScript, como medir. A figura nunca depende de runtime no navegador do leitor.

Arquitetura compilada na publicação:

```text
Descreva a arquitetura deste repositório e gere o diagrama em D2 com
contêineres por camada (cliente, servidor, dados, integrações externas).
- Compile o D2 para SVG no passo de build, nunca no navegador do leitor.
- Layout ELK; contêineres aninhados por camada; setas rotuladas quando o
  tipo de chamada não é óbvio.
- Injete os tokens do projeto (var(--accent), var(--text), var(--border));
  nenhuma cor fixa. Todo <text> com fill explícito e letra de 14 px ou mais
  na dimensão exibida.
- Se o desenho ficar denso ou exigir grupos aninhados, compare Mermaid e D2
  (a regra de 12 elementos é convenção, não limite técnico).
Aceite: o SVG final não referencia nenhuma biblioteca em runtime.
```

Mermaid por IA com portão de sintaxe:

```text
Gere o fluxograma em Mermaid (flowchart TD) do processo descrito abaixo usando
APENAS a sintaxe documentada na versão do meu package.json (mermaid 11.x).
Não use propriedade, tipo ou atalho que não esteja nessa documentação.
1. O código passa em mermaid.parse() sem erro. Confira à parte entradas,
   condições, retornos e destinos: o parser não valida o processo real.
2. Cada nó tem rótulo em português, sem abreviação inventada.
3. Se não tiver certeza de uma sintaxe, diga que não tem.
```

SVG para o celular:

```text
Gere o diagrama em SVG para exibir a 390 px de largura: nenhum texto abaixo
de 12 px nessa largura, cores só com currentColor ou var(--token) do tema,
e <title>, <desc>, role="img" e aria-labelledby no <svg>.
```

Auditoria de figura antes de publicar:

```text
Audite o SVG anexo nos dois temas do site (claro e escuro):
1. Confira o fill calculado de cada <text>, inclusive quando herdado, e marque
   letras menores que 14 px na dimensão exibida.
2. Calcule a letra efetiva a 390 px (tamanho x 390 / largura do viewBox) e
   aponte o que fica abaixo de 12 px, com o fator de correção.
3. Liste cores fixas e proponha o mapa de variáveis por token.
4. Devolva as correções em ordem de impacto, sem reescrever o arquivo inteiro.
```

Extensão exuberante (diagrama de abertura):

```text
Diagrama de arquitetura de abertura de página, compilado em D2 com layout ELK:
camadas em contêineres com gradiente de duas paradas, setas com pulso em
stroke-dashoffset (CSS puro, estado final completo sem JavaScript), grade
sutil de fundo, brilho por filter nos nós de entrada e saída. Duas versões
(clara e escura) pelas mesmas quatro funções de cor (fundo, texto, caixa,
linha). Medir a 390 px e a 1280 px; letra efetiva de 12 px ou mais nas duas.
```

Falhas típicas de agente para listar no pedido: exemplo velho (Anime v3), biblioteca pesada para um simples fade, seletor `[data-modo]` gravado no `html`, animação sem estado final visível sem JS. Peça versão e data no comentário do arquivo.

## Anti-padrões

1. Montar o construtor de fluxo do cliente com Mermaid (família errada para a tarefa).
2. Embarcar o runtime do Mermaid na página do leitor para mostrar uma figura que já podia estar pronta.
3. Chamar o SVG por `<img src>` esperando que o tema da página tinja o desenho (variáveis CSS não atravessam).
4. Escrever `fill="var(--x)"` em atributo de apresentação; só `style` aceita.
5. Desenhar o SVG olhando o monitor (viewBox 1200, letra 15) e descobrir 4,9 px no celular.
6. Ampliar a letra sem ampliar a caixa; o rótulo vaza.
7. Mais de uma pergunta por figura, ou dois níveis do C4 no mesmo quadro (contêiner com componente).
8. Fluxograma com mais de 15 caixas, raias acima de 5, sequência com mais de 8 mensagens, organograma de 5 níveis.
9. Seta de decisão sem condição escrita; animar a seta ambígua em vez de escrevê-la.
10. Jornada com humor inventado, matriz 2×2 com notas inventadas, Venn de 4 conjuntos ou usando a área como quantidade.
11. Esperar que o parser valide o processo: ele só valida a sintaxe.
12. `my-svg` em todos os arquivos por esquecer `-I`; ids colidindo ao inserir dois diagramas inline.
13. Importar JSON de fluxo trocando o estado antes de validar; importar sem passar pela mesma regra de recusa da criação.
14. Grafo de força com menos de 20 nós, ou rede de mais de 100 páginas tratada como Mermaid.
15. Padronizar um tipo beta (`architecture-beta`, `radar-beta`) sem conferir a versão do renderizador da plataforma de destino.
16. Deixar rótulo em `foreignObject` e exportar para fora do navegador (o texto some).

## Referências

- Guia Diagramas: https://brasilgeo.ai/leadlovers2026/design/diagramas/
- Pesquisa de fontes primárias com acesso em 18/08/2026; suporte do GitLab conferido em 10/09/2026; movimento medido em 26/07/2026.
- Mermaid: documentação oficial e releases no GitHub (11.16.1, 04/08/2026); `@mermaid-js/mermaid-cli`; `@mermaid-js/layout-elk`.
- D2 (Terrastruct), TALA; Graphviz 16.0.0; Kroki; rehype-mermaid; beautiful-mermaid; Structurizr; PlantUML.
- React Flow (xyflow 12.11); tldraw; Excalidraw; Cytoscape.js 3.34; Sigma.js; Graphology.
- C4 (Simon Brown); pixelmatch, Percy, Chromatic; skill Impeccable 4.5.0 (`npx impeccable detect`).
- Guias deste repositório: `10-mapas-diagramas-e-cenas-espaciais.md`, `19-galeria-de-18-formatos-visuais.md`; receitas em `receitas/diagramas/diagramas-leadlovers.md`.
