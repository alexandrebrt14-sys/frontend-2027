# Planejar: Painéis densos de dados

Pedido:

{{brief}}

Antes de qualquer código, escreva um plano curto em tópicos com:

1. O objetivo do recurso visual em uma frase e quem vai olhar para ele.
2. A ousadia principal: o que esta peça faz que uma tela genérica não faria.
3. A estrutura: elementos, hierarquia e ordem de leitura.
4. Tokens de cor e tipografia: paleta vibrante (src/algoritmos/fundamentos/paleta.mjs) e escala display (src/algoritmos/fundamentos/tipografia.mjs).
5. Os critérios abaixo, um por linha, dizendo como cada um será cumprido:
   - bento de 12 colunas com prioridade no topo esquerdo e densidade "denso" ou acima
   - KPI-herói gigante com denominador e duas comparações, número animado
   - gráfico escolhido pela pergunta e técnica de desenho pelo volume de pontos
   - paleta vibrante por token aplicada igual em gráfico, tabela e legenda
   - ECharts carregado sob demanda e descartado com dispose ao sair da tela

Formato de saída esperado: Página Next.js 16 ou HTML único com ECharts 6, grade bento de 12 colunas e KPIs animados.
