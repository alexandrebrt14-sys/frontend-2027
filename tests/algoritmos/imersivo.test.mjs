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

import { chooseRenderBackend, postProcessingPlan, gaussianSplatPlan, htmlInCanvasPlan, linearColorTarget } from '../../src/algoritmos/imersivo/renderizacao.mjs';
import { selectMeshCompression, textureTranscodeTarget, estimateVramBytes, gltfBudget, modelElementPlan } from '../../src/algoritmos/imersivo/assets-3d.mjs';

test('renderização: backend, pós-processamento, splats, HTML-in-Canvas e cor linear', () => {
  assert.equal(chooseRenderBackend({ webgpu: true, splats: true }).backend, 'webgpu');
  const sem = chooseRenderBackend({ webgpu: false, splats: true });
  assert.equal(sem.backend, 'webgl2');
  assert.equal(sem.reserva, 'imagem-estatica-ou-video');
  const base = postProcessingPlan({ tier: 'base', efeitos: ['bloom', 'ssao', 'dof'] });
  assert.deepEqual(base.mantidos, ['bloom']);
  assert.equal(base.cortados.length, 2);
  assert.equal(postProcessingPlan({ hz: 120 }).orcamentoQuadroMs, 8.3);
  const vit = postProcessingPlan({ tier: 'vitrine', efeitos: ['bloom', 'ssao', 'dof', 'tone-mapping'] });
  assert.ok(vit.custoMs <= vit.fatiaPosMs);
  assert.equal(gaussianSplatPlan({ splats: 3000000, dispositivo: 'celular' }).splatsUsados, 1000000);
  assert.equal(gaussianSplatPlan({ splats: 500000, dispositivo: 'desktop' }).lod, 'sem-lod');
  assert.equal(htmlInCanvasPlan({ navegador: 'chrome', versao: 157 }).suportado, true);
  assert.ok(htmlInCanvasPlan({ navegador: 'firefox', versao: 158 }).reserva);
  assert.equal(linearColorTarget({ gamaAmpla: true }).colorSpace, 'display-p3-linear');
  assert.equal(linearColorTarget().colorSpace, 'srgb-linear');
});

test('assets 3D: compressão, KTX2, VRAM, tetos e elemento model', () => {
  assert.equal(selectMeshCompression({ vertices: 100000 }).metodo, 'draco');
  assert.equal(selectMeshCompression({ vertices: 100000, animado: true }).metodo, 'meshopt');
  assert.equal(selectMeshCompression({ precisaEditar: true }).metodo, 'nenhuma');
  assert.equal(textureTranscodeTarget({ uso: 'normal' }).codec, 'UASTC');
  assert.equal(textureTranscodeTarget({ uso: 'cor' }).codec, 'ETC1S');
  const v = estimateVramBytes({ texturas: [{ largura: 1024, altura: 1024, formato: 'rgba8', mipmaps: true }] });
  assert.equal(v.texturasBytes, Math.round(1024 * 1024 * 4 * 4 / 3));
  assert.equal(estimateVramBytes({ vertices: 1000, bytesPorVertice: 32 }).geometriaBytes, 32000);
  assert.equal(gltfBudget({ dispositivo: 'celular' }).triangulos, 100000);
  assert.equal(modelElementPlan({ navegador: 'safari', versao: 27 }).suportado, true);
  assert.match(modelElementPlan({ navegador: 'chrome', versao: 157 }).reserva, /model-viewer/);
});
