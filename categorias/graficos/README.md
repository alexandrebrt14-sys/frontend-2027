# Gráficos e painéis de dados

**Quando usar:** Série temporal, comparação entre categorias, composição, distribuição, funil e KPI de painel.

**Formato de saída:** option do ECharts 6 em JSON, ou SVG estático para peças sem interação.

## Método

A forma vem da pergunta: tempo pede linha, comparação pede barra ordenada, parte de um todo pede barra empilhada a 100% antes de pizza. KPI isolado é número com variação e período, não velocímetro.

Eixo de barra começa no zero. Dado ausente entra como null, para o gráfico mostrar a lacuna em vez de inventar continuidade.

As cores das séries saem de src/algoritmos/fundamentos/paleta.mjs (categoricalSeries) e precisam de 3:1 contra o fundo. Todo gráfico leva tabela e resumo em texto verificáveis contra a fonte.

## Critérios de aceite

- tipo de gráfico coerente com a pergunta e eixo de barra no zero
- séries com 3:1 contra o fundo nos dois temas e cor nunca como único código
- números e datas em pt-BR (vírgula decimal, dd/mm/aaaa)
- tabela equivalente e resumo de uma frase com o achado principal

## Ferramentas

- ECharts 6 (módulos)
- Observable Plot
- D3 para casos sob medida
- @number-flow/react para KPI ao vivo

## Verificação local

- `design graficos paleta`
- `design graficos auditar`

Os portões desta categoria (nenhum automático; a revisão cruzada cobre os critérios) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega. Os comandos acima pertencem aos kits instalados na máquina e completam a checagem antes da publicação.

## Como rodar

```bash
node src/cli.mjs gerar graficos --brief "descrição do pedido" --simular
node src/cli.mjs gerar graficos --brief brief.md --teto 0.50
```
