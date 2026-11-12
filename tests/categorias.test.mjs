import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listCategories, fillTemplate } from '../src/categorias.mjs';
import { PORTOES, runPipeline, simulate, extractArtifact } from '../src/pipeline.mjs';
import { Roteador, loadModels } from '../src/roteador.mjs';

const categorias = listCategories();

test('toda categoria tem contrato completo', () => {
  assert.ok(categorias.length >= 10);
  const tarefas = Object.keys(loadModels().cadeias);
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

test('simulação lista cadeias e marca modelos sem chave', () => {
  const diagramas = categorias.find((c) => c.nome === 'diagramas');
  const plano = simulate(diagramas, 'Fluxo de compra', new Roteador({ env: {} }));
  assert.equal(plano[0].etapa, 'planejar');
  assert.ok(plano[0].cadeia.every((m) => m.endsWith('(sem chave)')));
  assert.deepEqual(plano.at(-1).portoes, ['svg']);
});

test('pipeline completo com fetch simulado reforça artefato fraco e nunca bloqueia entrega', async () => {
  const diagramas = categorias.find((c) => c.nome === 'diagramas');
  const respostas = [
    'plano',
    '```svg\n<svg viewBox="0 0 390 100"><text>A</text></svg>\n```',
    'REPROVADO\n- falta fill',
    '```svg\n<svg viewBox="0 0 390 100" role="img"><title>T</title><text fill="#111" font-size="14">A</text></svg>\n```',
  ];
  const fetchImpl = async (url) => {
    const texto = respostas.shift();
    const corpo = url.includes('anthropic')
      ? { content: [{ type: 'text', text: texto }], usage: { input_tokens: 10, output_tokens: 10 } }
      : { choices: [{ message: { content: texto } }], usage: { prompt_tokens: 10, completion_tokens: 10 } };
    return { ok: true, status: 200, text: async () => JSON.stringify(corpo) };
  };
  const r = await runPipeline(diagramas, 'Fluxo', new Roteador({ env: { ANTHROPIC_API_KEY: 'a', OPENAI_API_KEY: 'o' }, fetchImpl }));
  assert.equal(r.corrigido, true);
  assert.equal(r.portoes.forte, true);
  assert.ok(r.artefato.startsWith('<svg'));
  assert.equal(r.chamadas.length, 4);
  assert.equal(r.chamadas[2].provedor, 'openai', 'revisão usa provedor diferente do gerador');
});
