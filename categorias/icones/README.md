# Ícones, sprites e favicons

**Quando usar:** Ícone de ação, de navegação, de status, sprite de página, favicon e ícone de aplicativo.

**Formato de saída:** SVG otimizado por SVGO, sprite com ids prefixados ou pacote de favicon.

## Método

Família única por projeto: Lucide nos projetos Brasil GEO. Símbolo que falta vem de um conjunto próximo no Iconify, copiado para o repositório com a licença anotada. Nunca CDN.

Página usa 24 px com traço 2; painel denso, 20 px com traço 1,5. O alvo de toque é 44 por 44 px mesmo quando o desenho é menor.

Uma família por projeto, pintada por token, com tamanho e espessura fixos; o ícone-herói pode chegar a 120 px com gradiente e brilho.

## Critérios de aceite

- mesma família, grade e espessura de traço em todo o conjunto
- stroke ou fill em currentColor para herdar o token do contexto
- rótulo acessível em ícone sem texto e alvo de 44 px
- SVGO aplicado sem cleanupIds em sprite

## Ferramentas

- Lucide
- Iconify offline
- SVGO 4
- sharp e resvg

## Verificação local

- `icones buscar`
- `icones sprite`
- `icones conferir`
- `icones favicon`

Os portões desta categoria (svg) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega. Os comandos acima pertencem aos kits instalados na máquina e completam a checagem antes da publicação.

## Como rodar

```bash
node src/cli.mjs gerar icones --brief "descrição do pedido" --simular
node src/cli.mjs gerar icones --brief brief.md --teto 0.50
```
