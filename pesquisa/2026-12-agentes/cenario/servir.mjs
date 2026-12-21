// Static server of the reference scenario, with no dependency. Serves the folder that plays the role
// of "what is on the air": publicar-local.mjs copies dist/ there, and the orchestrator reads it by HTTP.
// Usage: node servir.mjs <pasta servida> [porta]
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, normalize, extname, resolve } from 'node:path';

const [, , pasta, porta = '4173'] = process.argv;
if (!pasta) { console.error('Uso: node servir.mjs <pasta servida> [porta]'); process.exit(1); }
const raiz = resolve(pasta);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

createServer((req, res) => {
  const caminho = normalize(decodeURIComponent(new URL(req.url, 'http://local').pathname)).replace(/^([\\/])+/, '');
  let arquivo = join(raiz, caminho || 'index.html');
  if (!arquivo.startsWith(raiz)) { res.writeHead(403).end(); return; }
  if (existsSync(arquivo) && statSync(arquivo).isDirectory()) arquivo = join(arquivo, 'index.html');
  if (!existsSync(arquivo)) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('não encontrado'); return; }
  res.writeHead(200, { 'content-type': TIPOS[extname(arquivo)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(arquivo));
}).listen(Number(porta), '127.0.0.1', () => console.log(`servindo ${raiz} em http://127.0.0.1:${porta}/ (pid ${process.pid})`));
