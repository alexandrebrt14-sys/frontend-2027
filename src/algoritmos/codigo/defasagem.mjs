// Stack drift: how far a project's package.json sits from the catalog revised on 19/11/2026
// (stacks/exuberante.json), in major, minor and patch steps, with the upgrade order: patches and minors
// together in one PR, one major per PR with its migration note, young majors under observation and
// previews left alone. Pure: the catalog arrives as an object (catalogFromStack), no file or network.

const DIA = 86400000;
export const OBSERVAR_MAJOR_DIAS = 30;
export const CATALOGO_VELHO_DIAS = 60;

const somarDias = (iso, n) => new Date(Date.parse(iso) + n * DIA).toISOString().slice(0, 10);
const diasEntre = (de, ate) => Math.floor((Date.parse(ate) - Date.parse(de)) / DIA);
const dataBr = (iso) => (iso ? iso.split('-').reverse().join('/') : '');

// "^16.4.1", "~0.184", "16.4", "14" or ">=1.2 <2" -> { major, minor, patch }; tags, URLs, workspaces and
// "*" have no comparable version and return null.
export function parseVersion(spec) {
  if (spec == null) return null;
  const s = String(spec).trim();
  if (!s || s === '*' || s === 'latest' || /^(workspace:|file:|link:|git|github:|https?:|npm:)/.test(s)) return null;
  const m = s.match(/(\d+)(?:\.(\d+|x|\*))?(?:\.(\d+|x|\*))?/);
  if (!m) return null;
  const n = (x) => (x == null || x === 'x' || x === '*' ? null : Number(x));
  return { major: Number(m[1]), minor: n(m[2]), patch: n(m[3]), previa: /-(alpha|beta|rc|canary|next|dev)/i.test(s) };
}

// Whether the declared range already accepts the reference (npm update brings it without editing the
// manifest): caret keeps the major (in 0.x it keeps the minor), tilde keeps the minor.
function faixaAceita(spec, a, b) {
  const s = String(spec).trim();
  if (s.startsWith('^')) return a.major === 0 ? b.major === 0 && a.minor === b.minor && (b.patch ?? 0) >= (a.patch ?? 0) : a.major === b.major && ((b.minor ?? 0) > (a.minor ?? 0) || ((b.minor ?? 0) === (a.minor ?? 0) && (b.patch ?? 0) >= (a.patch ?? 0)));
  if (s.startsWith('~')) return a.major === b.major && a.minor === b.minor && (b.patch ?? 0) >= (a.patch ?? 0);
  return false;
}

// Gap between the declared version and the reference. In 0.x every minor may break, so it counts as a
// major. A reference without minor or patch compares only what it states.
export function versionGap(instalada, referencia) {
  const a = parseVersion(instalada);
  const b = parseVersion(referencia);
  if (!a || !b) return { tipo: 'desconhecida', passos: null, zero: false, pelaFaixa: false };
  if (a.previa) return { tipo: 'previa', passos: null, zero: a.major === 0, pelaFaixa: false };
  const zero = a.major === 0 && b.major === 0;
  const ta = zero ? [a.minor, a.patch] : [a.major, a.minor, a.patch];
  const tb = zero ? [b.minor, b.patch] : [b.major, b.minor, b.patch];
  const nomes = zero ? ['major', 'patch'] : ['major', 'minor', 'patch'];
  for (let i = 0; i < tb.length; i++) {
    if (tb[i] == null) break;
    const x = ta[i] ?? 0;
    if (x === tb[i]) continue;
    if (x > tb[i]) return { tipo: 'adiante', passos: x - tb[i], zero, pelaFaixa: false };
    if (i > 0 && faixaAceita(instalada, a, b)) return { tipo: 'em-dia', passos: 0, zero, pelaFaixa: true };
    return { tipo: nomes[i], passos: tb[i] - x, zero, pelaFaixa: false };
  }
  return { tipo: 'em-dia', passos: 0, zero, pelaFaixa: false };
}

// Flattens stacks/<name>.json into { revisado, pacotes: { nome: { referencia, camada } }, migracoes,
// previas, ordemCamadas }.
export function catalogFromStack(stack = {}) {
  const pacotes = {};
  for (const c of stack.camadas ?? []) for (const [p, v] of Object.entries({ ...(c.pacotes ?? {}), ...(c.dev ?? {}) })) pacotes[p] = { referencia: v, camada: c.camada };
  return { revisado: stack.revisado ?? null, pacotes, migracoes: stack.migracoes ?? {}, previas: stack.previas ?? {}, ordemCamadas: (stack.camadas ?? []).map((c) => c.camada) };
}

// Drift of the project's dependencies (dependencies and devDependencies merged) against the catalog.
// Only packages the catalog knows are judged; an unpinned catalog entry is judged by its migration note.
export function stackDrift(dependencias = {}, catalogo = {}, { hoje = catalogo.revisado ?? null } = {}) {
  const itens = [];
  for (const [pacote, spec] of Object.entries(dependencias)) {
    const ref = catalogo.pacotes?.[pacote];
    if (!ref) continue;
    const mig = catalogo.migracoes?.[pacote] ?? null;
    const referencia = ref.referencia ?? mig?.para ?? null;
    if (referencia == null) continue;
    const gap = versionGap(spec, referencia);
    const jovem = Boolean(mig?.desde && hoje && diasEntre(mig.desde, hoje) < OBSERVAR_MAJOR_DIAS);
    const instalada = parseVersion(spec);
    const nova = mig ? parseVersion(mig.para) : null;
    const naMajorNova = Boolean(instalada && nova && (instalada.major === 0 ? instalada.minor === nova.minor && nova.major === 0 : instalada.major === nova.major));
    // The catalog either adopted the new major (its reference reached it) or is still waiting for it.
    const catalogoEspera = Boolean(mig && versionGap(referencia, mig.para).tipo === 'major');
    const item = {
      pacote, camada: ref.camada, instalada: String(spec), referencia: String(referencia), tipo: gap.tipo, passos: gap.passos, pelaFaixa: gap.pelaFaixa,
      observar: catalogoEspera && jovem && gap.tipo === 'adiante' && naMajorNova ? somarDias(mig.desde, OBSERVAR_MAJOR_DIAS) : null,
      migracao: gap.tipo === 'major' && mig ? { de: mig.de, para: mig.para, nota: mig.nota, url: mig.url, fonte: mig.fonte } : null,
      previa: gap.tipo === 'previa' ? catalogo.previas?.[pacote] ?? { nota: 'Versão de prévia: conferir as notas antes de produção.' } : null,
    };
    itens.push(item);
  }
  const conta = (t) => itens.filter((i) => i.tipo === t).length;
  const resumo = { major: conta('major'), minor: conta('minor'), patch: conta('patch'), emDia: conta('em-dia'), adiante: conta('adiante'), previa: conta('previa'), desconhecida: conta('desconhecida'), pelaFaixa: itens.filter((i) => i.pelaFaixa).length };
  const idadeCatalogo = catalogo.revisado && hoje ? Math.max(0, diasEntre(catalogo.revisado, hoje)) : null;
  const aviso = idadeCatalogo != null && idadeCatalogo > CATALOGO_VELHO_DIAS ? `Catálogo com ${idadeCatalogo} dias: rodar npm view nos pacotes antes de fixar versões.` : null;
  const ordem = upgradeOrder(itens, { ordemCamadas: catalogo.ordemCamadas ?? [] });
  const linhas = [
    `- Defasagem da stack (catálogo de ${dataBr(catalogo.revisado)}): ${resumo.major} major, ${resumo.minor} minor, ${resumo.patch} patch, ${resumo.emDia} em dia${resumo.pelaFaixa ? ` (${resumo.pelaFaixa} pela faixa ^ ou ~: npm update traz a referência)` : ''}.`,
    ...ordem.map((l) => `- ${l.titulo}: ${l.itens.map((i) => descreverItem(l.tipo, i)).join('; ')}.`),
    ...(aviso ? [`- ${aviso}`] : []),
  ];
  return { revisado: catalogo.revisado ?? null, hoje, itens, resumo, ordem, aviso, linhas };
}

function descreverItem(tipo, i) {
  if (tipo === 'major') return `${i.pacote} ${i.instalada} → ${i.referencia}${i.migracao ? ` (${i.migracao.url})` : ''}`;
  if (tipo === 'observar') return `${i.pacote} ${i.instalada} até ${dataBr(i.observar)}`;
  if (tipo === 'previa') return `${i.pacote} ${i.instalada}`;
  if (tipo === 'adiante') return `${i.pacote} ${i.instalada} (catálogo ${i.referencia})`;
  return `${i.pacote}@${i.referencia}`;
}

// Upgrade batches: patches and minors in one PR, then one PR per major in layer order, then what waits
// (young majors, previews) and what is ahead of the catalog (the catalog is the one to update).
export function upgradeOrder(itens = [], { ordemCamadas = [] } = {}) {
  const posicao = (i) => { const p = ordemCamadas.indexOf(i.camada); return p === -1 ? ordemCamadas.length : p; };
  const lotes = [];
  const leves = itens.filter((i) => ['patch', 'minor'].includes(i.tipo));
  if (leves.length) lotes.push({ tipo: 'leve', titulo: 'Lote 1, um PR com os testes do projeto (patches e minors)', itens: leves, comando: `npm install ${leves.map((i) => `${i.pacote}@${i.referencia}`).join(' ')}` });
  const majors = itens.filter((i) => i.tipo === 'major' && !i.observar).sort((a, b) => posicao(a) - posicao(b) || a.pacote.localeCompare(b.pacote));
  if (majors.length) lotes.push({ tipo: 'major', titulo: 'Majors, um PR cada, com a nota de migração lida antes', itens: majors });
  const observar = itens.filter((i) => i.observar);
  if (observar.length) lotes.push({ tipo: 'observar', titulo: 'Em observação (major com menos de 30 dias)', itens: observar });
  const previas = itens.filter((i) => i.tipo === 'previa');
  if (previas.length) lotes.push({ tipo: 'previa', titulo: 'Prévia instalada, conferir antes de produção', itens: previas });
  const adiante = itens.filter((i) => i.tipo === 'adiante' && !i.observar);
  if (adiante.length) lotes.push({ tipo: 'adiante', titulo: 'Projeto adiante do catálogo (atualizar o catálogo)', itens: adiante });
  return lotes;
}
