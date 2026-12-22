// Agreement between the owner's choice on before/after pairs and another source (score or visual judge).
// Also the first reading of the judge on approved against refused images: pair draw and hit count.
// Pure module: no node: imports.

const CLASSES = ['antes', 'depois', 'empate'];
const Z95 = 1.959963984540054;

// A judge saying "do not touch" sees no gain in either side: it counts as a tie.
const verdict = (value, source) => {
  const v = source === 'juiz' && value === 'nao-mexer' ? 'empate' : value;
  return CLASSES.includes(v) ? v : null;
};

function wilson(hits, n) {
  const p = hits / n;
  const z2 = Z95 * Z95;
  const center = (p + z2 / (2 * n)) / (1 + z2 / n);
  const half = (Z95 * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / (1 + z2 / n);
  return [Math.max(0, center - half), Math.min(1, center + half)];
}

// fonte: 'nota' | 'juiz'. Pairs without the owner's choice or without the source's verdict are only counted.
// With n = 0 there is nothing to measure; kappa is also null when chance agreement is already total.
export function agreement(pares, fonte) {
  if (fonte !== 'nota' && fonte !== 'juiz') throw new Error(`Fonte desconhecida: ${fonte} (use nota ou juiz)`);
  const list = Array.isArray(pares) ? pares : pares?.pares ?? [];
  const rows = list
    .map((par) => [verdict(par?.escolha, 'dono'), verdict(par?.[fonte], fonte)])
    .filter(([owner, other]) => owner && other);
  const n = rows.length;
  const semDado = list.length - n;
  if (!n) return { n, concordancia: null, kappa: null, intervalo: null, semDado };
  const hits = rows.filter(([owner, other]) => owner === other).length;
  const concordancia = hits / n;
  // Chance agreement in counts (integers), so the total-agreement case compares exactly.
  const chance = CLASSES.reduce((sum, c) => sum + rows.filter((r) => r[0] === c).length * rows.filter((r) => r[1] === c).length, 0);
  const kappa = chance === n * n ? null : (hits * n - chance) / (n * n - chance);
  return { n, concordancia, kappa, intervalo: wilson(hits, n), semDado };
}

// Small seeded generator (mulberry32): the same seed always draws the same pairs.
function seeded(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Pairs of one approved and one refused item, never repeated. Half of them (give or take one) put the
// approved item under label A, so a judge that always picks one label lands near chance.
export function drawPreferencePairs(itens, { pares = 21, semente = 7 } = {}) {
  const de = (rotulo) => (itens ?? []).filter((i) => i?.rotulo === rotulo);
  const combinacoes = de('aprovado').flatMap((a) => de('recusado').map((r) => ({ aprovada: a.arquivo, recusada: r.arquivo })));
  if (!combinacoes.length) throw new Error('São precisas ao menos uma imagem aprovada e uma recusada.');
  const random = seeded(semente);
  const sorteados = shuffle(combinacoes, random).slice(0, pares);
  const primeira = random() < 0.5 ? 'A' : 'B';
  const outra = primeira === 'A' ? 'B' : 'A';
  const lados = shuffle(sorteados.map((_, i) => (i % 2 ? outra : primeira)), random);
  return sorteados.map((par, i) => ({ id: `par-${i + 1}`, ...par, aprovadaEm: lados[i] }));
}

// A vote with an answer counts in the total; only the approved side counts as a hit (a tie does not).
export function preferenceScore(votos) {
  const respondidos = (votos ?? []).filter((v) => v?.preferida);
  const total = respondidos.length;
  const acertos = respondidos.filter((v) => v.preferida === v.aprovadaEm).length;
  if (!total) return { acertos, total, proporcao: null, intervalo: null, acimaDoAcaso: false };
  const intervalo = wilson(acertos, total);
  return { acertos, total, proporcao: acertos / total, intervalo, acimaDoAcaso: intervalo[0] > 0.5 };
}
