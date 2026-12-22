# Fechamento da segunda rodada: waves 6 a 10

As cinco waves propostas no fim da primeira rodada foram executadas, e o PR #51 entrou na `main`. A mudança de fundo é que o executor real voltou a responder: pela primeira vez o laço `evoluir --executar` rodou com um modelo de verdade editando o site, fazendo commit e devolvendo custo e tokens. O que a primeira rodada só tinha provado com um executor simulado agora tem medida. O revisor de outro agente continua sem prova: o segundo CLI seguiu indisponível.

## O que cada wave deixou

| Wave | PR | O que mudou para quem usa |
| --- | --- | --- |
| (PR #51) | #60 | A reprodução de fluxos agênticos, parada desde 12/12, foi juntada à `main` das cinco waves; a fórmula do diagnóstico foi para a versão 3 |
| 6 | este | O laço medido com modelo real: custo, tokens, tempo e a página entregue, antes e depois da demanda |
| 7 | #63 | Revisor e juiz veem recortes de topo, meio e fim em duas larguras; `pares` e `calibrar --exploratorio` |
| 8 | #62 | O roteador acerta 0,79 da categoria em pedido que nunca viu; antes, 0,18 |
| 9 | #61 | Bloco coberto não pontua, movimento conferido no que o navegador aplica, inventário de funções sem corte; fórmula 4 |
| 10 | #63 | `evoluir --limpar`, reparo de build conferido, site estático troca lição, caminho com espaço, `npm run test:rapido`, `.mcp.json` |

## O laço com um executor de verdade

### O cenário de referência, três vezes de cada lado

A mesma wave 1 do cenário congelado (`cenario/README.md`), com `--agente claude --modelo sonnet --teto-usd 2`, no código da wave 1 da demanda (commit `6ececfc`) e no código do fim da primeira rodada (`8e4efd3`). A coluna da nota foi medida depois, nas seis páginas entregues, com o mesmo instrumento (fórmula 4). A página de partida tem nota 37.

| Código | Repetição | Tempo | Custo | Cache lido | Cache gravado | Saída | Nota da página entregue |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wave 1 | 1 | 173 s | US$ 0,36 | 424 mil | 70 mil | 14,3 mil | 58 |
| wave 1 | 2 | 214 s | US$ 0,51 | 1.070 mil | 81 mil | 20,4 mil | 68 |
| wave 1 | 3 | 315 s | US$ 0,50 | 1.239 mil | 85 mil | 16,6 mil | 57 |
| final | 1 | 229 s | US$ 0,39 | 613 mil | 79 mil | 12,6 mil | 65 |
| final | 2 | 252 s | US$ 0,42 | 681 mil | 77 mil | 16,0 mil | 61 |
| final | 3 | 208 s | US$ 0,31 | 456 mil | 62 mil | 11,1 mil | 59 |

Como ler:

- **A página entregue tem a mesma qualidade dos dois lados.** A mediana é 58 no código da wave 1 e 61 no código final, e as faixas se cobrem (57 a 68 contra 59 a 65). A demanda mudou o que o orquestrador sabe e registra sobre a wave; a página que um modelo entrega numa wave só, neste site pequeno, ficou onde estava.
- **O custo mediano caiu de US$ 0,50 para US$ 0,39**, com as faixas se tocando (0,36 a 0,51 contra 0,31 a 0,42). Três repetições mostram a direção e pouco mais do que isso.
- **O tempo ficou parecido**: mediana de 214 s antes e 229 s depois. O código final gasta mais tempo medindo (linha de base em três capturas, reserva) e o executor gastou menos.
- **O código final diz mais sobre cada wave.** Nas três repetições, um critério de aceite saiu reprovado, de uma a duas linhas do relato do executor ficaram sem prova no diff, e nenhuma função da página se perdeu. O código da wave 1 não tinha como dizer nada disso.
- **A dispersão entre repetições iguais é grande.** A mesma tarefa, no mesmo código, rendeu páginas de 57 a 68 e custou de US$ 0,36 a US$ 0,51. Comparar duas corridas isoladas não prova nada.

### A corrida completa

Seis waves no mesmo site, medidas no build local, com `--manter-melhor` e o juiz ligado. Foram 36 minutos e US$ 5,79: US$ 3,31 em seis chamadas do executor e US$ 2,48 em dezoito do juiz.

| Wave | Nota geral | Veredito gravado na corrida | Veredito com o código corrigido | Juiz (três votos) |
| --- | --- | --- | --- | --- |
| 1 | 37 para 57 | inconclusiva | avançou, com duas imagens sociais quebradas apontadas | prefere a nova, 3 a 0 |
| 2 | 57 para 74 | inconclusiva | avançou | prefere a nova, 3 a 0 |
| 3 | 74 para 72 | inconclusiva | inconclusiva | prefere a nova, 3 a 0 |
| 4 | 72 para 81 | inconclusiva | inconclusiva | prefere a nova, 2; "não mexer", 1 |
| 5 | 81 para 85 | inconclusiva | avançou | empate, 2; "não mexer", 1 |
| 6 (rodada final) | 85 para 89 | inconclusiva | avançou | prefere a nova, 3 a 0 |

A nota foi de 37 a 89, sem reparo de build, sem função perdida e sem critério de aceite reprovado. Mas **todas as waves saíram "inconclusiva"**, e a corrida real mostrou três defeitos que nenhuma corrida simulada tinha mostrado:

1. **Um arquivo que falta invalidava a medida inteira.** Na wave 1, o modelo acrescentou a imagem social (`og:image`) apontando para um arquivo que não criou. O 404 fazia a comparação tratar a amostra como contaminada. Com isso, `--manter-melhor` nunca agiu e a base de aprendizado ficou sem nenhuma wave medida. Agora o arquivo que falta é um achado sobre a página e aparece no veredito como recurso quebrado novo; só o que compromete a medida (a página ou a folha de estilo dela não carregar) torna a amostra incomparável.
2. **Um botão novo tornava a wave incomparável.** A captura depois da wave passa a ter o estado de `hover` do botão, e a comparação exigia os mesmos estados dos dois lados. Estado que aparece porque a página mudou agora é listado à parte.
3. **Um link dentro de SVG derrubava a inspeção da página.** Foi o que aconteceu nas waves 3 e 4; por isso elas continuam inconclusivas mesmo relidas com o código corrigido, já que a captura daquela hora ficou inválida.

Os três estão corrigidos neste PR. A coluna do meio da tabela relê os diagnósticos gravados com o código corrigido.

**A mesma corrida, repetida com o código corrigido** (sem o juiz): 42 minutos, US$ 3,66 em seis chamadas do executor.

| Wave | Nota geral | Veredito | O que o laço apontou |
| --- | --- | --- | --- |
| 1 | 37 para 59 | avançou | um critério reprovado: a consistência entre páginas caiu 4 pontos |
| 2 | 59 para 75 | avançou | botões e campos novos, listados como estados novos |
| 3 | 75 para 75 | parada | nenhuma área da wave passou do ruído |
| 4 | 75 para 83 | avançou | bateu a meta, mas uma tabela que existia nas duas páginas sumiu: por isso não saiu "pronta" |
| 5 | 83 para 88 | pronta | nada |
| 6 (rodada final) | 86 para 91 | avançou | dois botões que uma wave anterior tinha criado sumiram |

Nenhuma wave saiu inconclusiva. A nota foi de 37 a 91, sem reparo de build. O laço apontou sozinho o que um leitor do diff levaria tempo para achar: a tabela removida na wave 4 e os dois botões removidos na rodada final. Das 15 lições que a corrida gravou, uma foi confirmada dentro da própria corrida, seguida numa wave posterior em que a área dela subiu além do ruído; é a primeira lição confirmada da demanda. A base passou a ter waves medidas, e `aprender` mostra a tabela de funções por perfil com ganho e custo. Com uma corrida só, essa tabela ainda é uma observação, e não dá para concluir nada dela.

Nesta corrida, `--manter-melhor` não precisou agir: nenhuma wave regrediu além do ruído.

### O juiz com modelo real

Duas leituras, as duas com `claude` no modelo `sonnet`:

- **Na corrida completa**, o juiz comparou os recortes de antes e depois de cada wave sem saber qual era qual. Preferiu a versão nova em cinco das seis waves e ficou no empate numa. Em nenhuma preferiu a anterior, inclusive na wave 3, em que a nota caiu dois pontos.
- **Nas 16 imagens que o dono já aprovou ou recusou** (`calibrar --exploratorio`), o juiz preferiu a aprovada em 15 de 21 pares: 0,71, com intervalo de 95% de 0,50 a 0,86, por US$ 1,81. Cinco dos seis erros envolvem a mesma imagem recusada, um número feito de pixels, que o juiz preferiu em cinco de seis comparações.

O juiz funciona, custa cerca de US$ 0,14 por voto com seis imagens de cada lado e concorda com o dono mais do que o acaso por margem pequena, em figuras de aula. Ele continua desligado por padrão. Os 53 pares de páginas da corrida real estão montados para o dono marcar; com eles dá para medir a concordância da nota e do juiz em páginas.

## O roteador

| Conjunto | Acerto de categoria, antes | Depois | Cobertura de domínios, antes | Depois |
| --- | --- | --- | --- | --- |
| Ajuste (120 pedidos) | 0,98 | 0,97 | 1,00 | 1,00 |
| Desenvolvimento (64) | 0,44 | 0,86 | 0,60 | 0,93 |
| Teste (80, nunca usado para ajustar) | 0,18 | 0,79 | 0,50 | 0,76 |

Refazer os gatilhos à mão levou o teste de 0,18 para 0,48. O salto para 0,79 veio de somar aos gatilhos os pesos de termos aprendidos de um corpus de 1.280 pedidos. As categorias fracas no teste são `movimento` (1 de 5), `diagramas` e `formatos-visuais` (3 de 5 cada). Os três conjuntos e o corpus foram escritos por modelos: falta pedido de gente de verdade.

## A medida

| Página de prova | Antes | Depois |
| --- | --- | --- |
| Bloco com gradiente, sombra, canvas e animação, inteiro atrás de outro bloco | nota de tela 51, contra 20 da página limpa | 20, e todas as áreas do diagnóstico iguais às da página limpa |
| 220 links, mais 30 inseridos no começo, nenhum removido | 60 perdas de função acusadas | nenhuma |

A conferência de cobertura custa tempo: numa página de 4 mil elementos, a medida foi de 72 para 128 ms.

## O que não foi provado

- **O revisor com modelo real.** Ele precisa ser um agente diferente do executor, e o segundo CLI seguiu indisponível no ambiente da prova.
- **Um site de verdade.** Todas as corridas reais usaram o cenário de referência, um site estático de duas páginas.
- **A concordância do juiz e da nota com o dono em páginas.** A leitura exploratória usou figuras de aula; os pares de páginas da corrida real estão montados e ainda não foram marcados.
- **`--manter-melhor` com modelo real.** Na primeira corrida completa ele não agiu por causa do defeito dos vereditos; na segunda, nenhuma wave regrediu além do ruído. O desfazer foi provado só com o executor simulado.
- **Lição passando de um site a outro com modelo real.** Uma lição foi confirmada dentro de uma corrida; a troca entre sites foi provada só com o executor simulado.
- **`evoluir --limpar --sim`** num repositório de uso real, e o instalador de skills nas pastas reais dos dois agentes.

## O que espera o dono

1. **Marcar os pares** da corrida real em `avaliacoes/preferencias/marcar.html` e rodar `calibrar`: é o que decide se o juiz entra no laço por padrão.
2. **Rodar o instalador de skills**, começando por `npm run skills -- --destino claude,codex --simular`; a cópia atual é guardada antes de cada troca.
3. **O segundo agente.** Com o Codex de volta, o revisor de outra família pode ser provado.

## O que fica para depois

Escolhido pelo que esta rodada mediu:

1. **Mais repetições antes de concluir sobre custo e qualidade.** Três por lado mostraram faixas que se cobrem. Dez por lado, no mesmo cenário, custam perto de US$ 8 e dizem se a queda de custo é real. As duas corridas completas, com a mesma tarefa, chegaram a 89 e a 91: a dispersão entre corridas inteiras parece menor do que a de uma wave só, e duas corridas não bastam para afirmar isso.
2. **Um site de verdade, com mais de uma wave.** A corrida completa no cenário pequeno mostra o comportamento do laço; o ganho de replanejar, pular e manter a melhor versão aparece em site com mais páginas e mais áreas abaixo da meta.
3. **O juiz depois dos pares marcados.** A leitura exploratória errou quase sempre na mesma imagem recusada. Com os pares de páginas marcados, dá para saber se é um ponto cego do juiz ou uma diferença de gosto, e ajustar os critérios tirados do estilo aprovado.
4. **Pedidos de gente no roteador.** Guardar os pedidos reais e a categoria que a pessoa de fato quis, e medir neles.
5. **Abaixo da dobra e por baixo de SVG.** A cobertura só é conferida na janela, e um SVG opaco por cima de um bloco ainda não conta como cobertura.
