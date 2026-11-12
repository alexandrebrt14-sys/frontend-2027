import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkInfographic, minFontForFeed, CARROSSEL, carouselPlan, sliceInfographic, TAMANHOS_PECA, captionCheck,
  LEGENDA_QUEIMADA, scoreClips, contactSheetFilter, blurredBackgroundFilter, IMAGENS_PAGINA, keepDerivatives,
  mainFormat, derivationTree, VARIANTES_LEGENDA, seriesHues, checkDeck, VEREDITOS_SLIDE, screenTextVerdict,
} from '../src/algoritmos/index.mjs';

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
  assert.deepEqual(TAMANHOS_PECA['card-social'], [1200, 630]);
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
  assert.equal(LEGENDA_QUEIMADA.vertical.marginV, 80);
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
  assert.equal(VARIANTES_LEGENDA.length, 3);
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
