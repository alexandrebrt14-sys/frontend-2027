// Handoff between waves, written from the record of every wave already finished and never from the
// previous handoff: summarizing a summary is where most is lost between stages. Each line says where it
// comes from. Pure: the texts stay as the executor wrote them; whoever puts them in a prompt quotes them.

const FILE = /[\p{L}\p{N}_.@/\\()\[\]-]*[\p{L}\p{N}_\])-]\.(?:tsx|ts|jsx|mjs|cjs|js|scss|css|html|json|mdx|md|svg|vue|svelte|astro|py)(?![\p{L}\p{N}_])/u;
const EXECUTOR = 'executor, sem conferência';
const CHECKED = 'executor, conferido no registro';

const list = (v) => (Array.isArray(v) ? v.filter((l) => String(l ?? '').trim()) : []);
const signed = (n) => (n > 0 ? `+${n}` : String(n));

// One verdict line per wave, with the area notes condensed in it; losses and failed criteria apart.
function measured(r, verdicts, losses) {
  const rev = r.revisao;
  const verdict = rev?.veredito ?? r.medida;
  const areas = (rev?.areas ?? []).filter((a) => a.delta).map((a) => `${a.titulo ?? a.area} ${a.antes}→${a.depois}`);
  const add = (list, texto) => list.push({ origem: 'medição', texto, wave: r.wave });
  if (verdict) add(verdicts, `wave ${r.wave}${r.revertido ? ' (revertida)' : ''}: ${verdict}${rev?.antes != null && rev.depois != null ? `, nota geral ${rev.antes}→${rev.depois} (${signed(rev.delta ?? rev.depois - rev.antes)})` : ''}${areas.length ? `; ${areas.join(', ')}` : ''}`);
  for (const p of rev?.funcoes?.perdidas ?? []) add(losses, `wave ${r.wave}: função perdida: ${p.funcao} em ${p.pagina} (${p.largura} px)`);
  for (const i of r.aceite?.itens ?? []) if (i.passou === false) add(losses, `wave ${r.wave}: critério reprovado: ${i.texto}`);
}

// What the executor wrote: `passagem` is the whole text kept by the orchestrator; `resumo` is its reading.
function written(r) {
  const s = r.passagem ?? r.resumo ?? {};
  const checked = new Set((r.relato?.linhas ?? []).filter((l) => l.comprovada === true).map((l) => l.linha));
  const line = (text, prefix = '') => {
    const arquivo = String(text).match(FILE)?.[0];
    return { origem: checked.has(text) ? CHECKED : EXECUTOR, texto: `wave ${r.wave}${r.revertido ? ' (revertida)' : ''}: ${prefix}${text}`, ...(arquivo ? { arquivo } : {}) };
  };
  return {
    done: [...list(s.decisoes).map((t) => line(t)), ...list(s.valores).map((t) => line(t, 'valor: ')), ...list(s.naoFuncionou).map((t) => line(t, 'não funcionou: '))],
    next: list(s.proxima).map((t) => line(t, 'ficou para a próxima: ')),
  };
}

// One line of each wave in turn, newest wave first, so an old decision is never crowded out by a recent wave.
function inTurns(groups) {
  const out = [];
  for (let i = 0; groups.some((g) => i < g.length); i++) for (const g of groups) if (i < g.length) out.push(g[i]);
  return out;
}

// Room is split by kind before filling: the request keeps its line and the executor at least half of the
// rest, so a run full of measures never pushes the old decisions out.
export function handoffFromRecord(historico, { pedido = '', limite = 12 } = {}) {
  const records = [...(historico ?? [])].sort((a, b) => b.wave - a.wave);
  const verdicts = [];
  const losses = [];
  for (const r of records) measured(r, verdicts, losses);
  const measures = [...verdicts, ...losses];
  const texts = records.map((r) => ({ wave: r.wave, ...written(r) }));
  const account = ['done', 'next'].flatMap((kind) => inTurns(texts.map((t) => t[kind].map((l) => ({ ...l, wave: t.wave })))));
  const request = String(pedido ?? '').trim() ? [{ origem: 'pedido do dono', texto: String(pedido).trim(), wave: 0 }] : [];
  const cut = request.length + measures.length + account.length > limite;
  const room = Math.max(0, limite - request.length - (cut ? 1 : 0));
  const forExecutor = Math.min(account.length, Math.max(Math.ceil(room / 2), room - measures.length));
  const forMeasures = Math.min(measures.length, room - forExecutor);
  const fits = [...measures.slice(0, forMeasures), ...request, ...account.slice(0, forExecutor)];
  // Read in the order things happened; the sort is stable, so each wave keeps measure before account.
  const lines = fits.sort((a, b) => a.wave - b.wave).map(({ wave, ...line }) => line);
  const left = [[measures.length - forMeasures, 'de medição'], [account.length - forExecutor, 'do executor']].filter(([n]) => n).map(([n, kind]) => `${n} ${kind}`);
  return left.length ? [...lines, { origem: 'medição', texto: `(ficaram fora: ${left.join(', ')}; estão no historico.json da corrida)` }] : lines;
}
