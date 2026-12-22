# Estado da demanda: prática agêntica em cinco waves

A wave 4 está neste PR. As waves 1a, 1b, 2 e 3 entraram nos PRs #54, #55, #56 e #57. Cada linha diz de onde veio: medição, decisão do dono, revisão ou inferência do coordenador. O plano completo, os achados da banca e os estudos estão em [RELATORIO.md](RELATORIO.md).

## Onde a demanda está

| Wave | Tema | Estado |
| --- | --- | --- |
| 1a | Laço: worktree por corrida, reversão conferida, falha que muda o fluxo, prazo, retomada, rastro | feita (PR #54) |
| 1b | Divisão do `src/evolucao.mjs`, dado separado de instrução, `gerar`, CLI | feita (PR #55) |
| 2 | A medida resiste ao executor | feita (PR #56) |
| 3 | Juízo além da nota | feita (PR #57) |
| 4 | O contexto certo em cada wave | feita neste PR |
| 5 | O sistema aprende e continua | a fazer |

## Wave 4: entregas

| Entrega | Estado | Onde está | Teste que prova |
| --- | --- | --- | --- |
| 1. Um orçamento só, que conta a leitura fixa (A4) | feita | `src/algoritmos/codigo/orcamento.mjs` (`JANELA_PADRAO`, `contextBudget`), `src/waves.mjs`, `src/evolucao/plano.mjs` | `tests/algoritmos/codigo.test.mjs`, `tests/waves.test.mjs` |
| 2. Guias por wave, pela lacuna, com o que ficou fora e por quê (A3) | feita | `planWaves`, `leituraDaWave`, seção "Ficou fora da leitura" no prompt | `tests/waves.test.mjs`, `tests/fronteira-prompt.test.mjs` |
| 3. Comando exato na decisão e referência com papel | feita | `wavePrompt` em `src/evolucao/prompt.mjs` | `tests/fronteira-prompt.test.mjs` |
| 4. Passagem escrita do registro de todas as waves, com a origem de cada linha | feita | `handoffFromRecord` em `src/algoritmos/qualidade/passagem.mjs` | `tests/algoritmos/passagem.test.mjs` |
| 5. Wave curta de integração quando o pedido cria página ou produto (A10) | feita | `planWaves` | `tests/waves.test.mjs` |
| 6. Skills inteiras nos dois agentes (E11, A11) | feita, sem rodar nas pastas reais | `scripts/instalar-skills.mjs` (`--destino claude,codex`, `--simular`, cópia antiga guardada) | `tests/skills-instalador.test.mjs` |
| 7. Números dos documentos gerados do código (A12) | feita | `scripts/gerar-indices.mjs`, marcadores `numeros:` no README e no AGENTS | `tests/taxonomia.test.mjs` |
| 8. Roteador medido com conjunto reservado (D7) | feita | `evaluateRouter` com `excessoDeDominios`, comando `avaliar-roteador`, `avaliacoes/pedidos-reservados.jsonl` | `tests/avaliacao-roteador.test.mjs` |
| 9. Skills medidas com e sem um arquivo de leitura | ferramenta feita; nenhuma corrida real | `src/avaliacao-skills.mjs`, comando `avaliar-skills`, opção `semLeitura` | `tests/avaliacao-skills.test.mjs` |

## Decisões

- Executar todas as waves em sequência, com processo mais leve: menos testes e menos cerimônia. Origem: decisão do dono, 21/12/2026.
- A janela padrão passa a 48 mil tokens, contando a leitura fixa (13,2 mil) e a reserva de trabalho de 25%: sobram 22,8 mil de leitura por wave, perto do que havia antes, quando o fixo ficava fora da conta. Origem: medição do agente do orçamento.
- O conjunto reservado de 64 pedidos **só mede**. Nenhum gatilho foi ajustado com ele, e ele não tem piso em teste. Origem: regra da demanda.
- O instalador não foi rodado nas pastas reais de skills: a cópia instalada do dono tem trechos que o repositório não tem. Quem roda é o dono, começando por `--simular`. Origem: regra da demanda.
- A marca de instalação guarda o hash de cada arquivo distribuído; arquivo do dono nunca entra nela, e link simbólico no destino faz a skill ser pulada. Origem: crítica de outra família de modelo.
- O teto de `avaliar-skills` para as corridas quando o gasto chega nele e quando o custo de uma corrida é desconhecido. Origem: crítica de outra família de modelo.
- Na passagem, as linhas do executor têm pelo menos metade do espaço, em rodízio por wave, para a medição recente não expulsar decisão antiga. Origem: crítica de outra família de modelo.
- Sem resposta sobre o PR #51, a wave 4 também não editou `exuberancia.mjs` nem `tela.mjs`. Origem: regra da demanda.
- As decisões das waves anteriores continuam valendo (sem isolamento a corrida não começa; falha dupla do agente pausa; executor sem credencial; dado separado de instrução; juiz visual fora do laço até a calibração).

## Números medidos

| O quê | Antes | Depois | Origem |
| --- | --- | --- | --- |
| "Landing do curso com herói 3D": waves, e quantas sem guia | 10, com 3 sem guia | 11, nenhuma sem guia | medição |
| Waves sem guia nos 120 pedidos de avaliação | 161 de 790 | 1 de 850 (a de correções focadas, que não carrega leitura) | medição |
| Pedidos sem etapa de código, dos 120 | 111 | 56 | medição |
| Links das skills que quebravam depois de instalar | 10 | 0, em pasta temporária | medição |
| Números errados no README | módulos 55, exportações 463, funções 323, guias 55, receitas 61, investigações 18 | gerados do código: 63, 492, 352, 57, 62 e 19 na data deste PR | medição |
| Acerto de categoria do roteador | 0,98 (só o conjunto de ajuste) | 0,98 no ajuste e **0,44 no reservado** | medição, `avaliar-roteador` |
| Cobertura de domínios | 1,00 no ajuste | 1,00 no ajuste e 0,60 no reservado | medição |
| Excesso de domínios | não medido | 0,69 no ajuste e 0,82 no reservado | medição |
| Prompt da wave 2 no cenário de referência | 9.662 caracteres | 9.629 | medição, ensaio com Chromium |
| Testes da suíte | 345 antes da demanda | 521 (517 passam, 4 pulados) | medição local |

O conjunto reservado erra mais em `sistemas-vivos` (0 de 8), `componentes-ui` (0 de 4), `movimento` e `video` (1 de 4 cada); o erro mais comum é cair em `paginas`. O excesso de domínios é alto porque direção, fundamentos e qualidade entram em quase todo plano; sem os três, fica em 0,22 no ajuste e 0,49 no reservado.

## O que não foi provado

- **Executor real com sucesso** e a **linha de base de custo** do cenário de referência: os CLIs de agente seguem indisponíveis no ambiente da prova.
- **`avaliar-skills` com executor real.** Nenhuma skill foi medida com e sem; o comando foi provado com corridas simuladas.
- **Instalador nas pastas reais** dos dois agentes, de propósito.
- **Se a leitura repartida melhora a entrega.** A wave prova que nenhum guia some em silêncio; o efeito na qualidade da página depende de corrida real.
- Da wave 3: juiz e revisor com modelo real; concordância com o dono (nenhum par marcado).

## Registro (defeitos pequenos, de carona na próxima mudança)

- O roteador erra mais da metade do conjunto reservado. É dado para um trabalho de gatilhos à parte, com um terceiro conjunto para medir depois.
- Em `planWaves`, quando só a leitura obrigatória passa da janela, a wave sai com o aviso em `fora` e a lista inteira; `evoluir` recalcula a lista final.
- No modo padrão, a URL original fora do ar gera a lição "página sem leitura" a cada captura.
- Retomar uma corrida gravada antes desta wave perde o "ficou para a próxima" das waves já feitas.
- O revisor e o juiz veem só a página inicial; a demanda pedia topo, meio e fim em duas larguras.
- `conferirRelato` aceita a linha quando um dos valores citados aparece no que foi acrescentado.
- A palavra "aposta" segue em textos de `premissas.mjs`, `plano.mjs` e `prompt.mjs`.
- Pendências das waves 1a e 1b: `safePath` recusa todo caminho com espaço; cada corrida deixa uma worktree e uma branch no repositório alvo.

## Próximo passo

Wave 5 (o sistema aprende e continua): lição com prova e validade, base entre sites, replanejamento, `--continuar` e o fechamento com as cinco próximas waves.
