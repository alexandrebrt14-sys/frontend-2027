import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { Script } from 'node:vm';
import { agentFlowHtml } from '../src/fluxo-agentico/pagina.mjs';
import { agentFlowTimeline, livingSystemPlan } from '../src/algoritmos/index.mjs';
import { planWaves } from '../src/waves.mjs';
import { installPlan, loadStack } from '../src/stacks.mjs';
import { loadCategory } from '../src/categorias.mjs';
import { runPipeline } from '../src/pipeline.mjs';
import { loadPlaywright, MEDIR } from '../src/adaptadores/navegador.mjs';
import { auditRenderedExuberance } from '../src/algoritmos/qualidade/tela.mjs';

const cli = fileURLToPath(new URL('../src/cli.mjs', import.meta.url));
const exemplo = JSON.parse(readFileSync(new URL('../receitas/imersivo/fluxo-agentico.json', import.meta.url)));

test('o pipeline revisa a especificação pequena, corrige entrada inválida e entrega HTML', async () => {
  const chamadas = [];
  const respostas = ['plano', '{"etapas":[]}', 'REFORÇAR', JSON.stringify(exemplo)];
  const roteador = { gasto: 0, registro: [], call: async (tarefa, pedido) => {
    chamadas.push({ tarefa, pedido });
    return { texto: respostas.shift(), provedor: 'teste' };
  } };
  const r = await runPipeline(loadCategory('sistemas-vivos'), 'Demonstrar trabalho agêntico', roteador);
  assert.equal(r.corrigido, true);
  assert.match(r.artefato, /^<!doctype html>/);
  assert.match(r.artefato, /boletim de vendas/);
  const revisao = chamadas[2].pedido.mensagens[0].conteudo;
  assert.match(revisao, /ao menos uma etapa/);
  assert.doesNotMatch(revisao, /base64,/);
});

test('o pedido de trabalho agêntico chega ao reprodutor pelas waves e pelo plano de sistema vivo', () => {
  const pedido = 'Aprimore os algoritmos e stack para fluxos animados que demonstrem trabalhos agênticos';
  const r = planWaves(pedido);
  assert.equal(r.categoria, 'sistemas-vivos');
  assert.ok(r.waves.some((w) => w.comandos.some((c) => c.includes('cli.mjs fluxo-agentico'))));
  assert.match(livingSystemPlan(pedido).laboratorio, /cli\.mjs fluxo-agentico/);
  assert.match(livingSystemPlan('frota de 80 robôs').laboratorio, /cli\.mjs sistema-vivo/);
  const stack = installPlan(loadStack(), ['fluxos-agenticos']);
  assert.deepEqual(stack.comandos, []);
  assert.ok(stack.nativos.includes('requestAnimationFrame'));
});

test('HTML incorpora a cronologia como dados e leva apenas a consulta de estado ao navegador', () => {
  const titulo = 'Relatório <especial> & </script>';
  const p = agentFlowTimeline({ ...exemplo, titulo });
  const html = agentFlowHtml(p);
  assert.match(html, /Relatório &lt;especial&gt; &amp; &lt;\/script&gt;/);
  const [, dados] = html.match(/<script type="application\/json" id="dados-fluxo">([\s\S]*?)<\/script>/);
  assert.deepEqual(JSON.parse(dados), p);
  const [, js] = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.doesNotThrow(() => new Script(js));
  assert.doesNotMatch(js, /agentFlowTimeline|fetch\(|import\(/);
  assert.doesNotMatch(html, /(?:src|href)="https?:/i);
  assert.ok(Buffer.byteLength(html) < 100 * 1024, 'o exemplo por duplo clique cabe em 100 KiB');
});

test('navegador mostra o resultado da tentativa escolhida mesmo depois da entrega', { skip: process.env.FRONTEND2027_NAVEGADOR_REAL !== '1' }, async () => {
  const { chromium } = await loadPlaywright();
  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage({ offline: true, reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
    await pagina.setContent(agentFlowHtml(agentFlowTimeline(exemplo)));
    const posicao = pagina.locator('#posicao');
    await posicao.focus();
    await posicao.press('End');
    assert.match(await pagina.locator('#acontecimento').innerText(), /Boletim revisado/);
    await pagina.getByRole('button', { name: /Tentativa 1 de Consultar as vendas/ }).click();
    assert.match(await pagina.locator('#situacao').innerText(), /Falhou.*Tentativa 1/);
    assert.match(await pagina.locator('#acontecimento').innerText(), /consulta expirou/);
    assert.equal(await posicao.inputValue(), '4000');
    await pagina.locator('#seguir').click();
    await pagina.locator('#proximo').click();
    assert.match(await pagina.locator('#situacao').innerText(), /Em execução.*Tentativa 2/);
    assert.equal((await pagina.evaluate(MEDIR, { semFps: true })).amostraDeMovimento, null);
    const parada = await pagina.evaluate(MEDIR);
    assert.equal(parada.amostraDeMovimento.mudaram, 0);
    await pagina.locator('#reproduzir').click();
    const rodando = await pagina.evaluate(MEDIR);
    assert.ok(rodando.amostraDeMovimento.mudaram > 0);
    assert.ok(auditRenderedExuberance(rodando).eixos.movimento > auditRenderedExuberance(parada).eixos.movimento);
  } finally {
    await navegador.close();
  }
});

test('CLI gera o exemplo offline e reproduz um registro com BOM pela entrada sistema-vivo', () => {
  const dir = mkdtempSync(join(tmpdir(), 'fluxo-agentico-'));
  const rodar = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: dir, encoding: 'utf8' });
  try {
    const destino = join(dir, 'saida', 'boletim.html');
    const r = rodar('fluxo-agentico', '--html', destino, '--json');
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(r.stdout), agentFlowTimeline(exemplo));
    assert.match(readFileSync(destino, 'utf8'), /Execução dos agentes/);
    const espec = { origem: 'registrado', etapas: [{ id: 'a', nome: 'Revisar', agente: 'Revisão', tentativas: [{ inicioMs: 10, fimMs: 23, resultado: 'sucesso' }] }] };
    writeFileSync(join(dir, 'registro.json'), '\uFEFF' + JSON.stringify(espec));
    const registro = rodar('sistema-vivo', '--espec', 'registro.json', '--html', 'registro.html');
    assert.equal(registro.status, 0, registro.stderr);
    assert.match(readFileSync(join(dir, 'registro.html'), 'utf8'), /Execução registrada/);
    writeFileSync(join(dir, 'registro.json'), '{"etapas":[]}');
    const invalido = rodar('fluxo-agentico', '--espec', 'registro.json', '--html', 'invalido.html');
    assert.notEqual(invalido.status, 0);
    assert.match(invalido.stderr, /ao menos uma etapa/);
    assert.equal(existsSync(join(dir, 'invalido.html')), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
