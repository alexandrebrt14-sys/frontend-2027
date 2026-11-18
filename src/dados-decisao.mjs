// Compact rendering of the decision advisor; the complete proposal remains in JSON.
const line = (v) => String(v ?? 'não informado').replace(/\s+/g, ' ').slice(0, 360);

export function decisionDataToMarkdown(p, { wave = null, limite = 6 } = {}) {
  if (!p) return '';
  const stage = p.waves.find((w) => w.wave === wave);
  const detailed = wave === null || wave === 3;
  return [
    '## Dados, contexto e decisão', '',
    `Estado: ${p.estado}; diagnóstico ${p.diagnostico.estado}. Contexto informado não comprova dados ou consultas.`,
    `Decisão: ${line(p.estrategia.decisao)} · ação: ${line(p.estrategia.acao)} · nível: ${p.estrategia.nivel}.`,
    ...(stage ? [`Nesta wave: ${stage.objetivo}`, ...stage.provas.map((s) => `- ${s}`)] : []),
    ...p.diagnostico.prioridades.slice(0, detailed ? limite : 2).map((l) => `- A verificar (${line(l.campo)}): ${line(l.motivo)} Tática: ${line(l.tatica)} [${l.fonte}]`),
    ...(detailed ? [
      '', p.estrategia.criterio,
      ...p.visuais.slice(0, limite).flatMap((v) => [
        `- **${line(v.pergunta)}** → ${v.forma}${v.condicional ? ' (condicional)' : ''}. ${line(v.razao)}`,
        `  Métrica: ${line(v.vinculos.metrica)}; secundária: ${line(v.vinculos.metricaSecundaria)}; dimensões: ${v.vinculos.dimensoes.map(line).join(', ') || 'a definir'}; unidade principal: ${line(v.vinculos.unidade)}; agregação: ${line(v.vinculos.agregacao)}; granularidade: ${line(v.vinculos.granularidade)}.`,
        `  Foco: ${line(v.personalizacao.foco)}. ${v.narrativa.map(line).join(' → ')}.`,
        ...[...v.pendencias.filter((l) => /perguntas\[|metricas\[/.test(l.campo)), ...v.pendencias.filter((l) => !/perguntas\[|metricas\[/.test(l.campo))].slice(0, 3).map((l) => `  Pendência deste visual (${line(l.campo)}): ${line(l.motivo)}`),
        `  Interações: ${v.interacoes.slice(0, 3).map(line).join('; ')}. Prova: ${line(v.prova)}`,
      ]),
      ...(!p.visuais.length ? ['- Sem pergunta e contrato suficientes: levantar o contexto; não inventar KPIs nem conclusões.'] : []),
      ...(p.visuais.length > limite ? [`- Mais ${p.visuais.length - limite} proposta(s) no JSON completo; priorizar pela decisão, sem impor quantidade de gráficos.`] : []),
      ...p.interacoes.map((s) => `- ${s}`),
    ] : []),
    ...(wave === null || wave === 5 || wave === 6 ? [...p.aceite.map((s) => `- Aceite: ${s}`), `Custo: ${p.custo.estado}; ${p.custo.alternativa} ${p.custo.limite}`] : []),
    '- Guia: orientacoes/dados/50-dashboards-decisao-contextual.md; fontes e limites em pesquisa/dashboards-2026/.', '',
  ].join('\n');
}
