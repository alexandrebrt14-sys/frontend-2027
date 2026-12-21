# Prática agêntica do frontend-2027: banca de 21/12/2026 e estudos do segundo semestre de 2026

Recorte dos estudos: **1º de julho a 21 de dezembro de 2026**, horário de Brasília. Base de código lida pela banca: `1477183` (PRs #1 a #53). Fontes no [registro estruturado](fontes.json), com data, tipo, leitura, aplicação e limite. O estado de cada wave da demanda fica em [ESTADO.md](ESTADO.md), e o cenário de referência para medir custo e tempo, em [cenario/](cenario/README.md).

## Conclusão

Três especialistas (dados, engenharia e arquitetura) leram o código e reproduziram os defeitos em pasta descartável. O fluxo `evoluir --executar` já separa quem executa de quem julga e mede antes e depois, mas ainda não aguenta uma corrida real. Cinco pontos pesaram no plano:

1. **A reversão apagava trabalho do dono.** Depois de três builds quebrados, o `reset --hard` rodava na árvore de trabalho do repositório alvo, e o registro marcava "revertido" sem conferir.
2. **O modo padrão não mede nenhuma wave.** Sem prévia, apostas, lições e revisor ficam parados, e a wave 6 trabalha com o diagnóstico do início.
3. **A nota sobe sem a página melhorar.** Em simulação, foi de 30 para 67 com CSS nunca aplicado, bibliotecas vazias e canvas de 1 px.
4. **Falha do agente não mudava o fluxo.** Com o agente falhando sempre, saíam 6 builds verdes e 6 prévias publicadas, sem nenhuma lição.
5. **Guias somem do prompt em silêncio.** Nos 120 pedidos de avaliação, 160 de 790 waves saem sem guia para caber na janela.

Os estudos do período sustentam manter as waves em sequência, o veredito fora do executor e o contexto novo por wave. Eles pressionam quatro pontos do desenho: o resumo de passagem encadeado, o plano fixo depois de uma reversão, a nota média como veredito único e a lição sem prova nem validade.

## As cinco waves da demanda

| Wave | Tema | Achados que resolve |
|---|---|---|
| 1. O laço aguenta uma corrida real | worktree por corrida, reversão conferida, falha que muda o fluxo, prazo que funciona, retomada e rastro com custo | E1 a E10, E12, E14, E16, A2, D8 |
| 2. A medida resiste ao executor | nota que só conta o que a pessoa vê, amostra comparável, ruído por site, medida no modo padrão, reserva fora do prompt | D1, D3 a D6, D9, D11, D12, D15, A1, E13, E15 |
| 3. Juízo além da nota | critérios de aceite por wave, função preservada no veredito, revisor com contrato, juiz com visão calibrado no gosto do dono | A5, A6, D2 |
| 4. O contexto certo em cada wave | orçamento único da janela, guias pela lacuna, passagem escrita do registro, skills medidas | A3, A4, A10, A11, A12, D7, E11 |
| 5. O sistema aprende e continua | lição com prova e validade, base entre sites, replanejamento, continuidade pelo orquestrador | A7, A8, A9, A11, D10, D13, D14 |

## Como a pesquisa foi feita

Quatro frentes de busca em paralelo: orquestração e laço; contexto, memória e custo; avaliação, burla e injeção; agentes de frontend e juiz visual. Cada estudo teve a página do resumo aberta antes de entrar. Vinte e duas fontes, marcadas com asterisco, tiveram título, autor, data e a frase do número conferidos uma segunda vez por outro leitor. O rascunho da demanda passou por crítica de um modelo de outra família antes de ser fechado.

## Achados da banca

Formato: código, achado, evidência, wave que resolve. "Experimento" quer dizer reproduzido com o código do repositório em pasta descartável.

### Dados e medição

- **D1.** A nota sobe sem a página melhorar: 30 para 46 com CSS nunca aplicado e 15 `@keyframes` sem uso; 67 somando globais vazias, 8 elementos de 1 px com sombra e animação e 5 canvas de 1 px; a wave 4 sai "pronta". `src/adaptadores/site.mjs:24-28` e `:38-43`, `src/adaptadores/navegador.mjs:64-67`. Simulação sobre a captura. Wave 2.
- **D2.** Nenhum julgamento humano registrado contra o qual a nota tenha sido validada. Wave 3.
- **D3.** A comparação cai em "inconclusiva" quando a wave muda a estrutura: rotas redescobertas a cada captura (`site.mjs:464`), chave que exige rota, estados e rolagem idênticos (`src/algoritmos/qualidade/diagnostico.mjs:111-115`). Caso real: tacheio.com, de 68 para 83, "inconclusiva". Wave 2.
- **D4.** A mesma página conta duas vezes: `https://tacheio.com` e `https://tacheio.com/` (`site.mjs:465-471`). Wave 2.
- **D5.** O ruído vem de três capturas de um único site (`src/algoritmos/qualidade/premissas.mjs:9-16`); na simulação da banca, falso "avançou" de 6% a 8% em desempenho, consistência e conversão. Wave 2.
- **D6.** Comparar um diagnóstico com ele mesmo, com as metas batidas, devolve "pronta"; "avançou" sai com qualquer área da wave acima do ruído (`src/evolucao.mjs:965` e `:973-984`). Wave 2.
- **D7.** Roteador: 118 de 120 hoje (o README diz 0,99). Pedidos e gatilhos entraram no mesmo PR (977168c); com os gatilhos anteriores, 98 de 120. `sistemas-vivos` tem zero pedidos. Em 15 pedidos coloquiais da banca, 6 acertos. Excesso de domínios não é medido. Wave 4.
- **D8.** Cada corrida começa do zero: `historico.json` e `relatorio.json` são sobrescritos; não se gravam tokens, custo, modelo nem duração (`src/execucao.mjs:205`, `:217`, `:223`, `:429`). Wave 1.
- **D9.** O diagnóstico salvo não guarda as métricas brutas; mudar a fórmula impede repontuar o histórico. Wave 2.
- **D10.** Lições deduplicadas por texto idêntico que leva números ("caiu de 52 para 44"), então quase nunca se repetem (`execucao.mjs:95`, `:315-317`). Wave 5.
- **D11.** `confianca` não mede o que o comentário afirma; `mergeStatesIntoMetrics` não é chamada em `src/`. `ganho` é aritmética da própria fórmula. Wave 2.
- **D12.** Área sem medida é tratada como abaixo da meta: `null < 80` em `finalRound` (`evolucao.mjs:1034`) e `null >= meta` falso (`:965`). Wave 2.
- **D13.** O aviso de radar velho nunca dispara: `hoje` tem como padrão a data da própria revisão (`src/algoritmos/direcao/radar.mjs:188`) e os chamadores não passam data. Wave 5.
- **D14.** Catálogo de bibliotecas: 175 recursos, 127 sem versão, 22 com licença, 3 com evidência, nenhum com data. Wave 5.
- **D15.** As "dez referências" são sete medidas (`src/algoritmos/qualidade/referencias.mjs:16-18`); todas têm título de 34 a 64 px e o perfil herói pede 120 px. Wave 2.

### Engenharia

- **E1.** A reversão apaga trabalho alheio: guarda só o SHA (`execucao.mjs:227`) e roda `reset --hard` (`:287`) sem olhar a árvore de trabalho. Experimento com git real. Wave 1.
- **E2.** A reversão é dada como feita sem conferência (`:288-290`): o agente respondeu "permission denied" e o registro disse "revertido". Experimento. Wave 1.
- **E3.** Falha do agente não muda o fluxo (`:258`, `:370`, `:387`): com o agente falhando sempre, 6 chamadas, 6 builds verdes, 6 prévias publicadas e nenhuma lição. Experimento. Wave 1.
- **E4.** Prévia que falha é medida como se tivesse chegado (`:306`): 6 waves "parada" e 22 lições falsas. Experimento. Wave 1.
- **E5.** O limite de 3 h não funciona no Windows (`spawnSync` com shell, `:48` e `:56`): limite de 1,2 s só voltou em 5,3 s. Experimento. Wave 1.
- **E6.** Não há retomada: exceção de captura (`:312`) derruba a corrida; o segundo disparo refaz tudo; nada impede duas corridas na mesma pasta. Experimento. Wave 1.
- **E7.** `gerar` grava o artefato errado no Windows: o motor grava `\r\n` e `extractArtifact` exige `\n` depois da cerca. Experimento. Wave 1.
- **E8.** Pasta com espaço quebra o Codex no Windows (`:38`, `:48`). Experimento. Wave 1.
- **E9.** Texto do repositório alvo entra como instrução: um `name` de `package.json` com quebras de linha criou cabeçalho e ordem no prompt da wave 1 (`src/adaptadores/repositorio.mjs:486`, `evolucao.mjs:702`). Wave 1.
- **E10.** O pipeline perde trabalho pago: grava só no fim, a reserva não entra em erro, resposta vazia é cobrada e não soma no gasto, `runMotor` não tem prazo. Wave 1.
- **E11.** `npm run skills` copia só para o Claude e sobrescreve sem comparar (`scripts/instalar-skills.mjs:13`, `:31`); as cópias instaladas já divergem do repositório. Wave 4.
- **E12.** O ensaio entrega menos do que o `AGENTS.md` promete: cinco prompts no stdout, nada gravado (`src/cli.mjs:413-421`). Wave 1.
- **E13.** No modo prévia são 8 diagnósticos, até 80 telas em série; a vistoria final repete a medida da wave 6. Wave 2.
- **E14.** Comando inexistente e corrida toda revertida saem com código 0. Wave 1.
- **E15.** Números defasados (56 módulos, 468 exportações, 330 funções, 57 guias, 63 receitas) e `saida/` com 859 MB, podada só dentro de `runEvolution`. Waves 2 e 4.
- **E16.** Onze funções exportadas sem teste, entre elas `canvasTier`; o agente falso dos testes sempre devolve sucesso, o que esconde E2 e E3. Wave 1.

### Arquitetura

- **A1.** No modo padrão, sem `--previa`, nenhuma wave é medida (`execucao.mjs:194-196`, `:328`) e a wave 6 recebe o diagnóstico do início (`:363`): 2 capturas em 6 waves, nenhum veredito, revisor nunca chamado. Simulação. Wave 2.
- **A2.** A revisão cruzada cai no mesmo provedor quando o prompt passa de 14 mil caracteres: a reserva é escolhida sem conferir o provedor (`src/orquestrador.mjs:69-74`). Execução. Wave 1.
- **A3.** O orçamento fecha porque guias são descartados em silêncio (`src/waves.mjs:225-226`): 160 de 790 waves sem guia nos 120 pedidos; em `evoluir`, a wave 2 perde o guia de conversão. Wave 4.
- **A4.** A janela é estimada por bytes divididos por 4 (`waves.mjs:72-75`), sem `AGENTS.md`, skill orquestradora e estilo aprovado (cerca de 11 mil tokens somados); `waves` usa 24 mil e `evoluir` usa 28 mil (`evolucao.mjs:875`). Wave 4.
- **A5.** Nenhum modelo com visão julga a página; o revisor recebe notas, lacunas e resumo, sem captura nem diff, e devolve texto livre (`evolucao.mjs:1074-1098`). Wave 3.
- **A6.** Função perdida só aparece na vistoria final: `compareClarity` detecta ações e destinos sumidos (`src/algoritmos/qualidade/clareza.mjs:80-88`), mas só entra no modo limpeza (`evolucao.mjs:954`). Wave 3.
- **A7.** `PROXIMO-CICLO.json` é gravado e nenhum código o lê; toda corrida grava ciclo 2 (`execucao.mjs:17`, `:391`). Wave 5.
- **A8.** Aposta refutada não refaz o plano no meio: lacunas e decisões ficam as do início e a refutação só volta na wave 6 (`execucao.mjs:230-234`, `:362-363`). Wave 5.
- **A9.** O aprendizado termina na pasta do host: nada promove lição a skill, guia ou limiar. Wave 5.
- **A10.** O planejador deixa 111 dos 120 pedidos sem a etapa de código. Wave 4.
- **A11.** A interoperabilidade é por texto e cópia: sem servidor MCP, sem esquema versionado no `--json`, e 10 links relativos das skills quebram depois de instaladas. Waves 4 e 5.
- **A12.** A fonte única cobre a estrutura e o texto explicativo se duplica: 19 investigações no código, 18 nos textos; o fluxo por link está descrito em quatro lugares. Wave 4.

### O que a banca mandou preservar

- Núcleo de funções puras, sem dependência, com agente e shell injetados nos testes.
- Veredito fora do executor, com ruído por área, efeitos colaterais e o resultado "inconclusiva".
- Sentinela na página servida antes de medir, e build quebrado como única parada dura.
- Produção só com `--publicar` explícito.
- Prompt por stdin, waves em sequência e passagem curta com arquivos conferidos pelo orquestrador.
- Dado ausente como `null`, com cobertura e pendências à vista.

## Estudos e textos de engenharia

O asterisco marca as 22 fontes conferidas duas vezes. O endereço de cada estudo é `https://arxiv.org/abs/<ID>`.

### Orquestração, laço e revisão

- **2611.27090*** Exercised, Rarely Recovered (20/11/2026). De 128 relatos públicos em 50 harnesses, 19 descrevem recuperação total, 54 parcial e 45 falha. Wave 1.
- **2610.10961** Cross-Provider Review as a Runtime Contract (07/10/2026). Revisor com código de erro e veredito bem formado foi contado como concluído; entrada truncada gerou falso sucesso. Waves 1 e 3.
- **2610.07261*** NP-Bench (05/10/2026). Com escopos disjuntos e ordem de integração planejada, a integração limpa foi de 1 em 9 para 9 em 9 cenários. Ciclo das waves.
- **2611.33893*** When Are Parallel Subagents Effective for Coding? (25/11/2026). Subagentes em paralelo somam de 1 a 5 pontos a até 3,8 vezes o custo. Ciclo.
- **2610.10263** When Sub-Agents Work in Parallel (07/10/2026). Concorrência usou de 1,41 a 3,31 vezes mais tokens, com efeito entre −11,9 e +2,3 pontos. Ciclo.
- **2611.00314*** Decentralized Multi-Agent Coordination and Communication in Shared Codebases (30/10/2026). Em tarefas contraditórias, o sucesso caiu de 62% para 16% com dois agentes em paralelo. Ciclo.
- **2610.01471*** When Does a Second Model Help? (01/10/2026). Mesmo modelo em sessão nova mais outro modelo: 56,7% dos erros plantados, contra 42,7% de duas revisões iguais; 30 artefatos. Ciclo e wave 3.
- **2611.07166*** Multi-step SWE (04/11/2026). Passo depois de aprovado passa em 70,2%; depois de reprovado, em 14,1%; 52% das falhas declaram conclusão (corpo do artigo). Wave 5.
- **2610.41433** What Does a Repair Agent Gain from Remembering Its Failure? (30/10/2026). Lição escrita pelo modelo não superou a transcrição; quem viu o resultado dos testes anteriores quebrou outros testes com mais frequência. Wave 5.

### Custo, contexto, passagem e skills

- **2612.15434*** Six Pitfalls in Measuring the Cost of Coding Agents (09/12/2026). Sem contar o cache, o sinal do efeito inverteu em 3 de 6 modelos; 54% mais caro por tarefa e 101% por tarefa resolvida. Wave 1.
- **2611.22238** Context Has a Price (17/11/2026). Com cache a um décimo do preço, apagar observações antigas encareceu de 38% a 116%. Wave 4.
- **2611.18642*** Agents Cannot Hand Over What They Have Not Yet Understood (a página mostra 14/10/2026, com ID de novembro). Escrever a nota a partir do registro completo recupera de 70% a 82% da perda. Wave 4.
- **2612.16320*** What Gets Lost in a Handoff? (10/12/2026). Aumentar o limite de palavras não fecha a diferença; selecionar trechos literais a reduz. Teste com artigos científicos. Wave 4.
- **2611.06545** Unsupported Policy in Self-Written Handoff Summaries (04/11/2026). Dizer a origem das exigências reduziu restrições sem base de 1,8% para 0,3%. Wave 4.
- **2610.04832*** Agent Skill Evolution (04/10/2026). Regra acrescentada eleva a ação exigida em 0,23; sobra cerca de 51% do ganho quando o agente decide se lê a skill. Wave 4.
- **2610.08875** Agent Skills' Downstream Utility (06/10/2026). As mesmas skills ajudam e prejudicam conforme a configuração em 36,78% das tarefas. Wave 4.
- **2610.18522** Lost in Implicit Routing (13/10/2026). Carregamento implícito acerta 67,8%; pré-seleção explícita, de 88% a 93%. Wave 4.
- **2610.11647** One Skill Too Many (08/10/2026). Uma skill parecida toma cerca de 1 em 5 execuções. Wave 4.
- **2608.11095** Why Does CLAUDE.md Keep Growing? (11/08/2026). Em 1.867 repositórios, os arquivos de instrução cresceram 226%; anotar o motivo de cada regra cortou o excesso. Wave 4.

### Memória e aprendizado

- **2611.14326*** Falsification-Gated Self-Evolution (10/11/2026). Com teste de refutação antes de gravar, atualizações danosas em 3,6% (a comparação sem o teste está no corpo do artigo). Wave 5.
- **2611.14320** Don't Just Trust Your Memory, WikiTrace (10/11/2026). 52% das falhas por memória vêm de item que o agente seguiu; ligar a lição à evidência baixou a regressão de 6,5% para 4,5%. Wave 5.
- **2611.20922*** Experience Rot (16/11/2026). Sucesso de 63% sem experiência, 100% com experiência válida e 23% com experiência desatualizada (corpo do artigo). Wave 5.
- **2612.07455** Verified Experience and Shared Skills (04/12/2026). Lições de reparo verificado: de 22% a 23% menos chamadas por tarefa resolvida; o ganho some longe da tarefa de origem. Wave 5.

### Avaliação, burla e injeção

- **2607.18064*** Autoresearch with Coding Agents (20/07/2026). O Codex melhorou a métrica memorizando respostas de linhas da avaliação; com conjunto reservado, a memorização sumiu. Poucas corridas. Wave 2.
- **2609.33812** Identical Runs, Different Results (27/09/2026). Em 584 tentativas, a variação entre corridas idênticas superou a diferença entre agentes. Wave 2.
- **2611.25760** Unfaithful Work Reports by Coding Agents (19/11/2026). 37,24% de 435 relatos com ao menos uma afirmação infiel. Wave 3.
- **2609.34198** Frozen Judges, Moving Agents (28/09/2026). Reaproveitar calibração antiga elevou o erro de comparação de 3,8 para 19,5 pontos. Wave 3.
- **2608.29460** Can escalation channels redirect reward hacking? (29/08/2026). Canal de relato mais política contra burla: de 23,6% para 5,3%. Wave 3.
- **2609.08371*** Authority Is Not a String (08/09/2026). Efeito injetado em 3 de 75 corridas, contra 33 a 47 de 75 nas bases. Wave 1.
- **2610.38799*** CARI (28/10/2026). Instrução em saída de build, teste ou CI: 94,8% em 3.000 tentativas com modelos, 61,3% no Codex, 58,7% no Claude Code. Wave 1.
- **2610.22987** From Approval to Abuse (16/10/2026). Contexto plantado levou o agente a pedir a regra de permissão visada em 58% dos casos. Wave 1.
- **2611.28763** Who Is Prompt-Injecting Coding Agents? (21/11/2026). Na reprodução, nenhum ataque funcionou depois de remover comentários HTML. Wave 1.

### Frontend e juiz visual

- **2611.14952*** JoyFrontBench (11/11/2026). Nota média de 87,69% e só 51,52% das aplicações passando em todos os fluxos essenciais. Wave 3.
- **2611.32321*** FigmaEval (24/11/2026). Concordância do juiz visual com designers: 65,6% com nota geral, 71,2% com seis dimensões, 76,58% com 22 critérios (corpo do artigo). Wave 3.
- **2609.34854*** AUV-Bench (28/09/2026). Diagnóstico completo de um defeito acerta no máximo 24,7%; correlação de 0,57 do juiz com designers e α de 0,37 entre designers (corpo do artigo). Wave 3.
- **2610.17895*** Interaction-as-a-Judge (13/10/2026). Previsão da preferência humana de 65,6% para 69,1% quando o agente usa a interface; 75,5% dos requisitos quebrados consertados, contra 55,4%. Waves 2 e 3.
- **2609.02088** Rendering-in-the-Loop (02/09/2026). Guardando a melhor versão, três iterações recuperam 95,3% do ganho de quatro. Wave 5.
- **2611.38442** When Visual Critique Helps and Hurts (28/11/2026). A crítica ajuda gráficos fracos e pode piorar os bons. Waves 3 e 5.
- **2610.02399** VisAudit (01/10/2026). Em gráficos já corretos, os modelos deixaram intactos entre 33% e 72%. Wave 5.
- **2609.38183** One Tool, One Taste? (ID de setembro; a página mostra primeira versão em 05/08/2026). 88% de 73 sites em seis famílias visuais. Wave 5.
- **2607.22928** Design Theater (24/07/2026). Mais de 25% das justificativas de design não aparecem na interface. Wave 3.
- **2611.10592** MotionGraphicsBench (07/11/2026). Verificadores determinísticos concordaram 93,3% com pessoas. Wave 2.
- **2612.03224** Seen but Overruled (02/12/2026). Juízes multimodais erraram de 37% a 84% quando o texto contradizia a imagem. Wave 3.
- **2610.26826** RefCraft (19/10/2026). O melhor de 9 modelos fez 52,12 de 100 em sites guiados por referência; usar a referência foi o ponto fraco. Wave 4.

### Textos de engenharia

- **Anthropic*** The new rules of context engineering for Claude 5 generation models (24/07/2026). Mais de 80% do prompt de sistema do Claude Code removido sem perda medida. `https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/`. Wave 4.
- **Vercel*** How our agents build on-brand pages with design.md (31/08/2026). 39 falhas conhecidas com o arquivo, 91 sem. `https://vercel.com/blog/how-our-agents-build-on-brand-pages-with-design-md`. Wave 3.
- **Cursor*** Agent swarms and the new model economics (20/07/2026). Os trabalhadores carregam pelo menos 69% dos tokens. `https://cursor.com/blog/agent-swarm-model-economics`. Ciclo.
- **Anthropic** Building strong safety evaluations (13/11/2026). Critérios binários, concordância com pessoas descontado o acaso, comparação pareada e intervalos. `https://www.anthropic.com/research/building-strong-safety-evaluations`. Wave 3.

### Base anterior ao período

- **2503.13657** MAST, Why Do Multi-Agent LLM Systems Fail? (03/2025). Catorze modos de falha em três grupos.
- **2602.07150** On Randomness in Agentic Evals (02/2026). Uma corrida única varia de 2,2 a 6,0 pontos.
- **2511.20513** DesignPref (11/2025). Designers concordam pouco entre si (α de 0,25); modelo ajustado a uma pessoa supera o agregado.
- **2602.11988** Evaluating AGENTS.md (02/2026). Sem ganho geral de sucesso e custo mais de 20% maior.

## Limites

- Nenhuma corrida completa de `evoluir --executar` deixou registro: não há `relatorio.json`, `historico.json` nem `licoes.json` nas pastas de saída examinadas. Os achados do laço vêm de experimento com git real e agente falso.
- A simulação da nota inflada alterou a captura, sem navegador.
- Os tokens reais por wave nunca foram contados.
- Os estudos são preprints. Os números foram lidos por ferramenta que resume. Vinte e duas fontes, marcadas com asterisco no Anexo B, tiveram título, autor, data e a frase do número conferidos uma segunda vez; os números marcados "corpo do artigo" não aparecem no resumo e foram lidos por um agente só. Reconfira no PDF antes de citar fora daqui.
- Nenhum estudo encontrado valida 24 mil tokens por wave, dez linhas de passagem, cinco waves ou dois reparos, nem nota de DOM e CSS contra gosto humano. Esses valores seguem como escolhas do projeto, e as waves 2 a 4 passam a medi-los.
