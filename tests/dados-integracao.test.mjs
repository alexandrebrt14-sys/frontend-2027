import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { diagnoseSite, planEvolution, compareDiagnoses, finalRound } from '../src/evolucao.mjs';
import { planWaves, wavesToMarkdown } from '../src/waves.mjs';
import { runEvolution } from '../src/execucao.mjs';
import { decisionDataToMarkdown } from '../src/dados-decisao.mjs';
import { planDecisionDashboard } from '../src/algoritmos/dados/diagnostico-decisao.mjs';
import { capturaForte } from './apoio/capturas.mjs';
import { lento } from './apoio/lento.mjs';

const ctx = () => ({ persona: { papel: 'Gestora de operações', nivel: 'operacional' }, decisao: { pergunta: 'Onde investigar atraso?', acao: 'Priorizar atendimento da fila', horizonte: 'turno', cadencia: '15 minutos' }, dados: { origem: 'fila_eventos', granularidade: 'pedido', metricas: [{ id: 'atraso', unidade: 'minutos', definicao: 'Tempo desde o pedido', agregacao: 'mediana' }], dimensoes: [{ id: 'equipe', tipo: 'categoria', cardinalidade: 8 }] }, perguntas: [{ pergunta: 'Comparar atraso entre equipes', intencao: 'comparar', metrica: 'atraso', dimensoes: ['equipe'], acao: 'Abrir a fila da equipe selecionada' }] });

test('o contexto gerencial chega às cinco waves e define a forma em vez de sorteá-la', () => {
  const d = diagnoseSite(capturaForte, { contextoDados: ctx(), pedido: 'melhorar o painel operacional' });
  assert.equal(d.dadosDecisao.visuais[0].forma, 'barra-horizontal-ordenada');
  assert.equal(d.dadosDecisao.estrategia.nivel, 'operacional');
  assert.ok(d.achados.every((a) => !/seções sem elemento visual|ícones na página|pouco movimento/.test(a.gap)));
  const p = planEvolution(d, { semente: 1 });
  for (const w of [...p.waves, finalRound(d, d)]) {
    assert.match(w.prompt, /Priorizar atendimento da fila/);
    assert.equal(w.escolhas, null);
    assert.ok(w.metasPorArea.every((m) => m.meta === null));
    assert.doesNotMatch(w.prompt, /Forma de gráfico alternativa a experimentar/);
  }
  assert.match(p.waves[2].prompt, /barra-horizontal-ordenada/);
  assert.match(p.waves[2].prompt, /Abrir a fila da equipe selecionada/);
  const r = compareDiagnoses(d, d);
  assert.notEqual(r.veredito, 'pronta');
  assert.match(r.analise, /Não é validação estatística/);
});

test('dashboard sem briefing permanece condicional; cena 3D isolada não inventa análise de negócio', () => {
  const p = planWaves('aprimorar o dashboard da equipe');
  assert.equal(p.waves.length, 5);
  assert.equal(p.dadosDecisao.visuais.length, 0);
  assert.match(wavesToMarkdown(p), /não inventar KPIs/);
  const c = structuredClone(capturaForte);
  c.paginas[0].inspecao.stack = ['three'];
  assert.equal(diagnoseSite(c).dadosDecisao, null);
  const detected = diagnoseSite(capturaForte);
  const dataWave = planEvolution(detected).waves[2];
  assert.equal(dataWave.escolhas, null);
  assert.ok(dataWave.metasPorArea.every((m) => m.meta === null));
  assert.notEqual(compareDiagnoses(detected, detected, { areas: ['dados'] }).veredito, 'pronta');
  for (const pedido of ['criar dashboard de vendas', 'refazer painel de operações']) {
    const planned = planWaves(pedido);
    assert.equal(planned.waves.length, 5);
    assert.doesNotMatch(wavesToMarkdown(planned), /herói tem 120|pontuação 80/);
    assert.equal(planned.dadosDecisao.visuais.length, 0);
  }
});

test('o prompt conserva vínculo secundário, granularidade e impedimento específico da dispersão', () => {
  const c = ctx();
  c.perguntas[0] = { pergunta: 'Relação entre atraso e custo', intencao: 'relacao', metrica: 'atraso', metricaSecundaria: 'custo' };
  const md = decisionDataToMarkdown(planDecisionDashboard(c), { wave: 3, limite: 1 });
  assert.match(md, /secundária: custo/);
  assert.match(md, /agregação: mediana; granularidade: pedido/);
  assert.match(md, /Dispersão requer duas medidas distintas/);
});

test('modo de limpeza e contrato de dados coexistem sem recolocar ornamentos', () => {
  const d = diagnoseSite(capturaForte, { modo: 'limpeza', contextoDados: ctx() });
  const w = planEvolution(d, { semente: 7 }).waves[2];
  assert.match(w.prompt, /MAPA-SISTEMICO/);
  assert.match(w.prompt, /barra-horizontal-ordenada/);
  assert.ok(w.metas.some((m) => /Reconciliar métricas/.test(m)));
  assert.equal(w.escolhas, null);
  const p = planWaves('limpar poluição do painel', { contextoDados: ctx() });
  assert.match(wavesToMarkdown(p), /fila de exceções/);
});

test('execução em ensaio conserva modo, briefing e plano até o relatório final', async () => {
  const pasta = mkdtempSync(join(tmpdir(), 'fe-decisao-'));
  const r = await runEvolution({ url: capturaForte.url, pasta, modoRefinamento: 'limpeza', contextoDados: ctx(), pedido: 'Preservar a fila', capturar: async () => capturaForte, semente: 1 });
  assert.equal(r.dadosDecisao.estrategia.nivel, 'operacional');
  const d = JSON.parse(readFileSync(join(r.pasta, 'diagnostico-inicial.json'), 'utf8'));
  assert.equal(d.refinamento, 'limpeza');
  assert.equal(d.pedido, 'Preservar a fila');
  assert.match(readFileSync(join(r.pasta, 'wave-3.md'), 'utf8'), /Abrir a fila da equipe selecionada/);
  assert.match(readFileSync(join(r.pasta, 'RELATORIO-FINAL.md'), 'utf8'), /Não é validação estatística/);
});

test('CLI lê contexto limitado e gera propostas e waves sem navegador nem consulta de dados', lento, () => {
  const pasta = mkdtempSync(join(tmpdir(), 'fe-contexto-'));
  const file = join(pasta, 'contexto.json');
  writeFileSync(file, JSON.stringify(ctx()));
  const cli = fileURLToPath(new URL('../src/cli.mjs', import.meta.url));
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
  let r = run('dashboard', file, '--json');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).visuais[0].vinculos.metrica, 'atraso');
  r = run('waves', 'aprimorar dashboard', '--contexto-dados', file, '--wave', '3', '--json');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).dadosDecisao.estrategia.nivel, 'operacional');
  writeFileSync(file, JSON.stringify({ descricao: 'a'.repeat(256 * 1024) }));
  r = run('dashboard', file);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /256 KiB/);
  writeFileSync(file, '[]');
  assert.match(run('dashboard', file).stderr, /objeto JSON/);
  r = run('diagnosticar', 'https://exemplo.com', '--modo', 'invalido');
  assert.match(r.stderr, /Modo inválido/);
  assert.doesNotMatch(r.stderr, /Playwright/);
});
