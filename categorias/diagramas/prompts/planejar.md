# Planejar: Diagramas de fluxo, arquitetura e processo

Pedido:

{{brief}}

Antes de qualquer código, escreva um plano curto em tópicos com:

1. O objetivo do recurso visual em uma frase e quem vai olhar para ele.
2. A forma escolhida e por que ela responde melhor ao pedido do que as alternativas.
3. A estrutura: elementos, hierarquia e ordem de leitura.
4. Tokens de cor e tipografia: paleta vibrante (src/algoritmos/fundamentos/paleta.mjs) e escala display (src/algoritmos/fundamentos/tipografia.mjs), com a ousadia principal da peça.
5. Os critérios de aceite abaixo, um por linha, dizendo como cada um será cumprido:
   - viewBox presente e largura compatível com letra de 12 px a 390 px
   - fill explícito em todo <text>, com cores vibrantes por token
   - nós com profundidade (gradiente, brilho) e arestas animadas onde o fluxo importa
   - no máximo sete elementos por nível de leitura; o resto vira sub-diagrama

Formato de saída esperado: SVG inline compilado a partir de Mermaid, D2 ou Graphviz.
