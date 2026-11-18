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

Ao confirmar regressão, repetir as mesmas condições e registrar dispersão. O coletor não faz múltiplas execuções nem estima significância automaticamente. Comparações sem protocolo antigo mantêm um aviso de compatibilidade legada.

## Compatibilidade com pesquisa e com a missão

O [caderno de pesquisa](../../pesquisa/2026-09-a-11/RELATORIO.md) separa novidades, bases vigentes, experimentos e preferências do proprietário. Os papers inspiram a separação entre render, ação e requisitos; não validam a rubrica local. Novidades de fornecedor entram somente quando versão, suporte e problema justificarem.

Não muda a missão, a paleta exuberante, as regras de parágrafos, as técnicas de assinatura, a instalação de bibliotecas ou a política de publicação. Preserva a stack do destino e acrescenta profundidade à decisão. O módulo puro não chama LLM, API ou navegador. Capturas continuam em `saida/`, fora do git; nada de instalar um SDK para consultar este catálogo.
