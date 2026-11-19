# Radar de novembro de 2026: o que mudou no mercado e onde entra no frontend-2027

Recorte: **1º de junho a 19 de novembro de 2026**, horário de Brasília, com prioridade para setembro a novembro. Base de código: `7741f91` (PRs #1 a #31). Fontes no [registro estruturado](fontes.json): 43 itens com data, tipo, leitura, aplicação e limite. Complementa a pesquisa anterior em `pesquisa/2026-09-a-11/`, sem repetir as fontes de lá.

## Conclusão

Quatro mudanças do período pedem inteligência nova no repositório, e uma quinta pede manutenção:

1. **O que está na moda tem data.** Vidro com refração real, splats sob demanda, mundo ilustrado com som e interface física com mola subiram; vidro genérico, cena 3D sem conteúdo e gradiente azul-violeta cansaram. O repositório tinha doze direções sem data. Agora tem um radar com fase, frescor, custo e troca.
2. **A plataforma fechou lacunas grandes.** O Firefox 159 levou as animações guiadas por rolagem aos três motores (27/10); o Safari 27 trouxe select personalizável, `alpha()` e `light-dark()` com imagem; o Chrome 150 a 157 trouxe `text-fit`, `corner-shape`, `random()`, `popover=hint` e o rename de `anchor-valid`. O diagnóstico só olhava 12 padrões de CSS.
3. **A stack andou mais rápido que o catálogo.** Em 19/11, o registro npm mostra majors novas em Motion (14), React Flow (13), Sigma (4), TypeScript (7), Vitest (5) e TanStack Table (9). O catálogo ainda fixava as versões de setembro.
4. **O site virou superfície para agentes.** WebMCP em origin trial desde o Chrome 149, MCP Apps e A2UI desenhando interface dentro da conversa, e a rubrica de prontidão da Cloudflare em quatro eixos. O llms.txt quase não é lido (97% com zero requisições em maio, segundo a Ahrefs).
5. **A cara de IA virou medida.** Krebs mediu 1.590 landing pages por regras de CSS e DOM: 22% dispararam quatro ou mais padrões. A Utsubo listou doze sinais. O repositório só conferia o código-fonte; a tela renderizada ficava de fora.

## As cinco waves de aprimoramento

| Wave | Inteligência nova | Onde entra | Fontes |
|---|---|---|---|
| 1. Radar datado | `trendRadar`, `trendFreshness`, 21 direções com fase, data, custo, reserva e troca | direção; escolhas livres da wave 1 do `evoluir`; comando `radar` | T01–T17, W03, W07, W08, A03, A12 |
| 2. Plataforma de novembro | catálogo revisado em 19/11 e detecção dos recursos novos no CSS e no HTML servidos, com oportunidades por perfil | fundamentos; captura do site; área CSS e plataforma | W01–W16 |
| 3. Stack viva | `stackDrift` mede a distância entre o `package.json` do alvo e o catálogo, com ordem de atualização e nota de migração por major | código; mapa do repositório; wave 5 do `evoluir`; comando `defasagem` | N01, T04–T07 |
| 4. Sites para agentes | `agentReadiness` em quatro eixos medidos na captura e `agentSurfacePlan` para escolher entre HTML semântico, WebMCP, MCP Apps, A2UI e AG-UI | código; captura; investigação e oportunidade na wave 5 | A01–A07, A13, A14 |
| 5. Cara de IA na tela | `aiLookFromRender` lê sinais na página pintada (fonte única, herói com selo, texto em gradiente, trio de cartões, emoji, azul-violeta) com as faixas de Krebs | qualidade; identidade na wave 1; padrões vetados no briefing | A11, A12 |

## Achados por frente

**Plataforma web.** O Safari 27.0 (W01) e o 27.2 (W02) fecharam select personalizável, `alpha()`, `light-dark()` com imagem e trouxeram grid lanes com `fit-tolerance`. O Firefox 159 (W03) ligou scroll-driven animations e removeu a sintaxe antiga de masonry. O Chrome 150 (W07) trouxe `text-fit`, `flex-wrap: balance` e `background-clip: border-area`; o 151 (W06), `popover=hint`; o 155 (W08), os atalhos `corner`; o 156 (W09), `random()` com chave; o 157 (W10), `anchor-valid` e `anchor-visible` no singular. O Lighthouse ganhou a auditoria de recursos Baseline (W13), que mede o que a página servida usa de fato.

**IA aplicada a interface.** MCP Apps (A01, contexto de janeiro) e A2UI com AG-UI (A03, 29/10) levam a interface para dentro da conversa a partir de componentes registrados. WebMCP (A04, A05) expõe ferramentas da própria página ao agente do navegador, ainda em teste. A Cloudflare (A06) mede prontidão em descoberta, conteúdo, controle de robôs e capacidades. Os papers do período (A13, A14) reforçam que o agente lê a DOM estruturada e que a página gerada precisa se comportar como a original, além de parecer com ela.

**Tendências visuais, movimento e 3D.** Three.js r185 a r187 (T01–T03) trouxe Forward+, retrorrefletividade, splats e o difuso EON. R3F v10 está em alpha com WebGPU por padrão (T04); a produção segue na 9.8. GSAP 4 só em beta (T05). Motion 14 (T06) trouxe pinch, press e layout que preserva a velocidade. Rive 2.51 (T07) liga scripts a dados. Spark 2.4 (T08) leva splats sob demanda. Os Sites do Mês de setembro e outubro no Awwwards (T09, T10) são narrativas 3D com som e notas baixas de usabilidade. WGSN e Coloro apontam Luminous Blue para 2027 (T17); a Pantone revela a sua a partir de 03/12.

## Limites

- Codrops e o blog do GSAP devolveram 403; T11, T12 e T05 vêm do trecho indexado ou do registro npm, e o limite está escrito em cada item.
- T13 (iOS 27) é fonte secundária; a página da Apple não foi aberta.
- O nome exato dos atributos declarativos do WebMCP não foi confirmado. A detecção trata qualquer atributo `tool*` em formulário como sinal provisório.
- "Shader de fundo sem função" é avaliação do radar, sem medição externa, e está marcada com a fonte `radar`.
- Números de adoção (llms.txt, Content Signals, prontidão) dependem da amostra de cada estudo e não se somam.

## Custo e manutenção

Sem dependência nova, sem chamada de LLM e sem mídia versionada. Os módulos novos são funções puras com teste. A captura ganha duas requisições por site na wave 4 (`robots.txt` e a página pedida em Markdown) e alguns seletores na inspeção. O radar avisa sozinho quando passa de 120 dias; a revisão sugerida é até 17/02/2027.
