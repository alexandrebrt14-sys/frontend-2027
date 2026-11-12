# Gerar: Tokens de design e temas

Pedido:

{{brief}}

Plano aprovado:

{{plano}}

Produza o artefato completo no formato bloco @theme do Tailwind 4 e tokens DTCG em JSON, dentro de um único bloco de código. Siga o método:

Três camadas: primitivo (azul-600), papel (--cor-acao) e componente (--botao-fundo). Componente consome papel, nunca primitivo.

Cada par de papel (texto sobre superfície, ação sobre fundo) é declarado e testado nos dois temas por auditTokenPairs. Cor derivada usa color-mix em OKLCH em vez de novo hex.

O tema escuro não é a inversão do claro: superfícies sobem de luminosidade em degraus pequenos e a croma das cores de ação cai um pouco para não vibrar.

Ferramentas preferidas: Tailwind 4 @theme, DTCG 2025.10, OKLCH e color-mix, Lightning CSS.

Não explique o código fora do bloco. Texto visível em português do Brasil com acentuação completa e sem emoji.
