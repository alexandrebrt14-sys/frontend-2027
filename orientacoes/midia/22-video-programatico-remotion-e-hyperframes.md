# Vídeo programático com Remotion e HyperFrames
Fonte: curso Vídeo com IA: Claude Code, Codex e ElevenLabs, capítulos 21 a 23 (24/10/2026), com apoio visual dos capítulos 19, 20, 26 e 28.

## Essência

Vídeo programático descreve o quadro como código: cada instante é o desenho de um componente, e o que muda de uma versão para outra entra como dado. O Remotion usa React e props tipadas; o HyperFrames usa uma página web comum (HTML, CSS e GSAP) com atributos `data-*` que dizem quando cada elemento entra e sai. Nos dois, o render é determinístico (a mesma entrada gera sempre o mesmo arquivo), porque um navegador sem interface desenha cada quadro e o FFmpeg monta o MP4. Isso libera séries inteiras de peças com a mesma direção de arte, sem sessão de edição por versão. A lente do repositório empurra a cena para o lado potente: tipografia em escala dramática, camadas com profundidade, gradientes, molas com assinatura, motion blur onde ele paga o custo e tokens de marca dirigindo cor, fonte e movimento.

## Regras de construção

### Modelo programado (Remotion)

1. Trate a composição como ficha técnica da peça: `id`, `component`, `width`, `height`, `fps` e `durationInFrames` (duração em quadros). Cartão de 5 s a 30 fps tem 150 quadros; a conta é segundos x fps.
2. Registre a mesma cena em dois formatos mudando só `width` e `height`: `Receita16x9` (1920x1080) e `Receita9x16` (1080x1920). Um componente, duas composições.
3. Faça toda medida de tipografia e margem proporcional à largura: `const base = width / 1080` e use `110 * base`, `44 * base`, `80 * base`. O mesmo componente atende 16:9, 9:16 e 1:1 sem reescrever números.
4. Declare as props com `type`, nunca `interface`: só um type alias satisfaz o `Record<string, unknown>` que o Remotion exige. Cada prop é um campo de formulário (título, unidade, até 5 tópicos, arquivo de fundo), e `defaultProps` alimenta a prévia; `--props` (texto JSON ou caminho de `.json`) sobrescreve no render.
5. Derive toda animação de `useCurrentFrame()`. `interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" })` faz a regra de três entre quadros; `spring({ frame, fps, config: { damping: 200 } })` faz a mola. Use `clamp` nos dois lados em entradas escalonadas.
6. Escalone listas por quadros: cada tópico entra 10 quadros depois do anterior (`inicio = 30 + i * 10`) e leva 8 quadros para aparecer, com deslocamento horizontal de -40 a 0 px junto da opacidade. Cinco tópicos entram nos quadros 30, 40, 50, 60 e 70.
7. Monte a cena em camadas de `AbsoluteFill`: fundo em `OffthreadVideo` (muted, `objectFit: "cover"`), um gradiente `linear-gradient(transparent 40%, rgba(0,0,0,0.85))` escurecendo a metade de baixo, e o bloco de texto por cima. `OffthreadVideo` extrai o quadro exato; a mídia vive em `public/` e entra por `staticFile()`.
8. Texto no 9:16 com 320 px de margem inferior e 80 px nas laterais, fora da interface do Reels e do TikTok. Selos e cantos ficam dentro da área segura de 10%.
9. Série a partir de dados: uma planilha com N linhas vira N renders do mesmo modelo, cada um com `--props` próprio. Troca-se o conteúdo da semana sem tocar no componente.
10. Fixe todos os pacotes `@remotion/*` na mesma versão exata (`--save-exact`, versão vigente conferida com `npm view remotion version`; 4.0.538 em 22/10/2026). Atualize num ramo, rerrenderize `Receita9x16` e passe pelo verificador antes de aceitar.
11. Prévia (Studio e `@remotion/player`) roda no navegador sem gerar arquivo e tem painel de props; o render gera o MP4. No Windows, Mac Intel e Linux antigo use `--color-space=bt709`, senão o `ffprobe` lê `yuvj420p` (faixa de cor errada).
12. `@remotion/captions` entrega legenda palavra a palavra com tempos por palavra; `parseVtt()` lê WebVTT. Desde 4.0.530 a duração em quadros é calculada antes do `playbackRate`, então confira a duração final no `ffprobe`.

### Cena como página web (HyperFrames)

13. A composição é um `index.html` com contrato de tempo. A raiz leva `data-composition-id`, `data-start="0"`, `data-width`, `data-height`, `data-duration` (segundos) e `data-fps`. Exemplo do curso: 1080x1920, 6 s, 30 fps.
14. Todo elemento com `data-start` vira clip e aparece e some na janela declarada (`data-start` mais `data-duration`). `data-track-index` define a faixa no Studio (o render não lê). Use `class="clip"` com `position: absolute; inset: 0` para camadas de tela cheia.
15. Uma única timeline GSAP, criada com `paused: true` e registrada em `window.__timelines["<id>"]`, com a chave igual ao `data-composition-id`. O motor avança até o instante exato de cada quadro, fotografa e segue: quadro pesado demora mais, nunca some.
16. Anime os filhos do clip (`h1`, `.sub`, `.item`), nunca o próprio `.clip`. Receita de entrada do curso: título `fromTo` y 60 e opacity 0 para y 0 e opacity 1, 0,6 s, `power3.out`, em t = 0,2 s; subtítulo em 0,6 s (0,4 s); itens com x de -40 a 0, 0,3 s, `stagger: 0.33`, a partir de 1,0 s.
17. Fonte de marca local em `assets/` com `@font-face` (fonte da rede pode não chegar no primeiro quadro). Fonte nomeada sem `@font-face` faz o lint reclamar (`font_family_without_font_face`).
18. Painel escuro `rgba(20, 10, 6, 0.86)` com `border-radius: 24px` e `padding: 40px 48px` atrás do texto sobre b-roll: o texto fica dono da cena sem depender do fundo. Título 110 px, subtítulo 44 px em dourado `#f5c16c`, itens 48 px, margem inferior de 320 px e laterais de 80 px.
19. Mídia: vídeo sem som leva `muted playsinline`; nunca `crossorigin` em mídia; todo `audio` precisa de `id` (sem ele o render sai mudo); `data-volume` define ganho fixo (0.1 = 10%).
20. Variáveis para lote: declare em `data-composition-variables` (JSON com `id`, `type`, `label`, `default`) e ligue com `data-var-text` e `data-var-src`. `render --batch rows.json --output "../../renders/{name}.mp4"` gera um MP4 por linha; `--batch-concurrency 1` e `--batch-fail-fast` evitam lote lento e erro escondido. Não misture `--batch` com `--variables`.
21. Ciclo de aprovação: `lint` (estrutura, mídia sem id, crossorigin, fonte), `check --snapshots` (roda o lint, abre o navegador, audita erros, layout, movimento e contraste e gera quadros anotados), `preview --background` (Studio em localhost:3002), olhar e ouvir, só então `render`. Passar no check não substitui o olho humano sobre a prévia.
22. Render em duas passagens: `--quality draft` para revisar no celular e `--quality delivery --fps 30 --workers 4` para entregar (cada worker abre um Chrome de cerca de 256 MB; teto de 24). `render --gpu` usa NVENC, VideoToolbox, AMF, VAAPI ou QSV e cai para a CPU sem erro. Não combine `--gpu` com `--format hls`; em H.265 confira `codec_tag_string` (`hvc1`).
23. Se o agente mexeu depois da aprovação, `npx hyperframes history` volta ao estado visto na prévia, sem git.
24. Motion blur do motor (desde 0.8.45): 16 a 64 amostras por quadro, obturador de 180 graus, vale também sobre vídeo desde 0.8.140. Custo de cerca de 600 ms por quadro 1080p a 16 amostras. Versão potente: ligue só na peça que cruza a tela rápido (título que corta o quadro) e nunca junto do componente `motion-blur` do catálogo (desfoca duas vezes). HDR e transição com shader recusam o efeito.
25. Antes de escrever animação à mão, procure no registry (cerca de 400 blocos e componentes): `catalog --type block --tag social`, `catalog --query "lower third"`, depois `add <nome>`. Lower thirds, cartões e transições prontas entram como bloco.
26. Peça em 4K vertical ou com fundo transparente (MOV e WebM) sai pronta nos presets de nuvem do HyperFrames (`cloud render --resolution 4k`). Cada composição serve a uma família de layouts: se uma linha pede layout que a composição não tem, crie outra composição em vez de enfiar condições na mesma.

### Escolha do motor por peça

27. Remotion quando o projeto já é React, quando o player do site recebe props do app (`@remotion/player`) ou quando a equipe domina TypeScript. HyperFrames quando a entrega é só o MP4, o agente escreve a maior parte, o registry cobre blocos e a peça pede prévia aprovada antes do render. Elemento `<hyperframes-player>` (`@hyperframes/player`) toca e busca a composição em qualquer página. Existe a skill `/remotion-to-hyperframes`; o caminho inverso não tem skill.

### Receitas de produção (skills no Claude Code)

28. Uma skill é uma receita guardada em `SKILL.md` que o agente carrega quando chamada. Ela padroniza o visual: três sessões sem skill produzem três aberturas com ritmos e posições de legenda diferentes; com a skill e uma ficha de edição, as sessões entregam a mesma abertura de 12 segundos.
29. Skill de projeto em `.claude/skills/<nome>/SKILL.md`; pessoal em `~/.claude/skills/<nome>/SKILL.md` (comando `/nome`); dentro de plugin, com prefixo (`/hyperframes:hyperframes`, `/remotion:remotion-create`). Plugin novo só aparece em sessão nova ou após `/reload-plugins`; pasta `skills/` nova pede `/reload-skills`.
30. Instalação: HyperFrames `claude plugin install hyperframes --marketplace heygen-com/hyperframes` (21 skills, entre elas `hyperframes`, `general-video`, `media-use`) ou, sem plugin, `npx skills add heygen-com/hyperframes --all`. Remotion `claude plugin install remotion --marketplace remotion-dev/claude-code-plugin` ou `npx remotion skills add` dentro do projeto (12 skills em `.agents/skills`, com link em `.claude/skills`).
31. A skill `hyperframes` é a porta de entrada: lê o `CLAUDE.md`, pergunta, escolhe o fluxo e valida antes de qualquer render. O render só começa por pedido explícito (comando `/render-final` com `disable-model-invocation: true`).
32. Escreva o estilo da empresa como ficha de edição com medidas em vez de adjetivos: ritmo de corte, posição e linhas da legenda, nível da trilha, uso de tela real. Exemplo do curso: um plano novo a cada 3 a 5 s e nenhum acima de 8 s; legenda em no máximo 2 linhas no terço inferior sem cobrir o rosto; trilha abaixo da fala; página ou documento citado entra como captura real. Cada ficha leva "bom para" e "quando não usar"; grave só depois de um vídeo aprovado.
33. Revise o visual sempre sobre quadros extraídos (o Claude não recebe vídeo): `-vf "fps=0.5,scale=960:-2"` gera 1 quadro a cada 2 s com 960 px de largura (cerca de 45 quadros em 90 s); `select='gt(scene,0.3)'` guarda só as trocas de cena acima de 30%.

### Tokens de marca aplicados ao vídeo

34. Defina a marca uma vez e injete na cena: cor de fundo, cor de destaque, fonte, raio, espaçamento e curvas. No Remotion, um objeto `tokens` importado pelo componente (cores em OKLCH convertidas para hex no render, fonte via `@remotion/fonts`); no HyperFrames, variáveis CSS na `:root` do `index.html` e fonte em `assets/` com `@font-face`. Paleta do curso como ponto de partida: fundo `#1b0f0a`, destaque dourado `#f5c16c`, texto `#fff`, painel `rgba(20,10,6,0.86)`.
35. Ligue tokens também à coreografia: um único conjunto de durações (0,3 s, 0,4 s, 0,6 s), uma mola (`damping: 200`) e um `stagger` (0,33 s ou 10 quadros) por marca. A assinatura de movimento é o que torna reconhecível a série de 12 versões.
36. Lente exuberante sobre a receita do curso: escala display no título (110 px a 1080 de largura, subindo para mais de 160 px quando o texto tem 3 palavras), gradiente em malha ou glow dourado atrás do selo, camadas com paralaxe entre b-roll, painel e texto, e motion blur só no gesto principal. O painel escuro do curso é piso de legibilidade, não teto de ambição.

## Especificações

| Item | Valor |
|---|---|
| Formatos | 1920x1080 (16:9), 1080x1920 (9:16) |
| FPS | 30 (29,97 reprova no verificador do curso) |
| Cartão Remotion | 150 quadros a 30 fps (5 s) |
| Cartão HyperFrames | 6 s, 180 quadros a 30 fps |
| Abertura de comunicado | 12 s, três cenas de 4 s |
| Área segura | 10% nas bordas; 320 px embaixo e 80 px laterais no 9:16 |
| Título / subtítulo / item | 110 / 44 / 48 px (a 1080 de largura) |
| Entrada do título | 0,6 s, `power3.out`, y 60 para 0 |
| Entrada dos itens | 0,3 s cada, escalonamento de 0,33 s (ou 10 quadros) |
| Codec | H.264, `yuv420p`, CRF 20, AAC 192k, `+faststart`, `--color-space=bt709` no Remotion |
| Render HyperFrames | `draft` para revisão, `delivery` com 4 workers (teto 24) |
| Motion blur | 16 a 64 amostras, obturador de 180 graus |
| Registry | cerca de 400 blocos e componentes |
| Revisão por quadros | 1 a cada 2 s, 960 px de largura |
| Versões do curso | Remotion 4.0.538, HyperFrames 0.8.193, GSAP 3.14.2 (24/10/2026) |

| Critério | Remotion | HyperFrames |
|---|---|---|
| Linguagem | React e TSX, props tipadas | HTML, CSS, GSAP e `data-*` |
| Prévia | Studio com painel de props | `lint`, `check --snapshots`, `preview` |
| Lote | um render por conjunto de props, em script | `render --batch` nativo |
| Peças prontas | 12 skills, `@remotion/captions` | 21 skills e registry de cerca de 400 blocos |
| Player no site | `@remotion/player` | `<hyperframes-player>` |

## Receitas

O código literal está em `receitas/midia/video-codigos.md`: projeto Remotion em branco, componente `Receita` (b-roll, gradiente, mola e tópicos escalonados), `Root.tsx` com as duas composições, render local com `--props`, `index.html` HyperFrames de 6 s com variáveis e timeline pausada, ciclo `check`/`preview`/`render`, lote com `rows.json` e render por GPU. Trecho-chave de cada motor:

```tsx
const escala = spring({ frame, fps, config: { damping: 200 } });
const opacidade = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });
const base = width / 1080; // a mesma peça serve ao 16:9 e ao 9:16
```

```html
<div id="root" data-composition-id="corte" data-start="0"
     data-width="1080" data-height="1920" data-duration="6" data-fps="30">
<script>
  const tl = gsap.timeline({ paused: true });
  tl.fromTo("#titulo", { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 0.2)
    .fromTo(".item", { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, stagger: 0.33 }, 1.0);
  window.__timelines["corte"] = tl;
</script>
```

## Prompts prontos

Adaptados à lente exuberante; cada um termina na prévia, sem render automático.

1. Remotion, selo animado: "O projeto Remotion tem as composições Receita16x9 e Receita9x16 em src/Root.tsx e o componente src/Receita.tsx (props titulo, cidade, ingredientes, broll). Adicione a prop opcional prazo (string) exibida num selo no canto superior esquerdo, dentro da área segura de 10%, com gradiente dourado e brilho suave, entrando com spring() a partir do quadro 20 e ficando até o fim. Declare as props com type. Não altere dimensões, fps nem duração (150 quadros a 30 fps). Mostre o diff e espere minha aprovação. Depois renderize Receita9x16 com --codec=h264 --color-space=bt709 e extraia quadros em 1 a cada 2 s para revisão."
2. HyperFrames, cartão vertical: "Use a skill /hyperframes. Monte um vídeo de 6 segundos, 1080x1920. Título entrando de baixo com GSAP (0,6 s, power3.out), linha secundária em dourado e cinco tópicos entrando um a um a cada 0,33 s a partir de 1 s sobre um painel escuro translúcido com raio de 24 px, b-roll mudo ao fundo com object-fit cover, 320 px de margem inferior e 80 px laterais. Fonte local em assets/ com @font-face. Declare titulo, broll e voz em data-composition-variables. Antes de escrever à mão, procure um lower third com catalog. Rode check --snapshots, abra o preview com --background e pare para eu aprovar. Depois renderize primeiro com --quality draft."
3. Abertura padrão em skill: "/hyperframes:hyperframes Leia o CLAUDE.md antes de tudo. Quero uma abertura de 12 segundos, 1080x1920, 30 fps, em três cenas de quatro segundos: título, três tópicos em cartões (O que muda, A partir de quando, Com quem falar) e a chamada final. Só tipografia e formas locais. Diga qual fluxo da skill escolheu e por quê, rode a validação, abra o preview e pare."
4. Ficha de edição: "Escreva a ficha de edição do modelo de fala em 16:9 com 'bom para', 'quando não usar' e medidas conferíveis num quadro: ritmo de corte, linhas e posição da legenda, nível da trilha, uso de tela real. Troque cada adjetivo por número ou regra."
5. Cena de b-roll em cinco partes (cap. 28): SHOT (plano, lente, proporção), CAMERA (movimento), LIGHT (luz), ACTION (ação), AUDIO. Exemplo: "SHOT: Close-up, 50mm, vertical 9:16. CAMERA: slow push-in. LIGHT: soft window light from the left. ACTION: a hand turns the page of a printed plan on a light-oak office table. No on-screen text."

## Anti-padrões

1. Gravar a tela do navegador com a animação rodando: o navegador descarta quadros pesados e o tropeço vai para o arquivo. Use render determinístico.
2. Declarar props com `interface` no Remotion, ou misturar versões de pacotes `@remotion/*`.
3. Fonte carregada da rede, vídeo de fundo fora de `public/` (fundo preto), `audio` sem `id` (render mudo), `crossorigin` em mídia.
4. Animar o próprio `.clip` em vez dos filhos; chave de `window.__timelines` diferente do `data-composition-id`.
5. Ligar o motion blur do motor e o componente `motion-blur` na mesma peça (imagem desfocada duas vezes, vira borrão) ou ligá-lo em tudo (600 ms extras por quadro).
6. Texto no 9:16 dentro da faixa da interface do Reels (abaixo de 320 px) ou fora da área segura de 10%.
7. Título branco direto sobre b-roll claro sem gradiente ou painel atrás.
8. Condicionais de layout dentro de uma composição única em vez de uma composição por layout.
9. Escrever animação à mão quando o registry já tem o bloco (lower third, cartão, transição).
10. Ficha de estilo com adjetivos ("dinâmico", "limpo") em vez de medidas.
11. Renderizar a entrega porque o `check` passou, sem ver a prévia.
12. Tratar 29,97 fps como 30: a legenda desliza cerca de 0,06 s por minuto.

## Referências

- https://www.remotion.dev/docs/ai/claude-code
- https://www.remotion.dev/docs/ai/coding-agents
- https://www.remotion.dev/docs/ai/skills
- https://www.remotion.dev/docs/ai/claude-code-plugin
- https://www.remotion.dev/docs/cli/render
- https://www.remotion.dev/docs/cli/skills
- https://www.remotion.dev/docs/player/player
- https://www.remotion.dev/docs/lambda/cost-example
- https://www.remotion.dev/docs/lambda/limits
- https://github.com/remotion-dev/remotion/releases
- https://github.com/heygen-com/hyperframes
- https://github.com/heygen-com/hyperframes/releases
- https://github.com/heygen-com/hyperframes/releases/tag/v0.8.45
- https://github.com/heygen-com/hyperframes/releases/tag/v0.8.145
- https://hyperframes.heygen.com/quickstart
- https://hyperframes.heygen.com/guides/rendering
- https://hyperframes.heygen.com/guides/4k-rendering
- https://hyperframes.heygen.com/guides/skills
- https://hyperframes.heygen.com/guides/plugins
- https://hyperframes.heygen.com/packages/cli
- https://hyperframes.heygen.com/packages/player
- https://hyperframes.heygen.com/deploy/cloud
- https://hyperframes.heygen.com/studio-app
- https://hyperframes.heygen.com/changelog
- https://code.claude.com/docs/en/skills
- https://code.claude.com/docs/en/plugins
- https://code.claude.com/docs/en/whats-new
- https://github.com/browser-use/video-use
