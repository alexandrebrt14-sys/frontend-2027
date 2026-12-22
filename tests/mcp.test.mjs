import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

test('mcp: initialize, tools/list e chamadas pelo stdio', { timeout: 30000 }, async (t) => {
  const dentro = mkdtempSync(join(tmpdir(), 'mcp-raiz-'));
  t.after(() => rmSync(dentro, { recursive: true, force: true }));
  writeFileSync(join(dentro, 'diagnostico-exemplo.json'), JSON.stringify({ url: 'https://a.exemplo', pontuacao: 71, areas: { layout: { nota: 60 } }, lacunas: [{ area: 'layout', gap: 'grade solta' }] }));
  writeFileSync(join(dentro, 'licoes.json'), JSON.stringify([{ tipo: 'premissa', texto: 'grade densa rendeu', estado: 'confirmada' }]));
  const filho = spawn(process.execPath, [fileURLToPath(new URL('../src/mcp.mjs', import.meta.url)), '--raiz', dentro], { stdio: ['pipe', 'pipe', 'inherit'] });
  t.after(() => filho.kill());
  const linhas = createInterface({ input: filho.stdout })[Symbol.asyncIterator]();
  const enviar = (m) => filho.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...m })}\n`);
  const receber = async () => JSON.parse((await linhas.next()).value);
  const chamar = async (id, name, args) => {
    enviar({ id, method: 'tools/call', params: { name, arguments: args } });
    return JSON.parse((await receber()).result.content[0].text);
  };

  enviar({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {} } });
  const inicio = await receber();
  assert.equal(inicio.result.protocolVersion, '2025-06-18');
  assert.deepEqual(inicio.result.capabilities, { tools: {} });
  enviar({ method: 'notifications/initialized' });
  enviar({ id: 2, method: 'tools/list' });
  const lista = await receber();
  assert.equal(lista.id, 2);
  assert.deepEqual(lista.result.tools.map((f) => f.name), ['plano_de_waves', 'taxonomia', 'diagnostico_salvo', 'licoes_do_site']);
  assert.ok((await chamar(3, 'taxonomia', {})).some((d) => d.id === 'dados'));
  assert.ok((await chamar(4, 'plano_de_waves', { pedido: 'criar uma landing' })).waves.length > 0);

  const diag = await chamar(7, 'diagnostico_salvo', { caminho: join(dentro, 'diagnostico-exemplo.json') });
  assert.deepEqual([diag.dados.pontuacao, diag.dados.notas.layout, diag.dados.totalDeLacunas], [71, 60, 1]);
  const licoes = await chamar(8, 'licoes_do_site', { pasta: dentro });
  assert.equal(licoes.dados[0].texto, 'grade densa rendeu');

  const fora = mkdtempSync(join(tmpdir(), 'mcp-fora-'));
  t.after(() => rmSync(fora, { recursive: true, force: true }));
  writeFileSync(join(fora, 'licoes.json'), '[]');
  enviar({ id: 5, method: 'tools/call', params: { name: 'licoes_do_site', arguments: { pasta: fora } } });
  const negada = (await receber()).result;
  assert.equal(negada.isError, true);
  assert.equal(negada.content[0].text, 'caminho fora das pastas de leitura');
  enviar({ id: 6, method: 'tools/call', params: { name: 'nada', arguments: {} } });
  assert.equal((await receber()).error.code, -32602);

  const fim = once(filho, 'exit');
  filho.stdin.end();
  assert.equal((await fim)[0], 0);
});
