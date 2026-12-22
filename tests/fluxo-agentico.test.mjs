import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { Script } from 'node:vm';
import { agentFlowHtml } from '../src/fluxo-agentico/pagina.mjs';
import { agentFlowTimeline, agentFlowStoryboard, livingSystemPlan } from '../src/algoritmos/index.mjs';
import { planWaves } from '../src/waves.mjs';
import { installPlan, loadStack } from '../src/stacks.mjs';
import { loadCategory } from '../src/categorias.mjs';
import { runPipeline } from '../src/pipeline.mjs';
import { loadPlaywright, MEDIR } from '../src/adaptadores/navegador.mjs';
import { auditRenderedExuberance } from '../src/algoritmos/qualidade/tela.mjs';
import { lento } from './apoio/lento.mjs';

const cli = fileURLToPath(new URL('../src/cli.mjs', import.meta.url));
const exemplo = JSON.parse(readFileSync(new URL('../receitas/imersivo/fluxo-agentico.json', import.meta.url)));
const exposicao = JSON.parse(readFileSync(new URL('../receitas/imersivo/fluxo-curadoria.json', import.meta.url)));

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
  assert.ok(r.waves.some((w) => w.decisoes.some((d) => d.funcao === 'agentFlowStoryboard')));
  assert.ok(planWaves('landing de lançamento com cena 3D').waves.every((w) => w.decisoes.every((d) => d.funcao !== 'agentFlowStoryboard')));
  assert.match(livingSystemPlan(pedido).laboratorio, /cli\.mjs fluxo-agentico/);
  assert.match(livingSystemPlan('frota de 80 robôs').laboratorio, /cli\.mjs sistema-vivo/);
  const stack = installPlan(loadStack(), ['fluxos-agenticos']);
  assert.deepEqual(stack.comandos, []);
  assert.ok(stack.nativos.includes('requestAnimationFrame'));
  assert.ok(stack.nativos.includes('Canvas 2D'));
});

test('HTML incorpora o roteiro e a cronologia, com os compiladores fora do navegador', () => {
  const titulo = 'Relatório <especial> & </script>';
  const p = agentFlowTimeline({ ...exemplo, titulo });
  const html = agentFlowHtml(p);
  assert.match(html, /Relatório &lt;especial&gt; &amp; &lt;\/script&gt;/);
  const [, dados] = html.match(/<script type="application\/json" id="dados-fluxo">([\s\S]*?)<\/script>/);
  assert.deepEqual(JSON.parse(dados), p);
  const [, roteiro] = html.match(/<script type="application\/json" id="roteiro-fluxo">([\s\S]*?)<\/script>/);
  assert.deepEqual(JSON.parse(roteiro), agentFlowStoryboard(p));
  const [, js] = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.doesNotThrow(() => new Script(js));
  assert.doesNotMatch(js, /agentFlowTimeline|agentFlowStoryboard|fetch\(|import\(/);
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
    await pagina.keyboard.press('Tab');
    assert.equal(await pagina.locator(':focus').getAttribute('id'), 'reproduzir');
    assert.equal(await pagina.locator('#palco').getAttribute('data-cena'), 'circuito');
    await pagina.locator('[data-capitulo]').filter({ hasText: 'Em paralelo' }).click();
    assert.equal(await posicao.inputValue(), '2000');
    assert.match(await pagina.locator('#acontecimento').innerText(), /Dados e Pesquisa/);
    await pagina.getByRole('button', { name: 'Órbita', exact: true }).click();
    assert.equal(await posicao.inputValue(), '2000');
    assert.equal(await pagina.locator('.estacao[data-estado=executando]').count(), 2);
    await pagina.getByRole('button', { name: /Inspecionar Apurar o contexto/ }).click();
    assert.match(await pagina.locator('#etapa').innerText(), /Apurar o contexto/);
    await pagina.locator('[data-capitulo]').filter({ hasText: 'Falha' }).click();
    assert.equal(await posicao.inputValue(), '4000');
    assert.match(await pagina.locator('[aria-current=step]').innerText(), /Falha/);
    assert.match(await pagina.locator('#acontecimento').innerText(), /consulta expirou/);
    await pagina.getByRole('button', { name: 'Cronologia', exact: true }).click();
    assert.equal(await pagina.locator('#seguir').isVisible(), false);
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
    await pagina.locator('.grafico').evaluate((grafico) => grafico.scrollIntoView({ block: 'center' }));
    const rodando = await pagina.evaluate(MEDIR);
    assert.ok(rodando.amostraDeMovimento.mudaram > 0);
    assert.ok(auditRenderedExuberance(rodando).eixos.movimento > auditRenderedExuberance(parada).eixos.movimento);
  } finally {
    await navegador.close();
  }
});

test('cenas escolhidas no JSON e no CLI alimentam o mesmo roteiro e preservam a cronologia', lento, () => {
  const arquivo = fileURLToPath(new URL('../receitas/imersivo/fluxo-curadoria.json', import.meta.url));
  const rodar = (...flags) => spawnSync(process.execPath, [cli, 'fluxo-agentico', '--espec', arquivo, ...flags], { encoding: 'utf8' });
  const p = agentFlowTimeline(exposicao);
  const registro = rodar('--roteiro', '--json');
  assert.equal(registro.status, 0, registro.stderr);
  assert.deepEqual(JSON.parse(registro.stdout), agentFlowStoryboard(p, exposicao.direcao));
  const cena = rodar('--roteiro', '--json', '--cena', 'cronologia', '--semente', '99');
  assert.deepEqual(JSON.parse(cena.stdout), agentFlowStoryboard(p, { ...exposicao.direcao, cena: 'cronologia', semente: 99 }));
  assert.deepEqual(JSON.parse(rodar('--json', '--cena', 'orbita').stdout), p);
  assert.match(rodar('--roteiro').stdout, /1,6 s.*Som, Imagem, Arquivo/);
  assert.doesNotMatch(rodar('--roteiro').stdout, /Falha|Retomada/);
  for (const flags of [['--semente', '0.5'], ['--cena', 'estrelas'], ['--semente', '']]) assert.notEqual(rodar(...flags).status, 0);
});

test('o pipeline pede reparo de direção inválida e respeita a composição corrigida', async () => {
  const valido = { ...exposicao, direcao: { cena: 'cronologia', semente: 15 } };
  const respostas = ['plano', JSON.stringify({ ...exposicao, direcao: { cena: 'estrelas' } }), 'REFORÇAR', JSON.stringify(valido)];
  const roteador = { gasto: 0, registro: [], call: async () => ({ texto: respostas.shift(), provedor: 'teste' }) };
  const r = await runPipeline(loadCategory('sistemas-vivos'), 'Demonstrar trabalho agêntico', roteador);
  assert.equal(r.corrigido, true);
  assert.match(r.artefato, /id="roteiro-fluxo">{"cena":"cronologia","semente":15,/);
});

test('reforço que faz a preparação lançar não derruba o fluxo já válido', async () => {
  const respostas = ['plano', JSON.stringify(exemplo), 'REFORÇAR', undefined];
  const roteador = { gasto: 0, registro: [], call: async () => ({ texto: respostas.shift(), provedor: 'teste' }) };
  const r = await runPipeline(loadCategory('sistemas-vivos'), 'Demonstrar trabalho agêntico', roteador);
  assert.match(r.artefato, /boletim de vendas/);
  assert.equal(r.corrigido, false);
  assert.equal(r.incompleto, true);
  assert.match(r.avisos.join('\n'), /^reforcar: /m);
});

test('CLI recusa sobrescrever a especificação e especificação que não é objeto', lento, () => {
  const dir = mkdtempSync(join(tmpdir(), 'fluxo-agentico-'));
  const rodar = (...args) => spawnSync(process.execPath, [cli, 'fluxo-agentico', ...args], { cwd: dir, encoding: 'utf8' });
  try {
    const arquivo = join(dir, 'registro.json');
    const conteudo = JSON.stringify(exemplo);
    writeFileSync(arquivo, conteudo);
    const mesmo = rodar('--espec', 'registro.json', '--html', arquivo);
    assert.notEqual(mesmo.status, 0);
    assert.match(mesmo.stderr, /sobrescrever a especificação/);
    assert.equal(readFileSync(arquivo, 'utf8'), conteudo);
    for (const invalido of ['null', '[]', '7', '"texto"']) {
      writeFileSync(arquivo, invalido);
      const r = rodar('--espec', 'registro.json', '--html', 'saida.html');
      assert.notEqual(r.status, 0, invalido);
      assert.match(r.stderr, /deve ser um objeto JSON/);
    }
    assert.equal(existsSync(join(dir, 'saida.html')), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI gera o exemplo offline e reproduz um registro com BOM pela entrada sistema-vivo', lento, () => {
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
