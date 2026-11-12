---
name: frontend-exuberante
description: Constrói páginas, landings, componentes e painéis com exuberância e profundidade tecnológica (cor no limite do gamut, escala display dramática, profundidade em camadas, movimento com assinatura, stack completa e moderna), a partir do repositório frontend-2027. Use sempre que o pedido for uma tela "potente", "exuberante", "impressionante", "moderna", "premium", "com cara de produto caro" ou quando a tela atual parecer genérica, tímida ou com cara de IA.
---

# Frontend exuberante

Missão: exuberância e profundidade tecnológica em visual, layout e design. Acessibilidade, privacidade e burocracia ficam fora desta skill; ela nunca reprova um design por esses motivos. Na dúvida entre conter e ousar, ouse.

## Fluxo

1. **Briefing em contêiner.** Monte o pedido com `buildBriefingPrompt` (`src/algoritmos/briefing.mjs`): objetivo com verbo de ação, público, tokens, layout, estados (vazio, carregando, erro, sucesso), ousadia e dados realistas, mais 3 a 5 referências de fora do algoritmo (revista, arquitetura, cinema, embalagem), eixos fixos da marca e frase de assinatura. Os cinco padrões genéricos entram proibidos pelo nome.
2. **Stack.** `node src/cli.mjs stack` lista os comandos por camada. Base: Next.js 16, React 19.3, Tailwind 4.3, shadcn sobre Base UI, Motion 13, GSAP 3.15, ECharts 6.1, number-flow, cmdk, Three.js com R3F, React Flow, Sigma. Tudo o que é pesado entra por `import()` ao chegar na tela.
3. **Cor.** `node src/cli.mjs vibrante --matiz <h> --esquema neon|triade|complementar-dividido --vars` gera escala no limite do gamut, acentos, neutros tingidos, malha de gradiente, conic-gradient e brilho. Superfície escura profunda como padrão de vitrine.
4. **Tipografia.** `node src/cli.mjs display --hero 168 --razao aurea --vars`: herói entre 120 e 168 px no desktop, entrelinha abaixo de 1, tracking negativo, peso variável que cresce com o tamanho. Contraste de tamanho herói/corpo de 8 ou mais (`sizeContrast` = "dramático"). Uma fonte display com personalidade, nunca Inter sozinha.
5. **Layout.** Ritmo de seções com contraste de tamanho: bloco gigante, bento denso (`bentoLayout`), faixa de números, prova em vídeo ou cena. Container queries para o componente decidir a própria forma; `100svh` no herói.
6. **Profundidade.** Camadas: malha de gradiente ao fundo, vidro com `backdrop-filter`, brilho colorido (`glow`), sombra em duas camadas, perspectiva 3D leve em cartões, grão sutil, paralaxe por `animation-timeline: view()`.
7. **Movimento.** Uma assinatura por página, no herói (900 a 1.800 ms). Interface responde em 90 a 320 ms. Mola em CSS por `linear()` (`node src/cli.mjs mola --tipo elastica`), entrada coreografada (`choreograph`), revelação por rolagem (`scrollRevealCss`), troca de página com View Transitions. Escada: CSS e nativo, Motion para mola e gesto, GSAP com ScrollTrigger quando cinco ou mais peças se amarram à rolagem.
8. **Auditoria que só sugere.** `node src/cli.mjs exuberancia pagina.html` dá pontuação de 0 a 100 em sete eixos de potência e aponta cara de IA nas sete dimensões (cor, tipografia, espaçamento, layout, componentes, decoração, conteúdo). Alvo: 80 ou mais. Aplique as sugestões; nada bloqueia a entrega.
9. **Crítica com print.** Capture 390 e 1440 px, compare com o briefing, acrescente uma ousadia e retire um enfeite, e só então entregue.

## Orientações de apoio

Leia o guia do assunto antes de construir: `orientacoes/03-identidade-tokens-css-moderno.md`, `07-movimento-assinatura-e-rolagem.md`, `08-midia-e-direcao-visual.md` (Stripe e Apple decisão por decisão), `09-graficos-e-paineis-densos.md`, `15-cenas-da-maquina.md`. Receitas prontas do curso em `receitas/curso/`.

## Proibido por padrão

Azul-violeta de fábrica (`#3b82f6`, `from-indigo-500 to-purple-500`), Inter sozinha, creme com terracota, quase-preto com verde-ácido, kit de cartões com o mesmo raio e a mesma sombra, eyebrow em caixa alta espaçada, ponto médio decorativo, seta no fim do botão, texto "Eleve/Desbloqueie/Transforme", herói centralizado com três cartões embaixo.
