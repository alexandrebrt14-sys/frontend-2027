# Tokens de design e temas

**Quando usar:** Criar ou revisar paleta, escala tipográfica, espaçamento, raio, sombra e o par de temas claro e escuro.

**Formato de saída:** bloco @theme do Tailwind 4 e tokens DTCG em JSON.

## Método

Três camadas: primitivo (azul-600), papel (--cor-acao) e componente (--botao-fundo). Componente consome papel, nunca primitivo.

Cada par de papel (texto sobre superfície, ação sobre fundo) é declarado e testado nos dois temas por auditTokenPairs. Cor derivada usa color-mix em OKLCH em vez de novo hex.

O tema escuro não é a inversão do claro: superfícies sobem de luminosidade em degraus pequenos e a croma das cores de ação cai um pouco para não vibrar.

## Critérios de aceite

- camadas primitivo, papel e componente separadas
- todos os pares de papel com 4,5:1 nos dois temas
- tema escuro por prefers-color-scheme e por data-theme
- zero hex fora de declaração de token

## Ferramentas

- Tailwind 4 @theme
- DTCG 2025.10
- OKLCH e color-mix
- Lightning CSS

## Verificação local

- `design tailwind cascata`

Os portões desta categoria (css) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega. Os comandos acima pertencem aos kits instalados na máquina e completam a checagem antes da publicação.

## Como rodar

```bash
node src/cli.mjs gerar tokens-tema --brief "descrição do pedido" --simular
node src/cli.mjs gerar tokens-tema --brief brief.md --teto 0.50
```
