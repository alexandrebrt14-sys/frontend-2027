// Navigation: form by number of destinations, batch per load, mega menu delay, command palette,
// URL state, reading time, scroll-spy and reading map, product tour.

export function navForm(destinos, { celular = false } = {}) {
  if (celular && destinos <= 5) return { forma: 'barra-inferior', motivo: '3 a 5 seções principais no polegar' };
  if (destinos <= 7) return { forma: 'barra-de-links', motivo: '5 a 7 links cabem na barra' };
  if (destinos <= 12) return { forma: 'lista-suspensa', motivo: 'até 8 itens por categoria, no máximo 2 níveis' };
  if (destinos <= 50) return { forma: 'mega-menu', motivo: 'muitos destinos agrupados por categoria', extra: 'paleta de comandos' };
  return { forma: 'mega-menu-com-paleta', motivo: 'acima de 50 páginas, mega menu e paleta de comandos' };
}

// Items per load (rule 16): visual catalog 100 to 150 on desktop, spec list 50 to 100, mobile 15 to 30.
export function batchSize({ celular = false, visual = true } = {}) {
  if (celular) return { min: 15, max: 30 };
  return visual ? { min: 100, max: 150 } : { min: 50, max: 100 };
}

// Mega menu hover intent (guide section "Mega menu"): open after 300 to 500 ms of hover;
// focus and click open immediately.
export const MEGA_MENU_ATRASO_MS = { min: 300, max: 500 };

const semAcento = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// Command palette score (rule 38): prefix 3, contains 2, subsequence 1, zero drops; up to 14 results.
export function commandScore(consulta, rotulo) {
  const q = semAcento(consulta.trim());
  const r = semAcento(rotulo);
  if (!q) return 0;
  if (r.startsWith(q) || r.split(/\s+/).some((p) => p.startsWith(q))) return 3;
  if (r.includes(q)) return 2;
  let i = 0;
  for (const ch of r) if (ch === q[i]) i++;
  return i === q.length ? 1 : 0;
}

export function commandSearch(consulta, itens, { maximo = 14, recentes = [] } = {}) {
  if (!consulta.trim()) return recentes.slice(0, 5);
  return itens
    .map((it, ordem) => ({ it, ordem, nota: commandScore(consulta, it.rotulo ?? it) }))
    .filter((x) => x.nota > 0)
    .sort((a, b) => b.nota - a.nota || a.ordem - b.ordem)
    .slice(0, maximo)
    .map((x) => x.it);
}

// URL state validation (rule 23): order az or za, page 1 to 99, search up to 80 characters.
export function validateUrlState(params) {
  const p = new URLSearchParams(params);
  const corrigido = {};
  const ordem = p.get('ordem');
  corrigido.ordem = ordem === 'za' ? 'za' : 'az';
  const pagina = Number.parseInt(p.get('pagina') ?? '1', 10);
  corrigido.pagina = Number.isFinite(pagina) ? Math.min(99, Math.max(1, pagina)) : 1;
  corrigido.busca = (p.get('busca') ?? '').slice(0, 80);
  const mudou = (ordem ?? 'az') !== corrigido.ordem || String(p.get('pagina') ?? '1') !== String(corrigido.pagina) || (p.get('busca') ?? '') !== corrigido.busca;
  return { ...corrigido, substituirUrl: mudou };
}

// Reading time (rule 44): words / 200, rounded up.
export function readingMinutes(texto) {
  const palavras = texto.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(palavras / 200));
}

// Scroll-spy (rule 36): thresholds 0.1, 0.35, 0.6 and 0.9; the section with the largest visible
// ratio wins; label "N de M".
export const LIMIARES_SCROLL_SPY = [0.1, 0.35, 0.6, 0.9];

export function scrollSpyPick(razoes) {
  const entradas = Object.entries(razoes);
  const [vencedora] = entradas.reduce((m, e) => (e[1] > m[1] ? e : m), ['', -1]);
  const indice = entradas.findIndex(([k]) => k === vencedora);
  return { secao: vencedora, rotulo: `${indice + 1} de ${entradas.length}` };
}

// Product tour (rule 45): completion falls with length; keep it to 3 steps and under 30 s.
export const CONCLUSAO_TOUR = { 3: 0.73, 4: 0.38, 5: 0.25, 7: 0.08 };

export function tourCheck(passos, segundos) {
  const sugestoes = [];
  if (passos > 3) sugestoes.push(`Tour com ${passos} passos; com 3 a conclusão fica em 73%, com 4 cai para 38%.`);
  if (segundos >= 30) sugestoes.push('Tour com 30 s ou mais; mantenha abaixo de 30 s.');
  return { ok: !sugestoes.length, sugestoes };
}

export function readingMapEnabled(titulos) {
  return titulos >= 2;
}

export const RESUMO_ACIMA_DE_PALAVRAS = 600;
