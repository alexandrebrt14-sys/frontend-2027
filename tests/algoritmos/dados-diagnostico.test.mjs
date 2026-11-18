import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { diagnoseDecisionData, planDecisionDashboard } from '../../src/algoritmos/dados/diagnostico-decisao.mjs';

const brief = () => ({
  persona: { papel: 'Gestora comercial', nivel: 'tatico', experiencia: 'conhece o funil' },
  decisao: { pergunta: 'Qual canal merece investigação antes de realocar verba?', acao: 'Investigar a base do canal selecionado', horizonte: 'próxima semana', cadencia: 'diária' },
  dados: { origem: 'consulta_conversao', granularidade: 'canal por dia', atualizadoEm: '2026-11-17T12:00:00Z', agora: '2026-11-17T12:10:00Z', slaMinutos: 60,
    periodo: { inicio: '2026-11-01', fim: '2026-11-16' }, qualidade: { ausentes: 0, duplicados: 0, invalidos: 0 },
    metricas: [{ id: 'conversao', tipo: 'proporcao', unidade: '%', definicao: 'Pedidos únicos por visita elegível', agregacao: 'razao-das-somas', calculo: { numerador: 'pedidos', denominador: 'visitas' }, aditiva: false }],
    dimensoes: [{ id: 'canal', tipo: 'categoria', cardinalidade: 8 }], volume: { linhas: 5000, pontos: 120, bytes: 4000 } },
  perguntas: [{ id: 'canais', pergunta: 'Comparar conversão por canal', intencao: 'comparar', metrica: 'conversao', dimensoes: ['canal'], acao: 'Abrir a coorte do canal', prioridade: 1 }], preferencias: { densidade: 'alta' },
});
const gaps = (c) => diagnoseDecisionData(c).lacunas.map((g) => g.id);

test('contexto vazio não inventa dados, visuais, notas nem qualidade', () => {
  for (const input of [{}, null, [], { dados: { metricas: 'receita', dimensoes: 12 }, perguntas: null }]) {
    const p = planDecisionDashboard(input);
    assert.equal(p.estado, 'proposta');
    assert.equal(p.diagnostico.estado, 'contexto-incompleto');
    assert.equal(p.visuais.length, 0);
    assert.equal(p.custo.renderer, null);
    assert.equal(p.estrategia.decisao, 'não informado');
    assert.ok(!('pontuacao' in p.diagnostico));
    assert.ok(gaps(input).includes('qualidade-nao-medida'));
  }
});

test('briefing completo continua a verificar e não vira prova da fonte', () => {
  const d = diagnoseDecisionData(brief());
  assert.equal(d.estado, 'a-verificar');
  assert.ok(d.evidencias.every((e) => e.origem === 'briefing' || e.origem === 'calculada-do-briefing'));
  assert.ok(d.lacunas.some((l) => l.id === 'agregacao-segmentos'));
  assert.ok(!d.lacunas.some((l) => l.id === 'dado-defasado'));
  assert.equal(d.evidencias.find((e) => e.campo === 'defasagemMs').valor, 600000);
});

test('taxas e medidas não aditivas não recebem soma ou média ingênua', () => {
  const c = brief();
  c.dados.metricas[0].agregacao = 'média';
  assert.ok(gaps(c).includes('taxa-nao-aditiva'));
  c.dados.metricas[0].agregacao = 'soma';
  assert.ok(gaps(c).includes('medida-nao-aditiva'));
  delete c.dados.metricas[0].calculo.denominador;
  assert.ok(gaps(c).includes('taxa-sem-base'));
});

test('denominador zero não vira zero por cento e proporção difere de razão', () => {
  const c = brief();
  c.dados.metricas[0].resumo = { numerador: 10, denominador: 0 };
  assert.ok(gaps(c).includes('denominador-invalido'));
  assert.ok(planDecisionDashboard(c).visuais[0].estados.includes('denominador zero: não calculável'));
  c.dados.metricas[0].resumo = { numerador: 10, denominador: 5 };
  assert.ok(gaps(c).includes('numerador-invalido'));
  c.dados.metricas[0].tipo = 'razao';
  assert.ok(!gaps(c).includes('numerador-invalido'));
});

test('população, período, atualização e base de comparação inválidos ficam explícitos', () => {
  const c = brief();
  c.dados.slaMinutos = 5;
  c.dados.periodo = { inicio: '2026-11-20', fim: '2026-11-01' };
  c.dados.metricas[0].comparacao = { base: 0, periodoCompleto: false, mesmaPopulacao: false };
  for (const id of ['periodo-invalido', 'dado-defasado', 'comparacao-incompativel', 'delta-base-zero']) assert.ok(gaps(c).includes(id), id);
});

test('mesmo briefing gera vistas diferentes para nível e intenção, conservando semântica', () => {
  const c = brief();
  const a = planDecisionDashboard(c);
  c.persona.nivel = 'operacional';
  c.perguntas[0].intencao = 'coorte';
  const b = planDecisionDashboard(c);
  assert.equal(a.visuais[0].forma, 'barra-horizontal-ordenada');
  assert.equal(b.visuais[0].forma, 'matriz-de-coortes');
  assert.notEqual(a.visuais[0].personalizacao.foco, b.visuais[0].personalizacao.foco);
  assert.deepEqual(a.visuais[0].vinculos, b.visuais[0].vinculos);
  assert.equal(b.visuais[0].personalizacao.densidade, 'alta');
  assert.equal(b.visuais[0].acao, 'Abrir a coorte do canal');
  assert.equal(b.waves.length, 5);
});

test('geografia usa intensidade para proporção e volume para contagem', () => {
  const c = brief(); c.perguntas[0].intencao = 'geografia';
  assert.equal(planDecisionDashboard(c).visuais[0].forma, 'mapa-coropletico-com-base');
  c.dados.metricas[0].tipo = 'contagem';
  assert.equal(planDecisionDashboard(c).visuais[0].forma, 'mapa-de-simbolos-proporcionais');
});

test('previsão sem modelo verificado propõe histórico, e sem aditividade não desenha cascata', () => {
  const c = brief(); c.perguntas[0].intencao = 'previsao';
  const a = planDecisionDashboard(c);
  assert.equal(a.visuais[0].forma, 'serie-historica');
  assert.equal(a.visuais[0].condicional, true);
  c.analise = { modelo: { validado: true, backtest: 'janelas temporais contra baseline sazonal', intervalo: '90% com cobertura medida' } };
  assert.ok(gaps(c).includes('previsao-sem-tempo'));
  c.dados.dimensoes.push({ id: 'dia', tipo: 'temporal' }); c.perguntas[0].dimensoes.push('dia');
  assert.equal(planDecisionDashboard(c).visuais[0].forma, 'serie-com-intervalo-preditivo');
  c.perguntas[0].intencao = 'decompor';
  assert.equal(planDecisionDashboard(c).visuais[0].forma, 'comparacao-de-componentes');
});

test('relação não vira causa e experimento requer efeito, incerteza e desenho', () => {
  const c = brief(); c.perguntas[0].intencao = 'relacao'; c.analise = { tipo: 'experimento' };
  for (const id of ['causalidade-a-verificar', 'experimento:efeitoMinimo', 'experimento:incerteza', 'experimento:multiplicidade', 'experimento:checagemAmostra']) assert.ok(gaps(c).includes(id), id);
  assert.match(planDecisionDashboard(c).visuais[0].razao, /não desenhar causalidade/);
  assert.ok(gaps(c).includes('relacao-sem-par'));
  assert.equal(planDecisionDashboard(c).visuais[0].condicional, true);
});

test('cardinalidade e volume dirigem detalhe e desenho sem instalar stack', () => {
  const c = brief(); c.dados.volume.pontos = 500000; c.dados.dimensoes[0].cardinalidade = 300;
  const p = planDecisionDashboard(c);
  assert.equal(p.custo.renderer.tecnica, 'webgl-ou-progressivo');
  assert.ok(p.visuais[0].interacoes.some((i) => /busca e paginação/.test(i)));
  assert.equal(p.custo.estado, 'a-medir');
  assert.equal(p.custo.bytesInformados, 4000);
});

test('lacuna de outra métrica não contamina um visual com contrato completo', () => {
  const c = brief(); c.dados.metricas.push({ id: 'outra', tipo: 'taxa' });
  const p = planDecisionDashboard(c);
  assert.equal(p.visuais[0].condicional, false);
  assert.ok(p.diagnostico.lacunas.some((g) => g.campo.startsWith('dados.metricas[1]')));
  assert.ok(!p.visuais[0].pendencias.some((g) => g.campo.startsWith('dados.metricas[1]')));
});

test('pergunta vazia não desloca os vínculos nem esconde ausência de métrica', () => {
  const c = brief(); c.perguntas.unshift({ id: 'vazia', pergunta: '' }); c.perguntas[1].metrica = 'inexistente';
  const p = planDecisionDashboard(c);
  assert.equal(p.visuais.length, 1);
  assert.equal(p.visuais[0].condicional, true);
  assert.ok(p.visuais[0].pendencias.some((g) => g.campo === 'perguntas[1].metrica'));
});

test('planejamento é determinístico, não muta briefing e informa teto parcial', () => {
  const c = brief(), original = structuredClone(c);
  assert.deepEqual(planDecisionDashboard(c), planDecisionDashboard(c));
  assert.deepEqual(c, original);
  c.perguntas = Array.from({ length: 100 }, (_, i) => ({ ...c.perguntas[0], id: `q-${i}` }));
  const p = planDecisionDashboard(c);
  assert.equal(p.visuais.length, 32);
  assert.ok(p.diagnostico.limites.some((x) => /Contexto parcial/.test(x)));
});

test('fontes dos diagnósticos existem no registro e datas do recorte não avançam ao futuro', () => {
  const ledger = JSON.parse(readFileSync(new URL('../../pesquisa/dashboards-2026/fontes.json', import.meta.url), 'utf8'));
  const c = brief(); c.analise = { tipo: 'experimento' }; c.perguntas.push(...['monitorar', 'relacao', 'previsao', 'cenario'].map((intencao) => ({ pergunta: intencao, intencao })));
  for (const g of diagnoseDecisionData(c).lacunas) assert.ok(ledger.fontes.some((f) => f.id === g.fonte), g.fonte);
  for (const f of ledger.fontes) { assert.ok(f.url.startsWith('https://')); if (f.recorte === 'periodo') assert.ok(f.data >= '2026-09-01' && f.data <= '2026-11-17'); }
});
