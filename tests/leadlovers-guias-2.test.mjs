import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  scrubStep, scrubSettleSeconds, scrubDelay, scrubDelayForRole, stateHome, listLadder, leakAudit, readingMapEnabled,
  resolveDtcg, designTokensToTheme, looseColors, dynamicClasses, cascadeWinner, baselinePolicy, derivedStatesCost,
  containerBento, skeletonPolicy,
  strokeForSize, iconDelivery, spriteGate, SVGO_SPRITE, symbolsKept, iconLabel, ARQUIVOS_ICONE_MARCA, maskableSafe,
  emojiCheck, twoToneCheck,
} from '../src/algoritmos/index.mjs';

test('react: scrub exponencial, atraso e onde mora o estado', () => {
  let x = 0;
  for (let i = 0; i < 60; i++) x = scrubStep(x, 100, 1 / 60, 1);
  assert.ok(Math.abs(x - 95) < 0.5, `scrub em 1 s chegou a ${x}`);
  assert.equal(scrubStep(10, 100, 0.5, 0), 100);
  assert.equal(scrubSettleSeconds(100, 1), 1.766);
  assert.equal(scrubDelay(4), 0.5);
  assert.deepEqual(scrubDelayForRole('fundo'), [1.5, 2]);
  assert.equal(stateHome({ derivavel: true }).lugar, 'derivado');
  assert.equal(stateHome({ global: true }).lugar, 'zustand');
  assert.equal(stateHome({ naUrl: true }).lugar, 'url');
  assert.equal(listLadder(500).forma, 'tabela-nativa');
  assert.equal(listLadder(300000).forma, 'fatias-do-servidor');
  assert.equal(leakAudit({ criados: 4, desfeitos: 3, ouvintesDepoisDeDezMontagens: 10 }).problemas.length, 2);
  assert.equal(readingMapEnabled(1), false);
});

test('tailwind: alias DTCG, DESIGN.md para @theme, cor solta e classe dinâmica', () => {
  const arvore = { primitive: { roxo: { $value: '#6B2BD9' } }, semantic: { action: { $value: '{primitive.roxo}' } } };
  assert.deepEqual(resolveDtcg(arvore), { 'primitive.roxo': '#6B2BD9', 'semantic.action': '#6B2BD9' });
  assert.throws(() => resolveDtcg({ a: { $value: '{b}' }, b: { $value: '{a}' } }), /Ciclo/);
  assert.throws(() => resolveDtcg({ a: { $value: '{nada}' } }), /ausente/);
  const tema = designTokensToTheme({ colors: { brandInk: '#111' }, typography: { display: { fontSize: '6rem', lineHeight: '0.9', fontWeight: '900' } }, rounded: { lg: '16px' } });
  assert.match(tema, /--color-brand-ink: #111;/);
  assert.match(tema, /--text-display--line-height: 0.9;/);
  assert.match(tema, /--radius-lg: 16px;/);
  assert.deepEqual(looseColors('.a{color:#6b2bd9}\n.b{color:#abc}\n:root{--x:#fff}', ['#6B2BD9']).map((a) => a.tipo), ['literal-igual-a-token', 'fora-do-tema']);
  assert.equal(dynamicClasses('<div className={`bg-${cor}-500`}>').ok, false);
  assert.equal(dynamicClasses('<div className={variantes[cor]}>').ok, true);
});

test('tailwind: cascata, Baseline, estados derivados, bento e esqueleto', () => {
  const ordem = ['base', 'componentes'];
  assert.equal(cascadeWinner([{ id: 'camada', camada: 'componentes', especificidade: [1, 0, 0] }, { id: 'solta', especificidade: [0, 0, 1] }], ordem).id, 'solta');
  assert.equal(cascadeWinner([{ id: 'base-imp', camada: 'base', important: true }, { id: 'comp-imp', camada: 'componentes', important: true }], ordem).id, 'base-imp');
  assert.equal(baselinePolicy({ selo: 'newly', dataRevisao: '2027-01-01' }).modo, '@supports com reserva');
  assert.equal(baselinePolicy({ selo: 'widely' }).entra, false);
  assert.deepEqual(derivedStatesCost(8, 4), { aMao: 32, comFuncao: 8, exemplo: 'color-mix(in oklch, var(--marca) 88%, white)' });
  assert.deepEqual(containerBento(900), { colunas: 6, cartao: 2, destaque: 4 });
  assert.equal(containerBento(500).colunas, 2);
  assert.equal(skeletonPolicy(500).forma, 'nada');
  assert.equal(skeletonPolicy(3000).forma, 'esqueleto');
});

test('ícones: traço, entrega, sprite e SVGO', () => {
  assert.equal(strokeForSize(16), 2.25);
  assert.equal(strokeForSize(20), 1.8);
  assert.equal(strokeForSize(24), 2);
  assert.equal(strokeForSize(128), 0.563);
  assert.equal(iconDelivery({ simbolos: 5, mudaEstado: true }), 'inline');
  assert.equal(iconDelivery({ simbolos: 40, repeticoes: 60 }), 'sprite');
  assert.equal(iconDelivery({ tipo: 'logotipo' }), 'img');
  const sprite = '<svg><symbol id="i-casa"></symbol><symbol id="seta"></symbol></svg>';
  const r = spriteGate('<use href="#i-casa"/><use href="#i-sumiu"/><use href="https://x.com/s.svg#i-casa"/>', sprite);
  assert.equal(r.ok, false);
  assert.equal(r.problemas.length, 3);
  assert.equal(SVGO_SPRITE.plugins[0].params.overrides.cleanupIds, false);
  assert.equal(symbolsKept('<symbol/><symbol/>', '<symbol/>').ok, false);
});

test('ícones: rótulo, arquivos de marca, maskable, emoji e duas tonalidades', () => {
  assert.equal(iconLabel({ frequente: true, familiar: true }), 'icone-sozinho');
  assert.equal(iconLabel({ frequente: false, familiar: false }), 'texto');
  assert.ok(ARQUIVOS_ICONE_MARCA.some((a) => a.arquivo === 'icon-maskable-512.png'));
  assert.equal(maskableSafe({ x: 150, y: 150, largura: 212, altura: 212 }).cabe, true);
  assert.equal(maskableSafe({ x: 0, y: 0, largura: 512, altura: 512 }).cabe, false);
  assert.equal(emojiCheck('Inscrições abertas até sexta 🎉').ok, true);
  assert.ok(emojiCheck('🎉 Inscrições abertas 🎉').problemas.includes('emoji repetido'));
  assert.deepEqual(twoToneCheck(30, 100), { fracao: 0.3, ok: true });
});
