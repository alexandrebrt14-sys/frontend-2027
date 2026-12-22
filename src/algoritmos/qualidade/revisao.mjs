// Reviewer with a response contract and visual judge: builds what is asked of them and validates what
// comes back. Pure functions: the caller runs the models. Parsers never throw.
import { oneLine } from '../codigo/fronteira.mjs';

const VEREDITOS = ['confirma', 'contesta', 'sem-base'];
const PREFERIDAS = ['A', 'B', 'empate', 'nao-mexer'];
const MELHORES = ['A', 'B', 'empate'];

export function reviewContract() {
  return [
    'Responda só com um objeto JSON, neste formato:',
    '{"veredito": "confirma" | "contesta" | "sem-base",',
    ' "criterios": [{"id": "id do critério", "passou": true | false | null, "evidencia": "o que você viu e onde"}],',
    ' "conselho": ["uma frase por item, até 10, para a wave seguinte"]}',
    'veredito: "confirma" o resultado medido, "contesta" com evidência, ou "sem-base" quando não deu para conferir. passou: null quando não deu para conferir.',
  ].join('\n');
}

const falha = (erro) => ({ ok: false, erro });
const objeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const comId = (c) => objeto(c) && typeof c.id === 'string' && c.id.trim() !== '';

// The whole answer, at most inside one code fence, must parse to an object: nothing is cut out of it.
function readObject(texto) {
  if (typeof texto !== 'string') return null;
  const inteiro = texto.trim();
  const cerca = inteiro.match(/^```(?:json)?[ \t]*\r?\n([\s\S]*?)```$/i);
  try {
    const v = JSON.parse(cerca ? cerca[1] : inteiro);
    return objeto(v) ? v : null;
  } catch {
    return null;
  }
}

// A repeated id would count twice; with a list of expected ids, any other one is refused too.
function criteriosValidos(criterios, ids, campos) {
  if (!Array.isArray(criterios) || !criterios.every((c) => comId(c) && campos(c))) return false;
  const esperados = ids && new Set(ids);
  return new Set(criterios.map((c) => c.id)).size === criterios.length && (!esperados || criterios.every((c) => esperados.has(c.id)));
}

export function parseReview(texto, { ids } = {}) {
  const v = readObject(texto);
  if (!v) return falha('resposta vazia ou sem JSON válido');
  if (!VEREDITOS.includes(v.veredito)) return falha('campo "veredito" ausente ou inválido');
  if (!criteriosValidos(v.criterios, ids, (c) => [true, false, null].includes(c.passou) && typeof c.evidencia === 'string')) return falha('campo "criterios" ausente ou inválido');
  if (!Array.isArray(v.conselho) || !v.conselho.every((c) => typeof c === 'string')) return falha('campo "conselho" ausente ou inválido');
  return { ok: true, dados: { veredito: v.veredito, criterios: v.criterios.map(({ id, passou, evidencia }) => ({ id, passou, evidencia })), conselho: v.conselho } };
}

// The numbered rules under "## Sete regras" of the style guide, one criterion each.
export function criteriaFromStyle(textoDoEstiloAprovado) {
  const linhas = String(textoDoEstiloAprovado ?? '').split(/\r?\n/);
  const inicio = linhas.findIndex((l) => /^##\s+Sete regras\s*$/i.test(l));
  if (inicio < 0) return [];
  const regras = [];
  for (const linha of linhas.slice(inicio + 1)) {
    if (/^##\s/.test(linha)) break;
    const m = linha.match(/^(\d+)\.\s+(.+)$/);
    if (m) regras.push({ id: `estilo-${m[1]}`, texto: m[2].replace(/\*\*/g, '').trim() });
  }
  return regras;
}

// Two screenshots under neutral labels: no order in time and nothing written by the executor.
// Each side is one image (`rotuloA`/`rotuloB`) or a set (`imagensA`/`imagensB`): a path, or
// `{ arquivo, largura, posicao }`, where width and position say nothing about which screen came first.
export function judgePrompt({ criterios = [], imagensA = [], imagensB = [], rotuloA = 'A', rotuloB = 'B' } = {}) {
  const conjunto = imagensA.length > 0 || imagensB.length > 0;
  const imagem = (letra, rotulo) => (rotulo === letra ? [] : [`Imagem ${letra}: ${oneLine(rotulo, { max: 1000 })}`]);
  const lado = (letra, imagens) => imagens.map((x, i) => {
    const onde = [x?.largura ? `${x.largura} px` : null, x?.posicao].filter(Boolean).join(', ') || `${i + 1}`;
    return `Lado ${letra}, ${oneLine(onde, { max: 80 })}: ${oneLine(x?.arquivo ?? x, { max: 1000 })}`;
  });
  return [
    conjunto
      ? 'Você julga duas versões da mesma página, o lado A e o lado B. Cada lado é um conjunto de imagens (recortes da tela em posições e larguras diferentes); compare o conjunto, par a par quando houver a mesma largura e posição. Os lados chegam em ordem sorteada. Julgue só pelo que se vê nas imagens; não edite arquivos.'
      : 'Você julga duas telas da mesma página, a imagem A e a imagem B. Elas chegam em ordem sorteada. Julgue só pelo que se vê nas imagens; não edite arquivos.',
    ...(conjunto ? [...lado('A', imagensA), ...lado('B', imagensB)] : [...imagem('A', rotuloA), ...imagem('B', rotuloB)]),
    '',
    'Compare critério por critério, um de cada vez, e só então escolha a preferida. Quando o critério não puder ser visto em uma imagem parada, responda "empate".',
    '',
    '## Critérios',
    '',
    ...criterios.map((c) => `- ${oneLine(c.id, { max: 80 })}: ${oneLine(c.texto, { max: 600 })}`),
    '',
    '## Resposta',
    '',
    'Responda só com um objeto JSON:',
    '{"preferida": "A" | "B" | "empate" | "nao-mexer",',
    ' "criterios": [{"id": "id do critério", "melhor": "A" | "B" | "empate"}],',
    ' "motivo": "uma ou duas frases sobre o que se vê"}',
    'Use "nao-mexer" quando as duas estão boas e mexer não ajuda.',
  ].join('\n') + '\n';
}

export function parseJudgment(texto, { ids } = {}) {
  const v = readObject(texto);
  if (!v) return falha('resposta vazia ou sem JSON válido');
  if (!PREFERIDAS.includes(v.preferida)) return falha('campo "preferida" ausente ou inválido');
  if (!criteriosValidos(v.criterios, ids, (c) => MELHORES.includes(c.melhor))) return falha('campo "criterios" ausente ou inválido');
  if (typeof v.motivo !== 'string') return falha('campo "motivo" ausente ou inválido');
  return { ok: true, dados: { preferida: v.preferida, criterios: v.criterios.map(({ id, melhor }) => ({ id, melhor })), motivo: v.motivo } };
}

// More than half of the judgments asked; a failed one keeps its place, so it never helps a side.
const maioria = (votos, total) => Object.keys(votos).find((k) => votos[k] * 2 > total) ?? 'empate';

// ordem[i] is the label ('A' or 'B') that the screen from before had in judgment i.
export function medianJudgment(julgamentos, { ordem = [] } = {}) {
  const lista = julgamentos ?? [];
  const votos = { antes: 0, depois: 0, empate: 0, 'nao-mexer': 0 };
  const porCriterio = new Map();
  lista.forEach((j, i) => {
    const dados = j?.dados ?? j;
    if (!dados?.preferida || !['A', 'B'].includes(ordem[i])) return;
    const lado = (x) => (x === 'A' || x === 'B' ? (x === ordem[i] ? 'antes' : 'depois') : x);
    votos[lado(dados.preferida)] += 1;
    for (const c of dados.criterios ?? []) {
      if (!porCriterio.has(c.id)) porCriterio.set(c.id, { antes: 0, depois: 0, empate: 0 });
      porCriterio.get(c.id)[lado(c.melhor)] += 1;
    }
  });
  return {
    preferida: maioria(votos, lista.length),
    votos,
    criterios: [...porCriterio].map(([id, v]) => ({ id, melhor: maioria(v, lista.length), votos: v })),
  };
}
