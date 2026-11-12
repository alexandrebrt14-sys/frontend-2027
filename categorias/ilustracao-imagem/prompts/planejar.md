# Planejar: Ilustrações e imagens geradas

Pedido:

{{brief}}

Antes de qualquer código, escreva um plano curto em tópicos com:

1. O objetivo do recurso visual em uma frase e quem vai olhar para ele.
2. A forma escolhida e por que ela responde melhor ao pedido do que as alternativas.
3. A estrutura: elementos, hierarquia e ordem de leitura.
4. Tokens de cor e tipografia: paleta vibrante (src/algoritmos/fundamentos/paleta.mjs) e escala display (src/algoritmos/fundamentos/tipografia.mjs), com a ousadia principal da peça.
5. Os critérios de aceite abaixo, um por linha, dizendo como cada um será cumprido:
   - prompt com assunto, composição, luz, paleta, estilo e restrições negativas
   - nenhum texto embutido na imagem
   - texto alternativo que descreve a função da imagem
   - AVIF ou WebP até 150 KB com width e height declarados

Formato de saída esperado: prompt de imagem estruturado e SVG vetorial quando a peça for simples.
