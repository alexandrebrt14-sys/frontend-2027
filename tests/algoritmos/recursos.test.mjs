import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyResourceFailure, compareDiagnosticSamples } from '../../src/algoritmos/qualidade/diagnostico.mjs';
import { acceptanceCriteria, checkAcceptance } from '../../src/algoritmos/qualidade/aceite.mjs';
import { diagnoseSite, compareDiagnoses } from '../../src/evolucao.mjs';
import { capturaForte } from '../apoio/capturas.mjs';

const com = (extra) => { const c = structuredClone(capturaForte); Object.assign(c.paginas[0].telas[0], extra); return diagnoseSite(c); };
const og = 'https://exemplo.com/og-inicio.jpg';

test('404 de imagem é recurso ausente; 500 de CSS da própria origem compromete a medida', () => {
  assert.equal(classifyResourceFailure({ url: og, tipo: 'image', status: 404, mesmaOrigem: true }), 'recurso-ausente');
  assert.equal(classifyResourceFailure({ url: 'https://exemplo.com/a.css', tipo: 'stylesheet', status: 500, mesmaOrigem: true }), 'compromete-medida');
});

test('og:image ausente e novo: comparável, veredito no máximo avancou, motivo e aceite citam o arquivo', () => {
  const antes = com({}), depois = com({ recursosFalhos: [`404 ${og}`], falhasDeRecurso: [{ url: og, tipo: 'image', status: 404, mesmaOrigem: true }] });
  const r = compareDiagnoses(antes, depois);
  assert.equal(r.amostra.comparavel, true);
  assert.ok(!['pronta', 'inconclusiva'].includes(r.veredito));
  assert.match(r.motivoVeredito, /og-inicio\.jpg/);
  assert.deepEqual(r.recursos.novos, ['/og-inicio.jpg']);
  assert.equal(checkAcceptance(acceptanceCriteria(antes, {}), antes, depois, r).itens.find((i) => i.id === 'recursos').passou, false);
});

test('diagnóstico antigo, só com o texto da falha, é comparado sem erro', () => {
  const antigo = com({ recursosFalhos: [`404 ${og}`] });
  for (const a of antigo.cobertura.amostras) delete a.comprometem;
  assert.equal(compareDiagnosticSamples(antigo, antigo).comparavel, true);
});

test('estado novo da página não impede a comparação; estado com erro de coleta impede', () => {
  const tela = capturaForte.paginas[0].telas[0];
  const estados = (nomes, erros = []) => {
    const c = structuredClone(capturaForte);
    c.paginas[0].estados = [{ largura: tela.largura, estados: nomes.map((estado) => ({ estado, detalhes: {} })), erros }];
    return { cobertura: diagnoseSite(c).cobertura, areas: {} };
  };
  const antes = estados(['tema-escuro']);
  const depois = compareDiagnosticSamples(antes, estados(['tema-escuro', 'foco']));
  assert.equal(depois.comparavel, true);
  assert.deepEqual(depois.estadosNovos.map((e) => e.estado), ['foco']);
  assert.equal(compareDiagnosticSamples(estados(['foco']), estados([], [{ estado: 'foco', motivo: 'tempo esgotado' }])).comparavel, false);
});
