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
  // The review prompt carries the artifact: at 4 characters per generated token it passes the Gemini limit,
  // and the generation is OpenAI, so the simulation names the third provider.
  assert.deepEqual(plano.slice(0, 3).map((e) => e.alias), ['claude_fable', 'gpt_sol', 'claude']);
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

test('E7: cerca com CRLF devolve só o artefato, com quebras LF', () => {
  const resposta = 'Segue o código.\r\n```html\r\n<main>\r\n  <h1>Oi</h1>\r\n</main>\r\n```\r\nFim.';
  assert.equal(extractArtifact(resposta), '<main>\n  <h1>Oi</h1>\n</main>');
});

const SVG_FORTE = '<svg viewBox="0 0 390 100"><text fill="#111" font-size="14">A</text></svg>';
const RESPOSTA_FORTE = '```svg\n' + SVG_FORTE + '\n```';

// Answers in order; once they run out every call fails, so both candidates of the step are spent.
const orquestradorQueCai = (respostas) => new Orquestrador({
  executar: async ({ alias }) => {
    // The failure reports its cost, so the unknown-cost warning (I1) stays out of these cases.
    if (!respostas.length) throw Object.assign(new Error('motor caiu'), { custo: 0 });
    return { texto: respostas.shift(), custo: 0.01, modelo: alias };
  },
});

test('E10: geração que falha rejeita com o plano já pago em parcial, entregue antes por aoEtapa', async () => {
  const diagramas = categorias.find((c) => c.nome === 'diagramas');
  const etapas = [];
  await assert.rejects(
    runPipeline(diagramas, 'Fluxo', orquestradorQueCai(['plano pago']), { aoEtapa: (e) => etapas.push(e) }),
    ({ parcial }) => {
      assert.ok(parcial, 'o erro traz parcial');
      assert.equal(parcial.plano, 'plano pago');
      assert.equal(parcial.geracao, null);
      assert.equal(parcial.artefato, null);
      assert.equal(parcial.custoTotal, 0.01);
      return true;
    },
  );
  assert.deepEqual(etapas.map((e) => [e.etapa, e.texto, e.alias, e.provedor, e.custo]), [['planejar', 'plano pago', 'claude_fable', 'anthropic', 0.01]]);
});

test('Adendo G1: com artefato válido, falha da revisão ou do reforço vira aviso e o artefato é entregue', async () => {
  const diagramas = categorias.find((c) => c.nome === 'diagramas');
  const etapas = [];
  const semRevisao = await runPipeline(diagramas, 'Fluxo', orquestradorQueCai(['plano', RESPOSTA_FORTE]), { aoEtapa: (e) => etapas.push(e.etapa) });
  assert.equal(semRevisao.artefato, SVG_FORTE);
  assert.equal(semRevisao.incompleto, true);
  assert.equal(semRevisao.revisao, null);
  assert.equal(semRevisao.revisaoCruzada, null);
  assert.equal(semRevisao.avisos.length, 1);
  assert.match(semRevisao.avisos[0], /revis.*motor caiu/i);
  assert.deepEqual(etapas, ['planejar', 'gerar']);
  assert.equal(semRevisao.custoTotal, 0.02);

  const semReforco = await runPipeline(diagramas, 'Fluxo', orquestradorQueCai(['plano', RESPOSTA_FORTE, 'REFORÇAR\n- mais cor']));
  assert.equal(semReforco.artefato, SVG_FORTE);
  assert.equal(semReforco.incompleto, true);
  assert.match(semReforco.revisao, /mais cor/);
  assert.match(semReforco.avisos.join(' '), /refor.*motor caiu/i);
});

test('Adendo G2: a revisão cruzada é julgada pelo provedor do modelo que respondeu', async () => {
  const diagramas = categorias.find((c) => c.nome === 'diagramas');
  // The review is asked to Gemini and answered by a GPT model, the provider of the generation.
  const executar = async ({ alias }) => ({ texto: RESPOSTA_FORTE, custo: 0, modelo: alias === 'gemini_argon' ? 'gpt-5.2-astra' : alias });
  const r = await runPipeline(diagramas, 'Fluxo', new Orquestrador({ executar }));
  assert.equal(r.revisaoCruzada, false);
  const revisao = await new Orquestrador({ executar }).call('revisao', { mensagens: [{ papel: 'user', conteudo: 'oi' }] });
  assert.deepEqual([revisao.provedor, revisao.provedorPedido], ['openai', 'google']);
  const semPrefixo = await new Orquestrador({ executar: async () => ({ texto: 'ok', custo: 0, modelo: 'modelo-novo' }) }).call('revisao', { mensagens: [{ papel: 'user', conteudo: 'oi' }] });
  assert.equal(semPrefixo.provedor, 'google');
});

test('Adendo G4: três crases dentro de uma string não cortam o artefato', () => {
  const resposta = 'Segue.\r\n```js\r\nconst cerca = "```";\r\nexport default cerca;\r\n```\r\nFim.';
  assert.equal(extractArtifact(resposta), 'const cerca = "```";\nexport default cerca;');
});

test('A2: o resultado diz se a revisão cruzou de provedor', async () => {
  const diagramas = categorias.find((c) => c.nome === 'diagramas');
  const executar = async ({ alias }) => ({ texto: '```svg\n<svg viewBox="0 0 390 100"><text fill="#111" font-size="14">A</text></svg>\n```', custo: 0, modelo: alias });
  const cruzada = await runPipeline(diagramas, 'Fluxo', new Orquestrador({ executar }));
  assert.equal(cruzada.revisaoCruzada, true);
  const config = loadOrchestratorConfig();
  config.tarefas.revisao = { alias: 'gpt_sol', reserva: 'gpt_astra', maxTokens: 4000 };
  const mesma = await runPipeline(diagramas, 'Fluxo', new Orquestrador({ config, executar }));
  assert.equal(mesma.revisaoCruzada, false);
});

test('Adendo I1: o pipeline avisa quantas chamadas vieram sem custo', async () => {
  const diagramas = categorias.find((c) => c.nome === 'diagramas');
  const executar = async ({ alias }) => ({ texto: RESPOSTA_FORTE, custo: null, modelo: alias });
  const r = await runPipeline(diagramas, 'Fluxo', new Orquestrador({ executar }));
  assert.match((r.avisos ?? []).join('\n'), /custo não informado em 3 chamada/);
  // A call that failed without a cost counts too, next to the warning of the step itself.
  const respostas = ['plano', RESPOSTA_FORTE];
  const caiu = async ({ alias }) => {
    if (!respostas.length) throw new Error('motor caiu');
    return { texto: respostas.shift(), custo: 0.01, modelo: alias };
  };
  const comFalha = await runPipeline(diagramas, 'Fluxo', new Orquestrador({ executar: caiu }));
  assert.equal(comFalha.avisos.length, 2);
  assert.match(comFalha.avisos.join('\n'), /custo não informado em 2 chamada/);
});

test('Adendo I2: planejamento que falha informa o que foi gasto', async () => {
  const diagramas = categorias.find((c) => c.nome === 'diagramas');
  const executar = async () => { throw Object.assign(new Error('vazio'), { custo: 0.02 }); };
  await assert.rejects(
    runPipeline(diagramas, 'Fluxo', new Orquestrador({ executar })),
    ({ parcial }) => {
      assert.ok(parcial, 'o erro traz parcial');
      assert.deepEqual([parcial.plano, parcial.geracao, parcial.artefato, parcial.custoTotal, parcial.chamadas.length], [null, null, null, 0.04, 2]);
      return true;
    },
  );
});
