import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listCategories, fillTemplate } from '../src/categorias.mjs';
import { PORTOES, runPipeline, simulate, extractArtifact } from '../src/pipeline.mjs';
import { Orquestrador, loadOrchestratorConfig } from '../src/orquestrador.mjs';

const categorias = listCategories();

test('toda categoria tem contrato completo', () => {
  assert.ok(categorias.length >= 10);
  const tarefas = Object.keys(loadOrchestratorConfig().tarefas);
  for (const c of categorias) {
    assert.match(c.nome, /^[a-z0-9-]+$/, 'pasta em kebab-case ASCII');
    for (const campo of ['titulo', 'formato', 'extensao', 'criterios', 'ferramentas', 'kits']) assert.ok(c[campo], `${c.nome}: falta ${campo}`);
    for (const p of ['planejar', 'gerar', 'revisar']) assert.ok(c.prompts[p], `${c.nome}: falta prompts/${p}.md`);
    for (const portao of c.portoes) assert.ok(PORTOES[portao], `${c.nome}: portão desconhecido ${portao}`);
    for (const tarefa of Object.values(c.tarefas)) assert.ok(tarefas.includes(tarefa), `${c.nome}: tarefa ${tarefa}`);
    assert.match(c.prompts.gerar, /\{\{brief\}\}/);
    assert.match(c.prompts.revisar, /\{\{artefato\}\}/);
  }
});

test('preenchimento de modelo mantém chave desconhecida', () => {
  assert.equal(fillTemplate('{{a}} e {{b}}', { a: 1 }), '1 e {{b}}');
  assert.equal(extractArtifact('texto\n```svg\n<svg/>\n```\nfim'), '<svg/>');
});

test('simulação mostra o alias de cada etapa e a revisão em outro provedor', () => {
  const diagramas = categorias.find((c) => c.nome === 'diagramas');
  const plano = simulate(diagramas, 'Fluxo de compra', new Orquestrador({ executar: async () => ({}) }));
  assert.deepEqual(plano.slice(0, 3).map((e) => e.alias), ['claude_fable', 'gpt_sol', 'gemini_argon']);
  assert.deepEqual(plano[3].portoes, ['svg']);
});

test('pipeline completo com execução simulada reforça artefato fraco e nunca bloqueia entrega', async () => {
  const diagramas = categorias.find((c) => c.nome === 'diagramas');
  const respostas = [
    'plano',
    '```svg\n<svg viewBox="0 0 390 100"><text>A</text></svg>\n```',
    'REFORÇAR\n- falta fill',
    '```svg\n<svg viewBox="0 0 390 100"><text fill="#111" font-size="14">A</text></svg>\n```',
  ];
  const chamadas = [];
  const executar = async ({ alias, prompt }) => {
    chamadas.push(alias);
    return { texto: respostas.shift(), custo: 0.01, modelo: alias, prompt };
  };
  const r = await runPipeline(diagramas, 'Fluxo', new Orquestrador({ executar }));
  assert.equal(r.corrigido, true);
  assert.equal(r.portoes.forte, true);
  assert.ok(r.artefato.startsWith('<svg'));
  assert.deepEqual(chamadas, ['claude_fable', 'gpt_sol', 'gemini_argon', 'gpt_sol']);
  assert.notEqual(r.chamadas[2].provedor, r.chamadas[1].provedor, 'revisão usa provedor diferente do gerador');
  assert.equal(r.custoTotal, 0.04);
  assert.ok(loadOrchestratorConfig().tarefas.revisao.reserva);
});
