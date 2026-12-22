import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { reviewContract, parseReview, criteriaFromStyle, judgePrompt, parseJudgment, medianJudgment } from '../../src/algoritmos/qualidade/revisao.mjs';

test('reviewContract: nomeia os campos da resposta', () => {
  for (const campo of ['veredito', 'criterios', 'conselho', 'sem-base']) assert.ok(reviewContract().includes(campo), campo);
});

test('parseReview: aceita JSON em cerca de código e recusa sem lançar o que não cumpre o formato', () => {
  const dados = { veredito: 'contesta', criterios: [{ id: 'f1', passou: null, evidencia: 'rota fora da amostra' }], conselho: ['Restaurar o menu.'] };
  assert.deepEqual(parseReview(`\`\`\`json\n${JSON.stringify({ ...dados, extra: 1 })}\n\`\`\`\n`), { ok: true, dados });
  for (const ruim of ['', undefined, 'sem json', '{"veredito": "confirma"', '{"veredito":"confirma","criterios":[]}']) {
    const r = parseReview(ruim);
    assert.ok(r.ok === false && r.erro, String(ruim));
  }
});

test('criteriaFromStyle: tira as sete regras do guia do repositório', () => {
  const guia = readFileSync(new URL('../../skills/direcao-de-arte/estilo-aprovado.md', import.meta.url), 'utf8');
  const criterios = criteriaFromStyle(guia);
  assert.ok(criterios.length >= 5);
  assert.ok(criterios.every((c) => c.id && c.texto && !c.texto.includes('**')));
});

test('judgePrompt: rótulos neutros, um critério por linha e a saída "nao-mexer"', () => {
  const prompt = judgePrompt({ criterios: [{ id: 'estilo-1', texto: 'Uma ideia.' }] });
  assert.match(prompt, /- estilo-1: Uma ideia\./);
  assert.match(prompt, /nao-mexer/);
  assert.doesNotMatch(prompt, /\bantes\b|\bdepois\b|executor/i);
});

test('judgePrompt: conjunto de seis imagens por lado com rótulos neutros; uma imagem só continua', () => {
  const lado = (letra) => [390, 1440].flatMap((largura) => ['topo', 'meio', 'fim'].map((posicao) => ({ largura, posicao, arquivo: `${letra}-${largura}-${posicao}.png` })));
  const prompt = judgePrompt({ imagensA: lado('A'), imagensB: lado('B') });
  assert.equal(prompt.match(/^Lado [AB], (390|1440) px, (topo|meio|fim): [AB]-/gm).length, 12);
  assert.doesNotMatch(prompt, /\bantes\b|\bdepois\b/i);
  assert.match(judgePrompt({ rotuloA: 'x/A.png', rotuloB: 'x/B.png' }), /Imagem A: x\/A\.png\nImagem B: x\/B\.png/);
});

test('parseJudgment: lê "nao-mexer" e recusa preferida inválida', () => {
  const dados = { preferida: 'nao-mexer', criterios: [{ id: 'estilo-1', melhor: 'empate' }], motivo: 'As duas estão boas.' };
  assert.deepEqual(parseJudgment(JSON.stringify(dados)), { ok: true, dados });
  assert.equal(parseJudgment(JSON.stringify({ ...dados, preferida: 'C' })).ok, false);
  assert.equal(parseJudgment(JSON.stringify([dados])).ok, false, 'a raiz tem de ser objeto');
  assert.equal(parseJudgment(JSON.stringify({ ...dados, criterios: [...dados.criterios, ...dados.criterios] })).ok, false, 'id repetido');
  assert.equal(parseJudgment(JSON.stringify(dados), { ids: ['estilo-2'] }).ok, false, 'id fora da lista');
});

test('medianJudgment: desfaz a ordem sorteada antes de contar a maioria', () => {
  const j = (preferida, melhor = preferida) => ({ preferida, criterios: [{ id: 'estilo-1', melhor }], motivo: '' });
  const r = medianJudgment([j('B'), j('A'), j('A')], { ordem: ['A', 'B', 'A'] });
  assert.equal(r.preferida, 'depois');
  assert.deepEqual(r.votos, { antes: 1, depois: 2, empate: 0, 'nao-mexer': 0 });
  assert.equal(r.criterios[0].melhor, 'depois');
  assert.equal(medianJudgment([j('A'), j('nao-mexer', 'empate'), j('empate')], { ordem: ['A', 'A', 'A'] }).preferida, 'empate');
});
