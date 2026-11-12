// Minimal .env loader. Never logs values.
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

export function parseEnv(texto) {
  const saida = {};
  for (const linha of texto.split(/\r?\n/)) {
    const m = linha.match(/^\s*(?:export\s+)?([A-Za-z_][\w]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let valor = m[2];
    if (/^(['"]).*\1$/.test(valor)) valor = valor.slice(1, -1);
    else valor = valor.replace(/\s+#.*$/, '');
    saida[m[1]] = valor;
  }
  return saida;
}

export function loadEnv(raiz = process.cwd()) {
  const arquivos = [process.env.FRONTEND2027_ENV_FILE, resolve(raiz, '.env')].filter(Boolean);
  const env = {};
  for (const arquivo of arquivos) {
    // Later files win: the local .env overrides the shared one.
    if (existsSync(arquivo)) Object.assign(env, parseEnv(readFileSync(arquivo, 'utf8')));
  }
  return { ...env, ...process.env };
}
