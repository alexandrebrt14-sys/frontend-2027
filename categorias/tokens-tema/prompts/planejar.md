# Planejar: Tokens de design e temas

Pedido:

{{brief}}

Antes de qualquer código, escreva um plano curto em tópicos com:

1. O objetivo do recurso visual em uma frase e quem vai olhar para ele.
2. A forma escolhida e por que ela responde melhor ao pedido do que as alternativas.
3. A estrutura: elementos, hierarquia e ordem de leitura.
4. Tokens de cor e tipografia: paleta vibrante (src/algoritmos/fundamentos/paleta.mjs) e escala display (src/algoritmos/fundamentos/tipografia.mjs), com a ousadia principal da peça.
5. Os critérios de aceite abaixo, um por linha, dizendo como cada um será cumprido:
   - camadas primitivo, papel e componente separadas
   - todos os pares de papel com 4,5:1 nos dois temas
   - tema escuro por prefers-color-scheme e por data-theme
   - zero hex fora de declaração de token

Formato de saída esperado: bloco @theme do Tailwind 4 e tokens DTCG em JSON.
