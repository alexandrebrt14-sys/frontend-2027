import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MEGA_MENU_ATRASO_MS,
  batchSize,
  bentoCss,
  bentoLayout,
  bezierToLinear,
  commandScore,
  commandSearch,
  cubicBezier,
  densityScore,
  durationCheck,
  navForm,
  readingMinutes,
  scrollSpyPick,
  tableStrategy,
  tourCheck,
  validateUrlState,
} from '../../src/algoritmos/index.mjs';
test('bento denso coloca a prioridade no topo esquerdo e mede densidade', () => {
  const itens = [
    { id: 'receita', tipo: 'kpi-hero', prioridade: 10 },
    ...Array.from({ length: 8 }, (_, i) => ({ id: `k${i}`, tipo: 'kpi-sparkline', prioridade: 5 })),
    { id: 'serie', tipo: 'grafico-largo', prioridade: 8 },
    { id: 'mapa', tipo: 'mapa', prioridade: 3 },
  ];
  const layout = bentoLayout(itens);
  assert.deepEqual([layout.posicoes[0].coluna, layout.posicoes[0].linha], [1, 1]);
  assert.ok(layout.preenchimento > 0.7, `preenchimento ${layout.preenchimento}`);
  assert.match(bentoCss(layout), /grid-template-columns: repeat\(12/);
  assert.ok(['denso', 'denso-maximo'].includes(densityScore(layout).nivel), densityScore(layout).nivel);
  assert.equal(bentoLayout(itens, { larguraTela: 390 }).colunas, 4);
});

test('navegação: forma pelo volume, lote, paleta de comandos e URL', () => {
  assert.equal(navForm(6).forma, 'barra-de-links');
  assert.equal(navForm(4, { celular: true }).forma, 'barra-inferior');
  assert.equal(navForm(80).forma, 'mega-menu-com-paleta');
  assert.deepEqual(batchSize({ celular: true }), { min: 15, max: 30 });
  assert.equal(MEGA_MENU_ATRASO_MS.min, 300);
  assert.equal(commandScore('graf', 'Gráficos'), 3);
  assert.equal(commandScore('fico', 'Gráficos'), 2);
  assert.equal(commandScore('gfc', 'Gráficos'), 1);
  assert.equal(commandScore('xyz', 'Gráficos'), 0);
  assert.deepEqual(commandSearch('grafi', ['Diagramas', 'Guia de grafite', 'Gráficos']), ['Guia de grafite', 'Gráficos']);
  assert.equal(commandSearch('', [], { recentes: [1, 2, 3, 4, 5, 6] }).length, 5);
  assert.deepEqual(validateUrlState('ordem=xy&pagina=150&busca=abc'), { ordem: 'az', pagina: 99, busca: 'abc', substituirUrl: true });
  assert.equal(validateUrlState('ordem=za&pagina=3').substituirUrl, false);
});

test('navegação: tabela longa, leitura, scroll-spy, tour e curva', () => {
  assert.equal(tableStrategy({ linhas: 500, larguraTela: 390 }).forma, 'cartoes');
  assert.equal(tableStrategy({ linhas: 200 }).linhasVisiveis, 12);
  assert.equal(readingMinutes('palavra '.repeat(450)), 3);
  assert.deepEqual(scrollSpyPick({ a: 0.2, b: 0.7, c: 0.1 }), { secao: 'b', rotulo: '2 de 3' });
  assert.equal(tourCheck(3, 20).ok, true);
  assert.equal(tourCheck(5, 40).sugestoes.length, 2);
  const f = cubicBezier(0.16, 1, 0.3, 1);
  assert.ok(Math.abs(f(0)) < 1e-6 && Math.abs(f(1) - 1) < 1e-6);
  assert.equal(bezierToLinear(0.34, 1.56, 0.64, 1).ultrapassa, true);
  assert.equal(bezierToLinear(0.16, 1, 0.3, 1).ultrapassa, false);
  assert.match(bezierToLinear(0.16, 1, 0.3, 1).css, /^linear\(0, /);
  assert.equal(durationCheck(1200), 'lenta-demais');
});
