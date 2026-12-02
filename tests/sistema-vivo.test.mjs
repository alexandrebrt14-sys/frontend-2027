// Living-system page generator: one offline HTML with the algorithms, runtime, icons and fonts inlined.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { livingSystemHtml, livingSystemPalette, livingSystemModule, oklchToHex, ESPEC_PADRAO } from '../src/sistema-vivo/pagina.mjs';
import { cssSistemaVivo, partesDaCena, criarIcones } from '../src/sistema-vivo/marcacao.mjs';
import { livingSystemPlanToMarkdown } from '../src/sistema-vivo/plano.mjs';
import { livingSystemPlan } from '../src/algoritmos/index.mjs';

test('sistema vivo: página única, offline, em pt-BR e com o script que compila', () => {
  const r = livingSystemHtml();
  assert.match(r.html, /^<!DOCTYPE html>\n<html lang="pt-BR">/);
  assert.doesNotMatch(r.html, /(src|href)="https?:/, 'nenhum recurso externo');
  assert.ok(r.bytes < 400 * 1024, `${Math.round(r.bytes / 1024)} KB`);
  for (const id of ['p-kpi', 'p-arquitetura', 'p-orbita', 'p-sequencia', 'p-estados', 'p-roadmap']) assert.match(r.html, new RegExp(`id="${id}"`));
  assert.match(r.html, /class="cgl"/);
  assert.equal((r.html.match(/class="ato-bloco"/g) ?? []).length, 5, 'narrativa fixa com um bloco por ato');
  assert.match(r.html, /id="monitor"/);
  assert.match(r.html, /:root\{view-transition-name:none\}/, 'transição sem congelar os canvas');
  const mapa = JSON.parse(r.html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  assert.match(mapa.imports.three, /three@0\.187\.0\/build\/three\.module\.min\.js$/);
  assert.match(mapa.imports['https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.core.js'], /three\.core\.min\.js$/, 'núcleo mínimo');
  assert.ok(Object.values(mapa.integrity).every((h) => /^sha384-/.test(h)) && Object.keys(mapa.integrity).length === 2);
  assert.match(r.html, /id="gemeo-abrir"/);
  assert.match(r.html, /class="gemeo-poster"/);
  assert.doesNotMatch(r.html, /None title=/, 'sumário sem atributo solto');
  const scripts = [...r.html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.equal(scripts.length, 1);
  assert.doesNotThrow(() => new vm.Script(scripts[0]));
  assert.match(scripts[0], /const \{ [^}]*stepWork[^}]*\} = \(function \(\) \{/);
  assert.doesNotMatch(r.html, /\p{Extended_Pictographic}/u, 'sem emoji');
  assert.equal(r.espec.agentes, ESPEC_PADRAO.agentes);
});

test('sistema vivo: módulo para apps com marcação, CSS escopado e runtime montável que se destrói', async () => {
  const m = livingSystemModule({ agentes: 9000, agentesMax: 12000 });
  assert.ok(m.bytes < 260 * 1024, `${Math.round(m.bytes / 1024)} KB`);
  for (const nome of ['marcacao', 'montarSistemaVivo', 'cssSistemaVivoEscopado', 'ESPEC_PADRAO']) assert.match(m.js, new RegExp(`export (const|function) ${nome}\\b`), nome);
  assert.match(m.js, /function destruir\(\)/);
  assert.match(m.js, /function montarRuntime\(RAIZ, ESPEC, ICONES, PALETA, OPCOES = \{\}\)/);
  assert.doesNotMatch(m.js, /import\(['"]three['"]\)/, 'nenhum import que o bundler precise resolver');
  assert.match(m.dts, /export declare function montarSistemaVivo\(raiz: HTMLElement/);
  const t = livingSystemPalette().css;
  const escopado = cssSistemaVivo(t, { escopo: true });
  assert.match(escopado, /@scope \(\.sistema-vivo\) \{/);
  assert.doesNotMatch(escopado, /(^|\n)(html|body|:root)\{/, 'nada global no app');
  assert.match(escopado, /\.barra\{position:relative/);
  assert.doesNotMatch(escopado, /view-transition-name/);
  assert.match(cssSistemaVivo(t), /@layer base, pagina;/);
  const partes = partesDaCena({ ...ESPEC_PADRAO }, t, criarIcones({ 'circle-dot': 'M0 0' }));
  assert.deepEqual(Object.keys(partes), ['topo', 'barra', 'letreiro', 'palco', 'roteiro', 'gemeo', 'dica']);
  const url = new URL('../saida/teste-modulo-sistema-vivo.mjs', import.meta.url);
  const { mkdirSync, writeFileSync } = await import('node:fs');
  mkdirSync(new URL('../saida/', import.meta.url), { recursive: true });
  writeFileSync(url, m.js);
  const mod = await import(url.href);
  const html = mod.marcacao({ titulo: 'Teste <b>' }, { partes: ['topo', 'palco'] });
  assert.match(html, /Teste/);
  assert.doesNotMatch(html, /<b>/, 'texto do app escapado na marcação');
  assert.match(html, /id="p-arquitetura"/);
  assert.doesNotMatch(html, /class="barra"/);
});

test('sistema vivo: logos do Simple Icons por slug, monograma na falta e frota limitada ao teto', () => {
  const simpleIcons = { siGithub: { title: 'GitHub', hex: '181717', path: 'M0 0h24v24H0z' } };
  const r = livingSystemHtml({ agentes: 5000, agentesMax: 1200, integracoes: [{ id: 'gh', nome: 'GitHub', logo: 'si:github' }, { id: 'x', nome: 'Xis', logo: 'si:naoexiste' }] }, { simpleIcons });
  const [gh, x] = r.espec.integracoes;
  assert.equal(gh.logo.cor, '#181717');
  assert.equal(gh.logo.path, 'M0 0h24v24H0z');
  assert.deepEqual(x.logo, { monograma: 'XIS' });
  assert.equal(r.avisos.length, 1);
  assert.equal(r.espec.agentes, 1200);
});

test('sistema vivo: tokens oklch viram hex para canvas e WebGL, dentro do gamut', () => {
  assert.equal(oklchToHex(1, 0, 0), '#ffffff');
  assert.equal(oklchToHex(0, 0, 0), '#000000');
  assert.match(oklchToHex(0.74, 0.4, 350), /^#[0-9a-f]{6}$/);
  const p = livingSystemPalette();
  for (const v of [...Object.values(p.canvas.estados), ...Object.values(p.canvas.acentos)]) assert.match(v, /^#[0-9a-f]{6}$/);
  assert.match(p.css.planejando, /^oklch\(/);
});

test('sistema vivo: plano em Markdown traz camadas, simulação, atos e critérios', () => {
  const md = livingSystemPlanToMarkdown(livingSystemPlan('frota de 300 agentes com UML de sequência e logos de integrações'));
  for (const trecho of ['## Elementos na tela e camada de cada um', 'Lei de Little', '## Laços e atos', '## UML: Sequência', '## Critérios de aceite']) assert.ok(md.includes(trecho), trecho);
});
