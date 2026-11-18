# Pesquisa aplicada: dashboards que ajudam a decidir

Consulta realizada em **17/11/2026**. O registro reúne **13 fontes primárias**: cinco evidências publicadas ou modificadas entre setembro e novembro de 2026 e oito fundamentos ou documentos vigentes anteriores/sem data de publicação. Novembro está limitado ao dia 17. Data de modificação não foi apresentada como data de publicação.

## O que mudou na direção do algoritmo

O repositório já escolhia forma pela pergunta, renderer pelo volume, estratégia de tabela e componentes visuais. Faltava ligar essa escolha ao papel do gestor, ao horizonte da decisão e ao contrato estatístico dos dados. O novo módulo `src/algoritmos/dados/diagnostico-decisao.mjs` faz essa ligação sem duplicar o catálogo de gráficos e sem presumir que a presença de um canvas prova a qualidade da análise.

O resultado é uma proposta de **sinal → explicação verificável → ação**, com perguntas pendentes, vínculos de métrica e dimensão, adequação por contexto, interações e critérios. O esquema e exemplos ficam no [guia 50](../../orientacoes/dados/50-dashboards-decisao-contextual.md). A integração usa as cinco waves existentes; a análise semântica começa na fundação e termina na verificação da tarefa.

## Evidências recentes e aplicação

| Fonte | Data verificada | Aplicação e limite |
|---|---|---|
| [D11 — Observable, anúncio e debate no canal oficial](https://talk.observablehq.com/t/officially-announcing-the-new-observable/10782) | 01/09/2026, post original | A intenção de reduzir distrações convive com relatos de fluxos perdidos na migração. Aplicação: preservar recuperação e tarefas ao simplificar; relatos não provam ganho geral de produtividade. |
| [D02 — Tableau, caso interno de analytics](https://www.tableau.com/blog/tableau-agentic-analytics-at-salesforce-customer-zero) | 12/10/2026 | Definições semânticas sustentam respostas e visuais coerentes. Aplicação: pergunta e gráfico apontam para métrica documentada; números de sucesso do fornecedor não foram extrapolados. |
| [D01 — IPA, Dashboards for Decisions](https://data.poverty-action.org/data-science/data-visualization/communicating/monitoring-dashboards.html) | 27/10/2026, última modificação | Começar pela decisão, por quem decide e pela cadência. Aplicação: uma métrica e seu destaque precisam mudar uma escolha; hierarquia não equivale a reduzir indiscriminadamente densidade. |
| [D10 — Dashboard Remixing](https://arxiv.org/abs/2611.11542) | 08/11/2026, submissão v1 | Propõe organizar e enriquecer vistas conforme objetivos e relações analíticas. Aplicação: inspecionar conexões entre visuais e o percurso de detalhamento, em vez de acumular gráficos independentes. |
| [D03 — Agentic Dashboards](https://arxiv.org/abs/2611.16245) | 12/11/2026, submissão v1 | Propõe um espaço definido de decisões adaptativas. Aplicação: declarar o que pode mudar, por quê e como restaurar a vista; não autoriza executar decisões de negócio autonomamente. |

Nos dois papers foram lidos **resumos e metadados**, não os textos integrais nem os experimentos reproduzidos. As ideias são usadas como direção de investigação, não como selo de eficácia do algoritmo.

## Fundamentos que continuam necessários

- [D04 — Vega-Lite](https://vega.github.io/vega-lite/docs/selection.html): seleções têm projeção, limpeza e resolução explícitas; aplicar estado consistente entre vistas sem exigir essa biblioteca.
- [D05 — Forecasting: Principles and Practice](https://otexts.com/fpp3/toolbox.html): comparar previsão com referência, respeitar ordem temporal e comunicar intervalo. O planejador solicita backtest e separa cenário de previsão.
- [D06 — Pearl, Understanding Simpson's Paradox](https://ftp.cs.ucla.edu/pub/stat_ser/r414.pdf): agregado e grupos podem apontar leituras opostas; contexto causal orienta interpretação. O módulo sugere investigação, sem concluir que toda divergência seja Simpson.
- [D07 — NIST, outliers](https://www.itl.nist.gov/div898/handbook/eda/section3/eda35h.htm): extremos precisam de contexto e distribuição. O diagnóstico aponta investigação, preservando registros.
- [D08 — ASA](https://www.amstat.org/asa/files/pdfs/p-valuestatement.pdf): significância não substitui efeito, precisão e contexto. O contrato inclui magnitude prática, incerteza e desenho experimental.
- [D09 — Microsoft Research, SRM](https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/): composição e perdas da amostra podem distorcer experimentos. A interface deve apresentar evidência da checagem, sem improvisar teste com percentuais sem contagem.
- [D12 — Apache ECharts](https://echarts.apache.org/handbook/en/best-practices/canvas-vs-svg/): renderer depende de volume, memória e ambiente. As faixas existentes do repositório seguem como ponto inicial e pedem medição real.
- [D13 — NIST, não aleatoriedade](https://www.itl.nist.gov/div898/handbook/eda/section2/eda251.htm): observações no tempo podem ser dependentes. A investigação considera calendário, sazonalidade e autocorrelação antes de chamar um pico de anomalia.

## Limites da busca e da implementação

O anúncio de setembro do Power BI retornou timeout na abertura; a página de novembro do Microsoft Learn mostrou autorização requerida, embora a busca apresentasse trechos indexados. Não foram usados como fundamento de comportamento nem receberam datas presumidas no registro. A pesquisa privilegiou fontes primárias disponíveis, sem transformar notas de fornecedores em evidência independente.

Os limiares, o esquema JSON e a integração nas waves são decisões de engenharia deste repositório. Nenhum teste estatístico é executado sobre dados reais. Nenhuma previsão, causa ou recomendação econômica é calculada a partir de screenshots. `validado: true` no briefing continua sendo informação a comprovar na origem.

O módulo é puro, sem dependências novas e sem chamadas de API. Usa limites locais de 64 métricas, 64 dimensões e 32 perguntas, indica truncamento e recebe metadados em lugar de linhas. Não inclui mídia. CPU e memória do dashboard de destino permanecem **a medir**; não há estimativa de custo de execução de terceiros sem volume e ambiente.

## Validação

Os testes em `tests/algoritmos/dados-diagnostico.test.mjs` verificam ausência de contexto, falta de provas, contratos de taxa, medidas não aditivas, denominador zero, janelas incompatíveis, defasagem, personalização por nível e pergunta, território, previsão sem tempo/modelo, dispersão sem par, causalidade, tamanho amostral, custos por volume, independência das pendências de métricas, limites e determinismo. O fluxo de integração e a suíte completa são verificados pelo orquestrador.

## Resultado integrado no repositório

Validação em 17/11/2026: 250 testes aprovados na suíte padrão, quatro testes opcionais pulados e cinco verificações aprovadas com Chromium instalado. Os conjuntos têm testes em comum; as contagens não representam 255 testes únicos. A revisão independente encontrou e corrigiu o sorteio de gráficos na entrada por link, o roteiro genérico de criação/refação e vínculos essenciais omitidos no Markdown. Há regressões específicas para esses casos.

Os comandos `dashboard`, `waves`, `diagnosticar` e `evoluir` recebem o contrato; o executor preserva o contexto até o relatório final. Detecção de tabela/ECharts ativa investigação e um plano de dados sem cota visual. JSON ou pedido explicitamente analítico personaliza o conjunto das waves. Não foi auditado nem publicado um dashboard de produção nesta alteração.

As ampliações de clareza e dados adicionam 11 arquivos, com 91.742 bytes antes deste registro de validação (aproximadamente 90 KiB), além de ajustes em arquivos existentes. Não há nova dependência, mídia, armazenamento externo ou custo recorrente de API. O módulo limita seu contexto e a CLI limita o briefing a 256 KiB; custo de CPU/memória do destino continua a medir. O validador externo de skills não estava disponível sem PyYAML; os testes locais verificaram frontmatter, nomes, referências e tamanho das skills.
