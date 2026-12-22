// Lessons with proof and validity: a lesson is born as a hypothesis, is confirmed or refuted by the waves
// that follow it, expires, and crosses to another site only as a hypothesis again. Pure module: the files
// live in execucao.mjs (per host) and base.mjs (between sites).

const DO_ALVO = ['framework', 'estilo'];
// What makes sense on another site with the same stack; capture, agent and publication failures do not.
const VIAJAM = new Set(['regressao', 'premissa', 'biblioteca', 'build']);

const uniLinha = (t) => String(t ?? '').replace(/\s+/g, ' ').trim();
const semNumeros = (t) => uniLinha(t).toLowerCase().replace(/\d+/g, '#').slice(0, 200);
const ordenada = (stack) => [...new Set((stack ?? []).filter(Boolean).map(String))].sort();
const pacoteDe = (item) => item.slice(0, item.lastIndexOf('@') > 0 ? item.lastIndexOf('@') : item.length);
const finito = (n) => typeof n === 'number' && Number.isFinite(n);

// "next@16", "tailwindcss@4": only the major version, from the map of the target repository.
export function stackOf(mapa) {
  const pacotes = DO_ALVO.map((k) => mapa?.stack?.[k]).filter((x) => x?.pacote).map((x) => {
    const maior = String(x.versao ?? '').match(/\d+/)?.[0];
    return maior ? `${x.pacote}@${maior}` : x.pacote;
  });
  // A static site is a stack too: only a map read whole, with a readable manifest (or none) and pages to
  // serve, says so. A missing or partial map stays unknown.
  const estatico = !pacotes.length && mapa?.parcial === false && mapa.stack && !mapa.stack.manifestoIlegivel && mapa.rotas?.tipo === 'html';
  return ordenada(estatico ? ['estatico'] : pacotes);
}

// Stable across runs: no scores, waves or line numbers. A lesson without area and function (build, agent)
// is told apart by its text with the numbers masked.
export function lessonKey({ tipo, area = null, funcao = null, stack = [], texto = '' }) {
  const partes = [tipo ?? 'outro', area ?? '', funcao ?? '', ordenada(stack).join('+')];
  if (!area && !funcao && texto) partes.push(semNumeros(texto));
  return partes.join('|');
}

export const lessonState = (l) => l?.estado ?? 'hipotese';

// The function a lesson may blame: a decision of the wave that a finding of that same area asked for.
// Without that match nobody is blamed.
export function functionForArea(area, funcoes = [], achados = []) {
  const daArea = new Set((achados ?? []).filter((a) => a.area === area).flatMap((a) => a.funcoes ?? []));
  return (funcoes ?? []).find((f) => daArea.has(f)) ?? null;
}

// What other sites receive of a lesson: a change in any of these is a new line in the shared base.
export const lessonPrint = (l) => JSON.stringify([lessonState(l), l.vigente !== false, l.texto, l.prova, l.esperado ?? null, l.medido ?? null, l.stack ?? []]);

// Unknown stack on either side says nothing; a known one must hold every package of the lesson, same major.
export function sameStack(licao, stack = []) {
  const alvo = new Map(ordenada(stack).map((s) => [pacoteDe(s), s]));
  if (!alvo.size) return true;
  return ordenada(licao?.stack).every((s) => alvo.get(pacoteDe(s)) === s);
}

export function lessonTransition(licao, evento, { stack = [] } = {}) {
  const de = lessonState(licao);
  let estado = de;
  let refutacoes = licao.refutacoes ?? 0;
  let nota = null;
  // Expired is final.
  if (de !== 'vencida') {
    if (evento === 'ajudou') estado = 'confirmada';
    else if (evento === 'refutada') { refutacoes++; estado = de === 'confirmada' ? 'hipotese' : 'vencida'; }
    else if (evento === 'stack-mudou') { estado = 'vencida'; nota = `a stack do alvo mudou para ${ordenada(stack).join(', ') || 'outra'}`; }
    else nota = 'sem evidência atribuível';
  }
  return { ...licao, estado, refutacoes, ultimaTransicao: { evento, de, para: estado, ...(nota ? { nota } : {}) } };
}

// What a measured wave says about a lesson that was in its prompt: only an area the wave worked on, and
// only a move beyond the noise of the site, is evidence.
export function lessonEvent(licao, { areasDaWave = [], areas = [], ruidoDe = () => 0 } = {}) {
  const medida = licao?.area && areasDaWave.includes(licao.area) ? areas.find((a) => a.area === licao.area) : null;
  if (!medida || !finito(medida.delta) || Math.abs(medida.delta) <= ruidoDe(licao.area)) return 'sem-evidencia';
  return medida.delta > 0 ? 'ajudou' : 'refutada';
}

export function validLessons(licoes, { stack = [] } = {}) {
  return (licoes ?? []).filter((l) => l && l.vigente !== false && lessonState(l) !== 'vencida' && sameStack(l, stack));
}

const maisNovas = (a, b) => String(b.data ?? '').localeCompare(String(a.data ?? ''));

// Confirmed first, then the newest hypotheses. Lessons of other sites keep their own slots inside the
// limit, or the ones of the host would always crowd them out.
export function lessonsForPrompt(licoes, { stack = [], perfil = null, limite = 5 } = {}) {
  const validas = validLessons(licoes, { stack, perfil });
  const deFora = validas.filter((l) => l.origem === 'outro-site').slice(0, Math.min(3, limite));
  const daCasa = validas.filter((l) => l.origem !== 'outro-site')
    .sort((a, b) => (lessonState(b) === 'confirmada') - (lessonState(a) === 'confirmada') || maisNovas(a, b))
    .slice(0, limite - deFora.length);
  return {
    confirmadas: daCasa.filter((l) => lessonState(l) === 'confirmada'),
    aTestar: [...daCasa.filter((l) => lessonState(l) !== 'confirmada'), ...deFora],
  };
}

// The latest line of each (host, key) of the shared base wins: it carries the current state.
export function latestLessons(base) {
  const porChave = new Map();
  for (const l of base ?? []) if (l?.chave) porChave.set(`${l.host}\n${l.chave}`, l);
  return [...porChave.values()];
}

export function crossSiteLessons(base, { host, stack = [], perfil = null, limite = 3 } = {}) {
  const alvo = ordenada(stack).join('+');
  if (!alvo || !perfil) return [];
  const vistas = new Set();
  return latestLessons(base)
    .filter((l) => l.host !== host && l.perfil === perfil && ordenada(l.stack).join('+') === alvo && VIAJAM.has(l.tipo) && lessonState(l) !== 'vencida' && l.vigente !== false)
    .sort((a, b) => (lessonState(b) === 'confirmada') - (lessonState(a) === 'confirmada') || maisNovas(a, b))
    .filter((l) => !vistas.has(l.chave) && vistas.add(l.chave))
    .slice(0, limite)
    .map((l) => ({ ...l, estado: 'hipotese', origem: 'outro-site' }));
}

const mediana = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const meio = s.length >> 1;
  return Number((s.length % 2 ? s[meio] : (s[meio - 1] + s[meio]) / 2).toFixed(4));
};

// One row per profile and function over the measured waves. The gain is the change of the overall score in
// the wave, shared by every function of that wave: a clue to test, not a proof of cause.
export function learningTable(corridas) {
  const grupos = new Map();
  for (const linha of corridas ?? []) {
    if (!finito(linha?.medido)) continue;
    for (const funcao of new Set(linha.funcoes ?? [])) {
      const perfil = linha.perfil ?? 'desconhecido';
      const chave = `${perfil}\n${funcao}`;
      const g = grupos.get(chave) ?? { perfil, funcao, ganhos: [], custos: [] };
      g.ganhos.push(linha.medido);
      if (finito(linha.custoUsd)) g.custos.push(linha.custoUsd);
      grupos.set(chave, g);
    }
  }
  return [...grupos.values()]
    .map((g) => ({ perfil: g.perfil, funcao: g.funcao, vezes: g.ganhos.length, ganhoMediano: mediana(g.ganhos), custoMediano: mediana(g.custos) }))
    .sort((a, b) => a.perfil.localeCompare(b.perfil) || b.ganhoMediano - a.ganhoMediano || a.funcao.localeCompare(b.funcao));
}

export const corridasNaBase = (corridas) => new Set((corridas ?? []).map((c) => `${c.host}\n${c.corrida}`)).size;

export function learningTableToMarkdown(tabela) {
  if (!tabela.length) return 'Nenhuma wave medida na base ainda.';
  return [
    '| Perfil | Função | Vezes | Ganho mediano da nota | Custo mediano (US$) |',
    '|---|---|---|---|---|',
    ...tabela.map((t) => `| ${uniLinha(t.perfil)} | ${uniLinha(t.funcao).replace(/\|/g, '/')} | ${t.vezes} | ${t.ganhoMediano} | ${t.custoMediano ?? 'não informado'} |`),
    '',
    'O ganho é o da wave inteira, dividido por todas as funções dela: pista para testar, sem prova de causa.',
  ].join('\n');
}

const MINIMO = 3;

// The suggested change of guide, skill or threshold, with its evidence and the command that opens the PR.
// It only writes a proposal: the owner is the one who changes and opens.
export function learningProposal(corridas, { data, arquivo }) {
  const total = corridasNaBase(corridas);
  const cabeca = [`# Proposta de aprendizado, ${data}`, '', `Base: ${total} corrida(s).`, ''];
  if (total < MINIMO) return [...cabeca, `Ainda não há evidência: são precisas pelo menos ${MINIMO} corridas na base. Nenhuma mudança sugerida.`, ''].join('\n');
  const tabela = learningTable(corridas);
  const repetidas = tabela.filter((t) => t.vezes >= MINIMO);
  const mudancas = repetidas.map((t) => (t.ganhoMediano > 0
    ? `- Perfil ${uniLinha(t.perfil)}: destacar \`${uniLinha(t.funcao)}\` no guia ou na skill (ganho mediano ${t.ganhoMediano} em ${t.vezes} waves).`
    : `- Perfil ${uniLinha(t.perfil)}: rever a indicação de \`${uniLinha(t.funcao)}\` no guia, na skill ou no limiar (ganho mediano ${t.ganhoMediano} em ${t.vezes} waves).`));
  return [
    ...cabeca, '## Evidência', '', learningTableToMarkdown(tabela), '', '## Mudança sugerida', '',
    ...(mudancas.length ? mudancas : [`Nenhuma função apareceu em ${MINIMO} waves ou mais: sem mudança sugerida.`]),
    ...(mudancas.length ? ['', '## Para abrir o PR', '', 'Depois de editar o guia, a skill ou o limiar e fazer o commit:', '', '```',
      `git switch -c aprendizado-${data}`,
      `gh pr create --title "Aprendizado da base, ${data}" --body-file "${arquivo}"`,
      '```'] : []),
    '',
  ].join('\n');
}
