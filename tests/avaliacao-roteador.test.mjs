// Router quality floor: the labelled requests in avaliacoes/pedidos.jsonl must route to the
// expected category (>= 0.9) and keep the expected domains in the plan (>= 0.9).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { plan } from '../src/taxonomia.mjs';
import { evaluateRouter, evaluateSets, loadRequests, setsToText } from '../src/avaliacao.mjs';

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

test('por categoria e excesso em duas contas: sem os domínios de base e com eles', () => {
  const planejador = (pedido) => ({ categoria: 'x', dominios: pedido === 'a' ? ['direcao', 'layout', 'dados', 'midia', 'codigo'] : ['direcao', 'layout'] });
  const r = evaluateRouter([{ pedido: 'a', categoria: 'x', dominios: ['layout', 'dados'] }, { pedido: 'b', categoria: 'y', dominios: ['layout'] }], planejador);
  assert.equal(r.excessoDeDominios, 0.4);
  assert.equal(r.excessoComBase, 4 / 7);
  assert.deepEqual(r.porCategoria, { x: { total: 1, acertos: 1 }, y: { total: 1, acertos: 0 } });
});

test('avaliar-roteador: conjunto sem arquivo aparece como ausente e linha inválida é listada', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'f27-roteador-'));
  try {
    writeFileSync(join(pasta, 'pedidos.jsonl'), '{"pedido":"a","categoria":"nenhuma","dominios":[]}\n');
    const conjuntos = evaluateSets(pasta, plan);
    assert.deepEqual(conjuntos.map((c) => c.ausente), [false, true, true]);
    assert.match(setsToText(conjuntos), /menor acerto em teste: ausente[\s\S]*pedidos\.jsonl:1/);
  } finally {
    rmSync(pasta, { recursive: true, force: true });
  }
});

test('avaliar-roteador: pedido do teste que também está no corpus marca a medida como contaminada', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'f27-roteador-'));
  try {
    writeFileSync(join(pasta, 'pedidos-teste.jsonl'), '{"pedido":"Um  Gráfico","categoria":"graficos","dominios":["dados"]}\n');
    writeFileSync(join(pasta, 'corpus-gatilhos.jsonl'), '{"pedido":"um grafico","categoria":"graficos"}\n');
    assert.match(setsToText(evaluateSets(pasta, plan)), /medida contaminada em teste: 1 pedido/);
  } finally {
    rmSync(pasta, { recursive: true, force: true });
  }
});
