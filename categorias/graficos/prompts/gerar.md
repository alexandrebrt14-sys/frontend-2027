# Gerar: Gráficos e painéis de dados

Pedido:

{{brief}}

Plano aprovado:

{{plano}}

Produza o artefato completo no formato option do ECharts 6 em JSON, ou SVG estático para peças sem interação, dentro de um único bloco de código. Siga o método:

A forma vem da pergunta: tempo pede linha, comparação pede barra ordenada, parte de um todo pede barra empilhada a 100% antes de pizza. KPI isolado é número com variação e período, não velocímetro.

Eixo de barra começa no zero. Dado ausente entra como null, para o gráfico mostrar a lacuna em vez de inventar continuidade.

As cores das séries saem de src/algoritmos/fundamentos/paleta.mjs (categoricalSeries) e precisam de 3:1 contra o fundo. Todo gráfico leva tabela e resumo em texto verificáveis contra a fonte.

Ferramentas preferidas: ECharts 6 (módulos), Observable Plot, D3 para casos sob medida, @number-flow/react para KPI ao vivo.

Não explique o código fora do bloco. Texto visível em português do Brasil com acentuação completa e sem emoji.
