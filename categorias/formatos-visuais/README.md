# Formatos visuais: quadros, infográficos e diagramas de negócio

**Quando usar:** blueprint, roadmap, handwritten, matriz de decisão, fluxograma, infográfico, canvas, camadas, ciclo, diagrama de relações, sketchnote, iceberg, vista explodida, árvore, linha do tempo, funil, mapa mental e raias. São os 18 formatos da galeria do curso Claude Sheets, Whiteboards e Data.

**Formato de saída:** SVG ou HTML com 2.400 px ou mais de largura, 16:9 quando for slide.

## Método

O formato sai da intenção do pedido (`chooseVisualFormat` em `src/algoritmos/diagramas/formatos.mjs`). Cada formato tem composição e elementos obrigatórios próprios, descritos em `orientacoes/diagramas/19-galeria-de-18-formatos-visuais.md` e em `receitas/diagramas/formatos.json`.

O prompt é montado por `buildVisualPrompt` em seis blocos: contexto, dados, estilo visual, regras, formato de saída e critério de pronto. Cada formato percorre três degraus: rascunho no quadro, dados na planilha ou no Claude Data, e versão final em SVG ou HTML.

Na versão final:

- **Tipografia:** título de 42 a 56 px, números de destaque de 54 a 64 px e notas de 14 a 18 px.
- **Rótulos de forma:** até 6 palavras; o detalhe vai em nota lateral.
- **Dono:** sempre por papel.
- **Suposição:** sempre marcada com `[validar]`.

Na lente exuberante, a peça ganha fundo escuro profundo, as cores da galeria saturadas (roxo `#6B2BD9`, rosa `#FF3D7F`, verde `#00A86B` e laranja `#E65100`), brilho no destaque principal e profundidade em camadas.

A matriz 2x2 segue `matrix2x2`: esforço no eixo X e impacto no eixo Y, os dois de 1 a 5. Os quadrantes são ganho rápido, aposta estratégica, melhoria leve e baixa prioridade.

## Critérios

- formato escolhido pela intenção (chooseVisualFormat) com todos os elementos obrigatórios dele
- prompt em seis blocos: contexto, dados, estilo visual, regras, formato de saída e critério de pronto
- título de 42 a 56 px, números de destaque de 54 a 64 px, rótulos de forma com até 6 palavras
- fundo escuro profundo, cores saturadas por papel e brilho no destaque principal
- a ideia principal se entende em 5 segundos e nenhum texto fica cortado

## Verificação local

- `design diagramas auditar`

Os portões desta categoria (svg, exuberancia) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega.

## Como rodar

```bash
node src/cli.mjs formato --intencao "por que o cliente cancela"
node src/cli.mjs gerar formatos-visuais --brief "Funil do teste grátis ao pagante, 7 etapas" --simular
```
