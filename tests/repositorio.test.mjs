import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadStack, installPlan, idadeDoCatalogo } from '../src/stacks.mjs';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const ler = (p) => readFileSync(join(raiz, p), 'utf8');
const listar = (p) => readdirSync(join(raiz, p));

test('skills têm frontmatter com name igual à pasta e description', () => {
  const skills = listar('skills');
  assert.ok(skills.length >= 5);
  for (const nome of skills) {
    const texto = ler(`skills/${nome}/SKILL.md`).replace(/\r\n/g, '\n');
    assert.match(texto, new RegExp(`^---\\nname: ${nome}\\ndescription: .{40,}\\n---`), nome);
    assert.ok(texto.split('\n').length < 500, `${nome}: SKILL.md abaixo de 500 linhas`);
  }
});

test('stack exuberante gera comandos por camada e recusa camada desconhecida', () => {
  const stack = loadStack();
  const plano = installPlan(stack, ['base', 'componentes']);
  assert.ok(plano.dependencias.includes('next@16.4.6'));
  assert.ok(plano.comandos.includes('npx shadcn@latest init'));
  assert.ok(installPlan(stack).dev.includes('sharp@0.35.6'));
  assert.throws(() => installPlan(stack, ['inexistente']));
});

test('catálogo traz os 146 recursos do curso com nível', () => {
  const { recursos, entregas, casosDeTeste } = JSON.parse(ler('bibliotecas/catalogo.json'));
  assert.ok(recursos.length >= 146);
  assert.equal(new Set(recursos.map(({ id }) => id)).size, recursos.length);
  assert.ok(recursos.every((r) => ['nucleo', 'quando-a-tela-pedir', 'alternativa'].includes(r.nivel)));
  for (const { id, entrega, evidencia } of recursos) {
    if (entrega !== undefined) assert.ok(Object.hasOwn(entregas, entrega), id);
    if (evidencia) {
      assert.ok(Object.hasOwn(casosDeTeste, evidencia.caso), id);
      assert.ok(evidencia.pacote && evidencia.versao && evidencia.observacao, id);
    }
  }
});

test('catálogo data cada recurso e a idade aparece depois de 90 dias', () => {
  const { recursos } = JSON.parse(ler('bibliotecas/catalogo.json'));
  assert.ok(recursos.every((r) => /^\d{4}-\d{2}-\d{2}$/.test(r.conferidoEm)));
  assert.equal(idadeDoCatalogo('2027-03-02'), null);
  assert.equal(idadeDoCatalogo('2027-03-03'), 'conferido há 91 dias');
});

test('cada guia de orientacoes/<dominio>/ abre com título e fonte', () => {
  const guias = listar('orientacoes').flatMap((d) => listar(`orientacoes/${d}`).filter((f) => f.endsWith('.md') && f !== 'README.md').map((f) => `orientacoes/${d}/${f}`));
  assert.ok(guias.length >= 34);
  for (const g of guias) assert.match(ler(g), /^# .+\s{1,6}Fonte: (curso (Frontends com Vibecoding|Claude Sheets, Whiteboards e Data|Vídeo com IA|Astra Profundo|NotebookLM: criar conteúdo)|guia .+ do leadlovers2026|pesquisa do geo-orchestrator|pesquisa documental)/, g);
});

// "Conselheiro não executa": the repository map and the evolution core only read. They never import a
// write, a removal or a child process; the executor (src/execucao.mjs) is the only one that writes.
test('conselheiro não executa: mapa e evolução só leem, sem writeFile, rmSync, child_process ou spawn', () => {
  const partes = listar('src/evolucao').filter((f) => f.endsWith('.mjs')).map((f) => `src/evolucao/${f}`);
  assert.ok(partes.length >= 5, 'os módulos da evolução entram na conferência');
  for (const a of ['src/adaptadores/repositorio.mjs', 'src/evolucao.mjs', ...partes]) assert.doesNotMatch(ler(a), /writeFileSync|writeFile\b|rmSync|child_process|\bspawn/, a);
});

// Mission guard (MISSAO.md): no prompt, category, skill or pipeline rule may require accessibility
// or privacy compliance, and the review never answers with a blocking verdict.
test('missão: nenhum prompt, categoria, skill ou pipeline exige acessibilidade, LGPD ou bloqueio', () => {
  const proibido = /wcag|contraste aa|prefers-reduced-motion|leitor de tela|lgpd|\bREPROVADO\b|axe-core/i;
  const arquivos = ['src/pipeline.mjs'];
  for (const c of listar('categorias')) {
    arquivos.push(`categorias/${c}/categoria.json`, `categorias/${c}/README.md`);
    for (const p of ['planejar', 'gerar', 'revisar']) arquivos.push(`categorias/${c}/prompts/${p}.md`);
  }
  for (const s of listar('skills')) arquivos.push(`skills/${s}/SKILL.md`);
  for (const a of arquivos.filter((f) => existsSync(join(raiz, f)))) assert.doesNotMatch(ler(a), proibido, a);
  assert.match(ler('MISSAO.md'), /exuberância e profundidade tecnológica/);
});
