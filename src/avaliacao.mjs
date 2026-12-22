// Router evaluation: scores a plan function against labelled requests (exact category match and
// fraction of labelled domains present in the plan, and fraction of chosen domains outside the label)
// and reports each miss with the triggers that fired.
import { readFileSync } from 'node:fs';
import { normalizar, gatilhoRegex, loadTaxonomy, loadCategoryTriggers } from './taxonomia.mjs';

const casa = (texto, g) => gatilhoRegex(g).test(texto);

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
    rotulados += (p.dominios ?? []).length;
    presentes += (p.dominios ?? []).length - faltam.length;
    const ok = r.categoria === p.categoria;
    if (ok) acertos++;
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
    excessoDeDominios: escolhidos ? excedentes / escolhidos : 0,
    erros,
  };
}
