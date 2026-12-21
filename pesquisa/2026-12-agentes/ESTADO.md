# Estado da demanda: prática agêntica em cinco waves

A wave 2 está neste PR. As waves 1a e 1b entraram nos PRs #54 e #55. Cada linha diz de onde veio: medição, decisão do dono, revisão ou inferência do coordenador. O plano completo, os achados da banca e os estudos estão em [RELATORIO.md](RELATORIO.md).

## Onde a demanda está

| Wave | Tema | Estado |
| --- | --- | --- |
| 1a | Laço: worktree por corrida, reversão conferida, falha que muda o fluxo, prazo, retomada, rastro | feita (PR #54) |
| 1b | Divisão do `src/evolucao.mjs`, dado separado de instrução, `gerar`, CLI | feita (PR #55) |
| 2 | A medida resiste ao executor | feita neste PR |
| 3 | Juízo além da nota | a fazer |
| 4 | O contexto certo em cada wave | a fazer |
| 5 | O sistema aprende e continua | a fazer |

## Wave 2: entregas

| Entrega | Estado | Onde está | Teste que prova |
| --- | --- | --- | --- |
| 1. A nota só conta o que a pessoa vê (D1) | feita | `src/adaptadores/site.mjs`, `navegador.mjs`, `src/evolucao/diagnostico.mjs` | o caso do enfeite invisível em `tests/evolucao.test.mjs` |
| 2. Estados interativos na nota; confiança pelos termos da fórmula (D11) | feita | `src/evolucao/diagnostico.mjs` | `tests/evolucao.test.mjs` |
| 3. Amostra comparável: URL normalizada, rotas fixas, notas pela interseção (D3, D4) | feita | `src/adaptadores/site.mjs`, `src/algoritmos/qualidade/diagnostico.mjs`, `src/evolucao/comparacao.mjs` | `tests/algoritmos/diagnostico.test.mjs`, `tests/evolucao.test.mjs` |
| 4. Ruído por site e segunda captura (D5) | feita | `baselineNoise` em `premissas.mjs`, `confirmVerdict` em `comparacao.mjs`, laço em `src/execucao.mjs` | `tests/algoritmos/premissas.test.mjs`, `tests/medida-local.test.mjs` |
| 5. Vereditos certos: `ja-na-meta`, área sem medida (D6, D12) | feita | `src/evolucao/comparacao.mjs`, `finalRound` | `tests/evolucao.test.mjs` |
| 6. Medida no modo padrão, no build local (A1) | feita | `src/servidor.mjs`, `src/execucao.mjs`, `runner.iniciar` | `tests/medida-local.test.mjs` |
| 7. Reserva fora do prompt | feita | `captura.reserva`, `registro.reserva` | `tests/medida-local.test.mjs` |
| 8. Diagnóstico regravável (D9) e poda em `diagnosticar` e `tela` (E15) | feita | `VERSAO_DA_FORMULA`, `d.brutas`, `src/cli.mjs` | repontuação em `tests/evolucao.test.mjs` |
| 9. Referências: sete medidas, 120 px como preferência do dono (D15) | feita | `referencias.mjs`, guia 43 | texto |

Ficou de fora, por decisão: a captura em paralelo (E13). O desempenho é medido na mesma passada da captura, e duas páginas ao mesmo tempo mudariam a medida; o padrão segue uma página por vez.

## Decisões

- Executar todas as waves em sequência, com processo mais leve: menos testes e menos cerimônia. Origem: decisão do dono, 21/12/2026.
- Sem resposta sobre o PR #51, a wave 2 não editou `exuberancia.mjs` nem `tela.mjs`. Origem: regra da demanda.
- No modo de medida local, a evolução é comparada entre dois builds locais; a página de produção, depois de publicar, entra como evidência à parte. Origem: crítica de outra família de modelo.
- Com rota nova ou perdida, as notas dos dois lados são repontuadas só com as rotas comuns. Origem: crítica de outra família de modelo (apagar uma página fraca fazia a nota subir).
- Diagnósticos de fórmulas diferentes são repontuados com a fórmula atual, ou a comparação sai "inconclusiva". Origem: crítica de outra família de modelo.
- As decisões das waves 1a e 1b continuam valendo (sem isolamento a corrida não começa; falha dupla do agente pausa; sentinela única por corrida; executor sem credencial; dado separado de instrução).

## Números medidos

| O quê | Antes | Depois | Origem |
| --- | --- | --- | --- |
| Página com enfeite invisível contra a mesma página limpa | 30 contra 67 (simulação da banca) | 32 e 32 | medição, com Chromium real |
| Waves medidas no modo padrão, sem prévia | nenhuma | todas, no build local | medição, corrida real com executor simulado |
| Linha de base | uma captura, ruído constante | três capturas, mediana e `ruido.json` | medição |
| Testes da suíte | 345 antes da demanda | 489 (485 passam, 4 pulados) | medição local |
| Tempo da suíte no Windows | 2,3 s antes da demanda | 18 s | medição local; processos reais e git real nos testes |

Na corrida de prova (cenário de referência, duas waves, executor simulado), a wave 1 saiu "avançou" (37 para 45) e a wave 2 "parada" (45 para 47); a reserva foi de 33 para 41 e de 41 para 42.

## O que não foi provado

- **Executor real com sucesso** e a **linha de base de custo** do cenário de referência: os CLIs de agente seguem indisponíveis no ambiente da prova.
- **Julgamento humano contra a nota.** A fórmula mudou de versão, e continua sem validação contra escolhas de pessoa. É a entrega 4 da wave 3.
- **Elemento coberto por outro** ainda conta como visível; `@keyframes` usados só em `:hover` não contam.
- **Repontuação com contexto de dados.** O contexto de painel (`contextoDados`) não fica gravado no diagnóstico; a repontuação usa contexto vazio.
- **`--servir` com um servidor de framework real** (`next start`, `vite preview`): provado só com processo de teste.

## Registro (defeitos pequenos, de carona na próxima mudança)

- A palavra "aposta" segue em 12 textos de `premissas.mjs`, `plano.mjs` e `prompt.mjs`; a entrega pedia "efeito na fórmula" onde o texto descreve o cálculo.
- Na vistoria final (`continuidade.mjs`), lacuna de uma rota que deixou de existir pode aparecer como ganho.
- Saída de build que o repositório alvo não ignora no git pode entrar no commit da wave.
- A suíte ficou em 18 s no Windows; os testes com processo real e git real são os mais lentos.
- Pendências das waves 1a e 1b: prompt de continuidade e relatório final ainda juntam linhas do executor sem redução; `safePath` recusa todo caminho com espaço; cada corrida deixa uma worktree e uma branch no repositório alvo.

## Próximo passo

Wave 3 (juízo além da nota). O juiz com visão fica desligado por padrão até o dono marcar pelo menos 20 pares de páginas.
