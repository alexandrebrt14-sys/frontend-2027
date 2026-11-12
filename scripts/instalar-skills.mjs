#!/usr/bin/env node
// Copies the repository skills into the user's Claude Code skills folder (~/.claude/skills).
// Pass --destino <pasta> to install elsewhere (for example a project's .claude/skills).
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: { destino: { type: 'string' } } });
const origem = fileURLToPath(new URL('../skills/', import.meta.url));
const destino = values.destino || join(homedir(), '.claude', 'skills');
mkdirSync(destino, { recursive: true });

// Skills retired in the domain taxonomy (12/11/2026); removed from the destination so agents never
// load two skills for the same domain.
const APOSENTADAS = ['guias-leadlovers', 'iteracao-visual-dirigida', 'formatos-visuais', 'painel-denso', 'video-exuberante', 'pacote-de-pecas'];
for (const nome of APOSENTADAS) {
  const alvo = join(destino, nome);
  if (existsSync(join(alvo, 'SKILL.md'))) {
    rmSync(alvo, { recursive: true });
    console.log(`removida (aposentada): ${nome}`);
  }
}

for (const nome of readdirSync(origem)) {
  if (!existsSync(join(origem, nome, 'SKILL.md'))) continue;
  cpSync(join(origem, nome), join(destino, nome), { recursive: true });
  console.log(`instalada: ${nome} -> ${join(destino, nome)}`);
}
