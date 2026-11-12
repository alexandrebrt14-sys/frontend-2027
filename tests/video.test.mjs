import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  safeArea, remotionScale, durationInFrames, staggerFrames, LEGENDA_ACESA, captionPages, srtBlocks, toSrt,
  pauseCuts, verticalWindow, smoothFaceTrack, reframeStrategy, pacingCheck, EXPORTACAO, ffmpegExport,
  frameSampling, RUBRICA_VISUAL, triageFrame, frameTokens,
  PARTES_CENA, BLOCO_FIXO, buildScenePrompt, PAINEIS_STORYBOARD, storyboard, DIMENSOES_IMAGEM, snapTo16, sampleScript,
} from '../src/algoritmos/index.mjs';

const palavras = [
  { texto: 'Lançamos', inicioMs: 0, fimMs: 400, inicio: 0, fim: 0.4 },
  { texto: 'o', inicioMs: 450, fimMs: 500, inicio: 0.45, fim: 0.5 },
  { texto: 'curso', inicioMs: 550, fimMs: 900, inicio: 0.55, fim: 0.9 },
  { texto: 'novo', inicioMs: 2100, fimMs: 2400, inicio: 2.1, fim: 2.4 },
];

test('área segura de 10% e escala do Remotion pela largura', () => {
  assert.deepEqual(safeArea('9:16'), { largura: 1080, altura: 1920, x: 108, y: 192, larguraUtil: 864, alturaUtil: 1536 });
  assert.throws(() => safeArea('4:3'));
  const r = remotionScale(1080);
  assert.deepEqual([r.titulo, r.subtitulo, r.item, r.margemLateral, r.margemInferior], [110, 44, 48, 80, 320]);
  assert.equal(durationInFrames(5, 30), 150);
  const s = staggerFrames(8);
  assert.equal(s.length, 5);
  assert.deepEqual([s[2].de, s[2].ate], [50, 58]);
});

test('legenda acesa: páginas de 800 ms, blocos de 42 caracteres e SRT', () => {
  assert.equal(LEGENDA_ACESA.corAtiva, '#FFD400');
  assert.equal(LEGENDA_ACESA.tamanhoPx, 72);
  const paginas = captionPages(palavras);
  assert.equal(paginas.length, 2);
  assert.equal(paginas[0].palavras.length, 3);
  const blocos = srtBlocks(palavras);
  assert.ok(blocos.every((b) => b.texto.length <= 42));
  assert.match(toSrt(blocos), /^1\n00:00:00,000 --> 00:00:02,400\nLançamos o curso novo\n/);
});

test('cortes nas pausas e ritmo de planos', () => {
  assert.deepEqual(pauseCuts(palavras), [{ de: 1.05, ate: 2.05 }]);
  assert.deepEqual(pauseCuts(palavras, { vertical: true }), [{ de: 1.05, ate: 1.98 }]);
  assert.equal(pacingCheck([4, 3, 5, 4]).noRitmo, true);
  assert.deepEqual(pacingCheck([4, 9, 3]).planosLongos, [1]);
});

test('vertical: janela 9:16 par, rosto suavizado dentro do quadro e árvore de recorte', () => {
  assert.equal(verticalWindow(1080).largura, 608);
  const trilha = smoothFaceTrack([960, 1800, 1800], 1920, 608);
  assert.equal(trilha[0], 656);
  assert.ok(trilha.every((x) => x >= 0 && x <= 1920 - 608));
  assert.ok(trilha[1] > trilha[0] && trilha[1] < 1800 - 304);
  assert.equal(reframeStrategy({ assunto: 'pessoa' }), 'recorte-fixo');
  assert.equal(reframeStrategy({ assunto: 'objeto', movimento: true }), 'refazer-em-9x16');
});

test('exportação, amostragem de revisão e rubrica visual', () => {
  assert.equal(EXPORTACAO.crf, 20);
  const cmd = ffmpegExport('a.mp4', 'b.mp4', { proporcao: '9:16', legendaSrt: 'l.srt' });
  assert.match(cmd, /scale=1080:1920/);
  assert.match(cmd, /-crf 20/);
  assert.match(cmd, /MarginV=320/);
  assert.deepEqual(frameSampling(60), { modo: 'intervalo', filtro: 'fps=0.5,scale=960:-2', quadros: 30 });
  assert.equal(frameSampling(120).modo, 'cena');
  assert.equal(RUBRICA_VISUAL.length, 6);
  assert.deepEqual(triageFrame(['tela-preta'], 0.9), { refazer: true, revisarComPessoa: false, achados: ['tela-preta'] });
  assert.equal(triageFrame([], 0.7).revisarComPessoa, true);
  assert.equal(frameTokens(960, 540), 700);
});

test('cena em cinco partes com bloco fixo de identidade', () => {
  assert.deepEqual(PARTES_CENA, ['SHOT', 'CAMERA', 'LIGHT', 'ACTION', 'AUDIO']);
  assert.equal(BLOCO_FIXO.length, 5);
  const fixo = { cenario: 'estúdio de vidro', paleta: 'roxo e rosa saturados', lente: '35 mm', luz: 'contraluz quente', personagem: 'mulher de blazer verde' };
  const cena = { SHOT: 'plano médio, 9:16', CAMERA: 'dolly in, 4 s', LIGHT: 'janela 5600 K', ACTION: 'abre o notebook', AUDIO: 'teclado' };
  const ok = buildScenePrompt(cena, fixo, { evitar: ['texto na tela'] });
  assert.deepEqual(ok.avisos, []);
  assert.match(ok.texto, /^IDENTIDADE: cenario: estúdio de vidro/);
  assert.match(ok.texto, /\nAvoid: texto na tela$/);
  const ruim = buildScenePrompt({ ...cena, ACTION: 'abre o notebook e depois sorri', AUDIO: '' }, { paleta: 'x' });
  assert.ok(ruim.avisos.some((a) => a.includes('mais de uma ação')));
  assert.ok(ruim.avisos.some((a) => a.includes('Bloco fixo sem')));
  assert.ok(ruim.avisos.some((a) => a.includes('AUDIO')));
  assert.equal(buildScenePrompt({ ...cena, AUDIO: '' }, fixo, { comAudio: false }).avisos.length, 0);
});

test('storyboard de 6 painéis, dimensões múltiplas de 16 e amostra de 20 s', () => {
  assert.equal(PAINEIS_STORYBOARD.length, 6);
  const sb = storyboard(60);
  assert.equal(sb.length, 6);
  assert.equal(sb[5].tercoDireitoVazio, true);
  assert.deepEqual(sb[0].herdaDoAnterior, []);
  assert.equal(sb[1].inicio, 10);
  assert.ok(Object.values(DIMENSOES_IMAGEM).every(([w, h]) => w % 16 === 0 && h % 16 === 0));
  assert.deepEqual(snapTo16(1920, 1080), [1920, 1088]);
  assert.equal(sampleScript().caracteresDeFala, 300);
});
