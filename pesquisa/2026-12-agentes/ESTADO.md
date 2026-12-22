# Estado da demanda: prática agêntica

A demanda teve duas rodadas, e as duas estão na `main`. A primeira (waves 1 a 5) entrou nos PRs #54 a #59 e está relatada em [FECHAMENTO.md](FECHAMENTO.md). A segunda (waves 6 a 10, mais o PR #51) entrou nos PRs #60 a #63 e neste PR, e está relatada em [FECHAMENTO-RODADA-2.md](FECHAMENTO-RODADA-2.md). Cada linha abaixo diz de onde veio: medição, decisão do dono, revisão ou inferência do coordenador. O plano original, os achados da banca e os estudos estão em [RELATORIO.md](RELATORIO.md).

## Onde a demanda está

| Wave | Tema | Estado |
| --- | --- | --- |
| 1a | Laço: worktree por corrida, reversão conferida, falha que muda o fluxo, prazo, retomada, rastro | feita (PR #54) |
| 1b | Divisão do `src/evolucao.mjs`, dado separado de instrução, `gerar`, CLI | feita (PR #55) |
| 2 | A medida resiste ao executor | feita (PR #56) |
| 3 | Juízo além da nota | feita (PR #57) |
| 4 | O contexto certo em cada wave | feita (PR #58) |
| 5 | O sistema aprende e continua | feita (PR #59) |
| (PR #51) | Reprodução de fluxos agênticos, conciliada com as cinco waves | feita (PR #60) |
| 6 | O laço com um executor de verdade | feita neste PR |
| 7 | O juízo calibrado no gosto do dono | ferramentas feitas (PR #63); os pares esperam a marcação do dono |
| 8 | Um roteador que acerta pedido novo | feita (PR #62) |
| 9 | A medida mais perto da tela | feita (PR #61) |
| 10 | O que se aprende vira regra, e o laço se limpa | feita em parte (PR #63); ver o que ficou de fora |

## Segunda rodada: entregas

| Entrega | Estado | Onde está | Prova |
| --- | --- | --- | --- |
| Cenário de referência com modelo real, três repetições por lado | feita | [FECHAMENTO-RODADA-2.md](FECHAMENTO-RODADA-2.md) | medição |
| Corrida completa de seis waves com modelo real, `--manter-melhor` e juiz | feita duas vezes; o juiz só na primeira | o mesmo relato | medição |
| Juiz com modelo real | feita | `calibrar --exploratorio`; corrida completa | medição |
| Revisor com modelo real | não feita | o segundo agente seguiu indisponível | sem prova |
| Recortes de topo, meio e fim para revisor e juiz; `--modelo-juiz` e `--modelo-revisor` | feita | `src/adaptadores/site.mjs`, `src/execucao.mjs`, `revisao.mjs` | `tests/juizo.test.mjs`, `tests/algoritmos/revisao.test.mjs` |
| `pares` e `calibrar --exploratorio` | feita | `src/pares.mjs`, `src/calibracao-exploratoria.mjs` | `tests/pares.test.mjs`, `tests/calibracao-exploratoria.test.mjs` |
| Pares de páginas marcados pelo dono e concordância medida | não feita | depende do dono | sem prova |
| Roteador com pesos aprendidos de um corpus e avaliação em três conjuntos | feita | `src/taxonomia.mjs`, `scripts/derivar-roteador.mjs`, `categorias/modelo-roteador.json`, `avaliacoes/` | `tests/taxonomia.test.mjs`, `tests/avaliacao-roteador.test.mjs` |
| Cobertura por outro elemento, movimento computado, `requestAnimationFrame` que desenha, estado interativo | feita | `src/adaptadores/navegador.mjs`, `site.mjs`, `tela.mjs`, `exuberancia.mjs` | `tests/navegador.test.mjs`, `tests/algoritmos/qualidade.test.mjs` |
| Inventário de funções sem corte; contexto de dados gravado; rota perdida fora dos ganhos | feita | `src/adaptadores/site.mjs`, `clareza.mjs`, `aceite.mjs`, `continuidade.mjs` | `tests/adaptadores-clareza.test.mjs`, `tests/evolucao.test.mjs` |
| `evoluir --limpar` | feita | `src/adaptadores/isolamento.mjs` | `tests/isolamento.test.mjs` |
| Reparo de build conferido | feita | `src/execucao.mjs` | `tests/replanejar.test.mjs` |
| Site estático com stack reconhecida; caminho com espaço | feita | `licoes.mjs`, `fronteira.mjs` | `tests/algoritmos/licoes.test.mjs`, `tests/algoritmos/codigo.test.mjs` |
| `npm run test:rapido` | feita | `scripts/teste-rapido.mjs`, `tests/apoio/lento.mjs` | medição: 5,3 s |
| Servidor MCP ligado a um cliente | feita no Claude Code | `.mcp.json` | `claude mcp list` mostra o servidor conectado; `tests/mcp.test.mjs` chama as quatro ferramentas |
| Primeira proposta de `aprender --propor` aberta pelo dono | não feita | a base ainda tem poucas corridas reais | sem prova |

Ficou de fora da wave 10: a proposta de mudança de guia a partir do que as corridas ensinaram, que pede mais corridas reais na base, e o registro do servidor MCP no Codex, que mexe na configuração do usuário (o README diz como fazer).

## Decisões

- O dono mandou executar tudo até concluir, depois do fechamento da primeira rodada. Origem: decisão do dono, 21/12/2026.
- O PR #51 foi conciliado numa branch nova, sem tocar na branch original, e entrou com commit de merge. Origem: inferência do coordenador, a partir da ordem do dono; o trabalho estava parado desde 12/12.
- O executor real roda com `--modelo sonnet --teto-usd 2`. A origem do consumo não foi trocada. Origem: medição de custo (uma chamada mínima no modelo padrão do CLI custou cerca de US$ 0,28).
- O conjunto de teste do roteador nunca ajusta gatilho nem peso, e não tem piso em teste automático. Ele foi medido uma vez por método. Origem: regra da demanda.
- Um arquivo auxiliar que a página referencia e não existe é um achado sobre a página, e aparece no veredito; só o que compromete a medida torna a amostra incomparável. Estado interativo que aparece porque a página mudou é listado à parte. Origem: medição, primeira corrida completa com modelo real.
- O juiz com visão continua desligado por padrão. A leitura exploratória ficou acima do acaso por pouco, em figuras de aula, e os pares de páginas não foram marcados. Origem: regra da demanda.
- `evoluir --limpar` nunca remove corrida de estado desconhecido, confere tudo de novo na hora de remover e não roda a limpeza global do git. Origem: crítica de outra família de modelo.
- O instalador de skills foi rodado só em simulação nas pastas reais. Origem: regra da demanda.
- As decisões da primeira rodada continuam valendo (sem isolamento a corrida não começa; falha dupla do agente pausa; executor sem credencial; dado separado de instrução).

## Números medidos

| O quê | Antes | Depois | Origem |
| --- | --- | --- | --- |
| Página entregue por um modelo real, wave 1 do cenário (partida 37) | 58, 68 e 57 no código da wave 1 | 65, 61 e 59 no código final | medição, mesma fórmula nas seis |
| Custo dessa wave | US$ 0,36, 0,51 e 0,50 | US$ 0,39, 0,42 e 0,31 | medição, `claude -p` com `sonnet` |
| Tempo dessa wave | 173, 214 e 315 s | 229, 252 e 208 s | medição |
| Acerto de categoria do roteador no conjunto de teste | 0,18 | 0,79 | `avaliar-roteador` |
| Cobertura de domínios no conjunto de teste | 0,50 | 0,76 | `avaliar-roteador` |
| Juiz prefere a imagem aprovada à recusada | não medido | 15 de 21 pares (0,71; intervalo de 0,50 a 0,86) | `calibrar --exploratorio`, modelo real |
| Página com bloco coberto contra a mesma página limpa | 51 contra 20 | 20 e 20 | Chromium real |
| Perdas de função falsas na página de 220 links | 60 | 0 | Chromium real |
| Testes da suíte | 537 no fim da primeira rodada | 584 (576 passam, 8 pulados; com navegador, 583 passam) | medição local |
| Tempo da suíte no Windows | cerca de 20 s | 23 s em `npm test`; 5,3 s em `npm run test:rapido` | medição local |

As duas corridas completas com modelo real, no mesmo cenário: a primeira foi de 37 a 89 em 36 minutos, por US$ 5,79 (US$ 3,31 do executor e US$ 2,48 do juiz), e teve todas as waves inconclusivas por três defeitos da comparação; a segunda, com os defeitos corrigidos, foi de 37 a 91 em 42 minutos, por US$ 3,66, com vereditos avançou, avançou, parada, avançou, pronta e avançou, uma tabela e dois botões perdidos apontados, e uma lição confirmada entre 15.

## O que não foi provado

- **O revisor com modelo real**, que precisa de um segundo agente.
- **Um site de verdade.** As corridas reais usaram o cenário de referência, de duas páginas.
- **A concordância da nota e do juiz com o dono em páginas.** Os pares da corrida real estão montados; faltam as marcações.
- **`--manter-melhor` e a troca de lição entre sites com modelo real**: provados só com o executor simulado.
- **Se a queda de custo é real.** Três repetições por lado deram faixas que se tocam.
- **`evoluir --limpar --sim` em repositório de uso real**, e o instalador de skills nas pastas reais.
- Da primeira rodada: `--servir` com servidor de framework real; `avaliar-skills` com executor real.

## Registro (defeitos pequenos, de carona na próxima mudança)

- A cobertura por outro elemento só é conferida na janela; abaixo da dobra vale a regra anterior. SVG opaco por cima de um bloco não conta como cobertura.
- Animação de `:hover` anulada por outra regra da folha de estilo ainda recebe meio peso.
- No roteador, um radical raro pode pesar mais do que um gatilho explícito de outra categoria; `movimento`, `diagramas` e `formatos-visuais` seguem fracas no teste.
- Arquivo ignorado pelo git dentro da worktree de uma corrida encerrada sai junto com ela em `--limpar --sim`.
- A linha `--retomar <pasta>` que o laço imprime não põe o caminho entre aspas.
- `conferirRelato` aceita a linha quando um dos valores citados aparece no que foi acrescentado.
- A palavra "aposta" segue em textos de `premissas.mjs`, `plano.mjs` e `prompt.mjs`.

## Próximo passo

O que fica para depois está no fim de [FECHAMENTO-RODADA-2.md](FECHAMENTO-RODADA-2.md). O primeiro passo é do dono: marcar os pares da corrida real e rodar `calibrar`.
