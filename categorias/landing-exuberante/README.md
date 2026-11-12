# Landing exuberante

**Quando usar:** Página de lançamento, página de curso, vitrine de produto e página de campanha que precisa impressionar no primeiro segundo.

**Formato de saída:** Página Next.js 16 com Tailwind 4, Motion e GSAP, ou HTML único com CSS moderno.

## Método

O briefing segue buildBriefingPrompt (src/algoritmos/briefing.mjs): objetivo, público, tokens, layout, estados, ousadia e dados, mais 3 a 5 referências de fora do algoritmo, eixos fixos e frase de assinatura. Os cinco padrões genéricos entram proibidos pelo nome.

Herói em escala display (displayScale até 168 px, tracking negativo, entrelinha abaixo de 1), malha de gradiente ou conic-gradient de vividPalette, brilho colorido e uma assinatura de movimento: mola via linear(), revelação por rolagem com animation-timeline: view() e transição entre páginas com View Transitions.

Seções com ritmo de tamanho e cor alternados: bloco gigante, bento denso, faixa de números, prova em vídeo. Imagem em AVIF abaixo de 150 KB no tamanho exibido e cena pesada sob demanda, para o LCP ficar em até 2,5 s.

Antes de devolver, auditExuberance acima de 80 e nenhum sinal de cara de IA nas sete dimensões (cor, tipografia, espaçamento, layout, componentes, decoração, conteúdo).

## Critérios

- herói em escala display com uma ousadia própria da marca
- cor vibrante, profundidade e uma assinatura de movimento
- ritmo de seções com contraste de tamanho e densidade
- nenhum sinal de cara de IA nas sete dimensões
- LCP até 2,5 s com o pesado carregado sob demanda

## Ferramentas

- Next.js 16
- Tailwind 4 com @theme
- Motion 13
- GSAP 3.15 com ScrollTrigger
- View Transitions
- three com @react-three/fiber para herói 3D
- lucide-react ou @phosphor-icons/react

## Verificação local

- `design tailwind baseline`
- `design react revisar`

Os portões desta categoria (css, exuberancia) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega.

## Como rodar

```bash
node src/cli.mjs gerar landing-exuberante --brief "descrição do pedido" --simular
node src/cli.mjs gerar landing-exuberante --brief brief.md --teto 0.50
```
