// Static server of the local measure: the build output of a run, served on 127.0.0.1 only, with no cache,
// never outside the served folder. No dependency.
import { createServer } from 'node:http';
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';

const SAIDAS = ['dist', 'out', 'build', '_site', 'public'];
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
  '.wasm': 'application/wasm', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.xml': 'application/xml',
  '.webmanifest': 'application/manifest+json',
};

const eArquivo = (caminho) => { try { return statSync(caminho).isFile(); } catch { return false; } };

// The folder to serve: a build output with an index.html, or the root itself when it has one.
export function findStaticOutput(pasta) {
  if (!pasta) return null;
  for (const nome of SAIDAS) if (existsSync(join(pasta, nome, 'index.html'))) return join(pasta, nome);
  return existsSync(join(pasta, 'index.html')) ? resolve(pasta) : null;
}

export async function startStaticServer(pasta, { porta = 0 } = {}) {
  const raiz = realpathSync(resolve(pasta));
  const dentro = (caminho) => {
    try { const real = realpathSync(caminho); return real === raiz || real.startsWith(raiz + sep); } catch { return false; }
  };
  const servidor = createServer((pedido, resposta) => {
    const responder = (codigo, cabecalhos = {}, corpo = '') => { resposta.writeHead(codigo, { 'cache-control': 'no-store', ...cabecalhos }); resposta.end(pedido.method === 'HEAD' ? undefined : corpo); };
    try {
      const { pathname, search } = new URL(pedido.url, 'http://local');
      const partes = decodeURIComponent(pathname).split(/[\\/]/).filter(Boolean);
      // Dot files (.git, .env) never leave, even when the served folder is a project root.
      if (partes.some((p) => p.startsWith('.') && p !== '.well-known')) return responder(404);
      const alvo = join(raiz, ...partes);
      let arquivo = [alvo, `${alvo}.html`].find(eArquivo);
      if (!arquivo && eArquivo(join(alvo, 'index.html'))) {
        // With the final slash, relative assets resolve as they do on a static host.
        if (!pathname.endsWith('/')) return responder(301, { location: `/${partes.map(encodeURIComponent).join('/')}/${search}` });
        arquivo = join(alvo, 'index.html');
      }
      if (!arquivo || !dentro(arquivo)) return responder(404);
      return responder(200, { 'content-type': TIPOS[extname(arquivo).toLowerCase()] ?? 'application/octet-stream' }, readFileSync(arquivo));
    } catch { return responder(400); }
  });
  await new Promise((ok, falha) => { servidor.once('error', falha); servidor.listen(porta, '127.0.0.1', ok); });
  return {
    url: `http://127.0.0.1:${servidor.address().port}/`,
    fechar: () => new Promise((ok) => { servidor.close(() => ok()); servidor.closeAllConnections(); }),
  };
}
