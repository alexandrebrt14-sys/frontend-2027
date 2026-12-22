// Router quality floor: the labelled requests in avaliacoes/pedidos.jsonl must route to the
// expected category (>= 0.9) and keep the expected domains in the plan (>= 0.9).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { plan } from '../src/taxonomia.mjs';
import { evaluateRouter, loadRequests } from '../src/avaliacao.mjs';

const pedidos = loadRequests(fileURLToPath(new URL('../avaliacoes/pedidos.jsonl', import.meta.url)));

test('o conjunto tem 120 pedidos, 15 categorias e ao menos 6 por categoria', () => {
  assert.ok(pedidos.length >= 120);
  const por = {};
  for (const p of pedidos) por[p.categoria] = (por[p.categoria] ?? 0) + 1;
  assert.equal(Object.keys(por).length, 15);
  for (const [c, n] of Object.entries(por)) assert.ok(n >= 6, c);
});

test('roteador: acerto de categoria e cobertura de domínios >= 0,9', () => {
  const r = evaluateRouter(pedidos, plan);
  const resumo = r.erros.map((e) => `${e.esperada} -> ${e.obtida} [${e.dominiosFaltando}] ${e.pedido}`).join('\n');
  assert.ok(r.acertoCategoria >= 0.9, `acerto ${r.acertoCategoria}\n${resumo}`);
  assert.ok(r.coberturaDominios >= 0.9, `cobertura ${r.coberturaDominios}\n${resumo}`);
});

test('excesso de domínios: fração dos escolhidos que o rótulo não tem', () => {
  const planejador = (pedido) => ({ categoria: 'x', dominios: pedido === 'a' ? ['layout', 'dados', 'midia', 'codigo'] : ['layout'] });
  const r = evaluateRouter([{ pedido: 'a', categoria: 'x', dominios: ['layout', 'dados'] }, { pedido: 'b', categoria: 'x', dominios: ['layout'] }], planejador);
  assert.equal(r.excessoDeDominios, 0.4);
});
