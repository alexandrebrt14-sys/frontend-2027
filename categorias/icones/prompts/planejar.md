# Planejar: Ícones, sprites e favicons

Pedido:

{{brief}}

Antes de qualquer código, escreva um plano curto em tópicos com:

1. O objetivo do recurso visual em uma frase e quem vai olhar para ele.
2. A forma escolhida e por que ela responde melhor ao pedido do que as alternativas.
3. A estrutura: elementos, hierarquia e ordem de leitura.
4. Tokens de cor e tipografia: paleta vibrante (src/algoritmos/fundamentos/paleta.mjs) e escala display (src/algoritmos/fundamentos/tipografia.mjs), com a ousadia principal da peça.
5. Os critérios de aceite abaixo, um por linha, dizendo como cada um será cumprido:
   - mesma família, grade e espessura de traço em todo o conjunto
   - stroke ou fill em currentColor para herdar o token do contexto
   - rótulo acessível em ícone sem texto e alvo de 44 px
   - SVGO aplicado sem cleanupIds em sprite

Formato de saída esperado: SVG otimizado por SVGO, sprite com ids prefixados ou pacote de favicon.
