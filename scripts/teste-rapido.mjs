// The quick suite: tests marked with `lento` (tests/apoio/lento.mjs) skip themselves. `npm test` runs all.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const r = spawnSync(process.execPath, ['--test', 'tests/**/*.test.mjs'], {
  cwd: fileURLToPath(new URL('..', import.meta.url)),
  env: { ...process.env, FRONTEND2027_RAPIDO: '1' },
  stdio: 'inherit',
});
process.exit(r.status ?? 1);
