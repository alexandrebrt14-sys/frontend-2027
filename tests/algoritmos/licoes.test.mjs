import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lessonKey, lessonTransition, lessonEvent, lessonsForPrompt, learningTable, functionForArea, crossSiteLessons, stackOf } from '../../src/algoritmos/qualidade/licoes.mjs';

test('lição de stack antiga não chega ao prompt; refutada duas vezes vence; área que ela não toca não muda nada', () => {
  const licao = { tipo: 'regressao', area: 'tipografia', funcao: 'typeScale', stack: ['next@16'], estado: 'confirmada', texto: 't' };
  assert.equal(lessonKey(licao), 'regressao|tipografia|typeScale|next@16');
  assert.deepEqual(lessonsForPrompt([licao], { stack: ['next@17'] }), { confirmadas: [], aTestar: [] });

  const caiu = { areasDaWave: ['tipografia'], areas: [{ area: 'tipografia', delta: -8 }], ruidoDe: () => 2 };
  const uma = lessonTransition(licao, lessonEvent(licao, caiu));
  assert.equal(uma.estado, 'hipotese');
  const duas = lessonTransition(uma, lessonEvent(uma, caiu));
  assert.equal(duas.estado, 'vencida');
  assert.deepEqual(lessonsForPrompt([duas], { stack: ['next@16'] }), { confirmadas: [], aTestar: [] });

  const outra = lessonTransition(licao, lessonEvent(licao, { areasDaWave: ['layout'], areas: [{ area: 'layout', delta: -8 }] }));
  assert.equal(outra.estado, 'confirmada');
  assert.equal(outra.ultimaTransicao.nota, 'sem evidência atribuível');
});

test('a lição só culpa a função que um achado da área caída pediu', () => {
  const achados = [{ area: 'tipografia', funcoes: ['typeScale'] }, { area: 'fluxos', funcoes: ['navigationPlan'] }];
  assert.deepEqual(['fluxos', 'layout'].map((a) => functionForArea(a, ['typeScale', 'navigationPlan'], achados)), ['navigationPlan', null]);
});

test('learningTable: ganho e custo medianos por perfil e função, só das waves medidas', () => {
  const linha = (medido, custoUsd) => ({ perfil: 'landing', funcoes: ['typeScale'], medido, custoUsd });
  assert.deepEqual(learningTable([linha(2, 1), linha(6, null), linha(null, 9)]), [{ perfil: 'landing', funcao: 'typeScale', vezes: 2, ganhoMediano: 4, custoMediano: 1 }]);
});

test('lição de outro site chega como hipótese só com a mesma stack e o mesmo perfil', () => {
  const base = [
    { host: 'a.exemplo', perfil: 'portal', stack: ['next@16'], tipo: 'premissa', area: 'layout', funcao: 'bentoLayout', chave: 'premissa|layout|bentoLayout|next@16', estado: 'confirmada', texto: 'grade bento não rendeu', data: '2026-12-20' },
    { host: 'a.exemplo', perfil: 'portal', stack: ['next@16'], tipo: 'regressao', area: 'cor', chave: 'regressao|cor||next@16', estado: 'vencida', texto: 'vencida', data: '2026-12-20' },
    { host: 'b.exemplo', perfil: 'portal', stack: ['astro@5'], tipo: 'premissa', area: 'layout', chave: 'premissa|layout||astro@5', estado: 'hipotese', texto: 'outra stack', data: '2026-12-20' },
    { host: 'c.exemplo', perfil: 'portal', stack: ['next@16'], tipo: 'premissa', area: 'fluxos', chave: 'premissa|fluxos||next@16', estado: 'hipotese', texto: 'do próprio site', data: '2026-12-20' },
  ];
  const deFora = crossSiteLessons(base, { host: 'c.exemplo', stack: ['next@16'], perfil: 'portal' });
  assert.deepEqual(deFora.map((l) => [l.host, l.estado, l.origem]), [['a.exemplo', 'hipotese', 'outro-site']]);
  // Without a known stack nothing travels: an empty stack is "unknown", not "the same".
  assert.deepEqual(crossSiteLessons(base, { host: 'c.exemplo', stack: [], perfil: 'portal' }), []);
  assert.deepEqual(crossSiteLessons(base, { host: 'c.exemplo', stack: ['next@16'], perfil: 'loja' }), []);
});

test('sites estáticos trocam lição; mapa parcial fica com stack desconhecida e não troca', () => {
  const mapa = (parcial) => ({ parcial, stack: { framework: null, estilo: null }, rotas: { tipo: 'html' } });
  const licao = { host: 'a.exemplo', perfil: 'portal', stack: stackOf(mapa(false)), tipo: 'premissa', chave: 'k', texto: 't' };
  const para = (m) => crossSiteLessons([licao], { host: 'b.exemplo', stack: stackOf(m), perfil: 'portal' }).length;
  assert.deepEqual(licao.stack, ['estatico']);
  assert.deepEqual([para(mapa(false)), para(mapa(true))], [1, 0]);
});
