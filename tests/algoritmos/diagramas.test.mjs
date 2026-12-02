import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BLOCOS_PROMPT_VISUAL,
  CAMPOS_CARTAO,
  ESCALA_GALERIA,
  FORMATOS_VISUAIS,
  PALETA_GALERIA,
  QUADROS,
  boardLayout,
  buildVisualPrompt,
  chooseVisualFormat,
  diagramLimitCheck,
  diagramTool,
  echartsTheme,
  ELK_WORKER_ACIMA_DE_NOS,
  effectiveFontPx,
  fixFontSize,
  flowLayout,
  fontFixFactor,
  graphEngine,
  incompletePath,
  matrix2x2,
  nodeSize,
  refuseConnection,
  resolveFontPx,
  sigmaSettings,
  tableStrategy,
  transformScale,
  validateTimeline,
  visualFormat,
  vividPalette,
  weightedMatrix,
  wrapLabel,
} from '../../src/algoritmos/index.mjs';
test('tabela, grafo e tema do ECharts', () => {
  assert.equal(tableStrategy({ linhas: 500 }).estrategia, 'nativa');
  assert.equal(tableStrategy({ linhas: 50000 }).estrategia, 'virtualizada');
  assert.equal(tableStrategy({ linhas: 2e6, dadosLocais: true }).estrategia, 'canvas');
  assert.equal(graphEngine(200).motor, 'svg-react');
  assert.equal(graphEngine(20000).motor, 'webgl');
  assert.equal(graphEngine(300000).motor, 'gpu');
  assert.equal(sigmaSettings(6000).renderer.labelRenderedSizeThreshold, 9);
  const camadas = flowLayout({ nos: 40 });
  assert.equal(camadas.motor, 'elk');
  assert.deepEqual(camadas.bibliotecas, ['@xyflow/react', 'elkjs']);
  assert.equal(camadas.worker, false);
  assert.equal(camadas.opcoes['elk.algorithm'], 'layered');
  assert.equal(flowLayout({ nos: ELK_WORKER_ACIMA_DE_NOS + 1 }).worker, true);
  assert.equal(flowLayout({ nos: 12, refazAoMudar: true }).worker, true);
  assert.equal(flowLayout({ nos: 30, aninhado: true }).opcoes['elk.hierarchyHandling'], 'INCLUDE_CHILDREN');
  assert.equal(flowLayout({ nos: 30, arvore: true, direcao: 'DOWN' }).opcoes.rankdir, 'TB');
  assert.equal(flowLayout({ nos: 30, arvore: true, aninhado: true }).motor, 'elk');
  assert.equal(flowLayout({ nos: 30, manual: true }).motor, 'manual');
  assert.equal(flowLayout({ nos: 5000 }).motor, 'grafo');
  assert.equal(flowLayout({ nos: 5000 }).bibliotecas[0], 'cytoscape');
  assert.equal(sigmaSettings(3000).forceAtlas2.barnesHutOptimize, true);
  assert.equal(nodeSize(100, 100), 14);
  const tema = echartsTheme(vividPalette());
  assert.ok(tema.color.length >= 5);
});

test('os 18 formatos batem com o catálogo de receitas', () => {
  assert.equal(FORMATOS_VISUAIS.length, 18);
  const json = JSON.parse(readFileSync(new URL('../../receitas/diagramas/formatos.json', import.meta.url), 'utf8'));
  assert.deepEqual(FORMATOS_VISUAIS.map((f) => f.id).sort(), json.map((f) => f.id).sort());
  assert.throws(() => visualFormat('pizza-3d'));
});

test('formato escolhido pela intenção', () => {
  assert.equal(chooseVisualFormat('por que o cliente cancela, a causa escondida').formato, 'iceberg');
  assert.equal(chooseVisualFormat('roadmap do trimestre com entregas por mês').formato, 'roadmap');
  assert.equal(chooseVisualFormat('passagem do lead entre áreas e onde demora').formato, 'swimlane');
  assert.equal(chooseVisualFormat('xyz').formato, 'infographic');
});

test('prompt visual em seis blocos com a escala da galeria', () => {
  assert.equal(BLOCOS_PROMPT_VISUAL.length, 6);
  const p = buildVisualPrompt('funil', { contexto: 'Do teste grátis ao pagante' });
  for (const marca of ['<contexto>', '<dados>', '<estilo_visual>', '<regras>', 'Formato de saída', 'Critério de pronto']) assert.ok(p.includes(marca), marca);
  assert.match(p, /54 a 64 px/);
  assert.match(p, /6 palavras/);
  assert.match(p, /2400 px ou mais/);
  assert.doesNotMatch(p, /4,5:1|contraste/i);
  assert.equal(PALETA_GALERIA.status.entregue, '#00A86B');
  assert.deepEqual(ESCALA_GALERIA.quadro.titulo, [28, 36]);
});

test('quadros: raias, grade e cartão', () => {
  assert.equal(QUADROS['calendario-editorial'].grupos.length, 5);
  assert.equal(CAMPOS_CARTAO.length, 5);
  const raias = boardLayout('calendario-editorial');
  assert.equal(raias.length, 5);
  assert.ok(raias.every((r) => r.largura === raias[0].largura));
  assert.ok(raias[1].y > raias[0].y);
  const retro = boardLayout('retrospectiva');
  assert.equal(retro.length, 6);
  assert.deepEqual(retro[0].colunas, ['Funcionou', 'Atrapalhou', 'Próxima ação']);
  assert.throws(() => boardLayout('inexistente'));
});

test('matriz 2x2 pela regra do curso e matriz com pesos', () => {
  const m = matrix2x2([
    { nome: 'a', impacto: 5, esforco: 2 },
    { nome: 'b', impacto: 4, esforco: 5 },
    { nome: 'c', impacto: 2, esforco: 1 },
    { nome: 'd', impacto: 2, esforco: 5 },
  ]);
  assert.deepEqual(Object.fromEntries(m.map((x) => [x.nome, x.quadrante])), { a: 'ganho-rapido', b: 'aposta-estrategica', c: 'melhoria-leve', d: 'baixa-prioridade' });
  assert.equal(m[0].nome, 'a');
  const w = weightedMatrix([{ nome: 'x', notas: { custo: 2, alcance: 5 } }, { nome: 'y', notas: { custo: 5, alcance: 2 } }], { custo: 1, alcance: 3 });
  assert.equal(w[0].nome, 'x');
  assert.equal(w[0].total, 17);
});

test('linha do tempo pede de 5 a 9 etapas com dono e data', () => {
  assert.equal(validateTimeline([{ dono: 'a', data: '1' }]).ok, false);
  const ok = Array.from({ length: 6 }, (_, i) => ({ dono: 'CS', data: `0${i + 1}/12` }));
  assert.equal(validateTimeline(ok).ok, true);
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

import { UML_DIAGRAMAS, umlForQuestion, sequenceTimeline, stateMachineCheck } from '../../src/algoritmos/diagramas/uml.mjs';

test('UML: 14 tipos em três famílias, tipo pela pergunta e animação de cada um', () => {
  assert.equal(UML_DIAGRAMAS.length, 14);
  const familias = UML_DIAGRAMAS.reduce((m, d) => ({ ...m, [d.familia]: (m[d.familia] ?? 0) + 1 }), {});
  assert.deepEqual(familias, { interacao: 4, comportamento: 3, estrutura: 7 });
  assert.ok(UML_DIAGRAMAS.every((d) => d.anima && d.estatico.length && d.vivo));
  assert.equal(umlForQuestion('mostrar a ordem das chamadas entre agentes').id, 'sequencia');
  assert.equal(umlForQuestion('ciclo de vida do pedido').id, 'estados');
  assert.equal(umlForQuestion('deploy em kubernetes por região').id, 'implantacao');
  assert.equal(umlForQuestion('arquitetura da plataforma').id, 'componentes');
  assert.equal(umlForQuestion('fork e join das etapas').id, 'atividade');
  assert.equal(umlForQuestion('').porPadrao, true);
  assert.equal(umlForQuestion('arquitetura').gatilho, undefined);
});

test('UML: linha do tempo da sequência com ativações aninhadas, assíncrona e retorno órfão', () => {
  const r = sequenceTimeline([
    { de: 'Cliente', para: 'API', texto: 'pede', tipo: 'sincrona' },
    { de: 'API', para: 'API', texto: 'valida', tipo: 'propria' },
    { de: 'API', para: 'API', texto: 'ok', tipo: 'retorno' },
    { de: 'API', para: 'Fila', texto: 'publica', tipo: 'assincrona' },
    { de: 'API', para: 'Cliente', texto: 'aceito', tipo: 'retorno' },
  ], { msPorMensagem: 600, pausaMs: 100 });
  assert.ok(r.ok, r.problemas.join('; '));
  assert.deepEqual(r.participantes, ['Cliente', 'API', 'Fila']);
  assert.equal(r.profundidadeMax, 1);
  assert.equal(r.duracaoMs, 4 * 700 + 600);
  assert.equal(r.mensagens[4].tracejada, true);
  assert.equal(r.ativacoes.find((a) => a.participante === 'Fila').fimLinha, 3);
  const orfao = sequenceTimeline([{ de: 'A', para: 'B', tipo: 'retorno' }]);
  assert.equal(orfao.ok, false);
  const aberta = sequenceTimeline([{ de: 'A', para: 'B', tipo: 'sincrona' }]);
  assert.match(aberta.problemas[0], /sem retorno/);
});

test('UML: máquina de estados acusa estado inalcançável, sem saída e evento ambíguo', () => {
  const r = stateMachineCheck({
    estados: ['novo', 'pago', 'enviado', 'perdido', 'fim'],
    transicoes: [['novo', 'pago', 'paga'], ['novo', 'fim', 'paga'], ['pago', 'enviado', 'envia'], ['enviado', 'fim', 'entrega']],
    inicial: 'novo',
    finais: ['fim'],
  });
  assert.deepEqual(r.inalcancaveis, ['perdido']);
  assert.deepEqual(r.semSaida, ['perdido']);
  assert.deepEqual(r.ambiguas, [{ estado: 'novo', evento: 'paga' }]);
});
