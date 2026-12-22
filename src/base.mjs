// The base shared between sites: corridas.jsonl (one line per wave) and licoes.jsonl, append only, one
// appendFileSync per line so two runs at once never mix their lines. Above the cap the oldest lines leave.
import { appendFileSync, closeSync, mkdirSync, openSync, readFileSync, readSync, renameSync, rmdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

export const TETO_DA_BASE = 5 * 1024 * 1024;

// The base follows the output folder of the run: saida/evolucao/<host> shares saida/base; any other
// folder keeps its base inside, so nothing outside it is written.
export function pastaDaBase(pastaDoHost) {
  const pai = dirname(pastaDoHost);
  return basename(pai) === 'evolucao' ? join(dirname(pai), 'base') : join(pastaDoHost, 'base');
}

const tamanho = (arquivo) => { try { return statSync(arquivo).size; } catch (e) { if (e.code === 'ENOENT') return 0; throw e; } };
function ultimoByte(arquivo, bytes) {
  const fd = openSync(arquivo, 'r');
  try {
    const b = Buffer.alloc(1);
    readSync(fd, b, 0, 1, bytes - 1);
    return b[0];
  } finally { closeSync(fd); }
}

const TRAVA_ABANDONADA_MS = 30000;
const dormir = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
// One lock folder per file (mkdir is atomic), for appending and trimming alike, so no line is added
// between the read and the rename of a trim. Returns the release, or null when it never came.
function travarArquivo(arquivo) {
  const trava = `${arquivo}.trava`;
  for (let tentativa = 0; tentativa < 20; tentativa++) {
    try {
      mkdirSync(trava);
      return () => { try { rmdirSync(trava); } catch { /* taken as abandoned by another run */ } };
    } catch {
      try { if (Date.now() - statSync(trava).mtimeMs > TRAVA_ABANDONADA_MS) rmdirSync(trava); } catch { /* released meanwhile */ }
      dormir(25);
    }
  }
  return null;
}

export function abrirBase(pasta = 'saida/base', { teto = TETO_DA_BASE, aviso = () => {} } = {}) {
  // Trimming rewrites through a temporary file of this process; it goes a bit below the cap to be rare.
  const podar = (arquivo) => {
    const linhas = readFileSync(arquivo, 'utf8').split('\n').filter((l) => l.trim());
    let bytes = 0;
    let inicio = linhas.length;
    while (inicio > 0 && bytes + Buffer.byteLength(linhas[inicio - 1]) + 1 <= teto * 0.9) bytes += Buffer.byteLength(linhas[--inicio]) + 1;
    const temporario = `${arquivo}.${process.pid}.tmp`;
    writeFileSync(temporario, linhas.slice(inicio).map((l) => `${l}\n`).join(''));
    try { renameSync(temporario, arquivo); } catch (e) { rmSync(temporario, { force: true }); aviso(`base: não foi possível podar ${arquivo} (${e.code})`); }
  };
  const gravar = (nome, valor) => {
    mkdirSync(pasta, { recursive: true });
    const arquivo = join(pasta, nome);
    const soltar = travarArquivo(arquivo);
    try {
      const bytes = tamanho(arquivo);
      // A half-written last line is closed first, or this one would be glued to it.
      const quebra = bytes && ultimoByte(arquivo, bytes) !== 10 ? '\n' : '';
      appendFileSync(arquivo, `${quebra}${JSON.stringify(valor)}\n`);
      // Without the lock the line still goes in; trimming waits for another time.
      if (!soltar) aviso(`base: ${nome} em uso por outra corrida; linha acrescentada sem podar`);
      else if (tamanho(arquivo) > teto) podar(arquivo);
    } finally { soltar?.(); }
  };
  const ler = (nome) => {
    let texto;
    try { texto = readFileSync(join(pasta, nome), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return []; throw e; }
    let quebradas = 0;
    const linhas = texto.split('\n').filter((l) => l.trim()).flatMap((l) => {
      try {
        const v = JSON.parse(l);
        if (v && typeof v === 'object' && !Array.isArray(v)) return [v];
      } catch { /* counted below */ }
      quebradas++;
      return [];
    });
    if (quebradas) aviso(`base: ${quebradas} linha(s) ilegível(is) em ${nome}, ignorada(s)`);
    return linhas;
  };
  return {
    pasta,
    registrarCorrida: (linha) => gravar('corridas.jsonl', linha),
    registrarLicao: (licao) => gravar('licoes.jsonl', licao),
    lerCorridas: () => ler('corridas.jsonl'),
    lerLicoes: () => ler('licoes.jsonl'),
  };
}
