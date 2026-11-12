# Ilustrações e imagens geradas

**Quando usar:** Ilustração de seção, imagem de capa, cena explicativa, textura de fundo e imagem social.

**Formato de saída:** prompt de imagem estruturado e SVG vetorial quando a peça for simples.

## Método

O prompt de imagem descreve assunto, composição, luz, paleta em OKLCH aproximado, estilo e o que não pode aparecer. Prompt sem restrição negativa costuma trazer texto ilegível dentro da imagem.

Texto nunca fica dentro da imagem gerada: vai em HTML por cima, legível sobre a área mais clara e a mais escura da figura.

A imagem final passa por sharp em AVIF e WebP, com teto de 150 KB por imagem e dimensões declaradas para evitar deslocamento de layout.

## Critérios de aceite

- prompt com assunto, composição, luz, paleta, estilo e restrições negativas
- nenhum texto embutido na imagem
- texto alternativo que descreve a função da imagem
- AVIF ou WebP até 150 KB com width e height declarados

## Ferramentas

- modelos de imagem dos provedores
- Figma MCP (generate_image)
- sharp
- SVGO

## Verificação local

- `sharp (otimização no build)`
- `svgo`

Os portões desta categoria (nenhum automático; a revisão cruzada cobre os critérios) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega. Os comandos acima pertencem aos kits instalados na máquina e completam a checagem antes da publicação.

## Como rodar

```bash
node src/cli.mjs gerar ilustracao-imagem --brief "descrição do pedido" --simular
node src/cli.mjs gerar ilustracao-imagem --brief brief.md --teto 0.50
```
