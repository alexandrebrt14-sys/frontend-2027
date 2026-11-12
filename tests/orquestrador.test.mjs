// Bridge to the geo-orchestrator: task to alias, cross review, size limit, ceiling and cost tracking.
// The real motor is never called here; set FRONTEND2027_ORQUESTRADOR_REAL=1 to run the live smoke test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { Orquestrador, providerOf, conversationToPrompt, loadOrchestratorConfig, runMotor, MOTOR_PADRAO } from '../src/orquestrador.mjs';
import { parseEnv } from '../src/env.mjs';

test('cada tarefa tem alias e reserva, e o provedor sai da família do alias', () => {
  const config = loadOrchestratorConfig();
  for (const [tarefa, t] of Object.entries(config.tarefas)) {
    assert.ok(t.alias && t.reserva && t.maxTokens <= 12000, tarefa);
  }
  assert.equal(providerOf('claude_fable', config), 'anthropic');
  assert.equal(providerOf('gpt_sol', config), 'openai');
  assert.equal(providerOf('gemini_argon', config), 'google');
  assert.ok(existsSync(MOTOR_PADRAO));
});

test('revisão cai na reserva quando o prompt passa do limite do alias ou o provedor é o mesmo da geração', () => {
  const o = new Orquestrador({ executar: async () => ({}) });
  assert.equal(o.aliasFor('revisao', { prompt: 'x'.repeat(100) }), 'gemini_argon');
  assert.equal(o.aliasFor('revisao', { prompt: 'x'.repeat(20000) }), 'gpt_astra');
  assert.equal(o.aliasFor('revisao', { excluirProvedor: 'google' }), 'gpt_astra');
  assert.throws(() => o.aliasFor('desconhecida'), /sem alias/);
});

test('soma o custo real, respeita o teto e limita a saída ao teto da tarefa', async () => {
  const pedidos = [];
  const o = new Orquestrador({ teto: 0.05, executar: async (p) => { pedidos.push(p); return { texto: 'ok', custo: 0.03, modelo: p.alias }; } });
  const r = await o.call('codigo', { mensagens: [{ papel: 'user', conteudo: 'oi' }], maxTokens: 50000 });
  assert.equal(r.provedor, 'openai');
  assert.equal(pedidos[0].maxTokens, 8000);
  assert.equal(pedidos[0].taskType, 'code');
  await o.call('planejamento', { mensagens: [{ papel: 'user', conteudo: 'oi' }] });
  assert.equal(Number(o.gasto.toFixed(2)), 0.06);
  await assert.rejects(() => o.call('revisao', { mensagens: [{ papel: 'user', conteudo: 'oi' }] }), /Teto/);
  assert.equal(o.registro.length, 2);
});

test('conversa vira um prompt só, com a resposta anterior marcada', () => {
  assert.equal(conversationToPrompt([{ papel: 'user', conteudo: 'a' }]), 'a');
  assert.match(conversationToPrompt([{ papel: 'user', conteudo: 'a' }, { papel: 'assistant', conteudo: 'b' }, { papel: 'user', conteudo: 'c' }]), /## Sua resposta anterior\n\nb/);
});

test('parser de .env lida com aspas, comentário e export', () => {
  const env = parseEnv('export A=1\nB="dois # nao"\nC=tres # comentario\n# D=4\n');
  assert.deepEqual(env, { A: '1', B: 'dois # nao', C: 'tres' });
});

test('fumaça real pelo motor (opcional, custa centavos)', { skip: process.env.FRONTEND2027_ORQUESTRADOR_REAL !== '1' }, async () => {
  const r = await runMotor({ alias: 'claude_haiku', prompt: 'Escreva uma frase curta, com mais de 20 caracteres, que contenha a palavra pronto.', maxTokens: 200 });
  assert.match(r.texto.toLowerCase(), /pronto/);
  assert.ok(r.custo >= 0);
});
