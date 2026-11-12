// The 18 visual formats from the "Claude Sheets, Whiteboards e Data" course gallery (chapter 12):
// pick a format from the intent of the request, and list the formats with their use.

export const FORMATOS = [
  { id: 'blueprint', nome: 'Blueprint (planta técnica)', uso: 'como as peças de um sistema se encaixam, com medidas', termos: ['encaix', 'arquitetura', 'peças do sistema', 'planta', 'medidas', 'máquina de vendas', 'estrutura técnica'] },
  { id: 'roadmap', nome: 'Roadmap', uso: 'o que cada área entrega em cada mês e o que depende do quê', termos: ['roadmap', 'trimestre', 'por mês', 'entregas', 'depend', 'planejamento de', 'cronograma'] },
  { id: 'handwritten', nome: 'Handwritten (escrito à mão)', uso: 'registrar uma conversa rápida com cara de reunião de verdade', termos: ['retrospectiva', 'reunião', 'anotações', 'à mão', 'brainstorm', 'quadro branco'] },
  { id: 'decision-matrix', nome: 'Decision matrix (matriz de decisão)', uso: 'escolher entre opções com critérios e pesos à vista', termos: ['escolher entre', 'opções', 'critérios', 'pesos', 'priorizar', '2x2', '2×2', 'matriz'] },
  { id: 'flowchart', nome: 'Flowchart (fluxograma)', uso: 'uma automação passo a passo, com decisões de sim ou não', termos: ['automação', 'passo a passo', 'se ', 'sim ou não', 'triagem', 'fluxo de', 'nutrição'] },
  { id: 'infographic', nome: 'Infographic (infográfico)', uso: 'explicar um tema com poucos números grandes e ícones', termos: ['explicar', 'números', 'infográfico', 'resumo visual', 'dados do', 'comparar planos'] },
  { id: 'canvas', nome: 'Canvas', uso: 'pensar um negócio ou programa inteiro em blocos fixos', termos: ['canvas', 'modelo de negócio', 'programa', 'proposta de valor', 'lean'] },
  { id: 'layers', nome: 'Layers (camadas)', uso: 'o que fica por cima e o que sustenta tudo por baixo', termos: ['camadas', 'pilha', 'stack', 'sustenta', 'base da plataforma'] },
  { id: 'cycle', nome: 'Cycle (ciclo)', uso: 'algo que se repete e se realimenta', termos: ['ciclo', 'recorrente', 'se repete', 'realimenta', 'semanal', 'ciclo de vida'] },
  { id: 'diagram', nome: 'Diagram (diagrama de relações)', uso: 'quem conversa com quem e o que passa entre eles', termos: ['integrações', 'quem conversa', 'relações', 'raci', 'entidade', 'conecta'] },
  { id: 'sketchnote', nome: 'Sketchnotes', uso: 'resumir uma palestra ou treinamento de forma memorável', termos: ['palestra', 'webinar', 'treinamento', 'aula', 'resumir', 'sketchnote'] },
  { id: 'iceberg', nome: 'Iceberg', uso: 'separar o sintoma que todos veem das causas escondidas', termos: ['causa', 'por que', 'sintoma', 'escondid', 'raiz do problema', 'cancela'] },
  { id: 'exploded-view', nome: 'Exploded view (vista explodida)', uso: 'as peças de um objeto separadas e numeradas', termos: ['anatomia', 'peças', 'partes de', 'vista explodida', 'componentes da página'] },
  { id: 'tree', nome: 'Tree (árvore)', uso: 'quebrar um resultado em fatores, decisões ou causas', termos: ['árvore', 'arvore', 'decompor', 'fatores', 'métricas do', 'quebrar'] },
  { id: 'timeline', nome: 'Timeline (linha do tempo)', uso: 'marcos em ordem com datas e donos', termos: ['linha do tempo', 'marcos', 'datas', 'dias de', 'histórico', 'jornada de'] },
  { id: 'funil', nome: 'Funil', uso: 'a etapa em que mais gente fica pelo caminho', termos: ['funil', 'conversão', 'etapas', 'abandono', 'teste grátis', 'perda'] },
  { id: 'mapa-mental', nome: 'Mapa mental', uso: 'abrir um tema em ideias e subtemas antes de escrever', termos: ['mapa mental', 'ideias', 'subtemas', 'pauta', 'tema', 'explorar'] },
  { id: 'swimlane', nome: 'Swimlane (raias)', uso: 'passagens de bastão entre áreas e onde demora', termos: ['raias', 'áreas', 'passagem', 'handoff', 'entre times', 'do lead ao cliente', 'swimlane'] },
];

// Scores each format by matched terms; ties keep catalog order. Returns the best and two runners-up.
export function chooseVisualFormat(intencao) {
  const t = ` ${intencao.toLowerCase()} `;
  const ranking = FORMATOS.map((f, i) => ({ ...f, pontos: f.termos.filter((x) => t.includes(x)).length, i }))
    .filter((f) => f.pontos > 0)
    .sort((a, b) => b.pontos - a.pontos || a.i - b.i);
  if (!ranking.length) return { formato: 'infographic', alternativas: ['mapa-mental', 'diagram'], motivo: 'sem termo reconhecido: infográfico como padrão' };
  return { formato: ranking[0].id, alternativas: ranking.slice(1, 3).map((f) => f.id), motivo: `termos reconhecidos: ${ranking[0].pontos}` };
}

export function visualFormat(id) {
  const f = FORMATOS.find((x) => x.id === id);
  if (!f) throw new Error(`Formato desconhecido: ${id}`);
  return f;
}

// Gallery palette (chapter 12): blueprint navy and grid, status colors used by roadmap and funnel.
export const PALETA_GALERIA = {
  blueprintFundo: '#0B3D91',
  blueprintGrade: '#7FB3FF',
  roxo: '#6B2BD9',
  rosa: '#FF3D7F',
  verde: '#00A86B',
  laranja: '#E65100',
  status: { planejado: '#6B2BD9', 'em-curso': '#FF3D7F', entregue: '#00A86B', 'em-risco': '#E65100' },
};

// Type scale for boards and for the final SVG or HTML version (chapter 12), in px.
export const ESCALA_GALERIA = {
  quadro: { titulo: [28, 36], grupos: [18, 22], itens: [15, 18], notas: [12, 14] },
  final: { titulo: [42, 56], destaque: [54, 64], notas: [14, 18] },
};

// Every visual prompt has six blocks (chapter 12). Labels inside shapes stay within 6 words;
// assumptions carry [validar]; final version is at least 2400 px wide, 16:9 when it is a slide.
export const BLOCOS_PROMPT_VISUAL = ['contexto', 'dados', 'estilo_visual', 'regras', 'formato_saida', 'criterio_pronto'];

export function buildVisualPrompt(id, { contexto = '', dados = '', paleta, regras = [], larguraPx = 2400, slide = true, exuberante = true } = {}) {
  const f = visualFormat(id);
  const cores = paleta ?? [PALETA_GALERIA.roxo, PALETA_GALERIA.rosa, PALETA_GALERIA.verde, PALETA_GALERIA.laranja];
  const e = ESCALA_GALERIA.final;
  const estilo = [
    `Paleta em hexadecimal: ${cores.join(', ')}.`,
    `Tipografia: título de ${e.titulo[0]} a ${e.titulo[1]} px, números de destaque de ${e.destaque[0]} a ${e.destaque[1]} px, notas de ${e.notas[0]} a ${e.notas[1]} px.`,
    'Um ícone por conceito, da mesma família.',
    exuberante ? 'Versão exuberante: fundo escuro profundo, cores saturadas, brilho nos destaques, profundidade em camadas e tipografia display.' : '',
  ].filter(Boolean).join('\n');
  const regrasBase = [
    'Rótulo dentro de forma com no máximo 6 palavras; detalhe vai em nota lateral.',
    'Dono sempre por papel; toda suposição leva [validar].',
    ...regras,
  ];
  return [
    `Formato: ${f.nome}, para ${f.uso}.`,
    `<contexto>\n${contexto}\n</contexto>`,
    `<dados>\n${dados}\n</dados>`,
    `<estilo_visual>\n${estilo}\n</estilo_visual>`,
    `<regras>\n${regrasBase.map((r) => `- ${r}`).join('\n')}\n</regras>`,
    `Formato de saída: SVG ou HTML com ${larguraPx} px ou mais de largura${slide ? ', proporção 16:9' : ''}, exportável em PNG.`,
    'Critério de pronto: a pessoa entende a ideia principal em 5 segundos, todos os elementos obrigatórios do formato aparecem e nenhum texto fica cortado.',
  ].join('\n\n');
}
