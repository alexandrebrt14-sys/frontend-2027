import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  COLECAO,
  DECISOES_DIRECAO,
  ELEMENTOS_FOTO,
  ETAPAS_FLUXO,
  FUNCOES_TIPO_COR,
  NOTA_CONTINUIDADE,
  PARTES_BRIEFING,
  PASSOS_EDICAO,
  RUBRICA_INTERFACE,
  SITUACOES_TESTE,
  buildBriefingPrompt,
  collectionCheck,
  compareVersions,
  cropProof,
  iterationRound,
  referenceRoles,
  reviewWidths,
  validateBriefing,
} from '../../src/algoritmos/index.mjs';
test('briefing em sete partes troca acessibilidade por ousadia e monta o contêiner', () => {
  assert.ok(PARTES_BRIEFING.includes('ousadia'));
  assert.ok(!PARTES_BRIEFING.includes('acessibilidade'));
  const v = validateBriefing({ objetivo: 'Comparar planos', estados: ['vazio'], referencias: ['revista'] });
  assert.equal(v.completo, false);
  assert.ok(v.sugestoes.some((s) => s.includes('carregando')));
  assert.ok(v.sugestoes.some((s) => s.includes('3 a 5')));
  const prompt = buildBriefingPrompt({ objetivo: 'Comparar planos', publico: 'diretoria' });
  assert.match(prompt, /^## Assunto e tarefa/);
  assert.match(prompt, /## Crítica antes de devolver/);
});

test('briefing com papel por referência e rodada de uma variável', () => {
  assert.equal(referenceRoles([{ dimensao: 'luz', proprio: 'paleta' }, { dimensao: 'escala do título', proprio: 'texto' }]).ok, true);
  const r = referenceRoles([{ dimensao: 'luz', proprio: 'x' }, { dimensao: 'luz' }]);
  assert.ok(r.sugestoes.some((s) => s.includes('disputam')));
  assert.ok(r.sugestoes.some((s) => s.includes('permanece próprio')));
  assert.equal(iterationRound({ variaveis: ['luz'], hipotese: { observacao: 'a', efeito: 'b', mudanca: 'c' }, preservar: ['título'] }).ok, true);
  assert.equal(iterationRound({ variaveis: ['luz', 'cor'], hipotese: {} }).sugestoes.length, 5);
  assert.equal(NOTA_CONTINUIDADE.length, 5);
});

test('funções de tipografia e cor, estados do fluxo e rubrica comparável', () => {
  assert.equal(FUNCOES_TIPO_COR.length, 6);
  assert.equal(ETAPAS_FLUXO.length, 7);
  assert.equal(ETAPAS_FLUXO.find((e) => e.estado === 'preenchimento').botao, 'Confirmar reserva');
  assert.equal(RUBRICA_INTERFACE.length, 5);
  const c = compareVersions({ A: { clareza: 4, escolha: 3, coerencia: 5, conclusao: 3, adaptacao: 4 }, B: { clareza: 5, escolha: 5, coerencia: 3, conclusao: 4, adaptacao: 4 } });
  assert.equal(c.vencedora, 'B');
  assert.equal(c.porCriterio.coerencia, 'A');
  assert.deepEqual(c.total, { A: 19, B: 21 });
  assert.equal(reviewWidths().estreita, 390);
});

test('direção de arte, foto com prova de recorte e coleção coerente', () => {
  assert.equal(DECISOES_DIRECAO.length, 3);
  assert.equal(SITUACOES_TESTE.length, 4);
  assert.equal(ELEMENTOS_FOTO.length, 5);
  const crops = cropProof(3000, 2000, 2200);
  assert.equal(crops.length, 3);
  assert.ok(crops.every((c) => c.contemSujeito && c.x + c.largura <= 3000));
  assert.deepEqual([crops[2].largura, crops[2].altura], [1125, 2000]);
  assert.equal(COLECAO.constantes.length + COLECAO.variaveis.length, 8);
  assert.deepEqual(collectionCheck({ luz: 'lateral', paleta: 'âmbar' }, { luz: 'lateral', paleta: 'azul' }).divergencias, ['paleta']);
  assert.equal(PASSOS_EDICAO.length, 4);
});

// Visual trends 2026 (imported from the module file until the index is wired).
import { TENDENCIAS_2026, trendMenu } from '../../src/algoritmos/direcao/tendencias.mjs';

test('tendências: 12 itens completos', () => {
  assert.equal(TENDENCIAS_2026.length, 12);
  for (const t of TENDENCIAS_2026) {
    for (const k of ['id', 'nome', 'visual', 'tecnica']) assert.ok(t[k], `${t.id}.${k}`);
    assert.ok(t.exemplos.length && t.exemplos.every((e) => e.nome && e.url.startsWith('https://')));
    assert.ok(t.dominios.length);
  }
});

test('trendMenu sugere 2 a 3 tendências do domínio, perto da ousadia pedida', () => {
  const alta = trendMenu({ dominio: 'imersivo', ousadia: 'alta' });
  assert.ok(alta.length >= 2 && alta.length <= 3);
  assert.equal(alta[0].id, 'rolagem-narrativa-3d');
  const calma = trendMenu({ dominio: 'dados', ousadia: 'baixa' });
  assert.ok(['paineis-contexto-operacional', 'interfaces-calmas-densas'].includes(calma[0].id));
  assert.equal(trendMenu({ dominio: 'inexistente' }).length, 2);
});
