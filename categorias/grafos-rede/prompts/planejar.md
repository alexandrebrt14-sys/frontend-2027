# Planejar: Grafos, redes e fluxos vivos

Pedido:

{{brief}}

Antes de qualquer código, escreva um plano curto em tópicos com:

1. O objetivo do recurso visual em uma frase e quem vai olhar para ele.
2. A ousadia principal: o que esta peça faz que uma tela genérica não faria.
3. A estrutura: elementos, hierarquia e ordem de leitura.
4. Tokens de cor e tipografia: paleta vibrante (src/algoritmos/fundamentos/paleta.mjs) e escala display (src/algoritmos/fundamentos/tipografia.mjs).
5. Os critérios abaixo, um por linha, dizendo como cada um será cumprido:
   - motor escolhido pelo número de nós e layout em Web Worker
   - cor por comunidade, brilho nos nós centrais e destaque de vizinhos
   - busca que encontra e centraliza a entidade
   - acima de 30 fps com o layout rodando

Formato de saída esperado: Componente React com @xyflow/react, sigma com graphology ou @cosmos.gl/graph, conforme o número de nós.
