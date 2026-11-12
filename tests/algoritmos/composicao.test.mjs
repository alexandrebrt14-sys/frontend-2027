// Composition axis of the rendered audit, calibrated by the references, plus the type pairing,
// the reading display scale and the bento markup contract.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REFERENCIAS, FAIXAS, faixasDeReferencia, compareWithReferences, familiaDe } from '../../src/algoritmos/qualidade/referencias.mjs';
import { auditRenderedExuberance, scoreComposition, pageProfile } from '../../src/algoritmos/qualidade/tela.mjs';
import { displayScale, fontPairing, FONTES_DISPLAY } from '../../src/algoritmos/fundamentos/tipografia.mjs';
import { bentoLayout, bentoCss, bentoHtml } from '../../src/algoritmos/layout/bento.mjs';

const cores = [{ cor: 'rgb(255,0,128)', area: 40 }, { cor: 'rgb(0,200,255)', area: 30 }, { cor: 'rgb(255,200,0)', area: 20 }, { cor: 'rgb(10,10,20)', area: 60 }];
const limpa = { sobrepostos: 0, titulos: 12, titulosLongos: 1, paragrafos: 40, justificados: 40, hifenizados: 40, medidaMedianaPx: 620, paragrafoPx: 17, fonteDeSistema: false, familiaTitulo: 'Newsreader Variable', familiaTexto: 'Inter Variable', textoCortado: 0, blocosRolando: 1, secoes: 10, palavras: 3200, midiaVisivel: 6, contrasteBaixo: 0 };
// The published page of 12/11/2026, as the capture saw it.
const muro = { sobrepostos: 28, titulos: 24, titulosLongos: 24, paragrafos: 104, justificados: 104, hifenizados: 104, medidaMedianaPx: 699, paragrafoPx: 18, fonteDeSistema: true, familiaTitulo: 'Segoe UI', familiaTexto: 'Segoe UI', textoCortado: 1, blocosRolando: 5, secoes: 24, palavras: 10236, midiaVisivel: 0, contrasteBaixo: 2 };
const base = { largura: 1440, cores, fontesPx: [14, 76, 151], sombras: 6, vidros: 2, transform3d: 1, animacoes: 5, scrollTimeline: true, canvas: 1, webgl: 0, numerosVisiveis: 40, fps: 60 };

test('faixas saem das sete referências medidas e deixam de fora os rótulos de seção', () => {
  assert.equal(REFERENCIAS.filter((r) => r.medido && familiaDe(r) === 'produto').length, 7);
  assert.deepEqual(FAIXAS.h1Px, [34, 64]);
  assert.deepEqual(FAIXAS.h2Px, [28, 70]);
  assert.deepEqual(FAIXAS.pPx, [12, 21]);
  assert.deepEqual(FAIXAS.pMedidaPx, [387, 700]);
  assert.deepEqual(FAIXAS.secoes, [5, 15]);
  assert.equal(FAIXAS.tabelasMax, 0);
  assert.equal(faixasDeReferencia(REFERENCIAS.slice(0, 2)).secoes[1], 15);
  const c = compareWithReferences({ h1Px: 151, h2Px: 76, pPx: 18, pMedidaPx: 699, alturaPx: 60224, secoes: 24, tabelas: 20, midia: 1, fonteDeSistema: true });
  assert.deepEqual([c.h1Px, c.h2Px, c.pPx, c.alturaPx, c.secoes, c.tabelas, c.midia, c.fonteDeSistema], ['acima', 'acima', 'dentro', 'acima', 'acima', 'acima', 'abaixo', 'acima']);
});

test('navegação medida entra como eixo e devolve o que falta', () => {
  const nav = { botoes: 10, botoesPequenos: 3, rotulosGenericos: 2, botoesSemEstado: 4, ctasHeroi: 0, menuFixo: true, sumario: false, scrollSpy: false, progresso: false, voltarTopo: false, breadcrumb: true, buscaOuComandos: true, ancoras: 0, linksQuebrados: 1, transicaoDePagina: false, largura: 1440 };
  const r = auditRenderedExuberance({ ...base, navegacao: nav });
  assert.ok(r.eixos.navegacao < 0.6, String(r.eixos.navegacao));
  assert.equal(r.navegacao.medido, true);
  assert.ok(r.navegacao.faltam.length >= 3);
  assert.equal(auditRenderedExuberance(base).navegacao.medido, false);
});

test('perfil: texto longo ou muitas seções é leitura; peça curta é herói', () => {
  assert.equal(pageProfile({ composicao: limpa }), 'leitura');
  assert.equal(pageProfile({ composicao: { ...limpa, palavras: 400, secoes: 5 } }), 'heroi');
  assert.equal(pageProfile({ alturaPagina: 25000 }), 'leitura');
  assert.equal(pageProfile({}), 'heroi');
});

test('composição limpa vale quase 1; a página-muro de 12/11 cai para menos de 0,2 com os problemas nomeados', () => {
  const ok = scoreComposition({ composicao: limpa, alturaPagina: 9000 });
  assert.ok(ok.pontos >= 0.95, String(ok.pontos));
  assert.equal(ok.problemas.length, 0);
  const ruim = scoreComposition({ composicao: muro, alturaPagina: 60224 });
  assert.ok(ruim.pontos < 0.2, String(ruim.pontos));
  assert.ok(scoreComposition({ composicao: { ...limpa, justificados: 0 }, alturaPagina: 9000 }).problemas.some((p) => p.includes('sem justificar')), 'parágrafo sem justificar é problema (regra do dono)');
  for (const trecho of ['sobrepostos', 'passam de 2 linhas', 'fonte de sistema', 'mil px', 'seções', 'nenhuma imagem']) assert.ok(ruim.problemas.some((p) => p.includes(trecho)), trecho);
  assert.equal(scoreComposition({}).medido, false);
});

test('a auditoria da tela com composição: a página de 12/11 cai de potente para menos de 50; uma página limpa de leitura passa de 80', () => {
  const antes = auditRenderedExuberance(base, { perfil: 'heroi' });
  const publicada = auditRenderedExuberance({ ...base, alturaPagina: 60224, composicao: muro });
  assert.equal(publicada.perfil, 'leitura');
  assert.ok(antes.pontuacao >= 70, `sem composição a nota era ${antes.pontuacao}`);
  assert.ok(publicada.pontuacao < 50, `com composição a nota é ${publicada.pontuacao}`);
  assert.ok(publicada.problemas.length >= 6);
  assert.ok(publicada.sugestoes.some((s) => s.includes('composição')));
  const limpaLeitura = auditRenderedExuberance({ ...base, fontesPx: [14, 17, 40, 64], alturaPagina: 9000, composicao: limpa });
  assert.ok(limpaLeitura.pontuacao >= 80, `página limpa: ${limpaLeitura.pontuacao}`);
  assert.equal(limpaLeitura.eixos.escala, 1, 'em leitura, 64 px é escala cheia');
  const grandeDemais = auditRenderedExuberance({ ...base, fontesPx: [14, 151], alturaPagina: 9000, composicao: limpa });
  assert.ok(grandeDemais.eixos.escala <= 0.5, 'em leitura, 151 px perde metade da escala');
});

test('escala no celular: em 390 px o título de leitura mira 40 px e o herói 72 px, em vez das faixas de 1440 px', () => {
  const movel = { ...base, largura: 390, fontesPx: [14, 17, 36], alturaPagina: 9000, composicao: limpa };
  const leitura390 = auditRenderedExuberance(movel);
  assert.equal(leitura390.perfil, 'leitura');
  assert.equal(leitura390.eixos.escala, 0.9, 'título de 36 px em 390 px vale 36/40');
  assert.equal(auditRenderedExuberance({ ...movel, fontesPx: [14, 17, 40] }).eixos.escala, 1, '40 px é escala cheia no celular');
  assert.equal(auditRenderedExuberance({ ...movel, largura: 1440 }).eixos.escala, 0.56, 'em 1440 px os mesmos 36 px seguem 36/64');
  assert.ok(!leitura390.sugestoes.some((s) => s.includes('título principal')), 'sem sugestão de escala quando o título cabe no celular');
  const curto = auditRenderedExuberance({ ...movel, fontesPx: [14, 17, 18] });
  assert.ok(curto.sugestoes.some((s) => s.includes('36 a 40 px em 390 px')), curto.sugestoes.join(' | '));
  const heroi390 = auditRenderedExuberance({ ...base, largura: 390, fontesPx: [14, 72] }, { perfil: 'heroi' });
  assert.equal(heroi390.eixos.escala, 1, 'herói de 72 px em 390 px é escala cheia');
  assert.equal(auditRenderedExuberance({ ...base, largura: 1440, fontesPx: [14, 72] }, { perfil: 'heroi' }).eixos.escala, 0.64, 'em 1440 px, 72 px seguem 72/120 (a razão 72/14 dá 0,64)');
});

test('texto pequeno: dentro do main é problema e custa 5 pontos; no cabeçalho ou rodapé do host vira aviso sem custo', () => {
  const limpo = auditRenderedExuberance({ ...base, alturaPagina: 9000, composicao: limpa, textoMenorPx: 14 });
  const host = auditRenderedExuberance({ ...base, alturaPagina: 9000, composicao: limpa, textoMenorPx: 14, textoMenorPxFora: 9.6 });
  assert.deepEqual(limpo.avisos, []);
  assert.deepEqual(host.avisos, ['cabeçalho ou rodapé do host com texto de 9.6 px: fora do alcance da página']);
  assert.equal(host.pontuacao, limpo.pontuacao, 'o aviso não reduz a nota');
  assert.ok(!host.problemas.some((p) => p.includes('texto de')), 'o texto do host não entra em problemas');
  const pagina = auditRenderedExuberance({ ...base, alturaPagina: 9000, composicao: limpa, textoMenorPx: 10, textoMenorPxFora: 9.6 });
  assert.ok(pagina.problemas.some((p) => p === 'texto de 10 px na tela: suba para 12 px ou mais'));
  assert.equal(pagina.pontuacao, limpo.pontuacao - 5);
  assert.equal(auditRenderedExuberance({ ...base, textoMenorPxFora: 14 }).avisos.length, 0, 'texto do host com 12 px ou mais não gera aviso');
});

test('escala display de leitura: título até 96 px, nenhum outro passo acima de 48 px, coluna limita o herói', () => {
  const leitura = displayScale({ tipo: 'leitura' });
  const hero = leitura.find((e) => e.nome === 'hero');
  assert.ok(hero.maxPx <= 96 && hero.maxPx >= 48, String(hero.maxPx));
  assert.ok(leitura.filter((e) => e.nome !== 'hero').every((e) => e.maxPx <= 48));
  assert.ok(leitura.every((e) => e.minPx <= e.maxPx));
  assert.equal(displayScale({ tipo: 'leitura', coluna: 320 }).find((e) => e.nome === 'hero').maxPx, 80);
  const heroi = displayScale({ hero: 152 });
  assert.equal(heroi.find((e) => e.nome === 'hero').maxPx, 168, 'o tipo herói mantém o comportamento antigo');
});

test('par de fontes: nunca só sistema, Inter nunca sozinha, o host ganha quando já tem a família', () => {
  assert.ok(FONTES_DISPLAY.length >= 8);
  const editorial = fontPairing({ tom: 'editorial', ousadia: 2, disponiveis: ['Inter', 'Newsreader'] });
  assert.equal(editorial.display, 'Newsreader Variable');
  assert.equal(editorial.texto, 'Inter Variable');
  assert.deepEqual(editorial.carregar, ['@fontsource-variable/jetbrains-mono']);
  assert.match(editorial.css, /--fonte-display: "Newsreader Variable"/);
  const tec = fontPairing({ tom: 'tecnologico', ousadia: 3 });
  assert.notEqual(tec.display, tec.texto);
  assert.ok(tec.carregar.length >= 2);
  const calmo = fontPairing({ tom: 'tecnologico', ousadia: 1 });
  assert.ok(['Geist', 'Inter Variable'].includes(calmo.display));
});

test('bentoHtml honra o contrato do bentoCss: todo data-id do CSS existe na marcação, em ordem de leitura', () => {
  const layout = bentoLayout([{ id: 'nota', peso: 3 }, { id: 'areas', peso: 2 }, { id: 'waves', peso: 2 }]);
  const css = bentoCss(layout, { seletor: '.fe-bento' });
  const html = bentoHtml(layout, (p) => `<strong>${p.id}</strong>`, { classe: 'fe-bento' });
  for (const id of [...css.matchAll(/\[data-id="([^"]+)"\]/g)].map((m) => m[1])) assert.ok(html.includes(`data-id="${id}"`), id);
  assert.ok(html.startsWith('<ul class="fe-bento">'));
  assert.ok(!/grid-area:/.test(html));
});
