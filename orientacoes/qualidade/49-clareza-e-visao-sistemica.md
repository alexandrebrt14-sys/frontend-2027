# Clareza, limpeza e visão sistêmica

Fonte: pesquisa documental do próprio repositório (guias 43, 46 e 48) e pedido do proprietário em 17/11/2026. Os limiares abaixo são heurísticas locais de investigação, sem pretensão de norma universal.

## Quando usar

Pedidos de limpar, simplificar, reduzir excessos, poluição ou falta de visão sistêmica ativam `limpeza` em `waves`. Para entrada por URL, use `evoluir <url> --modo limpeza --repo <pasta>` ou `--pedido "limpar a poluição visual e consolidar o portal"`. `diagnosticar` aceita as mesmas opções. `--modo evolucao` mantém a direção expansiva quando essa for a intenção. O diagnóstico observa sinais de clareza nos dois modos; somente limpeza troca o critério de evolução.

Exuberância pode vir da precisão e de uma assinatura bem escolhida. A demanda de limpeza prevalece sobre regras de acrescentar uma técnica, um ícone em cada item, um visual por seção ou mais navegação. Não converter todo produto em página minimalista: painéis operacionais podem precisar de alta densidade.

## Ler o todo antes de mexer na parte

Registre uma vez em `MAPA-SISTEMICO.md`, no projeto de destino, e atualize por diferença:

| Campo | Evidência necessária |
|---|---|
| Objetivo e públicos | Decisão ou tarefa principal; tarefas secundárias; contexto de uso |
| Jornada | Entrada, ação, resultado, retorno; estados vazio, erro, carregamento e sucesso |
| Amostra | Rotas e larguras inspecionadas; o que ficou fora; topo, meio e fim |
| Sistema compartilhado | Componente, origem dos tokens, consumidores e exceções intencionais |
| Preservação | Informação única, funções de negócio, identidade e pontos de decisão úteis |
| Intervenção | Alvo, evidência, operação, motivo, impacto e prova antes/depois |

Inspecione rotas vizinhas para entender o efeito de um componente compartilhado. Isso não amplia o escopo de edição autorizado. Corrija a origem antes de espalhar sobrescritas locais. Sem código, indique a localização observada e a investigação necessária; não invente arquivo ou causalidade.

## Decidir a operação

- **Manter:** ajuda uma tarefa, informa uma decisão ou sustenta a identidade, mesmo sendo denso.
- **Fundir:** duas explicações ou superfícies cumprem a mesma função; conservar âncoras e conteúdo único.
- **Rebaixar:** ação secundária compete com a principal; ajustar ênfase e hierarquia.
- **Mover:** detalhe pertence a outra etapa; preservar descoberta, busca, link direto e retorno. Esconder tudo em abas não resolve arquitetura ruim.
- **Retirar:** elemento comprovadamente redundante ou decorativo sem função relevante naquele contexto. Verificar dependentes, estados e tarefa antes e depois.

Não apagar dados, cadastros, leads, capacidades de negócio ou dependências por uma contagem de DOM. Em código, confirmar consumidores antes de remover. Toda proposta informa benefício esperado, custo de manutenção/execução e a opção mais simples que preserva a tarefa.

## O que a coleta consegue demonstrar

`auditClarity(captura)` lê o inventário `inspecao.sistema` em cada largura. O inventário é limitado, não lê valores de campos e informa `truncado`. Observa ações, navegação, assinaturas de texto, componentes explicitamente identificados por `data-component` e variante, camadas fixas e movimentos contínuos na primeira tela.

| Sinal local | Como investigar sem confundir com defeito |
|---|---|
| Três destinos com ênfase primária na mesma região | Confirmar tarefa; repetir o mesmo CTA em etapas diferentes pode ser útil |
| Texto idêntico em blocos de 80 caracteres ou mais | Confirmar no conteúdo; resumo contextual e repetição para decisão podem ser necessários |
| Duas camadas fixas ocupando mais de 30% do viewport | Inspecionar oclusão; a área usa união de retângulos, sem contar sobreposição duas vezes |
| Mais de dois elementos em loop na primeira tela | Observar simultaneidade e função; animação funcional não equivale a ornamento |
| Mesma variante divergente entre rotas | Comparar largura e tema iguais; confirmar exceção e token de origem |
| Rótulo de navegação com destinos divergentes | Conferir contexto, taxonomia e retorno antes de unificar |

Todos são hipóteses localizadas. Ausência de `data-component` não prova consistência. A captura inicial não representa todos os estados nem mede compreensão humana. Assinatura de texto é indício de repetição, não análise semântica; nunca fundamenta exclusão automática.

## As cinco waves

1. **Identidade e coerência:** mapa do conjunto, tokens, hierarquia e exceções.
2. **Estrutura e jornada:** foco das ações, taxonomia da navegação, ida e retorno.
3. **Conteúdo e dados:** redundância, perguntas por seção, contexto e detalhes de decisão.
4. **Movimento e camadas:** coordenação da atenção, assinatura e feedback funcional.
5. **Consolidação e prova:** origem compartilhada, dependentes, custo e regressão entre rotas.

Pedido restrito a um componente recebe etapas focadas; olhar o conjunto não autoriza redesenhar o produto inteiro. A rodada final trata as pendências e não inventa uma ousadia adicional.

## Como avaliar a limpeza

Compare a mesma amostra de rotas, larguras, temas e estados. `compareClarity` observa conflitos e perda de destinos/funções; amostra incompleta ou função desaparecida torna o resultado inconclusivo. Um conflito novo sinaliza regressão mesmo que outro tenha desaparecido. Menos sinais permite registrar avanço heurístico; nenhum resultado recebe `pronta` só pela contagem.

Além disso, repita a tarefa principal e os casos de erro/retorno; confira que informação única continua disponível e que a simplificação não transferiu a dificuldade para outra tela. Anexe a prova ao resumo da wave. A nota visual de exuberância permanece como informação secundária e pode cair com uma boa limpeza. Ela não deve provocar a reposição dos enfeites retirados.

## Custo

Sem nova dependência, rede ou chamada de modelo no núcleo. Coleta limitada a 4.000 elementos para camadas, 160 ações, 100 seções, 160 componentes, 100 links de navegação, 40 formulários, 80 campos e 80 superfícies de dados/mídia por tela. Conteúdo completo não entra no inventário: títulos e rótulos são curtos, blocos viram assinaturas. Tetos atingidos ficam explícitos. Não acrescentar mídia nem gerar uma variante visual por rota quando um componente compartilhado resolve.
