import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handoffFromRecord } from '../../src/algoritmos/qualidade/passagem.mjs';

const wave = (n) => ({
  wave: n,
  revisao: { veredito: 'avancou', antes: 40, depois: 45, delta: 5, areas: [{ titulo: 'Layout', antes: 30, depois: 60, delta: 30 }] },
  passagem: { decisoes: Array.from({ length: 6 }, (_, i) => `decisão ${i + 1} da wave ${n} em app/w${n}.css`), proxima: [`resto da wave ${n}`] },
  relato: { linhas: [{ linha: `decisão 1 da wave ${n} em app/w${n}.css`, comprovada: n === 1 }] },
});

test('a passagem da wave 4 nasce do registro inteiro: a decisão da wave 1 não some, cada linha diz a origem', () => {
  const linhas = handoffFromRecord([wave(1), wave(2), wave(3)], { pedido: 'deixar a landing exuberante', limite: 12 });
  assert.equal(linhas.length, 12);
  const primeira = linhas.find((l) => l.texto.includes('decisão 1 da wave 1'));
  assert.deepEqual(primeira, { origem: 'executor, conferido no registro', texto: 'wave 1: decisão 1 da wave 1 em app/w1.css', arquivo: 'app/w1.css' });
  assert.equal(linhas.find((l) => l.texto.includes('decisão 1 da wave 3')).origem, 'executor, sem conferência');
  assert.equal(linhas.filter((l) => l.origem === 'medição' && l.texto.includes('avancou')).length, 3);
  assert.ok(linhas.some((l) => l.origem === 'pedido do dono'));
  assert.match(linhas.at(-1).texto, /^\(ficaram fora: \d+ do executor/);
});

test('onze linhas de medição não expulsam a decisão da wave 1', () => {
  const cheias = [1, 2, 3, 4].map((n) => ({
    ...wave(n),
    revisao: { ...wave(n).revisao, funcoes: { perdidas: [{ funcao: 'menu', pagina: '/', largura: 390 }] } },
    aceite: { itens: n > 1 ? [{ texto: 'build', passou: false }] : [] },
  }));
  const linhas = handoffFromRecord(cheias, { pedido: 'landing', limite: 12 });
  assert.equal(linhas.length, 12);
  assert.ok(linhas.some((l) => l.texto.includes('decisão 1 da wave 1')));
  assert.match(linhas.at(-1).texto, /6 de medição, \d+ do executor/);
});
