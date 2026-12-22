// Bridge to the geo-orchestrator: task to alias, cross review, size limit, ceiling and cost tracking.
// The real motor is never called here; set FRONTEND2027_ORQUESTRADOR_REAL=1 to run the live smoke test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { Orquestrador, providerOf, conversationToPrompt, loadOrchestratorConfig, runMotor, MOTOR_PADRAO } from '../src/orquestrador.mjs';
import { parseEnv } from '../src/env.mjs';
import { lento } from './apoio/lento.mjs';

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

const PEDIDO = [{ papel: 'user', conteudo: 'oi' }];

test('A2: geração OpenAI e prompt acima do limite do Gemini escolhem um terceiro provedor', () => {
  const o = new Orquestrador({ executar: async () => ({}) });
  const alias = o.aliasFor('revisao', { excluirProvedor: 'openai', prompt: 'x'.repeat(20000) });
  assert.ok(!['openai', 'google'].includes(providerOf(alias, o.config)), alias);
});

test('aliasFor pula quem falhou e a reserva que não cabe no próprio limite', () => {
  const config = loadOrchestratorConfig();
  config.tarefas.teste = { alias: 'gemini_argon', reserva: 'gpt_astra', reservas: ['claude'], limites: { gpt_astra: 10 }, maxTokens: 100 };
  const o = new Orquestrador({ config, executar: async () => ({}) });
  assert.equal(o.aliasFor('teste', { falhos: ['gemini_argon'] }), 'gpt_astra');
  assert.equal(o.aliasFor('teste', { falhos: ['gemini_argon'], prompt: 'x'.repeat(20) }), 'claude');
});

test('A2: sem candidato de outro provedor a chamada sai e fica marcada como mesmoProvedor', async () => {
  const config = loadOrchestratorConfig();
  config.tarefas.teste = { alias: 'gpt_sol', reserva: 'gpt_astra', maxTokens: 100 };
  const o = new Orquestrador({ config, executar: async ({ alias }) => ({ texto: 'ok', custo: 0, modelo: alias }) });
  const r = await o.call('teste', { mensagens: PEDIDO, excluirProvedor: 'openai' });
  assert.equal(r.alias, 'gpt_sol');
  assert.equal(o.registro[0].mesmoProvedor, true);
  await o.call('teste', { mensagens: PEDIDO, excluirProvedor: 'google' });
  assert.ok(!o.registro[1].mesmoProvedor);
});

const falhaPaga = (custo) => Object.assign(new Error('resposta vazia'), { custo });

test('E10: chamada que falha entra no gasto e no registro, e o próximo candidato responde', async () => {
  const chamados = [];
  const o = new Orquestrador({
    executar: async ({ alias }) => {
      chamados.push(alias);
      if (chamados.length === 1) throw falhaPaga(0.02);
      return { texto: 'ok', custo: 0.03, modelo: alias };
    },
  });
  const r = await o.call('revisao', { mensagens: PEDIDO });
  assert.deepEqual(chamados, ['gemini_argon', 'gpt_astra']);
  assert.equal(r.alias, 'gpt_astra');
  assert.equal(Number(o.gasto.toFixed(2)), 0.05);
  assert.equal(o.registro[0].alias, 'gemini_argon');
  assert.ok(o.registro[0].erro);
});

test('E10: só uma nova tentativa; a segunda falha sobe e os dois custos ficam no gasto', async () => {
  let n = 0;
  const o = new Orquestrador({ executar: async () => { n += 1; throw falhaPaga(0.02); } });
  await assert.rejects(o.call('revisao', { mensagens: PEDIDO }), /resposta vazia/);
  assert.equal(n, 2);
  assert.equal(Number(o.gasto.toFixed(2)), 0.04);
});

// runMotor against a stand-in motor script: no network, no orchestrator.
const semPython = spawnSync(process.env.PYTHON || 'python', ['--version']).status !== 0 && 'python não encontrado';
const motorDeTeste = (codigo) => {
  const arquivo = join(mkdtempSync(join(tmpdir(), 'motor-')), 'motor.py');
  writeFileSync(arquivo, codigo);
  return arquivo;
};

test('E10: runMotor encerra o motor no prazo e rejeita em português', { ...lento, skip: semPython, timeout: 30000 }, async () => {
  const motor = motorDeTeste('import time\ntime.sleep(8)\n');
  const inicio = Date.now();
  await assert.rejects(runMotor({ alias: 'teste', prompt: 'p', maxTokens: 10, motor, timeoutMs: 700 }), /prazo|tempo/i);
  assert.ok(Date.now() - inicio < 6000, 'o filho foi encerrado sem esperar o fim dele');
});

test('E10: motor que sai com erro depois de cobrar anexa o custo ao erro', { skip: semPython }, async () => {
  const motor = motorDeTeste([
    'import json, sys',
    'saida = sys.argv[3]',
    'open(saida, "w", encoding="utf-8").write("")',
    'open(saida + ".meta.json", "w", encoding="utf-8").write(json.dumps({"cost_usd": 0.07}))',
    'sys.exit(3)',
  ].join('\n'));
  await assert.rejects(runMotor({ alias: 'teste', prompt: 'p', maxTokens: 10, motor }), (erro) => erro.custo === 0.07);
});

test('retentativa respeita o teto: a chamada que falhou e o atingiu é a última', async () => {
  let n = 0;
  const o = new Orquestrador({ teto: 0.02, executar: async () => { n += 1; throw falhaPaga(0.02); } });
  await assert.rejects(o.call('revisao', { mensagens: PEDIDO }), /resposta vazia/);
  assert.equal(n, 1);
});

test('Adendo I1: custo não informado fica null, fora do gasto, e o resultado avisa', async () => {
  const o = new Orquestrador({ executar: async ({ alias }) => ({ texto: 'ok', custo: null, modelo: alias }) });
  const r = await o.call('codigo', { mensagens: PEDIDO });
  assert.equal(r.custoDesconhecido, true);
  assert.equal(o.registro[0].custo, null);
  assert.equal(o.gasto, 0);
});

test('Adendo I1: runMotor sem meta devolve custo null, e não zero', { skip: semPython }, async () => {
  const motor = motorDeTeste('import sys\nopen(sys.argv[3], "w", encoding="utf-8").write("resposta do motor de teste")\n');
  const r = await runMotor({ alias: 'teste', prompt: 'p', maxTokens: 10, motor });
  assert.equal(r.custo, null);
});
