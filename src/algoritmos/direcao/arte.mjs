// Art direction: direction sheet and its test situations, photo brief, image edit steps and the
// collection matrix with its coherence check.

// Art direction sheet (chapter 11): three decisions, tested in four situations.
export const DECISOES_DIRECAO = ['atmosfera_e_materialidade', 'sequencia_de_conteudo', 'papel_da_interacao'];

export const SITUACOES_TESTE = ['abertura', 'texto-longo', 'agenda', 'confirmacao'];

// Photo brief (chapter 12): five scene elements; subject on one side, calm area on the other.
export const ELEMENTOS_FOTO = ['sujeito', 'ambiente', 'luz', 'material', 'enquadramento'];

// Image edit request (chapter 13): base, change, preservation, comparison; one change at a time.
export const PASSOS_EDICAO = ['base', 'mudanca', 'preservacao', 'comparacao'];

// Collection matrix (chapter 14): four constant axes, four variable ones.
export const COLECAO = {
  constantes: ['luz', 'material', 'paleta', 'composicao'],
  variaveis: ['posicao_da_luz', 'objeto', 'proporcao_de_cor', 'distancia_e_corte'],
};

// Flags a piece that changed something meant to stay constant.
export function collectionCheck(base, peca) {
  const divergencias = COLECAO.constantes.filter((k) => base[k] !== undefined && peca[k] !== undefined && base[k] !== peca[k]);
  return { coerente: !divergencias.length, divergencias };
}
