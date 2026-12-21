// Run state on disk: id, atomic write, one-process lock and side-effect marks. No network and no
// spawn: liveness of other processes is injected.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync, readFileSync, writeFileSync, readdirSync, utimesSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { novaCorrida, abrirEstado, travar, pidVivo, marcarEfeito, efeitoPendente } from '../src/estado.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'estado '));

test('novaCorrida: data local com quatro caracteres e ordem de texto igual à ordem de data', () => {
  const id = novaCorrida(new Date(2026, 0, 5, 7, 8, 9), () => 0);
  assert.equal(id, '20260105-070809-aaaa');
  assert.match(novaCorrida(), /^\d{8}-\d{6}-[a-z0-9]{4}$/);
  assert.match(novaCorrida(new Date(), () => 0.999999), /-9999$/);
  assert.ok(id < novaCorrida(new Date(2026, 0, 5, 7, 8, 10), () => 0));
});

test('abrirEstado: grava por rename, não deixa .tmp e devolve o último estado; ausente ou inválido é null', () => {
  const pasta = join(tmp(), 'corrida');
  const estado = abrirEstado(pasta);
  assert.equal(estado.ler(), null);
  estado.gravar({ esquema: 1, proximaWave: 1 });
  estado.gravar({ esquema: 1, proximaWave: 2 });
  assert.deepEqual(estado.ler(), { esquema: 1, proximaWave: 2 });
  assert.deepEqual(readdirSync(pasta), ['estado.json']);
  writeFileSync(`${estado.arquivo}.tmp`, '{"esquema":1,"proxi');
  assert.equal(estado.ler().proximaWave, 2, 'resto de gravação interrompida não vale como estado');
  estado.gravar({ esquema: 1, proximaWave: 3 });
  assert.ok(!existsSync(`${estado.arquivo}.tmp`));
  writeFileSync(estado.arquivo, '{"esquema":');
  assert.equal(estado.ler(), null);
});

test('travar: pid vivo recusa e informa o dono; pid morto é assumido', () => {
  const pasta = tmp();
  const agora = () => new Date('2026-12-21T10:00:00Z');
  assert.equal(travar(pasta, { pid: 111, agora }).ok, true);
  const recusa = travar(pasta, { pid: 222, vivo: () => true });
  assert.deepEqual(recusa, { ok: false, dono: { pid: 111, desde: '2026-12-21T10:00:00.000Z' } });
  const assumiu = travar(pasta, { pid: 222, vivo: () => false });
  assert.equal(assumiu.ok, true);
  assert.deepEqual(assumiu.assumida, { pid: 111, desde: '2026-12-21T10:00:00.000Z' });
  assert.equal(JSON.parse(readFileSync(join(pasta, 'corrida.lock'), 'utf8')).pid, 222);
});

test('travar: o próprio pid retoma, liberar não apaga a trava de outro e trava corrompida é assumida', () => {
  const pasta = tmp();
  const arquivo = join(pasta, 'corrida.lock');
  const minha = travar(pasta);
  assert.equal(minha.ok, true);
  assert.equal(minha.assumida, null);
  assert.equal(travar(pasta).ok, true);
  writeFileSync(arquivo, JSON.stringify({ pid: 999, desde: 'x' }));
  minha.liberar();
  assert.ok(existsSync(arquivo), 'a trava agora é de outro processo');
  writeFileSync(arquivo, '{"pid":');
  // Unreadable and just created: someone is between the exclusive create and the write.
  assert.deepEqual(travar(pasta), { ok: false, dono: { pid: null, desde: null } });
  const haUmMinuto = new Date(Date.now() - 60000);
  utimesSync(arquivo, haUmMinuto, haUmMinuto);
  const assumiu = travar(pasta);
  assert.equal(assumiu.ok, true);
  assert.deepEqual(assumiu.assumida, { pid: null, desde: null });
  assumiu.liberar();
  assert.ok(!existsSync(arquivo));
});

test('pidVivo: o próprio processo está vivo; valor inválido não', () => {
  assert.equal(pidVivo(process.pid), true);
  assert.equal(pidVivo(0), false);
  assert.equal(pidVivo(null), false);
  assert.equal(pidVivo(2 ** 30), false);
});

test('marcarEfeito e efeitoPendente: não iniciado, incerto e concluído, sem mutar o estado', () => {
  const inicial = Object.freeze({ esquema: 1, efeitos: Object.freeze({}) });
  assert.equal(efeitoPendente(inicial, 1, 'agente'), 'nao-iniciado');
  const antes = marcarEfeito(inicial, { wave: 1, efeito: 'agente', fase: 'antes', dados: { sha: 'abc' } });
  assert.equal(efeitoPendente(antes, 1, 'agente'), 'incerto');
  assert.equal(antes.efeitos['1:agente'].depois, null);
  assert.equal(efeitoPendente(antes, 2, 'agente'), 'nao-iniciado');
  const depois = marcarEfeito(antes, { wave: 1, efeito: 'agente', fase: 'depois', dados: { ok: true } });
  assert.equal(efeitoPendente(depois, 1, 'agente'), 'concluido');
  assert.equal(depois.efeitos['1:agente'].sha, 'abc');
  assert.equal(depois.efeitos['1:agente'].antes, antes.efeitos['1:agente'].antes);
  assert.equal(efeitoPendente(antes, 1, 'agente'), 'incerto', 'o estado anterior não muda');
  const deNovo = marcarEfeito(depois, { wave: 1, efeito: 'agente', fase: 'antes' });
  assert.equal(efeitoPendente(deNovo, 1, 'agente'), 'incerto', 'nova tentativa volta a ser incerta');
});
