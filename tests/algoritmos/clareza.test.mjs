import { test } from 'node:test';
import assert from 'node:assert/strict';
import { refinementIntent, auditClarity, compareClarity } from '../../src/algoritmos/qualidade/clareza.mjs';
import { diagnoseSite, planEvolution, finalRound, compareDiagnoses, diagnosisToMarkdown, synthesizeFindings } from '../../src/evolucao.mjs';
import { planWaves, readContext } from '../../src/waves.mjs';
import { capturaForte } from '../apoio/capturas.mjs';

const inventory = (extra = {}) => ({ versao: 1, tema: 'claro', truncado: false, acoes: [], secoes: [], componentes: [], navegacao: [], funcoes: [], camadas: { quantidade: 1, fracaoViewport: 0.1 }, movimentos: { continuos: 1 }, ...extra });
const capture = (extra = {}) => {
  const c = structuredClone(capturaForte);
  for (const t of c.paginas[0].telas) t.inspecao = { ...structuredClone(c.paginas[0].inspecao), sistema: inventory(extra) };
  return c;
};
const actions = (primary = true) => ['/comprar', '/baixar', '/assinar'].map((destino, i) => ({ alvo: `#a${i}`, regiao: '#hero', rotulo: `Ação ${i}`, primaria: primary, destino }));
const diagnose = (c) => diagnoseSite(c, { modo: 'limpeza' });

test('limpeza é intenção explícita e não se confunde com criação nem pressa', () => {
  for (const s of ['limpar poluição visual', 'limpem polluição', 'simplificar a home', 'visão sistêmica do todo', 'reduzir excessos']) assert.equal(refinementIntent(s), 'limpeza');
  for (const s of ['criar painel denso', 'deixar mais vivo, só isso', 'não simplificar o painel']) assert.equal(refinementIntent(s), 'evolucao');
  assert.equal(refinementIntent('limpar excessos', { modo: 'evolucao' }), 'evolucao');
  assert.throws(() => refinementIntent('', { modo: 'silencioso' }), /Modo inválido/);
  assert.equal(readContext('limpar o portal').intencao, 'ajustar');
});

test('pedidos de limpeza recebem cinco etapas sistêmicas e um componente mantém escopo focado', () => {
  const p = planWaves('limpar excessos e poluição do portal');
  assert.equal(p.waves.length, 5);
  assert.equal(p.contexto.refinamento, 'limpeza');
  assert.ok(p.waves.every((w) => w.decisoes[0].funcao === 'auditClarity' && w.carregar.ler.some((f) => f.includes('49-'))));
  assert.equal(planWaves('simplificar o botão de compra').waves.length, 2);
  assert.ok(p.regras.some((r) => r.includes('escopo pedido')));
});

test('ausência ou inventário inválido não prova clareza; captura truncada é parcial', () => {
  assert.equal(auditClarity(capturaForte).estado, 'nao-medido');
  const c = capture(); c.paginas[0].telas[0].inspecao.sistema = {};
  assert.equal(auditClarity(c).estado, 'parcial');
  assert.equal(auditClarity(capture({ truncado: true })).estado, 'parcial');
  assert.equal(compareClarity(diagnose(capturaForte), diagnose(capturaForte)).veredito, 'inconclusiva');
});

test('densidade útil e repetição do mesmo CTA não são tratadas como poluição', () => {
  const c = capture({ acoes: Array.from({ length: 80 }, (_, i) => ({ rotulo: `Item ${i}`, primaria: false, destino: `/item/${i}`, regiao: '#painel' })), funcoes: ['table:resultado'] });
  assert.equal(auditClarity(c).achados.length, 0);
  const same = capture({ acoes: actions().map((a) => ({ ...a, destino: '/comprar' })) });
  assert.equal(auditClarity(same).achados.length, 0);
  assert.ok(auditClarity(capture({ acoes: actions() })).achados.some((a) => a.id === 'acoes-concorrentes'));
});

test('excessos têm provas localizadas e não viram falta de movimento na síntese', () => {
  const c = capture({ movimentos: { continuos: 4 }, camadas: { quantidade: 3, fracaoViewport: 0.4 }, secoes: [{ alvo: '#a', caracteres: 100, assinatura: 'abc' }, { alvo: '#b', caracteres: 100, assinatura: 'abc' }] });
  const a = auditClarity(c);
  assert.deepEqual([...new Set(a.achados.map((f) => f.id))].sort(), ['camadas-concorrentes', 'conteudo-repetido', 'movimento-concorrente']);
  assert.ok(a.achados.every((f) => f.evidencias.every((e) => e.pagina && e.largura) && f.confianca === 'a-confirmar'));
  const s = synthesizeFindings(a.achados);
  assert.ok(s.causas.every((c) => !['movimento', 'render', 'dados'].includes(c.id)));
  assert.ok(!s.proximosPassos.some((p) => /cena leve|entrada escalonada/.test(p.passo)));
});

test('componente e rótulo são comparados entre rotas, por variante, largura e tema', () => {
  const c = capture({ componentes: [{ papel: 'cartao-metrica', variante: 'padrao', estilo: 'azul' }], navegacao: [{ rotulo: 'Relatórios', regiao: 'principal', destino: 'https://exemplo.com/relatorios' }] });
  const other = structuredClone(c.paginas[0]); other.url = 'https://exemplo.com/equipe';
  other.telas.forEach((t) => { t.inspecao.sistema.componentes[0].estilo = 'vermelho'; t.inspecao.sistema.navegacao[0].destino = 'https://exemplo.com/exportar'; });
  c.paginas.push(other);
  let a = auditClarity(c);
  assert.ok(a.achados.some((f) => f.id === 'componente-divergente'));
  assert.ok(a.achados.some((f) => f.id === 'navegacao-divergente'));
  other.telas.forEach((t) => { t.inspecao.sistema.tema = 'escuro'; });
  a = auditClarity(c);
  assert.ok(!a.achados.some((f) => f.id === 'componente-divergente'));
});

test('reduzir concorrência preservando destinos avança mesmo com nota de exuberância menor', () => {
  const a = diagnose(capture({ acoes: actions() }));
  const b = diagnose(capture({ acoes: actions(false) })); b.pontuacao = a.pontuacao - 20;
  const r = compareDiagnoses(a, b);
  assert.equal(r.veredito, 'avancou');
  assert.equal(r.criterio, 'clareza-e-preservacao');
  assert.ok(r.delta < 0);
  assert.equal(compareDiagnoses(b, b).veredito, 'parada');
});

test('remover ação, dados ou navegação não rende melhoria automática', () => {
  for (const extra of [{ acoes: actions() }, { funcoes: ['table:vendas', 'campo:periodo'] }, { navegacao: [{ rotulo: 'Relatórios', destino: '/relatorios' }] }]) {
    const r = compareDiagnoses(diagnose(capture(extra)), diagnose(capture()));
    assert.equal(r.veredito, 'inconclusiva');
    assert.ok(r.clareza.perdas.length > 0);
    assert.deepEqual(r.resolvidos, []);
  }
});

test('novo conflito em outra área ou nova falha de interação não desaparece no ganho local', () => {
  const a = diagnose(capture({ acoes: actions() }));
  const b = diagnose(capture({ acoes: actions(false), movimentos: { continuos: 4 } }));
  assert.equal(compareDiagnoses(a, b).veredito, 'regrediu');
  const c = capture({ acoes: actions(false) });
  c.paginas[0].estados = [{ largura: 390, estados: [{ estado: 'menu', detalhes: { aberto: false } }] }];
  const d = diagnose(c); d.cobertura = a.cobertura;
  assert.equal(compareDiagnoses(a, d).veredito, 'regrediu');
});

test('troca de modo, tema ou cobertura mantém comparação inconclusiva', () => {
  const c = capture({ acoes: actions() });
  assert.equal(compareDiagnoses(diagnose(c), diagnoseSite(c)).veredito, 'inconclusiva');
  const a = diagnose(c);
  for (const extra of [{ tema: 'escuro' }, { truncado: true }]) assert.equal(compareDiagnoses(a, diagnose(capture({ acoes: actions(false), ...extra }))).veredito, 'inconclusiva');
});

test('limpeza não prescreve mais ornamentos nas waves nem na rodada final', () => {
  const d = diagnose(capture({ acoes: actions(), movimentos: { continuos: 4 } }));
  assert.ok(d.achados.every((a) => a.fonte === 'sistema' || a.tipo === 'observacao'));
  const p = planEvolution(d, { semente: 2, mapa: { lacunas: ['sem biblioteca de movimento'], resumo: 'Mapa' } });
  assert.deepEqual(p.waves.map((w) => w.wave), [1, 2, 3, 4, 5]);
  for (const w of [...p.waves, finalRound(d, d)]) {
    assert.equal(w.escolhas, null);
    assert.ok(w.metasPorArea.every((m) => m.meta === null));
    assert.match(w.prompt, /MAPA-SISTEMICO/);
    assert.doesNotMatch(w.prompt, /aprofunde a ousadia|Na dúvida entre conter|node src\/cli.mjs assinatura|meta 80/);
  }
  assert.match(diagnosisToMarkdown(d), /nota de exuberância.*secundária/);
});

import { clarityWavePlan } from '../../src/algoritmos/qualidade/clareza.mjs';

test('clarityWavePlan: cada wave traz o domínio e o critério dela; fora das cinco vem o fechamento', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => clarityWavePlan(n).dominio), ['fundamentos', 'layout', 'dados', 'fundamentos', 'qualidade']);
  const dois = clarityWavePlan(2);
  assert.equal(dois.metas[0], dois.criterio);
  assert.deepEqual(dois.decisoes, [{ decisao: dois.entrega, funcao: 'auditClarity', cli: null }]);
  const fora = clarityWavePlan(6);
  assert.deepEqual([fora.wave, fora.dominio, fora.titulo], [6, 'qualidade', 'Fechamento da clareza']);
});

import { acceptanceCriteria, checkAcceptance } from '../../src/algoritmos/qualidade/aceite.mjs';

test('inventário cortado não gera perda, não rebaixa o veredito e deixa o critério sem medida', () => {
  const a = diagnose(capture({ acoes: actions() }));
  const b = diagnose(capture({ acoes: actions(false).slice(1), cortado: true, totais: { acoes: 2400 } }));
  const r = compareDiagnoses(a, b);
  assert.deepEqual(r.funcoes.perdidas, []);
  assert.ok(r.funcoes.naoVerificadas.length > 0);
  assert.notEqual(r.veredito, 'inconclusiva');
  const fora = checkAcceptance(acceptanceCriteria(a, {}), a, b, r).itens.find((i) => i.texto.includes('/comprar'));
  assert.deepEqual([fora.passou, fora.evidencia], [null, 'inventário cortado']);
  const antigo = (n) => diagnose(capture({ truncado: true, acoes: Array.from({ length: 160 }, (_, i) => ({ rotulo: `L${i + n}`, destino: `/l/${i + n}` })) }));
  assert.deepEqual(compareClarity(antigo(0), antigo(1)).perdas, []);
});

test('contexto de dados fica salvo com as medidas brutas e reproduz a decisão na repontuação', () => {
  const contextoDados = { persona: { papel: 'gestor\ncomercial' }, decisao: { pergunta: 'Qual canal cresce?' } };
  const d = diagnoseSite(capture(), { contextoDados });
  assert.equal(d.brutas.contextoDados.persona.papel, 'gestor comercial');
  assert.deepEqual(diagnoseSite(d.brutas, { contextoDados: d.brutas.contextoDados }).dadosDecisao, d.dadosDecisao);
});
