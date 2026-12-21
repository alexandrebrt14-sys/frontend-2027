# Estado da demanda: prática agêntica em cinco waves

A wave 3 está neste PR. As waves 1a, 1b e 2 entraram nos PRs #54, #55 e #56. Cada linha diz de onde veio: medição, decisão do dono, revisão ou inferência do coordenador. O plano completo, os achados da banca e os estudos estão em [RELATORIO.md](RELATORIO.md).

## Onde a demanda está

| Wave | Tema | Estado |
| --- | --- | --- |
| 1a | Laço: worktree por corrida, reversão conferida, falha que muda o fluxo, prazo, retomada, rastro | feita (PR #54) |
| 1b | Divisão do `src/evolucao.mjs`, dado separado de instrução, `gerar`, CLI | feita (PR #55) |
| 2 | A medida resiste ao executor | feita (PR #56) |
| 3 | Juízo além da nota | feita neste PR |
| 4 | O contexto certo em cada wave | a fazer |
| 5 | O sistema aprende e continua | a fazer |

## Wave 3: entregas

| Entrega | Estado | Onde está | Teste que prova |
| --- | --- | --- | --- |
| 1. Critérios de aceite por wave, gravados antes do executor e conferidos depois (A6) | feita | `src/algoritmos/qualidade/aceite.mjs`, `criterios-wave-N.json`, `registro.aceite` | `tests/algoritmos/aceite.test.mjs`, `tests/juizo.test.mjs` |
| 1b. Função perdida no veredito de toda wave (A6) | feita | `funcoes.perdidas` em `src/evolucao/comparacao.mjs` | `tests/evolucao.test.mjs` |
| 2. Revisor com contrato: critérios, arquivos e capturas na entrada, JSON validado na saída (A5) | feita | `reviewContract`, `parseReview` em `revisao.mjs`; `reviewPrompt`; `registro.parecerDoRevisor` | `tests/algoritmos/revisao.test.mjs`, `tests/juizo.test.mjs` |
| 3. Juiz com visão, como conselheiro, desligado por padrão (A5) | feita, sem modelo real | `judgePrompt`, `parseJudgment`, `medianJudgment`; `--juiz-visual`; `registro.juiz` | `tests/juizo.test.mjs` |
| 4. Calibração no gosto do dono (D2) | ferramenta feita; pares por marcar | `agreement` em `calibracao.mjs`, comando `calibrar`, `avaliacoes/preferencias/` | `tests/algoritmos/calibracao.test.mjs` |
| 5. Relato do executor conferido contra o registro | feita | `auditSummary`, `registro.relato` | `tests/algoritmos/aceite.test.mjs`, `tests/juizo.test.mjs` |
| 6. Saída para o executor contestar | feita | seção "Medição contestada ou wave impossível", `registro.contestacao` | `tests/evolucao.test.mjs` |

Nada disso muda pausa, publicação nem a parada dura. Critérios, relato, contestação, parecer e juiz acrescentam campos ao histórico e quatro seções ao relatório final; falha em qualquer um vira `falhou` naquele campo, e a corrida segue.

## Decisões

- Executar todas as waves em sequência, com processo mais leve: menos testes e menos cerimônia. Origem: decisão do dono, 21/12/2026.
- O juiz com visão fica **fora do laço por padrão**. A concordância dele com o dono não foi medida: os pares de páginas ainda não foram marcados. Origem: regra da demanda ("ligue depois de calibrar").
- Sem resposta sobre o PR #51, a wave 3 também não editou `exuberancia.mjs` nem `tela.mjs`. Origem: regra da demanda.
- Critério de aceite só vale se foi gravado antes do executor. Na retomada sem o arquivo, o aceite sai `falhou`, sem critério inventado depois. Origem: crítica de outra família de modelo.
- Evidência indisponível (git falhou) nunca vira "afirmado sem prova": o relato sai `sem evidência`. Valor citado só é prova quando aparece numa linha acrescentada. Origem: crítica de outra família de modelo.
- Resposta do revisor e do juiz precisa ser um objeto JSON inteiro, sem texto em volta e sem critério repetido. Só o stdout conta como resposta. Origem: crítica de outra família de modelo.
- O segundo dos três julgamentos usa a ordem oposta do primeiro, para um juiz que sempre escolhe a mesma posição não dar os três votos à mesma tela. Origem: inferência do coordenador, na prova real.
- As decisões das waves 1a, 1b e 2 continuam valendo (sem isolamento a corrida não começa; falha dupla do agente pausa; executor sem credencial; dado separado de instrução; evolução comparada dentro do mesmo ambiente).

## Números medidos

| O quê | Antes | Depois | Origem |
| --- | --- | --- | --- |
| Critérios gravados antes do executor, no cenário de referência | nenhum | 20, todos conferidos depois da medida | medição, corrida real com executor simulado |
| Linhas do relato do executor conferidas contra o registro | nenhuma | todas; 0 sem prova no cenário | medição, mesma corrida |
| Parecer do revisor | texto livre de até 20 linhas | JSON validado, com critérios e conselho | medição, revisor simulado |
| Julgamentos visuais por wave, com o juiz ligado | nenhum | 3, cada voto gravado ao chegar | medição, juiz simulado |
| Concordância do juiz e da nota com o dono | não medida | não medida: nenhum par marcado | o comando `calibrar` responde `n = 0` |
| Testes da suíte | 345 antes da demanda | 505 (501 passam, 4 pulados) | medição local |
| Tempo da suíte no Windows | 2,3 s antes da demanda | 15 s | medição local |

## O que não foi provado

- **Executor real com sucesso** e a **linha de base de custo** do cenário de referência: os CLIs de agente seguem indisponíveis no ambiente da prova.
- **Juiz e revisor com modelo real.** As provas usaram processos simulados. Falta confirmar que o `claude` em modo de leitura abre as imagens pelos caminhos do prompt e que o `codex` aceita rodar na pasta do julgamento, que fica fora de um repositório git.
- **Concordância com o dono.** A página de marcação e o comando existem; faltam pelo menos 20 pares de páginas reais marcados. As 16 imagens de `skills/direcao-de-arte/referencias/` estão listadas em `exploratorio.json` e ainda não passaram por nenhum juiz.
- **A página de marcação** foi aberta no Chromium em 1440 e 390 px com dois pares de teste; não foi usada pelo dono.
- Da wave 2: `--servir` com servidor de framework real; elemento coberto por outro ainda conta como visível; a repontuação de um diagnóstico salvo usa contexto de dados vazio.

## Registro (defeitos pequenos, de carona na próxima mudança)

- O revisor recebe só as capturas da página inicial, e o juiz compara só a página inicial em 1440 px; a demanda pedia topo, meio e fim em 390 e 1440 px.
- Inventário de ações cortado pela captura (página muito longa) pode acusar perda de função que não houve.
- `conferirRelato` aceita a linha quando um dos valores citados aparece no que foi acrescentado; uma linha com um valor verdadeiro e outro inventado passa.
- Os critérios de wave do tipo investigação saem sempre `passou: null`.
- A palavra "aposta" segue em 12 textos de `premissas.mjs`, `plano.mjs` e `prompt.mjs`.
- Na vistoria final (`continuidade.mjs`), lacuna de uma rota que deixou de existir pode aparecer como ganho.
- Pendências das waves 1a e 1b: `safePath` recusa todo caminho com espaço; cada corrida deixa uma worktree e uma branch no repositório alvo.

## Próximo passo

Wave 4 (o contexto certo em cada wave). Para ligar o juiz no laço, o dono marca os pares em `avaliacoes/preferencias/marcar.html` e roda `node src/cli.mjs calibrar avaliacoes/preferencias/pares.json`.
