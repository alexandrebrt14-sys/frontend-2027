import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MEGA_MENU_ATRASO_MS,
  batchSize,
  bentoCss,
  bentoLayout,
  bezierToLinear,
  commandScore,
  commandSearch,
  cubicBezier,
  densityScore,
  durationCheck,
  navForm,
  readingMinutes,
  scrollSpyPick,
  tableStrategy,
  tourCheck,
  validateUrlState,
} from '../../src/algoritmos/index.mjs';
import {
  buttonElement, iconForHeight, TAMANHOS_BOTAO, target24Check, touchArea, hierarchyCheck, ESTADOS_BOTAO,
  auditButtonMarkup, submitMachine, labelCheck, emailButtonHtml, ATRASOS_DICA_MS,
} from '../../src/algoritmos/index.mjs';
test('bento denso coloca a prioridade no topo esquerdo e mede densidade', () => {
  const itens = [
    { id: 'receita', tipo: 'kpi-hero', prioridade: 10 },
    ...Array.from({ length: 8 }, (_, i) => ({ id: `k${i}`, tipo: 'kpi-sparkline', prioridade: 5 })),
    { id: 'serie', tipo: 'grafico-largo', prioridade: 8 },
    { id: 'mapa', tipo: 'mapa', prioridade: 3 },
  ];
  const layout = bentoLayout(itens);
  assert.deepEqual([layout.posicoes[0].coluna, layout.posicoes[0].linha], [1, 1]);
  assert.ok(layout.preenchimento > 0.7, `preenchimento ${layout.preenchimento}`);
  assert.match(bentoCss(layout), /grid-template-columns: repeat\(12/);
  assert.ok(['denso', 'denso-maximo'].includes(densityScore(layout).nivel), densityScore(layout).nivel);
  assert.equal(bentoLayout(itens, { larguraTela: 390 }).colunas, 4);
});

test('navegação: forma pelo volume, lote, paleta de comandos e URL', () => {
  assert.equal(navForm(6).forma, 'barra-de-links');
  assert.equal(navForm(4, { celular: true }).forma, 'barra-inferior');
  assert.equal(navForm(80).forma, 'mega-menu-com-paleta');
  assert.deepEqual(batchSize({ celular: true }), { min: 15, max: 30 });
  assert.equal(MEGA_MENU_ATRASO_MS.min, 300);
  assert.equal(commandScore('graf', 'Gráficos'), 3);
  assert.equal(commandScore('fico', 'Gráficos'), 2);
  assert.equal(commandScore('gfc', 'Gráficos'), 1);
  assert.equal(commandScore('xyz', 'Gráficos'), 0);
  assert.deepEqual(commandSearch('grafi', ['Diagramas', 'Guia de grafite', 'Gráficos']), ['Guia de grafite', 'Gráficos']);
  assert.equal(commandSearch('', [], { recentes: [1, 2, 3, 4, 5, 6] }).length, 5);
  assert.deepEqual(validateUrlState('ordem=xy&pagina=150&busca=abc'), { ordem: 'az', pagina: 99, busca: 'abc', substituirUrl: true });
  assert.equal(validateUrlState('ordem=za&pagina=3').substituirUrl, false);
});

test('navegação: tabela longa, leitura, scroll-spy, tour e curva', () => {
  assert.equal(tableStrategy({ linhas: 500, larguraTela: 390 }).forma, 'cartoes');
  assert.equal(tableStrategy({ linhas: 200 }).linhasVisiveis, 12);
  assert.equal(readingMinutes('palavra '.repeat(450)), 3);
  assert.deepEqual(scrollSpyPick({ a: 0.2, b: 0.7, c: 0.1 }), { secao: 'b', rotulo: '2 de 3' });
  assert.equal(tourCheck(3, 20).ok, true);
  assert.equal(tourCheck(5, 40).sugestoes.length, 2);
  const f = cubicBezier(0.16, 1, 0.3, 1);
  assert.ok(Math.abs(f(0)) < 1e-6 && Math.abs(f(1) - 1) < 1e-6);
  assert.equal(bezierToLinear(0.34, 1.56, 0.64, 1).ultrapassa, true);
  assert.equal(bezierToLinear(0.16, 1, 0.3, 1).ultrapassa, false);
  assert.match(bezierToLinear(0.16, 1, 0.3, 1).css, /^linear\(0, /);
  assert.equal(durationCheck(1200), 'lenta-demais');
});

test('botão: elemento pela situação, tamanhos e ícone por altura', () => {
  assert.equal(buttonElement({ navega: true }).elemento, 'a');
  assert.equal(buttonElement({ alteraDados: true }).elemento, 'form');
  assert.match(buttonElement({ abreDialogo: true }).atributos, /commandfor/);
  assert.equal(TAMANHOS_BOTAO.padrao, 44);
  assert.deepEqual([iconForHeight(32), iconForHeight(44), iconForHeight(64)], [16, 20, 24]);
  assert.equal(touchArea(32).vaoMinimoPx, 12);
  assert.equal(ATRASOS_DICA_MS.mostrar, 350);
});

test('botão: círculo de 24 px, hierarquia e varredura do HTML', () => {
  assert.equal(target24Check([{ id: 'a', x: 0, y: 0, largura: 16, altura: 16 }, { id: 'b', x: 20, y: 0, largura: 16, altura: 16 }]).ok, false);
  assert.equal(target24Check([{ id: 'a', x: 0, y: 0, largura: 16, altura: 16 }, { id: 'b', x: 40, y: 0, largura: 16, altura: 16 }]).ok, true);
  assert.equal(target24Check([{ id: 'a', x: 0, y: 0, largura: 16, altura: 16, emTexto: true }, { id: 'b', x: 18, y: 0, largura: 16, altura: 16, emTexto: true }]).ok, true);
  assert.equal(hierarchyCheck({ rodape: ['primario', 'primario'] }).ok, false);
  assert.equal(hierarchyCheck({ topo: ['primario', 'secundario'] }).ok, true);
  assert.equal(ESTADOS_BOTAO.length, 10);
  const r = auditButtonMarkup('<form><button>Ir</button></form><a href="#">x</a><div onclick="f()">y</div>');
  assert.equal(r.sugestoes.length, 3);
});

test('botão: envio sem clique duplo, rótulo e e-mail com VML', () => {
  assert.deepEqual(submitMachine('repouso', 'clicar').estado, 'enviando');
  assert.equal(submitMachine('repouso', 'clicar').novaChave, true);
  assert.equal(submitMachine('enviando', 'clicar').ignorado, true);
  assert.equal(submitMachine('enviando', 'ok').estado, 'sucesso');
  assert.equal(labelCheck('Clique aqui').ok, false);
  assert.equal(labelCheck('Baixar o relatório').ok, true);
  assert.ok(labelCheck('Excluir contatos', { destrutivo: true }).sugestoes.some((s) => s.includes('quanto')));
  const html = emailButtonHtml({ texto: 'Ver planos', href: 'https://exemplo.com', altura: 60 });
  assert.match(html, /v:roundrect/);
  assert.match(html, /arcsize="21%"/);
  assert.match(html, /height:48px/);
});

import {
  OFERTAS, CONSCIENCIA, TRIGGERS, BENCHMARKS_2026,
  landingAnatomy, heroSpec, ctaPlan, persuasionLayer, socialProofPlan, formPlan, pricingTable,
  exitAndTiming, geoReadiness, postConversion, conversionAudit, benchmarkSetor,
} from '../../src/algoritmos/layout/conversao.mjs';
import { vividPalette } from '../../src/algoritmos/fundamentos/paleta.mjs';

test('conversão: anatomia por oferta, consciência e canal', () => {
  for (const o of OFERTAS) {
    const a = landingAnatomy({ oferta: o });
    assert.equal(a.secoes[0].id, 'heroi');
    assert.ok(a.secoes.every((s) => s.precisa.length > 0));
    assert.ok(a.ctas.quantidade >= 2);
  }
  assert.equal(landingAnatomy({ oferta: 'lead-magnet' }).ctas.botaoFixoNoCelular, false);
  assert.equal(landingAnatomy({ oferta: 'ecommerce' }).ctas.botaoFixoNoCelular, true);
  assert.equal(landingAnatomy({ oferta: 'servico', consciencia: 'problema' }).secoes[1].id, 'problema');
  assert.equal(landingAnatomy({ oferta: 'trial-saas', consciencia: 'mais-consciente' }).secoes[1].id, 'condicoes-trial');
  assert.equal(Object.keys(CONSCIENCIA).length, 5);
  assert.throws(() => landingAnatomy({ oferta: 'xyz' }));
  assert.ok(landingAnatomy({ canal: 'whatsapp' }).ctas.cta2 === 'whatsapp');
});

test('conversão: herói, CTAs e cor por contraste com a paleta', () => {
  const h = heroSpec({ oferta: 'curso' });
  assert.deepEqual(h.ordem.slice(0, 3).map((x) => x.id), ['headline', 'subheadline', 'cta-primario']);
  assert.match(h.ordem[0].texto, /headlineVariants/);
  const paleta = vividPalette({ matiz: 285, fundo: 'escuro' });
  const c = ctaPlan({ paginaAltura: 6000, oferta: 'trial-saas', paleta });
  assert.ok(c.quantidade >= 3 && c.posicoes[0].yPx < 300);
  assert.ok(c.cor.razaoComSuperficie > 1);
  assert.equal(c.botaoFixoCelular.ativo, true);
  assert.equal(ctaPlan({ oferta: 'lead-magnet' }).botaoFixoCelular.ativo, false);
});

test('conversão: gatilhos, prova, formulário e preços', () => {
  assert.ok(TRIGGERS.length >= 15 && TRIGGERS.length <= 20);
  assert.ok(TRIGGERS.every((t) => t.componente && t.texto && t.evidencia.fonte && t.limite));
  assert.equal(new Set(TRIGGERS.map((t) => t.id)).size, TRIGGERS.length);
  const p = persuasionLayer({ oferta: 'ecommerce', gatilhos: ['escassez', 'urgencia', 'x'] });
  assert.equal(p.gatilhos.length, 2);
  assert.ok(p.sugestoes.length >= 2);
  assert.ok(socialProofPlan({ provas: ['ugc'] }).faltam.length >= 2);
  const f = formPlan({ campos: 9, oferta: 'servico' });
  assert.equal(f.modo, 'passos');
  assert.equal(f.passos, 3);
  assert.equal(formPlan({ campos: 1, oferta: 'lead-magnet' }).modo, 'inline');
  const t = pricingTable({ planos: [{ nome: 'Pro', preco: 59 }, { nome: 'Base', preco: 29 }, { nome: 'Max', preco: 99, anual: 990 }] });
  assert.equal(t.cartoes.filter((x) => x.destaque).length, 1);
  assert.match(t.cartoes[1].incremental, /30,00/);
  assert.equal(t.cartoes[2].economiaAnualPct, 17);
});

test('conversão: tempo, GEO, pós-conversão e benchmarks', () => {
  assert.equal(exitAndTiming().popupSaida.frequencia.includes('uma exibição por sessão'), true);
  const g = geoReadiness({ faq: 5, schema: ['FAQPage'] });
  assert.ok(g.faltando.some((x) => x.item === 'respostaDiretaNoTopo'));
  assert.ok(geoReadiness({}).pontuacao === 0);
  assert.match(postConversion({ oferta: 'ecommerce' }).pagina.primeiroBloco, /Pedido/);
  assert.equal(BENCHMARKS_2026.landingPages.setores.todos, 6.6);
  assert.equal(benchmarkSetor('educacao').googleAdsBuscaPct[2026], 13.14);
  assert.equal(benchmarkSetor('inexistente'), null);
});

test('conversão: auditoria por descrição e pela inspeção do site', () => {
  const boa = conversionAudit({
    oferta: 'trial-saas', secoes: ['heroi', 'prova', 'oferta', 'objecoes', 'faq', 'cta-final'], palavras: 500,
    ctas: [{ posicao: 'heroi', rotulo: 'Iniciar teste grátis', primario: true }, { rotulo: 'Começar agora', primario: true }, { rotulo: 'Criar conta grátis' }],
    provas: ['logos', 'depoimento'], formulario: { campos: 2 }, faq: 5, microcopySobCta: true,
    velocidade: { lcpMs: 2000, inpMs: 150, cls: 0.05 }, geo: { respostaDiretaNoTopo: true, faq: 5, schema: ['FAQPage'], dadosEmHtml: true },
  });
  assert.ok(boa.pontuacao >= 80);
  for (const e of ['estrutura', 'cta', 'prova', 'oferta', 'objecoes', 'velocidade', 'geo']) assert.ok(boa.eixos[e].pontos >= 0 && boa.eixos[e].pontos <= 100);
  const ruim = conversionAudit({ secoes: ['heroi'], ctas: [{ rotulo: 'Clique aqui' }], provas: [], velocidade: { lcpMs: 6000 } });
  assert.ok(ruim.pontuacao < boa.pontuacao);
  assert.ok(ruim.sugestoes.some((s) => s.eixo === 'cta'));
  const insp = conversionAudit({ url: 'https://x', estrutura: { botoes: 4, formularios: 1, campos: 3, secoes: 6, videos: 1, imagens: 5, imagensModernas: 5 }, desempenho: { lcpMs: 2300, cls: 0.02, bytes: 900000 } });
  assert.equal(insp.origem, 'inspecionar');
  assert.equal(insp.eixos.geo.semDados, true);
  assert.equal(conversionAudit().pontuacao >= 0, true);
});
