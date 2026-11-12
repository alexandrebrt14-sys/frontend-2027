# Receitas de diagramas (leadlovers2026)
Fonte: guia Diagramas do leadlovers2026, brasilgeo.ai/leadlovers2026/design/diagramas/ (2026). Texto de orientação em `orientacoes/diagramas/30-diagramas-leadlovers.md`.

## Mermaid: tipos do catálogo

Fluxograma de decisão (tipo 1): forma por passo, resposta escrita na seta; até 15 caixas.

```text
flowchart TD
  accTitle: Pedido de orçamento
  accDescr: Fluxo do pedido de orçamento com a decisão sobre o CNPJ
  A([Lead pede orçamento]) --> B{Tem CNPJ no cadastro?}
  B -- sim --> C[Robô responde o preço como pessoa]
  B -- não --> D[Pede o CNPJ antes do preço]
  D --> C
  C --> E[Cartão entra no CRM na coluna Orçado]
```

Raias (tipo 3): cada raia é um `subgraph`, a ordem define as faixas; até 5 raias.

```text
flowchart LR
  subgraph Lead
    A[Pergunta o preço no chat] --> B[Nada de resposta em 1 h]
    F[Recebe a proposta em 24 h]
  end
  subgraph Robô
    C[Responde com faixa de preço] --> D[Pergunta se quer proposta]
  end
  subgraph Comercial
    E[Recebe o cartão pronto]
  end
  B --> C
  D --> E --> F
```

Sequência (tipo 4): seta cheia chama, tracejada responde; até 8 mensagens.

```text
sequenceDiagram
  accTitle: Formulário ao robô
  participant V as Visitante
  participant F as Formulário
  participant C as CRM
  participant R as Robô
  V->>F: envia nome e WhatsApp
  F->>C: cria o cartão
  C->>R: dispara: cartão novo
  R-->>V: responde em 40 s
  R->>C: registra a resposta
```

Máquina de estados (tipo 5): todo estado tem saída, exceto o final.

```text
stateDiagram-v2
  [*] --> Novo
  Novo --> EmConversa : respondeu
  EmConversa --> Orçado : pediu proposta
  EmConversa --> Novo : sem resposta em 7 dias
  Orçado --> EmConversa : reabriu
  Orçado --> Cliente : fechou
  Cliente --> [*]
```

Jornada do usuário (tipo 6): uma linha por tarefa com nota de 1 a 5 e ator; só com pesquisa por trás das notas.

```text
journey
  title Jornada do paciente até fechar
  section Antes
    Vê o post: 3: Paciente
    Pergunta ao assistente: 4: Paciente
    Abre o guia do segmento: 4: Paciente
  section Contato
    Pede orçamento: 2: Paciente
    Sem resposta em 1 h: 1: Paciente
  section Fechamento
    Recebe a proposta: 5: Paciente, Comercial
```

Casos de uso (tipo 7): flowchart com nós em elipse, pois o Mermaid não tem o tipo nativo.

```text
flowchart LR
  TC([Time comercial]) --- U1((Ler o guia do segmento))
  TC --- U2((Assistir à aula))
  DN([Dono do negócio]) --- U2
  DN --- U3((Copiar o prompt pronto))
  ED([Editor do portal]) --- U4((Publicar guia novo))
  subgraph Portal Leadlovers
    U1
    U2
    U3
    U4
  end
```

Linha do tempo (tipo 8): um período por linha, eventos separados por dois-pontos.

```text
timeline
  title Publicações do portal
  mai : Menu Segmentos no ar
  jun : Aulas em vídeo e podcast
  jul : Hub de comércio eletrônico aberto
  ago : Roteiros de recepção
  set : Catálogo de gráficos
```

Gantt (tipo 9): `after` encadeia a dependência sem digitar data; `done` e `active` marcam a situação.

```text
gantt
  title Plano de 90 dias
  dateFormat YYYY-MM-DD
  axisFormat S%U
  section Base
    Fonte única de dados    :done,    a1, 2026-07-06, 14d
    Régua de reativação     :done,    a2, after a1, 14d
  section Atendimento
    Robô que responde preço :active,  b1, 2026-07-20, 21d
    Segmentos no CRM        :         b2, after b1, 21d
  section Medição
    Painel de uma página    :         c1, after b2, 21d
```

Kanban (tipo 10): colunas com itens indentados; o total de cartões no título mostra onde acumula.

```text
kanban
  A fazer
    Guia de escolas
    Aula de ilustração
    FAQ do glossário
  Fazendo
    Catálogo de diagramas
    Roteiros de recepção
  Revisão
    Guia de dentistas
  Publicado
    Catálogo de gráficos
    Menu Segmentos
```

C4 nível 1, contexto (tipo 11): o sistema, as pessoas e os sistemas externos; primeira figura de qualquer documentação.

```text
C4Context
  title Contexto do Portal Leadlovers
  Person(comercial, "Time comercial", "Lê guias e aulas")
  Person(dono, "Dono de negócio", "Copia prompts prontos")
  System(portal, "Portal Leadlovers", "Guias, aulas e prompts por segmento")
  System_Ext(nblm, "NotebookLM", "Gera vídeo e podcast")
  System_Ext(cf, "Cloudflare", "Publica o site")
  Rel(comercial, portal, "lê")
  Rel(dono, portal, "copia prompts")
  Rel(portal, nblm, "gera aula")
  Rel(portal, cf, "publica")
```

C4 nível 2, contêiner (tipo 12): tecnologia entre aspas, moldura do sistema; acima de 10 caixas, um sub-sistema por figura.

```text
C4Container
  title Contêineres do Portal Leadlovers
  System_Boundary(p, "Portal Leadlovers") {
    Container(site, "Site estático", "HTML + SVG", "Páginas compiladas")
    Container(worker, "Worker", "Cloudflare", "Serve e redireciona")
    ContainerDb(r2, "Mídia", "R2", "Vídeo e áudio das aulas")
    Container(gen, "Gerador de páginas", "Node", "Monta as páginas a partir do JSON")
    ContainerDb(json, "Conteúdo", "JSON por slug", "Fonte única dos guias")
    Container(aulas, "Aulas", "NotebookLM", "Vídeo e podcast")
  }
  Rel(worker, site, "serve")
  Rel(worker, r2, "aponta")
  Rel(json, gen, "lê")
  Rel(gen, site, "gera")
```

C4 nível 3, componentes (tipo 13): só o que existe no código; setas na ordem de execução.

```text
C4Component
  title Componentes do gerador de páginas
  Container_Boundary(g, "Gerador de páginas") {
    Component(leitor, "Leitor de JSON", "Node", "Carrega o conteúdo por slug")
    Component(molde, "Molde de página", "Template", "Monta o HTML")
    Component(svg, "Inliner de SVG", "Node", "Embute figuras e troca infinite pelo token")
    Component(lint, "Lint editorial", "Node", "Reprova voz de máquina e acento faltando")
    Component(llms, "Gerador de llms.txt", "Node", "Variantes v1 e v2")
    Component(disco, "Escritor em disco", "Node", "Grava as páginas")
  }
  Rel(leitor, molde, "entrega")
  Rel(molde, svg, "chama")
  Rel(svg, disco, "grava")
  Rel(disco, llms, "regenera")
  Rel(lint, leitor, "valida antes")
```

Arquitetura de nuvem (tipo 14, beta): grupo por provedor, serviço por caixa. O guia mostra só este começo do bloco; o D2 faz o mesmo com ícones e sai mais estável.

```text
architecture-beta
  group cf(cloud)[Cloudflare]
  group gh(cloud)[GitHub]
  service worker(server)[Worker] in cf
  service r2(disk)[R2] in cf
  service dns(internet)[DNS] in cf
  service cache(database)[Cache] in cf
```

Blocos (tipo 15): controle manual de posição por colunas; `space` abre vazio.

```text
block-beta
  columns 4
  form["Formulário do site"] cap["Captura de lead"] regua["Régua de e-mail"] crm["CRM"]
  space robo["Robô de WhatsApp"] painel["Painel de uma página"] space
  form --> cap
  cap --> regua
  regua --> crm
  robo --> cap
  crm --> painel
```

Diagrama de classes (tipo 17): cardinalidade nas setas.

```text
classDiagram
  class Lead {
    +String nome
    +String whatsapp
    +String segmento
    +String origem
    +responder()
    +moverPara(coluna)
  }
  class Cartao {
    +String coluna
    +String dono
    +Date criadoEm
    +mover()
  }
  class Mensagem {
    +String canal
    +String texto
    +Date enviadaEm
    +registrar()
  }
  Lead "1" --> "1" Cartao : gera
  Cartao "1" --> "*" Mensagem : tem
```

Entidade-relacionamento (tipo 18): até 15 tabelas por figura; o guia mostra o início do bloco, completado aqui com a tabela CONVERSA indicada na legenda.

```text
erDiagram
  SEGMENTO ||--o{ LEAD : possui
  LEAD ||--o{ CONVERSA : inicia
  SEGMENTO {
    int id PK
    string nome
    string familia
  }
  LEAD {
    int id PK
    int segmento_id FK
    string nome
  }
  CONVERSA {
    int id PK
    int lead_id FK
    string canal
    date iniciada_em
  }
```

Fluxo de dados, DFD (tipo 19): retângulo externo, círculo numerado para processo, cilindro para depósito, nome do dado na seta.

```text
flowchart LR
  F[Formulário do site] -- lead bruto --> P1((1 Validar e limpar))
  P1 -- lead válido --> P2((2 Rotear por segmento))
  P2 -- cartão --> CRM[CRM]
  D1[(D1 Base de duplicados)]
  D2[(D2 Regras por segmento)]
  P1 -. consulta .-> D1
  P2 -. grava .-> D2
```

Esteira, pipeline (tipo 20): `classDef` por estado.

```text
flowchart LR
  A[Fonte JSON]:::ok --> B[Gerar páginas]:::ok --> C[Lint editorial]:::ok --> D[Testes 520]:::ok --> E[Build llms.txt]:::andando --> F[Deploy]
  classDef ok fill:#14532D,color:#fff
  classDef andando fill:#8A6516,color:#fff
```

Grafo de commits (tipo 21): mostre só a forma dos ramos; trecho do guia.

```text
gitGraph
  commit
  commit
  branch feat/design-graficos-30-tipos
  checkout feat/design-graficos-30-tipos
  commit
  commit
  checkout main
  branch feat/segmento-dentistas-roteiros
  commit
  commit
  checkout main
```

Organograma (tipo 22): até 4 níveis.

```text
flowchart TD
  D[Direção] --- M[Marketing]
  D --- C[Comercial]
  D --- A[Atendimento]
  M --- M1[Conteúdo]
  M --- M2[Mídia paga]
  C --- C1[Pré-venda]
  A --- A1[Recepção]
  A --- A2[Robô]
```

Árvore de decisão (tipo 23): até 3 níveis de pergunta; trecho do guia.

```text
flowchart LR
  Q1{Lead pediu preço?}
  Q1 -- sim --> Q2{Tem CNPJ?}
  Q2 -- sim --> R1[Robô responde a faixa]
  Q2 -- não --> R2[Pede o CNPJ primeiro]
  Q1 -- não --> Q3{Perguntou horário?}
```

Mapa mental (tipo 24): ferramenta de rascunho, não entrega final.

```text
mindmap
  root((Guia de dentistas))
    Perfis de paciente
      Urgência
      Estética
      Plano
    Primeiro contato
      WhatsApp
      Instagram
    Objeções
      Preço
      Medo
```

Mapa do site (tipo 25): até 30 folhas; acima, contagem por ramo.

```text
flowchart TD
  R[/leadlovers2026/] --- S[segmentos/ 26]
  R --- D[design/ 6]
  R --- A[artigos/ 30]
  R --- P[playlist/ 109]
  R --- G[glossario/ 276 termos]
  S --- S1[dentistas/]
  S --- S2[restaurantes/]
  D --- D1[graficos/]
```

Árvore de cinco causas (tipo 26): um "por quê" por seta, até a decisão.

```text
flowchart TD
  E[Leads sem resposta em 1 h] -- por quê? --> C1[Recepção ocupada no balcão]
  C1 -- por quê? --> C2[Só uma pessoa atende o WhatsApp]
  C2 -- por quê? --> C3[Ninguém sabe a faixa de preço]
  C3 -- por quê? --> C4[Tabela de preço não existe por escrito]
  C4 -- por quê? --> C5[Dono decide preço caso a caso]
  style E fill:#F7EED9,stroke:#8A6516
```

Espinha de peixe (tipo 27): famílias de causa em subgraphs, fluxo da direita para a esquerda; trecho do guia.

```text
flowchart RL
  P[Carrinho abandonado]
  subgraph Preço
    p1[frete alto] --- p2[sem Pix]
  end
  subgraph Página
    g1[erro no checkout] --- g2[lenta no celular]
  end
  subgraph Pessoas
    s1[sem chat] --- s2[sem retorno]
  end
  Preço --> P
```

Ciclo (tipo 28): usar só quando o processo não termina.

```text
flowchart LR
  P[Planejar: meta e hipótese] --> F[Fazer: rodar o teste]
  F --> C[Checar: ler o painel]
  C --> A[Agir: manter ou reverter]
  A --> P
```

Matriz 2×2 (tipo 30): posições entre 0 e 1; sem nota inventada na hora.

```text
quadrantChart
  title Impacto por esforço
  x-axis Baixo esforço --> Alto esforço
  y-axis Baixo impacto --> Alto impacto
  quadrant-1 Planejar com calma
  quadrant-2 Fazer primeiro
  quadrant-3 Deixar para depois
  quadrant-4 Evitar
  Robô responde preço: [0.18, 0.82]
  Régua de reativação: [0.32, 0.72]
  CRM por segmento: [0.72, 0.86]
  Painel de uma página: [0.84, 0.76]
```

Hub e satélites (tipo 35): seta de ida e volta mostra o link bidirecional; acima de 100 páginas, passe para grafo.

```text
flowchart TB
  H((Guia de dentistas))
  A1[Artigo: robô responde preço] <--> H
  A2[Artigo: CRM move o cartão] <--> H
  V[Aula em vídeo] <--> H
  G[Glossário: dono da métrica] <--> H
  C[Guia de clínicas] <--> H
  P[Playlist: episódio 41] <--> H
```

## D2, Graphviz e comparação de ferramentas

Mesmo diagrama em Mermaid e em D2: o D2 desenha a caixa em volta do grupo; acima de uma dúzia de elementos, prefira D2 (do guia 10).

```text
flowchart TD
  UI[Frontend Next.js] --> API[API Routes]
  API --> DB[(Postgres)]
  API --> Cache[(Redis)]
```

```text
cliente: { ui: Frontend Next.js }
servidor: { api: API Routes; cache: Redis }
dados: { db: Postgres }
cliente.ui -> servidor.api
servidor.api -> dados.db
servidor.api -> servidor.cache
```

Topologia de rede (tipo 16) em D2: formas prontas, aresta tracejada para o que só acontece no deploy.

```text
internet: Internet { shape: circle }
cf: Cloudflare (borda) { shape: hexagon }
worker: Worker
r2: R2 (mídia) { shape: cylinder }
origem: Origem estática (build) { shape: page }
dns: DNS brasilgeo.ai
internet -> cf -> worker -> r2
cf -> dns: resolve
worker -> origem: lê no deploy { style.stroke-dash: 4 }
```

Compilação do D2 com ELK (depois troque as cores fixas por tokens e force `fill` em todo `<text>`).

```text
d2 --layout=elk arquitetura.d2 arquitetura.svg
```

Graphviz em DOT, a forma mínima.

```text
digraph { Conteúdo -> Revisão; Revisão -> Publicação; }
```

## Mermaid no build: validar e compilar

Portão de sintaxe: `mermaid.parse()` devolve uma Promise; a rejeição vira falha do gate. Não valida o processo real.

```ts
import mermaid from "mermaid";
export async function validar(texto: string) {
  try { await mermaid.parse(texto); return true; } catch { return false; }  // barra sintaxe errada da IA
}
// na publicação:  npx mmdc -i docs/arquitetura.mmd -o public/arquitetura.svg
```

Comando de build do guia: `-I` dá id único por SVG; `-c` passa `themeVariables` e `htmlLabels`; `-p` configura o Puppeteer (sandbox em CI Linux).

```text
mmdc -i arquitetura.mmd -o public/arquitetura.svg -I arquitetura
```

Extensão: arquivo de configuração para `-c`, com uma paleta por tema em hexadecimal (`var()` não vale em `themeVariables`) e rótulos em `<text>`.

```json
{
  "theme": "base",
  "securityLevel": "strict",
  "flowchart": { "htmlLabels": false },
  "themeVariables": {
    "background": "#162536",
    "primaryColor": "#22374d",
    "primaryTextColor": "#f3f7fc",
    "lineColor": "#aed5ff",
    "primaryBorderColor": "#aed5ff",
    "fontSize": "16px"
  }
}
```

## SVG à mão: pirâmide, Venn, concêntricos, wireframe

Pirâmide de níveis (tipo 29): faixas trapezoidais, largura cresce 100 px por degrau; a largura não codifica nada e a legenda diz isso.

```html
<svg viewBox="0 0 680 256">
  <!-- uma faixa por nível; largura cresce 100 px por degrau -->
  <polygon points="190,16 490,16 530,58 150,58" fill="var(--ll-navy-head)"/>
  <text x="340" y="36" text-anchor="middle" fill="#fff">10 · Autônoma</text>
  <polygon points="230,62 450,62 500,104 180,104" fill="var(--ll)"/>
  <text x="340" y="82" text-anchor="middle" fill="#fff">7 a 9 · Instrumentada</text>
  <!-- … -->
</svg>
```

Venn (tipo 31): dois ou três círculos com transparência, nome do conjunto fora, elementos na região certa.

```html
<svg viewBox="0 0 680 262">
  <circle cx="260" cy="130" r="100" fill="var(--ll)" fill-opacity="0.25" stroke="var(--ll)"/>
  <circle cx="420" cy="130" r="100" fill="var(--ll-navy-head)" fill-opacity="0.25" stroke="var(--ll-navy-head)"/>
  <text x="190" y="135" text-anchor="middle">ChatGPT, Claude</text>
  <text x="340" y="135" text-anchor="middle">Perplexity</text>
  <text x="490" y="135" text-anchor="middle">Gemini</text>
</svg>
```

Círculos concêntricos (tipo 33): mesmo centro, raios crescentes, núcleo mais escuro.

```html
<svg viewBox="0 0 680 276">
  <circle cx="340" cy="138" r="120" fill="var(--ll)" fill-opacity="0.12"/>
  <circle cx="340" cy="138" r="82"  fill="var(--ll)" fill-opacity="0.28"/>
  <circle cx="340" cy="138" r="44"  fill="var(--ll-navy-head)"/>
  <text x="340" y="143" text-anchor="middle" fill="#fff">Núcleo</text>
</svg>
```

Esboço de tela, wireframe (tipo 36): retângulos neutros, X onde vai mídia, um único destaque para a ação principal.

```html
<svg viewBox="0 0 680 270" style="font-family: inherit">
  <rect x="150" y="16" width="380" height="240" fill="none" stroke="var(--neutral-ink)"/>
  <rect x="160" y="26" width="360" height="30" fill="var(--neutral-soft)"/>   <!-- cabeçalho -->
  <rect x="160" y="66" width="360" height="60" fill="var(--neutral-soft)"/>   <!-- hero -->
  <rect x="160" y="136" width="230" height="70" fill="var(--neutral-soft)"/>  <!-- mídia -->
  <path d="M160,136 L390,206 M390,136 L160,206" stroke="var(--neutral-ink)"/>  <!-- X = mídia -->
  <rect x="400" y="136" width="120" height="30" fill="var(--ll)"/>            <!-- ação principal -->
</svg>
```

Mapa de jornada (tipo 32): tabela HTML de canais por etapa, preenchida só com pesquisa; trecho do guia.

```html
<table>
  <thead><tr><th>Canal</th><th>Descobre</th><th>Pesquisa</th><th>Compara</th><th>Decide</th><th>Volta</th></tr></thead>
  <tbody>
    <tr><th>Instagram</th><td>●</td><td></td><td></td><td></td><td></td></tr>
    <tr><th>Assistente de IA</th><td></td><td>●</td><td>●</td><td></td><td></td></tr>
    <tr><th>Site</th><td></td><td></td><td>●</td><td>●</td><td></td></tr>
    <tr><th>WhatsApp</th><td></td><td></td><td></td><td>●</td><td></td></tr>
    <tr><th>E-mail</th><td></td><td></td><td></td><td></td><td>●</td></tr>
  </tbody>
</table>
```

## Famílias 2 e 3: editor de fluxo e grafo de rede

Fluxo de automação (tipo 2) em React Flow: cada tipo de peça é um nó com entradas e saídas definidas; o JSON de nós e arestas é o que o motor executa.

```jsx
import { ReactFlow } from '@xyflow/react';
const nodes = [
  { id: 'g', type: 'gatilho', position: { x: 0, y: 0 },   data: { label: 'Baixou o e-book' } },
  { id: 'e1', type: 'email', position: { x: 220, y: 0 },  data: { label: 'E-mail 1: boas-vindas' } },
  { id: 'w', type: 'espera', position: { x: 440, y: 0 },  data: { dias: 2 } },
  { id: 'c', type: 'condicao', position: { x: 620, y: 0 }, data: { pergunta: 'Abriu?' } },
  { id: 'e2', type: 'email', position: { x: 840, y: -60 }, data: { label: 'E-mail 2' } },
  { id: 'r', type: 'email', position: { x: 840, y: 60 },  data: { label: 'Reenvio com outro assunto' } }
];
const edges = [
  { id: 'g-e1', source: 'g', target: 'e1' }, { id: 'e1-w', source: 'e1', target: 'w' },
  { id: 'w-c', source: 'w', target: 'c' },
  { id: 'c-sim', source: 'c', sourceHandle: 'sim', target: 'e2', label: 'sim' },
  { id: 'c-nao', source: 'c', sourceHandle: 'nao', target: 'r', label: 'não' }
];
<ReactFlow nodes={nodes} edges={edges} nodeTypes={pecasDaRegua} fitView />
```

React Flow com recusa de ciclo (`isValidConnection`), contêiner de altura declarada e `toObject()` para persistir.

```jsx
import { useCallback, useState } from "react";
import { ReactFlow, getOutgoers, addEdge, applyNodeChanges, applyEdgeChanges } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
// A mesma busca em profundidade da oficina, com os utilitários do React Flow.
function conexaoValida(conexao, nodes, edges) {
  if (conexao.source === conexao.target) return false;
  const destino = nodes.find((n) => n.id === conexao.target);
  if (!destino) return false;
  const vistos = new Set();
  const alcancaOrigem = (no) => {
    if (no.id === conexao.source) return true;
    if (vistos.has(no.id)) return false;
    vistos.add(no.id);
    return getOutgoers(no, nodes, edges).some(alcancaOrigem);
  };
  return !alcancaOrigem(destino);
}
export function FluxoAprovacao({ inicial }) {
  const [nodes, setNodes] = useState(inicial.nodes);
  const [edges, setEdges] = useState(inicial.edges);
  const onConnect = useCallback(
    (conexao) => setEdges((atuais) => addEdge(conexao, atuais)),
    []
  );
  return (
    <div style={{ height: 480 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={(mud) => setNodes((n) => applyNodeChanges(mud, n))}
        onEdgesChange={(mud) => setEdges((e) => applyEdgeChanges(mud, e))}
        onConnect={onConnect}
        isValidConnection={(c) => conexaoValida(c, nodes, edges)}
        onInit={(instancia) => {
          // toObject() inclui viewport; grave { schemaVersion: 1, flow: ... }
          // e valide esse documento antes de setNodes, setEdges e setViewport.
          window.__fluxo = instancia;
        }}
        fitView
      />
    </div>
  );
}
```

Regras de recusa e percurso do editor nativo: a função que devolve o motivo e a que acha o processo incompleto.

```js
// Regras que uma conexão precisa passar antes de entrar no grafo.
// Devolve uma string vazia quando a conexão é válida, ou o motivo da recusa.
export function motivoDaRecusa(grafo, conexao) {
  const origem = grafo.nodes.find((n) => n.id === conexao.source);
  const destino = grafo.nodes.find((n) => n.id === conexao.target);
  if (!origem || !destino) return "A conexão aponta para um nó ausente.";
  if (origem.id === destino.id) return "Um nó não pode apontar para si mesmo.";
  if (origem.type === "end" || destino.type === "start") {
    return "A publicação encerra o processo e o rascunho é a entrada.";
  }
  const repetida = grafo.edges.some(
    (e) => e.source === conexao.source && e.target === conexao.target
  );
  if (repetida) return "Esta conexão já existe.";
  // Se o destino já alcança a origem, a nova aresta fecharia um ciclo.
  if (alcanca(grafo, destino.id, origem.id)) {
    return "Esta conexão criaria um ciclo; o processo é acíclico.";
  }
  return "";
}
// Busca em profundidade: partindo de `de`, algum caminho chega a `ate`?
// O conjunto `vistos` impede revisitar nós e garante que a busca termina
// mesmo num grafo que já tivesse um ciclo por outro motivo.
export function alcanca(grafo, de, ate, vistos = new Set()) {
  if (de === ate) return true;
  if (vistos.has(de)) return false;
  vistos.add(de);
  return grafo.edges
    .filter((e) => e.source === de)
    .some((e) => alcanca(grafo, e.target, ate, vistos));
}
// Percurso completo: todos os nós alcançáveis a partir da entrada e
// nenhum nó sem saída além do final.
export function percursoIncompleto(grafo, entrada = "inicio", saida = "fim") {
  const vistos = new Set();
  const visitar = (id) => {
    if (vistos.has(id)) return;
    vistos.add(id);
    grafo.edges.filter((e) => e.source === id).forEach((e) => visitar(e.target));
  };
  visitar(entrada);
  const inalcancaveis = grafo.nodes.filter((n) => !vistos.has(n.id));
  const semSaida = grafo.nodes.filter(
    (n) => n.id !== saida && !grafo.edges.some((e) => e.source === n.id)
  );
  return { inalcancaveis, semSaida };
}
```

Documento versionado: exportar e importar com `schemaVersion`, limite de caracteres e a mesma regra de recusa; importação inválida não troca o estado.

```js
import { motivoDaRecusa } from "./validar-conexao.js";
// Documento versionado: o número permite recusar formatos desconhecidos
// e migrar formatos antigos de propósito, com função própria.
const VERSAO = 1;
const LIMITE = 16000; // caracteres aceitos no campo de importação
export function exportar(grafo) {
  const texto = JSON.stringify({ schemaVersion: VERSAO, ...grafo }, null, 2);
  const url = URL.createObjectURL(
    new Blob([texto], { type: "application/json;charset=utf-8" })
  );
  const a = Object.assign(document.createElement("a"), {
    href: url, download: `fluxo-v${VERSAO}.json`
  });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return texto;
}
// Valida um texto recebido e devolve um grafo limpo. Lança erro com motivo
// legível; quem chama só troca o estado depois que a função devolve.
export function importar(texto, modelo) {
  if (texto.length > LIMITE) throw new Error("Arquivo maior que o limite.");
  const bruto = JSON.parse(texto); // SyntaxError sobe para quem chama
  if (!bruto || bruto.schemaVersion !== VERSAO) {
    throw new Error("Versão não reconhecida. Use schemaVersion 1.");
  }
  if (!Array.isArray(bruto.nodes) || !Array.isArray(bruto.edges)) {
    throw new Error("Faltam nós ou conexões.");
  }
  const limpo = { nodes: [], edges: [] };
  for (const esperado of modelo.nodes) {
    const achados = bruto.nodes.filter((n) => n && n.id === esperado.id);
    const rotulo = achados.length === 1 ? String(achados[0].label || "").trim() : "";
    if (!rotulo || rotulo.length > 60 || achados[0].type !== esperado.type) {
      throw new Error(`Nó ${esperado.id} inválido.`);
    }
    // Campos desconhecidos ficam de fora: só entra o que o modelo conhece.
    limpo.nodes.push({ ...esperado, label: rotulo });
  }
  for (const c of bruto.edges) {
    if (!c || typeof c.source !== "string" || typeof c.target !== "string") {
      throw new Error("Conexão sem origem ou destino válido.");
    }
    const motivo = motivoDaRecusa(limpo, c); // a mesma regra da criação
    if (motivo) throw new Error(motivo);
    limpo.edges.push({ source: c.source, target: c.target });
  }
  return limpo;
}
// Uso: try { grafo = importar(campo.value, modelo); desenhar(); }
//      catch (e) { status.textContent = `Importação recusada; desenho preservado. ${e.message}`; }
```

Grafo de rede (tipo 34) em Cytoscape.js: tamanho do nó por grau, layout `cose`; para milhares de nós, Sigma.js com Graphology. Nota de extensão: o Cytoscape não resolve `var()` no estilo; leia o token com `getComputedStyle` e passe a cor como valor.

```js
const cy = cytoscape({
  container: document.getElementById('grafo'),
  elements: [
    { data: { id: 'Leadlovers' } }, { data: { id: 'Brasil GEO' } }, { data: { id: 'NAIA' } },
    { data: { id: 'Conc. A' } }, { data: { id: 'Conc. B' } },
    { data: { source: 'Leadlovers', target: 'Brasil GEO' } },
    { data: { source: 'Leadlovers', target: 'NAIA' } },
    { data: { source: 'Conc. A', target: 'Conc. B' } }
    // ... uma aresta por citação
  ],
  layout: { name: 'cose', animate: false },
  style: [{ selector: 'node', style: { width: 'mapData(degree, 1, 6, 12, 36)', height: 'mapData(degree, 1, 6, 12, 36)',
            'background-color': 'var(--ll-navy-head)', label: 'data(id)', 'font-size': 14 } }]
});
```

## SVG legível: medida de letra, cor por token, correção

Módulo de medida: letra efetiva = tamanho × largura exibida ÷ largura do viewBox; o fator leva a menor letra ao piso de 12 px. Roda no navegador ou em Node com jsdom ou linkedom.

```js
// Letra efetiva: tamanho declarado × largura exibida ÷ largura do viewBox.
// Roda no navegador ou no Node com um DOM (jsdom, linkedom).
const PISO = 12;
export function larguraBase(svg) {
  const vb = (svg.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
  if (vb.length === 4 && vb.every(Number.isFinite) && vb[2] > 0) return vb[2];
  const w = parseFloat(svg.getAttribute("width") || "");
  return Number.isFinite(w) && w > 0 ? w : null; // sem viewBox, vale o width
}
// Tamanho declarado: atributo, style ou herança do pai, em px.
function tamanhoDeclarado(no) {
  for (let n = no; n && n.nodeType === 1; n = n.parentNode) {
    const style = n.getAttribute("style") || "";
    const m = style.match(/font-size\s*:\s*([\d.]+)(px)?/i);
    if (m) return parseFloat(m[1]);
    const attr = parseFloat(n.getAttribute("font-size") || "");
    if (Number.isFinite(attr)) return attr;
  }
  return 16; // padrão do navegador quando nada foi declarado
}
export function medir(svg, exibida = 390) {
  const base = larguraBase(svg);
  const linhas = [];
  for (const t of svg.querySelectorAll("text")) {
    if (!t.textContent.trim()) continue;
    const declarado = tamanhoDeclarado(t);
    const efetivo = base ? (declarado * exibida) / base : null;
    linhas.push({ texto: t.textContent.trim(), declarado, efetivo });
  }
  linhas.sort((a, b) => a.efetivo - b.efetivo);
  const menor = linhas[0] ? linhas[0].efetivo : null;
  // Fator que leva a menor letra ao piso de 12 px, arredondado para cima.
  const fator = menor !== null && menor < PISO ? Math.ceil((PISO / menor) * 100) / 100 : 1;
  return { base, linhas, menor, fator, abaixo: linhas.filter((l) => l.efetivo < PISO).length };
}
// Uso num gate de build: const r = medir(svg, 390);
// if (r.abaixo) throw new Error(`${r.abaixo} texto(s) abaixo de 12 px; fator ${r.fator}`);
```

Cor por token: troca cada cor fixa por `var(--diagrama-cor-n, original)` em `style` (atributo de apresentação não aceita `var()`) e gera o mapa CSS.

```js
// Troca cada cor fixa por var(--diagrama-cor-n, cor original).
// A cor original fica de reserva: fora da página, nada se perde.
const PROPS = ["fill", "stroke", "stop-color", "flood-color", "lighting-color", "color"];
function fixa(v) {
  const s = (v || "").trim().toLowerCase();
  if (!s || ["none", "transparent", "inherit", "currentcolor"].includes(s)) return false;
  return !s.startsWith("var(") && !s.startsWith("url(");
}
export function coresPorToken(svg) {
  const nomes = new Map(); // valor → nome da variável
  const nome = (v) => {
    const k = v.toLowerCase();
    if (!nomes.has(k)) nomes.set(k, `--diagrama-cor-${nomes.size + 1}`);
    return nomes.get(k);
  };
  for (const n of [svg, ...svg.querySelectorAll("*")]) {
    for (const p of PROPS) {
      const v = n.getAttribute(p);
      if (!fixa(v)) continue;
      // Atributo de apresentação não aceita var(): a cor passa para o style,
      // que tem prioridade sobre o atributo.
      n.removeAttribute(p);
      const st = (n.getAttribute("style") || "").trim();
      n.setAttribute("style", `${st ? st.replace(/;?\s*$/, ";") : ""}${p}:var(${nome(v)}, ${v.trim()})`);
    }
  }
  // Mapa para o CSS da página: ligue cada variável ao token do seu tema.
  const css = [":root {", ...[...nomes].map(([v, n]) => `  ${n}: var(--color-text); /* era ${v} */`), "}",
    ':root[data-theme="dark"] {', "  /* redefina aqui só o que muda no tema escuro */", "}"].join("\n");
  return { svg, css, total: nomes.size };
}
```

Exemplo da oficina já corrigido (letras vezes 3,08, cores por variável com reserva, nome e descrição na raiz): modelo para o pedido ao agente.

```html
<!-- O exemplo da oficina depois da correção, para exibir a 390 px.
     Letras × 3,08; cores por variável com reserva; nome acessível na raiz. -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 360" role="img"
     aria-labelledby="fluxo-lead-titulo fluxo-lead-descricao">
  <title id="fluxo-lead-titulo">Fluxo do lead até a conversa com vendas</title>
  <desc id="fluxo-lead-descricao">O lead entra pelo formulário, recebe a sequência
    de e-mails e chega à conversa com vendas. Setas ligam as três etapas na ordem.</desc>
  <style>
    .fundo { fill: var(--diagrama-fundo, #ffffff); }
    .caixa { fill: var(--diagrama-caixa, #f1f3f8); stroke: var(--diagrama-cor-1, #1e2365); stroke-width: 3; }
    .seta  { stroke: var(--diagrama-cor-2, #999999); fill: var(--diagrama-cor-2, #999999); stroke-width: 3; }
    text   { fill: var(--diagrama-cor-1, #1e2365); font-family: Arial, sans-serif; font-size: 46.2px; }
    .nota  { fill: var(--diagrama-cor-3, #6b6b6b); font-size: 37px; }
  </style>
  <rect class="fundo" width="1200" height="360"/>
  <rect class="caixa" x="40" y="120" width="330" height="110" rx="12"/>
  <text x="205" y="190" text-anchor="middle">Lead entra</text>
  <path class="seta" d="M370 175 H440"/><path class="seta" d="M430 165 L450 175 L430 185 Z"/>
  <rect class="caixa" x="450" y="120" width="300" height="110" rx="12"/>
  <text x="600" y="190" text-anchor="middle">E-mails</text>
  <path class="seta" d="M750 175 H820"/><path class="seta" d="M810 165 L830 175 L810 185 Z"/>
  <rect class="caixa" x="830" y="120" width="330" height="110" rx="12"/>
  <text x="995" y="190" text-anchor="middle">Vendas</text>
  <text class="nota" x="600" y="320" text-anchor="middle">Exemplo didático</text>
</svg>
<!-- Na página: :root { --diagrama-cor-1: var(--color-text); --diagrama-cor-2: var(--color-muted); }
     e, no tema escuro, só o que muda. O cinza #bbbbbb da nota original ficaria apagado
     sobre branco; o modelo usa #6b6b6b de reserva. -->
```

Resolução de unidade e escala de `transform` da oficina (o que o módulo simples acima não cobre): pt, em, rem, %, nomes de tamanho, e `scale()` ou `matrix()` nos ancestrais.

```js
function emPx(valor, herdado) {
  if (!valor) return null;
  const m = /^\s*(-?\d*\.?\d+)\s*(px|pt|em|rem|%|)\s*$/i.exec(valor);
  if (!m) {
    const nomes = { small: 13, medium: 16, large: 18, "x-small": 10, "xx-small": 9, "x-large": 24, smaller: herdado / 1.2, larger: herdado * 1.2 };
    return nomes[valor.trim().toLowerCase()] || null;
  }
  const v = parseFloat(m[1]);
  switch (m[2].toLowerCase()) {
    case "pt": return v * 4 / 3;
    case "em": return v * herdado;
    case "rem": return v * 16;
    case "%": return v / 100 * herdado;
    default: return v;
  }
}
function escalaDaTransformacao(n, raizSvg) {
  let fator = 1;
  for (let p = n; p && p !== raizSvg && p.nodeType === 1; p = p.parentNode) {
    const t = p.getAttribute("transform");
    if (!t) continue;
    const re = /(scale|matrix)\s*\(([^)]*)\)/gi;
    let m;
    while ((m = re.exec(t))) {
      const nums = m[2].split(/[\s,]+/).filter(Boolean).map(Number);
      if (m[1].toLowerCase() === "scale" && nums.length) {
        const sx = nums[0], sy = nums.length > 1 ? nums[1] : nums[0];
        fator *= Math.sqrt(Math.abs(sx * sy));
      } else if (nums.length >= 4) {
        fator *= Math.sqrt(Math.abs(nums[0] * nums[3] - nums[1] * nums[2]));
      }
    }
  }
  return fator || 1;
}
```

Correção de letra da oficina: grava o novo tamanho em `style` (vence o atributo), limpa `font-size` dos `tspan` e, sem viewBox, cria um a partir de `width` e `height`.

```js
// Sem viewBox, a figura não encolhe junto com a tela; grava a partir de width e height.
if (medida.base.fonte === "width") {
  const h = medida.base.altura || parseFloat(svg.getAttribute("height")) || medida.base.largura;
  svg.setAttribute("viewBox", "0 0 " + medida.base.largura + " " + h);
}
if (opcoes.fator > 1) {
  for (const l of medida.linhas) {
    const novo = Math.ceil(l.declarado * opcoes.fator * 10) / 10;
    const st = (l.no.getAttribute("style") || "").replace(/(?:^|;)\s*font-size\s*:[^;]*/gi, "").replace(/^;+/, "");
    l.no.setAttribute("style", (st ? st.replace(/;?\s*$/, ";") : "") + "font-size:" + novo + "px");
    for (const s of Array.from(l.no.getElementsByTagNameNS(SVG_NS, "tspan"))) {
      if (s.hasAttribute("font-size")) s.removeAttribute("font-size");
      const ss = (s.getAttribute("style") || "").replace(/(?:^|;)\s*font-size\s*:[^;]*/gi, "").replace(/^;+/, "");
      if (ss.trim()) s.setAttribute("style", ss); else s.removeAttribute("style");
    }
  }
}
```

Constantes da oficina e prévia segura: o SVG colado é lido como XML, nunca injetado como HTML; script, `foreignObject`, mídia embutida e `on*` saem antes da prévia.

```js
const SVG_NS = "http://www.w3.org/2000/svg";
const PISO = 12;
const LIMITE_BYTES = 600000;
const LIMITE_LINHAS = 80;
// Prévia: <img> com URL data:, nunca HTML ativo.
// img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(texto);
```

Entrada de teste da oficina, com três defeitos de propósito (letra 15 em viewBox 1200, cores fixas, sem nome na raiz): serve de caso do gate de build.

```html
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="360" viewBox="0 0 1200 360">
  <rect width="1200" height="360" fill="#ffffff"/>
  <g font-family="Arial, sans-serif" font-size="15">
    <rect x="40" y="120" width="300" height="110" rx="12" fill="#f1f3f8" stroke="#1e2365" stroke-width="3"/>
    <text x="190" y="182" text-anchor="middle" fill="#1e2365">Lead entra pelo formulário</text>
    <path d="M340 175 H440" stroke="#999999" stroke-width="3"/>
    <path d="M430 165 L450 175 L430 185 Z" fill="#999999"/>
    <rect x="450" y="120" width="300" height="110" rx="12" fill="#f1f3f8" stroke="#1e2365" stroke-width="3"/>
    <text x="600" y="182" text-anchor="middle" fill="#1e2365">Sequência de e-mails</text>
    <path d="M750 175 H850" stroke="#999999" stroke-width="3"/>
    <path d="M840 165 L860 175 L840 185 Z" fill="#999999"/>
    <rect x="860" y="120" width="300" height="110" rx="12" fill="#f1f3f8" stroke="#1e2365" stroke-width="3"/>
    <text x="1010" y="182" text-anchor="middle" fill="#1e2365">Conversa com vendas</text>
    <text x="600" y="300" text-anchor="middle" font-size="12" fill="#bbbbbb">Exemplo didático, sem dados reais</text>
  </g>
</svg>
```

Extensão: quebra de rótulo por largura da caixa para o script de build (depois de ampliar a letra, o texto precisa caber). Heurística de 0,55 de largura média por caractere; ajuste por fonte.

```js
// Extensão: devolve as linhas de um rótulo para caber numa caixa.
export function quebrarRotulo(texto, larguraCaixa, letra, respiro = 16) {
  const porLinha = Math.max(1, Math.floor((larguraCaixa - 2 * respiro) / (letra * 0.55)));
  const linhas = [];
  let atual = "";
  for (const palavra of texto.split(/\s+/)) {
    const prox = atual ? atual + " " + palavra : palavra;
    if (prox.length > porLinha && atual) { linhas.push(atual); atual = palavra; }
    else atual = prox;
  }
  if (atual) linhas.push(atual);
  return linhas; // gere um <tspan x=".." dy="1.2em"> por linha e some (linhas.length-1) × 1.2 × letra à altura da caixa
}
```

## Levar o diagrama para fora da página

Gravar a paleta no próprio SVG e serializar uma cópia sem `id` e `class`, com `xmlns`; depois mostrar como `<img>` `data:` e baixar o arquivo. Paleta clara (`#ffffff`, `#182b3c`, `#edf3f8`, `#14589c`) e escura (`#162536`, `#f3f7fc`, `#22374d`, `#aed5ff`).

```js
// Grava a paleta no próprio SVG e produz as três saídas: inline (já está
// na página), <img> com URL data: e arquivo para download.
const PALETAS = {
  light: { fundo: "#ffffff", texto: "#182b3c", caixa: "#edf3f8", linha: "#14589c" },
  dark:  { fundo: "#162536", texto: "#f3f7fc", caixa: "#22374d", linha: "#aed5ff" }
};
export function gravarPaleta(svg, nome) {
  const p = PALETAS[nome];
  svg.querySelector("[data-od-background]").setAttribute("fill", p.fundo);
  svg.querySelectorAll("[data-od-box]").forEach((el) => {
    el.setAttribute("fill", p.caixa);
    el.setAttribute("stroke", p.linha);
  });
  svg.querySelectorAll("text").forEach((el) => {
    el.setAttribute("fill", p.texto);
    // Fora da página não há herança: a família precisa estar no elemento.
    if (!el.getAttribute("font-family")) el.setAttribute("font-family", "system-ui,sans-serif");
  });
  svg.querySelectorAll("[data-od-line]").forEach((el) => el.setAttribute("stroke", p.linha));
  svg.querySelectorAll("[data-od-arrow]").forEach((el) => el.setAttribute("fill", p.linha));
}
// Serializa uma cópia sem id nem class: fora da página esses ganchos só
// serviriam ao CSS que o destino não tem, e colidiriam ao reinserir inline.
export function serializar(svg) {
  const copia = svg.cloneNode(true);
  copia.removeAttribute("id");
  copia.removeAttribute("class");
  if (!copia.getAttribute("xmlns")) copia.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return new XMLSerializer().serializeToString(copia);
}
export function comoImagem(img, texto) {
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(texto);
}
export function baixar(texto, nome) {
  const url = URL.createObjectURL(new Blob([texto], { type: "image/svg+xml;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: nome });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000); // libera a memória
}
// Uso: gravarPaleta(svg, select.value); const xml = serializar(svg);
//      comoImagem(img, xml); botao.onclick = () => baixar(xml, `processo-${select.value}.svg`);
```

SVG autocontido: tudo o que o destino precisa vai dentro do arquivo; `var()` com valor de reserva funciona mesmo onde a variável não existe.

```html
<!-- Modelo autocontido: tudo o que o destino precisa está dentro do arquivo. -->
<svg xmlns="http://www.w3.org/2000/svg" width="360" height="340" viewBox="0 0 360 340"
     role="img" aria-labelledby="t d">
  <!-- Nome e descrição: lidos quando o SVG estiver inline; como <img>, escreva o alt. -->
  <title id="t">Do rascunho à versão aprovada</title>
  <desc id="d">Rascunho segue para revisão. A revisão libera a versão aprovada.</desc>
  <!-- Estilo dentro do arquivo: vale em qualquer destino. O var() tem valor
       de reserva, então funciona mesmo onde a variável não existe. -->
  <style>
    .fundo { fill: var(--fundo, #ffffff); }
    .caixa { fill: var(--caixa, #edf3f8); stroke: var(--linha, #14589c); stroke-width: 2; }
    .linha { fill: none; stroke: var(--linha, #14589c); stroke-width: 3; }
    .seta  { fill: var(--linha, #14589c); }
    text   { fill: var(--texto, #182b3c); font-family: system-ui, sans-serif; font-size: 18px; }
  </style>
  <rect class="fundo" width="360" height="340"/>
  <rect class="caixa" x="30" y="24" width="300" height="66" rx="8"/>
  <text x="180" y="65" text-anchor="middle">Rascunho</text>
  <path class="linha" d="M180 90 V122"/><path class="seta" d="M174 116 L180 126 L186 116 Z"/>
  <rect class="caixa" x="30" y="126" width="300" height="66" rx="8"/>
  <text x="180" y="167" text-anchor="middle">Revisão</text>
  <path class="linha" d="M180 192 V224"/><path class="seta" d="M174 218 L180 228 L186 218 Z"/>
  <rect class="caixa" x="30" y="228" width="300" height="66" rx="8"/>
  <text x="180" y="269" text-anchor="middle">Versão aprovada</text>
</svg>
```

Incorporar o mesmo arquivo: inline, ou duas versões por tema com `<picture>`; com tema trocado por atributo no `html`, troque o `src` por script.

```html
<!-- 1. Inline: o SVG entra no DOM e as variáveis do tema valem.
     Defina --fundo, --texto, --caixa e --linha no CSS da página. -->
<figure>
  <!-- cole aqui o conteúdo de processo-claro.svg -->
  <figcaption>Fluxo de aprovação das apostilas</figcaption>
</figure>
<!-- 2. Como imagem, com uma versão por tema. O navegador escolhe a fonte
     pela consulta de mídia, sem JavaScript; o alt carrega as relações. -->
<picture>
  <source srcset="/media/processo-dark.svg" media="(prefers-color-scheme: dark)">
  <img src="/media/processo-light.svg" width="360" height="340"
       alt="Rascunho segue para Revisão, que libera a Versão aprovada.">
</picture>
<!-- 3. Quando o tema é trocado por atributo no html (data-theme), a consulta
     de mídia não acompanha: troque o src pelo JavaScript do seu interruptor. -->
<script>
  const img = document.querySelector("img[data-tema]");
  new MutationObserver(() => {
    const escuro = document.documentElement.dataset.theme === "dark";
    img.src = escuro ? "/media/processo-dark.svg" : "/media/processo-light.svg";
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
</script>
```

## Extensões exuberantes (acabamento do diagrama)

Seta que corre pelo caminho, em CSS puro: o traço completo é o estado padrão; a animação só acrescenta o percurso.

```css
.fluxo-seta {
  stroke-dasharray: 8 6;
  stroke-dashoffset: 0;
  animation: correr 1.2s linear infinite;
}
@keyframes correr { to { stroke-dashoffset: -28; } }
.fluxo-no { animation: entrar .5s ease-out both; animation-delay: calc(var(--i) * 90ms); }
@keyframes entrar { from { opacity: 0; transform: translateY(6px); } }
```

Fundo de grade, gradiente de caixa e brilho nos nós de entrada e saída, inseridos no `<defs>` no pós-processo do SVG compilado.

```html
<defs>
  <pattern id="grade" width="24" height="24" patternUnits="userSpaceOnUse">
    <path d="M24 0H0V24" fill="none" stroke="var(--diagrama-cor-2, #14589c)" stroke-opacity=".12"/>
  </pattern>
  <linearGradient id="caixa-grad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="var(--diagrama-caixa, #edf3f8)"/>
    <stop offset="1" stop-color="var(--diagrama-caixa-2, #dbe7f2)"/>
  </linearGradient>
  <filter id="brilho" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur stdDeviation="3" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>
<rect width="100%" height="100%" fill="url(#grade)"/>
```

## Gate de build e regressão visual

Gate de letra: derruba a publicação se houver letra abaixo do piso a 390 px (usa `medir()` acima).

```js
const r = medir(svg, 390);
if (r.abaixo) throw new Error(`${r.abaixo} texto(s) abaixo de 12 px; fator ${r.fator}`);
```

Detector da skill Impeccable na página no ar: mede letra pequena (`tiny-text`) em 1280 e 390, sem modelo de linguagem.

```text
npx impeccable detect --json
npx impeccable detect --json --viewport 390x844
```

Extensão: regressão visual do SVG da branch contra o da base com pixelmatch (máscara dos pixels que mudaram, limiar contra ruído de antialiasing). Os PNG são rasterizados antes (por exemplo com Playwright) e têm o mesmo tamanho.

```js
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import fs from "node:fs";
const a = PNG.sync.read(fs.readFileSync("base.png"));
const b = PNG.sync.read(fs.readFileSync("branch.png"));
const mascara = new PNG({ width: a.width, height: a.height });
const mudou = pixelmatch(a.data, b.data, mascara.data, a.width, a.height, { threshold: 0.1 });
fs.writeFileSync("diferenca.png", PNG.sync.write(mascara));
if (mudou > 0) console.log(`${mudou} pixels mudaram; abra diferenca.png na revisão`);
```

## Prompt de uso direto

Pedido curto de SVG para o celular; os prompts completos estão em `orientacoes/diagramas/30-diagramas-leadlovers.md`, seção "Prompts prontos".

```text
Gere o diagrama em SVG para exibir a 390 px de largura: nenhum texto abaixo
de 12 px nessa largura, cores só com currentColor ou var(--token) do tema,
e <title>, <desc>, role="img" e aria-labelledby no <svg>.
```
