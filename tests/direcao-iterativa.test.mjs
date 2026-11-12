import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ORDEM_BRIEFING_ASTRA, referenceRoles, iterationRound, NOTA_CONTINUIDADE, FUNCOES_TIPO_COR, ESTADOS_FLUXO,
  RUBRICA_INTERFACE, compareVersions, reviewWidths, DECISOES_DIRECAO, SITUACOES_TESTE, ELEMENTOS_FOTO, cropProof,
  COLECAO, collectionCheck, PASSOS_EDICAO, CAMADAS_PROFUNDIDADE, parallaxCss, PONTOS_CAPTURA_ROLAGEM, explore3d,
  actionPanelMotion, occupancy, REVISAO_TRES_PASSADAS,
} from '../src/algoritmos/index.mjs';

test('briefing com papel por referência e rodada de uma variável', () => {
  assert.deepEqual(ORDEM_BRIEFING_ASTRA, ['tarefa', 'conteudo', 'formato', 'referencias', 'criterio']);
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
  assert.equal(ESTADOS_FLUXO.length, 7);
  assert.equal(ESTADOS_FLUXO.find((e) => e.estado === 'preenchimento').botao, 'Confirmar reserva');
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

test('profundidade na rolagem, 3D pela pergunta, painel de ação e ocupação', () => {
  assert.deepEqual(CAMADAS_PROFUNDIDADE.map((c) => c.velocidade), [0.2, 0.5, 1.0, 1.3, 1.6]);
  const css = parallaxCss();
  assert.match(css, /animation-timeline: view\(\)/);
  assert.match(css, /prof-fundo \{ from \{ transform: translateY\(-192px\)/);
  assert.deepEqual(PONTOS_CAPTURA_ROLAGEM, [0, 0.25, 0.5, 0.75, 1]);
  assert.equal(explore3d('como o espaço muda quando observo').formato, 'cena-interativa');
  assert.equal(explore3d('quero alterar o material').formato, 'modelo-editavel');
  assert.equal(explore3d('ver frente e verso').formato, 'sequencia-de-vistas');
  assert.deepEqual(actionPanelMotion().duracaoMs, [280, 420]);
  assert.equal(actionPanelMotion({ exuberante: false }).deslocamentoPx, 8);
  assert.deepEqual(occupancy(30, 40), { taxa: 0.75, rotulo: '30/40', percentual: '75%', lotado: false });
  assert.equal(occupancy(20, 20).lotado, true);
  assert.equal(REVISAO_TRES_PASSADAS.length, 3);
});
