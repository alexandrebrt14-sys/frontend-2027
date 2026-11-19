# Cara de IA medida na tela renderizada

Fonte: pesquisa documental de 19/11/2026, registrada em `pesquisa/2026-11-radar/` (fontes A11 e A12).

`auditExuberance` lê o código e encontra a cara de IA nas classes e nos valores. Faltava ler o que o navegador pinta: o mesmo herói genérico sai de um componente com nomes neutros, de um tema comprado ou de uma ferramenta de geração. Em abril, Krebs mediu 1.590 landing pages com regras determinísticas de CSS e DOM, sem modelo de linguagem: 46% dispararam 0 ou 1 padrão, 32% de 2 a 3 e 22% quatro ou mais (A11). Em junho, a Utsubo listou doze sinais de site feito com IA (A12). O código vive em `src/algoritmos/qualidade/cara-de-ia.mjs`; a coleta, na inspeção da captura (`sinaisIa`).

## Os oito sinais e a troca de cada um

| Sinal | Como a captura vê | Troca |
|---|---|---|
| Inter como única família | famílias computadas, sem contar sistema, mono e fontes de ícone | par deliberado: display com personalidade e texto variável (`fontPairing`) |
| Gradiente azul-violeta | paradas de gradiente com matiz azul e violeta, em `rgb()` ou `oklch()` | matiz da marca no limite do gamut ou o azul luminoso de 2027 com acentos quentes (`vividPalette`, `trendRadar`) |
| Herói centralizado com selo acima do título | H1 centralizado e uma pílula de até 44 px logo acima | título alinhado à grade preenchendo a largura (`textFitHero`) e um número de prova no lugar do selo |
| Título em gradiente | H1 ou H2 com `background-clip: text` e gradiente | cor sólida da marca no título; o gradiente vai para a superfície ou a malha (`sectionSurfaces`) |
| Três cartões iguais com ícone no topo | três ou seis irmãos da mesma largura e altura, com ícone no terço de cima | bento assimétrico com números e comparação (`bentoLayout`, `visualPlan`) |
| Emoji no lugar de ícone | três ou mais títulos, itens ou botões abrindo com emoji | sprite de uma família de ícones com o traço pelo tamanho (`iconDelivery`) |
| Eyebrow em série | três ou mais títulos com texto pequeno em caixa alta e espaçado logo acima | eyebrow só no herói; nas seções, número, ícone ou nada |
| Texto genérico de landing | "desbloqueie", "eleve", "potencialize", "o futuro de", "tudo em um", "unlock", "seamless" e afins em títulos e botões | promessa com número e prova (`headlineVariants`, `auditCopy`) |

## Como entra no diagnóstico

- **Faixa pela pior página.** `aiLookFromRender` conta os sinais por página e situa a pior nas faixas de Krebs: baixa (0 a 1), média (2 a 3), alta (4 ou mais).
- **Identidade, wave 1.** Cada sinal tira 3 pontos da nota de identidade, até 12. A lacuna sai com gravidade 3 na faixa alta e 2 nas outras, com as três primeiras trocas.
- **Captura antiga não é zero.** Sem `sinaisIa`, o resultado é "sem leitura" e nada muda na nota.
- **Briefing.** `PADROES_PROIBIDOS` ganhou o herói centralizado com selo, o título em gradiente com emoji e o trio de cartões, que entram vetados pelo nome no pedido ao gerador.
- **Radar.** As trocas apontam para as direções em alta do radar de 19/11 (guia 52 de direção), não para uma versão contida.

## Limites

- Krebs estima de 5% a 10% de falso positivo nas próprias regras; aqui vale o mesmo cuidado. Um herói centralizado com selo pode ser escolha de marca: a lacuna aponta, a direção de arte decide.
- As estatísticas da Utsubo vêm sem fonte completa; entram só como lista de sinais, sem número.
- A leitura de cor cobre `rgb()` e `oklch()`; gradiente em imagem ou em canvas fica fora.
- A varredura é limitada (2.500 elementos, 600 textos, 300 ações) para a captura continuar rápida.
