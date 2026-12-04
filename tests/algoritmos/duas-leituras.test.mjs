import { test } from 'node:test';
import assert from 'node:assert/strict';
import { twoReadingsAudit, compareTwoReadings, FAIXAS_DUAS_LEITURAS } from '../../src/algoritmos/index.mjs';

const secao = (id, titulos = 1, corpo = 'Texto que explica a parte em uma frase curta e direta.') => `<section id="${id}">${'<h2>Parte</h2>'.repeat(1)}${'<h3>Detalhe</h3>'.repeat(Math.max(0, titulos - 1))}<p>${corpo}</p></section>`;
const pagina = ({ secoes = 6, titulosPorSecao = 2, cabeca = '', heroi = '', extra = '', menu = 5 } = {}) => `<!doctype html><html lang="pt-BR"><head><title>t</title>${cabeca}</head><body>
<header><nav>${'<a href="#x">Link</a>'.repeat(menu)}</nav></header>
<main>
<section id="inicio"><h1>Uma colega de marketing para o seu time</h1><p>${'Ela lê os números, pergunta a quem sabe e guarda a resposta. '.repeat(6)}</p>${heroi}</section>
${Array.from({ length: secoes - 1 }, (_, i) => secao(`s${i}`, titulosPorSecao)).join('\n')}
${extra}
</main></body></html>`;
const PAR = '<link rel="alternate" type="text/markdown" href="/p/motor.md"><link rel="alternate" type="application/json" href="/p/motor.json">';
const LINK = '<section id="agentes"><h2>Arquivos</h2><a href="/p/motor.md">motor.md</a></section>';

test('tela curta com o par de arquivos declarado e citado fica pronta, sem aviso', () => {
  const r = twoReadingsAudit(pagina({ cabeca: PAR, extra: LINK, heroi: '<a class="btn btn-cheio" href="#a">Conversar</a><a class="btn" href="#b">Ligar</a>' }));
  assert.equal(r.pronto, true, JSON.stringify([r.tela, r.arquivo]));
  assert.equal(r.medidas.secoes, 7);
  assert.equal(r.medidas.primeiraTela.titulo, 'Uma colega de marketing para o seu time');
  assert.equal(r.medidas.primeiraTela.acoes, 2);
  assert.deepEqual(r.medidas.arquivos, { markdown: '/p/motor.md', json: '/p/motor.json', linkVisivel: true });
});

test('página-muro, títulos demais e menu longo viram avisos do lado da tela', () => {
  const r = twoReadingsAudit(pagina({ secoes: 18, titulosPorSecao: 8, menu: 9, cabeca: PAR, extra: LINK }));
  const ids = r.tela.map((a) => a.id);
  assert.ok(ids.includes('pagina-muro'));
  assert.ok(ids.includes('titulos-demais'));
  assert.ok(ids.includes('menu-longo'));
  assert.equal(r.arquivo.length, 0);
  assert.equal(r.pronto, false);
});

test('seção dentro de seção pertence à de fora, e título em bloco recolhido é contado', () => {
  const aninhada = '<section id="mapa"><h2>Mapa</h2><section><h3>Grupo A</h3></section><section><h3>Grupo B</h3></section></section>';
  const recolhido = '<section id="mais"><h2>Histórico</h2><details><summary>Ver</summary><h3>Retrato de 17/11</h3><h3>Retrato de 21/11</h3></details></section>';
  const r = twoReadingsAudit(pagina({ secoes: 3, extra: aninhada + recolhido, cabeca: PAR }));
  assert.equal(r.medidas.secoes, 5);
  assert.equal(r.medidas.recolhidos, 1);
  assert.equal(r.medidas.titulosEmRecolhidos, 2);
});

test('sem o par de arquivos, o aviso é do lado do arquivo; com o par e sem link na página, pede o link', () => {
  const sem = twoReadingsAudit(pagina());
  assert.deepEqual(sem.arquivo.map((a) => a.id), ['sem-arquivo']);
  const semLink = twoReadingsAudit(pagina({ cabeca: PAR }));
  assert.deepEqual(semLink.arquivo.map((a) => a.id), ['sem-link-visivel']);
  const soMarkdown = twoReadingsAudit(pagina({ cabeca: '<link rel="alternate" type="text/markdown" href="/p/a.md">', extra: LINK }));
  assert.deepEqual(soMarkdown.arquivo.map((a) => a.id), ['sem-json']);
});

test('casca vazia montada por script e primeira tela com ações demais são apontadas', () => {
  const casca = twoReadingsAudit('<html><head></head><body><main><div id="app"></div><script>montar()</script></main></body></html>');
  assert.ok(casca.tela.some((a) => a.id === 'casca-vazia'));
  assert.ok(casca.tela.some((a) => a.id === 'sem-titulo'));
  const botoes = '<a class="btn" href="#1">A</a><a class="btn" href="#2">B</a><button class="cta-forte">C</button><a class="hero-button" href="#4">D</a>';
  const r = twoReadingsAudit(pagina({ heroi: botoes, cabeca: PAR, extra: LINK }));
  assert.equal(r.medidas.primeiraTela.acoes, 4);
  assert.ok(r.tela.some((a) => a.id === 'acoes-concorrendo' && a.limite === FAIXAS_DUAS_LEITURAS.acoesNaPrimeiraTela));
});

test('número de exemplo dentro de script, estilo e svg não entra na conta de texto nem de títulos', () => {
  const r = twoReadingsAudit(pagina({ extra: '<script type="application/json">{"h":"<h2>falso</h2>"}</script><svg><text>12</text></svg><!-- <h2>comentado</h2> -->', cabeca: PAR }));
  assert.equal(r.medidas.titulos, 1 + 5 * 2);
});

test('comparação diz se a profundidade foi guardada ou só cortada', () => {
  const antes = twoReadingsAudit(pagina({ secoes: 18, titulosPorSecao: 6 }));
  const cortada = twoReadingsAudit(pagina({ secoes: 8, titulosPorSecao: 2 }));
  const guardada = twoReadingsAudit(pagina({ secoes: 8, titulosPorSecao: 2, cabeca: PAR, extra: LINK }));
  assert.equal(compareTwoReadings(antes, cortada).veredito, 'cortou-sem-guardar');
  const r = compareTwoReadings(antes, guardada);
  assert.equal(r.veredito, 'pronta');
  assert.equal(r.profundidadeGuardada, true);
  assert.ok(r.comparacao.secoes.variacao < 0 && r.comparacao.titulos.variacao < 0);
});
