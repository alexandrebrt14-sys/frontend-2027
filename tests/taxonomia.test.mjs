// Taxonomy consistency: taxonomia.json, src/algoritmos/<dominio>/, categorias/, skills/,
// orientacoes/ and receitas/ must describe the same structure, with no ambiguity or duplication.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as algoritmos from '../src/algoritmos/index.mjs';
import { loadTaxonomy, plan, planToMarkdown } from '../src/taxonomia.mjs';
import { gerarIndices, gerarNumeros } from '../scripts/gerar-indices.mjs';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const ler = (p) => readFileSync(join(raiz, p), 'utf8');
const pastas = (p) => readdirSync(join(raiz, p)).filter((n) => statSync(join(raiz, p, n)).isDirectory());
const t = loadTaxonomy();
const dominios = Object.keys(t.dominios);

test('a ordem cobre exatamente os domínios, com início, base e fim válidos', () => {
  assert.deepEqual([...t.ordem].sort(), [...dominios].sort());
  for (const k of ['inicio', 'base', 'fim']) assert.ok(dominios.includes(t.sempre[k]), k);
});

test('cada pasta de src/algoritmos é um domínio e cada módulo está listado no seu domínio', () => {
  assert.deepEqual(pastas('src/algoritmos').sort(), [...dominios].sort());
  for (const id of dominios) {
    const arquivos = readdirSync(join(raiz, 'src/algoritmos', id)).filter((f) => f.endsWith('.mjs') && f !== 'index.mjs').map((f) => `${id}/${f}`);
    assert.deepEqual([...t.dominios[id].modulos].sort(), arquivos.sort(), id);
  }
});

test('nenhum nome é exportado por dois módulos (export * descartaria em silêncio)', () => {
  const visto = new Map();
  for (const id of dominios) for (const m of t.dominios[id].modulos) {
    for (const [, nome] of ler(`src/algoritmos/${m}`).matchAll(/^export (?:async )?(?:function|const) ([A-Za-z0-9_]+)/gm)) {
      assert.ok(!visto.has(nome), `${nome} exportado em ${visto.get(nome)} e em ${m}`);
      visto.set(nome, m);
    }
  }
  assert.equal(Object.keys(algoritmos).length, visto.size);
});

test('toda decisão aponta para uma função exportada ou um comando', () => {
  for (const id of dominios) for (const d of t.dominios[id].decisoes) {
    assert.ok(d.funcao || d.cli, `${id}: decisão sem função nem comando`);
    if (d.funcao) assert.ok(d.funcao in algoritmos, `${id}: ${d.funcao} não é exportada`);
  }
});

test('categorias: cada uma tem domínio e gatilhos, e cada domínio lista as suas', () => {
  const cats = pastas('categorias');
  const listadas = dominios.flatMap((id) => t.dominios[id].categorias);
  assert.deepEqual([...listadas].sort(), [...cats].sort());
  assert.equal(new Set(listadas).size, listadas.length, 'categoria em dois domínios');
  for (const c of cats) {
    const j = JSON.parse(ler(`categorias/${c}/categoria.json`));
    assert.ok(t.dominios[j.dominio]?.categorias.includes(c), `${c}: domínio ${j.dominio}`);
    assert.ok(j.gatilhos?.length >= 3, `${c}: gatilhos`);
  }
  for (const f of t.fronteiras) for (const c of f.entre) assert.ok(cats.includes(c), `fronteira com ${c}`);
});

test('skills: uma por domínio, todas existem e nenhuma sobra', () => {
  const skills = pastas('skills');
  const usadas = new Set([t.orquestrador, ...dominios.map((id) => t.dominios[id].skill)]);
  assert.deepEqual([...usadas].sort(), [...skills].sort());
  for (const s of skills) assert.ok(existsSync(join(raiz, 'skills', s, 'SKILL.md')), s);
});

test('guias e receitas: cada domínio tem suas pastas, e cada guia está listado uma vez', () => {
  assert.deepEqual(pastas('orientacoes').sort(), [...dominios].sort());
  assert.deepEqual(pastas('receitas').sort(), [...dominios].sort());
  for (const id of dominios) {
    const listados = t.dominios[id].orientacoes.map((o) => o.arquivo);
    const existentes = readdirSync(join(raiz, 'orientacoes', id)).filter((f) => f.endsWith('.md') && f !== 'README.md').map((f) => `orientacoes/${id}/${f}`);
    assert.deepEqual([...listados].sort(), existentes.sort(), id);
    assert.ok(t.dominios[id].orientacoes.some((o) => o.papel === 'principal'), `${id}: sem guia principal`);
  }
});

test('TAXONOMIA.md e os índices de domínio estão atualizados (rode npm run indices)', () => {
  for (const [p, conteudo] of Object.entries(gerarIndices())) {
    assert.equal(ler(p).replace(/\r\n/g, '\n'), conteudo, `${p} desatualizado`);
  }
});

test('os números de README.md e AGENTS.md conferem com o código', () => {
  for (const [p, conteudo] of Object.entries(gerarNumeros())) {
    assert.equal(ler(p), conteudo, `${p}: número diferente do código, rode npm run indices`);
  }
  for (const nome of ['modulos', 'exportacoes', 'funcoes', 'guias', 'receitas', 'skills', 'categorias', 'investigacoes', 'recursos']) {
    assert.ok(ler('README.md').includes(`<!-- numeros:${nome} -->`), `README.md perdeu o marcador ${nome}`);
  }
});

test('o plano roteia pedidos típicos para o domínio e a categoria certos', () => {
  const casos = [
    ['Painel de mídia paga com 12 KPIs e gráficos', 'dados', 'paineis-densos'],
    ['Reels de 30 s do lançamento do curso com legenda', 'midia', 'video'],
    ['Landing do curso com herói 3D', 'imersivo', 'paginas'],
    ['Infográfico do funil de vendas', 'diagramas', 'formatos-visuais'],
    ['Carrossel de 7 páginas sobre entregabilidade', 'midia', 'pecas-sociais'],
    ['Fluxograma de arquitetura em C4', 'diagramas', 'diagramas'],
    ['Paleta e tokens da marca no Tailwind', 'fundamentos', 'tokens-tema'],
    ['Grafo de conhecimento com 20 mil nós', 'diagramas', 'grafos-rede'],
    ['qualquer coisa', 'layout', 'paginas'],
  ];
  for (const [pedido, dominio, categoria] of casos) {
    const p = plan(pedido);
    assert.ok(p.dominios.includes(dominio), `${pedido}: ${p.dominios}`);
    assert.equal(p.categoria, categoria, pedido);
    assert.equal(p.dominios[0], 'direcao');
    assert.equal(p.dominios[1], 'fundamentos');
    assert.equal(p.dominios.at(-1), 'qualidade');
    assert.ok(p.skills[0] === t.orquestrador && p.passos.length >= 10);
  }
  assert.match(planToMarkdown(plan('Landing do curso')), /^# Plano: Landing do curso\n/);
});

test('pedido do dia a dia, sem o nome técnico, não cai em "paginas"', () => {
  const casos = [
    ['Preciso de um lugar para a pessoa anexar o comprovante e ver a barrinha de progresso', 'componentes-ui'],
    ['Quero um papelzinho para divulgar a quermesse do bairro', 'pecas-sociais'],
    ['Dá para ver meus entregadores trabalhando na cidade com os chamados chegando?', 'sistemas-vivos'],
  ];
  for (const [pedido, categoria] of casos) assert.equal(plan(pedido).categoria, categoria, pedido);
});

test('modelo aprendido do roteador: 16 categorias, até 80 KB e pedido de leigo na categoria certa', () => {
  const arquivo = 'categorias/modelo-roteador.json';
  assert.ok(statSync(join(raiz, arquivo)).size < 80 * 1024);
  assert.deepEqual(Object.keys(JSON.parse(ler(arquivo)).categorias).sort(), pastas('categorias').sort());
  const corpus = ler('avaliacoes/corpus-gatilhos.jsonl').replace(/\r\n/g, '\n');
  assert.equal(JSON.parse(ler(arquivo)).hash, createHash('sha256').update(corpus).digest('hex').slice(0, 12));
  const casos = [
    ['umas telinhas pra eu passar no datashow na reunião de pais da escola', 'apresentacoes'],
    ['um desenho fofo de um padeiro sorrindo pra colocar no saquinho de pão', 'ilustracao-imagem'],
    ['quero enxergar quanto vendi de cada sabor de sorvete mês a mês, com barrinhas', 'graficos'],
  ];
  for (const [pedido, categoria] of casos) {
    const p = plan(pedido);
    assert.equal(p.categoria, categoria, pedido);
    assert.ok(p.evidencia.termos.length || p.evidencia.gatilhos.length, pedido);
  }
});

test('a vencedora só do modelo traz o domínio dela, e o empate não depende da ordem da lista', () => {
  const categorias = [{ nome: 'graficos', dominio: 'dados', gatilhos: [] }, { nome: 'diagramas', dominio: 'diagramas', gatilhos: [] }];
  const modelo = (nomes) => ({ peso: 0.35, categorias: Object.fromEntries(nomes.map((n) => [n, { xyzzy: 2 }])) });
  assert.ok(plan('xyzzy', { categorias, modelo: modelo(['graficos']) }).dominios.includes('dados'));
  const empate = modelo(['graficos', 'diagramas']);
  assert.equal(plan('xyzzy', { categorias, modelo: empate }).categoria, plan('xyzzy', { categorias: [...categorias].reverse(), modelo: empate }).categoria);
});
