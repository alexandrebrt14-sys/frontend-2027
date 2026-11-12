// Share thumbnail and favicon set (owner's rule, 12/11/2026): title that fits, complete meta tags,
// the favicon plan and the score of what the capture measured.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THUMB, quebrarLinhas, tituloQueCabe, thumbSvg, thumbTags, faviconPlan, scoreSharePreview } from '../../src/algoritmos/fundamentos/compartilhamento.mjs';

test('o título cabe em até três linhas dentro da margem, do maior tamanho para o menor', () => {
  const curto = tituloQueCabe('Telas que impressionam');
  assert.equal(curto.px, 96);
  assert.ok(curto.linhas.length <= 2);
  const longo = tituloQueCabe('O frontend-2027 ensina agentes de IA a desenhar telas que impressionam em cinco waves sequenciais');
  assert.ok(longo.px < 96 && longo.px >= 52);
  assert.ok(longo.linhas.length <= 3);
  assert.equal(quebrarLinhas('uma duas tres quatro cinco seis sete oito nove dez onze doze treze', { px: 96, larguraMax: 300, maxLinhas: 2 }), null);
});

test('o SVG tem 1200 x 630, título em tspans, até três números, marca e nenhum hex cru', () => {
  const svg = thumbSvg({ titulo: 'Telas que <impressionam>', subtitulo: 'Onze áreas e cinco waves', rotulo: 'Material 10', marca: 'Leadlovers 2026', numeros: [{ valor: '93', rotulo: 'decisões' }, { valor: '356', rotulo: 'funções' }, { valor: '44', rotulo: 'guias' }, { valor: '9', rotulo: 'skills' }] });
  assert.match(svg, /width="1200" height="630" viewBox="0 0 1200 630"/);
  assert.match(svg, /&lt;impressionam&gt;/);
  assert.equal((svg.match(/<rect x="[^"]+" y="[^"]+" width="\d+" height="96"/g) ?? []).length, 3);
  assert.match(svg, /Leadlovers 2026/);
  assert.doesNotMatch(svg, /#[0-9a-f]{6}\b/i);
  assert.equal(THUMB.largura * THUMB.densidade, 2400);
});

test('as meta tags trazem os pixels reais, o texto alternativo e o card grande', () => {
  const tags = thumbTags({ url: 'https://exemplo.com/og.jpg', alt: 'Thumb da página' });
  for (const t of ['og:image" content="https://exemplo.com/og.jpg"', 'og:image:width" content="2400"', 'og:image:height" content="1260"', 'og:image:alt" content="Thumb da página"', 'twitter:card" content="summary_large_image"', 'og:image:type" content="image/jpeg"']) assert.ok(tags.includes(t), t);
});

test('o plano de favicon lista o conjunto completo e o que corrigir', () => {
  const p = faviconPlan({ base: '/', existentes: { svgRaster: true, appleTouch: false } });
  assert.ok(p.arquivos.some((a) => a.arquivo === 'apple-touch-icon.png'));
  for (const l of ['image/svg+xml', 'sizes="32x32"', 'apple-touch-icon', 'rel="manifest"']) assert.ok(p.links.includes(l), l);
  assert.equal(p.corrigir.length, 2);
});

test('a pontuação cai com thumb genérico em 1x e favicon raster; sobe com o conjunto completo', () => {
  assert.equal(scoreSharePreview(null).medido, false);
  const portal = scoreSharePreview({ ogImage: 'https://x.com/v1/og-image.jpg', ogLargura: 1200, ogAltura: 630, ogAlt: null, twitterCard: 'summary_large_image', ogGenerico: true, faviconSvg: true, faviconSvgRaster: true, faviconPng: false, appleTouch: false, manifesto: false });
  assert.ok(portal.pontos <= 0.45, String(portal.pontos));
  assert.ok(portal.problemas.some((p) => p.includes('genérico')) && portal.problemas.some((p) => p.includes('raster')));
  const pronto = scoreSharePreview({ ogImage: 'https://x.com/p/og.jpg', ogLargura: 2400, ogAltura: 1260, ogAlt: 'Thumb', twitterCard: 'summary_large_image', ogGenerico: false, faviconSvg: true, faviconSvgRaster: false, faviconPng: true, appleTouch: true, manifesto: true });
  assert.equal(pronto.pontos, 1);
  assert.equal(pronto.problemas.length, 0);
  assert.ok(scoreSharePreview({}).problemas[0].includes('sem thumb'));
});
