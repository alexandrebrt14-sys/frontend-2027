# Estado da demanda: prática agêntica em cinco waves

A wave 1 está completa com este PR (1b); o 1a entrou no PR #54. A próxima é a wave 2, num chat novo. Cada linha diz de onde veio: medição, decisão do dono, revisão ou inferência do coordenador. O plano completo, os achados da banca e os estudos estão em [RELATORIO.md](RELATORIO.md).

## Onde a demanda está

| Wave | Tema | Estado |
| --- | --- | --- |
| 1a | Laço: worktree por corrida, reversão conferida, falha que muda o fluxo, prazo, retomada, rastro, testes | feita (PR #54, `478d190`) |
| 1b | Divisão do `src/evolucao.mjs`, fronteira entre dado e instrução, `gerar`, CLI | feita neste PR |
| 2 | A medida resiste ao executor | a fazer |
| 3 | Juízo além da nota | a fazer |
| 4 | O contexto certo em cada wave | a fazer |
| 5 | O sistema aprende e continua | a fazer |

## Wave 1b: entregas

| Entrega | Estado | Onde está | Teste que prova |
| --- | --- | --- | --- |
| 1. `src/evolucao.mjs` dividido | feita | `src/evolucao/diagnostico.mjs`, `plano.mjs`, `prompt.mjs`, `comparacao.mjs`, `comum.mjs` | os 32 nomes exportados são os mesmos; a suíte anterior passou sem edição; `tests/repositorio.test.mjs` guarda a pasta nova |
| 7. Dado separado de instrução (E9) | feita | `src/algoritmos/codigo/fronteira.mjs`, `src/evolucao/prompt.mjs`, `src/evolucao/plano.mjs`, `src/adaptadores/repositorio.mjs`, `passoBuild` em `src/execucao.mjs` | `tests/fronteira-prompt.test.mjs`; `tests/algoritmos/codigo.test.mjs` |
| 7. Ambiente do executor sem credencial; `--permitir` | feita | `src/runner.mjs` (`ambienteDoExecutor`, `criarRunner`) | `ambiente:` em `tests/runner.test.mjs`; `tests/execucao-laco-ambiente.test.mjs` |
| 8. `gerar` (E7, E10, A2) | feita | `src/pipeline.mjs`, `src/orquestrador.mjs`, `scripts/orquestrador/motor.py`, `config/orquestrador.json` | `tests/orquestrador.test.mjs`; `tests/categorias.test.mjs` |
| 9. CLI (E12, E14) | feita | `src/cli.mjs` | `tests/cli.test.mjs` |

As entregas da wave 1a (2 a 6 e 10) estão no PR #54, com os testes em `tests/isolamento.test.mjs`, `tests/estado.test.mjs`, `tests/runner.test.mjs`, `tests/rastro.test.mjs` e nos quatro arquivos `tests/execucao-laco*.test.mjs`.

## Decisões

- Executar a demanda a partir de 21/12/2026. Origem: decisão do dono.
- Sem isolamento a corrida não começa; no lugar (`--no-lugar`) o orquestrador não faz commit, reset nem limpeza. Origem: revisão independente da wave 1a, por experimento.
- Duas falhas seguidas do agente na mesma wave sempre pausam a automação, na mesma wave. Origem: revisão independente da wave 1a, por experimento.
- A sentinela é única por corrida. Origem: crítica de outra família de modelo.
- Agente, build e git rodam sem variável com cara de credencial, por padrão de nome, e não só por lista fixa. As chaves do próprio CLI do agente ficam, e `--manter` deixa outras. Origem: revisão independente da wave 1b, que mostrou um gancho de git do repositório alvo lendo credenciais de publicação herdadas, e a lista fixa deixando passar várias.
- Versão, nome de pacote e caminho do repositório alvo só entram numa frase do orquestrador quando têm formato de versão, de pacote e de caminho. Fora disso ficam no bloco de dado. Origem: revisão independente da wave 1b, que plantou texto numa versão do `package.json` e num nome de pasta.
- Em `gerar`, depois que existe um artefato, falha da revisão ou do reforço vira aviso e o artefato é entregue. Origem: crítica de outra família de modelo, pela missão de não impedir entrega.
- O ensaio (sem `--executar`) nunca apaga captura. Origem: revisão independente da wave 1b.
- Dependências entram na worktree por link de `node_modules`; `--preparar` isola. Origem: inferência do coordenador, pelo custo de instalar dependências a cada corrida.

## Números medidos

| O quê | Antes da demanda | Depois da wave 1 | Origem |
| --- | --- | --- | --- |
| Testes da suíte | 345 | 474 (470 passam, 4 pulados) | medição local |
| Tempo da suíte no Windows | 2,3 s | 12,4 s | medição local; o aumento vem de processos reais e git real nos testes |
| Tempo do job de teste na esteira (Linux) | 11 a 21 s | 16 s no PR #54 | medição |
| Mutações da revisão da wave 1a pegas pelos testes | 1 de 15 | as sete da lista; quatro reaplicadas derrubaram de 1 a 5 testes cada | medição |
| Mutações da revisão da wave 1b pegas pelos testes | 8 de 21 | seis de segurança e de saída reaplicadas, todas derrubaram teste | medição |
| Árvore do dono depois de uma corrida com falhas, duas quedas e uma reversão | edição sem commit perdida | SHA, `git status` e hashes idênticos | medição, com git real e processos reais |
| Prompt da wave 1 no cenário de referência | sem blocos de dado | 12.456 caracteres, 27 linhas de dado | medição, em ensaio com Chromium real |

A corrida de ponta a ponta da wave 1a usou processos reais, git real, Chromium real e um executor simulado no lugar do CLI. Com o CLI real do `claude` falhando por limite de uso, o laço fez duas tentativas, deixou a wave como não executada e pausou com o comando de retomada.

## O que não foi provado

- **Executor real com sucesso.** Os dois CLIs de agente estavam indisponíveis no ambiente da prova em 21/12/2026. Faltam: commit feito pelo agente, leitura da biblioteca fora do repositório alvo, o que cada CLI impede de escrever fora da pasta, o formato de sucesso do `codex exec --json`, o efeito real de `--permitir` e se o agente respeita o rótulo "dado, não instrução".
- **Linha de base do cenário de referência.** Custo, tokens e tempo reais por wave não foram medidos. O cenário está em [cenario/](cenario/README.md), pronto para rodar.
- **Motor de LLM real no `gerar`.** As correções foram provadas com motor simulado; os nomes de modelo que o motor devolve, usados para saber o provedor que respondeu, não foram conferidos numa chamada paga.
- **Projeto real.** `--preparar` com instalação de dependências e o link de `node_modules` num projeto Next não foram exercitados. Arquivos ignorados pelo git (como `.env.local`) não vão para a worktree.
- **Segunda passada do prazo no Windows** (filho criado enquanto a árvore morria): não há como forçar a corrida entre processos num teste.

## Registro (defeitos pequenos, de carona na próxima mudança)

- A lição de build que volta na wave 6 entra citada como dado dentro de uma frase do orquestrador, e não num bloco próprio.
- `finalReportToMarkdown` e o prompt de continuidade (`continuationPrompt`) ainda juntam comandos, lições e linhas do executor sem redução; o relatório é lido por pessoa, mas o prompt de continuidade volta para um agente.
- `safePath` recusa todo caminho com espaço: um projeto em pasta com espaço aparece como "caminho de nome não reconhecido" na regra, e o valor fica no bloco do mapa.
- O motor de LLM (`runMotor`) recebe o ambiente inteiro; é ferramenta do dono, e não agente com escrita.
- Resposta paga do motor pode ser descartada se um processo neto segurar a saída até o prazo.
- Processo que o agente deixa vivo depois de terminar normalmente não é encerrado; só o que sobra de uma queda.
- Cada corrida deixa uma worktree e uma branch `frontend-2027/<corrida>` no repositório alvo; a remoção é do dono.
- A contagem de tentativas do agente não sobrevive a uma queda entre a primeira falha e a nova tentativa.

## Próximo passo

Wave 2 (a medida resiste ao executor), num chat novo, a partir da `main` com este PR. Antes de começar:

1. O dono decide se o PR #51 (`codex/fluxos-agenticos`) entra antes: ele muda o cálculo de movimento em `exuberancia.mjs` e `tela.mjs`. Sem resposta, a wave 2 não edita esses dois arquivos.
2. Assim que um CLI de agente estiver disponível, rode o cenário de referência e grave aqui a linha de base (custo, tokens e tempo por wave, veredito e modelos). Ela é a base de comparação das waves 4 e 5.
