# Planejar: Páginas e layouts

Pedido:

{{brief}}

Antes de qualquer código, escreva um plano curto em tópicos com:

1. O objetivo do recurso visual em uma frase e quem vai olhar para ele.
2. A forma escolhida e por que ela responde melhor ao pedido do que as alternativas.
3. A estrutura: elementos, hierarquia e ordem de leitura.
4. Tokens de cor e tipografia: paleta vibrante (src/algoritmos/cor-vibrante.mjs) e escala display (src/algoritmos/escala-display.mjs), com a ousadia principal da peça.
5. Os critérios de aceite abaixo, um por linha, dizendo como cada um será cumprido:
   - HTML semântico com um h1 e headings em ordem
   - sem rolagem horizontal de 390 px a 1440 px
   - herói em escala display e paleta vibrante por token
   - LCP abaixo de 2,5 s e imagens com dimensões declaradas

Formato de saída esperado: HTML semântico com CSS em camadas, ou página Next.js 16.
