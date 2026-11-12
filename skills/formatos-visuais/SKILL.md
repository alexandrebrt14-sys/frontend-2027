---
name: formatos-visuais
description: Produz peças visuais de negócio nos 18 formatos da galeria do curso Claude Sheets, Whiteboards e Data (blueprint, roadmap, handwritten, matriz de decisão, fluxograma, infográfico, canvas, camadas, ciclo, diagrama de relações, sketchnote, iceberg, vista explodida, árvore, linha do tempo, funil, mapa mental, raias), além de planilhas visuais, quadros de Whiteboards e painéis de dados, com a lente exuberante do repositório frontend-2027. Use quando o pedido for "infográfico", "quadro", "whiteboard", "roadmap visual", "matriz", "funil", "fluxograma", "canvas", "linha do tempo", "planilha bonita" ou "transformar dados em visual".
---

# Formatos visuais

## Escolher o formato

```bash
node src/cli.mjs formato --intencao "por que o cliente cancela"     # iceberg
node src/cli.mjs formato --id funil --contexto "Do teste grátis ao pagante"   # prompt em seis blocos
```

`chooseVisualFormat` lê a intenção. Cada intenção pede um formato:

| Intenção | Formato |
|---|---|
| encaixe de sistema | blueprint |
| entregas por mês | roadmap |
| reunião | handwritten |
| escolher entre opções | matriz de decisão |
| automação com sim ou não | fluxograma |
| poucos números grandes | infográfico |
| negócio em blocos | canvas |
| o que sustenta o quê | camadas |
| algo que se repete | ciclo |
| quem conversa com quem | diagrama de relações |
| palestra | sketchnote |
| causa escondida | iceberg |
| anatomia | vista explodida |
| decompor resultado | árvore |
| marcos com data | linha do tempo |
| perda por etapa | funil |
| abrir um tema | mapa mental |
| passagem entre áreas | raias |

## Montar o pedido

1. **Seis blocos** (`buildVisualPrompt`): contexto, dados, estilo visual, regras, formato de saída e critério de pronto.
2. **Três degraus:**
   - rascunho no Whiteboards;
   - dados no Sheets ou no Claude Data, e depois o quadro de novo;
   - versão final em SVG ou HTML, com 2.400 px ou mais de largura, 16:9 quando for slide, exportada em PNG.
3. **Tipografia no quadro:** título de 28 a 36 px, grupos de 18 a 22 px, itens de 15 a 18 px, notas de 12 a 14 px.
4. **Tipografia na versão final:** título de 42 a 56 px, números de destaque de 54 a 64 px, notas de 14 a 18 px.
5. **Rótulos:** dentro de forma, até 6 palavras; o detalhe vai em nota lateral.
6. **Dono e suposições:** dono sempre por papel; toda suposição leva `[validar]`.

## Regras de cada formato (as que mais pesam)

- **Blueprint:**
  - fundo `#0B3D91` e grade `#7FB3FF` a 25%;
  - peças numeradas com cotas;
  - legenda à esquerda e carimbo no canto inferior direito;
  - roxo e rosa só no caminho crítico.
- **Roadmap:**
  - trilhas por área, colunas por mês e faixa vertical de "agora";
  - status em cores: planejado `#6B2BD9`, em curso `#FF3D7F`, entregue `#00A86B`, em risco `#E65100`;
  - marcos em losango.
- **Matriz 2x2** (`matrix2x2`): esforço no eixo X e impacto no eixo Y, de 1 a 5. Os quadrantes:
  - ganho rápido: impacto de 4 ou mais e esforço de até 3;
  - aposta estratégica: impacto de 4 ou mais e esforço acima de 3;
  - melhoria leve: impacto abaixo de 4 e esforço de até 3;
  - baixa prioridade: o resto.

  A matriz com pesos soma nota vezes peso (`weightedMatrix`).
- **Canvas:** grade 3x3 com 9 blocos, cada um com 3 a 5 post-its.
- **Iceberg:** 2 a 3 itens acima da linha d'água e 5 a 8 causas abaixo.
- **Funil:** 7 etapas; a maior perda leva borda rosa, etiqueta e seta grossa.
- **Ciclo:** 5 a 6 etapas no sentido horário, com o objetivo no centro.
- **Mapa mental:** 7 ramos que afinam da raiz para as pontas.
- **Raias:** 3 a 5 raias, SLA em cada passagem e o gargalo destacado.
- **Linha do tempo:** 5 a 9 marcos alternados acima e abaixo, com faixa "Hoje".
- **Infográfico:**
  - 3 a 4 números grandes, com denominador e comparação;
  - leitura em Z;
  - rodapé com fonte e data.

## Planilhas e quadros

- **Abas por tipo** (`ABAS`), por exemplo:
  - campanhas: Resumo, uma aba por canal e Dicionário;
  - palavras-chave: Keywords, Pontuação e Plano.
- **Escala condicional de três pontos em OKLCH** (`conditionalScale`), barra de dado na célula (`dataBar`) e quatro estados de cor:
  - sucesso;
  - alerta;
  - info;
  - perigo.
- **Quadros** (`boardLayout`):
  - calendário editorial em 5 raias;
  - retrospectiva em 6 grupos de 3 colunas;
  - GEO em 6 colunas.

  No quadro, cada cartão leva Ação, Dono, Data, Dependência e Status (`CAMPOS_CARTAO`). As cores de status são A fazer, Em revisão, Aprovado e Risco.

## Lente exuberante

- **Fundo e cor:** fundo escuro profundo com as cores da galeria saturadas.
- **Destaque:** brilho no destaque principal, cartões com sombra em duas camadas e fonte display.
- **Leitura:** a ideia principal se entende em 5 segundos.

## Apoio

- `orientacoes/17-planilhas-visuais-e-paineis-de-dados.md`
- `orientacoes/18-quadros-whiteboards-e-mapas-visuais.md`
- `orientacoes/19-galeria-de-18-formatos-visuais.md`
- `receitas/formatos-visuais/prompts-galeria.md`: os 54 prompts literais
- `receitas/formatos-visuais/formatos.json`
