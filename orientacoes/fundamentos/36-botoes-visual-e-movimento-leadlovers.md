# Botões do leadlovers2026: cor, tokens, forma, movimento e tendências
Fonte: guia Botões do leadlovers2026, brasilgeo.ai/leadlovers2026/design/botoes/ (2026).

Complementa `03-identidade-tokens-css-moderno.md` (identidade, OKLCH, camadas, Baseline) e `07-movimento-assinatura-e-rolagem.md`. Aqui entra o que o guia de botões acrescenta no visual: a cadeia de tokens do componente, os estados derivados no próprio CSS, o raio por tamanho, o squircle, a pressão e os tempos de cada gesto, o vidro, o Material 3 Expressive, o botão de IA, o gradiente vivo, o desenho de catorze sistemas de design e o que a pesquisa mede sobre botão e conversão. A anatomia, os estados, os tamanhos e o catálogo do botão como componente ficam no domínio `layout`. Blocos de código literais ficam em `receitas/fundamentos/botoes-visual-leadlovers.md`.

## Essência

O botão ganha personalidade em quatro decisões visuais: a cor de marca com os estados derivados dela, o raio do canto, o gesto de pressão e a superfície (opaca, de vidro ou de gradiente). Cada decisão vira token com nome de função e se resolve no próprio CSS: `contrast-color()` escolhe branco ou preto para o rótulo, `light-dark()` entrega o valor do tema, `color-mix()` e a cor relativa em OKLCH geram hover e pressionado a partir de uma só cor. A forma passa o tom antes de qualquer leitura (2 px soa sério, 8 a 12 px neutro, pílula amigável) e o movimento confirma o toque em 80 a 120 ms, animando só `transform` e `opacity`. A tendência de 2026 pede vidro, formas que mudam ao pressionar e brilho de IA; todas entram melhor com reserva opaca e com um só destaque por tela. A pesquisa de conversão pede cautela: a maior parte dos números que circulam mediu clique, mudou várias coisas ao mesmo tempo ou não publicou amostra.

## Regras de construção

### Cor que se calcula

1. Declare `color-scheme: light dark` no `:root` antes de usar `light-dark(claro, escuro)`. Sem a declaração a função não escolhe o tema.
2. Escolha o rótulo com `contrast-color(var(--botao-fundo))`, que devolve branco ou preto, o que separar mais do fundo (Baseline desde 10/04/2026: Chrome 147, Safari 26, Firefox 146). Envolva em `@supports not (color: contrast-color(red))` e declare o token de reserva `light-dark(white, var(--cinza-900))`.
3. Meça o par final no botão desenhado. `contrast-color()` escolhe só entre branco e preto e num fundo de luminosidade média nenhum dos dois separa bem: o azul `#3b82f6` com branco dá 3,68:1 e o rosa de marca fica em 4,0:1 com branco e 4,2:1 com quase preto. A saída é escurecer a marca só no botão, no mesmo matiz, até a razão chegar a 4,5:1 com o rótulo.
4. Derive o hover com `color-mix(in oklab, var(--marca) 86%, black)` no tema claro e com 86% de branco no escuro. Derive o pressionado com 74% de preto no claro e 72% de branco no escuro, ou com cor relativa: `oklch(from var(--marca) calc(l - .1) c h)`. Baixar 0,1 em `l` escurece de forma parecida em qualquer matiz.
5. Num único `:root`, o sinal do escurecimento troca com o tema: `color-mix(in oklab, var(--marca) 86%, light-dark(black, white))`. Um token por estado, nunca um hex novo.
6. Desabilitado ganha cores próprias, `color-mix(in oklab, var(--marca) 40%, var(--pagina))` no fundo e rótulo a 62% de tinta sobre a superfície. Evite `opacity` no botão inteiro, que apaga o rótulo junto com o fundo.
7. Sobre foto, vídeo ou mapa, escolha a cor do botão contra o fundo mais claro e o mais escuro que podem passar por trás, e use o primário claro com vidro escuro quando a cena for escura.

### Os três contrastes como relação de destaque

8. Todo botão tem três relações visuais e cada uma pede uma folga própria: rótulo contra o fundo do botão (referência do guia, 4,5:1), forma contra a página (3:1, decisiva no botão fantasma, que depende inteiro da borda) e anel de foco contra o entorno (3:1). Quem cuida só do rótulo deixa a forma e o anel sem peso.
9. No botão fantasma a borda carrega a forma: dê a ela `--botao-borda` na tinta do texto, 1 a 2 px, e engrosse no hover (de 1 para 2 px).
10. Anel duplo para o foco: cor de marca por dentro e halo na cor da página por fora, para que o anel apareça sobre qualquer fundo (`outline: 3px solid var(--botao-foco); outline-offset: 3px`).

### Tokens em três camadas

11. Primitivo (`--azul-600`, a tinta) alimenta o semântico (`--marca`, o papel), que alimenta o componente (`--botao-fundo`, o uso). Trocar a marca é mudar uma linha na camada semântica; os botões acompanham.
12. Os oito tokens de componente: `--botao-fundo`, `--botao-texto`, `--botao-borda`, `--botao-hover`, `--botao-pressionado`, `--botao-foco`, `--botao-desabilitado`, `--botao-perigo`. As variantes (secundário, fantasma, destrutivo) só reapontam esses oito.
13. Uma regra de cascata: coloque tokens em `@layer tokens`, para o componente vencer sem `!important`.
14. Extensão exuberante: junte à camada de componente os tokens de superfície (`--botao-vidro-fundo`, `--botao-vidro-linha`, `--botao-brilho-a`, `--botao-brilho-b`, `--botao-sombra`, `--botao-sombra-alta`), para o botão de vidro, o de IA e a elevação serem trocados por tema sem tocar na regra.

### Forma

15. Defina um token de raio por tamanho: `--raio-xs` 8 px, `--raio-m` 10 px, `--raio-g` 12 px. O mesmo 12 px que fica bom no botão grande vira quase pílula no pequeno. Pílula é `999px`; reto é 2 px.
16. Squircle (canto contínuo, que curva sem emenda visível) vem de `corner-shape: squircle`, hoje no Chromium 139 em diante. Declare o `border-radius` comum e, dentro de `@supports (corner-shape: squircle)`, suba o raio (de 18 para 28 px no exemplo do guia) e ligue a propriedade; os outros navegadores ficam com o raio.
17. Extensão exuberante: `corner-shape: superellipse(2.6)` e valores próximos entre 2 e 4 dão cantos mais "de ícone de celular" que o squircle padrão. Teste a forma no tamanho exibido e fixe um só expoente por sistema.
18. Material 3 Expressive: cinco alturas, XS 32, S 40, M 56, L 96 e XL 136 dp, e duas formas por altura. Round é pílula inteira; square tem raio 12, 12, 16, 28 e 28 dp. Tamanhos L e XL ocupam espaço e pedem a ação principal da tela.
19. Forma que muda ao pressionar (ButtonShapes do Expressive): a forma de repouso e a pressionada transitam em 100 ms. Extensão exuberante: pílula em repouso e raio de 12 a 16 px pressionado, com `transition: border-radius 100ms` somado ao `scale(.97)`.

### Pressão e tempos

20. Pressão: 80 a 120 ms, `transform: scale(.97)`. Hover: 150 ms em `opacity` de uma camada `::before` (o pseudo-elemento guarda `--botao-hover` e sobe de 0 a 1), com `isolation: isolate` no botão e `z-index: -1` na camada.
21. Entrada de menu: 160 a 200 ms com `@starting-style` e `transition-behavior: allow-discrete`, de `opacity: 0` e `translateY(-4px)` até o estado aberto. Sucesso: 300 ms. Teto de qualquer movimento da interface: 500 ms, e acima disso a pessoa já espera.
22. Anime só `transform` e `opacity`, que o navegador resolve sem recalcular o layout. Nunca anime `height`, largura ou margem.
23. Giro do carregando: 0,8 s linear infinito, a única animação em laço aceita no botão. O botão "Comprar" que pulsava em ciclos de 900 ms deixou a página ansiosa; o destaque vem da cor e da posição, e o movimento fica na pressão de 100 ms.
24. Retorno tátil complementa o visual: `sensoryFeedback` no iOS, `performHapticFeedback` no Android, `navigator.vibrate` só no Android. Nunca substitui o gesto visual.
25. Efeito magnético (o botão persegue o cursor) e chuva de partículas pesam no processador e roubam a atenção do conteúdo. Reserve para peça de campanha e nunca ponha no botão de pagar. Extensão exuberante: magnetismo de até 6 a 8 px, com o deslocamento aplicado por `transform` e com retorno em 200 ms, em botão único da peça.
26. Extensão exuberante: pressão com mola. `transition: transform 220ms linear(0, .55, .95, 1.04, 1)` dá o retorno elástico no soltar; use o `springEasing` do domínio fundamentos para gerar a curva.

### Tendências de 2026

27. Liquid Glass (WWDC 2025, iOS 26): no SwiftUI, `.glass` e `.glassProminent` são cápsulas translúcidas. Na web, `backdrop-filter: blur(12px) saturate(1.4)` sobre `color-mix(in srgb, var(--superficie) 60%, transparent)`, sempre depois de um fundo opaco de reserva e dentro de `@supports (backdrop-filter: blur(1px))`. O vidro depende do que está atrás: sobre foto clara o rótulo branco some, então troque a tinta do rótulo conforme o fundo.
28. Extensão exuberante: vidro em três camadas. Filtro no fundo (`blur(14px) saturate(160%)`), brilho de borda superior com `inset 0 1px 0 rgb(255 255 255 / .5)` e sombra externa em duas camadas. No tema claro o preenchimento é `rgb(255 255 255 / .55)` com linha a `.75`; no escuro, `rgb(24 34 48 / .55)` com linha a `.22`.
29. Botão de IA com variante própria: o ícone de brilho virou o sinal de "aqui tem IA". Adobe Spectrum 2 tem `genai` e `premium`; Atlassian tem `discovery` e `rovo`. Dê variante própria e rótulo com verbo e resultado ("Gerar plano de aula"); o brilho sozinho não explica a ação.
30. Gradiente vivo com `@property`: registre `--gv-cor` com `syntax: '<color>'` para o navegador animar a cor do gradiente, e anime só `background-position` (`background-size: 200% 100%`). O brilho corre uma ou duas vezes, ao carregar (duas passadas de 1,6 s) e no hover (uma), e para no estado final. Laço infinito fica fora do portal.
31. Extensão exuberante: gradiente cônico girando por `@property --angulo` (`<angle>`) no contorno do botão de IA, uma volta de 3 a 4 s ao entrar na tela e parado depois; um único botão assim por tela.
32. Um só destaque de tendência por tela: vidro, gradiente vivo ou Expressive grande, nunca os três juntos.
33. Chave de acesso e Pix no rótulo no login e no checkout ("Pagar R$ 189,90 com Pix" informa mais que "Finalizar"); "Desfazer" depois da ação substitui o diálogo de confirmação em arquivar, remover e mover.

### Como catorze sistemas desenham o botão

34. Altura padrão de desktop entre 32 e 44 px: Atlassian, Primer, Radix e Fluent 32; shadcn/ui 36; GOV.UK perto de 38. 24 px aparece só em modo compacto e barra de ferramentas.
35. Raio por sistema: Carbon 0 px; GOV.UK 0 px; Fluent 4 px; Atlassian 6 px (4 no compacto); Primer 6 px; shadcn/ui 8 px no tema de exemplo; Spectrum 2 cápsula (metade da altura); Material 3 Expressive round ou square.
36. Estado de carregamento nativo existe em Atlassian (`isLoading`), Primer (`loading`, preservando o foco), Polaris, Radix Themes, Spectrum 2 (`isPending`, spinner após 1 s) e React Aria (`isPending`). Nos demais, componha o indicador e o desativado.
37. Seis regras que os sistemas escrevem: Material 3, rótulo de 1 a 3 palavras, sentence case, sem truncar nem quebrar; Carbon, verbo mais substantivo e segunda linha em vez de corte; GOV.UK, sentence case, "Continue" quando nada é salvo e "Save and continue" quando há salvamento; Atlassian, botão dividido para ações relacionadas com uma principal clara, sem padrão evidente menu ou grupo; Primer, nunca mais de um primary no mesmo grupo e raramente mais de um por página; Base UI, não use Button para dar cara de botão a link, estilize o próprio `<a>`.
38. Base UI e React Aria entregam comportamento e deixam o visual por conta do projeto; servem quando a identidade já existe e falta só a base.

### O que a pesquisa diz sobre botão e conversão

39. Antes de repetir um número, veja o que ele mediu: clique, início de teste, pedido pago e consentimento são desfechos diferentes. Aumentos relatados são relativos à taxa original, salvo os expressos em pontos percentuais.
40. Em testes de método, o que aparece: alvos de toque maiores deixam o toque mais rápido (MobileHCI 2006, 20 pessoas, 9,2 mm para toques isolados e 9,6 mm em sequência); opção de comprar como visitante some quando parece link discreto ou fica abaixo da primeira dobra, e a saída é aparência de botão perto do topo (Baymard, 2023); botões "Aplicar" extras são ignorados ou confundidos com o continuar (Baymard, 2012, atualizado em 2025); botões fantasma geraram mais erros e cerca de 1 segundo a mais para o clique (CXL, ano e amostra não informados).
41. Retirar "Rejeitar tudo" da primeira camada do banner elevou a aceitação em 22,0 a 23,1 pontos percentuais (CHI 2020, 40 participantes). Destacar "Rejeitar" no lugar de "Aceitar" subiu a rejeição de 27% para 34%, sem significância (2024, 358 participantes, p = 0,305). Cor e texto mudaram juntos quando a rejeição chegou a 80%.
42. Testes relatados por empresas, sempre com ressalva: Going (Unbounce, 2024), "Sign up for free" para "Trial for free", +104% no início de teste, mas as ofertas eram diferentes; Unbounce (2013), "my" no lugar de "your", +90% de cliques, amostra não publicada; Performable (2011), vermelho contra verde, +21% de cliques com mais de 2.000 visitas, só cliques; CXL, fantasma contra preenchido, -20% de cliques em mais de 10.000 visitas; GrowthRock, barra fixa com gaveta, +5,2% de pedidos em 14 dias, mais de 3.000 pedidos por variante; MusicLawContracts, +147% com texto, aviso e contador mudados juntos; Pluimen.nl, +19% de receita com redesenho e menos links juntos.
43. Lenda: botão vermelho vende mais que verde, primeira pessoa sempre vence, urgência no texto multiplica conversão, página boa tem um botão só. O que dá para afirmar: botão fantasma tende a ser achado mais devagar, opção importante disfarçada de link passa despercebida, "Aplicar" extra confunde. Cor, texto e quantidade de CTAs dependem do contexto.
44. Para testar um botão, defina antes amostra e duração, meça o desfecho que gera receita (pedido, agendamento, matrícula) e mude uma coisa por rodada.

## Especificações

### Tokens de componente do botão

| Token | O que controla | Valor derivado (claro / escuro) |
|---|---|---|
| `--botao-fundo` | Preenchimento em repouso | `var(--marca)` |
| `--botao-texto` | Rótulo e ícone | `contrast-color(var(--botao-fundo))` |
| `--botao-borda` | Contorno, decisivo nas variantes sem preenchimento | `var(--botao-fundo)` |
| `--botao-hover` | Fundo com o cursor em cima | `color-mix(in oklab, var(--marca) 86%, black)` / 86% white |
| `--botao-pressionado` | Fundo durante o clique | `oklch(from var(--marca) calc(l - .1) c h)` ou 74% black / 72% white |
| `--botao-foco` | Cor do anel de `:focus-visible` | `var(--tinta)` |
| `--botao-desabilitado` | Fundo apagado | `color-mix(in oklab, var(--marca) 40%, var(--pagina))` |
| `--botao-perigo` | Ações destrutivas | `light-dark(var(--vermelho-700), var(--vermelho-300))` |

### Quanto dura cada movimento

| Momento | Duração e propriedade | Por quê |
|---|---|---|
| Pressão | 80 a 120 ms, `transform: scale(.97)` | Confirma o toque sem atrasar a ação |
| Hover | 150 ms, `opacity` de uma camada | Suaviza a troca sem parecer lento |
| Entrada de menu | 160 a 200 ms, `@starting-style` | Mostra de onde o menu veio |
| Sucesso | 300 ms | Dá tempo de notar que deu certo |
| Limite | 500 ms | Acima disso a pessoa espera a interface |
| Giro de carregando | 0,8 s linear, em laço | A única animação infinita aceita |
| Brilho de IA | 1,6 s por passada, 1 a 2 passadas | Chama e para |

### Raio e personalidade

| Raio | Tom | Uso |
|---|---|---|
| 2 px | Sério | Escritório, institucional |
| 8 a 12 px | Neutro | Produto, painel |
| 18 a 28 px com squircle | Contínuo, de aplicativo | Marca de consumo |
| 999 px (pílula) | Amigável | Escola, loja, convite |

### Recursos de plataforma usados no botão (consulta de 12/11/2026)

| Recurso | Situação | Modo de uso |
|---|---|---|
| `light-dark()` | Baseline desde 13/05/2024 | Direto, com `color-scheme` |
| `@starting-style` | Baseline desde 06/08/2024 | Direto |
| `contrast-color()` | Baseline desde 10/04/2026 | `@supports` com reserva |
| `sibling-index()` | Baseline desde 18/08/2026 | Atraso em cascata num grupo de botões |
| `corner-shape` | Só Chromium (139+) | Melhoria sobre `border-radius` |
| `text-box: trim-both cap alphabetic` | Em consolidação | Rótulo centrado pela altura das letras, com `@supports` |
| `if()` no CSS | Só Chromium | Melhoria opcional |
| `backdrop-filter` | Amplo | Com fundo opaco de reserva |
| `@property` | Amplo | Para animar cor e ângulo |

Política: recurso amplamente disponível entra direto; o que virou Baseline há pouco entra com `@supports` e reserva; o limitado entra só como melhoria que, se faltar, não tira nada de ninguém.

### Material 3 Expressive

| Altura | Tamanho | Raio da forma square |
|---|---|---|
| XS | 32 dp | 12 dp |
| S | 40 dp | 12 dp |
| M | 56 dp | 16 dp |
| L | 96 dp | 28 dp |
| XL | 136 dp | 28 dp |

Round é pílula inteira. O pacote traz botão dividido, grupo de botões (vizinhos se espremem) e botão que muda de forma ao pressionar.

### Tendências de 2026 e seus cuidados

| Tendência | Quando usar | Cuidado |
|---|---|---|
| Vidro translúcido | Botões flutuantes sobre foto ou mapa | O contraste varia com o fundo; reserva opaca |
| Material 3 Expressive | Apps Android e tela com uma ação de destaque | L e XL ocupam espaço; só para a principal |
| Botão de IA | Ações que geram conteúdo | Rótulo com verbo claro; o brilho sozinho não explica |
| Gradiente vivo | Uma chamada principal por tela | Animar só `background-position` e parar no fim |
| Chave de acesso e Pix no rótulo | Login e checkout | Valor exato no rótulo |
| Desfazer no lugar de confirmar | Arquivar, remover, mover | Prazo visível no aviso |

### Catorze sistemas de design

| Sistema | Variantes | Alturas | Raio | Carregando |
|---|---|---|---|---|
| Material 3 (Expressive) | elevated, filled, tonal, outlined, text; round e square | S 40 dp; Expressive XS 32 a XL 136 dp | round total; square 12 a 28 dp | Compor indicador |
| Apple HIG, iOS 26 | bordered, borderedProminent, borderless, plain, glass, glassProminent | Área de toque 44 x 44 pt | Cápsula nos botões com borda | `showsActivityIndicator` (UIKit) |
| Microsoft Fluent 2 | primary, secondary, outline, subtle, transparent | 24, 32, 40 px | 4 px; circular e square | Ausente; compor Spinner |
| IBM Carbon v11 | primary, secondary, tertiary, ghost, danger, danger--tertiary, danger--ghost | 24, 32, 40, 48, 64 px (80 px na documentação atual) | 0 px | Compor InlineLoading |
| Shopify Polaris | auto, primary, secondary, tertiary; tone à parte | Depende da superfície | A confirmar | `loading` troca o conteúdo e desativa |
| Atlassian | default, primary, subtle, warning, danger, discovery, rovo | 32; compact 24 px | 6 px; 4 px no compacto | `isLoading` |
| GitHub Primer | default, primary, danger, invisible, link | 28, 32, 40 px | 6 px | `loading`, preserva o foco |
| GOV.UK | default, start, secondary, warning, inverse | Cerca de 38 px | 0 px | `data-prevent-double-click`, sem indicador |
| Adobe Spectrum 2 | primary, secondary, accent, negative, premium, genai; fill ou outline | S, M, L, XL | Cápsula, metade da altura | `isPending`, spinner após 1 s |
| Salesforce SLDS 2 | base, neutral, brand, brand-outline, destructive, destructive-text, inverse, success | Ícone 16, 20, 24, 32 px | A confirmar | `is-loading` no menu |
| shadcn/ui | default, secondary, destructive, outline, ghost, link | 24, 32, 36, 40 px | `rounded-md`, 8 px no exemplo | Sem prop |
| Radix Themes | classic, solid, soft, surface, outline, ghost | 24, 32, 40, 48 px | none a full | `loading` |
| Base UI | Sem visual | Da aplicação | Da aplicação | Sem prop |
| React Aria | Sem visual | Da aplicação | Da aplicação | `isPending` cuida do comportamento |

## Receitas

Tokens em três camadas, com estados derivados e reserva do `contrast-color()` (versão completa em `receitas/fundamentos/botoes-visual-leadlovers.md`, bloco 1):

```css
@layer tokens {
  :root {
    color-scheme: light dark;
    --azul-600: #2563eb; --azul-300: #93c5fd;
    --marca: light-dark(var(--azul-600), var(--azul-300));
    --botao-fundo: var(--marca);
    --botao-texto: contrast-color(var(--botao-fundo));
    --botao-hover: color-mix(in oklab, var(--marca) 86%, black);
    --botao-pressionado: oklch(from var(--marca) calc(l - .1) c h);
  }
  @supports not (color: contrast-color(red)) {
    :root { --botao-texto: light-dark(white, #111827); }
  }
}
```

Pressão, hover em camada e squircle com reserva:

```css
.botao { position: relative; isolation: isolate; border-radius: var(--raio-m); transition: transform 100ms ease-out; }
@supports (corner-shape: squircle) { .botao { corner-shape: squircle; } }
.botao::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; background: var(--botao-hover); opacity: 0; transition: opacity 150ms ease; }
.botao:hover::before { opacity: 1; }
.botao:active { transform: scale(.97); }
```

Vidro com reserva opaca:

```css
.bt-vidro { background: var(--superficie); border: 1px solid var(--borda); border-radius: 999px; }
@supports (backdrop-filter: blur(1px)) {
  .bt-vidro { background: color-mix(in srgb, var(--superficie) 60%, transparent); backdrop-filter: blur(12px) saturate(1.4); }
}
```

Gradiente vivo, duas passadas ao carregar e uma no hover:

```css
@property --gv-cor { syntax: '<color>'; inherits: false; initial-value: transparent; }
.bt-gradiente { --gv-cor: var(--marca); background: linear-gradient(110deg, var(--gv-cor), var(--marca-2), var(--gv-cor)); background-size: 200% 100%; transition: --gv-cor 0.3s; animation: gv-deslize 1.6s ease-in-out 2; }
@keyframes gv-deslize { to { background-position: 200% 0; } }
```

Os blocos de entrada de menu, forma que muda ao pressionar, gradiente cônico, pressão com mola e tokens de vidro e IA estão nas receitas.

## Prompts prontos

1. "Crie o sistema de cor do botão da [marca] com a cor [hex]: três camadas de token (`--azul-600` para `--marca` para `--botao-fundo`), `light-dark()` com `color-scheme: light dark`, rótulo por `contrast-color()` com reserva em `@supports`, hover por `color-mix(in oklab, ... 86%, black)`, pressionado por cor relativa em OKLCH e desabilitado com cores próprias. Se o rótulo ficar abaixo de 4,5:1, escureça a marca só no botão, no mesmo matiz. Entregue o bloco de tokens e uma vitrine com os quatro estados nos dois temas."
2. "Desenhe a família de botões da [marca] com raio por tamanho (8, 10, 12 px), squircle por `corner-shape` dentro de `@supports`, pressão `scale(.97)` em 100 ms e hover em camada `::before` de 150 ms. Anime só `transform` e `opacity`. Extensão: pílula em repouso e raio de 14 px ao pressionar."
3. "Faça um botão de vidro para sobre foto, com reserva opaca, `backdrop-filter: blur(14px) saturate(160%)`, brilho de borda superior e sombra em duas camadas, nos temas claro e escuro, e teste sobre o trecho mais claro e o mais escuro da imagem."
4. "Faça um botão de IA com variante própria, ícone de brilho, rótulo verbo mais resultado ('Gerar resumo da conversa'), gradiente vivo com `@property` e `background-position`, duas passadas de 1,6 s ao carregar e uma no hover, parando no estado final."
5. "Escreva a escala Material 3 Expressive para o app: alturas 32, 40, 56, 96 e 136 dp, formas round e square com raios 12, 12, 16, 28 e 28, e o tamanho L reservado à ação principal da tela."
6. "Revise o rótulo de cada botão pelas seis regras (Material, Carbon, GOV.UK, Atlassian, Primer, Base UI) e devolva uma tabela com o rótulo atual, a regra que ele fere e a proposta."
7. "Planeje o teste do botão '[rótulo]': hipótese, uma só variável, desfecho de receita (pedido, agendamento ou matrícula), amostra e duração definidas antes, e o que cada resultado muda na decisão."

## Anti-padrões

- Hex novo para hover e pressionado em vez de `color-mix()` ou cor relativa: 32 valores onde oito tokens bastam.
- `contrast-color()` sem token de reserva e sem medir o par final, deixando um rótulo apagado sobre marca de luminosidade média.
- Mesma cor de marca nos dois temas: o botão some no escuro.
- `opacity` no botão desabilitado inteiro.
- Vidro sem fundo opaco de reserva, ou sobre foto sem testar o fundo mais claro.
- Botão que pulsa em ciclo contínuo (900 ms no exemplo da Moda Alba), efeito magnético ou chuva de partículas no botão de pagar.
- Animar `height`, largura ou margem; duração acima de 500 ms em gesto de interface.
- Gradiente vivo em laço infinito, ou vários botões com brilho na mesma tela.
- Vidro, gradiente e Expressive grande juntos, sem um só destaque.
- Botão de IA que só traz o ícone de brilho, sem verbo no rótulo.
- Copiar um número de conversão ("vermelho vende mais", "+90%") sem a ressalva de origem.
- Botão fantasma como ação principal, sem borda com peso.
- Mesmo raio em todos os tamanhos.

## Referências

- https://brasilgeo.ai/leadlovers2026/design/botoes/
- https://webstatus.dev (selos Baseline de `contrast-color()`, `light-dark()`, `@starting-style`, `corner-shape`, `sibling-index()`)
- MDN: corner-shape e text-box-trim; Web Features Explorer: contrast-color (Baseline em 10/04/2026)
- Apple: Human Interface Guidelines, Buttons; Apple: WWDC 2025, sessão 323 (Liquid Glass)
- Material 3: especificação de botões, botão dividido e grupos de botões; Microsoft Fluent 2
- Sistemas de design: IBM Carbon, Shopify Polaris, Atlassian, GitHub Primer, GOV.UK Design System, Adobe Spectrum 2, Salesforce Lightning, shadcn/ui, Radix Themes, Base UI, React Aria Components
- Pesquisa: Parhi, Karlson e Bederson, MobileHCI 2006; Baymard (compra como visitante, 2023; botões Aplicar); CXL (botões fantasma); Nouwens e colegas, CHI 2020; Unbounce (CTA em primeira pessoa, 2013); GrowthRock (botão fixo de compra); NN/g (rótulos de link)
