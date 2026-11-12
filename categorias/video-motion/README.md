# Vídeo e motion graphics programáticos

**Quando usar:** Vídeo curto de produto, abertura de aula, explicação animada de dado e peça para rede social.

**Formato de saída:** composição em código (Remotion ou HTML animado) e roteiro de cenas.

## Método

O roteiro vem antes do código: cenas com duração, texto na tela, narração e transição. Cada cena tem uma única ideia.

Texto na tela fica pelo menos 2 segundos por linha e respeita a área segura de 10% nas bordas, porque as redes recortam.

Legenda é obrigatória. No site, o vídeo toca dentro do player Vidstack; elemento video cru é proibido.

## Critérios de aceite

- roteiro com cenas, duração e texto antes do código
- texto na área segura, legível por 2 s ou mais
- legenda sincronizada
- player Vidstack no site e arquivo final com peso declarado

## Ferramentas

- Remotion
- @vidstack/react 1.x
- ffmpeg
- Figma MCP (export_video)

## Verificação local

- `@vidstack/react para o player`
- `ffmpeg para exportar`

Os portões desta categoria (nenhum automático; a revisão cruzada cobre os critérios) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega. Os comandos acima pertencem aos kits instalados na máquina e completam a checagem antes da publicação.

## Como rodar

```bash
node src/cli.mjs gerar video-motion --brief "descrição do pedido" --simular
node src/cli.mjs gerar video-motion --brief brief.md --teto 0.50
```
