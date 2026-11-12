// Repository map: facts read from disk only, with temporary projects (Next 16 + Tailwind 4, static
// HTML, bare folder), the file limit, lockfiles, tsconfig with extends and the three design system cases.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { mapRepo, repoMapToMarkdown, NAO_ENCONTRADO } from '../src/adaptadores/repositorio.mjs';
import { projeto, projetoNext } from './apoio/projetos.mjs';

test('Next 16 + Tailwind 4: stack por camada, scripts, rotas do app/, componentes, tokens no @theme, fontes, design system e git', () => {
  const m = mapRepo(projetoNext());
  assert.deepEqual({ nome: m.stack.framework.nome, versao: m.stack.framework.versao, config: m.stack.framework.config }, { nome: 'Next', versao: '16.4.1', config: 'next.config.mjs' });
  assert.deepEqual({ nome: m.stack.estilo.nome, versao: m.stack.estilo.versao, theme: m.stack.estilo.theme }, { nome: 'Tailwind', versao: '4.3.3', theme: true });
  assert.equal(m.stack.type, 'module');
  assert.equal(m.stack.engines, '>=22');
  assert.deepEqual(m.stack.camadas.movimento, ['gsap@3.15.0']);
  assert.deepEqual(m.stack.camadas.base, ['next@16.4.1', 'react@19.3.0', 'react-dom@19.3.0', 'typescript@6.0.3']);
  assert.deepEqual({ presente: m.stack.typescript.presente, strict: m.stack.typescript.strict, paths: m.stack.typescript.paths, target: m.stack.typescript.target }, { presente: true, strict: true, paths: ['@/*', '@ui/*'], target: 'ES2022' });
  assert.deepEqual({ build: m.scripts.build, dev: m.scripts.dev, publicar: m.scripts.publicar, gerenciador: m.scripts.gerenciador }, { build: 'npm run build', dev: 'npm run dev', publicar: 'npm run deploy', gerenciador: 'npm' });
  assert.deepEqual({ tipo: m.rotas.tipo, total: m.rotas.total, pasta: m.rotas.pasta }, { tipo: 'next-app', total: 3, pasta: 'app' });
  assert.deepEqual(m.rotas.lista.map((r) => r.rota), ['/', '/blog/[slug]', '/sobre']);
  assert.equal(m.componentes.total, 8);
  assert.deepEqual(m.componentes.pastas[0], { pasta: 'components/ui', n: 3 });
  assert.equal(m.tokens.principal, 'app/globals.css');
  assert.equal(m.tokens.theme, 'app/globals.css');
  assert.deepEqual(m.tokens.cores, { oklch: 4, hsl: 0, hex: 1 });
  assert.deepEqual(m.fontes.nextFont, ['Inter', 'Space Grotesk']);
  assert.deepEqual({ nome: m.designSystem.nome, tokens: m.designSystem.tokens, componentes: m.designSystem.componentes }, { nome: 'shadcn', tokens: 'app/globals.css', componentes: 3 });
  assert.ok(m.designSystem.cva && m.designSystem.storybook && m.designSystem.bibliotecas.includes('Radix UI'));
  assert.deepEqual(m.git, { branch: 'main', sha: 'abcdef1', destacado: false });
  const linhas = m.resumo.split('\n');
  assert.ok(linhas.length <= 40, `${linhas.length} linhas`);
  assert.match(m.resumo, /Next 16\.4\.1 \(next\.config\.mjs\)/);
  assert.match(m.resumo, /app\/globals\.css \(9 propriedades, @theme, oklch\)/);
  assert.ok(linhas.includes('## Lacunas') && linhas.includes('## Próximos passos recomendados'));
  assert.ok(linhas.indexOf('## Lacunas') < linhas.indexOf('## Próximos passos recomendados'));
  assert.ok(m.proximosPassos.length >= 3 && m.proximosPassos.length <= 7);
  assert.ok(!m.lacunas.some((l) => /tokens|design system|strict|build|publica/.test(l)), m.lacunas.join('; '));
  assert.match(repoMapToMarkdown(m), /^# Mapa do repositório: site-next/);
  assert.ok(m.duracaoMs < 2000);
});

test('site estático: cinco páginas HTML, tokens em :root com hex, Google Fonts no HTML e sem package.json', () => {
  const m = mapRepo(projeto({
    'index.html': '<!doctype html><html><head><link rel="stylesheet" href="css/estilo.css"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&amp;family=Space+Grotesk&display=swap" rel="stylesheet"></head><body><h1>Oi</h1></body></html>',
    'sobre.html': '<html><body><style>:root { --x: 1; }</style></body></html>',
    'blog/index.html': '<html></html>',
    'blog/post-1.html': '<html></html>',
    'contato.html': '<html></html>',
    'css/estilo.css': ':root {\n  --cor-marca: #ff0080;\n  --cor-fundo: #101014;\n  --cor-texto: #f5f5f5;\n  --cor-apoio: #00c8ff;\n  --raio: 12px;\n}\nh1 { color: var(--cor-marca); background: #222; }\n',
    'scripts/_preview/modelo.html': '<html></html>',
  }));
  assert.equal(m.stack.manifesto, null);
  assert.equal(m.stack.framework, null);
  assert.equal(m.stack.typescript.presente, false);
  assert.deepEqual({ build: m.scripts.build, publicar: m.scripts.publicar }, { build: null, publicar: null });
  assert.deepEqual({ tipo: m.rotas.tipo, total: m.rotas.total, pasta: m.rotas.pasta }, { tipo: 'html', total: 5, pasta: '.' });
  assert.deepEqual(m.rotas.lista.map((r) => r.rota), ['/', '/blog', '/blog/post-1', '/contato', '/sobre']);
  assert.equal(m.tokens.principal, 'css/estilo.css');
  assert.deepEqual({ nome: m.designSystem.nome, tokens: m.designSystem.tokens, componentes: m.designSystem.componentes }, { nome: null, tokens: 'css/estilo.css', componentes: 0 });
  assert.deepEqual(m.tokens.cores, { oklch: 0, hsl: 0, hex: 5 });
  assert.deepEqual(m.fontes.googleFonts, ['Inter', 'Space Grotesk']);
  assert.ok(m.lacunas.some((l) => l.startsWith('tokens em hex sem oklch em css/estilo.css')), m.lacunas.join('; '));
  assert.ok(m.lacunas.some((l) => l.startsWith('sem design system detectado')));
  assert.ok(m.proximosPassos[0].includes('css/estilo.css') && m.proximosPassos[0].includes('vividPalette'), m.proximosPassos[0]);
  assert.match(m.resumo, /estilo: CSS puro/);
  assert.match(m.resumo, /Framework: não encontrado/);
  assert.equal(m.git, null);
});

test('pasta sem package.json nem código devolve "não encontrado" em tudo e nunca lança; pasta inexistente lança', () => {
  const m = mapRepo(projeto({ 'LEIA.txt': 'nada aqui' }));
  assert.equal(m.stack.framework, null);
  assert.equal(m.rotas.total, 0);
  assert.equal(m.componentes.total, 0);
  assert.equal(m.tokens.principal, null);
  assert.ok(m.resumo.split('\n').length <= 40);
  assert.ok((m.resumo.match(new RegExp(NAO_ENCONTRADO, 'g')) ?? []).length >= 5);
  assert.ok(m.lacunas.includes('sem package.json: stack, scripts e dependências não lidos'));
  assert.ok(m.proximosPassos.length >= 3);
  assert.throws(() => mapRepo(join(tmpdir(), `nao-existe-${Date.now()}`)), /Pasta não encontrada/);
});

test('limite de arquivos: a varredura para no teto e o mapa diz que é parcial', () => {
  const arquivos = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`src/a${i}.ts`, `export const a${i} = ${i};`]));
  const cortado = mapRepo(projeto(arquivos), { maxArquivos: 5 });
  assert.deepEqual({ arquivos: cortado.tamanho.arquivos, cortado: cortado.tamanho.cortado }, { arquivos: 5, cortado: true });
  assert.ok(cortado.lacunas.some((l) => l.startsWith('varredura parada em 5 arquivos')));
  assert.match(cortado.resumo, /varredura parada: mapa parcial/);
  const inteiro = mapRepo(projeto(arquivos));
  assert.deepEqual({ arquivos: inteiro.tamanho.arquivos, cortado: inteiro.tamanho.cortado }, { arquivos: 10, cortado: false });
});

test('gerenciador pelo lockfile, tsconfig com extends, projeto sem scripts e sub-builds', () => {
  const base = { 'package.json': { name: 'x', scripts: { build: 'vite build', deploy: 'wrangler pages deploy dist' }, devDependencies: { typescript: '^6.0.3', vite: '^8.0.0' } } };
  const pnpm = mapRepo(projeto({ ...base, 'pnpm-lock.yaml': '' }));
  assert.deepEqual({ g: pnpm.scripts.gerenciador, b: pnpm.scripts.build, p: pnpm.scripts.publicar }, { g: 'pnpm', b: 'pnpm build', p: 'pnpm deploy' });
  const bun = mapRepo(projeto({ ...base, 'bun.lockb': '' }));
  assert.deepEqual({ g: bun.scripts.gerenciador, b: bun.scripts.build }, { g: 'bun', b: 'bun run build' });
  assert.equal(mapRepo(projeto({ ...base, 'yarn.lock': '' })).scripts.build, 'yarn build');
  const ts = mapRepo(projeto({
    ...base,
    'tsconfig.base.json': { compilerOptions: { strict: true, target: 'ES2024', paths: { '~/*': ['./src/*'] } } },
    'tsconfig.json': { extends: './tsconfig.base.json', compilerOptions: { moduleResolution: 'bundler' } },
  }));
  assert.deepEqual(
    { strict: ts.stack.typescript.strict, target: ts.stack.typescript.target, paths: ts.stack.typescript.paths, mr: ts.stack.typescript.moduleResolution, ext: ts.stack.typescript.extends },
    { strict: true, target: 'ES2024', paths: ['~/*'], mr: 'bundler', ext: './tsconfig.base.json' },
  );
  const semStrict = mapRepo(projeto({ ...base, 'tsconfig.json': { compilerOptions: { strict: false } } }));
  assert.ok(semStrict.lacunas.includes('tsconfig sem strict'));
  const semScripts = mapRepo(projeto({ 'package.json': { name: 'vazio', dependencies: { react: '19.3.0' } } }));
  assert.deepEqual({ b: semScripts.scripts.build, d: semScripts.scripts.dev, p: semScripts.scripts.publicar }, { b: null, d: null, p: null });
  assert.ok(semScripts.lacunas.includes('sem script de build no package.json'));
  assert.ok(semScripts.proximosPassos.some((p) => p.includes('`scripts.build`')));
  const doisSub = mapRepo(projeto({ 'package.json': { name: 'sub', scripts: { 'build:pdf': 'node a.mjs', 'build:site': 'node b.mjs' } } }));
  assert.equal(doisSub.scripts.build, null);
  assert.deepEqual(doisSub.scripts.candidatosBuild, ['build:pdf', 'build:site']);
  assert.match(doisSub.resumo, /candidatos: build:pdf, build:site/);
  assert.equal(mapRepo(projeto({ 'package.json': { name: 'um', scripts: { 'build:site': 'node b.mjs' } } })).scripts.build, 'npm run build:site');
});

test('design system: biblioteca, próprio ou nada', () => {
  const biblioteca = mapRepo(projeto({ 'package.json': { name: 'b', dependencies: { react: '19.3.0', '@mui/material': '^7.0.0' } }, 'src/App.tsx': 'export default () => null;' }));
  assert.deepEqual({ nome: biblioteca.designSystem.nome, tokens: biblioteca.designSystem.tokens, componentes: biblioteca.designSystem.componentes }, { nome: 'MUI', tokens: null, componentes: 0 });
  assert.ok(biblioteca.proximosPassos.some((p) => p.startsWith('re-estilizar os componentes de MUI')));
  const proprio = mapRepo(projeto({ 'package.json': { name: 'p', dependencies: { react: '19.3.0' } }, 'src/ui/Button.tsx': 'x', 'src/ui/Card.tsx': 'x', 'src/tokens.css': ':root { --a: 1; --b: 2; --c: 3; }' }));
  assert.deepEqual(
    { nome: proprio.designSystem.nome, tokens: proprio.designSystem.tokens, componentes: proprio.designSystem.componentes, pasta: proprio.designSystem.pastaUi },
    { nome: 'próprio', tokens: 'src/tokens.css', componentes: 2, pasta: 'src/ui' },
  );
  assert.match(proprio.resumo, /Design system: próprio em src\/ui \(2 componentes\); tokens em src\/tokens\.css/);
  const nada = mapRepo(projeto({ 'package.json': { name: 'n', dependencies: { react: '19.3.0' } }, 'src/App.tsx': 'x' }));
  assert.equal(nada.designSystem.nome, null);
  assert.ok(nada.lacunas.some((l) => l.startsWith('sem design system detectado')));
  assert.ok(nada.proximosPassos.some((p) => p.includes('shadcn sobre Base UI')));
});
