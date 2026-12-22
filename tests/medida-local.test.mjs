// The measure of the default mode, without a preview: the local build of each wave, the baseline in more
// than one capture, the second capture that confirms a move, and the routes fixed by the baseline with the
// held-back page. Fake runner and camera; the static server is real.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runEvolution, lerLicoes } from '../src/execucao.mjs';
import { findStaticOutput, startStaticServer } from '../src/servidor.mjs';
import { projetoNext } from './apoio/projetos.mjs';
import { capturaFraca, capturaForte, telaForte } from './apoio/capturas.mjs';
import { tmp, URL_SITE, runnerFalso, base, json } from './apoio/laco.mjs';

const comDist = () => {
  const repo = projetoNext();
  mkdirSync(join(repo, 'dist', 'sobre'), { recursive: true });
  writeFileSync(join(repo, 'dist', 'index.html'), '<h1>inicio</h1>');
  writeFileSync(join(repo, 'dist', 'sobre', 'index.html'), '<h1>sobre</h1>');
  return repo;
};
const local = (extra) => base({ previa: null, isolar: false, ateWave: 1, ...extra });

test('servidor estático: serve a pasta do build em 127.0.0.1, sem sair dela, e fecha', async () => {
  const repo = comDist();
  writeFileSync(join(repo, 'dist', '.env'), 'X=1');
  assert.equal(findStaticOutput(repo), join(repo, 'dist'));
  const servidor = await startStaticServer(join(repo, 'dist'));
  try {
    const r = await fetch(servidor.url);
    assert.deepEqual([r.status, await r.text(), r.headers.get('cache-control')], [200, '<h1>inicio</h1>', 'no-store']);
    // Fixed routes arrive without the final slash: `/sobre` still reaches sobre/index.html.
    const rota = await fetch(new URL('/sobre', servidor.url));
    assert.deepEqual([rota.status, new URL(rota.url).pathname, await rota.text()], [200, '/sobre/', '<h1>sobre</h1>']);
    for (const fora of ['.env', '..%2fpackage.json']) assert.equal((await fetch(servidor.url + fora)).status, 404, fora);
  } finally { await servidor.fechar(); }
  await assert.rejects(fetch(servidor.url));
});

test('medida local: sem prévia, base e wave são medidas no build servido; a vistoria não recaptura e o servidor não fica vivo', async () => {
  const vistos = [];
  const log = [];
  const capturar = async (alvo) => { vistos.push({ alvo, pagina: await (await fetch(alvo)).text() }); return capturaFraca; };
  const runner = runnerFalso();
  const r = await runEvolution(local({ repo: comDist(), pasta: tmp(), runner, capturar, log: (m) => log.push(m) }));
  assert.equal(r.medida, 'local-estatico');
  assert.equal(vistos.length, 2);
  assert.ok(vistos.every((v) => /^http:\/\/127\.0\.0\.1:\d+\/$/.test(v.alvo) && v.pagina === '<h1>inicio</h1>'));
  assert.ok(r.historico[0].revisao.areas, 'a wave foi comparada');
  assert.deepEqual(runner.chamadas.shell, ['build', 'build']);
  assert.ok(log.includes('Medida no build local; a URL de produção só é medida na publicação final.'));
  await assert.rejects(fetch(vistos[0].alvo));

  // By command: started for each measure and ended by the orchestrator; with nothing to serve, no wave is measured.
  let vivo = false;
  let paradas = 0;
  const porComando = runnerFalso();
  const buscar = porComando.buscar;
  porComando.buscar = async (url) => { if (!vivo) throw new Error('recusada'); return buscar(url); };
  porComando.iniciar = () => { vivo = true; return { parar: () => { vivo = false; paradas++; } }; };
  const c = await runEvolution(local({ repo: projetoNext(), pasta: tmp(), servir: 'npm start', urlLocal: 'http://127.0.0.1:4321/', runner: porComando, capturar: async () => capturaFraca }));
  assert.deepEqual([c.medida, paradas, vivo], ['local-comando', 2, false]);
  const nada = await runEvolution(local({ repo: projetoNext(), pasta: tmp(), runner: runnerFalso(), capturar: async () => capturaFraca }));
  assert.deepEqual([nada.medida, nada.historico[0].medida], ['sem-medida', 'sem medida: nada para servir localmente']);
});

test('linha de base em três capturas: a mediana é o "antes", o ruído vai para ruido.json e para a comparação; rotas fixas e reserva à parte', async () => {
  const pedidos = [];
  const capturar = async (alvo, destino, extra) => {
    pedidos.push({ rotulo: destino.split(/[\\/]/).at(-1), extra });
    return { ...capturaFraca, rotas: [alvo, `${alvo}sobre`], reserva: { paginas: capturaFraca.paginas.slice(1) } };
  };
  const ruido = { geral: 7, area: 9, porArea: {}, amostras: 3, fonte: 'teste' };
  const r = await runEvolution(local({ repo: comDist(), pasta: tmp(), capturasDaBase: 3, ruidoDaBase: (d) => ({ indice: d.length - 2, ruido }), runner: runnerFalso(), capturar }));
  assert.deepEqual(pedidos.map((p) => p.rotulo), ['inicial', 'inicial-2', 'inicial-3', 'wave-1']);
  assert.deepEqual(json(join(r.pasta, 'ruido.json')), ruido);
  assert.equal(r.historico[0].revisao.ruido.geral, 7);
  assert.deepEqual(pedidos[0].extra, { reserva: true });
  // The port changes from one measure to the next: the routes follow it.
  assert.deepEqual(pedidos[3].extra.rotas.map((u) => new URL(u).pathname), ['/', '/sobre']);
  assert.equal(pedidos[3].extra.reserva, true);
  const { antes, depois, delta } = r.historico[0].reserva;
  assert.ok(Number.isFinite(antes) && antes === depois && delta === 0);
  assert.ok(!/reserva":/.test(json(join(r.pasta, 'plano.json')).waves.map((w) => w.prompt).join('')));

  // A wave without reserve pages records null, and a resumed run keeps it instead of the baseline's score.
  const semReserva = async (alvo, destino) => (destino.endsWith('wave-1') ? capturaFraca : { ...capturaFraca, reserva: { paginas: capturaFraca.paginas.slice(1) } });
  const primeiro = runnerFalso();
  const um = await runEvolution(local({ repo: comDist(), pasta: tmp(), runner: primeiro, capturar: semReserva }));
  const dois = await runEvolution({ retomar: um.pasta, executar: true, ateWave: 2, runner: runnerFalso({ marcas: primeiro.marcas }), capturar: semReserva });
  assert.equal(dois.historico[1].reserva.antes, null);
});

test('segunda captura: o avanço de uma só área, rente ao ruído, é medido de novo e sem confirmação vira parada', async () => {
  // Only the colors change: identity rises 80 points and nothing else of wave 1 moves. The noise of the
  // baseline leaves that single area past it by less than one and a half times.
  const forte = { ...capturaFraca, paginas: capturaFraca.paginas.map((p) => ({ ...p, telas: p.telas.map((t) => ({ ...t, metricas: { ...t.metricas, cores: telaForte(t.largura).metricas.cores } })) })) };
  const rotulos = [];
  const capturar = async (_, destino) => {
    rotulos.push(destino.split(/[\\/]/).at(-1));
    return rotulos.at(-1) === 'wave-1' ? forte : capturaFraca;
  };
  const r = await runEvolution(local({ repo: comDist(), pasta: tmp(), capturasDaBase: 2, ruidoDaBase: () => ({ indice: 0, ruido: { geral: 100, area: 0, porArea: { identidade: 60 } } }), runner: runnerFalso(), capturar }));
  assert.deepEqual(rotulos, ['inicial', 'inicial-2', 'wave-1', 'wave-1-confirma']);
  assert.deepEqual([r.historico[0].revisao.veredito, r.historico[0].revisao.motivoVeredito], ['parada', 'a segunda captura não confirmou a mudança']);

  const quebra = async (_, destino) => { if (destino.endsWith('confirma')) throw new Error('navegador caiu'); return destino.endsWith('wave-1') ? forte : capturaFraca; };
  const s = await runEvolution(local({ repo: comDist(), pasta: tmp(), capturasDaBase: 2, ruidoDaBase: () => ({ indice: 0, ruido: { geral: 100, area: 0, porArea: { identidade: 60 } } }), runner: runnerFalso(), capturar: quebra }));
  assert.deepEqual([s.historico[0].revisao.veredito, s.historico[0].revisao.motivoVeredito], ['parada', 'a segunda captura falhou e a mudança não foi confirmada']);
});

test('fechamento na medida local: a evolução compara dois builds locais e a produção publicada fica à parte', async () => {
  // The published page scores far above the local build: none of that is the agent's evolution.
  const capturar = async (alvo) => (alvo === URL_SITE ? capturaForte : capturaFraca);
  const r = await runEvolution(local({ repo: comDist(), pasta: tmp(), ateWave: null, publicar: 'publicar', runner: runnerFalso(), capturar }));
  assert.deepEqual([r.comparacao.delta, r.final], [0, r.inicial]);
  const { producao } = r.vistoria.entrega;
  assert.deepEqual([producao.url, producao.capturada, producao.sentinelaConfirmada], [URL_SITE, true, true]);
  assert.ok(producao.nota > r.final);
  const md = readFileSync(join(r.pasta, 'RELATORIO-FINAL.md'), 'utf8');
  assert.match(md, /^Evolução, entre dois builds locais: /m);
  assert.match(md, /^Produção depois de publicar, fora dessa comparação: nota \d+/m);
});

test('falha da captura local na linha de base não derruba a corrida: segue sem medida, com o plano tirado da produção', async () => {
  const log = [];
  const pasta = tmp();
  const capturar = async (alvo) => { if (alvo !== URL_SITE) throw new Error('EMFILE: too many open files'); return capturaFraca; };
  const r = await runEvolution(local({ repo: comDist(), pasta, runner: runnerFalso(), capturar, log: (m) => log.push(m) }));
  assert.equal(r.medida, 'sem-medida');
  assert.match(r.historico[0].medida, /^sem medida: a captura local da linha de base falhou: EMFILE/);
  assert.ok(log.some((m) => m.startsWith('Aviso: as waves não serão medidas')));
  assert.ok(lerLicoes(pasta).some((l) => l.tipo === 'captura' && l.texto.includes('linha de base')));
});

test('medida local com a URL de origem fora do ar: aviso único no relatório, sem lição', async () => {
  const semLeitura = { url: URL_SITE, paginas: [{ url: URL_SITE, telas: [] }] };
  const capturar = async (alvo) => (alvo.startsWith(URL_SITE) ? semLeitura : capturaFraca);
  const pasta = tmp();
  const r = await runEvolution(local({ repo: comDist(), pasta, ateWave: undefined, publicar: 'publicar', runner: runnerFalso(), capturar }));
  const texto = readFileSync(join(r.pasta, 'RELATORIO-FINAL.md'), 'utf8');
  assert.equal(texto.split('a URL de origem não foi lida').length, 2);
  assert.ok(!lerLicoes(r.pastaDoHost).some((l) => l.texto.startsWith('página sem leitura')));
});
