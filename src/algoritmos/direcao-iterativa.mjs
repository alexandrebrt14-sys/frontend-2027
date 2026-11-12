// Directed visual iteration from the "Astra Profundo" course: briefing with reference roles,
// one-variable rounds, continuity note, type and color roles, flow states, comparable rubric,
// art direction sheet, photo brief with crop proof, collection matrix, scroll depth layers,
// 3D format by question, action panel motion and dashboard occupancy.

// Briefing order (chapter 3): task, approved content, format, references, completion criterion.
export const ORDEM_BRIEFING_ASTRA = ['tarefa', 'conteudo', 'formato', 'referencias', 'criterio'];

// Every reference gets one dimension it lends and what stays our own (chapter 3).
export function referenceRoles(referencias) {
  const sugestoes = [];
  const dimensoes = new Set();
  for (const [i, r] of referencias.entries()) {
    if (!r.dimensao) sugestoes.push(`Referência ${i + 1} sem dimensão: diga o que ela empresta (margens, luz, escala do título).`);
    if (!r.proprio) sugestoes.push(`Referência ${i + 1} sem "o que permanece próprio".`);
    if (r.dimensao && dimensoes.has(r.dimensao)) sugestoes.push(`Duas referências disputam "${r.dimensao}": resolva por dimensão.`);
    if (r.dimensao) dimensoes.add(r.dimensao);
  }
  return { ok: !sugestoes.length, sugestoes };
}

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
export const ESTADOS_FLUXO = [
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

// Art direction sheet (chapter 11): three decisions, tested in four situations.
export const DECISOES_DIRECAO = ['atmosfera_e_materialidade', 'sequencia_de_conteudo', 'papel_da_interacao'];
export const SITUACOES_TESTE = ['abertura', 'texto-longo', 'agenda', 'confirmacao'];

// Photo brief (chapter 12): five scene elements; subject on one side, calm area on the other.
export const ELEMENTOS_FOTO = ['sujeito', 'ambiente', 'luz', 'material', 'enquadramento'];

// Crop proof (chapter 12): from a horizontal master, compute crops for at least three ratios,
// keeping the subject inside each crop.
export function cropProof(largura, altura, sujeitoX, proporcoes = ['16:9', '4:5', '9:16']) {
  return proporcoes.map((p) => {
    const [a, b] = p.split(':').map(Number);
    let w = largura;
    let h = Math.round((largura * b) / a);
    if (h > altura) {
      h = altura;
      w = Math.round((altura * a) / b);
    }
    const x = Math.round(Math.max(0, Math.min(largura - w, sujeitoX - w / 2)));
    return { proporcao: p, x, y: Math.round((altura - h) / 2), largura: w, altura: h, contemSujeito: sujeitoX >= x && sujeitoX <= x + w };
  });
}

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

// Image edit request (chapter 13): base, change, preservation, comparison; one change at a time.
export const PASSOS_EDICAO = ['base', 'mudanca', 'preservacao', 'comparacao'];

// Scroll depth (chapter 18): at least 3 planes; the exuberant version uses five with these speeds.
export const CAMADAS_PROFUNDIDADE = [
  { camada: 'fundo', velocidade: 0.2 },
  { camada: 'meio-fundo', velocidade: 0.5 },
  { camada: 'objeto', velocidade: 1.0 },
  { camada: 'texto', velocidade: 1.3 },
  { camada: 'primeiro-plano', velocidade: 1.6 },
];

export function parallaxCss(seletorBase = '.cena', camadas = CAMADAS_PROFUNDIDADE, amplitudePx = 240) {
  const regras = camadas.map((c) => {
    const d = Math.round((1 - c.velocidade) * amplitudePx);
    return `@keyframes prof-${c.camada} { from { transform: translateY(${-d}px); } to { transform: translateY(${d}px); } }\n${seletorBase} [data-camada="${c.camada}"] { animation: prof-${c.camada} linear both; animation-timeline: view(); }`;
  });
  return `@supports (animation-timeline: view()) {\n${regras.join('\n')}\n}\n`;
}

// Scroll capture points for the contact sheet (chapter 18).
export const PONTOS_CAPTURA_ROLAGEM = [0, 0.25, 0.5, 0.75, 1];

// 3D format by the question the visitor asks (chapter 19).
export function explore3d(pergunta) {
  const p = pergunta.toLowerCase();
  if (/alterar|editar|configurar|personalizar/.test(p)) return { formato: 'modelo-editavel', camera: 'orbita com painel de parâmetros' };
  if (/espaço|espaco|percorrer|caminhar|observo|ambiente/.test(p)) return { formato: 'cena-interativa', camera: 'passeio ou trilho na altura do olhar (1,6 m)' };
  if (/frente|verso|lados|ângulos|angulos|peças|pecas/.test(p)) return { formato: 'sequencia-de-vistas', camera: 'vistas fixas com salto' };
  return { formato: 'imagem', camera: 'render único com a câmera da capa' };
}

// Action panel motion (chapter 17): open, choose, confirm. Course: 180 ms and 8 px;
// exuberant version: 280 to 420 ms with spring and a 40 to 60 ms cascade.
export function actionPanelMotion({ exuberante = true } = {}) {
  return exuberante
    ? { estados: ['abrir', 'escolher', 'confirmar'], duracaoMs: [280, 420], cascataMs: [40, 60], mola: true, propriedades: ['transform', 'opacity'] }
    : { estados: ['abrir', 'escolher', 'confirmar'], duracaoMs: [180, 180], deslocamentoPx: 8, propriedades: ['transform', 'opacity'] };
}

// Dashboard occupancy (chapter 24): reserved / capacity, keeping the source values visible.
export function occupancy(reservados, capacidade) {
  const taxa = capacidade > 0 ? reservados / capacidade : 0;
  return { taxa: Number(taxa.toFixed(3)), rotulo: `${reservados}/${capacidade}`, percentual: `${Math.round(taxa * 100)}%`, lotado: reservados >= capacidade };
}

// Pipeline (chapter 29): one original yields six derivatives; review in three passes.
export const REVISAO_TRES_PASSADAS = ['substancia', 'estrutura', 'linguagem'];
export const DERIVADOS_POR_ORIGINAL = 6;
