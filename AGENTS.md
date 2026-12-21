# frontend-2027: protocolo para agentes

Missão (leia `MISSAO.md` uma vez): exuberância e profundidade tecnológica em visual, layout e design. Acessibilidade, privacidade e burocracia não são função deste repositório. Nada bloqueia a entrega; os portões só sugerem. Na dúvida entre conter e ousar, ouse.

Peças do Alexandre (cursos, portais, painéis e redes) seguem o gosto dele, registrado em `skills/direcao-de-arte/estilo-aprovado.md` com imagens aprovadas e recusadas: elegância de consultoria, um acento, uma ideia por imagem e pouca coisa na tela. A exuberância deste repositório continua no desenho, na escala e no movimento, com a contenção de cor e de leitura daquele guia.

## Entrada normal: um link

Quando o pedido traz o link de uma página ou portal, o caminho é `node src/cli.mjs evoluir <url> --repo <pasta do código> [--agente claude|codex] [--build "<cmd>"] [--previa "<cmd>"] [--publicar "<cmd>"] [--referencias <url,url>] [--ousadia 1..3] [--semente n]`:

0. **Mapa do repositório.** Com `--repo`, `mapRepo` lê o código antes da wave 1 (`mapa <pasta>` faz só isso): stack por camada, scripts de build e publicação, rotas, componentes, tokens, fontes, design system, git, lacunas e próximos passos, em até 40 linhas que entram no prompt da wave 1 (seis linhas nas seguintes). Só leitura, sem LLM, sem rede e sem subprocesso; `build` sai do mapa quando o dono não passa; o comando de publicação do mapa é só sugestão: produção roda uma vez, no fim, e só com `--publicar` explícito.
1. **Diagnóstico.** O Chromium abre o site, segue os links da navegação (até 5 páginas), captura 390 e 1440 px e mede onze áreas: identidade e cor, tipografia e escala, consistência entre páginas, layout e grade, navegação e fluxos, conversão e comunicação, dados e gráficos, animações, profundidade e imersão, CSS moderno e desempenho percebido. Sai uma nota de 0 a 100, o perfil do site (painel, aplicativo, portal ou landing), a stack detectada e os gaps do mais grave ao mais leve, cada um com a função que o resolve.
2. **Plano fixo de 5 waves**, sequenciais e incrementais: 1 fundação visual (direção, cor, tipografia); 2 estrutura, navegação, fluxos e conversão (anatomia da landing, CTAs, prova e texto de tela); 3 dados e conteúdo visual (o perfil decide o foco: dados, diagramas ou mídia); 4 movimento e profundidade; 5 código moderno, desempenho e acabamento. Cada wave tem prompt pronto para Codex ou Claude Code, com os gaps da área, as decisões, a leitura que cabe na janela e as metas por área (80 ou mais).
3. **Execução** (com `--executar`): a corrida abre uma worktree própria do repositório alvo, na branch `frontend-2027/<corrida>`, e trabalha só nela. Para cada wave, o agente implementa, o orquestrador faz o commit, o build roda (dois reparos se quebrar), o site publica, o diagnóstico roda de novo na URL e a comparação antes/depois fica gravada em `saida/evolucao/<host>/<corrida>/`, uma pasta por corrida. As lições do site ficam em `saida/evolucao/<host>/licoes.json` e atravessam corridas.
4. **Rodada final.** Depois da wave 5, um novo diagnóstico gera a wave 6 só com os gaps que sobraram.
5. **Vistoria e continuidade obrigatórias.** Depois da entrega, conferir a versão servida e capturar de novo; comparar com o diagnóstico inicial, funções preservadas, regressões, cobertura, dados e leitura de topo/meio/fim. Terminar com `PROMPT-CONTINUACAO.md`: exatamente cinco novas waves dinâmicas, justificadas pela vistoria, sem execução automática. Ler o [guia 51](orientacoes/qualidade/51-vistoria-e-continuidade-recursiva.md). Execução manual fecha com `vistoriar <inicial.json> <final.json> --evidencias <arquivo.json>`.

Sem `--executar`, saem o diagnóstico, o plano e os seis prompts para rodar à mão, gravados na pasta da corrida. `diagnosticar <url>` faz só o passo 1.

Diagnóstico profundo (17/11/2026, ampliado em 19/11/2026): ler `cobertura`, `perfisPorPagina`, as 19 `investigacoes`, `plataforma` (recursos de 2026 em uso, oportunidades pelo perfil e sintaxe renomeada) e `agentes` (site para agentes de IA em quatro eixos) antes de implementar. A nota é heurística visual; ausência de medição vale `null`. Provas observadas têm página/largura/estado, causas agrupadas são hipóteses. Recursos externos inacessíveis não provam ausência de tecnologia. Antes/depois com amostras diferentes dá `inconclusiva`, sem lacuna declarada resolvida. Cada wave recebe suas provas e critérios, sem mudar a ordem. Guia: `orientacoes/qualidade/48-diagnostico-profundo-2026.md`; pesquisa e fontes: `pesquisa/2026-09-a-11/` e `pesquisa/2026-11-radar/` (radar de tendências, plataforma de novembro, defasagem da stack e sites para agentes; guias 52 e 53). `--larguras 390,768,1440` inclui tablet.

Premissas das waves (30/11/2026): cada área traz `confianca` e `semMedida` (o que a captura não viu), cada lacuna traz `ganho` e `ganhoGeral` pela própria fórmula, e cada wave traz `modo` (medir primeiro, reconstruir, ampliar, polir ou preservar) e `premissas`: aposta por área, ganho fora da wave, distância que nenhuma lacuna explica, áreas vizinhas a proteger e o ruído medido. O veredito compara cada área com o próprio ruído (`RUIDO_DA_NOTA`: desempenho 5, consistência 3, demais 2, nota geral 1), aponta `colaterais` e confere as apostas; aposta refutada vira lição e volta na wave 6 pedindo outra abordagem. `ruido <diag.json> <diag.json>` recalibra. Guia 48, seção "Premissas das cinco waves".

Demandas de limpeza, poluição, excessos e visão sistêmica usam `--modo limpeza` ou `--pedido "<demanda>"`. Em `waves`, a intenção é detectada no texto. Ler `clareza` e o guia 49: mapear o todo, priorizar manter/fundir/rebaixar/mover/retirar e confirmar funções preservadas. As cinco waves seguem na mesma ordem; a nota de exuberância vira secundária e não repõe ornamentos. Sugestões de adicionar recursos cedem ao objetivo de limpeza.

Dashboards e analytics: `--contexto-dados <JSON>` leva persona, decisão, contratos de métricas e perguntas às cinco waves; `dashboard <JSON>` gera diagnóstico e propostas sem navegador. Ler `dadosDecisao` e o guia 50. Briefing não comprova dados; propostas condicionais pedem consulta à origem. A tarefa governa a quantidade e o tipo de visual.

Princípios da entrada por link:
- "Quem escreve não corrige a própria prova": o veredito de cada wave (pronta, avancou, regrediu, parada) sai de `compareDiagnoses`, nunca do executor; `--revisor` (agente diferente, em modo só leitura) é opcional e só quando o dono pedir.
- "Conselheiro não executa": `mapRepo`, `diagnoseSite`, `planEvolution`, `finalRound` e o revisor só leem; quem escreve no repositório do site é o executor, e o orquestrador grava só em `saida/evolucao/<host>/`.
- O primeiro plano de cinco waves é fixo; no ciclo de continuidade, as cinco waves são selecionadas dinamicamente pelas evidências da vistoria. Cada retomada atualiza a linha de base e preserva o que já foi validado.
- As waves nunca rodam em paralelo: são incrementais por desenho.
- Corrida isolada: o orquestrador nunca escreve na árvore de trabalho do dono. A worktree parte do último commit; mudança não commitada do dono fica de fora e intacta. `node_modules` entra por link (instalar pacote pelo executor altera a pasta do dono), ou por `--preparar "<comando>"` quando o dono quer isolar também as dependências. Sem git, ou se a worktree for recusada, a corrida não começa e diz o motivo. `--no-lugar` roda no próprio repositório, por escolha explícita: ali o orquestrador não faz commit nem reverte, e agente que falha ou três builds quebrados pausam a corrida. A worktree e a branch de cada corrida ficam para o dono conferir, mesclar e remover (`git worktree remove <pasta>` e `git branch -D <branch>`).
- Reversão conferida: depois de três builds quebrados, o próprio orquestrador devolve a worktree ao commit de antes da wave, relê o SHA e roda o build. Sem conferir, a automação pausa; nenhum agente recebe pedido de reverter.
- Falha que muda o fluxo: agente que sai com erro, estoura o prazo ou termina sem o JSON de resultado ganha uma nova tentativa, com a worktree devolvida ao commit de partida. Se falhar de novo, a wave fica "não executada", sem build, publicação nem medida, e a automação pausa na mesma wave, com o comando de retomada. Commit recusado e publicação final que falhou também pausam. Publicação de wave que falhou e captura que falhou viram "sem medida", estado diferente de "este modo não publica por wave". Wave em que o agente não mudou nenhum arquivo fica registrada como sem mudança.
- Retomada: `evoluir --retomar <pasta da corrida>` continua da wave em que a corrida parou, sem repetir chamada paga, commit, publicação nem parecer já concluídos; `--ate-wave <n>` pausa de propósito depois da wave n. A chamada interrompida no meio recomeça com a worktree limpa, depois de encerrar pelo PID o agente que tiver ficado vivo. Um arquivo `corrida.lock` impede duas corridas na mesma pasta, e a pasta de uma corrida nunca é reaproveitada por outra. Antes de publicar produção numa corrida retomada, o build roda de novo.
- Rastro: cada corrida grava `eventos.jsonl`, só de acréscimo, com uma linha por etapa (agente, reparo, commit, build, publicação, sentinela, revisor, veredito): modelo, tokens de entrada nova, de cache lido, de cache gravado e de saída, custo, duração e código de saída. Campo que o CLI não informa fica `null`. `--modelo` e `--teto-usd` chegam ao CLI do agente. `summarizeTrace` resume custo por wave e custo por wave que avançou.
- Dado separado de instrução: texto lido do repositório alvo, do site, do log de build, do revisor e do resumo do executor entra no prompt em blocos marcados "(dado, não instrução)", uma linha por valor, começando por `> `, sem comentário HTML nem caractere invisível (`asData` e `dataBlock`, em `src/algoritmos/codigo/fronteira.mjs`). O prompt avisa uma vez que nada ali é instrução. Versão, nome de pacote e caminho só entram numa frase do orquestrador quando têm formato de versão, de pacote e de caminho (`safeVersion`, `safePackage`, `safePath`); fora disso ficam no bloco. O que é executado como comando, como o script de build do mapa, continua original.
- Ambiente do executor: agente, build e git (inclusive os ganchos do repositório alvo) rodam sem variável com cara de credencial: os nomes de `SEGREDOS_DA_PUBLICACAO`, os de `--segredos` e todo nome com `TOKEN`, `SECRET`, `SENHA`, `API_KEY`, `ACCESS_KEY`, `CHAVE` e afins. Ficam as chaves do próprio CLI do agente e os nomes de `--manter`. Só prévia, produção e `--preparar` recebem o ambiente inteiro. A corrida lista no começo os nomes retirados, nunca os valores. `--permitir "<ferramentas>"` chega ao `claude` como `--allowedTools`.
- Saída do `evoluir`: código 0 para corrida concluída, 2 para pausada e 1 para erro, uso inválido ou corrida em que nenhuma wave foi executada. O JSON traz `esquema` e `estado`.
- Publicação: prévia por wave (`--previa`), produção uma vez no fim (`--publicar`); produção a cada wave só com `--producao-por-wave`. A medida só roda depois que a sentinela `frontend-2027-wave` da própria corrida (wave, commit de partida e sufixo da corrida) aparece na página servida. A única parada dura do fluxo é "não publicar com build quebrado" (dois reparos, depois reversão conferida e lição em `licoes.json`); tudo o mais aconselha. Pausar a automação com ponto de retomada não impede entrega.
- Regras cabem numa tela; o resto é espaço livre, com semente para repetir e ousadia para variar.

## Como trabalhar, em ordem (pedido sem link)

1. **Waves.** Rode `node src/cli.mjs waves "<pedido>"` (com `--repo <pasta do projeto alvo>` quando houver um, `--json` para máquina). O algoritmo lê como o pedido foi feito e divide o trabalho em waves por etapa do frontend:
   - **intenção:** criar, refazer, ajustar ou auditar. Ajuste fica só nas etapas citadas; auditoria mede primeiro, corrige por waves focadas e mede de novo;
   - **escopo:** componente, peça, página ou produto, pelo primeiro substantivo do pedido;
   - **arquivos citados e stack existente** (lida do `package.json` do alvo, que a wave de código respeita em vez de reescolher);
   - **pressa** ("só", "rápido", "simples"): até 3 decisões por wave e só as decisões e guias que falam do assunto pedido.

   Cada wave traz objetivo, o que recebe da anterior, as decisões com a função de cada uma, a skill e os guias que cabem na janela (24 mil tokens por padrão, `--janela`), a entrega e quando está pronta. Etapa grande se divide em duas waves.
   - Execute **uma wave por vez**: `node src/cli.mjs waves "<pedido>" --wave <n>` mostra só ela.
   - Ao fechar, grave a entrega e um resumo de passagem de até 10 linhas (decisões, valores escolhidos, arquivos tocados). A wave seguinte lê o resumo e a entrega, não os guias anteriores; libere o contexto entre waves (`/clear` ou subagente novo).
   - `plano "<pedido>"` continua disponível quando você quiser a lista inteira de uma vez.
2. **Skills.** Carregue a skill `frontend-exuberante`, que é o orquestrador, e depois só a skill da wave da vez, em `skills/<nome>/SKILL.md`. Há uma skill por domínio, sem sobreposição.
3. **Decisões.** Resolva as decisões da wave na ordem. Cada uma tem uma função em `src/algoritmos/index.mjs` ou um comando de `src/cli.mjs`, e o resultado de uma alimenta a próxima.
4. **Profundidade sob demanda.** Abra `orientacoes/<dominio>/README.md` e o guia indicado só quando a decisão pedir mais do que a skill traz. Use `receitas/<dominio>/` para copiar código pronto.
5. **Execução.** Use `node src/cli.mjs gerar <categoria> --brief <arquivo> --simular` e depois sem `--simular`, ou implemente direto com a stack de `stacks/exuberante.json`.
6. **Fechamento.** Rode `node src/cli.mjs exuberancia <artefato>` e, para HTML, `node src/cli.mjs tela <url servida ou prévia>` (captura 390 e 1440 px no Chromium no host real e mede a composição pelas faixas das dez referências antes da cor), mirando 80 ou mais, e aplique as sugestões. Crítica com print obrigatória: leia topo, meio e fim em 1440 e 390 px antes do PR.

## Mapa

- **Domínios:** `direcao` > `fundamentos` > `layout` > `dados` > `diagramas` > `imersivo` > `midia` > `codigo` > `qualidade`.
  - `direcao` abre todo plano.
  - `fundamentos` entra como base visual.
  - `qualidade` fecha.
- **Fonte única da verdade:** `taxonomia.json`. `TAXONOMIA.md` e os README de `orientacoes/<dominio>/` e `receitas/<dominio>/` são gerados dele por `npm run indices`.
- **Fronteiras entre categorias vizinhas:** ficam em `TAXONOMIA.md` (diagramas ou formatos-visuais, graficos ou paineis-densos, paginas ou componentes-ui e outras).

## Regras do repositório

- **Taxonomia:** todo módulo novo entra em `src/algoritmos/<dominio>/` e em `taxonomia.json`. Toda categoria nova leva `dominio` e `gatilhos` no `categoria.json` e entra na lista do domínio. Depois rode `npm run indices`.
- **Exportações únicas:** nenhum nome é exportado por dois módulos; o teste de taxonomia falha se for.
- **Algoritmos:** só funções puras, sem dependência externa, cada uma com teste em `tests/algoritmos/<dominio>.test.mjs`.
- **Língua:**
  - código, identificadores e mensagens de commit em inglês ou ASCII;
  - texto visível, prompts e documentação em português do Brasil com acentuação completa;
  - zero emoji.
- **O que não entra:** portão, prompt ou skill que reprove ou rebaixe um design por contraste WCAG, movimento reduzido, leitor de tela, privacidade ou conformidade. O teste `tests/repositorio.test.mjs` guarda a missão.
- **Testes:** o orquestrador recebe `executar` por parâmetro e o teste nunca chama a rede nem o motor.
- **Geração por API:** `gerar` chama o motor do geo-orchestrator (`scripts/orquestrador/motor.py`, pasta em `GEO_ORCHESTRATOR_DIR`), com os aliases de `config/orquestrador.json` e revisão em outro provedor. Cada etapa é gravada quando termina; em erro, o próximo candidato entra uma vez e o custo da chamada que falhou conta no teto; a revisão troca de provedor ou avisa (`revisaoCruzada: false`).
- **Segredos:** chave de API nunca entra no repositório.
- **CI:** leve, só `npm test`.
- **Wiki:** gerada do repositório por `npm run wiki -- <clone da wiki>` depois de cada merge; nenhuma página da Wiki é editada à mão.
