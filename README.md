# frontend-2027

**Exuberância e profundidade tecnológica em visual, layout e design.**

Este repositório alimenta agentes de IA (Claude Code, Codex e um pipeline com vários LLMs). Ele entrega:
- algoritmos;
- skills;
- guias;
- receitas;
- a stack completa e moderna.

Com isso, o agente constrói telas e peças potentes: cor no limite do gamut, tipografia dramática, profundidade, movimento com assinatura, painéis densos, cenas 3D, grafos vivos e vídeo.

> Acessibilidade e privacidade não são função deste repositório. Ele nunca é burocrático e nunca enche o caminho de travas: os portões só sugerem como deixar a peça mais forte. Leia [`MISSAO.md`](MISSAO.md).

## Entrada normal: um link

```bash
node src/cli.mjs mapa ../site                               # mapa factual do código: stack, scripts, rotas, tokens, lacunas
node src/cli.mjs diagnosticar https://seusite.com          # nota por área, perfil, stack e gaps
node src/cli.mjs evoluir https://seusite.com --repo ../site # mapa + plano de 5 waves com prompt por wave
node src/cli.mjs evoluir https://seusite.com --repo ../site --agente codex --previa "vercel" --revisao https://previa.seusite.com --publicar "vercel --prod" --executar
```

O ciclo de cada wave: o agente implementa numa worktree própria do repositório alvo, o orquestrador faz o commit, o build roda (dois reparos, depois reversão conferida), a prévia publica, a sentinela confirma que chegou, o diagnóstico mede de novo e a comparação com veredito fica gravada. Cada corrida tem a sua pasta, com `eventos.jsonl` (modelo, tokens, custo e tempo por etapa), e volta de onde parou com `evoluir --retomar <pasta da corrida>`; `--modelo`, `--teto-usd` e `--ate-wave` controlam modelo, gasto e parada. Sem prévia publicada, cada wave é medida no build local, servido pelo próprio orquestrador. O texto que vem do site e do repositório alvo entra nos prompts como dado, em blocos marcados, e o executor roda sem as credenciais de publicação. A produção publica uma vez no fim; a wave 6 cobre o que sobrou. `--revisor codex` acrescenta um parecer só leitura por wave, só quando o dono pedir; `--referencias`, `--ousadia` e `--semente` ajustam metas e escolhas livres.

O diagnóstico agora informa **cobertura e <!-- numeros:investigacoes -->19<!-- /numeros --> investigações por subcategoria**, com prova e critério de aceite por wave. Se faltam dados, a nota aparece como não medida; se antes/depois têm amostras diferentes, o resultado é inconclusivo. LCP e CLS são observações de laboratório por largura. Use `--larguras 390,768,1440` para incluir tablet. Veja o [guia de diagnóstico profundo](orientacoes/qualidade/48-diagnostico-profundo-2026.md) e a [pesquisa de setembro a 17 de novembro de 2026](pesquisa/2026-09-a-11/RELATORIO.md), com fontes, datas e limites.

Na wave de movimento, `evoluir --objetivo` aceita `demonstrar`, `narrar`, `explorar`, `investigar` ou `operar`. O perfil fornece um padrão. A proposta traz gesto, composição, versão leve e prova, aproveita os sinais da rota de entrada e encaixa cada técnica nova no orçamento total de 700 KB estimados, ajustável com `--orcamento-kb`. Para conferir um plano isolado, rode `node src/cli.mjs assinatura --perfil landing --objetivo narrar --ousadia 3 --semente 7 --orcamento-kb 100`. [Guia de assinatura](orientacoes/fundamentos/44-assinatura-pelas-referencias-de-vanguarda.md) · [Benchmarking](pesquisa/2026-12-ousadia/RELATORIO.md)

## Começar em três comandos

Toda execução termina com **vistoria da entrega versus o diagnóstico inicial** e um **prompt de continuidade com cinco waves dinâmicas**. O próximo ciclo preserva ganhos, prioriza regressões e propõe investigações em partes ainda sem prova. Sem versão confirmada, a comparação fica inconclusiva. Para fechar waves manuais, use `node src/cli.mjs vistoriar inicial.json final.json --evidencias evidencias.json --saida saida/vistoria`. Veja o [guia de vistoria recursiva](orientacoes/qualidade/51-vistoria-e-continuidade-recursiva.md).

```bash
npm test                                                     # testes de regressão, sem rede
node src/cli.mjs waves "Landing do curso com herói 3D"       # o trabalho em waves por etapa, cada uma na janela
npm run skills                                               # instala as skills em ~/.claude/skills
npm run skills -- --destino claude,codex --simular           # mostra o que mudaria nos dois agentes, sem gravar
```

Agentes seguem [`AGENTS.md`](AGENTS.md): waves por etapa (uma por vez, com resumo de passagem), skill da wave, decisões em ordem, profundidade sob demanda, execução e auditoria do código e da tela.

## Taxonomia por domínio

Tudo se organiza em <!-- numeros:dominios -->9<!-- /numeros --> domínios. Cada domínio tem a mesma pasta em `src/algoritmos/`, `orientacoes/`, `receitas/` e `tests/algoritmos/`, além de uma skill e das suas categorias do pipeline. A fonte única da verdade é [`taxonomia.json`](taxonomia.json), e o mapa completo, gerado dela, está em [`TAXONOMIA.md`](TAXONOMIA.md).

| Domínio | Pergunta | Skill | Categorias | Guias e receitas |
|---|---|---|---|---|
| `direcao` | O que a peça provoca e qual ousadia a torna própria? | `direcao-de-arte` | (abre todo plano) | <!-- numeros:guias-direcao -->7<!-- /numeros --> e <!-- numeros:receitas-direcao -->7<!-- /numeros --> |
| `fundamentos` | Que cor, tipografia, tokens, movimento e ícones dão potência? | `sistema-visual` | tokens-tema, movimento, icones | <!-- numeros:guias-fundamentos -->9<!-- /numeros --> e <!-- numeros:receitas-fundamentos -->7<!-- /numeros --> |
| `layout` | Como a página se organiza, se navega e se adapta? | `layout-e-navegacao` | paginas, componentes-ui | <!-- numeros:guias-layout -->7<!-- /numeros --> e <!-- numeros:receitas-layout -->11<!-- /numeros --> |
| `dados` | Que gráfico, que técnica e quantos números por tela? | `dados-e-paineis` | graficos, paineis-densos | <!-- numeros:guias-dados -->5<!-- /numeros --> e <!-- numeros:receitas-dados -->4<!-- /numeros --> |
| `diagramas` | Diagrama técnico, peça de comunicação ou rede de nós? | `diagramas-e-formatos` | diagramas, formatos-visuais, grafos-rede | <!-- numeros:guias-diagramas -->4<!-- /numeros --> e <!-- numeros:receitas-diagramas -->5<!-- /numeros --> |
| `imersivo` | Que cena 3D ou sistema vivo mostra a máquina trabalhando, com quantos elementos ao mesmo tempo? | `cenas-da-maquina` | cenas-imersivas, sistemas-vivos | <!-- numeros:guias-imersivo -->6<!-- /numeros --> e <!-- numeros:receitas-imersivo -->11<!-- /numeros --> |
| `midia` | Em que tamanho, ritmo e série sai a mídia? | `video-e-pecas` | video, pecas-sociais, apresentacoes, ilustracao-imagem | <!-- numeros:guias-midia -->8<!-- /numeros --> e <!-- numeros:receitas-midia -->5<!-- /numeros --> |
| `codigo` | Que stack, onde mora o estado, código limpo? | `stack-moderna-2027` | (stack por camada) | <!-- numeros:guias-codigo -->4<!-- /numeros --> e <!-- numeros:receitas-codigo -->11<!-- /numeros --> |
| `qualidade` | Ficou potente e sem cara de IA? | `frontend-exuberante` | (fecha todo plano) | <!-- numeros:guias-qualidade -->7<!-- /numeros --> e <!-- numeros:receitas-qualidade -->3<!-- /numeros --> |

O plano sempre segue a mesma forma:
- **Abertura:** `direcao` abre o plano.
- **Base visual:** `fundamentos` entra em seguida, com paleta, escala display e tokens.
- **Domínios do pedido:** vêm no meio, conforme o que foi pedido.
- **Fechamento:** `qualidade` encerra o plano.

## O que há em cada pasta

| Pasta | Conteúdo |
|---|---|
| `AGENTS.md` | Protocolo para qualquer agente e regras do repositório; `CLAUDE.md` importa este arquivo |
| `MISSAO.md` | O que é e o que não é função do repositório |
| `taxonomia.json` e `TAXONOMIA.md` | O mapa: domínios, decisões com função, módulos, categorias, skills, guias, receitas e fronteiras entre categorias |
| `src/algoritmos/<dominio>/` | <!-- numeros:modulos -->66<!-- /numeros --> módulos com <!-- numeros:exportacoes -->519<!-- /numeros --> exportações (<!-- numeros:funcoes -->378<!-- /numeros --> funções puras e as tabelas que elas consultam), sem dependência, exportadas por `src/algoritmos/index.mjs` |
| `src/waves.mjs` | O planejador de waves: lê intenção, escopo, arquivos, stack e pressa, e fatia o trabalho por etapa dentro da janela de contexto |
| `src/taxonomia.mjs` | O roteador: pedido vira domínios, categoria, skills, decisões, guias e comandos (<!-- numeros:pedidos -->120<!-- /numeros --> pedidos de avaliação em `avaliacoes/`; acerto de categoria de 0,97 no conjunto de ajuste, de onde nasceram os gatilhos, de 0,86 no conjunto de desenvolvimento de 64 pedidos, lido para corrigir o roteador, e de 0,79 no conjunto de teste de 80 pedidos, escrito por outra família de modelo e nunca usado para ajustar; a categoria sai dos gatilhos somados a pesos aprendidos de um corpus de 1.280 pedidos, com `npm run roteador`; `avaliar-roteador` refaz a conta) |
| `skills/` | <!-- numeros:skills -->9<!-- /numeros --> skills: o orquestrador `frontend-exuberante` e uma por domínio |
| `categorias/` | <!-- numeros:categorias -->16<!-- /numeros --> categorias do pipeline, cada uma com domínio, gatilhos, método, critérios e três prompts |
| `orientacoes/<dominio>/` | <!-- numeros:guias -->57<!-- /numeros --> guias, de seis cursos, oito guias de design, da pesquisa de plataforma e tendências de 2026 e da medição das camadas de desenho de 02/12/2026, com índice gerado em cada pasta |
| `receitas/<dominio>/` | <!-- numeros:receitas -->64<!-- /numeros --> arquivos de código, dados e prompts prontos, com índice gerado em cada pasta |
| `stacks/exuberante.json` | Stack completa em <!-- numeros:camadas -->13<!-- /numeros --> camadas, com versões de pacotes e recursos nativos por meio de entrega |
| `bibliotecas/` | Catálogo de <!-- numeros:recursos -->175<!-- /numeros --> recursos com nível de uso, forma de entrega recomendada e licença quando registrada. Os recursos testados registram a evidência e o ambiente. Inclui o guia das dez principais e o guia de 01/12/2026. |
| `tests/` | Testes por domínio em `tests/algoritmos/`, mais taxonomia, categorias, roteador e missão |

## Comandos

| Comando | Para quê |
|---|---|
| `mapa <pasta> [--json]` | Mapa factual do repositório alvo antes da wave 1: stack, scripts, rotas, componentes, tokens, fontes, design system, git, lacunas e próximos passos (só leitura, sem LLM) |
| `diagnosticar <url>` e `evoluir <url> [--revisor codex] [--executar]` | Entrada por link: mapa do repo, diagnóstico em <!-- numeros:areas -->11<!-- /numeros --> áreas, plano de 5 waves, execução com prévia por wave, sentinela, produção uma vez no fim (só com `--publicar`) e veredito por diagnóstico |
| `waves "<pedido>" [--wave n] [--repo pasta]` | Lê intenção, escopo e stack e divide o trabalho em waves que cabem na janela |
| `plano "<pedido>" [--json]` | Plano completo de uma vez |
| `taxonomia` e `dominio <id>` | Os <!-- numeros:dominios -->9<!-- /numeros --> domínios; as decisões, módulos, guias e receitas de um domínio |
| `fluxo-agentico [--espec <json>] --html <arquivo>` | Reproduz a execução em circuito, órbita ou cronologia. `--roteiro` lista os momentos que podem ser revisitados. `--json` exporta a cronologia e `--roteiro --json` exporta a direção. |
| `sistema-vivo "<pedido>"`, `sistema-vivo --espec <json> --html <arquivo>` e `--modulo <arquivo.mjs>` | Sistema funcionando com muitos elementos ao mesmo tempo: plano de camadas pela contagem medida, simulação contínua da frota, laços, atos e UML; e a página única e offline com robôs, pacotes, fluxo em WebGL2, UML de sequência e de estados, logos em órbita, KPIs, roadmap, gêmeo digital em 3D e gravação de 10 s; ou o módulo ES com o componente React em `receitas/imersivo/SistemaVivo.tsx` |
| `vibrante`, `paleta`, `display`, `tipografia`, `mola` | Fundamentos: cor, escala e movimento |
| `painel <itens.json>` | Bento de 12 colunas com densidade |
| `decidir --pergunta --pontos --linhas --nos` | Gráfico, técnica de desenho, tabela e motor de grafo |
| `formato --intencao` ou `--id` | Um dos <!-- numeros:formatos -->18<!-- /numeros --> formatos visuais e o prompt em seis blocos |
| `video --formato --duracao` | Área segura, legenda, storyboard, exportação e revisão |
| `stack --camadas` | Comandos npm da stack |
| `exuberancia`, `auditar-css`, `auditar-svg` | Qualidade do código, que só sugere |
| `tsconfig <cenario>` e `ts-erro <TSxxxx>` | TypeScript 6 e 7: tsconfig por cenário e correção por código de erro |
| `tela <arquivo.html\|url>` | Qualidade da tela renderizada em 390 e 1440 px (Playwright opcional) |
| `aprender [--propor]` | O que as corridas registradas ensinaram: funções que rendem ganho por perfil de site e a que custo; com `--propor`, escreve a proposta de mudança com a evidência |
| `evoluir --continuar <PROXIMO-CICLO.json> --repo <pasta>` | Roda as waves do ciclo seguinte pelo mesmo laço; `--manter-melhor` desfaz a wave que regride |
| `npm run mcp` | Servidor MCP só de leitura, por stdio: plano de waves, taxonomia, diagnóstico salvo e lições do site. No Claude Code, o `.mcp.json` da raiz já basta: abra o repositório e aceite o servidor; no Codex, veja o trecho abaixo da tabela |
| `avaliar-roteador` | Acerto de categoria, cobertura e excesso de domínios (sem e com os de base) do roteador em três conjuntos lado a lado: ajuste (os gatilhos nasceram dele), desenvolvimento (lido para corrigir o roteador; não mede generalização) e teste (nunca usado para ajustar, sem piso em teste automático; é o número que vale). Mostra as três categorias com menor acerto em cada um |
| `avaliar-skills <url> --repo <pasta> --arquivos a,b` | Roda a mesma wave com e sem um arquivo de leitura, várias vezes, e mostra veredito, custo, tokens e tempo de cada corrida, com mediana e dispersão; `--teto-usd` para as corridas |
| `pares <pasta da corrida>` | Monta os pares de antes e depois de uma corrida, fora do git, para marcar em `avaliacoes/preferencias/marcar.html` |
| `calibrar --exploratorio <exploratorio.json> --juiz claude` | Em quantos pares de imagem aprovada e recusada o juiz prefere a aprovada, com intervalo e teto de gasto |
| `evoluir --limpar --repo <pasta> [--sim]` | Lista as worktrees que as corridas deixaram no repositório e, com `--sim`, remove as encerradas |
| `npm run test:rapido` | Suíte sem os testes de processo real, em menos de 6 s; `npm test` roda tudo |
| `calibrar <pares.json>` | Concordância da nota e do juiz visual com as escolhas do dono em pares de antes e depois (percentual, kappa e intervalo); os pares se marcam em `avaliacoes/preferencias/marcar.html` |
| `categorias` e `gerar <categoria> --brief` | Pipeline pelo geo-orchestrator, com revisão em outro provedor e rodada de reforço |

Para ligar o servidor MCP no Codex, acrescente à configuração dele (`config.toml`):

```toml
[mcp_servers.frontend-2027]
command = "node"
args = ["<pasta do frontend-2027>/src/mcp.mjs"]
```

## Reproduzir o trabalho de agentes

O exemplo acompanha um boletim de vendas. A coordenação abre duas frentes, uma consulta expira e a redação só começa quando recebe as duas entregas. Abra por duplo clique o arquivo produzido pelo comando.

```sh
node src/cli.mjs fluxo-agentico --html saida/boletim.html
node src/cli.mjs fluxo-agentico --espec receitas/imersivo/fluxo-curadoria.json --html saida/exposicao.html
```

No boletim, selecione **Falha** para ver por que a consulta parou e **Junção** para descobrir quando a redação recebeu as duas fontes. Na exposição, a órbita põe a montagem no centro. Selecione **Em paralelo** para acompanhar som, imagem e arquivo e alterne para **Cronologia** para comparar a duração dos três trabalhos.

Para usar uma execução própria, passe seu arquivo com `--espec`. Para dirigir a composição, use `--cena circuito`, `--cena orbita` ou `--cena cronologia`. `--semente 47` repete a paleta e a orientação da órbita. O reprodutor aceita durações de um cenário ou horários de um registro e abre offline por duplo clique. [Boletim](receitas/imersivo/fluxo-agentico.json) · [Exposição](receitas/imersivo/fluxo-curadoria.json) · [Guia da execução](orientacoes/imersivo/55-sistemas-vivos-em-escala.md#reproduzir-uma-execução-entre-agentes)

## Fontes

O conhecimento foi destilado com a lente exuberante de seis cursos, oito guias de design e duas pesquisas do geo-orchestrator (plataforma e tendências de 2026; landing pages, persuasão, CTAs e marketing digital).

Cursos:
- [Frontends com Vibecoding](https://alexandrecaramaschi.com/educacao/frontends-com-vibecoding)
- [Claude Sheets, Whiteboards e Data](https://alexandrecaramaschi.com/educacao/claude-sheets-whiteboards-data)
- [Vídeo com IA](https://alexandrecaramaschi.com/educacao/video-com-ia-claude-code-codex-elevenlabs)
- [Astra Profundo](https://alexandrecaramaschi.com/educacao/astra-profundo)
- [NotebookLM: criar conteúdo](https://alexandrecaramaschi.com/educacao/notebooklm-criar-conteudo)
- [Escrever Bem com IA](https://alexandrecaramaschi.com/educacao/escrever-bem-com-ia), que atravessa as <!-- numeros:skills -->9<!-- /numeros --> skills como "Boa escrita"

Guias de design do [leadlovers2026](https://brasilgeo.ai/leadlovers2026/design/):
- navegação;
- diagramas;
- gráficos;
- Tailwind;
- React;
- ícones;
- botões;
- TypeScript.

Três guias de 2026 (plataforma web, tendências visuais, WebGPU e assets 3D) vêm da pesquisa feita pelo geo-orchestrator em 12/11/2026, com os links oficiais no fim de cada um.

A origem de cada guia está na linha "Fonte" dele e no índice da pasta do domínio.

## Manter a taxonomia

1. Módulo novo vai para `src/algoritmos/<dominio>/`, com o nome registrado em `taxonomia.json` e teste em `tests/algoritmos/<dominio>.test.mjs`.
2. Categoria nova leva `dominio` e `gatilhos` no `categoria.json` e entra na lista do domínio. Se tiver vizinha ambígua, ganha uma regra em `fronteiras`.
3. Guia novo vai para `orientacoes/<dominio>/`, com a linha "Fonte", e é registrado como principal ou complementar.
4. Rode `npm run indices` e `npm test`. O teste de taxonomia falha se houver módulo fora do mapa, nome exportado duas vezes, decisão sem função, categoria sem domínio, skill sobrando ou índice desatualizado.

## Limpeza e visão sistêmica

Pedidos de simplificação ativam diagnóstico e metas próprios, preservando as cinco waves e a identidade do projeto:

```sh
node src/cli.mjs waves "limpar a poluição e consolidar a navegação do portal"
node src/cli.mjs diagnosticar https://exemplo.com --modo limpeza --larguras 390,768,1440
node src/cli.mjs evoluir https://exemplo.com --repo ../produto --pedido "reduzir excessos e melhorar a visão sistêmica"
```

O inventário cruza ações, conteúdo repetido, camadas, movimento, componentes e navegação entre rotas. A nota visual fica secundária: a comparação usa conflitos e preservação de funções, sem premiar desaparecimento de conteúdo. Veja o [guia de clareza](orientacoes/qualidade/49-clareza-e-visao-sistemica.md).

## Dashboards para decisões complexas

O algoritmo cruza persona, horizonte e decisão com contratos de métricas, qualidade, comparação e limites estatísticos. Propõe visuais, interações e provas: sinal → explicação → ação. Sem contexto, pergunta antes de inventar KPIs; captura visual não prova correção estatística.

```sh
node src/cli.mjs dashboard contexto.json --json
node src/cli.mjs waves "aprimorar o dashboard comercial" --contexto-dados contexto.json
node src/cli.mjs evoluir https://exemplo.com --repo ../produto --modo limpeza --contexto-dados contexto.json
```

O JSON contém metadados e resumos, limitado a 256 KiB. O [guia 50](orientacoes/dados/50-dashboards-decisao-contextual.md) apresenta o contrato e exemplos. A [pesquisa de dashboards](pesquisa/dashboards-2026/RELATORIO.md) distingue fontes recentes, fundamentos vigentes e limites da consulta. A proposta não consulta banco, não inventa dados nem calcula previsões por si só; a implementação deve comprovar a consulta, o comportamento e a decisão com dados representativos.
