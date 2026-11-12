import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  navForm, batchSize, MEGA_MENU_ATRASO_MS, commandScore, commandSearch, validateUrlState, longTable, readingMinutes,
  scrollSpyPick, tourCheck, cubicBezier, bezierToLinear, navDurationCheck,
  fontFixFactor, fixFontSize, resolveFontPx, transformScale, effectiveFontPx, wrapLabel, diagramLimitCheck, diagramTool,
  refuseConnection, incompletePath,
  deltaEOK, paletteNeighbors, minMaxAggregate, marksPerPixel, formBudgetCheck, stackOrMatrix, rateCell, chartState,
  axisCheck, entryChain,
} from '../src/algoritmos/index.mjs';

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
  assert.equal(longTable(500, 390).forma, 'cartoes');
  assert.equal(longTable(500).virtualizar, true);
  assert.equal(readingMinutes('palavra '.repeat(450)), 3);
  assert.deepEqual(scrollSpyPick({ a: 0.2, b: 0.7, c: 0.1 }), { secao: 'b', rotulo: '2 de 3' });
  assert.equal(tourCheck(3, 20).ok, true);
  assert.equal(tourCheck(5, 40).sugestoes.length, 2);
  const f = cubicBezier(0.16, 1, 0.3, 1);
  assert.ok(Math.abs(f(0)) < 1e-6 && Math.abs(f(1) - 1) < 1e-6);
  assert.equal(bezierToLinear(0.34, 1.56, 0.64, 1).ultrapassa, true);
  assert.equal(bezierToLinear(0.16, 1, 0.3, 1).ultrapassa, false);
  assert.match(bezierToLinear(0.16, 1, 0.3, 1).css, /^linear\(0, /);
  assert.equal(navDurationCheck(1200), 'lenta-demais');
});

test('diagramas: correção de letra, unidades, transform e quebra de rótulo', () => {
  assert.equal(fontFixFactor(3.9), 3.08);
  assert.equal(fontFixFactor(14), 1);
  assert.equal(fixFontSize(14, 3.08), 43.2);
  assert.equal(resolveFontPx('12pt'), 16);
  assert.equal(resolveFontPx('1.5rem'), 24);
  assert.equal(resolveFontPx('50%', 20), 10);
  assert.equal(resolveFontPx('small'), 13);
  assert.ok(Math.abs(transformScale('scale(2) matrix(1,0,0,0.5,0,0)') - Math.SQRT2) < 1e-9);
  assert.equal(effectiveFontPx({ declarado: '16px', larguraViewBox: 1200 }), 5.2);
  const r = wrapLabel('Lead entra pelo formulário da landing page e recebe e-mail', { larguraCaixa: 160 });
  assert.equal(r.linhas.length, 4);
  assert.ok(r.linhas.every((l) => l.length <= r.caracteresPorLinha));
});

test('diagramas: tetos do catálogo, ferramenta e editor de fluxo', () => {
  assert.equal(diagramLimitCheck('fluxograma', { caixas: 18 }).ok, false);
  assert.equal(diagramLimitCheck('grafo-forca', { nosMinimos: 10 }).ok, false);
  assert.equal(diagramTool({ elementos: 8 }).ferramenta, 'mermaid');
  assert.equal(diagramTool({ elementos: 30 }).ferramenta, 'd2-ou-graphviz');
  assert.equal(diagramTool({ editavel: true }).ferramenta, 'editor');
  const fluxo = { nos: [{ id: 'a', tipo: 'inicio' }, { id: 'b', tipo: 'acao' }, { id: 'c', tipo: 'fim' }, { id: 'd', tipo: 'acao' }], arestas: [{ de: 'a', para: 'b' }, { de: 'b', para: 'c' }] };
  assert.equal(refuseConnection(fluxo, 'c', 'a'), 'ciclo');
  assert.equal(refuseConnection(fluxo, 'a', 'a'), 'autoligação');
  assert.equal(refuseConnection(fluxo, 'a', 'b'), 'ligação duplicada');
  assert.equal(refuseConnection(fluxo, 'a', 'z'), 'nó ausente');
  assert.match(refuseConnection(fluxo, 'c', 'd', { proibidos: [['fim', 'acao']] }), /proibida/);
  assert.equal(refuseConnection(fluxo, 'a', 'c'), null);
  assert.deepEqual(incompletePath(fluxo, 'a', 'c'), { completo: false, inalcancaveis: ['d'], semSaida: ['d'] });
});

test('gráficos: distância OKLab, agregação por extremos e marcas por pixel', () => {
  assert.equal(Number(deltaEOK('#000000', '#ffffff').toFixed(3)), 1);
  assert.deepEqual(paletteNeighbors(['#3b82f6', '#3a80f5', '#ef4444']).pares.map((p) => p.nivel), ['alerta', 'ok']);
  const serie = Array.from({ length: 200 }, (_, i) => (i === 137 ? 99 : Math.sin(i / 9)));
  const agregada = minMaxAggregate(serie);
  assert.ok(agregada.length <= 16);
  assert.equal(Math.max(...agregada.map((p) => p[1])), 99);
  assert.equal(marksPerPixel('linha', { marcas: 2000, larguraPx: 800 }).ok, false);
  assert.equal(marksPerPixel('barra', { marcas: 80, larguraPx: 1200 }).ok, false);
  assert.equal(marksPerPixel('dispersao', { marcas: 5000 }).modoLarge, true);
});

test('gráficos: orçamento, pilha ou matriz, estados, eixo e cadeia de entrada', () => {
  assert.deepEqual(formBudgetCheck({ fatias: 5, barras: 10 }).excessos, ['fatias: 5 (teto 3)']);
  assert.equal(stackOrMatrix({ camadas: 7 }).forma, 'matriz-small-multiples');
  assert.equal(stackOrMatrix({ camadas: 3 }).forma, 'pilha');
  assert.deepEqual(rateCell(null, 10), { valor: null, rotulo: 'Sem informação' });
  assert.deepEqual(rateCell(5, 0), { valor: null, rotulo: 'Sem base' });
  assert.equal(rateCell(0, 10).valor, 0);
  assert.equal(chartState({ carregandoMs: 500 }), 'carregando-sem-nada');
  assert.equal(chartState({ pontos: 10, massa: 50 }), 'sem-massa');
  assert.equal(chartState({ pontos: 10, dataDado: '2026-11-01', dataRotina: '2026-11-10' }), 'dado-atrasado');
  assert.equal(axisCheck({ forma: 'barra', minEixo: 10 }).ok, false);
  assert.equal(axisCheck({ forma: 'linha', eixoDuplo: true, pareto: true }).ok, true);
  const cadeia = entryChain(12);
  assert.ok(cadeia.at(-1).inicioMs + cadeia.at(-1).duracaoMs <= 1600);
  assert.ok(entryChain(5).at(-1).inicioMs + 400 <= 800);
});
