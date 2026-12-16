---
name: direcao-de-arte
description: Domínio direcao do frontend-2027. Abre todo plano visual pelo gosto aprovado do dono (estilo-aprovado.md: elegância de consultoria, um acento, uma ideia por imagem, pouca coisa na tela), com briefing em sete partes, repertório da marca com papel por referência, direção de arte em três decisões, fotografia, coleção visual, rodadas de uma variável e rubrica para comparar versões, eliminando a cara de IA. Use antes de desenhar qualquer tela ou peça, quando o pedido falar em identidade, marca, referência, redesenho, comparar versões, fotografia, coleção, ou quando a entrega parecer genérica ou "template".
---

# Direção de arte

> **Comece pelo gosto do dono.** Leia `estilo-aprovado.md`, nesta pasta, e abra as imagens de `referencias/`. É o que o Alexandre aprovou e recusou em 16/12/2026: elegância de consultoria, um acento laranja queimado, uma ideia por imagem, pouca coisa na tela e movimento contínuo e fluido. Nas peças dele, o guia vale acima do resto desta skill.

Domínio `direcao`, sempre o primeiro do plano. Módulos: `src/algoritmos/direcao/briefing.mjs`, `iteracao.mjs`, `arte.mjs` e `radar.mjs`.

## Sequência

1. **Briefing** (`buildBriefingPrompt`, `validateBriefing`). O briefing tem sete partes:
   - objetivo, começando por um verbo de ação;
   - público;
   - tokens;
   - layout;
   - estados (vazio, carregando, erro e sucesso);
   - ousadia;
   - dados realistas.

   Junte 3 a 5 referências de fora do algoritmo, os eixos fixos da marca e a frase de assinatura. As vinte referências medidas do repositório (`REFERENCIAS`: dez de produto para a composição, dez de vanguarda para o movimento) são o ponto de partida, cada uma com o que empresta. Os padrões genéricos de `PADROES_PROIBIDOS` entram proibidos pelo nome.
2. **Papel das referências** (`referenceRoles`). Cada referência empresta uma dimensão (margens, luz, escala do título) e diz o que permanece próprio. Quando duas disputam a mesma dimensão, o conflito se resolve por dimensão.
3. **Direção de arte** (`DECISOES_DIRECAO`, `SITUACOES_TESTE`). São três decisões: atmosfera e materialidade, sequência de conteúdo e papel da interação. A direção é testada em abertura, texto longo, agenda e confirmação, e não só na capa.
4. **Imagem**, quando houver:
   - pedido fotográfico em cinco elementos (`ELEMENTOS_FOTO`): sujeito, ambiente, luz, material e enquadramento, com o assunto de um lado e área calma do outro;
   - edição em quatro passos (`PASSOS_EDICAO`);
   - coleção com quatro constantes e quatro variáveis (`COLECAO`, `collectionCheck`).

   O recorte fica em `midia` (`cropProof`).
5. **Rodadas** (`iterationRound`):
   - uma variável por rodada, com hipótese em três partes (observação, efeito e mudança) e lista do que fica preservado;
   - a nota de continuidade (`NOTA_CONTINUIDADE`) registra o estado entre sessões.
6. **Radar datado** (`trendRadar`, `node src/cli.mjs radar --dominio <id> --ousadia <1..3>`). Leve ao briefing no máximo duas direções em alta, com a data, a técnica, o custo e a reserva; o que está saturando sai pelo nome, com a troca indicada. Direção com custo alto entra sob demanda. Com mais de 120 dias desde 19/11/2026, o radar avisa que a pesquisa precisa ser refeita. Guia 52.
7. **Comparação** (`compareVersions`): rubrica de clareza, escolha, coerência, conclusão e adaptação, definida antes da preferência. A revisão usa três larguras (`reviewWidths`) e a amostra de tipografia e cor (`FUNCOES_TIPO_COR`, `AMOSTRA_TIPOGRAFIA`).

## Cara de IA em sete dimensões

| Dimensão | Sinal genérico | Troca |
|---|---|---|
| Cor | azul-violeta de fábrica, creme com terracota | matiz da marca no limite do gamut |
| Tipografia | Inter sozinha, títulos de 36 px | display com personalidade, 120 a 168 px |
| Espaçamento | o mesmo padding em tudo | ritmo de blocos apertados e respiros enormes |
| Layout | herói centralizado com três cartões | bento assimétrico, sangria, sobreposição |
| Componentes | um raio e uma sombra em tudo | um regime de forma e profundidade em camadas |
| Decoração | eyebrow, ponto médio, seta no botão | brilho, malha e grão |
| Conteúdo | "Eleve", "Desbloqueie" | número concreto, verbo de ação, assinatura |

A medição fica no domínio `qualidade`: `auditExuberance` lê o código e `aiLookFromRender` lê a tela renderizada (Inter sozinha, gradiente azul-violeta, herói centralizado com selo, título em gradiente, trio de cartões com ícone, emoji como ícone, eyebrow em série, texto genérico), situando a página nas faixas medidas em 1.590 landing pages. Cada sinal sai com a troca, e as trocas apontam para o radar. Guia 54 de qualidade.

## DESIGN.md

As oito seções vêm nesta ordem: Visão geral, Cores, Tipografia, Layout, Elevação e profundidade, Formas, Componentes, Faça e não faça. O agente lê o DESIGN.md antes de desenhar, e `designTokensToTheme` (domínio `fundamentos`) o converte em `@theme`.

## Conversão

Toda peça de conversão escolhe o nível de consciência do leitor (cinco, de Schwartz) antes do texto e o gatilho por tela com dado real; a receita `receitas/layout/landing-page-exuberante.md` traz o prompt completo.

## Boa escrita

O briefing nomeia a promessa, a conclusão que abre o texto e a lista de provas; peça o texto ao redator com `writingBrief` ou `promptForWriter`, nunca com "bonito e moderno". Adjetivo vazio (incrível, poderoso, robusto) é o equivalente textual do visual genérico: troque pelo fato. Guia 41.

## Profundidade

`orientacoes/direcao/README.md` (o principal é o 01). Receitas: `receitas/direcao/`, com os casos de Stripe e Apple e os prompts de frontend e de contêiner.
