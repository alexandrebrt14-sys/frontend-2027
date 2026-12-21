// Agreement between the owner's choice on before/after pairs and another source (score or visual judge).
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
