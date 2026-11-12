// Taxonomy loader and planner: turns a request into the ordered plan an agent follows
// (domains, pipeline category, skills to load, decisions with the function that answers each one,
// guides to read and commands to run). Reads taxonomia.json and categorias/*/categoria.json.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = fileURLToPath(new URL('../', import.meta.url));

export function loadTaxonomy(raiz = RAIZ) {
  return JSON.parse(readFileSync(join(raiz, 'taxonomia.json'), 'utf8'));
}

export function loadCategoryTriggers(raiz = RAIZ) {
  const pasta = join(raiz, 'categorias');
  return readdirSync(pasta, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(pasta, d.name, 'categoria.json')))
    .map((d) => {
      const j = JSON.parse(readFileSync(join(pasta, d.name, 'categoria.json'), 'utf8'));
      return { nome: d.name, dominio: j.dominio, gatilhos: j.gatilhos ?? [], titulo: j.titulo };
    });
}

export const normalizar = (t) => ` ${t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()} `;

const escapar = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// A trigger matches at the start of a word, so "grafico" matches "graficos" but not "infografico".
// A trailing space in the trigger ("er ", "post ") demands a whole word, so "er " does not match "erro".
export const gatilhoRegex = (g) => new RegExp(`(^|[^a-z0-9])${escapar(normalizar(g).trim())}${/s$/.test(g) ? '(?![a-z0-9])' : ''}`);
const pontos = (texto, gatilhos) => gatilhos.filter((g) => gatilhoRegex(g).test(texto)).length;

// Plan for a request. Direction always opens, the visual base (fundamentos) always follows and
// quality always closes; when nothing matches, the request is treated as a page (layout).
export function plan(pedido, { taxonomia = loadTaxonomy(), categorias = loadCategoryTriggers() } = {}) {
  const texto = normalizar(pedido);
  const notas = Object.fromEntries(Object.entries(taxonomia.dominios).map(([id, d]) => [id, pontos(texto, d.gatilhos)]));
  const { inicio, base, fim, decisoesDaBase } = taxonomia.sempre;
  let meio = taxonomia.ordem.filter((id) => id !== inicio && id !== fim && notas[id] > 0);
  if (!meio.length) meio = ['layout'];
  // The visual base (palette, display scale, tokens) enters every plan; in full when asked for.
  const baseParcial = !meio.includes(base);
  const dominios = [inicio, ...(baseParcial ? [base] : []), ...meio, fim];

  // Ties go to the category whose trigger appears first: the opening noun is usually the piece.
  const primeiro = (gatilhos) => Math.min(...gatilhos.map((g) => {
    const m = texto.search(gatilhoRegex(g));
    return m < 0 ? Infinity : m;
  }));
  const candidatas = categorias
    .filter((c) => meio.includes(c.dominio) || (c.dominio === base && !baseParcial))
    .map((c) => ({ ...c, nota: pontos(texto, c.gatilhos) + (notas[c.dominio] ?? 0) / 10, posicao: primeiro(c.gatilhos) }))
    .map((c, _, todas) => ({ ...c, nota: c.nota + (c.nota >= 1 && c.posicao === Math.min(...todas.filter((o) => o.nota >= 1).map((o) => o.posicao)) ? 0.5 : 0) }))
    .sort((a, b) => Math.floor(b.nota) - Math.floor(a.nota) || a.posicao - b.posicao || b.nota - a.nota);
  const categoria = candidatas.find((c) => c.nota >= 1)?.nome ?? 'paginas';

  const passos = [];
  for (const id of dominios) {
    const decisoes = id === base && baseParcial ? taxonomia.dominios[id].decisoes.slice(0, decisoesDaBase) : taxonomia.dominios[id].decisoes;
    decisoes.forEach((d, i) => passos.push({ dominio: id, passo: passos.length + 1, ordemNoDominio: i + 1, decisao: d.decisao, funcao: d.funcao ?? null, cli: d.cli ? `node src/cli.mjs ${d.cli}` : null }));
  }
  const skills = [taxonomia.orquestrador, ...new Set(dominios.map((id) => taxonomia.dominios[id].skill))].filter((s, i, a) => a.indexOf(s) === i);
  const ler = dominios.filter((id) => !(id === base && baseParcial)).flatMap((id) => taxonomia.dominios[id].orientacoes.filter((o) => o.papel === 'principal').map((o) => o.arquivo));

  return {
    pedido,
    dominios,
    notas,
    categoria,
    skills,
    passos,
    ler,
    executar: [`node src/cli.mjs gerar ${categoria} --brief "<briefing montado no passo 1>" --simular`, `node src/cli.mjs gerar ${categoria} --brief briefing.md --teto 1.00`],
    auditar: 'node src/cli.mjs exuberancia <artefato>',
  };
}

// Markdown version of the plan, short enough to paste into an agent context.
export function planToMarkdown(p) {
  const linhas = [
    `# Plano: ${p.pedido}`,
    '',
    `Domínios, na ordem: ${p.dominios.join(' > ')}`,
    `Categoria do pipeline: \`${p.categoria}\``,
    `Skills a carregar: ${p.skills.map((s) => `\`${s}\``).join(', ')}`,
    '',
    '## Decisões em ordem',
    '',
    ...p.passos.map((s) => `${s.passo}. [${s.dominio}] ${s.decisao}${s.funcao ? ` — \`${s.funcao}\`` : ''}${s.cli ? ` — \`${s.cli}\`` : ''}`),
    '',
    '## Ler só se o passo pedir',
    '',
    ...p.ler.map((a) => `- \`${a}\``),
    '',
    '## Executar',
    '',
    ...p.executar.map((c) => `- \`${c}\``),
    `- Auditar: \`${p.auditar}\``,
  ];
  return linhas.join('\n') + '\n';
}
