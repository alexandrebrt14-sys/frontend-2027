// Build of the reference scenario: copies every HTML and CSS file of this folder to dist/ and fails
// when an HTML file is not well closed, so a broken wave shows up as a broken build.
import { mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
let arquivos = 0;
for (const nome of readdirSync('.')) {
  if (!/\.(html|css|js|svg|webp|png|jpg|woff2)$/.test(nome)) continue;
  const conteudo = readFileSync(nome);
  if (nome.endsWith('.html') && !/<\/html>\s*$/.test(conteudo.toString('utf8'))) {
    console.error(`${nome}: falta fechar </html>`);
    process.exit(1);
  }
  writeFileSync(join('dist', nome), conteudo);
  arquivos++;
}
console.log(`build ok: ${arquivos} arquivos em dist/`);
