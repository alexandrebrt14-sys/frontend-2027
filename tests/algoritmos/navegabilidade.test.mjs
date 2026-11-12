import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as algoritmos from '../../src/algoritmos/index.mjs';

const { scoreNavigation, navigationPlan, BOTAO_MODERNO, MENU_MODERNO, ITENS_NAVEGACAO, auditButtonCss } = algoritmos;

const HEX = /#[0-9a-f]{3,8}\b/i;

const cheia = {
  botoes: 14, botoesPequenos: 0, rotulosGenericos: 0, botoesSemEstado: 0, ctasHeroi: 2,
  menuFixo: true, menuCelular: true, sumario: 1, scrollSpy: 1, progresso: 1, voltarTopo: 1,
  breadcrumb: 1, buscaOuComandos: 1, ancoras: 12, linksQuebrados: 0, transicaoDePagina: 1, largura: 390,
};

const fraca = {
  botoes: 12, botoesPequenos: 2, rotulosGenericos: 3, botoesSemEstado: 4, ctasHeroi: 1,
  menuFixo: true, menuCelular: false, sumario: 1, scrollSpy: 0, progresso: 0, voltarTopo: 0,
  breadcrumb: 0, buscaOuComandos: 0, ancoras: 9, linksQuebrados: 1, transicaoDePagina: 0, largura: 390,
};

test('scoreNavigation: medição cheia pontua 1 e não lista falta nem problema', () => {
  for (const perfil of ['portal', 'leitura', 'landing', 'aplicativo', 'painel']) {
    const s = scoreNavigation(cheia, { perfil });
    assert.equal(s.medido, true, perfil);
    assert.equal(s.pontos, 1, perfil);
    assert.deepEqual(s.faltam, [], perfil);
    assert.deepEqual(s.problemas, [], perfil);
  }
  assert.ok(scoreNavigation(cheia, { perfil: 'leitura' }).presentes.includes('progresso-leitura'));
  assert.ok(!scoreNavigation(cheia, { perfil: 'landing' }).presentes.includes('breadcrumb'), 'breadcrumb é do portal');
});

test('scoreNavigation: medição vazia não pontua e devolve tudo o que o perfil pede, por peso', () => {
  for (const vazio of [undefined, null, {}]) {
    const s = scoreNavigation(vazio, { perfil: 'portal' });
    assert.equal(s.medido, false);
    assert.equal(s.pontos, 0);
    assert.deepEqual(s.presentes, []);
    assert.deepEqual(s.problemas, []);
    assert.ok(s.faltam.some((f) => f.id === 'breadcrumb') && s.faltam.some((f) => f.id === 'busca-comandos'));
    assert.ok(!s.faltam.some((f) => f.id === 'progresso-leitura'), 'progresso é da leitura');
    assert.ok(s.faltam.every((f, i, l) => i === 0 || l[i - 1].peso >= f.peso));
  }
  assert.ok(scoreNavigation({}, { largura: 390 }).faltam.some((f) => f.id === 'menu-celular'));
  assert.ok(!scoreNavigation({}, { largura: 1440 }).faltam.some((f) => f.id === 'menu-celular'));
});

test('scoreNavigation: problemas trazem a contagem e a função que resolve', () => {
  const s = scoreNavigation(fraca, { perfil: 'portal' });
  assert.ok(s.pontos > 0 && s.pontos < 0.5, String(s.pontos));
  assert.deepEqual(s.presentes, ['cta-heroi', 'menu-fixo']);
  assert.ok(s.problemas.includes('3 botões com rótulo genérico ("saiba mais"): verbo e objeto pelo ctaLabel'));
  assert.ok(s.problemas.some((p) => /^2 botões com área de toque abaixo de 40 px: .*touchArea/.test(p)));
  assert.ok(s.problemas.some((p) => /^4 botões sem mudança no hover ou na pressão: .*buttonStateTokens/.test(p)));
  assert.ok(s.problemas.some((p) => /^1 link com href vazio ou "#"/.test(p)));
  assert.ok(s.problemas.some((p) => /scroll-spy pelo scrollSpyPick/.test(p)));
  assert.ok(s.problemas.some((p) => /390 px/.test(p)));
  const sumario = s.faltam.find((f) => f.id === 'sumario-scroll-spy');
  assert.equal(sumario.parcial, true, 'sumário sem scroll-spy conta metade');
  for (const f of s.faltam) assert.ok(f.funcao in algoritmos, `${f.id}: ${f.funcao}`);
  const muitos = scoreNavigation({ ...cheia, ctasHeroi: 4 }, { perfil: 'landing' });
  assert.ok(muitos.problemas.some((p) => /^4 CTAs na primeira tela/.test(p)));
  const semContagem = scoreNavigation({ menuFixo: true }, { perfil: 'landing' });
  assert.ok(semContagem.naoMedidos.includes('rotulos-claros'), 'contagem ausente sai do denominador');
});

test('navigationPlan: mantém o que existe e o tamanho segue a ousadia', () => {
  const s = scoreNavigation(fraca, { perfil: 'portal' });
  for (const [ousadia, n] of [[1, 3], [2, 4], [3, 5]]) {
    const p = navigationPlan({ perfil: 'portal', presentes: s.presentes, faltam: s.faltam, ousadia });
    assert.equal(p.itens.length, n, `ousadia ${ousadia}`);
    assert.ok(p.itens.every((i) => !s.presentes.includes(i.id)), 'nada do que já existe volta como novo');
    assert.ok(s.presentes.every((id) => p.mantem.includes(id)));
    assert.ok(p.itens.every((i) => i.como && i.funcao && typeof i.css === 'string'));
    assert.ok(p.itens.every((i, k, l) => k === 0 || l[k - 1].peso >= i.peso), 'por peso');
  }
  const p = navigationPlan({ perfil: 'portal', presentes: s.presentes, faltam: s.faltam });
  assert.match(p.linhas[0], /^- Navegação, rodada 1 de 6 \(perfil portal, ousadia 2\): mantenha o que já funciona \(CTA no herói, Menu fixo\)/);
  assert.ok(p.linhas.some((l) => l.includes('BOTAO_MODERNO')));
  assert.ok(p.depois.length > 0);
});

test('navigationPlan: a rodada desloca o recorte, sem repetir, e aprofunda quando a lista acaba', () => {
  const s = scoreNavigation(fraca, { perfil: 'portal' });
  const r1 = navigationPlan({ perfil: 'portal', presentes: s.presentes, faltam: s.faltam, rodada: 1 });
  const r2 = navigationPlan({ perfil: 'portal', presentes: s.presentes, faltam: s.faltam, rodada: 2 });
  assert.notDeepEqual(r1.itens.map((i) => i.id), r2.itens.map((i) => i.id));
  assert.ok(r2.itens.every((i) => !r1.itens.some((x) => x.id === i.id)), 'rodada 2 não repete a 1');
  assert.ok(r1.itens.every((i) => r2.mantem.includes(i.id)), 'o que a rodada 1 entregou fica mantido');
  const r6 = navigationPlan({ perfil: 'portal', presentes: s.presentes, faltam: s.faltam, rodada: 6 });
  assert.equal(r6.itens.length, 4);
  assert.ok(r6.itens.every((i) => i.aprofundar), 'sem faltas, a rodada aprofunda o que existe');
  assert.equal(navigationPlan({ rodada: 99 }).rodada, 6);
  assert.equal(navigationPlan({ rodada: 0 }).rodada, 1);
});

test('navigationPlan sem medição usa o perfil e as seções', () => {
  const leitura = navigationPlan({ perfil: 'leitura', secoes: 9, ousadia: 3 });
  assert.ok(leitura.itens.some((i) => i.id === 'sumario-scroll-spy'));
  const ids = [...leitura.itens, ...leitura.depois.map((id) => ({ id }))].map((i) => i.id);
  assert.ok(ids.includes('progresso-leitura'));
  assert.ok(!ids.includes('breadcrumb'));
});

test('navigationPlan: acima de 12 destinos entram mega menu e paleta de comandos', () => {
  const p = navigationPlan({ perfil: 'landing', presentes: ['menu-fixo'], faltam: ['cta-heroi'], destinos: 30 });
  assert.equal(p.forma.forma, 'mega-menu');
  assert.equal(p.paleta.funcao, 'commandSearch');
  assert.equal(p.paleta.maximo, 14);
  assert.ok(p.megaMenu);
  assert.deepEqual(p.itens.slice(0, 2).map((i) => [i.id, i.peso]), [['cta-heroi', 4], ['busca-comandos', 4]], 'paleta sobe para peso 4 com muitos destinos');
  assert.ok(p.itens.some((i) => i.id === 'mega-menu'));
  assert.ok(p.linhas.some((l) => l.includes('commandSearch')));
  const poucos = navigationPlan({ perfil: 'landing', faltam: ['cta-heroi'], destinos: 6 });
  assert.equal(poucos.paleta, null);
  assert.equal(poucos.megaMenu, null);
  assert.equal(poucos.forma.forma, 'barra-de-links');
  assert.ok(!poucos.itens.some((i) => i.id === 'mega-menu'));
});

test('receitas modernas: nenhum hex cru no CSS gerado e botão aprovado na varredura', () => {
  const blocos = [
    BOTAO_MODERNO.css, BOTAO_MODERNO.tokens, MENU_MODERNO.css,
    ...ITENS_NAVEGACAO.map((i) => i.css),
    ...navigationPlan({ perfil: 'portal', destinos: 40, ousadia: 3 }).itens.map((i) => i.css),
  ];
  for (const b of blocos) assert.doesNotMatch(b, HEX);
  assert.equal(auditButtonCss(BOTAO_MODERNO.css).ok, true, auditButtonCss(BOTAO_MODERNO.css).sugestoes.join('; '));
  assert.equal(auditButtonCss(MENU_MODERNO.css).ok, true, auditButtonCss(MENU_MODERNO.css).sugestoes.join('; '));
  assert.match(BOTAO_MODERNO.css, /scale\(\.97\)/);
  assert.match(BOTAO_MODERNO.css, /max\(100%, 44px\)/);
  assert.match(BOTAO_MODERNO.css, /:focus-visible/);
  assert.match(BOTAO_MODERNO.css, /aria-busy/);
  assert.deepEqual(BOTAO_MODERNO.pressao.duracaoMs, [80, 120]);
  assert.equal(BOTAO_MODERNO.areaMinimaPx, 44);
  assert.match(MENU_MODERNO.css, /@starting-style/);
  assert.match(MENU_MODERNO.css, /animation-timeline: scroll\(/);
  assert.match(MENU_MODERNO.css, /@supports not \(anchor-name: --a\)/);
  assert.match(MENU_MODERNO.css, /aria-current="page"/);
  for (const i of ITENS_NAVEGACAO) assert.ok(i.funcao in algoritmos, `${i.id}: ${i.funcao}`);
});
