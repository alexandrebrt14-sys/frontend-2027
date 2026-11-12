---
name: direcao-de-arte
description: Dá direção de arte própria a uma tela e elimina a cara de IA nas sete dimensões (cor, tipografia, espaçamento, layout, componentes, decoração, conteúdo), com DESIGN.md, plano de tokens antes do código e auditoria de exuberância do repositório frontend-2027. Use quando a tela parecer genérica, "template", "feita por IA", sem identidade, ou antes de desenhar a identidade de um projeto novo.
---

# Direção de arte sem cara de IA

## Plano antes do código

1. De 4 a 6 cores nomeadas com a origem de cada uma (de onde veio na marca ou na referência), geradas no limite do gamut por `vividPalette`.
2. Uma ou duas famílias tipográficas com personalidade, uma delas display; escala por `displayScale`.
3. Conceito de layout em uma frase e wireframe em texto.
4. Uma ousadia única que a tela assume, e um enfeite a menos.

## DESIGN.md (oito seções, nesta ordem)

Visão geral, Cores, Tipografia, Layout, Elevação e profundidade, Formas, Componentes, Faça e não faça. O agente lê o arquivo antes de desenhar qualquer tela. Julgamento vira prosa no DESIGN.md, mecânica repetível vira CSS, o que dá para checar por máquina vira teste.

## As sete dimensões da cara de IA

| Dimensão | Sinal genérico | Troque por |
|---|---|---|
| Cor | azul-violeta de fábrica, creme com terracota, quase-preto com verde-ácido | matiz da marca levado ao limite do gamut, acentos em harmonia neon ou tríade |
| Tipografia | Inter sozinha, títulos de 36 px | display com personalidade em 120 a 168 px, tracking negativo |
| Espaçamento | o mesmo padding em tudo | ritmo: blocos apertados e respiros enormes alternados |
| Layout | herói centralizado com três cartões | bento assimétrico, sangria, sobreposição, grade quebrada de propósito |
| Componentes | um raio e uma sombra em todos os cartões | um regime de forma (pílula, médio ou reto) e profundidade em camadas |
| Decoração | eyebrow em caixa alta, ponto médio, seta no botão, mono decorativa | só o que carrega informação; brilho, malha e grão no lugar do enfeite |
| Conteúdo | "Eleve", "Desbloqueie", "Transforme" | número concreto, verbo de ação, frase de assinatura da marca |

## Conferência

`node src/cli.mjs exuberancia arquivo.html` aponta cada sinal e sugere a troca; o alvo é 80 ou mais sem nenhum sinal. Teste do sósia: esconda logo e nome e pergunte a alguém de fora de quem é a tela; aprova quando a pessoa acerta o ramo.

## Apoio

`orientacoes/01-briefing-e-direcao.md`, `orientacoes/03-identidade-tokens-css-moderno.md`, `orientacoes/08-midia-e-direcao-visual.md`, `orientacoes/12-desempenho-publicacao-e-cara-de-ia.md`, `orientacoes/13-ambiente-skills-e-direcao-de-arte.md`.
