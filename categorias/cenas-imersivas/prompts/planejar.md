# Planejar: Cenas imersivas 3D e WebGL

Pedido:

{{brief}}

Antes de qualquer código, escreva um plano curto em tópicos com:

1. O objetivo do recurso visual em uma frase e quem vai olhar para ele.
2. A ousadia principal: o que esta peça faz que uma tela genérica não faria.
3. A estrutura: elementos, hierarquia e ordem de leitura.
4. Tokens de cor e tipografia: paleta vibrante (src/algoritmos/fundamentos/paleta.mjs) e escala display (src/algoritmos/fundamentos/tipografia.mjs).
5. Os critérios abaixo, um por linha, dizendo como cada um será cumprido:
   - ficha de dez campos preenchida antes do código
   - cena com profundidade, luz e material de vitrine, sem cara de demo
   - tier base e tier vitrine, escolhidos pelo medidor de quadros
   - física, VR e assets pesados carregados só depois do gesto
   - quadro dentro do orçamento enquanto a cena roda

Formato de saída esperado: Componente React com @react-three/fiber, drei e, quando pedido, rapier e xr; ou cena Three.js pura em módulo ES.
