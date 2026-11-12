# Tendências visuais 2026: doze direções para o briefing
Fonte: pesquisa do geo-orchestrator (Perplexity, 12/11/2026), com links para os anúncios oficiais.

Complementa `01-briefing-e-direcao.md` e `24-astra-direcao-de-arte-imagem-e-colecao.md`. A lista é uma leitura qualitativa do que está visível em 2026, sem ranking de adoção; alguns exemplos nasceram antes de 2026 e seguem como referência da direção. O código vive em `src/algoritmos/direcao/tendencias.mjs`.

## Essência

Três ideias atravessam as doze tendências: movimento com função, material com tato e dado adaptado ao contexto. A direção de arte escolhe uma tendência como referência de atmosfera, nunca como molde a copiar. Cada tendência vem com exemplo real, a técnica que a executa e os domínios do repositório que a entregam, de modo que a referência já nasce com caminho de execução. `trendMenu({ dominio, ousadia })` devolve duas ou três para o briefing.

## Regras de construção

1. Entre com 2 a 3 tendências no briefing, uma de ousadia alta e uma de ousadia baixa quando a peça tiver várias seções.
2. Nomeie a tendência pelo exemplo real e pela técnica, não só pelo adjetivo ("gradiente atmosférico à la Stripe, malha em WebGL").
3. Escolha pelo domínio que vai executar: a tendência só serve se algum domínio do plano a entrega.
4. Ousadia 1 (calma) para produto de uso diário; 2 para marca e campanha; 3 para lançamento, evento e portfólio.
5. Tendência 3D e WebGPU leva alternativa em WebGL e pôster estático.
6. Tendência com granulado, vidro ou gradiente vivo leva reserva opaca para o motor que não renderiza o efeito.
7. Repita a técnica da tendência na coleção inteira; troque só o conteúdo.
8. Uma tendência dominante por peça; as outras entram em dose menor.

## Especificações

| Tendência | Visual | Exemplo real | Técnica | Domínios | Ousadia |
|---|---|---|---|---|---|
| Microinterações orientadoras | movimento que indica onde agir | Vercel Virtual Product Tour | CSS, ponto pulsante e tooltip | fundamentos, layout, codigo | 1 |
| Interfaces calmas e densas | hierarquia por contraste e espaço | Linear, atualização de 2026 | tokens de cor e componentes | layout, dados, fundamentos | 1 |
| Rolagem como narrativa 3D | página como percurso de câmera | Noomo ValenTime | Three.js, WebGPU, TSL, GSAP | imersivo, fundamentos, direcao | 3 |
| 3D em tempo real com WebGPU | cena de marca ao vivo | IVRESS, da Utsubo | WebGPURenderer, TSL, reserva WebGL | imersivo, midia | 3 |
| Tipografia cinética e variável | letras grandes que se movem e variam de eixo | Mat Voyce, GT Mechanik | GSAP, R3F, fonte variável | fundamentos, direcao, midia | 2 |
| Gradientes atmosféricos | campo de cor fluido no hero | Stripe | canvas WebGL com malha (minigl) | fundamentos, direcao, layout | 2 |
| Vidro funcional | controles translúcidos que refratam | Apple iOS 26, Liquid Glass | material em tempo real; `backdrop-filter` na web | fundamentos, layout, imersivo | 2 |
| Texturas analógicas e granulado | superfície imperfeita, cara de material | Spotify Wrapped 2025 | granulado por SVG ou textura WebP | direcao, midia, fundamentos | 2 |
| Vídeo como conteúdo principal | showreel em tela cheia | Esnine Studio | Framer com CMS | midia, layout, direcao | 2 |
| Interfaces geradas por IA | gráfico e componente dentro da conversa | Claude, visuais inline | HTML na conversa | codigo, dados, diagramas | 3 |
| Painéis com contexto operacional | série, percentis e limite juntos | Vercel Sandbox Observability | escala no limite e linha tracejada em 85% | dados, layout | 1 |
| Dados como história personalizada | métrica vira sequência animada | Spotify Wrapped 2025, Top Artist Sprint | Rive ligado aos dados | dados, midia, diagramas, direcao | 3 |

## Receitas

- Abertura de marca: gradiente atmosférico no hero (ousadia 2) com tipografia cinética no título; reserva em gradiente CSS de três paradas.
- Produto de uso diário: interface calma e densa com microinteração orientadora no primeiro uso.
- Lançamento: rolagem como narrativa 3D com pôster estático e vídeo orbitando como alternativa.
- Relatório pessoal: dados como história com Rive, fechando com painel de contexto operacional para a leitura de detalhe.
- Campanha de rede: textura analógica e granulado sobre vídeo como conteúdo principal.

## Prompts prontos

- "Sugira duas tendências de 2026 para `{dominio}` em ousadia `{baixa|media|alta}`, cada uma com exemplo real, técnica e reserva."
- "Escreva o briefing em torno de [tendência], citando o exemplo pelo nome e a biblioteca que executa."
- "Combine [tendência dominante] com [tendência de apoio] em dose menor e diga onde cada uma aparece na página."
- "Liste a reserva de cada efeito da peça (vidro, granulado, gradiente, 3D) para o motor que não o renderiza."

## Anti-padrões

- Citar a tendência pelo adjetivo, sem exemplo nem técnica.
- Copiar o exemplo quadro a quadro em vez de tomar a direção.
- Empilhar quatro tendências ousadas na mesma dobra.
- Vidro sobre fundo liso, onde a refração não tem o que refratar.
- Granulado pesado em imagem de 5 MB ou mais dentro do git.
- Tratar a lista como ranking de adoção.

## Referências

- https://vercel.com/blog/designing-the-vercel-virtual-product-tour
- https://linear.app/now/behind-the-latest-design-refresh
- https://noomoagency.com/insights/noomo-valentime-immersive-storytelling
- https://webgpu.com/showcase/ivress-utsubo-webgpu-story/
- https://www.awwwards.com/case-study-mat-voyce-designing-a-digital-home-for-a-kinetic-creative.html
- https://uiuxshowcase.com/resources/gt-mechanik-by-grilli-type/
- https://uiscanner.com/blog/stripe-design-system-broken-down
- https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/
- https://newsroom.spotify.com/2025-12-03/wrapped-marketing-campaign/
- https://www.framer.com/community/gallery/esnine-studio/
- https://claude.com/resources/articles/claude-builds-visuals
- https://support.claude.com/en/articles/13979539-custom-visuals-in-chat-and-cowork
- https://vercel.com/changelog/vercel-sandbox-now-supports-memory-observability
- https://newsroom.spotify.com/2025-12-03/2025-wrapped-user-experience/
- https://www.yllw.co.uk/work/wrapped25
