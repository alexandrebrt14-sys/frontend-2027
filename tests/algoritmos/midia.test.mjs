import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BLOCO_IDENTIDADE_VIDEO,
  CARROSSEL,
  DEFEITOS_QUADRO_VIDEO,
  EXPORTACAO,
  IMAGENS_PAGINA,
  LEGENDA_ACESA,
  LEGENDA_ASS,
  PAINEIS_STORYBOARD,
  PARTES_CENA_VIDEO,
  TAMANHOS,
  VARIANTES_TEXTO_POST,
  VEREDITOS_SLIDE,
  blurredBackgroundFilter,
  buildVideoScenePrompt,
  captionCheck,
  captionPages,
  carouselPlan,
  checkDeck,
  checkInfographic,
  contactSheetFilter,
  derivationTree,
  durationInFrames,
  ffmpegExport,
  frameSampling,
  frameTokens,
  keepDerivatives,
  mainFormat,
  minFontForFeed,
  pacingCheck,
  pauseCuts,
  reframeStrategy,
  remotionScale,
  safeArea,
  sampleScript,
  scoreClips,
  screenTextVerdict,
  seriesHues,
  sliceInfographic,
  smoothFaceTrack,
  snapTo16,
  srtBlocks,
  staggerFrames,
  storyboard,
  toSrt,
  triageFrame,
  verticalWindow,
} from '../../src/algoritmos/index.mjs';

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
  assert.equal(DEFEITOS_QUADRO_VIDEO.length, 6);
  assert.deepEqual(triageFrame(['tela-preta'], 0.9), { refazer: true, revisarComPessoa: false, achados: ['tela-preta'] });
  assert.equal(triageFrame([], 0.7).revisarComPessoa, true);
  assert.equal(frameTokens(960, 540), 700);
});

test('cena em cinco partes com bloco fixo de identidade', () => {
  assert.deepEqual(PARTES_CENA_VIDEO, ['SHOT', 'CAMERA', 'LIGHT', 'ACTION', 'AUDIO']);
  assert.equal(BLOCO_IDENTIDADE_VIDEO.length, 5);
  const fixo = { cenario: 'estúdio de vidro', paleta: 'roxo e rosa saturados', lente: '35 mm', luz: 'contraluz quente', personagem: 'mulher de blazer verde' };
  const cena = { SHOT: 'plano médio, 9:16', CAMERA: 'dolly in, 4 s', LIGHT: 'janela 5600 K', ACTION: 'abre o notebook', AUDIO: 'teclado' };
  const ok = buildVideoScenePrompt(cena, fixo, { evitar: ['texto na tela'] });
  assert.deepEqual(ok.avisos, []);
  assert.match(ok.texto, /^IDENTIDADE: cenario: estúdio de vidro/);
  assert.match(ok.texto, /\nAvoid: texto na tela$/);
  const ruim = buildVideoScenePrompt({ ...cena, ACTION: 'abre o notebook e depois sorri', AUDIO: '' }, { paleta: 'x' });
  assert.ok(ruim.avisos.some((a) => a.includes('mais de uma ação')));
  assert.ok(ruim.avisos.some((a) => a.includes('Bloco fixo sem')));
  assert.ok(ruim.avisos.some((a) => a.includes('AUDIO')));
  assert.equal(buildVideoScenePrompt({ ...cena, AUDIO: '' }, fixo, { comAudio: false }).avisos.length, 0);
});

test('storyboard de 6 painéis, dimensões múltiplas de 16 e amostra de 20 s', () => {
  assert.equal(PAINEIS_STORYBOARD.length, 6);
  const sb = storyboard(60);
  assert.equal(sb.length, 6);
  assert.equal(sb[5].tercoDireitoVazio, true);
  assert.deepEqual(sb[0].herdaDoAnterior, []);
  assert.equal(sb[1].inicio, 10);
  assert.ok(Object.entries(TAMANHOS).filter(([k]) => k.endsWith('-geracao')).every(([, [w, h]]) => w % 16 === 0 && h % 16 === 0));
  assert.deepEqual(snapTo16(1920, 1080), [1920, 1088]);
  assert.equal(sampleScript().caracteresDeFala, 300);
});

test('infográfico com limites de blocos e palavras, e fonte mínima para o feed', () => {
  assert.equal(checkInfographic({ titulo: 'Entregabilidade em cinco passos', blocos: ['a', 'b'] }).ok, true);
  const r = checkInfographic({ titulo: 'um dois três quatro cinco seis sete oito', blocos: ['x', 'x', 'x', 'x', 'x', 'x'] });
  assert.equal(r.sugestoes.length, 2);
  assert.equal(minFontForFeed(), 28);
});

test('carrossel, fatias do infográfico e tamanhos', () => {
  assert.equal(CARROSSEL.margem, 96);
  const plano = carouselPlan(['a', 'b', 'c', 'd']);
  assert.equal(plano.paginas.length, 6);
  assert.deepEqual(plano.avisos, []);
  assert.equal(plano.paginas[1].area.altura, 1080 - 96 - 160);
  assert.ok(carouselPlan(Array(15).fill('x')).avisos[0].includes('dividir'));
  const fatias = sliceInfographic(3000, [[900, 1000], [1700, 1800], [2600, 2700]]);
  assert.deepEqual(fatias.map((f) => f.ate), [1000, 1800, 2700, 3000]);
  assert.ok(fatias.slice(0, -1).every((f) => f.altura >= 600 && f.altura <= 1080));
  assert.deepEqual(TAMANHOS.og, [1200, 630]);
});

test('legenda por velocidade de leitura e estilo queimado', () => {
  const r = captionCheck([
    { texto: 'Uma legenda boa', inicioMs: 0, fimMs: 2000 },
    { texto: 'Esta linha é rápida demais para ler com calma', inicioMs: 0, fimMs: 1500 },
    { texto: 'oi', inicioMs: 0, fimMs: 400 },
  ]);
  assert.equal(r[0].revisar, false);
  assert.ok(r[1].problemas.some((p) => p.includes('caracteres por segundo')));
  assert.ok(r[2].problemas.includes('menos de 1 s na tela'));
  assert.equal(LEGENDA_ASS.vertical.marginV, 80);
});

test('nota de clipe, folha de quadros, fundo desfocado e imagens', () => {
  const clipes = scoreClips([
    { id: 'a', inicio: 10, fim: 80, gancho: 1, valor: 1, autonomia: 1 },
    { id: 'b', inicio: 30, fim: 100, gancho: 0.9, valor: 0.5, autonomia: 1 },
    { id: 'c', inicio: 40, fim: 120, gancho: 0.5, valor: 0.9, autonomia: 0.2 },
    { id: 'd', inicio: 60, fim: 130, gancho: 0.2, valor: 0.2, autonomia: 0.2 },
    { id: 'e', inicio: 70, fim: 145, gancho: 1, valor: 1, autonomia: 0 },
  ]);
  assert.deepEqual(clipes.map((c) => c.id), ['e', 'b', 'c']);
  assert.equal(clipes[0].nota, 0.8);
  assert.equal(contactSheetFilter(), "select='gt(scene,0.3)',scale=320:-2,tile=4x3");
  assert.match(blurredBackgroundFilter(), /boxblur=20:2/);
  assert.deepEqual(IMAGENS_PAGINA.larguras, [480, 960, 1600]);
  assert.deepEqual(keepDerivatives({ bytes: 100 }, [{ bytes: 50 }, { bytes: 150 }]), [{ bytes: 50 }]);
});

test('árvore de derivação, legendas por canal e identidade de série', () => {
  assert.equal(mainFormat('ouve'), 'audio-deep-dive');
  assert.equal(derivationTree('video', [{ origem: 'v', transformacao: 'corte', revisor: 'r' }]).ok, false);
  assert.equal(VARIANTES_TEXTO_POST.length, 3);
  const h = seriesHues(8);
  assert.equal(h.length, 8);
  assert.equal(h[1].matiz - h[0].matiz, 45);
});

test('deck com teto de slides, títulos afirmativos e veredito de quadro', () => {
  const bom = checkDeck([{ titulo: 'O e-mail chega quando o domínio aquece', topicos: ['Três semanas de aquecimento'] }]);
  assert.equal(bom.ok, true);
  const ruim = checkDeck([{ titulo: 'Panorama' }, { titulo: 'Contexto', topicos: ['a', 'b', 'c', 'd'] }]);
  assert.ok(ruim.sugestoes.some((s) => s.includes('títulos de rótulo')));
  assert.ok(ruim.sugestoes.some((s) => s.includes('4 tópicos')));
  assert.equal(Object.keys(VEREDITOS_SLIDE).length, 6);
  assert.equal(screenTextVerdict('Score de conteúdo').veredito, 'errado');
  assert.equal(screenTextVerdict('Abertura sobe 38%').veredito, 'sem-fonte');
  assert.equal(screenTextVerdict('Abertura sobe 38%', { numerosComFonte: ['38%'] }).veredito, 'certo');
});
