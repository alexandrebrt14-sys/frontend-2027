# Fechamento da demanda: prática agêntica em cinco waves

> Este é o relato do fim da primeira rodada, em 21/12/2026. As cinco próximas waves propostas no fim dele foram executadas em seguida, e o executor real voltou a responder: o que mudou está em [FECHAMENTO-RODADA-2.md](FECHAMENTO-RODADA-2.md). O texto abaixo fica como foi escrito.

As cinco waves estão na `main`. O laço de `evoluir --executar` passou a trabalhar numa cópia isolada do repositório, a medir toda wave no build local, a conferir critérios e relato, a escrever a passagem a partir do registro e a refazer o plano com a última medida. Nenhuma corrida teve um modelo de verdade editando um site: os dois CLIs de agente ficaram indisponíveis no ambiente da prova, e todas as corridas de ponta a ponta usaram um executor simulado. O que este relato prova é o comportamento do orquestrador. O efeito na qualidade da página entregue continua por medir, e é a primeira das cinco próximas waves.

## O que cada wave deixou

| Wave | PR | O que mudou para quem usa |
| --- | --- | --- |
| 1a | #54 | A corrida trabalha numa worktree própria, com commit por wave, reversão conferida, prazo por chamada, retomada (`--retomar`) e rastro em `eventos.jsonl` |
| 1b | #55 | Texto do site e do repositório entra no prompt como dado; o executor roda sem credencial; `gerar` guarda o trabalho pago; a CLI sai com 0, 2 ou 1 |
| 2 | #56 | A nota só conta o que a pessoa vê; toda wave é medida no build local; ruído por site; notas comparadas pelas rotas comuns |
| 3 | #57 | Critérios de aceite por wave, função perdida no veredito, relato do executor conferido, revisor com contrato, juiz visual (desligado), `calibrar` |
| 4 | #58 | Orçamento de leitura único, guias pela lacuna com o que ficou fora, passagem escrita do registro, instalador de skills para dois agentes, números gerados, roteador com conjunto reservado |
| 5 | este | Lição com prova e validade, base entre sites, replanejamento, wave pulada, `--manter-melhor`, `--continuar`, variedade, catálogo com data, servidor MCP |

## O cenário de referência, repetido

O cenário congelado na wave 1 (`cenario/README.md`) é a wave 1 do plano fixo sobre um site estático de duas páginas, com prévia local, `--semente 7 --ousadia 2`. Ele foi rodado duas vezes com o mesmo executor simulado: no código da wave 1 (commit `6ececfc`) e no código final.

| Medida | Código da wave 1 | Código final |
| --- | --- | --- |
| Chamadas ao executor | 1 | 1 |
| Custo e tokens informados pelo executor | US$ 0,0123; 1.201 de entrada, 900 de saída | os mesmos (o simulador devolve valores fixos) |
| Tempo da corrida | 46 s | 109 s |
| Diagnósticos com Chromium | 2 | 4 (linha de base em três capturas, mais a wave) |
| Veredito da wave | avançou, 37 para 45 | avançou, 37 para 45 |
| Critérios gravados antes do executor e conferidos depois | nenhum | 20 |
| Linhas do relato conferidas contra o diff | nenhuma | todas, 0 sem prova |
| Página e largura de reserva, fora do prompt | não medida | medida |
| Ruído do site | constante fixa | medido, em `ruido.json` |
| Prompt da wave 1 | 12.428 caracteres | 15.116 caracteres |
| Leitura pedida à wave | cerca de 27,5 mil tokens, sem contar a leitura fixa | cerca de 22,3 mil, com a leitura fixa de 13,2 mil já descontada da janela |
| Arquivos na pasta da corrida | 16 | 25 |

Como ler a tabela:

- **Custo e tokens não mudam porque o executor é simulado.** A linha de base de custo com modelo real nunca foi medida, nem antes nem depois.
- **O orquestrador ficou mais lento: 63 s a mais nesta wave.** O tempo vai para duas capturas extras da linha de base, que medem o ruído do site, e para a reserva. Numa corrida real, em que o executor leva minutos, esse custo pesa pouco; num site com muitas páginas, `--capturas-da-base 1` desliga as capturas extras.
- **O prompt cresceu 2.688 caracteres, perto de 670 tokens.** Entraram a lista do que tem de continuar funcionando (499), o comando exato nas decisões (364), o que ficou fora da leitura (869) e as lições (797, vindas de corridas anteriores no mesmo host, que a linha de base não tinha). Em troca, a leitura pedida à wave caiu perto de 5 mil tokens.
- **Uma corrida de cada lado não dá a dispersão.** O executor simulado é determinístico; com modelo real, repita cada lado pelo menos três vezes.

## A corrida completa

Com o código final, o mesmo site e o mesmo executor simulado, sem prévia (medida no build local):

| Wave | Veredito | Nota geral |
| --- | --- | --- |
| 1 | avançou | 37 para 45 |
| 2 | parada | 45 para 47 |
| 3 | parada | 47 para 48 |
| 4 | parada | 48 para 49 |
| 5 | regrediu | 49 para 46 |
| 6 (rodada final) | regrediu | 46 para 40 |

Foram seis chamadas ao executor, quatro replanejamentos (antes das waves 2, 3, 4 e 5), 40 eventos no rastro e 267 s de corrida. O executor simulado repete a mesma edição pequena em toda wave, e por isso as waves do fim pioram a página: é o caso que a wave 5 da demanda quis cobrir. Três resultados saíram dessa corrida e das que vieram em seguida:

- **Manter a melhor versão.** A mesma corrida, com `--manter-melhor`, desfez as waves 5 e 6 e terminou com nota 49; sem a opção, terminou com 40. As duas partiram de 37 e fizeram as mesmas seis chamadas.
- **Lição entre sites.** Um segundo site, em outro host e com a mesma stack declarada, recebeu no prompt da wave 1 três lições do primeiro, todas marcadas como "a testar, veio de outro site". Sem stack detectada, nada passa: o cenário de referência puro, que é um site estático, não trocou lição.
- **Continuar o ciclo.** `evoluir --continuar`, apontado para o `PROXIMO-CICLO.json` da primeira corrida, rodou a primeira wave do ciclo 2 pelo mesmo laço, com build, medida e veredito.

A base registrou 14 lições e 7 linhas de corrida, e o comando `aprender` já mostra a tabela de funções por perfil, com ganho e custo medianos. Com um executor que repete a mesma edição, essa tabela ainda não ensina nada sobre as funções.

## O que as medidas da demanda dizem

| Medida | Antes | Depois | Origem |
| --- | --- | --- | --- |
| Página com enfeite invisível contra a mesma página limpa | 30 contra 67, na simulação da banca | 32 e 32 | Chromium real (wave 2) |
| Waves medidas no modo padrão, sem prévia | nenhuma | todas | corrida real com executor simulado (wave 2) |
| Waves sem guia nos 120 pedidos de avaliação | 161 de 790 | 1 de 850 | medição (wave 4) |
| Pedidos sem etapa de código, dos 120 | 111 | 56 | medição (wave 4) |
| Links das skills que quebravam depois de instalar | 10 | 0, em pasta temporária | medição (wave 4) |
| Acerto de categoria do roteador | 0,98, só no conjunto de ajuste | 0,98 no ajuste e 0,44 no reservado | `avaliar-roteador` (wave 4) |
| Testes da suíte | 345 | 537 (533 passam, 4 pulados) | medição local |
| Tempo da suíte no Windows | 2,3 s | cerca de 20 s | medição local |

As revisões independentes seguraram correções em todos os PRs. Na wave 1, um revisor de outro modelo achou 8 e 5 defeitos que seguravam o merge nas duas metades. Da wave 2 em diante, a crítica de outra família de modelo (GPT-6.3 Astra, uma por PR) trouxe 8 achados em cada wave, quase todos corrigidos antes do merge; o que ficou está no registro do `ESTADO.md`. As críticas custaram US$ 2,35 no total.

## O que não foi provado

- **Executor real.** Nenhum `claude -p` ou `codex exec` concluiu uma wave nesta demanda: os dois responderam com erro de conta no ambiente da prova.
- **Qualidade do resultado.** Não há medida de que uma página evoluída pelo laço final seja melhor do que uma evoluída pelo laço de antes.
- **Gosto do dono.** A nota e o juiz visual não foram comparados com escolhas de pessoa: nenhum par foi marcado.
- **Lição confirmada.** Nas corridas simuladas, toda lição ficou como hipótese.
- **Instalador de skills nas pastas reais, `avaliar-skills` com executor real, servidor MCP num cliente real, `--servir` com framework real.**

## Decisões que esperam o dono

1. **Por qual conta o executor roda.** Os dois CLIs de agente responderam com erro de conta no ambiente da prova, e a origem do consumo não foi trocada sem o dono.
2. **PR #51** (`codex/fluxos-agenticos`), aberto e em conflito com a `main`: ele muda o cálculo de movimento em `exuberancia.mjs` e `tela.mjs`, que nenhuma wave tocou por causa disso.
3. **Os pares para calibrar o juízo.** Pelo menos 20 pares de páginas reais, de antes e depois, marcados em `avaliacoes/preferencias/marcar.html`.
4. **Rodar o instalador de skills.** `npm run skills -- --destino claude,codex --simular` mostra o que mudaria; a cópia instalada com trabalho do dono é guardada antes de qualquer troca.

## As cinco próximas waves

Escolhidas pelo que as cinco waves deixaram sem prova ou mediram como fraco. O texto abaixo é um pedido pronto para colar num chat novo.

> Você coordena cinco waves no repositório frontend-2027, a partir da `main`, uma por PR, com um push por wave. Leia `AGENTS.md`, `MISSAO.md`, `pesquisa/2026-12-agentes/ESTADO.md` e `pesquisa/2026-12-agentes/FECHAMENTO.md` antes de começar. Vale a regra da casa: nada bloqueia entrega, e a única parada dura é não publicar com build quebrado. Implementadores em modelo de volume, uma crítica de outra família de modelo por PR, testes enxutos. Antes de cada wave, faça a prova indicada; se ela desmentir a premissa, registre e mude a wave.
>
> **Wave 1: o laço com um executor de verdade.**
> Evidência: nenhuma corrida das cinco waves teve modelo real; a linha de base de custo nunca foi medida.
> Prove primeiro: uma chamada mínima do `claude -p` e uma do `codex exec`, pela conta que o dono indicar, que faça um commit e devolva custo e tokens.
> Entregas: o cenário de referência rodado três vezes com modelo real, com custo, tokens de entrada, de cache e de saída, tempo e veredito por repetição, gravados no `ESTADO.md`; a forma de sucesso do `codex --json` confirmada no leitor do rastro; uma corrida completa de seis waves num site pequeno combinado com o dono, com `--manter-melhor`; o revisor e o juiz chamados com modelo real, confirmando que o modo de leitura abre as imagens.
> Pronta quando: a tabela de custo por wave existe com as três repetições e a dispersão, e o relatório da corrida completa foi lido pelo dono.
>
> **Wave 2: o juízo calibrado no gosto do dono.**
> Evidência: o comando `calibrar` responde `n = 0`; o juiz visual está fora do laço; o revisor e o juiz veem só a página inicial.
> Prove primeiro: rode os 16 exemplos de `avaliacoes/preferencias/exploratorio.json` pelo juiz e veja se ele separa aprovado de recusado acima do acaso.
> Entregas: capturas de topo, meio e fim em 390 e 1440 px no revisor e no juiz; os pares das corridas da wave 1 montados em `pares.json`, para o dono marcar; `calibrar` com a concordância da nota e do juiz; a decisão registrada de ligar ou não o juiz por padrão, com o número que a sustenta; a nota ajustada onde discordar do dono de forma sistemática.
> Pronta quando: há pelo menos 20 pares marcados e a concordância, com intervalo, está no `ESTADO.md`.
>
> **Wave 3: um roteador que acerta pedido novo.**
> Evidência: 0,98 de acerto de categoria no conjunto de ajuste e 0,44 no reservado; `sistemas-vivos` com 0 de 8 e `componentes-ui` com 0 de 4; excesso de domínios de 0,82.
> Prove primeiro: classifique à mão os 36 erros do conjunto reservado em três grupos (gatilho que falta, gatilho amplo demais, rótulo discutível).
> Entregas: gatilhos refeitos a partir dos erros do conjunto de ajuste e de pedidos novos escritos para isso, sem olhar o reservado; um terceiro conjunto, escrito por outra família de modelo, para medir depois; domínios fixos (direção, fundamentos, qualidade) fora da conta de excesso ou escolhidos pelo pedido; o conjunto reservado atual aposentado como medida, já que foi lido nesta análise.
> Pronta quando: o acerto no terceiro conjunto, nunca usado para ajuste, está no `ESTADO.md` ao lado dos outros dois.
>
> **Wave 4: a medida mais perto da tela.**
> Evidência: elemento coberto por outro conta como visível; animação só em `:hover` não conta; inventário de ações cortado em página longa pode acusar perda de função que não houve; a repontuação usa contexto de dados vazio; o PR #51 segue aberto.
> Prove primeiro: uma página com um bloco inteiro coberto por outro e uma página longa com 60 links, medidas antes de mudar.
> Entregas: a decisão do dono sobre o PR #51 aplicada (mesclar, refazer sobre a `main` ou fechar); oclusão na conta de visibilidade; inventário de função sem corte, ou com o corte declarado e fora do veredito; contexto de dados gravado no diagnóstico; a fórmula com versão nova e os diagnósticos antigos repontuados.
> Pronta quando: as duas páginas de prova dão a nota esperada e nenhuma perda falsa de função.
>
> **Wave 5: o que se aprende vira regra, e o laço se limpa.**
> Evidência: toda lição das corridas simuladas ficou como hipótese; site sem stack detectada não troca lição; cada corrida deixa uma worktree e uma branch no repositório alvo; `safePath` recusa caminho com espaço; o servidor MCP não foi ligado a um cliente; a suíte leva cerca de 20 s.
> Prove primeiro: com a base das corridas reais das waves 1 e 2, rode `aprender` e veja se alguma função tem ganho mediano acima do ruído em três corridas ou mais.
> Entregas: a primeira proposta de `aprender --propor` revisada e aberta em PR pelo dono; perfil "site estático" como stack reconhecida, para esses sites trocarem lição; `evoluir --limpar` para tirar worktrees e branches de corridas encerradas, com confirmação; caminho com espaço aceito; o servidor MCP registrado no Claude Code e no Codex, com uma chamada de cada ferramenta; os testes de processo real marcados para rodar à parte quando a mudança não toca o laço.
> Pronta quando: uma lição confirmada por corrida real aparece com a prova no prompt de outra corrida, e a suíte padrão volta a menos de 10 s.
