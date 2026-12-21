// Append-only trace of a run: one JSON line per event in eventos.jsonl. A run that dies in the middle of
// a write leaves at most one broken line, which reading skips.
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const lerTexto = (arquivo) => {
  try { return readFileSync(arquivo, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return ''; throw e; }
};

export function abrirRastro(pasta, { corrida = null, tentativa = null, agora = () => new Date() } = {}) {
  mkdirSync(pasta, { recursive: true });
  const arquivo = join(pasta, 'eventos.jsonl');
  // Close a half-written last line, or the first event of the resumed run would be glued to it.
  const anterior = lerTexto(arquivo);
  if (anterior && !anterior.endsWith('\n')) appendFileSync(arquivo, '\n');
  return {
    arquivo,
    registrar(evento) {
      const gravado = { t: agora().toISOString(), corrida, tentativa, ...evento };
      appendFileSync(arquivo, `${JSON.stringify(gravado)}\n`);
      return gravado;
    },
  };
}

export function lerRastro(arquivo) {
  const eventos = [];
  for (const linha of lerTexto(arquivo).split('\n')) {
    if (!linha.trim()) continue;
    try {
      const evento = JSON.parse(linha);
      if (evento && typeof evento === 'object' && !Array.isArray(evento)) eventos.push(evento);
    } catch { /* broken or incomplete line */ }
  }
  return eventos;
}
