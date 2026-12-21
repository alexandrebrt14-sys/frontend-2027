# Composição pelas referências: o que a tela precisa acertar antes da cor
Fonte: curso Frontends com Vibecoding, com sete medidas das referências do dono no Chromium em 12/11/2026 (Linear, Stripe, Anthropic, Vercel, Apple, Mercury, Supabase). Figma, A24 e Booking estão na lista sem medida.

Complementa `12-desempenho-publicacao-e-cara-de-ia.md`. A auditoria da tela ganhou um eixo de composição porque uma página pode ter cor viva, escala grande, movimento e canvas, pontuar 70 e ainda assim ser feia: títulos em quatro linhas, grade quebrada, texto justificado e hifenizado, fonte de sistema, sessenta mil pixels de altura. As sete medidas mostram o contrário: contenção, hierarquia, muito espaço, imagem e movimento de qualidade, uma ideia por tela. O código vive em `src/algoritmos/qualidade/referencias.mjs` (faixas) e `src/algoritmos/qualidade/tela.mjs` (`scoreComposition`, `pageProfile`).

## Essência

A régua deixa de ser "maior e mais colorido" e passa a ser "dentro da faixa do que impressiona". `pageProfile` separa página de leitura (mais de 2.500 palavras ou mais de 8 seções) de peça de herói. Na leitura, a composição pesa 56 de 100 e o título cheio vale 64 px; na peça de herói, a composição pesa 26 e o herói de 120 a 168 px continua valendo, por preferência do dono (as medidas ficam entre 34 e 64 px). Em ambos, cinco falhas derrubam a nota antes de qualquer cor: sobreposição, título com mais de duas linhas, justificado, fonte de sistema e página-muro.

## Regras de construção

1. Meça a tela no host de verdade (bundle, especificidade e tema do portal), não com CSS solto: o `tela` recebe a URL servida ou a prévia.
2. Título pela coluna: `displayScale({ tipo: 'leitura', coluna })` em página de leitura; `tipo: 'heroi'` só para uma linha de até três palavras.
3. Nenhum título passa de duas linhas. Se passa, encurte a frase ou desça um passo da escala.
4. Parágrafo justificado (`text-align: justify`) com `hyphens: auto` e `lang` no html, medida de 60 a 75 caracteres (387 a 700 px nas referências), corpo de 14 a 21 px. Regra do dono (12/11/2026): toda página aprimorada justifica o texto corrido para leitura regular; as referências alinham à esquerda ou ao centro, e nisso o repositório não as segue.
5. Fonte de marca sempre: uma display e uma de texto (`fontPairing`), carregadas do projeto; só fonte de sistema é lacuna de severidade 3.
6. Grade pelo contrato: a marcação usa os ganchos que o CSS gerado espera (`bentoHtml` para o `bentoCss`); sobreposição entre irmãos é lacuna de severidade 3.
7. Comprimento pelas referências: 5 a 15 seções e 3 a 14 mil px. Página de leitura pode ir até 21 mil; acima disso é muro.
8. Uma peça visual na primeira tela (captura, diagrama, cena, produto) e uma por grupo de seções; texto puro não impressiona ninguém.
9. Código e tabela cabem na coluna: quebra de linha, no máximo três blocos rolando na horizontal.
10. Crítica com print obrigatória: três capturas lidas (topo, meio, fim) em 1440 e 390 px antes de abrir o PR.

## Especificações

| Medida | Faixa das referências (1440 px) | O que a tela fez em 12/11 | Veredito |
|---|---|---|---|
| Título principal | 34 a 64 px | 151 px | fora |
| Títulos de seção (mediana) | 28 a 48 px | 76 px, 3 a 4 linhas | fora |
| Parágrafo | 14 a 21 px, 387 a 700 px de medida; justificado com hífens (regra do dono) | 18 px, 699 px, justificado com hífens | medida e alinhamento ok |
| Altura da página | 3.227 a 14.439 px | 60.224 px | fora |
| Seções | 5 a 15 | 24 | fora |
| Tabelas | 0 | 20 | fora |
| Mídia (imagem, vídeo, canvas) | 4 a 58 | 1 canvas abaixo da dobra | fora |
| Fonte | própria (Inter Variable, Söhne, Geist, SF, Arcadia, serif da Anthropic) | Segoe UI | fora |

Pesos de `auditRenderedExuberance` por perfil:

| Eixo | Leitura | Herói |
|---|---|---|
| cor | 12 | 18 |
| escala | 10 | 14 |
| profundidade | 8 | 12 |
| movimento | 10 | 14 |
| densidade | 2 | 8 |
| render-rico | 2 | 8 |
| composição | 56 | 26 |

Penalidades de `scoreComposition` (somadas e subtraídas de 1): sobreposição 0,15 mais 0,02 por par (teto 0,35); títulos longos até 0,25; parágrafo sem justificar 0,10; fonte de sistema 0,15; texto cortado até 0,10; blocos rolando 0,05; página-muro 0,05 mais altura por 100 mil (teto 0,20); seções acima da faixa 0,08; parágrafo fora da faixa 0,05; medida longa 0,05; sem mídia 0,10; contraste baixo 0,08.

## Receitas

- Página de leitura: `displayScale({ tipo: 'leitura', coluna: 1080 })` dá título de 96 px no máximo e seções de até 48 px; `fontPairing({ tom: 'editorial', disponiveis: ['Inter', 'Newsreader'] })` escolhe o que o host já tem.
- Bento sem risco: `bentoHtml(bentoLayout(itens), (p) => \`<strong>\${valor[p.id]}</strong>\`)` junto de `bentoCss(layout, { seletor })`.
- Medir no host: `node src/cli.mjs tela https://seusite.com/pagina/` e ler os `problemas` da composição antes de olhar a cor.
- Comparar com as referências: `compareWithReferences({ h1Px, h2Px, pPx, pMedidaPx, alturaPx, secoes, tabelas, midia, fonteDeSistema })`.

## Prompts prontos

- "Esta é uma página de leitura: título de 64 px, seções de 40 px, parágrafo de 17 px justificado com hifenização, 68 caracteres por linha, fonte display e fonte de texto do projeto; nenhum título passa de duas linhas."
- "Corte a página para no máximo 12 seções e 14 mil px: cada tabela vira cartões ou um link; uma peça visual por grupo."
- "Antes de abrir o PR, capture topo, meio e fim em 1440 e 390 px no host real e leia as capturas."

## Anti-padrões

- Escala de herói (120 a 168 px) em página de texto.
- `grid-area` escrito à mão sobre um CSS gerado que espera `data-id`.
- Deixar o parágrafo sem justificar porque o host alinha à esquerda: a página sobrescreve com especificidade maior.
- Testar com CSS solto e publicar com bundle.
- Vinte tabelas para mostrar um catálogo: lista curta e link.
- Confiar na nota sem olhar a captura.

## Referências

- https://linear.app/
- https://stripe.com/br
- https://www.anthropic.com/
- https://vercel.com/home
- https://www.apple.com/
- https://mercury.com/
- https://supabase.com/
- https://www.figma.com/pt-br/
- https://a24films.com/
- https://www.booking.com/
