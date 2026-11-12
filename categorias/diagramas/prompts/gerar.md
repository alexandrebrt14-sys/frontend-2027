# Gerar: Diagramas de fluxo, arquitetura e processo

Pedido:

{{brief}}

Plano aprovado:

{{plano}}

Produza o artefato completo no formato SVG inline compilado a partir de Mermaid, D2 ou Graphviz, dentro de um único bloco de código. Siga o método:

Escolha a linguagem pelo tamanho: até uma dúzia de elementos, Mermaid resolve; com aninhamento ou mais de vinte caixas, D2 desenha melhor; grafos densos pedem Graphviz. Fluxograma linear de poucas etapas fica mais legível em HTML e CSS, com caixa clara e texto quase preto.

O diagrama compila no build e chega à página como SVG. Renderizar Mermaid no navegador custa peso e deixa a figura sem controle de contraste.

Cada caixa tem fundo e texto definidos por token do tema. A letra efetiva não pode cair abaixo de 12 px quando o SVG encolhe para 390 px de largura, o que limita a largura do viewBox.

Ferramentas preferidas: Mermaid 11, D2 0.9, Graphviz, HTML/CSS para fluxogramas simples.

Não explique o código fora do bloco. Texto visível em português do Brasil com acentuação completa e sem emoji.
