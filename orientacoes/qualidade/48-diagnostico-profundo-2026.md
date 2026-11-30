# Diagnóstico profundo do destino: evidência antes das cinco waves
Fonte: pesquisa documental em fontes primárias, comunidades de autores, canais e papers, de 01/09 a 17/11/2026; registro em `pesquisa/2026-09-a-11/fontes.json`.

## O que muda na chamada

`diagnosticar` e `evoluir` continuam sendo as entradas. O diagnóstico mantém as onze áreas e a direção exuberante, mas acrescenta cobertura, perfil por página, 18 investigações por subcategoria e evidência dos problemas observados. As cinco waves permanecem sequenciais. A rodada final inclui lacunas de medição, além das oportunidades visuais.

```bash
node src/cli.mjs diagnosticar https://exemplo.com --paginas 5 --larguras 390,768,1440 --json
node src/cli.mjs evoluir https://exemplo.com --repo ../produto --larguras 390,768,1440 --semente 17
```

O segundo comando prepara o trabalho sem executar mudanças. O mapa existente continua informando stack, tokens, componentes e build. A coleta tem teto de 20 páginas e cinco larguras; o padrão continua cinco páginas em 390 e 1440 px. Tablet é uma investigação recomendada e pode ser incluído por `--larguras`.

## Ler o destino em quatro camadas

1. **Finalidade:** identificar a tarefa principal, tipo de cada rota, conteúdo real e referências equivalentes. O perfil automático é inferido; `perfilAmbiguo` pede conferência, não uma troca automática de direção.
2. **Implementação:** consultar mapa, versão instalada, design system, componente e regra CSS vencedora. A causa agrupada por palavras é hipótese até ser confirmada no código.
3. **Experiência:** observar repouso e estados. Quando um menu ou diálogo é acionado, registrar o resultado. Estado não tentado por limite, estado não localizado e erro de captura são coisas diferentes.
4. **Custo:** registrar bytes observáveis, mídia, carregamento, interação e ambiente. Biblioteca detectada no navegador é indício; ausência em `window` não demonstra ausência do pacote.

## O que o algoritmo sabe e o que pede para investigar

| Wave | Subcategorias | Automático | Próxima prova no destino |
|---|---|---|---|
| 1 | Direção, tokens, tipografia, compartilhamento | Rubrica visual existente, CSS legível, perfil por página | Briefing e assinatura; token → regra → estilo; fonte carregada; URLs reais dos assets |
| 2 | Responsividade, jornada, estados, formulários | Composição e navegação existentes; menu/modal que não abriram | Tablet, voltar/avançar, link direto, vazio/erro/sucesso em fixture |
| 3 | Gráficos, tabelas, diagramas, mídia | Estrutura, imagem sem decode e sinais de volume | Pergunta/escala/unidade, filtro e dados reais; zoom/arraste; srcset e poster |
| 4 | Movimento, imersão | Estados e assinatura existentes | Interromper/reverter; GPU real, DPR, memória, perda de contexto e reserva |
| 5 | Plataforma, arquitetura, desempenho, regressão | Erros JS; LCP/CLS por largura; cobertura comparável | Versões e contratos; trace, repetição controlada, cache, bundle e custo |

`investigacoes[].estado = a-verificar` significa trabalho recomendado, nunca teste já executado. `condicional` preserva subcategorias não detectadas para quando briefing ou código justificarem. O prompt leva até quatro investigações aplicáveis por wave; o JSON guarda todas.

O diagnóstico não simula automaticamente pagamento, envio de formulário, exclusão ou atualização de dados. Estados de negócio exigem fixture, prévia ou uma tarefa autorizada. A captura do menu/modal já existente continua limitada a esses gatilhos.

## Contrato de evidência

Um achado novo observável traz `id`, `tipo`, `confianca`, `pagina`, `evidencias`, `fontePesquisa`, `wave`, recomendação e critério. A prova inclui largura, estado ou métrica, valor observado e resultado esperado quando há interação. As recomendações antigas permanecem identificadas como `heuristica`/`inferida`, sem fabricar localizador ou certeza estatística.

As notas expressam as preferências visuais deste projeto. Não são probabilidade de sucesso, taxa de conversão ou benchmark científico. A pontuação de CSS descreve adoção do catálogo e não exige usar todas as APIs.

Dados ausentes recebem `null`, exibido como “não medida”. Uma única página não recebe nota artificial de consistência entre páginas. Sem telas válidas não há nota, perfil inventado nem lista de defeitos visuais. O plano continua disponível, começando pelas provas que faltam.

CSS externo que a CSSOM não permite ler torna a investigação de recursos parcial. Verificar código e estilos computados antes de recomendar uma migração. Falha de recurso contamina a captura; medir de novo antes de atribuir a quebra à direção de arte.

## Comparação e métricas

`compareDiagnoses` compara rota com query, largura, conjunto de estados, cobertura de rolagem, ambiente e áreas medidas. Host de prévia pode mudar. Rota, query, estado ou denominador diferente produz `inconclusiva`, delta `null` e nenhuma lacuna declarada resolvida. Isso aconselha a coleta; não adiciona portão de publicação.

LCP usa a pior tela observada, sem esconder o celular na média do desktop. CLS usa a maior janela da amostra. `inpMs` fica `null`: o coletor não mediu INP de campo. `recursosSemTamanho` e `bytesCompletos` explicitam limites de Resource Timing. FPS de uma captura curta não prova orçamento de GPU durante a interação.

Ao confirmar regressão, repetir as mesmas condições e registrar dispersão. O coletor não repete a captura sozinho; `ruido <diag-1.json> <diag-2.json> ...` mede a amplitude entre diagnósticos do mesmo site sem mudança. Comparações sem protocolo antigo mantêm um aviso de compatibilidade legada.

## Premissas das cinco waves (30/11/2026)

Antes desta revisão, cada wave recebia lacunas ordenadas por gravidade e um veredito pela nota geral: qualquer +1 virava "avançou". Três problemas apareceram ao rodar o diagnóstico em sites reais. A nota não dizia quanto confiava em si mesma; a gravidade não dizia quantos pontos a correção devolve; e o veredito não separava avanço de oscilação. As funções novas ficam em `src/algoritmos/qualidade/premissas.mjs`.

**Confiança por área.** Cada área lista os sinais que alimentam a fórmula e o peso de cada um. A confiança é a parte do peso que a captura realmente mediu, vezes a parte das telas válidas. Base fixa (navegação sem o menu medido parte de 60), eixo de conversão sem dado (vale 50) e métrica ausente (vira zero) contam como não medidos. O diagnóstico traz `areas[k].confianca`, `nivelConfianca` (alta a partir de 0,8, média a partir de 0,5) e `semMedida`. Nos dois sites medidos em 30/11, conversão ficou em 0,5: prova, oferta, objeções e GEO não têm leitura na página e valem 50 de propósito.

**Ganho pela fórmula.** Cada lacuna traz `ganho` (pontos por área quando o sinal chega ao alvo: 0,8 do eixo ou o sinal binário corrigido) e `ganhoGeral` (os mesmos pontos na nota geral, com os pesos e o denominador da nota). O ganho respeita o piso e o teto da nota: cada área guarda a nota sem corte em `areas[k].bruta`, e uma área presa em 0 só sobe quando as correções a tiram de baixo de zero (layout em -29 com rolagem horizontal valendo 75 sobe para 46, não para 75). As correções de uma wave somam antes do corte. Lacuna sem entrada não move a nota; a prova dela é a observação sumir. O ganho fica onde a fórmula conta: "seções sem elemento visual" é da wave 3, mas pesa na composição, que é do layout. No alexandrecaramaschi.com, "sem canvas nem WebGL" tem gravidade 1 e vale +2,9 na nota geral, mais que qualquer lacuna de gravidade 2 do site.

**Modo de cada wave.** `medir-primeiro` quando a confiança das áreas da wave fica abaixo de 0,5; `reconstruir` com déficit ponderado de 30 pontos ou área abaixo de 50 com lacuna grave; `ampliar` com área abaixo de 80 ou lacuna com ganho; `polir` com áreas acima de 80 e lacunas pontuais; `preservar` sem lacuna relevante. O modo limita as decisões (5, 7, 6, 4 e 3). As decisões pedidas por lacunas vêm primeiro, por valor por hora (ganho geral mais metade da gravidade, dividido pelo esforço); as que passam do limite ficam numa linha de extras. As vagas livres vão para decisões do tema da wave, então a wave 4 recebe duração, escalonamento e rolagem em vez de paleta e tipografia.

**Aposta, distância sem lacuna e áreas a proteger.** O prompt de cada wave ganha a seção "Premissas desta wave": a aposta por área ("de 56 para até 89"), o ganho que cai fora da wave e que o veredito dela não enxerga, a distância até a meta que nenhuma lacuna explica (ali decidem a direção e as escolhas livres), o que medir antes de prometer e as áreas vizinhas que a wave costuma derrubar, com piso igual à nota menos o ruído da área (wave 1: layout e desempenho; wave 2: identidade e dados; wave 3: desempenho e layout; wave 4: desempenho e layout; wave 5: movimento e profundidade).

**Ruído medido.** Três diagnósticos seguidos do brasilgeo.ai, sem mudança no site (5 páginas, 390 e 1440 px), deram nota geral 66, 66 e 66; desempenho 52, 50 e 47; consistência 69, 72 e 72; conversão 68, 70 e 70; as outras oito áreas não mexeram. `RUIDO_DA_NOTA` usa 1 ponto na nota geral, 5 em desempenho, 3 em consistência, 2 em conversão e 2 nas demais (um de arredondamento e um de margem). É amplitude de poucas repetições num ambiente, não intervalo de confiança; recalibre com `ruido` quando o coletor mudar.

As premissas são recalculadas logo antes de cada wave, a partir da última medida: o piso e a aposta partem do que está no ar, não do diagnóstico inicial. A wave 3 sob contrato de decisão (painel com tabela ou `--contexto-dados`), a limpeza e o dashboard analítico não apostam pontos visuais; ali valem a tarefa do gestor e a clareza.

**Veredito.** Com as áreas da wave, só conta o movimento além do ruído de cada área: subida sem queda é "avançou", queda sem subida é "regrediu", e quando uma sobe e outra cai o saldo ponderado decide e o motivo cita as duas. "Regrediu" também vale quando a nota geral cai além de 1 ponto mesmo com a wave subindo nas suas áreas. Se nenhuma área da wave tem nota nos dois diagnósticos, decide a nota geral, e o motivo diz isso. "Pronta" usa a meta do plano (melhor referência mais cinco, quando houver), não 80 fixo. A comparação devolve `deltaDaWave`, `motivoVeredito`, `colaterais` (áreas fora da wave que caíram além do ruído) e `premissas`: cada aposta confirmada (passou do ruído e chegou à metade do esperado), parcial, refutada ou sem efeito esperado. Aposta refutada vira lição `premissa` e volta na rodada final como lacuna que pede outra abordagem e lista as funções já tentadas.

## Compatibilidade com pesquisa e com a missão

O [caderno de pesquisa](../../pesquisa/2026-09-a-11/RELATORIO.md) separa novidades, bases vigentes, experimentos e preferências do proprietário. Os papers inspiram a separação entre render, ação e requisitos; não validam a rubrica local. Novidades de fornecedor entram somente quando versão, suporte e problema justificarem.

Não muda a missão, a paleta exuberante, as regras de parágrafos, as técnicas de assinatura, a instalação de bibliotecas ou a política de publicação. Preserva a stack do destino e acrescenta profundidade à decisão. O módulo puro não chama LLM, API ou navegador. Capturas continuam em `saida/`, fora do git; nada de instalar um SDK para consultar este catálogo.
