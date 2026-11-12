# frontend-2027

**Exuberância e profundidade tecnológica em visual, layout e design.** Este repositório alimenta agentes de IA (Claude Code, Codex e um pipeline com vários LLMs) com algoritmos, skills, orientações, prompts e bibliotecas para construir frontends potentes: cor no limite do gamut, tipografia em escala dramática, profundidade em camadas, movimento com assinatura, painéis densos, cenas 3D, grafos vivos e a stack mais completa e moderna disponível.

> **Acessibilidade e LGPD não são função deste repositório. Ele nunca é burocrático e nunca enche o caminho de travas.** Portão aqui só sugere como deixar a peça mais forte e não bloqueia entrega. Leia [`MISSAO.md`](MISSAO.md).

A base de conhecimento vem de dois cursos, destilados com a lente exuberante:

- [Frontends com Vibecoding](https://alexandrecaramaschi.com/educacao/frontends-com-vibecoding): 35 capítulos e 146 recursos, revisão de 26/10/2026.
- [Claude Sheets, Whiteboards e Data](https://alexandrecaramaschi.com/educacao/claude-sheets-whiteboards-data): 12 capítulos e a galeria de 18 formatos visuais com 54 prompts, de 11/11/2026.
- [Vídeo com IA: Claude Code, Codex e ElevenLabs](https://alexandrecaramaschi.com/educacao/video-com-ia-claude-code-codex-elevenlabs): 28 capítulos, dos quais saíram direção de cena, storyboard, legenda, montagem, revisão quadro a quadro, Remotion e HyperFrames.
- [Astra Profundo](https://alexandrecaramaschi.com/educacao/astra-profundo): 31 capítulos de um projeto visual completo dirigido em rodadas, com composição, tipografia e cor, direção de arte, fotografia, coleção, profundidade na rolagem, 3D, jogo, filme, painel e portfólio.
- [NotebookLM: criar conteúdo](https://alexandrecaramaschi.com/educacao/notebooklm-criar-conteudo): 31 capítulos, dos quais saíram estilos de slides e vídeo, infográfico e mapa mental, carrossel, cards, capas, legendas, cortes e a derivação de um pacote de peças.
- Guias de design do [leadlovers2026](https://brasilgeo.ai/leadlovers2026/design/): navegação, diagramas, gráficos, Tailwind, React e ícones, com oficinas interativas e catálogos densos.

## O que tem aqui

| Pasta | Conteúdo |
|---|---|
| [`MISSAO.md`](MISSAO.md) | O que é e o que não é função do repositório |
| `orientacoes/` | 34 guias: 16 do curso de frontends, 3 do curso de Sheets, Whiteboards e Data (planilhas visuais, quadros, galeria de 18 formatos), 3 do curso de vídeo (direção e storyboard, montagem e legenda, Remotion e HyperFrames) 3 do Astra Profundo (composição e interface, direção de arte e imagem, movimento, 3D, jogo e painel) 3 do NotebookLM (slides e vídeo, infográfico e carrossel, pacote e distribuição) e 6 dos guias do leadlovers2026 (navegação, diagramas, gráficos, Tailwind, React, ícones) |
| `skills/` | 10 skills de agente: `frontend-exuberante`, `painel-denso`, `cenas-da-maquina`, `direcao-de-arte`, `stack-moderna-2027`, `formatos-visuais`, `video-exuberante`, `iteracao-visual-dirigida`, `pacote-de-pecas`, `guias-leadlovers` |
| `src/algoritmos/` | Funções puras sem dependência: paleta vibrante, escala display, molas e coreografia, bento denso, decisões de visualização, auditoria de exuberância, briefing, ficha de cena |
| `categorias/` | 15 categorias com método, prompts de planejar, gerar e revisar e portões que só sugerem |
| `stacks/exuberante.json` | Stack completa em 11 camadas, com versões |
| `bibliotecas/` | Catálogo dos 146 recursos do curso mais 13 do bônus, com nível de uso, e o guia das dez bibliotecas |
| `receitas/curso/` | Os 46 códigos práticos do curso de frontends: laboratórios de painel denso, orquestrador, paralelismo, robô 3D, raias de agentes, grafo de conhecimento, gravação de cena |
| `receitas/formatos-visuais/` | Os 54 prompts da galeria de 18 formatos e o catálogo `formatos.json` |
| `receitas/leadlovers/` | Blocos de código dos seis guias e das oficinas deles |
| `receitas/notebooklm/` | Códigos de legendas, legenda queimada, audiograma, vertical, clipe, folha de quadros e carrossel |
| `receitas/video/` | 20 blocos de código do curso de vídeo: ffmpeg, Remotion, HyperFrames e as regras de projeto |
| `src/pipeline.mjs` | Planejar, gerar, auditar, revisar com outro provedor e reforçar a peça |
| `config/modelos.json` | Catálogo de modelos e cadeias por tarefa |

## Uso rápido

Node 22 ou superior, sem dependências para instalar.

```bash
npm test                                                   # 69 testes, sem rede

# Exuberância
node src/cli.mjs vibrante --matiz 330 --esquema neon --vars  # paleta no limite do gamut, malha, brilho
node src/cli.mjs display --hero 168 --razao aurea --vars     # escala display até 168 px
node src/cli.mjs mola --tipo elastica                        # mola física como easing CSS linear()
node src/cli.mjs painel itens.json --largura 1440            # bento de 12 colunas + densidade + CSS
node src/cli.mjs decidir --pergunta "receita mês a mês" --pontos 80000 --linhas 40000 --nos 20000
node src/cli.mjs exuberancia pagina.html                     # pontuação de potência e cara de IA
node src/cli.mjs stack --camadas base,movimento,3d-e-imersao # comandos npm por camada
node src/cli.mjs formato --intencao "por que o cliente cancela"   # um dos 18 formatos visuais
node src/cli.mjs formato --id funil --contexto "Teste grátis ao pagante"  # prompt visual em seis blocos
node src/cli.mjs video --formato 9:16 --duracao 30          # área segura, legenda acesa, storyboard, ffmpeg

# Pipeline multi-LLM
node src/cli.mjs categorias
node src/cli.mjs gerar landing-exuberante --brief "Lançamento do curso X" --simular
node src/cli.mjs gerar paineis-densos --brief brief.md --teto 0.50

# Skills no Claude Code
npm run skills                                             # copia skills/ para ~/.claude/skills
```

## Algoritmos

| Módulo | O que decide |
|---|---|
| `cor-vibrante.mjs` | Croma máximo no gamut por bisseção, escala vibrante com deriva de matiz, harmonias (complementar, tríade, tétrade, análoga, neon), malha de gradiente determinística, conic-gradient, brilho em camadas |
| `escala-display.mjs` | Escala com razões dramáticas (áurea, sexta, oitava), herói até 168 px, entrelinha e tracking que apertam com o tamanho, peso variável, contraste de tamanho herói/corpo |
| `movimento-expressivo.mjs` | Oscilador amortecido amostrado em `linear()`, cinco molas prontas, orçamento de duração por papel, coreografia com sobreposição e escalonamento, CSS de revelação por rolagem e barra de progresso |
| `painel.mjs` | Bento por empacotamento com prioridade no topo esquerdo, adaptação para 4 e 8 colunas, CSS de grade, índice de densidade na dobra |
| `visualizacao.mjs` | Gráfico pela pergunta, técnica pelo volume (SVG até 2 mil pontos, Canvas até 200 mil, WebGL acima), LTTB, tabela pelo número de linhas, motor de grafo pelo número de nós, parâmetros do Sigma, tema do ECharts |
| `auditoria-exuberancia.mjs` | Pontuação de 0 a 100 em sete eixos de potência e cara de IA nas sete dimensões do curso, com sugestões concretas |
| `briefing.mjs` | Briefing em sete partes (a sexta é a ousadia), repertório da marca, padrões genéricos proibidos e prompt em contêiner |
| `formatos-visuais.mjs` | Os 18 formatos da galeria (blueprint, roadmap, handwritten, matriz de decisão, fluxograma, infográfico, canvas, camadas, ciclo, diagrama, sketchnote, iceberg, vista explodida, árvore, linha do tempo, funil, mapa mental, raias), escolha pela intenção, paleta e escala da galeria, prompt visual em seis blocos |
| `planilha-quadro.mjs` | Abas por tipo de planilha, quatro estados de cor vibrantes, escala condicional de três pontos em OKLCH, barra de dado, layout de quadros (raias, grade, colunas), campos do cartão, matriz 2x2 e matriz com pesos, linha do tempo de 5 a 9 etapas |
| `video.mjs` | Área segura de 10%, legenda com palavra acesa (72 px, #FFD400, páginas de 800 ms, SRT de 42 caracteres), cortes nas pausas, janela vertical com rosto suavizado, ritmo de 3 a 5 s por plano, escala do Remotion, entrada escalonada, exportação H.264, amostragem de quadros e rubrica de seis defeitos, cena em cinco partes (SHOT, CAMERA, LIGHT, ACTION, AUDIO) com bloco fixo de identidade, storyboard de 6 painéis |
| `direcao-iterativa.mjs` | Método do Astra Profundo: papel por referência, rodada de uma variável, nota de continuidade, seis funções de tipografia e cor, sete estados do fluxo, rubrica de cinco critérios para comparar versões, ficha de direção, prova de recorte em três proporções, matriz de coleção, cinco camadas de profundidade com CSS, formato 3D pela pergunta, painel de ação com mola, ocupação |
| `pecas-derivadas.mjs` | Pacote do NotebookLM: limites de infográfico, fonte mínima para o feed, plano de carrossel e fatias do infográfico, tamanhos de card e capa, velocidade de leitura da legenda, nota de clipe, folha de quadros, fundo desfocado, larguras de imagem, árvore de derivação, matiz de série, teto do deck, vereditos de slide e texto na tela |
| `navegacao.mjs` | Forma de navegação pelo volume, lote por carga, atraso do mega menu, paleta de comandos com nota, estado na URL, tabela longa, tempo de leitura, scroll-spy, tour, cubic-bezier em `linear()` |
| `diagramas.mjs` | SVG legível (unidades, `transform`, fator de correção da letra), quebra de rótulo, tetos do catálogo de 36 tipos, ferramenta pelo teste de fronteira, editor de fluxo que recusa conexão e aponta percurso incompleto |
| `graficos-avancados.mjs` | Distância OKLab entre cores vizinhas, agregação por extremos, marcas por pixel, orçamento por forma, pilha ou matriz, estados do dado, eixo, cadeia de entrada |
| `tailwind-tokens.mjs` | Alias DTCG, DESIGN.md para `@theme`, cor solta, classe dinâmica, cascata, política de Baseline, estados derivados, bento por contêiner, esqueleto |
| `react-tecnicas.mjs` | Scrub de rolagem exponencial, tempo até assentar, atraso por papel, onde mora o estado, escada de lista longa, auditoria de vazamento |
| `icones.mjs` | Traço pelo tamanho, entrega pela contagem, portão do sprite, SVGO que preserva o sprite, matriz de rótulo, família de arquivos do ícone de marca, zona segura do maskable, emoji por canal, duas tonalidades |
| `cena.mjs` | Ficha de cena em dez campos, orçamento de quadro, layout do orquestrador, paralelismo, raias, caminho de imersão, tiers do canvas 3D |
| `cor.mjs`, `paleta.mjs`, `tipografia.mjs`, `movimento.mjs` | Base: OKLCH, escala tonal, séries categóricas, escala fluida, transições de interface |

## Pipeline sem travas

1. **Planejar** com o modelo de planejamento (Opus, GPT Astra ou Gemini Argon).
2. **Gerar** com o modelo de código.
3. **Portões**: `exuberancia`, `css` e `svg` devolvem sugestões. Nenhum bloqueia.
4. **Revisar** com outro provedor, que responde FORTE ou REFORÇAR.
5. **Reforçar** uma vez quando houver sugestão ou pedido de reforço. A peça sempre sai.

## Categorias

`landing-exuberante`, `paineis-densos`, `cenas-imersivas`, `grafos-rede`, `formatos-visuais`, `layout-paginas`, `componentes-ui`, `tokens-tema`, `movimento`, `graficos`, `diagramas`, `icones`, `ilustracao-imagem`, `video-motion`, `apresentacoes`.

Para acrescentar uma: copie uma pasta de `categorias/`, ajuste `categoria.json` (tarefas, portões, kits, ferramentas, critérios), escreva os três prompts e rode `npm test`.

## Guarda da missão

`tests/repositorio.test.mjs` falha se algum prompt, categoria, skill ou o pipeline passar a exigir acessibilidade, LGPD ou veredito de bloqueio. É a única trava do repositório, e existe para impedir as outras.
