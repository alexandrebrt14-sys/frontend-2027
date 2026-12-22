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

// Learned router weights (scripts/derivar-roteador.mjs); null when the file is not there.
export function loadRouterModel(raiz = RAIZ) {
  const arquivo = join(raiz, 'categorias', 'modelo-roteador.json');
  return existsSync(arquivo) ? JSON.parse(readFileSync(arquivo, 'utf8')) : null;
}

const VAZIAS = new Set(('a o as os um uma uns umas de da do das dos em no na nos nas por pra pro pras pros para com sem sob sobre ate apos entre '
  + 'e ou mas que se como quando onde qual quais quem porque pois so tambem ja ai la aqui ali ainda muito mais menos bem tao todo toda todos todas cada '
  + 'eu tu voce ele ela nos eles elas me te lhe meu minha meus minhas seu sua seus suas nosso nossa nossos nossas dele dela deles delas '
  + 'este esta esse essa isso isto aquele aquela aquilo ser sao foi estar esta estao estou tem ter tenho temos tinha vai vou vamos pode posso '
  + 'quero queria queriamos preciso precisamos precisava gostaria faz faca fazer fazendo feito monta montar monte cria criar crie gera gerar '
  + 'ajuda ajudar coisa negocio tipo jeito algo alguma algum qualquer outro outra depois antes entao assim ne oi ola favor obrigado obrigada vc q').split(' '));

// Cheap Portuguese suffix cut: joins singular, plural and the common inflections of one word.
function radical(palavra) {
  let p = palavra
    .replace(/(coes|cao)$/, 'c').replace(/(oes|aes|ao)$/, 'a')
    .replace(/(ais)$/, 'al').replace(/(eis)$/, 'el').replace(/(res)$/, 'r')
    .replace(/s$/, '');
  if (p.length > 5) p = p.replace(/(ando|endo|indo|ado|ada|ido|ida)$/, '');
  if (p.length > 4) p = p.replace(/(ar|er|ir)$/, '').replace(/[aeo]$/, '');
  return p;
}

// Terms of a request: stems of the content words and the pairs of neighbouring stems.
export function termos(pedido) {
  const palavras = normalizar(pedido).split(/[^a-z0-9]+/).filter((p) => p.length > 1 && !VAZIAS.has(p) && !/^\d+$/.test(p)).map(radical);
  return [...new Set([...palavras, ...palavras.slice(1).map((p, i) => `${palavras[i]} ${p}`)])];
}

// Learned evidence of each category: the sum of the weights of the request's terms.
function aprendida(pedido, modelo) {
  const lista = termos(pedido);
  return Object.fromEntries(Object.entries(modelo?.categorias ?? {}).map(([nome, pesos]) => {
    const usados = lista.filter((t) => Object.hasOwn(pesos, t)).sort((a, b) => pesos[b] - pesos[a] || (a < b ? -1 : 1));
    return [nome, { nota: usados.reduce((s, t) => s + pesos[t], 0), termos: usados }];
  }));
}

const escapar = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// A trigger matches at the start of a word, so "grafico" matches "graficos" but not "infografico".
// A trailing space in the trigger ("er ", "post ") demands a whole word, so "er " does not match "erro".
export const gatilhoRegex = (g) => new RegExp(`(^|[^a-z0-9])${escapar(normalizar(g).trim())}${/s$/.test(g) ? '(?![a-z0-9])' : ''}`);
const pontos = (texto, gatilhos) => gatilhos.filter((g) => gatilhoRegex(g).test(texto)).length;

// Weight of a trigger by what it tells about the piece:
// - a part of many different pieces ("botao", "foto", "painel") or one of its states loses to any
//   word that names the work itself;
// - motion and simulation verbs say what has to happen to the noun next to them;
// - the delivery format ("mp4", "filme") decides the piece whatever its subject;
// - otherwise a longer expression is more specific: one point per word, up to three.
const GENERICOS = new Set(['botao', 'botoes', 'menu', 'capa', 'miniatura', 'foto', 'imagem', 'card', 'painel', 'sequencia', 'fonte', 'calendario', 'er', 'estados', 'hover']);
const DE_ACAO = new Set(['animac', 'animacao', 'animar', 'animad', 'anima', 'transic', 'transicao', 'transicoes', 'movimento', 'microinteracao', 'simul', 'simulacao', 'sem parar', 'agentic']);
const DE_FORMATO = new Set(['mp4', 'filme', 'filminho', 'mermaid', 'plantuml', 'c4']);
const pesoDoGatilho = (g) => {
  const t = g.trim();
  if (DE_FORMATO.has(t)) return 3;
  if (DE_ACAO.has(t)) return 2;
  if (GENERICOS.has(t)) return 0.5;
  return Math.min(3, t.split(' ').length);
};

// Score of one category: overlapping matches ("dash" and "dashboard", "anima" and "animar") are
// the same evidence and count once, with the heaviest weight; a longer expression weighs more.
function evidencia(texto, gatilhos) {
  const achados = [];
  for (const g of gatilhos) {
    const m = gatilhoRegex(g).exec(texto);
    if (!m) continue;
    const inicio = m.index + m[1].length;
    achados.push({ inicio, fim: m.index + m[0].length, peso: pesoDoGatilho(g) });
  }
  achados.sort((a, b) => b.peso - a.peso || a.inicio - b.inicio);
  const usados = [];
  for (const a of achados) if (!usados.some((u) => a.inicio < u.fim && u.inicio < a.fim)) usados.push(a);
  return { nota: usados.reduce((s, u) => s + u.peso, 0), posicao: Math.min(...usados.map((u) => u.inicio)) };
}

const CATEGORIA_DO_DOMINIO = { dados: 'graficos', diagramas: 'diagramas', imersivo: 'cenas-imersivas' };

// The category is chosen from the words of the request alone, whatever the domain triggers said:
// the hand-written triggers (the earliest solid match gets a bonus, the opening noun is usually
// the piece) plus the learned term weights, scaled by the model's own `peso`.
function escolherCategoria(pedido, texto, categorias, notas, modelo) {
  const aprendido = aprendida(pedido, modelo);
  const vistas = categorias.map((c) => {
    const achada = evidencia(texto, c.gatilhos);
    return { ...c, ...achada, termos: aprendido[c.nome]?.termos ?? [], modelo: (modelo?.peso ?? 0) * (aprendido[c.nome]?.nota ?? 0) };
  }).filter((c) => c.nota > 0 || c.modelo > 0);
  const primeira = Math.min(...vistas.filter((c) => c.nota >= 1).map((c) => c.posicao));
  const total = (c) => c.nota + (c.nota >= 1 && c.posicao === primeira ? 1.25 : 0) + c.modelo;
  // Positions are compared, never subtracted (Infinity - Infinity is NaN); the name settles the rest,
  // so the order of the list never decides.
  const ordem = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
  return vistas.sort((a, b) => total(b) - total(a) || ordem(a.posicao, b.posicao) || (notas[b.dominio] ?? 0) - (notas[a.dominio] ?? 0) || ordem(a.nome, b.nome))[0];
}

// Plan for a request. Direction always opens, the visual base (fundamentos) always follows and
// quality always closes; the domain of the chosen category always enters; when nothing matches,
// the request is treated as a page (layout).
export function plan(pedido, { taxonomia = loadTaxonomy(), categorias = loadCategoryTriggers(), modelo = loadRouterModel() } = {}) {
  const texto = normalizar(pedido);
  const notas = Object.fromEntries(Object.entries(taxonomia.dominios).map(([id, d]) => [id, pontos(texto, d.gatilhos)]));
  const { inicio, base, fim, decisoesDaBase } = taxonomia.sempre;
  const vencedora = escolherCategoria(pedido, texto, categorias, notas, modelo);
  // Without any category word, a domain that speaks for itself still points at its usual piece.
  const reserva = taxonomia.ordem.find((id) => Object.hasOwn(CATEGORIA_DO_DOMINIO, id) && notas[id] > 0 && !(notas.layout > 0));
  const categoria = vencedora?.nome ?? CATEGORIA_DO_DOMINIO[reserva] ?? 'paginas';
  if (vencedora) notas[vencedora.dominio] = Math.max(1, notas[vencedora.dominio] ?? 0);
  let meio = taxonomia.ordem.filter((id) => id !== inicio && id !== fim && notas[id] > 0);
  if (!meio.length) meio = ['layout'];
  // The visual base (palette, display scale, tokens) enters every plan; in full when asked for.
  const baseParcial = !meio.includes(base);
  const dominios = [inicio, ...(baseParcial ? [base] : []), ...meio, fim];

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
    evidencia: {
      termos: (vencedora?.termos ?? []).slice(0, 3),
      gatilhos: (vencedora?.gatilhos ?? []).filter((g) => gatilhoRegex(g).test(texto)).map((g) => g.trim()),
    },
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
