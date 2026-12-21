import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { diagnosticCoverage, diagnosticProbePlan, diagnosticFindings, compareDiagnosticSamples, clsSessionValue, DIAGNOSTIC_PROBES } from '../../src/algoritmos/qualidade/diagnostico.mjs';
import { diagnoseSite, planEvolution, compareDiagnoses, diagnosisToMarkdown, synthesizeFindings } from '../../src/evolucao.mjs';
import { capturaFraca, capturaForte } from '../apoio/capturas.mjs';
const copy = (x) => structuredClone(x);

test('captura vazia e navegação HTTP falha não recebem notas nem recomendações de redesenho', () => {
  for (const c of [{ url: 'https://exemplo.com', paginas: [] }, { ...capturaFraca, paginas: capturaFraca.paginas.map((p) => ({ ...p, telas: p.telas.map((t) => ({ ...t, navegacao: { ok: false, status: 403 } })) })) }]) {
    const d = diagnoseSite(c);
    assert.equal(d.pontuacao, null);
    assert.equal(d.perfil, 'desconhecido');
    assert.equal(d.cobertura.estado, 'sem-evidencia');
    assert.ok(Object.values(d.areas).every((a) => a.nota === null));
    assert.equal(d.achados.length, 0);
    const p = planEvolution(d, { semente: 1 });
    assert.equal(p.waves.length, 5);
    assert.match(p.waves[0].prompt, /medir primeiro/);
    assert.match(diagnosisToMarkdown(d), /não medida/);
    assert.equal(compareDiagnoses(d, d).veredito, 'inconclusiva');
  }
});

test('uma página não prova consistência entre páginas e timing ausente não vale 100', () => {
  const c = copy(capturaForte);
  c.paginas[0].inspecao.desempenho = {};
  const d = diagnoseSite(c);
  assert.equal(d.areas.consistencia.nota, null);
  assert.equal(d.areas.desempenho.nota, null);
  assert.ok(Number.isFinite(d.pontuacao));
});

test('CSS inacessível fica desconhecido e não cria a falsa ausência de recurso', () => {
  const c = copy(capturaFraca);
  c.paginas[0].inspecao.cssLeitura = { folhas: 3, inacessiveis: 1 };
  const d = diagnoseSite(c);
  assert.equal(d.areas.cssModerno.nota, null);
  assert.ok(!d.achados.some((a) => /cores fora de oklch|sem text-wrap|recursos de CSS não detectados/.test(a.gap)));
  assert.ok(d.cobertura.pendencias.some((s) => /CSSOM/.test(s)));
});

test('mesmas telas são comparáveis, rota perdida é listada e hostname de prévia pode mudar', () => {
  const a = diagnoseSite(capturaFraca);
  assert.equal(compareDiagnosticSamples(a, a).comparavel, true);
  const b = diagnoseSite({ ...capturaFraca, paginas: capturaFraca.paginas.slice(0, 1) });
  const r = compareDiagnoses(a, b);
  assert.equal(r.amostra.comparavel, true);
  assert.equal(r.amostra.rotasPerdidas.length, 1);
  assert.equal(r.veredito, 'parada');
  const c = copy(capturaFraca);
  c.paginas.forEach((p) => { p.url = p.url.replace('exemplo.com', 'previa.exemplo.com'); });
  assert.equal(compareDiagnosticSamples(a, diagnoseSite(c)).comparavel, true);
});

test('rota nova não torna a comparação inconclusiva: compara as rotas dos dois lados e lista a nova', () => {
  const c = copy(capturaFraca);
  c.paginas.push({ ...copy(c.paginas[0]), url: 'https://exemplo.com/rota-nova/' });
  const r = compareDiagnoses(diagnoseSite(capturaFraca), diagnoseSite(c));
  assert.deepEqual(r.amostra.motivos, []);
  assert.notEqual(r.veredito, 'inconclusiva');
  assert.deepEqual([r.amostra.rotasNovas, r.amostra.rotasPerdidas], [['/rota-nova'], []]);
  // A capture that holds the same page with and without the trailing slash scores it once.
  const dupla = copy(capturaFraca);
  dupla.paginas.push({ ...copy(dupla.paginas[1]), url: `${dupla.paginas[1].url}/` });
  assert.equal(diagnoseSite(dupla).cobertura.amostras.length, diagnoseSite(capturaFraca).cobertura.amostras.length);
});

test('a nota sai das rotas comuns: página nova forte não dá ganho e página fraca apagada também não', () => {
  const c = copy(capturaFraca);
  c.paginas.push({ ...copy(capturaForte.paginas[0]), url: 'https://exemplo.com/campanha' });
  const a = diagnoseSite(capturaFraca), b = diagnoseSite(c);
  assert.notEqual(a.pontuacao, b.pontuacao);
  for (const [antes, depois] of [[a, b], [b, a]]) {
    const r = compareDiagnoses(antes, depois);
    assert.deepEqual([r.delta, r.antes, r.depois], [0, a.pontuacao, a.pontuacao]);
  }
  const semBrutas = compareDiagnoses({ ...a, brutas: undefined }, b);
  assert.ok(semBrutas.amostra.motivos.includes('notas calculadas sobre conjuntos de rotas diferentes; sem métricas brutas para repontuar'));
});

test('fórmulas diferentes: com métricas brutas repontua os dois lados; sem elas fica inconclusiva', () => {
  const d = diagnoseSite(capturaFraca);
  const antiga = { ...d, formula: undefined, pontuacao: d.pontuacao - 20 };
  assert.equal(compareDiagnoses(antiga, d).delta, 0);
  const r = compareDiagnoses({ ...antiga, brutas: undefined }, d);
  assert.equal(r.veredito, 'inconclusiva');
  assert.ok(r.amostra.motivos.includes('fórmulas de versões diferentes'));
});

test('recurso falho, estado diferente, ambiente ou áreas diferentes impedem conclusão comparativa', () => {
  for (const change of [
    (c) => { c.paginas[0].telas[0].recursosFalhos = ['https://exemplo.com/app.js']; },
    (c) => { c.paginas[0].estados = [{ largura: 390, estados: [{ estado: 'menu', detalhes: { aberto: true } }] }]; },
    (c) => { c.ambiente = { navegador: 'firefox' }; },
    (c) => { c.paginas.forEach((p) => { p.inspecao.desempenho = {}; }); },
  ]) {
    const c = copy(capturaFraca); change(c);
    assert.equal(compareDiagnoses(diagnoseSite(capturaFraca), diagnoseSite(c)).veredito, 'inconclusiva');
  }
});

test('cobertura mantém estado pulado, erro e rolagem incompleta visíveis', () => {
  const c = copy(capturaFraca);
  c.paginas[0].telas[0].rolagem = { completa: false };
  c.paginas[0].estados = [{ largura: 390, estados: [], pulados: ['modal'], erros: [{ estado: 'menu', motivo: 'tempo' }] }];
  const r = diagnosticCoverage(c);
  assert.equal(r.pulados.length, 1);
  assert.equal(r.errosEstados.length, 1);
  assert.ok(r.pendencias.some((s) => /fim da página/.test(s)));
});

test('falha observada de menu tem página, largura e resultado; estado pulado não vira defeito', () => {
  const c = copy(capturaFraca);
  c.paginas[0].estados = [{ largura: 390, estados: [{ estado: 'menu', alvo: 'button', detalhes: { aberto: false } }], pulados: ['modal'] }];
  const f = diagnosticFindings(c);
  assert.equal(f.length, 1);
  assert.equal(f[0].evidencias[0].largura, 390);
  assert.equal(f[0].evidencias[0].esperado, true);
  assert.equal(f[0].confianca, 'observada');
  assert.ok(planEvolution(diagnoseSite(c), { semente: 1 }).waves[1].achados.some((a) => a.id === 'estado-menu'));
});

test('LCP ruim no celular e imagem quebrada alimentam waves próprias mesmo com desktop bom', () => {
  const c = copy(capturaForte);
  for (const t of c.paginas[0].telas) t.inspecao = { ...copy(c.paginas[0].inspecao), desempenho: { lcpMs: t.largura < 600 ? 5000 : 1200, cls: 0, bytesJs: 1000 }, midia: { quebradas: t.largura < 600 ? 1 : 0 } };
  const d = diagnoseSite(c);
  assert.ok(d.areas.desempenho.nota < diagnoseSite(capturaForte).areas.desempenho.nota);
  assert.ok(d.achados.some((a) => a.id === 'lcp-por-tela' && a.evidencias[0].largura === 390));
  assert.ok(d.achados.some((a) => a.id === 'midia-quebrada' && a.wave === 3));
});

test('síntese preserva todas as provas sem chamar agrupamento de causa comprovada', () => {
  const c = copy(capturaFraca);
  c.paginas.forEach((p) => { p.estados = [{ largura: 390, estados: [{ estado: 'modal', detalhes: { aberto: false } }] }]; });
  const s = synthesizeFindings(diagnosticFindings(c));
  assert.equal(s.total, 1);
  assert.equal(s.causas[0].natureza, 'hipotese-de-causa');
  assert.equal(s.causas[0].achados[0].evidencias.length, 2);
});

test('19 subcategorias com fonte e aceite, condicionais sem tecnologia detectada e cinco waves fixas', () => {
  const p = diagnosticProbePlan(capturaFraca);
  assert.equal(p.length, 19);
  assert.equal(p.find((x) => x.id === 'imersao').estado, 'condicional');
  assert.equal(p.find((x) => x.id === 'formularios').estado, 'a-verificar');
  const plan = planEvolution(diagnoseSite(capturaFraca), { semente: 3 });
  assert.deepEqual(plan.waves.map((w) => w.wave), [1, 2, 3, 4, 5]);
  for (const w of plan.waves) {
    assert.ok(w.investigacoes.every((x) => x.wave === w.wave && x.prova && x.criterio && x.fonte));
    assert.match(w.prompt, /Evidência do destino/);
  }
});

test('meta não ultrapassa o máximo de 100 pontos', () => {
  const d = diagnoseSite(capturaForte);
  const r = { ...d, areas: Object.fromEntries(Object.keys(d.areas).map((k) => [k, { nota: 99 }])) };
  assert.ok(planEvolution(d, { referencias: [r], semente: 1 }).waves.flatMap((w) => w.metasPorArea).every((m) => m.meta <= 100));
});

test('nota alta não declara pronta uma área com falha de interação observada', () => {
  const c = copy(capturaForte);
  c.paginas[0].estados = [{ largura: 390, estados: [{ estado: 'menu', detalhes: { aberto: false } }] }];
  const d = diagnoseSite(c);
  d.areas.fluxos.nota = 99;
  assert.notEqual(compareDiagnoses(d, d, { areas: ['fluxos'] }).veredito, 'pronta');
});

test('CLS usa maior janela e ignora mudanças depois de entrada recente', () => {
  const es = [{ startTime: 100, value: 0.1 }, { startTime: 500, value: 0.05 }, { startTime: 2000, value: 0.12 }, { startTime: 2100, value: 0.8, hadRecentInput: true }];
  assert.ok(Math.abs(clsSessionValue(es) - 0.15) < 0.00001);
  assert.equal(clsSessionValue([{ startTime: 0, value: 0.1 }, { startTime: 1000, value: 0.2 }]), 0.2);
  assert.equal(clsSessionValue([]), 0);
  const long = Array.from({ length: 8 }, (_, i) => ({ startTime: i * 800, value: 0.01 }));
  assert.ok(Math.abs(clsSessionValue(long) - 0.07) < 0.00001);
});

test('fontes de todas as investigações existem e não há publicação futura no recorte', () => {
  const f = JSON.parse(readFileSync(new URL('../../pesquisa/2026-09-a-11/fontes.json', import.meta.url), 'utf8'));
  const g = JSON.parse(readFileSync(new URL('../../pesquisa/2026-11-radar/fontes.json', import.meta.url), 'utf8'));
  for (const p of DIAGNOSTIC_PROBES) assert.ok([...f.fontes, ...g.fontes].some((s) => s.id === p.fonte), p.id);
  for (const [ledger, inicio, fim] of [[f, '2026-09-01', '2026-11-17'], [g, '2026-06-01', '2026-11-19']]) for (const s of ledger.fontes) {
    assert.ok(s.url.startsWith('https://') && s.limite && s.aplicacao, s.id);
    if (s.recorte === 'periodo') assert.ok(s.publicacao >= inicio && s.publicacao <= fim, s.id);
  }
  assert.equal(new Set([...f.fontes, ...g.fontes].map((s) => s.id)).size, f.fontes.length + g.fontes.length);
});

test('cara de IA medida na tela tira até 12 pontos da identidade e vira lacuna da wave 1; captura antiga fica igual', () => {
  const base = diagnoseSite(capturaForte);
  assert.equal(base.caraDeIa.medido, false);
  const c = copy(capturaForte);
  for (const p of c.paginas) p.inspecao = { ...p.inspecao, tipografia: { ...p.inspecao.tipografia, familias: ['Inter'] }, sinaisIa: { heroiCentralizado: true, seloAcimaDoTitulo: true, textoEmGradiente: 2, gradienteAzulVioleta: 1, trioDeCartoes: 1, emojis: 0, eyebrows: 0, copyGenerica: [] } };
  const d = diagnoseSite(c);
  assert.equal(d.caraDeIa.faixa, 'alta');
  assert.ok(d.areas.identidade.nota <= base.areas.identidade.nota - 12 || d.areas.identidade.nota === 0);
  const lacuna = d.achados.find((a) => a.area === 'identidade' && a.funcoes.includes('aiLookFromRender'));
  assert.equal(lacuna.wave, 1);
  assert.equal(lacuna.severidade, 3);
  assert.ok(diagnosisToMarkdown(d).includes(d.caraDeIa.linhas[0]));
});
