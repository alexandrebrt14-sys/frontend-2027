import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ABAS,
  axisCheck,
  boardStates,
  chartForQuestion,
  chartState,
  conditionalScale,
  dataBar,
  formBudgetCheck,
  lttb,
  rate,
  renderTechnique,
  stackOrMatrix,
  stagger,
  statusPalette,
} from '../../src/algoritmos/index.mjs';
test('gráfico pela pergunta e técnica pelo volume', () => {
  assert.equal(chartForQuestion('Como a receita evoluiu mês a mês?').forma, 'linha');
  assert.equal(chartForQuestion('Qual canal tem o maior ranking?').forma, 'barra-horizontal-ordenada');
  assert.equal(chartForQuestion('Estamos perto da meta?').forma, 'bullet');
  assert.equal(renderTechnique(2000).tecnica, 'svg');
  assert.equal(renderTechnique(50000).tecnica, 'canvas');
  assert.equal(renderTechnique(500000).tecnica, 'webgl-ou-progressivo');
  const serie = Array.from({ length: 1000 }, (_, i) => [i, Math.sin(i / 20)]);
  const reduzida = lttb(serie, 100);
  assert.equal(reduzida.length, 100);
  assert.deepEqual(reduzida[0], serie[0]);
  assert.deepEqual(reduzida.at(-1), serie.at(-1));
});

test('planilha: abas, estados e escala condicional vibrante', () => {
  assert.deepEqual(ABAS['palavras-chave'], ['Keywords', 'Pontuação', 'Plano']);
  assert.deepEqual(Object.keys(boardStates()), ['A fazer', 'Em revisão', 'Aprovado', 'Risco']);
  assert.ok(statusPalette().sucesso.C > 0.15);
  const escala = conditionalScale({ min: 0, meio: 80, max: 200 });
  assert.equal(escala.legenda.length, 3);
  assert.notEqual(escala.cor(0).hex, escala.cor(200).hex);
  assert.equal(escala.cor(-50).hex, escala.cor(0).hex);
  assert.equal(dataBar(50, 200).pct, 25);
});

test('gráficos: orçamento, pilha ou matriz, estados, eixo e cadeia de entrada', () => {
  assert.deepEqual(formBudgetCheck({ fatias: 5, barras: 10 }).excessos, ['fatias: 5 (teto 3)']);
  assert.equal(stackOrMatrix({ camadas: 7 }).forma, 'matriz-small-multiples');
  assert.equal(stackOrMatrix({ camadas: 3 }).forma, 'pilha');
  assert.equal(rate(null, 10).rotulo, 'Sem informação');
  assert.equal(rate(5, 0).rotulo, 'Sem base');
  assert.equal(rate(0, 10).valor, 0);
  assert.equal(chartState({ carregandoMs: 500 }), 'carregando-sem-nada');
  assert.equal(chartState({ pontos: 10, massa: 50 }), 'sem-massa');
  assert.equal(chartState({ pontos: 10, dataDado: '2026-11-01', dataRotina: '2026-11-10' }), 'dado-atrasado');
  assert.equal(axisCheck({ forma: 'barra', minEixo: 10 }).ok, false);
  assert.equal(axisCheck({ forma: 'linha', eixoDuplo: true, pareto: true }).ok, true);
  assert.ok(stagger(12, { perfil: 'painel' }).at(-1) + 400 <= 1600);
  assert.ok(stagger(5, { perfil: 'painel' }).at(-1) + 400 <= 800);
});
