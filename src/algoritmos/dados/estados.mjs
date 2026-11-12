// Data states: rate with absence, zero and zero base kept apart, chart state classifier and skeleton policy.

// Chart state classifier (section "Números, datas e estados").
export function chartState({ carregandoMs = 0, atualizando = false, credencial = true, fonteNoAr = true, pontos = 0, massa = Infinity, massaMinima = 100, dataDado, dataRotina } = {}) {
  if (!credencial) return 'sem-credencial';
  if (!fonteNoAr) return 'fonte-fora-do-ar';
  if (carregandoMs > 0) return carregandoMs < 1000 ? 'carregando-sem-nada' : 'carregando-esqueleto';
  if (atualizando) return 'atualizando';
  if (!pontos) return 'sem-serie';
  if (massa < massaMinima) return 'sem-massa';
  if (dataDado && dataRotina && new Date(dataDado) < new Date(dataRotina)) return 'dado-atrasado';
  return 'pronto';
}

// Skeleton policy: nothing below 1 s, skeleton from 1 to 10 s, progress above 10 s;
// pulse of 1 s repeated 3 times, line widths 100/85/60%, fade-in of 240 ms.
export function skeletonPolicy(esperaMs) {
  if (esperaMs < 1000) return { forma: 'nada' };
  if (esperaMs <= 10000) return { forma: 'esqueleto', pulsoMs: 1000, repeticoes: 3, larguras: ['100%', '85%', '60%'], entradaMs: 240 };
  return { forma: 'progresso-com-etapa' };
}

// Rate with the source values visible (replaces the former rateCell and occupancy): absence, zero and zero
// base stay apart, and the label keeps numerator and denominator (30/40).
export function rate(numerador, base) {
  if (numerador === null || numerador === undefined || base === null || base === undefined) return { valor: null, rotulo: 'Sem informação', estado: 'sem-informacao' };
  if (base === 0) return { valor: null, rotulo: 'Sem base', estado: 'sem-base' };
  const valor = numerador / base;
  return { valor: Number(valor.toFixed(3)), rotulo: `${numerador}/${base}`, percentual: `${Math.round(valor * 100)}%`, estado: 'ok', completo: numerador >= base };
}
