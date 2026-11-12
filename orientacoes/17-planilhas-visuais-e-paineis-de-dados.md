# Planilhas visuais e painéis de dados
Fonte: curso Claude Sheets, Whiteboards e Data, capítulos 3, 4, 7, 8, 10 e 11 (11/11/2026).

## Essência

Planilha boa guia o olho até uma decisão. A estrutura vem antes da cor: abas com função única, colunas definidas, dado importado separado de cálculo e de recomendação, e toda aba terminando em uma ação (publicar, pausar, revisar, testar, pedir dado). A cor carrega decisão (acima da meta, vencido, sem lead, ausente) e nunca enfeita. Painel é a planilha promovida: resumo executivo no topo, 4 a 5 gráficos coordenados, tabela de exceções e a consulta (SQL) visível sob cada gráfico. A versão exuberante empilha camadas de leitura na mesma tela: escala de calor, barras dentro da célula, sparklines, número principal gigante e filtros que repintam tudo.

Termos: formatação condicional é a regra que pinta a célula conforme o valor; menu suspenso é a lista de escolhas dentro da célula; congelar painel mantém cabeçalho e primeira coluna visíveis na rolagem; SQL é a linguagem de consulta que gera cada gráfico.

## Regras de construção

### Estrutura de abas

1. Peça a planilha como arquivo, descrevendo entregável, abas, colunas, fórmulas e marcação de erro. "Faça uma planilha boa" gera texto; "abas Resumo, Google Ads, Meta Ads; colunas Investimento, Leads, CPL; fórmula com SEERRO; menu de Status" gera arquivo.
2. Cada aba tem uma função única e um nome que a descreve. Conjuntos do curso, para copiar:
   - Controle de campanhas: Resumo, uma aba por canal (Google Ads, Meta Ads, LinkedIn Ads), Dicionário.
   - Priorização de palavras-chave: Keywords, Pontuação, Plano.
   - Backlog editorial: Backlog, Calendário, Capacidade (ou Dicionário).
   - Auditoria on-page: Auditoria, Recomendações, Resumo.
   - Links internos: Páginas, Links sugeridos, Resumo.
   - Decisão de ferramenta: Decisão, Critérios (e Parecer, Tabela_de_impacto).
3. Separe em abas distintas dado importado (CSV colado, intacto), cálculo (fórmulas visíveis) e recomendação (o que fazer). A aba Resumo vem primeiro e é a única que a diretoria abre.
4. Aba Dicionário lista cada coluna e cada opção de menu suspenso com uma frase. Ela é a legenda da planilha.
5. Mantenha as colunas originais do CSV na ordem em que chegaram e acrescente as calculadas à direita (Prioridade, Observação).
6. Limites do Claude Sheets no beta que moldam o desenho: 144 funções, até 100 mil células, sem tabela dinâmica, macro, VBA, Power Query ou DAX, sem dado ao vivo de app conectado. Desenhe dentro disso: importar, calcular, sinalizar, distribuir.

### Cabeçalho, largura, congelar painel, tipografia

7. Cabeçalho em uma linha só, rótulo curto, fundo sólido escuro e texto claro, negrito, alinhado igual ao conteúdo da coluna (texto à esquerda, número à direita). O nome técnico vai no Dicionário.
8. Congele a linha 1 e a coluna A (nome da campanha, termo ou URL) em toda aba com mais de 8 colunas ou 20 linhas. Quem rola vê sempre o que cada linha é.
9. Larguras sugeridas (extensão exuberante, o curso não fixa): coluna de identificador (Canal, Termo) 22 a 32 caracteres; número e moeda 14 a 16; data 12; status e menu suspenso 16; URL 36 a 48 com corte e reticências; observação 48 com quebra de linha. Nada de rótulo cortado no cabeçalho.
10. Algarismos tabulares (mesma largura por dígito) em toda coluna numérica, moeda com símbolo e separador brasileiro (R$ 18.500,00), percentual com uma casa, data DD/MM/AAAA. Números alinhados à direita pela vírgula.
11. Densidade: linha de 28 a 32 px, fonte de 12 a 13 px, zebra sutil (diferença de 3 a 4% de luminosidade). Linhas de total em negrito com borda superior de 2 px.

### Cor e formatação condicional

12. Cor para decisão, nunca para decoração. Toda cor da planilha precisa ter regra escrita no Dicionário.
13. Regras do curso, prontas para reusar:
    - CPL acima da meta (R$ 55 no controle de campanhas, R$ 85 no da Clínica Prisma): amarelo.
    - Leads igual a zero: texto "Sem leads" em vermelho. Nunca CPL R$ 0,00 (a divisão por zero esconde um canal que gastou e não gerou lead).
    - Prioridade de SEO acima de 200: verde; abaixo de 80: cinza.
    - Prazo vencido e status diferente de Publicado: destaque de linha inteira.
    - Página de prioridade alta com menos de 3 links internos recebidos: vermelho.
    - Coluna "Existe no Claude Sheets?" igual a "Não": vermelho.
    - Sensibilidade "alta": vermelho; "média": amarelo; "baixa": verde.
    - Canal com CPL acima da meta: vermelho.
14. Fórmula de CPL que preserva o alerta: `=SE(Leads=0;"Sem leads";SEERRO(Investimento/Leads;"Revisar"))`. Taxa de MQL: `=SEERRO(MQLs/Leads;0)`. Prioridade de palavra-chave: `=SEERRO(Volume*Valor/(Dificuldade+1);0)`.
15. Versão exuberante da escala de cor (extensão): escala contínua de 3 pontos em vez de 2 faixas. Mínimo, mediana e máximo recebem cor saturada em OKLCH: frio azul-petróleo (L 0,55, C 0,13, H 230), neutro quase transparente na mediana, quente laranja (L 0,70, C 0,19, H 55) no extremo ruim. O valor acima da meta ganha também borda esquerda de 3 px na célula. Máximo de 3 famílias de matiz por aba.
16. Camadas extras de leitura dentro da célula (extensão): barra de dados proporcional ao valor (Investimento), ícone de seta de tendência na coluna de variação, sparkline de 12 pontos na coluna de histórico semanal, selo colorido em Status (pílula com cantos 999 px). Uma aba comporta 2 desses recursos por coluna, não mais.
17. Status usa o mesmo vocabulário de cores em todas as abas: Ideia cinza, Briefing azul, Produção âmbar, Revisão violeta, Publicado verde, Pausado cinza escuro. Prioridade: alta, média, baixa em três tons de uma só cor.
18. Menus suspensos padronizam o que é categoria: Intenção (informacional, comercial, transacional, navegação), Status, Prioridade (alta, média, baixa), Sim/Não/Sob aprovação, Ferramenta indicada. Cada opção tem cor própria na formatação condicional.

### Gráficos dentro da planilha

19. A planilha comporta gráficos. Um gráfico por pergunta, com o título escrevendo a conclusão ("LinkedIn Ads gastou R$ 9.600 e gerou 0 leads"), período e denominador visíveis.
20. Gráfico de barra horizontal ordenada para ranking de canais e palavras; coluna agrupada para investimento por canal; linha para semana a semana; matriz 2x2 para prioridade. Eixo de barra começa em zero.
21. Posicione os gráficos ao lado da aba Resumo, alinhados à grade das células (cada gráfico ocupa 6 a 8 colunas e 14 a 18 linhas), com a tabela que o alimenta imediatamente à esquerda.

### Painéis no Claude Data

22. Painel de dados exige fonte conectada (warehouse ou CRM). A planilha do Claude Sheets não alimenta o painel. Defina fonte, período, moeda e fuso antes de desenhar.
23. Estrutura fixa do painel de aquisição: resumo executivo no topo, 4 gráficos (por campanha, por canal, por semana, mais a taxa de MQL) e a seção Revisão de consultas com as SQL sugeridas para certificação.
24. Estrutura fixa do painel de share of voice: resumo, 5 gráficos (por mecanismo, por tema do prompt, por semana, menção de marca contra indicação de URL, cruzamento com SEO), tabela de prompts sem menção e lista de consultas para revisão.
25. Cada gráfico mostra período, filtro aplicado, última atualização e a SQL que o gerou (recolhível, mas presente). Gráfico bonito sem SQL visível não sai do rascunho.
26. Selo "certified" marca a consulta aprovada e some quando a consulta é editada. Mostre o selo como distintivo no canto do gráfico (ícone de escudo, verde) e o rascunho com borda tracejada.
27. Share of voice = respostas válidas que citam a marca dividido por respostas válidas. Exemplo do curso: ChatGPT 12 de 40 (30%), Gemini 9 de 40 (22,5%), Perplexity 15 de 40 (37,5%). Resposta inválida sai do denominador e aparece em contador próprio ("respostas inválidas: N") para a falha de coleta não parecer ausência de marca.
28. Tabela de coleta tem 6 colunas fixas: data_coleta, mecanismo, prompt, marca_citada, concorrentes_citados, resposta_valida. Mostre o tamanho e o recorte da amostra no cabeçalho do painel ("120 respostas, 3 mecanismos, 01 a 31/10/2026").
29. Matriz 2x2 de prioridade de conteúdo: eixo X presença em respostas de IA, eixo Y valor orgânico no site. Quadrantes e tom: alto valor e alta presença (verde, manter e reforçar evidências), alto valor e baixa presença (âmbar, criar conteúdo com perguntas e evidências), baixo valor e alta presença (azul, monitorar concorrentes), baixo valor e baixa presença (vermelho, observar e coletar nova amostra).
30. Separe fato observado de hipótese de causa com rótulos visuais distintos (bloco sólido para fato, bloco tracejado para hipótese). GA4 e Search Console aparecem como contexto de SEO ao lado, em painel à parte da menção em IA.
31. História de dados (narrativa de painel) tem 5 cenas: cada cena com um gráfico semanal, a tabela de páginas afetadas e um resumo de possíveis causas. Contraste de períodos (setembro contra outubro) em duas cores fixas durante toda a história.
32. Versão exuberante do painel (extensão): tema escuro como palco, número principal em 72 a 112 px com delta colorido, 6 a 12 visões coordenadas por um único filtro de período, mapa de calor semana por mecanismo, sparklines nas linhas da tabela, transição de 240 a 360 ms quando o filtro muda.

### Conferência visual de fórmula (caps. 10 e 11)

33. Peça no fim de todo pedido: "liste as células com fórmula". O Claude devolve a lista; exiba-a numa aba própria (Auditoria de fórmulas) com colunas Aba, Célula, Fórmula, O que confere, Ajuste sugerido.
34. Pinte de vermelho o canal com CPL acima da meta e de amarelo o caso especial sem leads. Compare o Resumo com a soma das abas por canal (SOMASES por canal e período) e mostre diferença zero em verde.
35. Matriz de decisão de ferramenta: aba Decisão com colunas Caso, Ferramenta indicada (menu suspenso), Motivo, Risco, Revisão humana, Dono, Prazo; aba Critérios com pesos de 1 a 5 para contexto, complexidade, dado conectado e colaboração; SOMASES soma os pesos por ferramenta; célula sem base mostra "revisar".
36. Parecer de migração: colunas Recurso encontrado, Existe no Claude Sheets? (Sim, Não, Parcial), Impacto (PROCV da aba Tabela_de_impacto), Ação recomendada; "Não" em vermelho; recomendação final em três estados (criar no Claude, continuar no Excel, dividir).
37. Teste de produtividade: colunas Tarefa, Ferramenta, Tempo planejado, Tempo real, Erros encontrados, Retrabalho, Nota do time, Observações; resumo com média de tempo por ferramenta (MÉDIASE) e erros (CONT.SES); "aprovada" quando tempo real <= planejado e erros <= 2.
38. Mapa de risco de campos: aba Inventário com Campo, Necessário?, Sensibilidade (menu suspenso), Uso permitido, Ação; contagem por nível com CONT.SE. Aba Versão_minimizada mostra só os campos de análise (canal, campanha, total de leads).
39. Política em planilha: aba Papéis com Papel, Pode criar?, Pode editar?, Pode certificar?, Pode compartilhar?, Observação; menu Sim, Não, Sob aprovação; CONT.SE conta os "Sim" por papel. Colorir Sim verde, Sob aprovação âmbar, Não cinza.
40. Auditoria de título e metadescrição: título entre 35 e 65 caracteres e metadescrição entre 90 e 155, medidos com NÚM.CARACT.; coluna Status com Curto, Ok, Longo (cor âmbar, verde, vermelho); aba Recomendações só lista o que está fora do critério.

## Formatos visuais

| Formato | Quando usar | Composição | Elementos obrigatórios |
|---|---|---|---|
| Controle de campanhas | Mídia paga por canal | Aba Resumo + uma aba por canal + Dicionário | Colunas Data, Campanha, Investimento, Leads, CPL, Status; SOMASES no Resumo; alerta "Sem leads"; CPL acima da meta em amarelo |
| Priorização de palavras-chave | CSV de SEO | Keywords, Pontuação, Plano | Prioridade = Volume x Valor / (Dificuldade + 1); verde acima de 200, cinza abaixo de 80; PROCV no Plano; menu de Intenção |
| Backlog editorial | Pautas com prazo | Backlog, Calendário por semana, Capacidade | Status e Prioridade em menu; responsável e prazo em toda linha; prazo vencido destacado; CONT.SE por responsável |
| Auditoria on-page | Títulos e metas | Auditoria, Recomendações, Resumo | NÚM.CARACT.; faixas 35 a 65 e 90 a 155; contagem de problemas por tipo |
| Links internos | Cluster de conteúdo | Páginas, Links sugeridos, Resumo | Origem, Destino, Âncora, Motivo, Status; mínimo de 3 links recebidos; vermelho se faltar |
| Matriz de decisão | Escolher ferramenta | Decisão, Critérios | Pesos 1 a 5; SOMASES; "revisar" quando faltar base |
| Auditoria de fórmulas | Antes de exportar | Campanhas, Resumo, lista de células com fórmula | Vermelho acima da meta; zero lead sinalizado; Resumo bate com abas |
| Painel de aquisição | Dado no warehouse | Resumo + 4 gráficos + Revisão de consultas | SQL visível; selo certified; período, filtro e atualização |
| Painel de share of voice | Menção em IA | Resumo + 5 gráficos + tabela de prompts sem menção | Denominador só com resposta válida; matriz 2x2; amostra descrita |
| História de dados | Explicar uma queda | 5 cenas | Gráfico semanal, tabela de páginas, causas possíveis, fato separado de hipótese |

## Prompts prontos

Controle de campanhas com alerta de zero lead (cap. 3 e 4), com a camada visual exuberante acrescentada:

```
Você monta, no Claude Sheets, o controle de campanhas da Loja Aurora (empresa fictícia) para novembro de 2026.
<dados>
Canais: Google Ads, Meta Ads, LinkedIn Ads
Investimentos: R$ 18.500, R$ 12.400, R$ 9.600
Leads: 370, 248, 0
Meta de CPL: R$ 55
</dados>
<regras>
1. Crie abas: Resumo, Google Ads, Meta Ads, LinkedIn Ads e Dicionário.
2. Em cada aba de canal, use colunas Data, Campanha, Investimento, Leads, CPL, Status.
3. Em CPL, use =SE(Leads=0;"Sem leads";SEERRO(Investimento/Leads;"Revisar")).
4. Na aba Resumo, some investimento e leads por canal com SOMASES.
5. Crie menu suspenso em Status: Ativa, Pausada, Em revisão, cada opção com cor própria.
6. Formatação condicional: CPL acima de R$ 55 em amarelo; "Sem leads" em vermelho.
7. Cabeçalho escuro e em negrito, linha 1 e coluna A congeladas, números alinhados à direita com moeda em R$.
8. Dicionário com uma linha por coluna e por cor usada.
9. Um gráfico de barras ordenadas de CPL por canal ao lado do Resumo, com título que diga a conclusão.
10. Não crie tabela dinâmica, macro, VBA, Power Query ou DAX.
</regras>
Formato de saída: crie a planilha no painel e explique as abas em 6 bullets.
Antes de terminar, confira que todas as abas existem e liste as células com fórmula.
```

Priorização de palavras-chave (cap. 4):

```
Você monta, no Claude Sheets, a planilha de priorização de palavras-chave da Loja Aurora (empresa fictícia).
<dados>
Termo | Volume | Valor_comercial_1a5 | Dificuldade_1a100 | Intenção
tênis branco feminino | 5400 | 5 | 62 | comercial
como limpar tênis branco | 2900 | 3 | 38 | informacional
tênis casual para trabalho | 1600 | 4 | 44 | comercial
</dados>
1. Crie as abas Keywords, Pontuação e Plano.
2. Em Keywords, menu suspenso de Intenção: informacional, comercial, transacional, navegação.
3. Em Pontuação, Prioridade =SEERRO(B2*C2/(D2+1);0), colunas Cluster e Página indicada.
4. Em Plano, PROCV puxa Termo e Prioridade da aba Pontuação.
5. Formatação condicional: prioridade acima de 200 em verde; abaixo de 80 em cinza.
6. Cabeçalho escuro, painel congelado, barra de dados proporcional na coluna Prioridade.
7. Não invente volume, dificuldade ou valor fora dos dados enviados.
Formato de saída: planilha com abas criadas, resumo de 5 decisões e lista das células com fórmula.
Antes de terminar, confira que toda palavra-chave tem intenção e que nenhuma divisão gera erro.
```

Auditoria de títulos e metadescrições (cap. 4):

```
Você monta, no Claude Sheets, a auditoria de títulos e metadescrições da Editora Norte (empresa fictícia).
Critérios: título entre 35 e 65 caracteres; metadescrição entre 90 e 155.
1. Crie as abas Auditoria, Recomendações e Resumo.
2. Em Auditoria, NÚM.CARACT. para título e metadescrição.
3. Status_título com SE: Curto, Ok ou Longo. Status_meta: Curta, Ok ou Longa. Ok em verde, fora do critério em âmbar.
4. Em Recomendações, novo título e nova metadescrição só para o que está fora do critério.
5. Em Resumo, conte problemas por tipo com CONT.SE e mostre as contagens em cartões grandes no topo.
Formato de saída: planilha, 3 prioridades de correção e lista das células com fórmula.
```

Painel de aquisição no Claude Data (cap. 7):

```
Você monta, no Claude Data, o painel de aquisição da Loja Aurora (empresa fictícia) usando uma fonte BigQuery já conectada.
<briefing>
Período: 01/10/2026 a 31/10/2026
Objetivo: acompanhar investimento, leads, MQLs e oportunidades por campanha
Público: gerente de marketing e vendas
</briefing>
<regras>
1. Crie gráficos por campanha, canal e semana.
2. CPL = investimento dividido por leads; se leads for zero, marque "Sem leads".
3. Taxa de MQL = MQLs divididos por leads.
4. Mostre a SQL de cada gráfico antes de finalizar.
5. Resumo executivo no topo com número principal grande e variação contra o período anterior.
6. Cada gráfico traz período, filtro e última atualização.
7. Não use dados fora do período informado.
</regras>
Formato de saída: painel com resumo executivo, 4 gráficos e seção Revisão de consultas.
Antes de terminar, confira que cada gráfico tem SQL visível e liste as consultas sugeridas para certificação.
```

Painel de share of voice em IA (cap. 8):

```
Você monta, no Claude Data, o painel de share of voice em IA da Bússola Pet (empresa fictícia).
Período: 01/10/2026 a 31/10/2026. Marca: Bússola Pet.
Tabela de amostra: mart_geo.respostas_ia_2026 (data_coleta, mecanismo, prompt, marca_citada, concorrentes_citados, resposta_valida, url_sugerida).
Tabela SEO: mart_seo.paginas_organicas_2026 (data, url, sessoes, conversoes, consulta_disponivel).
1. Share of voice = respostas válidas que citam Bússola Pet dividido por respostas válidas.
2. Gráficos por mecanismo, tema do prompt e semana.
3. Separe menção de marca de indicação de URL.
4. Mostre a SQL de cada gráfico.
5. Tamanho e recorte da amostra no cabeçalho; contador de respostas inválidas ao lado.
6. Não trate a amostra como todo o mercado; não use GA4 ou Search Console como fonte de menção em IA.
Formato de saída: painel com resumo, 5 gráficos, tabela de prompts sem menção e lista de consultas para revisão.
Antes de terminar, confira que o denominador usa apenas resposta_valida = TRUE.
```

Cruzamento SEO e IA com matriz 2x2 (cap. 8):

```
Você cria, no Claude Data, uma análise de lacunas entre SEO orgânico e respostas de IA para a Bússola Pet (empresa fictícia).
1. Agrupe por tema. Share of voice por tema só com respostas válidas.
2. Some sessões e conversões por tema.
3. Priorize temas com conversões e baixa presença em IA.
4. Desenhe a matriz 2x2: eixo X presença em respostas de IA, eixo Y valor orgânico; quadrantes verde (manter), âmbar (criar conteúdo), azul (monitorar), vermelho (observar).
5. Não afirme causalidade entre menção em IA e conversão.
Formato de saída: matriz de prioridade, SQL usada e lista de 10 temas para conteúdo citável.
```

História de dados (cap. 7):

```
Você cria, no Claude Data, uma história de dados sobre a queda de conversão da Loja Aurora (empresa fictícia), setembro contra outubro de 2026.
1. Narrativa com 5 cenas.
2. Cada cena com gráfico semanal; inclua tabela de páginas afetadas e resumo de possíveis causas.
3. Setembro e outubro em duas cores fixas em todas as cenas.
4. Mostre a SQL dos gráficos usados.
5. Separe fato observado de hipótese, com rótulo visual distinto.
6. Não gere vídeo final sem pedir revisão humana.
```

Auditoria de fórmulas de CPL e conversão (cap. 11):

```
Você audita, no Claude Sheets, as fórmulas de CPL e conversão da Loja Rota Verde (empresa fictícia).
Meta de CPL: R$ 85. Canais: Google Ads, Meta Ads, LinkedIn Ads, orgânico.
1. Aba Campanhas: Canal, Investimento, Leads, Vendas, CPL, Taxa de conversão, Status.
2. CPL: SEERRO(Investimento/Leads;"sem leads"). Conversão: SEERRO(Vendas/Leads;0).
3. Resumo com SOMASES por status.
4. Pinte de vermelho canais com CPL acima da meta.
5. Não transforme divisão por zero em CPL zero; não arredonde antes do cálculo.
Formato de saída: planilha com Campanhas e Resumo. Liste as células com fórmula.
```

## Anti-padrões

- Pedir "uma planilha de marketing boa" sem abas, colunas e fórmulas.
- Transformar divisão por zero em CPL R$ 0,00; o canal que gastou e não gerou lead precisa gritar.
- Cor sem legenda, mais de 3 famílias de matiz numa aba ou cor decorativa que não corresponde a decisão.
- Misturar dado importado, cálculo e recomendação na mesma aba.
- Gráfico bonito sem SQL visível, sem período ou sem denominador.
- Denominador de share of voice com resposta inválida ou com sessões do GA4.
- Amostra pequena apresentada como mercado inteiro.
- Painel de Claude Data apontando para uma planilha do Claude Sheets como fonte.
- Esperar tabela dinâmica, macro, VBA, Power Query ou DAX no Claude Sheets.
- Aprovar o selo "certified" como atalho mental sem conferir período e denominador.
- Rótulo de cabeçalho cortado, números alinhados à esquerda, moeda sem símbolo.

## Referências

- https://claude.com/resources/articles/sheets-whiteboards-data
- https://support.claude.com/en/articles/18324300-get-started-with-claude-sheets
- https://support.claude.com/en/articles/17454700-get-started-with-claude-data
- https://blog.brasilgeo.ai/inteligencia-artificial/claude-sheets-whiteboards-e-data-o-que-sao-e-como-usar/
- https://support.google.com/webmasters/answer/12918484
