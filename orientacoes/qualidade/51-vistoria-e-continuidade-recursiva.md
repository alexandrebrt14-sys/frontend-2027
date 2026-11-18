# Vistoria final e continuidade recursiva

Fonte: pesquisa documental do curso [Prompt engineering e context engineering](https://alexandrecaramaschi.com/educacao/prompt-engineering-avancado), consultado no navegador em 18/11/2026. Capítulos [O pedido em cinco partes](https://alexandrecaramaschi.com/educacao/prompt-engineering-avancado#oficina-prompts-marketing-estrategia) e [Manter um agente de horas no rumo](https://alexandrecaramaschi.com/educacao/prompt-engineering-avancado#tecnicas-de-contexto-longo). A orientação de escrita foi adaptada ao frontend; afirmações sobre versões e preços dos fornecedores não são dependências deste algoritmo.

## O fechamento faz parte da execução

Depois das cinco waves e da correção final, `runEvolution` confirma a sentinela e captura novamente a versão servida. A vistoria compara essa captura com a linha de base inicial. Uma nota anterior não representa uma entrega cuja publicação falhou. Sem URL de revisão ou confirmação de versão, o resultado fica inconclusivo e o próximo ciclo começa pela verificação da entrega.

A vistoria registra:

- Observações por rota, largura, estado e alvo: persistentes, novas, não reproduzidas ou não confirmadas. “Não reproduzida” descreve a amostra e não atribui causa nem comprova conversão.
- Funções e destinos que desapareceram, inclusive fora do modo de limpeza; devem ter substituição ou jornada comprovada.
- Cobertura parcial, falhas de coleta, diferenças de ambiente e áreas ainda não medidas.
- Leitura de topo, meio e fim por largura, com evidência própria. Salvar um screenshot não significa analisá-lo. A execução automatizada deixa essa leitura pendente até existir registro.
- Limites analíticos, reconciliação com a origem, waves revertidas e escopo que não foi entregue.

Os motivos da amostra e da comparação antes/depois são reunidos sem repetição e acompanham a vistoria e o contexto do prompt de continuidade. Isso inclui razões específicas do modo de limpeza: amostras de captura equivalentes não anulam uma perda de função identificada pela comparação. Nesse caso, a vistoria permanece inconclusiva, sem ganho confirmado, e a retomada prioriza revalidar a entrega e recuperar a jornada.

Os arquivos são `VISTORIA-FINAL.json`, `VISTORIA-FINAL.md`, `PROXIMO-CICLO.json` e `PROMPT-CONTINUACAO.md`. O relatório e a saída textual da execução terminam com o prompt copiável. O JSON do próximo ciclo conserva as oportunidades que não entraram nas cinco waves.

## Cinco waves novas, escolhidas pela evidência

O primeiro ciclo mantém a ordem das cinco etapas de base. O ciclo sugerido tem exatamente cinco waves dinâmicas. Confirmação da entrega vem antes de implementação; perdas de função e regressões observadas precedem novos recursos; contratos de dados, pendências e causas compartilhadas orientam o restante. A prioridade é uma regra ordinal, não estimativa estatística de impacto.

Cada wave informa motivo, entrada, objetivo, prova, aceite, dependência e passagem. Achados da mesma área entram juntos para investigar a causa comum. Ganhos não reproduzidos na comparação entram no conjunto a preservar. Probes já concluídas podem ser passadas em `concluidas` para não voltar à seleção. Uma regressão comprovada justifica reabrir trabalho anterior.

Sem cinco defeitos comprovados, completar com investigações condicionais em superfícies ou estados ainda sem prova. Investigar pode terminar com nenhuma alteração. Não inventar problema para preencher o número de waves, nem impor animações ou gráficos a um pedido de limpeza.

O ciclo termina numa sugestão. Não inicia outra execução sozinho. Na retomada, reler os artefatos, conferir a versão atual, atualizar as fontes relevantes e estabelecer a nova linha de base. Registrar decisões e próximo passo antes de compactar o contexto.

## Fechar uma execução manual

```bash
node src/cli.mjs vistoriar inicial.json final.json --evidencias evidencias.json --repo ../portal --saida saida/portal-ciclo-1
```

O arquivo de evidências aceita este contrato (substituir os exemplos por fatos):

```json
{
  "entrega": {
    "executado": true,
    "capturaFinal": true,
    "sentinelaConfirmada": true,
    "alvo": "https://exemplo.com/portal",
    "sentinela": "identificador-verificado-na-pagina"
  },
  "provasVisuais": [
    {
      "pagina": "https://exemplo.com/portal",
      "largura": 390,
      "trechos": ["topo", "meio", "fim"],
      "evidencia": "capturas/revisao-celular.md",
      "resultado": "Conclusão observada, com referência aos prints analisados."
    }
  ],
  "historico": [],
  "ciclo": 2,
  "concluidas": []
}
```

Esses campos são declarações de evidência do operador. A CLI não autentica o conteúdo de um arquivo nem visita a URL nesse comando. O executor automático verifica a sentinela e faz a captura. Sem evidências, a CLI continua útil: gera a vistoria inconclusiva e um ciclo que começa por obtê-las. Entradas limitadas a 8 MiB por arquivo; o prompt contém um extrato e aponta aos registros completos.

## Escrita do prompt

O material verificado aparece delimitado antes das instruções. Papel, contexto, formato, regras e tarefa têm seções claras. Cada wave possui dados separados das instruções, critérios observáveis e passagem curta. O prompt preserva fatos, marca hipóteses, pede fontes para números e mantém tamanho definido. Não pede raciocínio interno. Atualizações de plataforma precisam de fonte vigente e versão aplicável; a data da pesquisa anterior não garante atualidade.

O fechamento seguinte repete a vistoria, compara com sua linha de base e preserva os ganhos anteriores. Assim a recursão melhora partes adicionais do produto sem transformar a execução numa repetição automática de reformas.
