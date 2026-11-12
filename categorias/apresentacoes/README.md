# Apresentações e slides

**Quando usar:** Deck executivo, aula, proposta comercial e relatório de resultado.

**Formato de saída:** deck em HTML com um slide por section, exportável para PDF.

## Método

O título de cada slide é a conclusão em uma frase, não o assunto. Quem lê só os títulos precisa entender o argumento.

Um slide, uma ideia; o número que sustenta a frase aparece grande, com fonte e data logo abaixo.

Figuras vêm das categorias diagramas e graficos, com os mesmos portões. O corpo de texto não fica abaixo de 24 px na tela de 1920 px.

## Critérios de aceite

- título de slide como conclusão
- uma ideia por slide e número com fonte e data
- corpo de texto de 24 px ou mais a 1920 px
- título display de 96 a 160 px, cor de impacto e exportação em PDF sem corte

## Ferramentas

- HTML e CSS com scroll-snap
- Figma Slides via MCP
- pptx quando o formato for exigido

## Verificação local

- `diagramas e graficos deste repositório para as figuras`

Os portões desta categoria (css) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega. Os comandos acima pertencem aos kits instalados na máquina e completam a checagem antes da publicação.

## Como rodar

```bash
node src/cli.mjs gerar apresentacoes --brief "descrição do pedido" --simular
node src/cli.mjs gerar apresentacoes --brief brief.md --teto 0.50
```
