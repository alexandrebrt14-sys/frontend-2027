# Gerar: Ilustrações e imagens geradas

Pedido:

{{brief}}

Plano aprovado:

{{plano}}

Produza o artefato completo no formato prompt de imagem estruturado e SVG vetorial quando a peça for simples, dentro de um único bloco de código. Siga o método:

O prompt de imagem descreve assunto, composição, luz, paleta em OKLCH aproximado, estilo e o que não pode aparecer. Prompt sem restrição negativa costuma trazer texto ilegível dentro da imagem.

Texto nunca fica dentro da imagem gerada: vai em HTML por cima, com contraste medido sobre a área mais clara e a mais escura da figura.

A imagem final passa por sharp em AVIF e WebP, com teto de 150 KB por imagem e dimensões declaradas para evitar deslocamento de layout.

Ferramentas preferidas: modelos de imagem dos provedores, Figma MCP (generate_image), sharp, SVGO.

Não explique o código fora do bloco. Texto visível em português do Brasil com acentuação completa e sem emoji.
