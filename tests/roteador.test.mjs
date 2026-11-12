import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Roteador, loadModels } from '../src/roteador.mjs';
import { PROVEDORES } from '../src/provedores/index.mjs';
import { parseEnv } from '../src/env.mjs';

const resposta = (corpo, status = 200) => ({ ok: status < 400, status, text: async () => JSON.stringify(corpo) });

test('todo modelo das cadeias existe e aponta para provedor conhecido', () => {
  const config = loadModels();
  for (const [tarefa, nomes] of Object.entries(config.cadeias)) {
    for (const nome of nomes) {
      assert.ok(config.modelos[nome], `${tarefa}: ${nome} ausente`);
      assert.ok(PROVEDORES[config.modelos[nome].provedor], `${nome}: provedor desconhecido`);
    }
  }
});

test('pula provedor sem chave e faz fallback quando o primeiro falha', async () => {
  const chamadas = [];
  const fetchImpl = async (url) => {
    chamadas.push(new URL(url).host);
    if (url.includes('anthropic')) return resposta({ error: 'sobrecarga' }, 529);
    return resposta({ choices: [{ message: { content: 'ok' } }], usage: { prompt_tokens: 10, completion_tokens: 5 } });
  };
  const r = new Roteador({ env: { ANTHROPIC_API_KEY: 'a', OPENAI_API_KEY: 'b' }, fetchImpl });
  const saida = await r.call('codigo', { mensagens: [{ papel: 'user', conteudo: 'oi' }], maxTokens: 100 });
  assert.equal(saida.texto, 'ok');
  assert.equal(saida.provedor, 'openai');
  assert.deepEqual(chamadas, ['api.anthropic.com', 'api.openai.com']);
});

test('revisão cruzada exclui o provedor que gerou', () => {
  const r = new Roteador({ env: { ANTHROPIC_API_KEY: 'a', GOOGLE_AI_API_KEY: 'g' } });
  const cadeia = r.available('revisao', { excluirProvedor: 'google' });
  assert.ok(cadeia.every((m) => m.provedor !== 'google'));
  assert.equal(cadeia[0].provedor, 'anthropic');
});

test('teto de custo impede a chamada', async () => {
  const r = new Roteador({ env: { ANTHROPIC_API_KEY: 'a' }, teto: 0.0001, fetchImpl: async () => resposta({}) });
  await assert.rejects(() => r.call('planejamento', { mensagens: [{ papel: 'user', conteudo: 'x' }], maxTokens: 4000 }), /teto/);
});

test('provedor Google traduz papéis e lê tokens', async () => {
  let corpo;
  const fetchImpl = async (_url, opcoes) => {
    corpo = JSON.parse(opcoes.body);
    return resposta({ candidates: [{ content: { parts: [{ text: 'g' }] } }], usageMetadata: { promptTokenCount: 3, candidatesTokenCount: 1 } });
  };
  const r = await PROVEDORES.google.gerar({
    modelo: 'm', sistema: 's', chave: 'k', fetchImpl,
    mensagens: [{ papel: 'user', conteudo: 'a' }, { papel: 'assistant', conteudo: 'b' }],
  });
  assert.equal(r.texto, 'g');
  assert.deepEqual(corpo.contents.map((c) => c.role), ['user', 'model']);
  assert.equal(corpo.systemInstruction.parts[0].text, 's');
});

test('parser de .env lida com aspas, comentário e export', () => {
  const env = parseEnv('export A=1\nB="dois # nao"\nC=tres # comentario\n# D=4\n');
  assert.deepEqual(env, { A: '1', B: 'dois # nao', C: 'tres' });
});
