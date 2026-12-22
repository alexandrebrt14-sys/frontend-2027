// Router evaluation: scores a plan function against labelled requests (exact category match and
// fraction of labelled domains present in the plan, and fraction of chosen domains outside the label)
// and reports each miss with the triggers that fired.
// Rule of the test set: it has no floor in any automated test, and no trigger is ever adjusted by
// looking at it. Once it is read to fix the router it stops measuring generalisation.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { normalizar, gatilhoRegex, loadTaxonomy, loadCategoryTriggers } from './taxonomia.mjs';

const casa = (texto, g) => gatilhoRegex(g).test(texto);

export const CONJUNTOS = [
  { conjunto: 'ajuste', arquivo: 'pedidos.jsonl', papel: 'os gatilhos nasceram dele' },
  { conjunto: 'desenvolvimento', arquivo: 'pedidos-desenvolvimento.jsonl', papel: 'lido para corrigir o roteador; não mede generalização' },
  { conjunto: 'teste', arquivo: 'pedidos-teste.jsonl', papel: 'nunca usado para ajustar; é o número que vale' },
];

export function loadRequests(arquivo) {
  return readFileSync(arquivo, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
}

// Same file format, checked line by line: a bad line is listed and left out, never rewritten.
export function checkRequests(arquivo, { taxonomia = loadTaxonomy(), categorias = loadCategoryTriggers() } = {}) {
  const nomes = new Set(categorias.map((c) => c.nome));
  const pedidos = [];
  const invalidas = [];
  readFileSync(arquivo, 'utf8').replace(/^\uFEFF/, '').split('\n').forEach((linha, i) => {
    if (!linha.trim()) return;
    let p;
    try { p = JSON.parse(linha); } catch { invalidas.push({ linha: i + 1, motivo: 'JSON inválido' }); return; }
    const motivos = [];
    if (typeof p?.pedido !== 'string' || !p.pedido.trim()) motivos.push('sem "pedido"');
    if (!nomes.has(p?.categoria)) motivos.push(`categoria fora do catálogo: ${p?.categoria}`);
    if (!Array.isArray(p?.dominios)) motivos.push('sem "dominios"');
    else motivos.push(...p.dominios.filter((d) => !Object.hasOwn(taxonomia.dominios, d)).map((d) => `domínio fora do catálogo: ${d}`));
    if (motivos.length) invalidas.push({ linha: i + 1, motivo: motivos.join('; ') });
    else pedidos.push(p);
  });
  return { pedidos, invalidas };
}

export function evaluateRouter(pedidos, planFn, { taxonomia = loadTaxonomy(), categorias = loadCategoryTriggers() } = {}) {
  const erros = [];
  const porCategoria = {};
  // Domains the planner adds by rule enter almost every plan and would dominate the excess count.
  const deBase = new Set([taxonomia.sempre.inicio, taxonomia.sempre.base, taxonomia.sempre.fim]);
  let escolhidosForaDaBase = 0;
  let excedentesForaDaBase = 0;
  let acertos = 0;
  let rotulados = 0;
  let presentes = 0;
  let escolhidos = 0;
  let excedentes = 0;
  for (const p of pedidos) {
    const r = planFn(p.pedido);
    const texto = normalizar(p.pedido);
    const faltam = (p.dominios ?? []).filter((d) => !r.dominios.includes(d));
    escolhidos += r.dominios.length;
    excedentes += r.dominios.filter((d) => !(p.dominios ?? []).includes(d)).length;
    const foraDaBase = r.dominios.filter((d) => !deBase.has(d));
    escolhidosForaDaBase += foraDaBase.length;
    excedentesForaDaBase += foraDaBase.filter((d) => !(p.dominios ?? []).includes(d)).length;
    rotulados += (p.dominios ?? []).length;
    presentes += (p.dominios ?? []).length - faltam.length;
    const ok = r.categoria === p.categoria;
    if (ok) acertos++;
    const c = (porCategoria[p.categoria] ??= { total: 0, acertos: 0 });
    c.total++;
    if (ok) c.acertos++;
    if (!ok || faltam.length) {
      const casados = [
        ...Object.entries(taxonomia.dominios).flatMap(([id, d]) => d.gatilhos.filter((g) => casa(texto, g)).map((g) => `${id}:${g}`)),
        ...categorias.flatMap((c) => c.gatilhos.filter((g) => casa(texto, g)).map((g) => `${c.nome}:${g}`)),
      ];
      erros.push({ pedido: p.pedido, esperada: p.categoria, obtida: r.categoria, dominiosFaltando: faltam, gatilhos: casados });
    }
  }
  return {
    acertoCategoria: pedidos.length ? acertos / pedidos.length : 0,
    coberturaDominios: rotulados ? presentes / rotulados : 1,
    excessoDeDominios: escolhidosForaDaBase ? excedentesForaDaBase / escolhidosForaDaBase : 0,
    excessoComBase: escolhidos ? excedentes / escolhidos : 0,
    porCategoria,
    erros,
  };
}

const chave = (pedido) => normalizar(pedido).replace(/\s+/g, ' ').trim();

// How many requests of each set also appear in another one (the test set, also in the learning
// corpus). Only counts leave this function: the repeated text is never shown.
function contarRepetidos(pasta, conjuntos) {
  const textos = conjuntos.map((c) => new Set((c.pedidos ?? []).map((p) => chave(p.pedido))));
  const arquivo = join(pasta, 'corpus-gatilhos.jsonl');
  const corpus = new Set(existsSync(arquivo) ? checkLines(arquivo).map((p) => chave(p.pedido)) : []);
  return conjuntos.map((c, i) => (c.pedidos ?? []).filter((p) => {
    const t = chave(p.pedido);
    return textos.some((outro, j) => j !== i && outro.has(t)) || (c.conjunto === 'teste' && corpus.has(t));
  }).length);
}

// The corpus lines carry no domains: only the request text is read, a bad line is skipped.
function checkLines(arquivo) {
  return readFileSync(arquivo, 'utf8').replace(/^\uFEFF/, '').split('\n').flatMap((linha) => {
    try { const p = JSON.parse(linha); return typeof p?.pedido === 'string' ? [p] : []; } catch { return []; }
  });
}

// The three sets side by side. A set whose file does not exist is reported as absent.
export function evaluateSets(pasta, planFn, opcoes) {
  const lidos = CONJUNTOS.map(({ conjunto, arquivo, papel }) => {
    const base = { conjunto, papel, arquivo: `avaliacoes/${arquivo}` };
    const caminho = join(pasta, arquivo);
    if (!existsSync(caminho)) return { ...base, ausente: true };
    const { pedidos, invalidas } = checkRequests(caminho, opcoes);
    return { ...base, ausente: false, tamanho: pedidos.length, ...evaluateRouter(pedidos, planFn, opcoes), invalidas, pedidos };
  });
  const repetidos = contarRepetidos(pasta, lidos);
  return lidos.map(({ pedidos, ...c }, i) => (c.ausente ? c : { ...c, repetidos: repetidos[i], contaminada: repetidos[i] > 0 }));
}

export function setsToText(conjuntos) {
  const pct = (v) => v.toFixed(3).replace('.', ',');
  const linha = (nome, valor) => `${nome.padEnd(30)}${conjuntos.map((c) => String(c.ausente ? 'ausente' : valor(c)).padStart(17)).join('')}`;
  const piores = (c) => Object.entries(c.porCategoria)
    .sort(([a, x], [b, y]) => x.acertos / x.total - y.acertos / y.total || y.total - x.total || a.localeCompare(b))
    .slice(0, 3)
    .map(([nome, x]) => `${nome} ${x.acertos}/${x.total}`)
    .join(', ');
  return [
    `${''.padEnd(30)}${conjuntos.map((c) => c.conjunto.padStart(17)).join('')}`,
    linha('pedidos', (c) => c.tamanho),
    linha('acerto de categoria', (c) => pct(c.acertoCategoria)),
    linha('cobertura de domínios', (c) => pct(c.coberturaDominios)),
    linha('excesso de domínios', (c) => pct(c.excessoDeDominios)),
    linha('excesso de domínios com base', (c) => pct(c.excessoComBase)),
    '',
    ...conjuntos.map((c) => `${c.conjunto}: ${c.papel}`),
    '',
    ...conjuntos.map((c) => `menor acerto em ${c.conjunto}: ${c.ausente ? 'ausente' : piores(c) || 'sem pedidos'}`),
    ...(conjuntos.some((c) => c.contaminada)
      ? conjuntos.filter((c) => c.contaminada).map((c) => `medida contaminada em ${c.conjunto}: ${c.repetidos} pedido(s) repetido(s)`)
      : ['nenhum pedido repetido entre os conjuntos e o corpus']),
    ...conjuntos.flatMap((c) => (c.invalidas ?? []).map((i) => `linha inválida, fora da conta: ${c.arquivo}:${i.linha} (${i.motivo})`)),
  ].join('\n');
}
