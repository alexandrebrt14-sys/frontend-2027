# Planejar: Gráficos e painéis de dados

Pedido:

{{brief}}

Antes de qualquer código, escreva um plano curto em tópicos com:

1. O objetivo do recurso visual em uma frase e quem vai olhar para ele.
2. A forma escolhida e por que ela responde melhor ao pedido do que as alternativas.
3. A estrutura: elementos, hierarquia e ordem de leitura.
4. Tokens de cor e tipografia: paleta vibrante (src/algoritmos/fundamentos/paleta.mjs) e escala display (src/algoritmos/fundamentos/tipografia.mjs), com a ousadia principal da peça.
5. Os critérios de aceite abaixo, um por linha, dizendo como cada um será cumprido:
   - tipo de gráfico coerente com a pergunta e eixo de barra no zero
   - séries com 3:1 contra o fundo nos dois temas e cor nunca como único código
   - números e datas em pt-BR (vírgula decimal, dd/mm/aaaa)
   - tabela equivalente e resumo de uma frase com o achado principal

Formato de saída esperado: option do ECharts 6 em JSON, ou SVG estático para peças sem interação.
