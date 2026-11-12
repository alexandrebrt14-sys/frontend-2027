# Diagramas de fluxo, arquitetura e processo

**Quando usar:** Fluxo de processo, sequência entre sistemas, arquitetura C4, máquina de estados, organograma e mapa do site.

**Formato de saída:** SVG inline compilado a partir de Mermaid, D2 ou Graphviz.

## Método

Escolha a linguagem pelo tamanho: até uma dúzia de elementos, Mermaid resolve; com aninhamento ou mais de vinte caixas, D2 desenha melhor; grafos densos pedem Graphviz. Fluxograma linear de poucas etapas fica mais legível em HTML e CSS, com caixa clara e texto quase preto.

O diagrama compila no build e chega à página como SVG. Renderizar Mermaid no navegador custa peso e deixa a figura sem controle de estilo.

Cada caixa tem fundo e texto definidos por token do tema. A letra efetiva não pode cair abaixo de 12 px quando o SVG encolhe para 390 px de largura, o que limita a largura do viewBox.

## Critérios de aceite

- viewBox presente e largura compatível com letra de 12 px a 390 px
- fill explícito em todo <text>, com cores vibrantes por token
- nós com profundidade (gradiente, brilho) e arestas animadas onde o fluxo importa
- no máximo sete elementos por nível de leitura; o resto vira sub-diagrama

## Ferramentas

- Mermaid 11
- D2 0.9
- Graphviz
- HTML/CSS para fluxogramas simples

## Verificação local

- `design diagramas auditar`
- `design diagramas compilar`

Os portões desta categoria (svg) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega. Os comandos acima pertencem aos kits instalados na máquina e completam a checagem antes da publicação.

## Como rodar

```bash
node src/cli.mjs gerar diagramas --brief "descrição do pedido" --simular
node src/cli.mjs gerar diagramas --brief brief.md --teto 0.50
```
