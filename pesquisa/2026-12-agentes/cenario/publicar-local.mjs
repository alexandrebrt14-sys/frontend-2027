// "Preview deploy" of the reference scenario: copies dist/ of the current folder (the run's worktree)
// to the served folder. Runs as the --previa command, so the wave goes through publish and sentinel.
// Usage: node publicar-local.mjs <pasta servida>
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const [, , destino] = process.argv;
if (!destino) { console.error('Uso: node publicar-local.mjs <pasta servida>'); process.exit(1); }
if (!existsSync('dist')) { console.error('dist/ não existe: rode o build antes de publicar'); process.exit(1); }
mkdirSync(destino, { recursive: true });
for (const nome of readdirSync(destino)) rmSync(join(destino, nome), { recursive: true, force: true });
cpSync('dist', destino, { recursive: true });
console.log(`publicado: dist/ -> ${destino}`);
