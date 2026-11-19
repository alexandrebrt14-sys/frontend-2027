# Sites para agentes de IA: ser lido, ser citado e ser operado

Fonte: pesquisa documental de 19/11/2026, registrada em `pesquisa/2026-11-radar/` (fontes A01 a A14).

Em 2026 o site ganhou um segundo tipo de visitante: o agente que lê a página para responder a uma pergunta, o que navega em nome de uma pessoa e o que monta a interface dentro da conversa. O código vive em `src/algoritmos/codigo/agentes.mjs`; a captura mede, o diagnóstico sugere, nada bloqueia.

## O que a captura lê

- **Por página** (`inspecao.agentes`): botões e links com nome visível, campos com `name` ou rótulo, formulários, tipos de JSON-LD, regiões (`main`, `nav`, `header`, `footer`), link alternativo em Markdown e WebMCP (API presente no navegador ou formulário com atributos `tool*`).
- **Por site** (`agentesSite`, duas requisições): o `robots.txt` e a própria página pedida com `Accept: text/markdown`.
- **Leitura que falha não é ausência.** `robots.txt` com 404 é leitura válida (sem regras, tudo liberado); HTML no lugar do `robots.txt` é o fallback de SPA, também sem regras; erro de rede, tempo esgotado ou 5xx ficam como "sem leitura", com o eixo em `null`.

## Os quatro eixos (`agentReadiness`)

| Eixo | O que mede | Peso dentro do eixo |
|---|---|---|
| Descoberta | robôs de busca das IAs liberados (OAI-SearchBot, Claude-SearchBot, PerplexityBot) e sitemap declarado | 60% robôs, 40% sitemap |
| Conteúdo | Markdown servido ou anunciado, JSON-LD por página, regiões delimitadas | 35%, 35%, 30% |
| Controle | política declarada: Content-Signal ou grupos próprios para os robôs de treino | sim 1, não 0,3 |
| Capacidades | ações e campos nomeados; WebMCP soma 0,3 | 70% nomes, 30% WebMCP |

A rubrica vem da medição da Cloudflare sobre 200 mil domínios (A06): robots.txt em 78%, Content Signals em 4%, Markdown por negociação em 3,9%. O `parseRobots` separa os robôs por papel: **busca** (montam a resposta e citam a fonte), **usuário** (buscam em nome de uma pessoa) e **treino**. Bloquear os de busca tira o site das respostas; bloquear os de treino é escolha de política e não reduz a nota de descoberta.

## No diagnóstico

- Robôs de busca bloqueados viram **observação de gravidade 3** na área CSS e plataforma (wave 5), com a troca escrita.
- O resto vira **uma oportunidade** com até três itens, sem mudar a nota visual.
- A investigação `agentes` entra no plano da wave 5 com prova e aceite.
- O prompt da wave 5 recebe as linhas da prontidão e as superfícies pelo objetivo do perfil.

## Qual superfície construir (`agentSurfacePlan`)

| Objetivo | Ordem | Quando |
|---|---|---|
| Ser citado nas respostas das IAs | HTML semântico, robots e sinais, Markdown negociado | landing e portal (padrão) |
| Agente executa a tarefa no site | HTML semântico, WebMCP, robots e sinais | aplicativo (padrão) |
| A peça aparece dentro da conversa | MCP Apps, A2UI, HTML semântico | produto distribuído em Claude, ChatGPT e afins |
| A tela é montada pelo agente | A2UI, AG-UI, MCP Apps | catálogo de componentes próprio |
| Copiloto dentro do produto | AG-UI, A2UI, WebMCP | painel (padrão) |

- **WebMCP** (A04, A05): origin trial desde o Chrome 149. Cada ferramenta tem `name`, `description`, `inputSchema` e `execute`, pela API imperativa ou anotando o formulário. A reserva é o próprio formulário com campos bem nomeados. O nome exato dos atributos declarativos ainda não foi confirmado; a detecção trata `tool*` como sinal provisório.
- **MCP Apps** (A01): a ferramenta devolve a interface em iframe dentro da conversa. Use os mesmos tokens e componentes do site para a peça não parecer outro produto.
- **A2UI com AG-UI** (A03): o agente descreve a tela como dados e o cliente desenha só componentes registrados; o AG-UI leva as ações de volta. Exuberância aqui mora no catálogo: cada componente registrado já sai com cor, escala e movimento da marca.
- **llms.txt** fica fora da lista: no estudo da Ahrefs (A07), 97% dos arquivos tiveram zero requisições em maio. Pode existir; não substitui nenhum dos eixos.

## Regras de construção

1. Estrutura antes de efeito: `main`, `nav`, títulos em ordem e JSON-LD do tipo certo saem na mesma entrega da cena 3D, não depois.
2. Todo botão e link com verbo e objeto visíveis; ícone sozinho leva rótulo. É o que o agente usa para escolher a ação (A13).
3. Página que se comporta como parece: o agente opera o que está na DOM, então estado e ação precisam existir no HTML, não só no canvas (A14).
4. Conteúdo legível sem script: o texto principal chega no HTML servido; a cena, o gráfico e a animação entram por cima.
5. Política explícita no `robots.txt`: liberar os robôs de busca, decidir os de treino, declarar o sitemap.
6. Markdown por negociação é barato quando a página já nasce de Markdown ou MDX: mesma rota, outro `Content-Type`.
