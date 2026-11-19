# Radar de tendências do fim de 2026

Fonte: pesquisa documental de 19/11/2026, registrada em `pesquisa/2026-11-radar/` (relatório e `fontes.json`).

O guia 39 traz as doze direções de 2026 sem data. O radar acrescenta o que faltava para decidir: quando a direção apareceu, em que fase está, quanto custa na GPU, qual a reserva e o que pôr no lugar do que já cansou. A função é `trendRadar` e o comando é `node src/cli.mjs radar --dominio <id> --ousadia <1..3>`.

## Como o radar decide

1. **Frescor.** Cada direção perde metade do frescor a cada 180 dias desde a data em que apareceu. Uma direção com vigência declarada (a cor do ano, por exemplo) fica com frescor cheio até o fim da vigência.
2. **Fase.** Em alta pesa 1; emergente, 0,85; saturando, 0,15. As saturadas nunca entram em "adotar": vão para "trocar", sempre com a substituta.
3. **Encaixe.** Direção de outro domínio vale 40% da nota; cada degrau de distância da ousadia pedida tira 25%.
4. **Validade do próprio radar.** Com mais de 120 dias desde 19/11/2026, o resultado traz o aviso para refazer a pesquisa. A revisão sugerida é até 17/02/2027.

## Em alta e emergente

| Direção | Desde | Técnica | Custo | Reserva | Fonte |
|---|---|---|---|---|---|
| Vidro líquido com refração real | 08/09 | Node material em TSL com refração e aberração cromática, DPR até 1,5 | alto | `backdrop-filter` com borda interna e realce, em poucas barras | T11 |
| Mundo ilustrado imersivo com som | 05/10 | Cena WebGL em capítulos, ilustração própria, áudio depois do primeiro gesto | alto | capítulos em imagem com botão de áudio | T09 |
| 3D narrativo de página única | 07/09 | glTF do Blender, Three.js e GSAP ligados à rolagem e a gestos | médio | vídeo em loop com pôster | T10 |
| Superfícies que dobram com a rolagem | 17/11 | malha deformada pela velocidade da rolagem, lente em WGSL curta | baixo | `skewY` e `rotateX` com `animation-timeline: scroll()` | T12 |
| Cenas em splats gaussianos | 20/10 | Spark 2.4 sob demanda, SPZ v4, LoD paginado | médio | vídeo orbitando a captura | T08 |
| Materiais físicos fiéis | 30/10 | EON no `MeshPhysicalMaterial` (r187), Forward+ no WebGPURenderer (r185) | médio | `MeshStandardMaterial` em WebGL | T01 |
| Interface física com mola e gestos | 13/11 | Motion 14: `layout` com `mass: "auto"`, `pinch`, `press` | baixo | mola em `linear()` (`springEasing`) | T06 |
| Revelação nativa pela rolagem | 27/10 | `animation-timeline: view()` e `scroll()`, agora nos três motores | baixo | estado final estático sem o recurso | W03 |
| Azul luminoso de 2027 | vigente até 2027 | azul elétrico em oklch no limite P3, laranja e rosa saturados de pontuação | baixo | o mesmo matiz recortado para sRGB | T17 |
| Densidade com beeswarm e jitter | 19/05 | ECharts 6: beeswarm, jitter e `visualMap` por série | baixo | small multiples de pontos | T15 |
| Animação dirigida por dados | 16/11 | Rive Scripting ligado ao view model, decodificação adiada | médio | SVG com transições e número em `@property` | T07 |
| Título que preenche a largura | 30/06 | `text-fit: grow` e `flex-wrap: balance` (`textFitHero`) | baixo | `clamp()` com entrelinha curta | W07 |
| Cantos squircle | 16/09 | `corner-shape: squircle` com os atalhos `corner` | baixo | `border-radius` comum | W08 |
| Tela montada pelo agente a partir de catálogo | 29/10 | A2UI com AG-UI; MCP Apps leva a peça para a conversa | baixo | página com os mesmos componentes | A03 |

## O que satura e a troca

| Saturando | Por quê | Troque por |
|---|---|---|
| Vidro translúcido em tudo | um ano de queixa de leitura; o iOS 27 abriu controle de transparência | vidro líquido com refração, em poucas peças |
| Cena 3D de cursor e rolagem sem conteúdo | ganha em animação e perde em usabilidade nos premiados do período | 3D narrativo com o texto nos capítulos |
| Shader de fundo sem função | avaliação do radar: GPU gasta sem informação nem marca | superfície que reage à rolagem |
| Gradiente azul-violeta de fábrica | sinal de tela feita por IA citado em 2026 | azul luminoso de 2027 com acentos quentes |
| Herói centralizado com selo acima do título | padrão das landing pages geradas | título que preenche a largura, alinhado à grade |
| Três cartões iguais com ícone no topo | grade de recursos genérica | painel calmo e denso, com números e comparação |
| Inter como única família | fonte única sem pareamento | tipografia variável com movimento e um par deliberado |

## Como usar numa wave

- **Wave 1 do `evoluir`.** As escolhas livres já trazem duas linhas do radar (em alta e o que trocar) pela ousadia sorteada. A direção de arte decide se adota; a substituição do que satura vale sempre que o diagnóstico encontrar o padrão.
- **Pedido sem link.** Rode `radar` com o domínio da wave e leve no máximo duas direções em alta para o briefing, com a reserva escrita junto.
- **Custo.** Direção de custo alto entra só sob demanda, com tier de canvas e orçamento de quadro (`canvasTier`, `chooseRenderBackend`). A reserva entra no mesmo commit.
- **Data.** Citar a direção com a data e a fonte do radar. Quando o aviso de validade aparecer, a pesquisa precisa ser refeita antes de chamar algo de novidade.
