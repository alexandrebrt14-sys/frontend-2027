// Signature of motion by the vanguard references: catalog integrity, the plan by profile, boldness
// and seed, the detection on screen and the signature axis of the rendered audit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TECNICAS, PERFIS_ASSINATURA, OBJETIVOS_CRIATIVOS, signaturePlan, techniquesOnScreen, compareTechniques, techniqueUsage, eligibleTechniques, techniquesTable } from '../../src/algoritmos/fundamentos/assinatura.mjs';
import { REFERENCIAS, familiaDe, FAIXAS } from '../../src/algoritmos/qualidade/referencias.mjs';
import { auditRenderedExuberance, scoreSignature } from '../../src/algoritmos/qualidade/tela.mjs';
import { freeChoices } from '../../src/evolucao.mjs';

const cores = [{ cor: 'rgb(255,0,128)', area: 40 }, { cor: 'rgb(0,200,255)', area: 30 }, { cor: 'rgb(255,200,0)', area: 20 }, { cor: 'rgb(10,10,20)', area: 60 }];
const base = { largura: 1440, cores, fontesPx: [14, 76, 151], sombras: 6, vidros: 2, transform3d: 1, animacoes: 5, scrollTimeline: true, canvas: 1, webgl: 0, numerosVisiveis: 40, fps: 60 };

test('catálogo: 18 técnicas, referências existentes, ousadia 1 a 3, perfis válidos, peso e reserva em todas', () => {
  assert.equal(TECNICAS.length, 18);
  const ids = new Set(REFERENCIAS.map((r) => r.id));
  for (const t of TECNICAS) {
    assert.ok(t.referencias.length >= 1 && t.referencias.every((r) => ids.has(r)), t.id);
    assert.ok([1, 2, 3].includes(t.ousadiaMin) && ['assinatura', 'apoio', 'ambos'].includes(t.papel), t.id);
    assert.ok(t.perfis.length && t.perfis.every((p) => PERFIS_ASSINATURA.includes(p)), t.id);
    assert.ok(t.pesoKb[0] <= t.pesoKb[1] && t.reserva && t.cuidado && typeof t.detectar === 'function', t.id);
  }
  assert.equal(new Set(TECNICAS.map((t) => t.id)).size, 18);
  assert.match(techniquesTable(), /\| Cena WebGL fixa/);
});

test('referências: dez de produto (sete medidas), nove de vanguarda medidas, Linear nas duas; as faixas de composição seguem só a família produto', () => {
  assert.equal(REFERENCIAS.filter((r) => familiaDe(r) === 'produto').length, 10);
  assert.equal(REFERENCIAS.filter((r) => familiaDe(r) === 'vanguarda' && r.medido).length, 9);
  assert.equal(REFERENCIAS.find((r) => r.id === 'linear').tambem, 'vanguarda');
  assert.deepEqual(FAIXAS.h1Px, [34, 64], 'a vanguarda (h1 de 87 px, uma tela) não entra nas faixas');
  const uso = techniqueUsage();
  assert.ok(uso['fonte-variavel-em-movimento'] >= 8 && uso['texto-dividido'] >= 7 && uso['tema-por-rolagem'] === 1);
  for (const r of REFERENCIAS.filter((x) => x.tecnicas)) for (const id of r.tecnicas) assert.ok(TECNICAS.some((t) => t.id === id), `${r.id}: ${id}`);
});

test('plano: painel com ousadia 1 fica sem WebGL, cursor e letreiro; landing com ousadia 3 ganha uma assinatura e quatro apoios; a semente repete e varia', () => {
  const painel = signaturePlan({ perfil: 'painel', ousadia: 1, semente: 1 });
  assert.equal(painel.assinatura, null);
  assert.ok(painel.apoios.every((a) => !['cena-webgl-fixa', 'cursor-reativo', 'letreiro', 'rolagem-virtual'].includes(a.id)));
  assert.ok(painel.apoios.some((a) => a.id === 'atalhos-de-teclado') || painel.apoios.some((a) => a.id === 'transicao-de-pagina'));
  const landing = signaturePlan({ perfil: 'landing', ousadia: 3, semente: 7 });
  assert.ok(landing.assinatura && landing.assinatura.papel !== 'apoio');
  assert.equal(landing.apoios.length, 4);
  assert.ok(landing.linhas[0].startsWith('- Assinatura do herói'));
  assert.deepEqual(signaturePlan({ perfil: 'landing', ousadia: 3, semente: 7 }).apoios.map((a) => a.id), landing.apoios.map((a) => a.id));
  const ids = new Set(Array.from({ length: 30 }, (_, s) => signaturePlan({ perfil: 'landing', ousadia: 3, semente: s }).assinatura.id));
  assert.ok(ids.size >= 3, `a semente varia a assinatura: ${[...ids]}`);
  assert.ok(eligibleTechniques({ perfil: 'leitura', ousadia: 3 }).every((t) => t.id !== 'tipografia-brutal'));
  const orcado = signaturePlan({ perfil: 'landing', ousadia: 2, semente: 2, orcamentoKb: 50 });
  assert.ok(orcado.pesoKbMax <= 50);
  assert.ok(signaturePlan({ perfil: 'vitrine', ousadia: 3, semente: 42 }).apoios.length === 4);
});

test('plano mantém a assinatura e os apoios que a tela já tem', () => {
  const p = signaturePlan({ perfil: 'landing', ousadia: 3, semente: 3, presentes: ['rive', 'letreiro'] });
  assert.equal(p.assinatura.id, 'rive');
  assert.ok(p.assinaturaMantida);
  assert.ok(p.apoios.some((a) => a.id === 'letreiro'));
  assert.ok(p.linhas[0].includes('já existe'));
  const contido = signaturePlan({ perfil: 'landing', objetivo: 'investigar', ousadia: 1, orcamentoKb: 0, presentes: ['cena-webgl-fixa', 'letreiro'] });
  assert.equal(contido.assinatura.id, 'cena-webgl-fixa');
  assert.ok(contido.apoios.some((a) => a.id === 'letreiro'));
  assert.equal(contido.pesoKbMax, 0);
  assert.doesNotMatch(contido.linhas[0], /three|ogl/i);
});

test('cada objetivo tem uma interação, composição, reserva, referência e prova próprias', () => {
  const planos = OBJETIVOS_CRIATIVOS.map((objetivo) => signaturePlan({ perfil: 'landing', objetivo, ousadia: 3, semente: 7 }));
  assert.equal(new Set(planos.map((p) => p.direcaoCriativa.prova)).size, OBJETIVOS_CRIATIVOS.length);
  for (const { direcaoCriativa: d } of planos) assert.ok(d.gesto && d.composicao && d.reserva && d.url.startsWith('https://'));
  const investigar = planos.find((p) => p.direcaoCriativa.id === 'investigar');
  assert.equal(investigar.assinatura, null);
  assert.deepEqual(investigar.apoios.map((t) => t.id), ['transicao-de-pagina']);
  assert.match(investigar.direcaoCriativa.prova, /período, denominador e fonte/);
  assert.equal(signaturePlan({ perfil: 'painel' }).direcaoCriativa.id, 'operar');
  assert.equal(signaturePlan({ perfil: 'portal' }).direcaoCriativa.id, 'explorar');
});

test('planos por semente respeitam o orçamento total e evitam controles de rolagem concorrentes', () => {
  for (const perfil of PERFIS_ASSINATURA) {
    for (const objetivo of OBJETIVOS_CRIATIVOS) {
      for (const orcamentoKb of [0, 50, 700]) {
        for (let semente = 0; semente < 30; semente++) {
          const p = signaturePlan({ perfil, objetivo, ousadia: 3, semente, orcamentoKb });
          const novas = [p.assinatura, ...p.apoios].filter(Boolean);
          assert.equal(p.pesoKbMax, novas.reduce((kb, t) => kb + t.pesoKb[1], 0));
          assert.ok(p.pesoKbMax <= orcamentoKb);
          assert.ok(!p.apoios.some((t) => t.id === 'preloader-com-progresso'));
          assert.ok(p.apoios.filter((t) => ['rolagem-virtual', 'scroll-snap'].includes(t.id)).length <= 1);
        }
      }
    }
  }
});

test('abertura com progresso exige cena confirmada acima de 2.000 KB e respeita o peso declarado', () => {
  const opcoes = { perfil: 'vitrine', objetivo: 'narrar', ousadia: 3, orcamentoKb: 2600 };
  const ids = { preloader: 'preloader-com-progresso', cena: 'cena-webgl-fixa' };
  const temAbertura = (p) => p.apoios.some((t) => t.id === ids.preloader);
  const planos = (pesoCenaKb, excluir = []) => Array.from({ length: 30 }, (_, semente) => signaturePlan({ ...opcoes, semente, pesoCenaKb, excluir }));
  const pesados = planos(2300).filter(temAbertura);
  assert.ok(pesados.length && pesados.every((p) => p.assinatura?.id === ids.cena && p.pesoKbMax >= 2302));
  assert.ok(!planos(2000).some(temAbertura));
  assert.ok(!planos(2700).some(temAbertura));
  assert.ok(!planos(2300, [ids.cena]).some(temAbertura));
});

test('na tela: os sinais de MEDIR viram técnicas e a comparação lista o que falta pelo uso nas referências', () => {
  const presentes = techniquesOnScreen({ cenaFixa: true, fontesVariaveis: 3, letreiro: true, snap: true, atalhos: 0 }, { maiorFontePx: 88, transform3d: 9, perfil: 'landing' });
  assert.deepEqual(presentes.sort(), ['cena-webgl-fixa', 'fonte-variavel-em-movimento', 'letreiro', 'profundidade-3d-css', 'scroll-snap', 'tipografia-brutal']);
  const c = compareTechniques(presentes, { perfil: 'landing', ousadia: 3 });
  assert.ok(c.temAssinatura && c.assinaturas.includes('cena-webgl-fixa'));
  assert.equal(c.ausentes[0].id, 'texto-dividido');
  assert.ok(c.ausentes.every((a) => a.id !== 'atalhos-de-teclado'), 'atalhos não cabem em landing');
  assert.deepEqual(techniquesOnScreen(null), []);
  assert.ok(techniquesOnScreen({ cenaHeroi: true }, { perfil: 'landing' }).includes('cena-webgl-fixa'), 'canvas no herói conta como cena');
  assert.ok(!techniquesOnScreen({}, { maiorFontePx: 90, perfil: 'leitura' }).includes('tipografia-brutal'), 'em leitura, título grande não é técnica');
});

test('narrativa fixa: um bloco preso da contagem estrita basta; zero (cabeçalho e sumário do portal não contam) não é assinatura', () => {
  assert.ok(techniquesOnScreen({ fixos: 1 }, { perfil: 'leitura' }).includes('narrativa-fixa'));
  assert.ok(!techniquesOnScreen({ fixos: 0 }, { perfil: 'leitura' }).includes('narrativa-fixa'));
  assert.ok(!techniquesOnScreen({ letreiro: false, cursor: false }, { perfil: 'landing' }).some((id) => ['narrativa-fixa', 'letreiro', 'cursor-reativo'].includes(id)));
  const portal = compareTechniques(techniquesOnScreen({ fixos: 0, letreiro: false, fontesVariaveis: 0 }, { perfil: 'leitura' }), { perfil: 'leitura', ousadia: 3 });
  assert.equal(portal.temAssinatura, false, 'o portal de 12/11 (dois sticky de cabeçalho e sumário) não ganha assinatura de graça');
  const narrativa = compareTechniques(techniquesOnScreen({ fixos: 1 }, { perfil: 'leitura' }), { perfil: 'leitura', ousadia: 3 });
  assert.ok(narrativa.temAssinatura && narrativa.assinaturas.includes('narrativa-fixa'));
});

test('a auditoria da tela ganha o eixo assinatura só quando a captura mediu técnicas; sem o bloco, a nota não muda', () => {
  const sem = auditRenderedExuberance(base);
  assert.equal(sem.eixos.assinatura, undefined);
  assert.equal(sem.assinatura.medido, false);
  assert.equal(scoreSignature(base).medido, false);
  const com = auditRenderedExuberance({ ...base, tecnicas: { cenaFixa: true, fontesVariaveis: 2, letreiro: true, snap: true } });
  assert.ok(com.eixos.assinatura >= 0.85, String(com.eixos.assinatura));
  assert.ok(com.assinatura.assinaturas.includes('cena-webgl-fixa'));
  assert.ok(com.pontuacao >= sem.pontuacao - 3, `uma assinatura com apoios quase não mexe na nota (${sem.pontuacao} para ${com.pontuacao})`);
  // A 151 px hero title counts as brutal type; the empty case needs a reading-size title.
  const vazio = auditRenderedExuberance({ ...base, fontesPx: [14, 40, 64], tecnicas: {} });
  assert.equal(vazio.eixos.assinatura, 0);
  assert.ok(vazio.sugestoes.some((s) => s.includes('sem assinatura de movimento')));
  assert.ok(vazio.assinatura.faltam.length >= 3 && vazio.assinatura.faltam[0].usoNasReferencias >= vazio.assinatura.faltam[1].usoNasReferencias);
});

test('wave 4 combina objetivo, perfil e semente na assinatura e nos apoios', () => {
  const a = freeChoices(4, { ousadia: 3, semente: 11, perfil: 'landing' });
  assert.ok(a.escolhas.assinatura && a.escolhas.apoios.length === 4);
  assert.ok(a.linhas.some((l) => l.includes('Assinatura do herói')) && a.linhas.some((l) => l.includes('node src/cli.mjs assinatura')));
  assert.deepEqual(freeChoices(4, { ousadia: 3, semente: 11, perfil: 'landing' }).escolhas, a.escolhas);
  const outra = freeChoices(4, { ousadia: 3, semente: 11, perfil: 'landing', evitar: [a.escolhas] });
  assert.notEqual(outra.escolhas.assinatura, a.escolhas.assinatura);
  assert.notEqual(outra.escolhas.mola, a.escolhas.mola);
  const painel = freeChoices(4, { ousadia: 1, semente: 11, perfil: 'painel' });
  assert.equal(painel.escolhas.assinatura, 'movimento-funcional');
  assert.ok(painel.escolhas.apoios.every((id) => !['cena-webgl-fixa', 'cursor-reativo'].includes(id)));
});

import { tecnicaPorId } from '../../src/algoritmos/fundamentos/assinatura.mjs';

test('tecnicaPorId: devolve a técnica pedida e null para id desconhecido', () => {
  assert.equal(tecnicaPorId('rive').nome, 'Rive com máquina de estados');
  assert.equal(tecnicaPorId('rolagem-virtual').papel, 'apoio');
  assert.equal(tecnicaPorId('nao-existe'), null);
});
