import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  FORMATOS, chooseVisualFormat, visualFormat, buildVisualPrompt, BLOCOS_PROMPT_VISUAL, PALETA_GALERIA, ESCALA_GALERIA,
  ABAS, statusPalette, boardStates, conditionalScale, dataBar, QUADROS, CAMPOS_CARTAO, boardLayout,
  matrix2x2, weightedMatrix, validateTimeline,
} from '../src/algoritmos/index.mjs';

test('os 18 formatos batem com o catálogo de receitas', () => {
  assert.equal(FORMATOS.length, 18);
  const json = JSON.parse(readFileSync(new URL('../receitas/formatos-visuais/formatos.json', import.meta.url), 'utf8'));
  assert.deepEqual(FORMATOS.map((f) => f.id).sort(), json.map((f) => f.id).sort());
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

test('planilha: abas, estados e escala condicional vibrante', () => {
  assert.deepEqual(ABAS['palavras-chave'], ['Keywords', 'Pontuação', 'Plano']);
  assert.deepEqual(Object.keys(boardStates()), ['A fazer', 'Em revisão', 'Aprovado', 'Risco']);
  assert.ok(statusPalette().sucesso.C > 0.15);
  const escala = conditionalScale({ min: 0, meio: 80, max: 200 });
  assert.equal(escala.legenda.length, 3);
  assert.notEqual(escala.cor(0).hex, escala.cor(200).hex);
  assert.equal(escala.cor(-50).hex, escala.cor(0).hex);
  assert.equal(dataBar(50, 200).pct, 25);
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
