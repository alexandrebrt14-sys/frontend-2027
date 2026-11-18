# Dashboards densos pela decisão, pelo contexto e pelos dados

Fonte: pesquisa documental de fontes primárias em 17/11/2026, registrada em `pesquisa/dashboards-2026/fontes.json`.

Use `diagnoseDecisionData(contexto)` e `planDecisionDashboard(contexto)` antes de escolher gráficos para um painel. As funções produzem diagnóstico do **briefing** e propostas. Elas não consultam o banco, não validam estatísticas e não transformam um screenshot em contrato de dados.

## Contrato de entrada

```json
{
  "persona": {"papel": "Gestora comercial", "nivel": "tatico", "experiencia": "conhece o funil"},
  "decisao": {
    "pergunta": "Qual canal merece investigação antes de realocar verba?",
    "acao": "Abrir a coorte do canal e conferir a base",
    "horizonte": "próxima semana", "cadencia": "diária"
  },
  "dados": {
    "origem": "consulta_conversao", "granularidade": "canal por dia",
    "atualizadoEm": "2026-11-17T12:00:00Z", "agora": "2026-11-17T12:10:00Z", "slaMinutos": 60,
    "periodo": {"inicio": "2026-11-01", "fim": "2026-11-16"},
    "metricas": [{
      "id": "conversao", "tipo": "proporcao", "unidade": "%",
      "definicao": "Pedidos únicos por visita elegível", "agregacao": "razao-das-somas",
      "aditiva": false, "calculo": {"numerador": "pedidos", "denominador": "visitas"}
    }],
    "dimensoes": [{"id": "canal", "tipo": "categoria", "cardinalidade": 8}],
    "qualidade": {"ausentes": 0, "duplicados": 0, "invalidos": 0},
    "volume": {"linhas": 5000, "pontos": 120, "bytes": 4000}
  },
  "perguntas": [{
    "id": "canais", "pergunta": "Comparar conversão por canal", "intencao": "comparar",
    "metrica": "conversao", "dimensoes": ["canal"], "acao": "Investigar o canal selecionado", "prioridade": 1
  }],
  "preferencias": {"densidade": "alta"}
}
```

O exemplo é uma fixture, não medição de um negócio. Zero de qualidade só deve ser informado após medir a população correspondente. `agora` é opcional e explícito para permitir cálculo determinístico de defasagem; omiti-lo não faz a função consultar o relógio.

Níveis: `executivo`, `tatico`, `operacional`. A personalização usa papel, experiência, horizonte, densidade, pergunta, métrica e dimensões. Sem um campo, a saída registra **não informado**. Identidade de pessoa não é inferida. Nível executivo destaca desvio, opções e impacto; tático destaca segmentos e alocação; operacional destaca exceções e próximo passo. As definições das métricas continuam as mesmas.

Intenções: `monitorar`, `comparar`, `distribuicao`, `relacao`, `funil`, `coorte`, `geografia`, `previsao`, `cenario`, `decompor`. Sem intenção explícita, a classificação pelo texto é uma hipótese a confirmar. Para dispersão, informe `metricaSecundaria` e duas medidas distintas pareadas na mesma unidade de observação. Para previsão, identifique dimensão `tipo: temporal` e `analise.modelo: {validado: true, backtest: "...", intervalo: "..."}`; esses campos pedem prova, não a substituem. Para cenário, informe `analise.premissas`.

## Sinal, explicação e ação

Cada visual devolve pergunta, forma, razão, vínculos aos dados, personalização, sequência de leitura, interação, estados, prova e pendências. Escolha somente as vistas que ajudam a decisão. Uma tela operacional pode ser densa; não há obrigação de criar gráfico para cada seção.

| Contexto | Proposta visual | Verificação que muda a decisão |
|---|---|---|
| Meta e acompanhamento | Indicador com referência e histórico | Meta tem direção e base comparável; pico é investigado com calendário e sazonalidade |
| Comparação | Barras ordenadas e detalhe por segmento | Mesmo denominador, população e período; o agregado não encobre mudança de composição |
| Variabilidade | Distribuição com quantis e extremos | Média não substitui caudas; tamanho do grupo e método ficam visíveis |
| Relação | Dispersão segmentada | Pares e unidade são compatíveis; associação não vira causalidade |
| Jornada e retenção | Etapas com base ou matriz de coortes | Entrada, elegibilidade, sequência e janela são coerentes; coorte incompleta é identificada |
| Território | Símbolos para volume; coroplético para intensidade normalizada | A geografia muda a decisão; base pequena e comparação entre regiões ficam explícitas |
| Previsão | Histórico separado de intervalo preditivo | Backtest temporal contra baseline e erro por horizonte; sem prova, manter histórico |
| Cenário | Sensibilidade e premissas editáveis | Relações assumidas e limites são visíveis; restaurar o cenário base |
| Desvio do total | Cascata quando aditiva; comparação de componentes quando não | Componentes reconciliam com o total; usuários distintos, saldos e taxas não são somados cegamente |

## Estatística e qualidade

Taxa exige numerador, denominador e elegibilidade. Uma média de taxas só serve quando a ponderação e a população tornam a operação correta. Denominador zero é **não calculável**; base anterior zero não produz percentual de crescimento. Intervalos e tamanho efetivo são necessários quando há amostragem ou inferência. Comparações entre grupos pedem inspeção de composição; o algoritmo levanta a investigação de Simpson sem afirmar que o paradoxo ocorreu.

Experimentos pedem unidade de randomização, checagem da amostra, efeito mínimo relevante, incerteza e tratamento de multiplicidade em `analise`. Magnitude e consequência prática acompanham a evidência. Nenhum valor de p isolado determina a decisão. Extremos, ausentes e inconsistências são apontados e investigados; nenhuma regra remove dados automaticamente.

## Dinâmica e integração nas waves

1. **Fundação:** explicitar tarefa, público e contratos; manter linguagem e cores semânticas consistentes.
2. **Estrutura:** organizar resumo → segmento → detalhe → ação; preservar filtros, período e retorno.
3. **Dados:** implementar propostas vinculadas ao modelo; reconciliar medidas e exibir estados incompletos.
4. **Movimento:** explicar a atualização e a relação entre vistas; evitar reposicionar objetos durante a decisão sem indicação.
5. **Verificação:** conferir consulta, payload, memória, interação, recuperação e conclusão da tarefa.

Filtros devem ter estado visível, limpeza e desfazer; resposta antiga não sobrescreve seleção recente. Exportação deve usar a mesma população da tela. Adaptação do painel informa seu motivo e permite restaurar a vista anterior; nenhuma proposta executa ação de negócio.

## Limites e custo

O planejador limita a leitura a 64 métricas, 64 dimensões e 32 perguntas e sinaliza contexto parcial. Recebe metadados, não um dump de linhas. Reusa `chartForQuestion` e `renderTechnique`; os limites por quantidade de pontos são aproximações locais, a confirmar no dispositivo e na biblioteca instalada. Sem volume informado, renderer e bytes ficam `null`.

Preferir agregação e filtros na origem, detalhes sob demanda, tabelas virtualizadas quando o volume exigir e redução de séries que preserve extremos relevantes. Medir consulta, payload, desenho, memória e atualização antes de ampliar recursos. Nenhuma dependência, mídia ou chamada de API é adicionada por essas funções.
