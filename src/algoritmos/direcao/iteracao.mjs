// Directed iteration: one-variable rounds, continuity note, type and color roles, flow steps,
// comparable rubric between versions and review widths.

// One-variable round (chapter 4): hypothesis in three parts and a list of what is preserved.
export function iterationRound({ variaveis = [], hipotese = {}, preservar = [] }) {
  const sugestoes = [];
  if (variaveis.length !== 1) sugestoes.push(`A rodada muda ${variaveis.length} variáveis; mude uma por vez.`);
  for (const parte of ['observacao', 'efeito', 'mudanca']) if (!hipotese[parte]) sugestoes.push(`Hipótese sem ${parte}.`);
  if (!preservar.length) sugestoes.push('Liste o que fica preservado nesta rodada.');
  return { ok: !sugestoes.length, sugestoes, ciclo: ['observar', 'propor', 'preservar', 'comparar'] };
}

// Continuity note (chapter 5): five fields; each item labeled approved, reference or exploration.
export const NOTA_CONTINUIDADE = ['resultado_atual', 'decisao_e_motivo', 'materiais_de_referencia', 'evidencia', 'proxima_entrega'];

export const ROTULOS_ITEM = ['aprovado', 'referencia', 'exploracao'];

// Six type and color roles (chapter 7) and the specimen the sample must show.
export const FUNCOES_TIPO_COR = ['titulo', 'corpo', 'apoio', 'acao', 'superficie', 'estado'];

export const AMOSTRA_TIPOGRAFIA = ['título curto', 'título longo', 'corpo com acentos', 'rótulos', 'horários', 'botão', 'confirmação'];

// Seven flow states (chapter 8), each with the visitor question and the button label.
export const ETAPAS_FLUXO = [
  { estado: 'inicio', pergunta: 'o que é isto e o que faço aqui?', botao: 'Escolher horário' },
  { estado: 'selecao', pergunta: 'qual opção é a minha?', botao: 'Escolher horário' },
  { estado: 'preenchimento', pergunta: 'o que preciso informar?', botao: 'Confirmar reserva' },
  { estado: 'envio', pergunta: 'está funcionando?', botao: 'Enviando' },
  { estado: 'correcao', pergunta: 'o que corrijo sem perder o que digitei?', botao: 'Confirmar reserva' },
  { estado: 'sem-horarios', pergunta: 'e agora, para onde vou?', botao: 'Ver outras datas' },
  { estado: 'conclusao', pergunta: 'deu certo, e com quais dados?', botao: 'Adicionar à agenda' },
];

// Comparable rubric (chapter 10): five criteria scored per version, defined before preference.
export const RUBRICA_INTERFACE = ['clareza', 'escolha', 'coerencia', 'conclusao', 'adaptacao'];

export function compareVersions(notas) {
  const versoes = Object.keys(notas);
  const total = Object.fromEntries(versoes.map((v) => [v, RUBRICA_INTERFACE.reduce((s, c) => s + (notas[v][c] ?? 0), 0)]));
  const porCriterio = Object.fromEntries(RUBRICA_INTERFACE.map((c) => {
    const ordenadas = [...versoes].sort((a, b) => (notas[b][c] ?? 0) - (notas[a][c] ?? 0));
    return [c, ordenadas[0]];
  }));
  const vencedora = [...versoes].sort((a, b) => total[b] - total[a])[0];
  return { total, porCriterio, vencedora };
}

// Three review widths chosen by content (chapter 9); defaults when the content gives none.
export function reviewWidths(quebras = [1440, 820, 390]) {
  const [ampla, intermediaria, estreita] = [...quebras].sort((a, b) => b - a);
  return { ampla, intermediaria, estreita, testes: ['título mais longo', 'texto ampliado'], unidade: ['nome da visita', 'horário', 'ação'] };
}
