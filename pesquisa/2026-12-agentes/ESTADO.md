# Estado da demanda: prática agêntica em cinco waves

A wave 1 sai em dois PRs. O 1a (o laço aguenta uma corrida real) está neste PR; o 1b é o próximo passo. Cada linha diz de onde veio: medição, decisão do dono, revisão ou inferência do coordenador. O plano completo, os achados da banca e os estudos estão em [RELATORIO.md](RELATORIO.md).

## Onde a demanda está

| Wave | Tema | Estado |
| --- | --- | --- |
| 1a | Laço: worktree por corrida, reversão conferida, falha que muda o fluxo, prazo, retomada, rastro, testes | feita neste PR |
| 1b | Divisão do `src/evolucao.mjs`, fronteira entre dado e instrução, `gerar`, CLI | a fazer, depois do 1a na `main` |
| 2 | A medida resiste ao executor | a fazer |
| 3 | Juízo além da nota | a fazer |
| 4 | O contexto certo em cada wave | a fazer |
| 5 | O sistema aprende e continua | a fazer |

## Wave 1a: entregas

| Entrega | Estado | Onde está | Teste que prova |
| --- | --- | --- | --- |
| 2. Worktree por corrida e reversão conferida (E1, E2) | feita | `src/adaptadores/isolamento.mjs`, `src/execucao.mjs` | `tests/isolamento.test.mjs`; `E1` e `E2` em `tests/execucao-laco.test.mjs` |
| 3. Falha que muda o fluxo (E3, E4, E6) | feita | `src/execucao.mjs` | `E3`, `E4`, `E6a`, `Adendo 2 B2`, `Adendo 2 L` |
| 4. Prazo que encerra a árvore pelo PID; caminho com espaço (E5, E8) | feita | `src/runner.mjs` | `tests/runner.test.mjs` |
| 5. Retomada, pasta por corrida e `corrida.lock` (E6) | feita | `src/estado.mjs`, `src/execucao.mjs` | `tests/estado.test.mjs`; `E6b` a `E6e`, `Adendo C`, `Adendo F`, `Adendo G`, `Adendo 2 K`, `Adendo 2 M` |
| 6. Rastro com tokens, custo, modelo e tempo (D8) | feita | `src/rastro.mjs`, `src/algoritmos/qualidade/rastro.mjs` | `D8`; `tests/rastro.test.mjs`; `tests/algoritmos/rastro.test.mjs` |
| 10. Testes que faltavam (E16) | feita | `tests/algoritmos/` | onze funções ganharam teste; o agente falso dos testes agora falha, estoura o prazo e responde pelo git |

## Decisões

- Executar a demanda a partir de 21/12/2026. Origem: decisão do dono.
- Sem isolamento a corrida não começa: git ausente ou worktree recusada lançam erro com o motivo e pedem `--no-lugar`. Origem: revisão independente e crítica de outra família de modelo, que reproduziram o agente escrevendo na árvore do dono quando a worktree falhava.
- No lugar (`--no-lugar`), o orquestrador não faz commit, reset nem limpeza. Árvore limpa na partida não dá exclusividade sobre o que o dono edita durante a corrida. Origem: revisão independente, por experimento.
- Duas falhas seguidas do agente na mesma wave sempre pausam a automação, na mesma wave, com a worktree devolvida ao commit de partida. A regra anterior (pausar só com a mesma assinatura) deixava uma wave não executada para trás e a corrida terminava "concluída". Origem: revisão independente, por experimento.
- A sentinela é única por corrida (`<wave>-<commit de partida>-<sufixo da corrida>`). Duas corridas a partir do mesmo commit usavam a mesma sentinela na wave 1, e a segunda podia medir a publicação da primeira. Origem: crítica de outra família de modelo.
- A medida e as lições de comparação de uma wave só são gravadas quando a wave conclui. Origem: revisão independente e crítica de outra família.
- `--ate-wave` vale só para a chamada em que foi passado. Origem: inferência do coordenador.
- Dependências entram na worktree por link de `node_modules`; `--preparar` isola. O link deixa o executor alterar a pasta do dono ao instalar pacote, e isso está escrito no `AGENTS.md`. Origem: inferência do coordenador, pelo custo de instalar dependências a cada corrida.
- Chamada do `claude` só conta como sucesso com o JSON de resultado e `is_error` falso. No `codex`, vale código de saída zero sem falha declarada, porque o formato de sucesso do `--json` ainda não foi provado. Origem: medição (o CLI devolveu `subtype: "success"` com `is_error: true` e código 1 numa falha de limite de uso).

## Números medidos

| O quê | Antes | Depois | Origem |
| --- | --- | --- | --- |
| Testes da suíte | 345 | 428 (424 passam, 4 pulados) | medição local |
| Tempo da suíte no Windows | 2,3 s | 16,6 s | medição local; o aumento vem de processos reais e git real nos testes |
| Mutações do revisor pegas pelos testes | 1 de 15 | as sete da lista dele; quatro reaplicadas pelo coordenador derrubaram de 1 a 5 testes cada | medição |
| Árvore do dono depois de uma corrida com falhas, duas quedas e uma reversão | edição sem commit perdida (E1) | SHA, `git status` e hashes idênticos | medição, com git real e processos reais |
| Chamadas do executor numa corrida de 6 waves com 2 falhas, 2 quedas e 1 reversão | sem registro | 12, cada uma com evento no `eventos.jsonl` | medição, com executor simulado |

A corrida de ponta a ponta usou processos reais, git real, Chromium real e um executor simulado no lugar do CLI. Com o CLI real do `claude` falhando por limite de uso, o laço fez duas tentativas, deixou a wave como não executada, não rodou build nem publicação e pausou com o comando de retomada.

## O que não foi provado

- **Executor real com sucesso.** Os dois CLIs de agente estavam indisponíveis no ambiente da prova em 21/12/2026. Faltam: commit feito pelo agente, build, leitura da biblioteca fora do repositório alvo, o que cada CLI impede de escrever fora da pasta, e o formato de sucesso do `codex exec --json`.
- **Linha de base do cenário de referência.** Custo, tokens e tempo reais por wave não foram medidos. O cenário está em [cenario/](cenario/README.md), pronto para rodar.
- **Linux.** A prova de ponta a ponta rodou só no Windows. A CI deste PR é a primeira execução da suíte nova em Linux com Node 22.
- **Projeto real.** `--preparar` com instalação de dependências e o link de `node_modules` num projeto Next não foram exercitados. Arquivos ignorados pelo git (como `.env.local`) não vão para a worktree, e o build ou a prévia de um site real podem depender deles.
- **Gravação atômica** de `historico.json`, `relatorio.json` e `plano.json` não tem teste próprio, nem a espera de 60 s da publicação incerta.

## Registro (defeitos pequenos, de carona na próxima mudança)

- Corrida pausada sai com código 0 (a entrega 9, do PR 1b, trata os códigos de saída).
- Processo que o agente deixa vivo depois de terminar normalmente não é encerrado; só o que sobra de uma queda.
- Cada corrida deixa uma worktree e uma branch `frontend-2027/<corrida>` no repositório alvo; a remoção é do dono.
- `RESUMO-WAVE-N.md` continua entrando no commit da wave, na branch do site.
- A contagem de tentativas do agente não sobrevive a uma queda entre a primeira falha e a nova tentativa.
- `reverterPara` aceita qualquer referência git como SHA; a conferência vem depois do reset.
- O `modelo` do evento é o que mais custou na sessão do CLI; uma sessão com dois modelos grandes mostra só um.

## Próximo passo

PR 1b, a partir da `main` já com o 1a: entregas 1 (dividir `src/evolucao.mjs`), 7 (fronteira entre dado e instrução, ferramentas permitidas e ambiente sem credencial de publicação), 8 (`gerar`) e 9 (CLI: ensaio pelo `runEvolution`, códigos de saída, campos `esquema` e `estado`). Condição: este PR mesclado.

Assim que um CLI de agente estiver disponível, rode o cenário de referência e grave aqui a linha de base (custo, tokens e tempo por wave, veredito e modelos). Ela é a base de comparação das waves 4 e 5.
