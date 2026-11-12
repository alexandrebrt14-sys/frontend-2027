// Router evaluation: scores a plan function against labelled requests (exact category match and
// fraction of labelled domains present in the plan) and reports each miss with the triggers that fired.
import { readFileSync } from 'node:fs';
import { normalizar, gatilhoRegex, loadTaxonomy, loadCategoryTriggers } from './taxonomia.mjs';

const casa = (texto, g) => gatilhoRegex(g).test(texto);

export function loadRequests(arquivo) {
  return readFileSync(arquivo, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
}

export function evaluateRouter(pedidos, planFn, { taxonomia = loadTaxonomy(), categorias = loadCategoryTriggers() } = {}) {
  const erros = [];
  let acertos = 0;
  let rotulados = 0;
  let presentes = 0;
  for (const p of pedidos) {
    const r = planFn(p.pedido);
    const texto = normalizar(p.pedido);
    const faltam = (p.dominios ?? []).filter((d) => !r.dominios.includes(d));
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
    erros,
  };
}
