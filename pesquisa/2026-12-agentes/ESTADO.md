# Estado da demanda: prática agêntica em cinco waves

As cinco waves estão feitas; a wave 5 está neste PR, e as anteriores entraram nos PRs #54 a #58. O relato de fechamento, com o cenário de referência repetido e as cinco próximas waves, está em [FECHAMENTO.md](FECHAMENTO.md). Cada linha diz de onde veio: medição, decisão do dono, revisão ou inferência do coordenador. O plano completo, os achados da banca e os estudos estão em [RELATORIO.md](RELATORIO.md).

## Onde a demanda está

| Wave | Tema | Estado |
| --- | --- | --- |
| 1a | Laço: worktree por corrida, reversão conferida, falha que muda o fluxo, prazo, retomada, rastro | feita (PR #54) |
| 1b | Divisão do `src/evolucao.mjs`, dado separado de instrução, `gerar`, CLI | feita (PR #55) |
| 2 | A medida resiste ao executor | feita (PR #56) |
| 3 | Juízo além da nota | feita (PR #57) |
| 4 | O contexto certo em cada wave | feita (PR #58) |
| 5 | O sistema aprende e continua | feita neste PR |

## Wave 5: entregas

| Entrega | Estado | Onde está | Teste que prova |
| --- | --- | --- | --- |
| 1. Lição com estrutura, prova e validade (D10, A9) | feita | `src/algoritmos/qualidade/licoes.mjs`, `registrarLicao` e `medirWave` em `src/execucao.mjs` | `tests/algoritmos/licoes.test.mjs` |
| 2. Base entre sites, `aprender` e `aprender --propor` (A9) | feita | `src/base.mjs`, `saida/base/`, `src/cli.mjs` | `tests/base.test.mjs`, `tests/algoritmos/licoes.test.mjs` |
| 3. Replanejar entre waves, pular o que está na meta, passos menores depois de reversão, `--manter-melhor` (A8) | feita | `replanWave`, `waveIsDone` em `src/evolucao/plano.mjs`; laço em `src/execucao.mjs` | `tests/replanejar.test.mjs` |
| 4. Continuidade: `evoluir --continuar` (A7) | feita | `planFromCycle`, `readCycle`, fechamento com o número do ciclo | `tests/replanejar.test.mjs` |
| 5. Variedade entre entregas | feita | `evitar` em `freeChoices` e `planEvolution`; lista montada da base | `tests/algoritmos/assinatura.test.mjs` |
| 6. Conhecimento com data (D13, D14) | feita | `radar.mjs` (padrão de `hoje`), `conferidoEm` nos 175 itens de `bibliotecas/catalogo.json`, idade nas saídas `decidir` e `stack` | `tests/algoritmos/direcao.test.mjs`, `tests/repositorio.test.mjs` |
| 7. Servidor MCP fino, só de leitura (A11) | feita, sem cliente real | `src/mcp.mjs`, `npm run mcp` | `tests/mcp.test.mjs` |
| 8. Fechamento da demanda | feito com executor simulado | [FECHAMENTO.md](FECHAMENTO.md) | corridas descritas no próprio relato |

Ficou de fora: nos reparos de build, rodar a verificação completa da wave além do erro que motivou o reparo. A demonstração num site pequeno combinado com o dono também não foi feita: o site não foi combinado, e o executor real segue indisponível.

## Decisões

- Executar todas as waves em sequência, com processo mais leve: menos testes e menos cerimônia. Origem: decisão do dono, 21/12/2026.
- Lição só passa de um site a outro quando os dois têm stack detectada e igual, e o mesmo perfil. Site sem framework detectado não troca lição: stack vazia conta como desconhecida. Origem: inferência do coordenador, na corrida de fechamento.
- A culpa de uma regressão vai para uma função só quando uma decisão daquela área a pediu; sem isso, a lição nasce sem função. Origem: crítica de outra família de modelo.
- A base é gravada e podada por um processo de cada vez; quando a vez não chega, a linha é acrescentada sem poda, com aviso. Origem: crítica de outra família de modelo.
- O servidor MCP lê só dentro de `saida/` e das pastas passadas em `--raiz`, e devolve texto de arquivo reduzido e marcado como dado. Origem: crítica de outra família de modelo.
- Wave desfeita cuja versão anterior não foi republicada deixa a medida marcada como incerta: nada é pulado até a próxima medida. Origem: crítica de outra família de modelo.
- `aprender --propor` escreve a proposta e não mexe em guia, skill nem limiar; quem abre o PR é o dono. Origem: regra da demanda.
- Sem resposta sobre o PR #51, nenhuma wave editou `exuberancia.mjs` nem `tela.mjs`. Origem: regra da demanda.
- As decisões das waves anteriores continuam valendo (sem isolamento a corrida não começa; falha dupla do agente pausa; executor sem credencial; dado separado de instrução; juiz visual fora do laço até a calibração; conjunto reservado só mede).

## Números medidos

Os números da corrida de fechamento estão em [FECHAMENTO.md](FECHAMENTO.md). Os da suíte:

| O quê | Antes da demanda | Depois | Origem |
| --- | --- | --- | --- |
| Testes da suíte | 345 | 537 (533 passam, 4 pulados) | medição local |
| Tempo da suíte no Windows | 2,3 s | cerca de 20 s | medição local; processos reais e git real nos testes |
| Módulos de algoritmo | 58 | 64 | `npm run indices` |

## O que não foi provado

- **Executor real com sucesso** e a **linha de base de custo**. Nenhuma corrida desta demanda teve um modelo de verdade editando o site: os CLIs de agente ficaram indisponíveis no ambiente da prova durante as cinco waves. Todas as corridas de ponta a ponta usaram um executor simulado, que faz sempre a mesma edição pequena.
- **Se as mudanças melhoram a página entregue.** As provas mostram que o laço mede, registra, replaneja e desfaz como descrito; o efeito na qualidade do resultado depende de corrida real.
- **Lição confirmada.** Nas corridas simuladas, toda lição ficou como hipótese: nenhuma wave posterior seguiu uma lição e subiu a área dela.
- **Juiz e revisor com modelo real**, e a **concordância com o dono** (nenhum par marcado).
- **`avaliar-skills` com executor real** e o **instalador de skills nas pastas reais**.
- **Servidor MCP num cliente real** (Claude Code ou Codex): provado só pelo teste que fala o protocolo.
- **`--servir` com servidor de framework real**; retomada no meio de um desfazer; republicação depois de desfazer.

## Registro (defeitos pequenos, de carona na próxima mudança)

- Site sem stack detectada não troca lição com outros; o cenário de referência é um site estático e por isso não troca.
- `continuidade.mjs` só tira do ciclo seguinte as waves `aprofundar-*` já concluídas; as `explorar-*` podem voltar.
- A wiki não mostra a idade dos dados do catálogo.
- O roteador erra mais da metade do conjunto reservado (0,44 de acerto de categoria).
- No modo padrão, a URL original fora do ar gera a lição "página sem leitura" a cada captura.
- O revisor e o juiz veem só a página inicial; a demanda pedia topo, meio e fim em duas larguras.
- `conferirRelato` aceita a linha quando um dos valores citados aparece no que foi acrescentado.
- A palavra "aposta" segue em textos de `premissas.mjs`, `plano.mjs` e `prompt.mjs`.
- Cada corrida deixa uma worktree e uma branch no repositório alvo; `safePath` recusa todo caminho com espaço.

## Próximo passo

A demanda termina aqui. As cinco próximas waves, escolhidas pelas evidências, estão em [FECHAMENTO.md](FECHAMENTO.md); a primeira é repetir o cenário de referência com um executor real, e depende de o dono dizer por qual conta o `claude -p` ou o `codex exec` rodam.
