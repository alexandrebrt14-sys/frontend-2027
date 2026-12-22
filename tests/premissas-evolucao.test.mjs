// Premises across the evolution: confidence and gain in the diagnosis, mode, bet and guards in each of
// the five waves, the verdict against the measured noise with side effects and the bet check, and the
// refuted bet coming back to the final round asking for another approach. No browser, no agent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { diagnoseSite, planEvolution, compareDiagnoses, finalRound, diagnosisToMarkdown, evolutionToMarkdown, profileSite, refutedPremiseToFinding, premisesForWave, PESOS_DAS_AREAS, AREAS } from '../src/evolucao.mjs';
import { runEvolution } from '../src/execucao.mjs';
import { sentinelas } from './apoio/sentinelas.mjs';
import { MODOS_DA_WAVE } from '../src/algoritmos/qualidade/premissas.mjs';
import { capturaFraca, capturaForte, inspecao, telaFraca } from './apoio/capturas.mjs';
import { projetoNext } from './apoio/projetos.mjs';
import { lento } from './apoio/lento.mjs';

const copia = (x) => structuredClone(x);
// A diagnosis with chosen area scores, to exercise the verdict without the capture.
const comNotas = (d, notas, pontuacao = d.pontuacao) => ({ ...d, pontuacao, areas: Object.fromEntries(Object.entries(d.areas).map(([k, a]) => [k, { ...a, nota: k in notas ? notas[k] : a.nota }])) });

test('diagnóstico: cada área traz a confiança da medida e o que ela não viu; cada lacuna, o ganho pela fórmula', () => {
  const d = diagnoseSite(capturaFraca);
  assert.ok(d.confianca > 0 && d.confianca < 1);
  for (const a of Object.values(d.areas)) assert.ok(a.confianca >= 0 && a.confianca <= 1 && ['alta', 'media', 'baixa'].includes(a.nivelConfianca) && Array.isArray(a.semMedida));
  // The weak fixture has no shadows, animations or canvas measured: those zeros are defaults, not measures.
  assert.equal(d.areas.profundidade.nivelConfianca, 'baixa');
  assert.ok(d.areas.profundidade.semMedida.includes('canvas e WebGL'));
  assert.equal(d.areas.fluxos.nivelConfianca, 'baixa', 'sem navegação medida a nota parte de 60 fixos');
  assert.ok(d.areas.conversao.semMedida.includes('prova'), 'eixo de conversão sem dado vale 50 e não conta como medida');
  const overflow = d.achados.find((a) => /rolagem horizontal/.test(a.gap));
  assert.deepEqual(overflow.ganho, { layout: 30 }, 'duas páginas com rolagem horizontal: 15 pontos cada');
  assert.ok(overflow.ganhoGeral > 0);
  assert.deepEqual(d.achados.find((a) => /text-wrap/.test(a.gap)).ganho, {}, 'lacuna sem peso na fórmula');
  const md = diagnosisToMarkdown(d);
  assert.match(md, /confiança da medida 0,\d+/);
  assert.match(md, /\| Área \| Nota \| Confiança \| O que a medida não viu \| Wave \|/);
  assert.match(md, /até \+\d+(,\d)? na nota geral/);
});

test('lacuna da wave 3 que pesa no layout: o ganho fica onde a fórmula conta e a premissa avisa que o veredito da wave não enxerga', () => {
  const c = copia(capturaFraca);
  for (const p of c.paginas) for (const t of p.telas) t.metricas.composicao = { secoes: 10, secoesComVisual: 2, icones: 30, graficos: 3, titulos: 10, titulosLongos: 0, paragrafos: 0, justificados: 0, palavras: 1500, midiaVisivel: 2 };
  const d = diagnoseSite(c);
  const visual = d.achados.find((a) => /seções sem elemento visual/.test(a.gap));
  assert.equal(visual.area, 'dados');
  assert.ok(visual.ganho.layout > 0 && !('dados' in visual.ganho));
  const w3 = planEvolution(d, { semente: 1 }).waves[2];
  assert.ok(w3.premissas.aposta.foraDaWave.some((f) => f.area === 'layout'));
  assert.match(w3.prompt, /Efeito fora da wave: Layout e grade \+\d+; o veredito desta wave não enxerga esse ganho/);
});

test('plano: cada wave com modo, aposta, guardas e ruído no prompt; decisões no limite do modo, o resto como extra', () => {
  const d = diagnoseSite(capturaFraca);
  const p = planEvolution(d, { semente: 1 });
  assert.equal(p.premissas.length, 5);
  assert.deepEqual(p.ruido.porArea, { desempenho: 5, consistencia: 3, conversao: 2 });
  for (const w of p.waves) {
    assert.ok(MODOS_DA_WAVE[w.modo], `wave ${w.wave}`);
    assert.ok(w.decisoes.filter((x) => !x.extra).length <= MODOS_DA_WAVE[w.modo].limite);
    assert.match(w.prompt, /\n## Premissas desta wave\n\nO diagnóstico confere cada aposta depois da wave/);
    assert.match(w.prompt, /- Ruído da medida: variação de até 1 ponto\(s\) na nota geral/);
  }
  // Wave 4 of the weak fixture: shadows, animations and canvas were never measured.
  assert.equal(p.waves[3].modo, 'medir-primeiro');
  assert.match(p.waves[3].prompt, /Medir antes de prometer: Animações e movimento sem leitura de animações em curso/);
  assert.equal(p.waves[0].modo, 'reconstruir');
  assert.match(p.waves[0].prompt, /Não deixar cair: Layout e grade \(\d+, piso \d+: título maior/);
  assert.match(p.waves[0].prompt, /responde a \d+ lacuna\(s\), a maior vale até \+\d+(,\d)? na nota geral/);
  const md = evolutionToMarkdown(p);
  assert.match(md, /\n## Premissas das waves\n/);
  assert.match(md, /\| Wave \| Modo \| Confiança \| Déficit até a meta \| Aposta na nota geral \| Ganho fora da wave \| Não deixar cair \|/);
  // Site already strong: the waves preserve and dare, with few decisions.
  const forte = planEvolution(diagnoseSite(capturaForte), { semente: 1 });
  assert.ok(forte.waves.filter((w) => w.modo === 'preservar').length >= 3);
});

test('decisões de enchimento seguem o tema da wave: a wave 4 não se enche de paleta e tipografia', () => {
  const p = planEvolution(diagnoseSite(capturaForte), { semente: 1, limite: 7 });
  const w4 = p.waves[3].decisoes.filter((x) => !x.responde).map((x) => x.funcao);
  assert.ok(w4.length > 0);
  assert.ok(!w4.some((f) => ['vividPalette', 'sectionSurfaces', 'displayScale', 'fontPairing', 'designTokensToTheme'].includes(f)), w4.join(', '));
});

test('limpeza e dashboard de decisão não apostam pontos da nota visual', () => {
  const limpeza = planEvolution(diagnoseSite(capturaFraca, { modo: 'limpeza' }), { semente: 1 });
  assert.ok(limpeza.waves.every((w) => w.premissas === null));
  assert.doesNotMatch(limpeza.waves[0].prompt, /## Premissas desta wave/);
  assert.deepEqual(limpeza.premissas, []);
});

test('veredito com o ruído medido: área dentro do ruído é parada, além dele avança; desempenho precisa de mais de 5 pontos', () => {
  const d = diagnoseSite(capturaFraca);
  const wave5 = ['cssModerno', 'desempenho'];
  const parada = compareDiagnoses(d, comNotas(d, { desempenho: d.areas.desempenho.nota + 4 }, d.pontuacao), { areas: wave5 });
  assert.equal(parada.veredito, 'parada');
  assert.match(parada.motivoVeredito, /nenhuma área da wave passou do ruído medido \(CSS e plataforma modernos 2, Desempenho percebido 5\)/);
  assert.equal(compareDiagnoses(d, comNotas(d, { desempenho: d.areas.desempenho.nota + 6 }, d.pontuacao + 1), { areas: wave5 }).veredito, 'avancou');
  assert.equal(compareDiagnoses(d, comNotas(d, {}, d.pontuacao + 1)).veredito, 'parada', 'nota geral +1 é ruído de arredondamento');
  assert.equal(compareDiagnoses(d, comNotas(d, {}, d.pontuacao + 2)).veredito, 'avancou');
});

test('efeito fora da wave: as áreas da wave sobem, outra cai além do ruído e a nota geral cai; o veredito é regrediu com o motivo', () => {
  const d = diagnoseSite(capturaFraca);
  const depois = comNotas(d, { movimento: 40, profundidade: 40, desempenho: d.areas.desempenho.nota - 30, layout: d.areas.layout.nota - 20 }, d.pontuacao - 3);
  const c = compareDiagnoses(d, depois, { areas: ['movimento', 'profundidade'] });
  assert.equal(c.veredito, 'regrediu');
  assert.ok(c.deltaDaWave > 0);
  assert.deepEqual(c.colaterais.map((x) => x.area).sort(), ['desempenho', 'layout']);
  assert.match(c.motivoVeredito, /as áreas da wave subiram \(\+40 ponderado\), mas a nota geral caiu 3/);
  // The same gain without the loss elsewhere is progress, with no side effect listed.
  const limpo = compareDiagnoses(d, comNotas(d, { movimento: 40, profundidade: 40 }, d.pontuacao + 8), { areas: ['movimento', 'profundidade'] });
  assert.deepEqual([limpo.veredito, limpo.colaterais.length], ['avancou', 0]);
});

test('pronta usa a meta do plano: com a melhor referência em 95, 85 ainda não é pronta', () => {
  const d = diagnoseSite(capturaFraca);
  const depois = comNotas(d, { identidade: 85, tipografia: 85, consistencia: 85 }, d.pontuacao + 10);
  const areas = ['identidade', 'tipografia', 'consistencia'];
  assert.equal(compareDiagnoses(d, depois, { areas }).veredito, 'pronta');
  assert.equal(compareDiagnoses(d, depois, { areas, metas: [{ area: 'identidade', meta: 95 }] }).veredito, 'avancou');
});

test('aposta conferida no veredito: confirmada quando a área sobe ao menos metade do esperado, refutada quando fica no ruído', () => {
  const d = diagnoseSite(capturaFraca);
  const w1 = planEvolution(d, { semente: 1 }).waves[0];
  const esperado = w1.premissas.aposta.porArea.identidade.ganho;
  const sobe = compareDiagnoses(d, comNotas(d, { identidade: Math.ceil(esperado * 0.6) }, d.pontuacao + 5), { areas: w1.areas, premissas: w1.premissas });
  assert.equal(sobe.premissas.apostas.find((a) => a.area === 'identidade').estado, 'confirmada');
  const nada = compareDiagnoses(d, d, { areas: w1.areas, premissas: w1.premissas });
  assert.equal(nada.veredito, 'parada');
  assert.ok(nada.premissas.refutadas.some((a) => a.area === 'identidade'));
});

test('aposta refutada volta na rodada final pedindo outra abordagem, com o que já foi tentado', () => {
  const d = diagnoseSite(capturaFraca);
  const r = { wave: 1, area: 'identidade', titulo: 'Identidade e cor', esperado: 84, medido: 1, funcoes: ['vividPalette', 'designTokensToTheme'] };
  const achado = refutedPremiseToFinding(r);
  assert.match(achado.gap, /aposta da wave 1 em Identidade e cor não se confirmou \(esperado \+84, medido \+1\)/);
  assert.match(achado.recomendacao, /trocar de abordagem \(já tentado: vividPalette, designTokensToTheme\)/);
  const final = finalRound(d, d, { premissasRefutadas: [r] });
  assert.ok(final.achados.some((a) => a.fonte === 'premissa' && a.area === 'identidade'));
  assert.match(final.prompt, /aposta da wave 1 em Identidade e cor não se confirmou/);
  assert.ok(final.premissas && MODOS_DA_WAVE[final.modo]);
  // An area that already reached its target does not come back.
  assert.ok(!finalRound(d, comNotas(d, { identidade: 90 }), { premissasRefutadas: [r] }).achados.some((a) => a.fonte === 'premissa'));
});

test('execução simulada em que nada muda: cada wave fica parada, a aposta vira lição e a wave 6 pede outra abordagem', lento, async () => {
  const pasta = mkdtempSync(join(tmpdir(), 'premissas-'));
  const repo = projetoNext();
  const pagina = sentinelas();
  const runner = {
    agente: (_, prompt) => { pagina.ver(prompt); return { ok: true, saida: '', erro: '' }; }, leitor: () => ({ ok: true, saida: '', erro: '' }),
    shell: () => ({ ok: true, saida: '', erro: '' }), esperar: async () => {}, buscar: pagina.buscar,
  };
  const r = await runEvolution({ url: 'https://exemplo.com/', pasta, repo, executar: true, isolar: false, build: 'build', publicar: 'publicar', producaoPorWave: true, semente: 1, runner, capturar: async () => capturaFraca });
  assert.ok(r.historico.slice(0, 5).every((h) => h.revisao.veredito === 'parada'), r.historico.map((h) => h.revisao?.veredito).join(','));
  assert.ok(r.historico[0].revisao.premissas.refutadas.length > 0);
  assert.ok(r.historico[0].funcoes.length > 0);
  const licoes = JSON.parse(readFileSync(join(pasta, 'licoes.json'), 'utf8'));
  assert.ok(licoes.some((l) => l.tipo === 'premissa' && /a aposta em Identidade e cor não se confirmou/.test(l.texto)));
  assert.match(readFileSync(join(r.pasta, 'wave-6.md'), 'utf8'), /aposta da wave 1 em Identidade e cor não se confirmou[^\n]*já tentado:/);
  assert.match(readFileSync(join(repo, 'RESUMO-WAVE-1.md'), 'utf8'), /aposta: Identidade e cor: esperado \+\d+, medido 0 \(refutada\)/);
  assert.match(readFileSync(join(repo, 'RESUMO-WAVE-1.md'), 'utf8'), /veredito parada: nota geral de \d+ para \d+; nenhuma área da wave passou do ruído medido/);
  assert.match(readFileSync(join(r.pasta, 'RELATORIO-FINAL.md'), 'utf8'), /apostas: 0 de \d+ medidas confirmadas/);
  assert.ok(JSON.parse(readFileSync(join(r.pasta, 'plano.json'), 'utf8')).premissas.length === 5);
});

test('layout no piso 0: a lacuna promete o que a fórmula devolve, não o termo inteiro', () => {
  const c = copia(capturaFraca);
  c.paginas = [0, 1, 2, 3, 4].map((i) => ({ ...copia(capturaFraca.paginas[0]), url: `https://exemplo.com/p${i}` }));
  for (const p of c.paginas) for (const t of p.telas) t.metricas.composicao = { sobrepostos: 2, titulos: 4, titulosLongos: 0, paragrafos: 0, justificados: 0, secoes: 4, palavras: 300, midiaVisivel: 1 };
  const d = diagnoseSite(c);
  assert.equal(d.areas.layout.nota, 0);
  assert.ok(d.areas.layout.bruta < 0);
  const rolagem = d.achados.find((a) => /rolagem horizontal/.test(a.gap));
  assert.equal(rolagem.ganho.layout, 75, 'o termo da fórmula fica registrado');
  const real = Math.min(100, Math.max(0, d.areas.layout.bruta + 75));
  const soma = Object.entries(PESOS_DAS_AREAS).filter(([k]) => d.areas[k].nota != null).reduce((s, [, w]) => s + w, 0);
  assert.equal(rolagem.ganhoGeral, Number(((real * PESOS_DAS_AREAS.layout) / soma).toFixed(1)), 'o ganho na nota geral usa o que a área realmente sobe');
  const w2 = planEvolution(d, { semente: 1 }).waves[1];
  assert.ok(w2.premissas.aposta.porArea.layout.para < 100);
});

test('veredito misto: uma área da wave passa do ruído para cima e outras oscilam; outra cai além do ruído dentro da própria wave', () => {
  const d = diagnoseSite(capturaFraca);
  const n = (k) => d.areas[k].nota;
  const misto = compareDiagnoses(d, comNotas(d, { layout: n('layout') + 3, fluxos: n('fluxos') - 2, conversao: n('conversao') - 2 }), { areas: ['layout', 'fluxos', 'conversao'] });
  assert.equal(misto.veredito, 'avancou', 'layout +3 passou do ruído de 2; as quedas de 2 ficaram dentro dele');
  const queda = compareDiagnoses(d, comNotas(d, { consistencia: n('consistencia') - 4, identidade: n('identidade') + 2 }), { areas: ['identidade', 'tipografia', 'consistencia'] });
  assert.equal(queda.veredito, 'regrediu');
  assert.match(queda.motivoVeredito, /caiu além do ruído: Consistência entre páginas -4 \(ruído 3\)/);
  const dois = compareDiagnoses(d, comNotas(d, { layout: n('layout') + 10, fluxos: n('fluxos') - 5 }), { areas: ['layout', 'fluxos', 'conversao'] });
  assert.equal(dois.veredito, 'avancou');
  assert.match(dois.motivoVeredito, /subiu além do ruído: Layout e grade \+10 \(ruído 2\); caiu além do ruído: Navegação e fluxos -5 \(ruído 2\)/);
});

test('wave sem área medida nos dois lados: o veredito cai na nota geral e diz por quê', () => {
  const d = diagnoseSite(capturaFraca);
  const semWave = comNotas(d, { cssModerno: null, desempenho: null });
  const c = compareDiagnoses(semWave, comNotas(semWave, {}, semWave.pontuacao + 6), { areas: ['cssModerno', 'desempenho'] });
  assert.equal(c.veredito, 'avancou');
  assert.match(c.motivoVeredito, /nenhuma área da wave tem nota nos dois diagnósticos; veredito pela nota geral \(\+6, ruído 1\)/);
});

test('painel com contrato de decisão: a wave 3 não aposta pontos visuais', () => {
  const c = copia(capturaFraca);
  c.paginas[0].inspecao.estrutura.tabelas = 2;
  const d = diagnoseSite(c);
  assert.ok(d.dadosDecisao);
  const p = planEvolution(d, { semente: 1 });
  assert.equal(p.waves[2].premissas, null);
  assert.doesNotMatch(p.waves[2].prompt, /## Premissas desta wave/);
  assert.ok(p.waves[0].premissas, 'as outras waves seguem com aposta');
});

test('wave 6: a aposta cobre todas as áreas medidas que a rodada trabalha, as mesmas que o veredito compara', () => {
  const d = diagnoseSite(capturaFraca);
  const quase = comNotas(d, Object.fromEntries(Object.keys(d.areas).filter((k) => d.areas[k].nota != null).map((k) => [k, 81])));
  const final = finalRound(d, quase);
  const apostadas = final.premissas ? [...Object.keys(final.premissas.aposta.porArea), ...final.premissas.aposta.foraDaWave.map((f) => f.area)] : [];
  assert.ok(apostadas.every((k) => final.areas.includes(k)), 'nenhum ganho aparece como fora da wave');
  assert.notEqual(final.modo, 'medir-primeiro');
  assert.doesNotMatch(final.prompt, /e de {2}nas áreas/);
  assert.ok(final.decisoes.filter((x) => !x.extra).length <= Math.min(4, MODOS_DA_WAVE[final.modo].limite));
});

test('premissas recalculadas antes da wave: o piso parte da nota atual, não da inicial', () => {
  const d = diagnoseSite(capturaFraca);
  const w1 = planEvolution(d, { semente: 1 }).waves[0];
  const depoisDaWave0 = comNotas(d, { layout: 50 });
  const agora = premisesForWave(w1, depoisDaWave0);
  assert.equal(agora.guardas.find((g) => g.area === 'layout').piso, 48);
  assert.equal(w1.premissas.guardas.find((g) => g.area === 'layout').piso, d.areas.layout.nota - 2);
});

test('perfil ambíguo pela margem relativa: sinais pequenos e claros não são dúvida; vencedor por menos de 20% é', () => {
  const pagina = (estrutura, dados = { canvas: 0, svgsGrafico: 0, svgs: 0 }) => ({ url: 'https://exemplo.com/', telas: [telaFraca(1440)], inspecao: inspecao({ estrutura: { ...inspecao().estrutura, ...estrutura }, dados }) });
  const claro = profileSite([pagina({ campos: 0, formularios: 0, botoes: 0, imagens: 0, links: 0, secoes: 0 }, { canvas: 1, svgsGrafico: 0, svgs: 0 })]);
  assert.equal(claro.perfil, 'landing');
  assert.ok(claro.margemPerfil >= 0.2 && !claro.perfilAmbiguo);
  const empate = profileSite([pagina({ campos: 0, formularios: 0, botoes: 0, imagens: 0, links: 0, secoes: 0, linhasDeTabela: 0 }, { canvas: 3, svgsGrafico: 0, svgs: 0 })]);
  assert.equal(empate.perfilAmbiguo, empate.margemPerfil < 0.2);
  assert.ok(Object.values(PESOS_DAS_AREAS).reduce((s, w) => s + w, 0) > 0 && Object.keys(PESOS_DAS_AREAS).every((k) => AREAS[k]));
});
