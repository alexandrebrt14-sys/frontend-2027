// Evolution from a link: diagnosis of a captured site, the fixed five-wave plan, the final round and
// the runner in rehearsal mode. No browser and no agent is spawned here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { diagnoseSite, planEvolution, finalRound, compareDiagnoses, profileSite, diagnosisToMarkdown, evolutionToMarkdown, AREAS } from '../src/evolucao.mjs';
import { runEvolution, AGENTES } from '../src/execucao.mjs';

const inspecao = (extra = {}) => ({
  url: 'https://exemplo.com/', titulo: 'Exemplo', stack: [],
  estrutura: { navs: 1, headerFixo: false, links: 40, botoes: 6, formularios: 1, campos: 3, tabelas: 0, linhasDeTabela: 0, secoes: 6, cartoes: 4, imagens: 10, imagensModernas: 1, videos: 0 },
  dados: { canvas: 0, svgsGrafico: 0, svgs: 5 },
  tipografia: { familias: ['Arial', 'system-ui'], h1Px: 40 },
  movimento: { transicoes: 10, keyframes: 0 },
  cssModerno: { container: false, has: false, oklch: false, colorMix: false, layer: false, property: false, subgrid: false, viewTransition: false, scrollTimeline: false, scope: false, anchor: false, textWrap: false },
  desempenho: { carregamentoMs: 3000, lcpMs: 3400, cls: 0.2, bytesJs: 600000, bytes: 900000, requisicoes: 40 },
  links: ['https://exemplo.com/sobre'], navLinks: ['https://exemplo.com/sobre'],
  ...extra,
});
const telaFraca = (largura) => ({ largura, metricas: { largura, cores: [{ cor: 'rgb(250,250,250)', area: 100 }], fontesPx: [16, 40], numerosVisiveis: 2, overflowHorizontal: largura < 600 } });
const telaForte = (largura) => ({ largura, metricas: { largura, cores: [{ cor: 'rgb(255,0,128)', area: 40 }, { cor: 'rgb(0,200,255)', area: 30 }, { cor: 'rgb(255,200,0)', area: 20 }], fontesPx: [14, 160], sombras: 6, vidros: 2, transform3d: 1, animacoes: 5, scrollTimeline: true, canvas: 1, webgl: 1, numerosVisiveis: 40, fps: 60 } });
const capturaFraca = { url: 'https://exemplo.com/', data: '2026-11-12T00:00:00Z', paginas: [
  { url: 'https://exemplo.com/', telas: [telaFraca(1440), telaFraca(390)], inspecao: inspecao() },
  { url: 'https://exemplo.com/sobre', telas: [telaFraca(1440), telaFraca(390)], inspecao: inspecao({ tipografia: { familias: ['Arial'], h1Px: 72 } }) },
] };
const todoCss = Object.fromEntries(Object.keys(inspecao().cssModerno).map((k) => [k, true]));
const capturaForte = { url: 'https://exemplo.com/', data: '2026-11-12T00:00:00Z', paginas: [
  { url: 'https://exemplo.com/', telas: [telaForte(1440), telaForte(390)], inspecao: inspecao({ stack: ['next', 'react', 'echarts', 'gsap', 'three'], tipografia: { familias: ['Inter Variable'], h1Px: 150 }, cssModerno: todoCss, dados: { canvas: 3, svgsGrafico: 2, svgs: 9 }, movimento: { transicoes: 60, keyframes: 12 }, estrutura: { ...inspecao().estrutura, headerFixo: true, imagensModernas: 10 }, desempenho: { carregamentoMs: 900, lcpMs: 1200, cls: 0.01, bytesJs: 150000, bytes: 400000, requisicoes: 20 } }) },
] };

test('site fraco: nota baixa, gaps graves primeiro, cada um com área, wave e função', () => {
  const d = diagnoseSite(capturaFraca);
  assert.ok(d.pontuacao < 50, `nota ${d.pontuacao}`);
  assert.equal(Object.keys(d.areas).length, 11);
  assert.ok(d.achados.length >= 10);
  assert.ok(d.achados.every((a, i, arr) => i === 0 || arr[i - 1].severidade >= a.severidade));
  for (const a of d.achados) assert.ok(AREAS[a.area] && a.wave >= 1 && a.wave <= 5 && a.recomendacao, a.gap);
  assert.ok(d.achados.some((a) => a.gap.includes('rolagem horizontal')));
  assert.ok(d.achados.some((a) => a.area === 'consistencia'), 'páginas com escalas diferentes');
  assert.match(diagnosisToMarkdown(d), /Nota geral \*\*\d+ de 100\*\*/);
});

test('site forte: nota alta, stack detectada e poucos gaps', () => {
  const d = diagnoseSite(capturaForte);
  assert.ok(d.pontuacao >= 80, `nota ${d.pontuacao}`);
  assert.deepEqual(d.stack, ['next', 'react', 'echarts', 'gsap', 'three']);
  assert.ok(d.achados.filter((a) => a.severidade >= 2).length <= 3);
});

test('perfil do site decide o foco da terceira wave', () => {
  assert.equal(profileSite(capturaForte.paginas).perfil, 'painel');
  const landing = { ...capturaFraca, paginas: [{ ...capturaFraca.paginas[0], inspecao: inspecao({ estrutura: { ...inspecao().estrutura, botoes: 30, videos: 2, imagens: 30 } }) }] };
  assert.equal(profileSite(landing.paginas).perfil, 'landing');
  const p = planEvolution(diagnoseSite(landing));
  assert.deepEqual(p.waves[2].dominios, ['dados', 'midia']);
});

test('plano fixo: cinco waves sequenciais, cada uma com gaps da sua área, metas, leitura e prompt pronto', () => {
  const d = diagnoseSite(capturaFraca);
  const p = planEvolution(d, { repo: 'projeto' });
  assert.deepEqual(p.waves.map((w) => w.wave), [1, 2, 3, 4, 5]);
  assert.deepEqual(p.waves[0].dominios, ['direcao', 'fundamentos']);
  assert.deepEqual(p.waves[1].dominios, ['layout', 'direcao']);
  assert.ok(p.waves[0].achados.every((a) => a.wave === 1));
  assert.ok(p.waves.every((w) => w.decisoes.length >= 3 && w.carregar.ler.length >= 1 && w.metas.length));
  assert.ok(p.waves.every((w) => w.carregar.tokens <= 28000 || w.carregar.ler.length === 1));
  assert.match(p.waves[1].prompt, /RESUMO-WAVE-1\.md/);
  assert.match(p.waves[0].prompt, /Respeite a stack/);
  assert.match(p.waves[4].prompt, /commit com a mensagem "wave 5/);
  // Decisions named by the findings come first.
  const funcoesPedidas = new Set(p.waves[0].achados.flatMap((a) => a.funcoes));
  assert.ok(funcoesPedidas.has(p.waves[0].decisoes[0].funcao));
  assert.match(evolutionToMarkdown(p), /\| 6 \| Rodada final/);
});

test('comparação e rodada final: só o que ficou abaixo da meta volta', () => {
  const antes = diagnoseSite(capturaFraca);
  const depois = diagnoseSite(capturaForte);
  const c = compareDiagnoses(antes, depois);
  assert.ok(c.delta > 30 && c.resolvidos.length > 5);
  assert.equal(c.areas.length, 11);
  const final = finalRound(antes, depois);
  assert.equal(final.wave, 6);
  assert.ok(final.areas.every((a) => depois.areas[a].nota < 80));
  assert.ok(final.dominios.includes('qualidade'));
  assert.match(final.prompt, /Wave 6 de fechamento/);
});

test('executor em ensaio escreve diagnóstico, plano e seis prompts, sem rodar agente', async () => {
  const pasta = mkdtempSync(join(tmpdir(), 'evolucao-'));
  let chamadas = 0;
  const r = await runEvolution({ url: 'https://exemplo.com/', pasta, agente: 'codex', build: 'npm run build', publicar: 'npm run deploy', capturar: async () => { chamadas++; return capturaFraca; } });
  assert.equal(chamadas, 1);
  assert.equal(r.historico.length, 6);
  assert.ok(existsSync(join(pasta, 'diagnostico-inicial.md')) && existsSync(join(pasta, 'wave-6.md')) && existsSync(join(pasta, 'plano.json')));
  assert.match(r.historico[0].passos[0], /^codex exec/);
  assert.deepEqual(r.historico[0].passos.slice(1), ['npm run build', 'npm run deploy', 'node src/cli.mjs diagnosticar https://exemplo.com/']);
  assert.match(readFileSync(join(pasta, 'wave-1.md'), 'utf8'), /^# Wave 1 de 5/);
});

test('executor real com runner injetado: agente, build com reparo, publicação, revisão por wave', async () => {
  const pasta = mkdtempSync(join(tmpdir(), 'evolucao-'));
  const registro = [];
  let builds = 0;
  const runner = {
    agente: (agente, prompt) => { registro.push(`${agente}:${prompt.split('\n')[0]}`); return { ok: true, saida: '', erro: '' }; },
    shell: (cmd) => { registro.push(cmd); if (cmd === 'build') { builds++; return { ok: builds !== 1, saida: '', erro: 'erro de build' }; } return { ok: true, saida: '', erro: '' }; },
    esperar: async () => {},
  };
  let n = 0;
  const r = await runEvolution({ url: 'https://exemplo.com/', pasta, repo: 'projeto', executar: true, build: 'build', publicar: 'publicar', runner, capturar: async () => (n++ === 0 ? capturaFraca : capturaForte) });
  assert.equal(n, 7, 'um diagnóstico inicial e um por wave');
  assert.ok(registro[0].startsWith('claude:# Wave 1 de 5'));
  assert.ok(registro.some((x) => x.startsWith('claude:O build quebrou')), 'rodada de reparo do build');
  assert.equal(r.historico[0].build, true);
  assert.ok(r.historico.every((h) => h.publicado && h.revisao));
  assert.ok(r.final > r.inicial);
  assert.equal(r.historico.length, 6);
  assert.ok(AGENTES.codex('x').args.includes('exec'));
});
