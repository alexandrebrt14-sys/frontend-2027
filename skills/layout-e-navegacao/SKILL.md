---
name: layout-e-navegacao
description: Domínio layout do frontend-2027. Organiza páginas e componentes com bento denso, grade pelo contêiner, navegação escolhida pelo número de destinos, mega menu, paleta de comandos, estado na URL, sumário com scroll-spy, tempo de leitura, tour curto e adaptação ao celular. Use quando o pedido for página, landing, site, artigo, página de curso, componente, menu, abas, paginação, sumário, formulário, header, rodapé ou layout no celular.
---

# Layout e navegação

Domínio `layout`. Módulos: `src/algoritmos/layout/bento.mjs` e `navegacao.mjs`.

## Sequência

1. **Forma da navegação** (`navForm`):
   - barra de 5 a 7 links;
   - lista suspensa de até 8 itens por categoria, com no máximo 2 níveis;
   - mega menu acima de uma dúzia de destinos, com atraso de 300 a 500 ms (`MEGA_MENU_ATRASO_MS`);
   - mega menu com paleta acima de 50 páginas;
   - barra inferior com 3 a 5 seções no celular.
2. **Grade:**
   - painel com prioridade no topo esquerdo: `bentoLayout`, em 12 colunas a partir de 1.280 px, com o CSS de `bentoCss` (`node src/cli.mjs painel itens.json`);
   - cartões dentro de um bloco: `containerBento`, com 6 colunas, cartão de 2 e destaque de 4; até 640 px do contêiner são 2 colunas, e até 400 px, 1 coluna.
3. **Busca e estado:**
   - paleta de comandos (`commandSearch`), com nota de prefixo, trecho e subsequência, sem acento, até 14 resultados;
   - estado na URL validado (`validateUrlState`), corrigido com `replaceState`;
   - lote por carga (`batchSize`): 100 a 150 em catálogo visual e 15 a 30 no celular.
4. **Leitura longa:**
   - tempo de leitura (`readingMinutes`) em palavras divididas por 200;
   - sumário com scroll-spy (`scrollSpyPick`, limiares em `LIMIARES_SCROLL_SPY`), só com 2 ou mais títulos (`readingMapEnabled`);
   - resumo só em seção com mais de 600 palavras (`RESUMO_ACIMA_DE_PALAVRAS`).

   Tabela longa é decisão do domínio `dados` (`tableStrategy`), que vira cartões abaixo de 600 px.
5. **Tour** (`tourCheck`): até 3 passos e menos de 30 s. Com 3 passos, 73% concluem; com 4, só 38%.

## Regras de página

- **Estrutura:** HTML semântico com um h1 e headings em ordem, sem rolagem horizontal de 390 a 1440 px.
- **Herói:** em `100svh`, com a escala display do domínio `fundamentos`.
- **Ritmo das seções:** bloco gigante, bento denso, faixa de números e prova em vídeo ou cena.
- **Componentes:** decidem a própria forma por container query.

## Executar

- `paginas`: landing, artigo, curso, captura e vitrine.
- `componentes-ui`: peça reutilizável com variantes.

## Profundidade

`orientacoes/layout/README.md`. Os principais são o 06 (navegação, overlays e layout) e o 04 (componentes). Receitas: `receitas/layout/`, com navegação, formulários, mobile, i18n, SEO e os casos Booking e LATAM.
