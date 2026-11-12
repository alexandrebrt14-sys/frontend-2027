import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMPOS_FICHA_CENA_3D,
  frameBudget,
  immersionRoute,
  laneLayout,
  parallelTiming,
  stageLayout,
  validate3dSceneSpec,
  workerPool,
} from '../../src/algoritmos/index.mjs';
test('cena da máquina: ficha de dez campos, orçamento de quadro e roteamento', () => {
  assert.equal(CAMPOS_FICHA_CENA_3D.length, 10);
  assert.equal(validate3dSceneSpec({}).faltas.length, 10);
  assert.equal(frameBudget(120).quadroMs, 8.3);
  assert.equal(stageLayout(1200).arranjo, 'horizontal');
  assert.equal(stageLayout(800).arranjo, 'grade-3-2');
  assert.deepEqual(parallelTiming([100, 221, 39]), { paredeParalela: 221, somaSequencial: 360, ganho: 1.63 });
  assert.equal(workerPool(4).teto, 8);
  assert.equal(laneLayout(9).forma, 'gantt-agregado');
  assert.equal(immersionRoute('braço com física e VR').caminho, 'webxr-r3f');
});
