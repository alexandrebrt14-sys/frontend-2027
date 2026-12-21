// Git for the executor tests: a fake one answered in memory and the real one, both with the shape the
// runner gives runEvolution ({ ok, saida, erro }). Not a test file.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

export const SHA_FALSO = 'abcdef1234567890abcdef1234567890abcdef12';

// `aposReset` is the HEAD answered after a reset: by default the SHA the reset asked for; another value
// plays a reset that reports success and does not take.
export const gitFalso = ({ aposReset = null } = {}) => {
  const chamadas = [];
  let head = SHA_FALSO;
  const git = (args) => {
    chamadas.push(args.join(' '));
    const [verbo, sub] = args;
    let saida = '';
    // Only what is asked about HEAD answers with a SHA; --show-prefix stays empty (repository root).
    if (verbo === 'rev-parse') saida = args.includes('--is-inside-work-tree') ? 'true\n' : args.includes('HEAD') ? `${head}\n` : '';
    else if (verbo === 'worktree' && sub === 'add') mkdirSync(args.slice(2).find((a, i, xs) => !a.startsWith('-') && xs[i - 1] !== '-b'), { recursive: true });
    else if (verbo === 'reset') head = aposReset ?? args.at(-1);
    return { ok: true, saida, erro: '' };
  };
  git.chamadas = chamadas;
  return git;
};

export const gitReal = (args, cwd) => {
  try {
    const saida = execFileSync('git', ['-c', 'user.name=Teste', '-c', 'user.email=teste@example.invalid', '-c', 'core.autocrlf=false', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { ok: true, saida, erro: '' };
  } catch (e) {
    return { ok: false, saida: String(e.stdout ?? ''), erro: String(e.stderr || e.message) };
  }
};
