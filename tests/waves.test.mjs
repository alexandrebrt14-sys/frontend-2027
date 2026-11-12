// Wave planner: reads intent and scope, keeps focused requests narrow and fits each wave in the window.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { readContext, planWaves, wavesToMarkdown, stemsOf } from '../src/waves.mjs';
import { auditRenderedExuberance, combineAudits, chromaOf } from '../src/algoritmos/qualidade/index.mjs';

test('lê intenção, escopo pelo primeiro substantivo, arquivos e pressa', () => {
  assert.deepEqual(
    { ...readContext('landing de lançamento com painel de métricas'), arquivos: undefined },
    { intencao: 'criar', escopo: 'pagina', arquivos: undefined, stack: [], enxuto: false },
  );
  assert.equal(readContext('painel de vendas com landing').escopo, 'produto');
  const c = readContext('ajustar os botões em src/Header.tsx, só isso');
  assert.equal(c.intencao, 'ajustar');
  assert.deepEqual(c.arquivos, ['src/Header.tsx']);
  assert.equal(c.enxuto, true);
  assert.equal(readContext('auditar index.html').intencao, 'auditar');
  assert.equal(readContext('refazer a home do zero').intencao, 'refazer');
  assert.deepEqual(stemsOf('botões e botão'), ['bot']);
});

test('lê a stack que já existe no package.json do projeto alvo', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'waves-'));
  writeFileSync(join(pasta, 'package.json'), JSON.stringify({ dependencies: { next: '^16.0.1', react: '19.2.0' }, devDependencies: { tailwindcss: '~4.1.0' } }));
  const r = planWaves('landing do curso com herói 3D', { repo: pasta });
  assert.deepEqual(r.contexto.stack, ['next@16.0.1', 'react@19.2.0', 'tailwindcss@4.1.0']);
  assert.ok(!r.waves.some((w) => w.dominio === 'codigo'));
  assert.ok(r.regras.some((x) => x.includes('next@16.0.1')));
});

test('pedido amplo vira uma wave por etapa, na ordem do frontend, cada uma dentro da janela', () => {
  const r = planWaves('landing de lançamento com painel de métricas e cena 3D');
  assert.deepEqual([...new Set(r.waves.map((w) => w.dominio))], ['direcao', 'fundamentos', 'layout', 'dados', 'imersivo', 'qualidade']);
  assert.match(r.waves.find((w) => w.dominio === 'imersivo').titulo, /\(1\/2\)/, 'etapa grande se divide em duas waves');
  for (const w of r.waves) {
    assert.ok(w.decisoes.length <= 6 || w.dominio === 'qualidade', w.titulo);
    assert.ok(!w.excedeJanela, w.titulo);
    assert.ok(w.entrega && w.pronto && w.recebe.length);
  }
  assert.match(r.waves[1].recebe[0], /wave 1/);
});

test('pedido focado fica estreito: só as decisões e guias do assunto', () => {
  const r = planWaves('ajustar os botões do cabeçalho em src/Header.tsx, só deixar mais vivos');
  assert.deepEqual(r.waves.map((w) => w.dominio), ['layout', 'qualidade']);
  assert.deepEqual(r.waves[0].decisoes.map((d) => d.funcao), ['buttonElement']);
  assert.ok(r.waves[0].carregar.ler.every((a) => a.includes('botoes')));
  assert.ok(r.waves[1].decisoes.some((d) => d.funcao === 'auditButtonCss'));
  const tabela = planWaves('corrigir a tabela longa do painel de vendas');
  assert.deepEqual(tabela.waves.map((w) => w.dominio), ['dados', 'qualidade']);
  assert.ok(tabela.waves[0].decisoes.some((d) => d.funcao === 'tableStrategy'));
});

test('auditoria começa medindo, corrige por waves focadas e fecha medindo de novo', () => {
  const r = planWaves('auditar a página index.html e dizer o que falta');
  assert.deepEqual(r.waves.map((w) => w.titulo), ['Diagnóstico', 'Correções focadas', 'Auditoria e reforço']);
  assert.match(r.waves[1].comandos[0], /waves "ajustar <eixo> em index\.html"/);
});

test('janela pequena corta guias complementares e o Markdown mostra uma wave só', () => {
  const r = planWaves('landing de lançamento com painel de métricas e cena 3D', { janela: 8000 });
  assert.ok(r.waves.every((w) => w.carregar.ler.length <= 3));
  const md = wavesToMarkdown(r, { so: 2 });
  assert.match(md, /## Wave 2/);
  assert.doesNotMatch(md, /## Wave 3/);
});

test('auditoria da tela renderizada pontua o que foi pintado e combina com a do código', () => {
  assert.ok(chromaOf('rgb(255, 0, 128)') > 0.2);
  assert.equal(chromaOf('rgba(0, 0, 0, 0)'), null);
  const morna = auditRenderedExuberance({ largura: 390, cores: [{ cor: 'rgb(250, 250, 250)', area: 100 }], fontesPx: [16, 24] });
  const viva = auditRenderedExuberance({
    largura: 1440,
    cores: [{ cor: 'rgb(255, 0, 128)', area: 40 }, { cor: 'rgb(0, 200, 255)', area: 30 }, { cor: 'rgb(255, 200, 0)', area: 20 }, { cor: 'rgb(10, 10, 20)', area: 60 }],
    fontesPx: [14, 168], sombras: 6, vidros: 2, transform3d: 1, animacoes: 4, scrollTimeline: true, canvas: 1, webgl: 1, numerosVisiveis: 40, fps: 60,
  });
  assert.ok(viva.pontuacao >= 80 && viva.nivel === 'exuberante');
  assert.ok(morna.pontuacao < 35 && morna.sugestoes.length >= 4);
  const ruim = auditRenderedExuberance({ largura: 390, overflowHorizontal: true, textoMenorPx: 10, fps: 30 });
  assert.equal(ruim.problemas.length, 3);
  const c = combineAudits({ pontuacao: 50, sugestoes: ['x'] }, [viva, morna]);
  assert.equal(c.telas.length, 2);
  assert.ok(c.sugestoes.includes('x'));
});
