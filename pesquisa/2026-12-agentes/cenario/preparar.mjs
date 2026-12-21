// Prepares a throwaway copy of the reference scenario: copies site/ to <destino>/alvo, starts a git
// repository with one commit, builds once and publishes to <destino>/servido. Prints the commands of
// the reference run. Nothing here calls an agent or the network.
// Usage: node preparar.mjs <pasta de destino vazia>
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const aqui = dirname(fileURLToPath(import.meta.url));
const destino = process.argv[2] ? resolve(process.argv[2]) : null;
if (!destino) { console.error('Uso: node preparar.mjs <pasta de destino vazia>'); process.exit(1); }
if (existsSync(destino) && readdirSync(destino).length) { console.error(`A pasta ${destino} não está vazia.`); process.exit(1); }

const alvo = join(destino, 'alvo');
const servido = join(destino, 'servido');
mkdirSync(alvo, { recursive: true });
cpSync(join(aqui, 'site'), alvo, { recursive: true });
const git = (...args) => execFileSync('git', ['-c', 'user.name=Cenario', '-c', 'user.email=cenario@example.invalid', '-c', 'core.autocrlf=false', ...args], { cwd: alvo, encoding: 'utf8' });
git('init', '-q');
writeFileSync(join(alvo, '.gitignore'), 'dist/\n');
git('add', '-A');
git('commit', '-q', '-m', 'cenario de referencia: partida');
execFileSync(process.execPath, ['build.mjs'], { cwd: alvo, stdio: 'inherit' });
execFileSync(process.execPath, [join(aqui, 'publicar-local.mjs'), servido], { cwd: alvo, stdio: 'inherit' });

const raiz = resolve(aqui, '..', '..', '..');
const linhas = [
  '',
  `Cenário pronto em ${destino}. Commit de partida: ${git('rev-parse', '--short', 'HEAD').trim()}.`,
  '',
  '1. Num terminal, deixe o servidor no ar:',
  `   node "${join(aqui, 'servir.mjs')}" "${servido}" 4173`,
  '',
  '2. Em outro terminal, na raiz do frontend-2027, rode a corrida de referência (uma wave):',
  `   node src/cli.mjs evoluir http://127.0.0.1:4173/ --repo "${alvo}" --agente claude --modelo sonnet --teto-usd 2 --build "node build.mjs" --previa "node \\"${join(aqui, 'publicar-local.mjs')}\\" \\"${servido}\\"" --semente 7 --ousadia 2 --executar --ate-wave 1`,
  '',
  `3. O rastro fica em saida/evolucao/127.0.0.1/<corrida>/eventos.jsonl (pasta ${join(raiz, 'saida')}).`,
  '   Para seguir de onde parou: node src/cli.mjs evoluir --retomar <pasta da corrida>',
  '',
];
console.log(linhas.join('\n'));
