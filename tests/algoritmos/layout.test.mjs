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
import {
  buttonElement, iconForHeight, TAMANHOS_BOTAO, target24Check, touchArea, hierarchyCheck, ESTADOS_BOTAO,
  auditButtonMarkup, submitMachine, labelCheck, emailButtonHtml, ATRASOS_DICA_MS,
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

test('botão: elemento pela situação, tamanhos e ícone por altura', () => {
  assert.equal(buttonElement({ navega: true }).elemento, 'a');
  assert.equal(buttonElement({ alteraDados: true }).elemento, 'form');
  assert.match(buttonElement({ abreDialogo: true }).atributos, /commandfor/);
  assert.equal(TAMANHOS_BOTAO.padrao, 44);
  assert.deepEqual([iconForHeight(32), iconForHeight(44), iconForHeight(64)], [16, 20, 24]);
  assert.equal(touchArea(32).vaoMinimoPx, 12);
  assert.equal(ATRASOS_DICA_MS.mostrar, 350);
});

test('botão: círculo de 24 px, hierarquia e varredura do HTML', () => {
  assert.equal(target24Check([{ id: 'a', x: 0, y: 0, largura: 16, altura: 16 }, { id: 'b', x: 20, y: 0, largura: 16, altura: 16 }]).ok, false);
  assert.equal(target24Check([{ id: 'a', x: 0, y: 0, largura: 16, altura: 16 }, { id: 'b', x: 40, y: 0, largura: 16, altura: 16 }]).ok, true);
  assert.equal(target24Check([{ id: 'a', x: 0, y: 0, largura: 16, altura: 16, emTexto: true }, { id: 'b', x: 18, y: 0, largura: 16, altura: 16, emTexto: true }]).ok, true);
  assert.equal(hierarchyCheck({ rodape: ['primario', 'primario'] }).ok, false);
  assert.equal(hierarchyCheck({ topo: ['primario', 'secundario'] }).ok, true);
  assert.equal(ESTADOS_BOTAO.length, 10);
  const r = auditButtonMarkup('<form><button>Ir</button></form><a href="#">x</a><div onclick="f()">y</div>');
  assert.equal(r.sugestoes.length, 3);
});

test('botão: envio sem clique duplo, rótulo e e-mail com VML', () => {
  assert.deepEqual(submitMachine('repouso', 'clicar').estado, 'enviando');
  assert.equal(submitMachine('repouso', 'clicar').novaChave, true);
  assert.equal(submitMachine('enviando', 'clicar').ignorado, true);
  assert.equal(submitMachine('enviando', 'ok').estado, 'sucesso');
  assert.equal(labelCheck('Clique aqui').ok, false);
  assert.equal(labelCheck('Baixar o relatório').ok, true);
  assert.ok(labelCheck('Excluir contatos', { destrutivo: true }).sugestoes.some((s) => s.includes('quanto')));
  const html = emailButtonHtml({ texto: 'Ver planos', href: 'https://exemplo.com', altura: 60 });
  assert.match(html, /v:roundrect/);
  assert.match(html, /arcsize="21%"/);
  assert.match(html, /height:48px/);
});
