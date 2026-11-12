# Planejar: Componentes de interface

Pedido:

{{brief}}

Antes de qualquer código, escreva um plano curto em tópicos com:

1. O objetivo do recurso visual em uma frase e quem vai olhar para ele.
2. A forma escolhida e por que ela responde melhor ao pedido do que as alternativas.
3. A estrutura: elementos, hierarquia e ordem de leitura.
4. Tokens de cor e tipografia: paleta vibrante (src/algoritmos/fundamentos/paleta.mjs) e escala display (src/algoritmos/fundamentos/tipografia.mjs), com a ousadia principal da peça.
5. Os critérios de aceite abaixo, um por linha, dizendo como cada um será cumprido:
   - primitivo acessível como base e foco visível
   - cores apenas por token, sem hex solto
   - estados vazio, carregando, erro e sucesso
   - alvo de toque de 24 px no mínimo e 44 px em ação principal

Formato de saída esperado: componente React 19 com Tailwind 4 e Base UI.
