// A visual element in every section (owner's rule, 12/11/2026): type by content, variety between
// neighbours, a dense panel on reading and portal pages, and the coverage measured on screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TIPOS_VISUAIS, visualForSection, visualPlan, scoreVisualCoverage } from '../../src/algoritmos/dados/visuais.mjs';
import { scoreComposition } from '../../src/algoritmos/qualidade/tela.mjs';

test('o tipo sai do conteúdo: números, passos, camadas, datas, antes e depois e listas', () => {
  assert.equal(visualForSection({ titulo: 'Resultados', texto: '12 mil leads, 3,4 de conversão, 18 ms, 40 KB, 6 canais, 2 regiões, 9 campanhas' }).tipo, 'painel-denso');
  assert.equal(visualForSection({ titulo: 'Como funciona', texto: 'primeiro o diagnóstico, em seguida as etapas, por fim a publicação' }).tipo, 'fluxo');
  assert.equal(visualForSection({ titulo: 'Arquitetura', texto: 'camadas, módulos e domínios do sistema' }).tipo, 'diagrama');
  assert.equal(visualForSection({ titulo: 'Histórico', texto: 'lançado em março de 2024, revisto em 2025 e em novembro de 2026' }).tipo, 'linha-do-tempo');
  assert.equal(visualForSection({ titulo: 'Antes e depois', texto: 'a versão 1 caiu, a versão 2 melhorou' }).tipo, 'comparacao');
  assert.equal(visualForSection({ titulo: 'Recursos', texto: 'o que vem no plano', itens: 6 }).tipo, 'icones');
  for (const t of Object.values(TIPOS_VISUAIS)) assert.ok(t.nome && t.faz && t.funcoes.length && t.tecnica);
});

test('o plano cobre todas as seções, não repete o tipo em vizinhas e põe um painel denso em portal', () => {
  const secoes = [
    { id: 'heroi', titulo: 'Produto', texto: '93 decisões, 356 funções, 9 skills, 44 guias' },
    { id: 'a', titulo: 'Recursos', texto: 'lista', itens: 5 },
    { id: 'b', titulo: 'Mais recursos', texto: 'outra lista', itens: 5 },
    { id: 'c', titulo: 'Como funciona', texto: 'passo a passo, etapas, em seguida' },
    { id: 'd', titulo: 'Camadas', texto: 'arquitetura e módulos' },
    { id: 'e', titulo: 'Fontes', texto: 'cursos e guias', itens: 4 },
  ];
  const p = visualPlan({ secoes, perfil: 'portal', ousadia: 2 });
  assert.equal(p.plano.length, secoes.length);
  assert.equal(p.cobertura, 1);
  for (let i = 1; i < p.plano.length; i++) assert.notEqual(p.plano[i].tipo, p.plano[i - 1].tipo, `${p.plano[i].secao} repete ${p.plano[i].tipo}`);
  assert.ok(p.plano.some((x) => x.tipo === 'painel-denso'), 'portal pede ao menos um painel denso');
  assert.ok(p.linhas[0].includes('cada uma das 6 seções'));
  assert.ok(p.plano.every((x) => x.funcoes.length >= 1));
  assert.deepEqual(visualPlan({ secoes: ['x', 'y'] }).plano.map((x) => x.secao), ['x', 'y']);
});

test('a cobertura medida vira problema na composição quando falta visual em seções', () => {
  assert.equal(scoreVisualCoverage({}).medido, false);
  const cheia = scoreVisualCoverage({ secoes: 10, secoesComVisual: 10, icones: 30, graficos: 4 });
  assert.equal(cheia.pontos, 1);
  assert.equal(cheia.problemas.length, 0);
  const pobre = scoreVisualCoverage({ secoes: 12, secoesComVisual: 4, icones: 3, graficos: 0 });
  assert.ok(pobre.pontos < 0.3);
  assert.equal(pobre.problemas.length, 3);
  const base = { sobrepostos: 0, titulos: 12, titulosLongos: 0, paragrafos: 40, justificados: 40, hifenizados: 40, medidaMedianaPx: 620, paragrafoPx: 17, fonteDeSistema: false, textoCortado: 0, blocosRolando: 0, secoes: 12, palavras: 3200, midiaVisivel: 8, contrasteBaixo: 0 };
  const sem = scoreComposition({ composicao: base, alturaPagina: 9000 });
  const com = scoreComposition({ composicao: { ...base, secoesComVisual: 4, icones: 3, graficos: 0 }, alturaPagina: 9000 });
  assert.ok(com.pontos < sem.pontos);
  assert.ok(com.problemas.some((x) => x.includes('seções sem elemento visual')));
  const ok = scoreComposition({ composicao: { ...base, secoesComVisual: 12, icones: 40, graficos: 4 }, alturaPagina: 9000 });
  assert.equal(ok.problemas.length, 0);
});
