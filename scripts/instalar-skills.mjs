#!/usr/bin/env node
// Copies the repository skills into the skills folder of one or more coding agents.
//   --destino claude,codex  known names become each agent's skills folder inside the user's home
//   --destino <pasta>       a single folder (for example a project's .claude/skills)
//   --simular               only reports what would change
// Default: ~/.claude/skills. FRONTEND_2027_HOME replaces the home folder (tests only).
import { createHash } from 'node:crypto';
import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: { destino: { type: 'string' }, simular: { type: 'boolean', default: false } } });
const origem = resolve(fileURLToPath(new URL('../skills/', import.meta.url)));
const simular = values.simular;
const MARCA = '.frontend-2027.json';
const AGENTES = { claude: '.claude', codex: '.codex' };

// Skills retired in the domain taxonomy (12/11/2026); removed from the destination so agents never
// load two skills for the same domain.
const APOSENTADAS = ['guias-leadlovers', 'iteracao-visual-dirigida', 'formatos-visuais', 'painel-denso', 'video-exuberante', 'pacote-de-pecas'];

// Validated as a whole before anything is written.
function destinos(valor) {
  const home = process.env.FRONTEND_2027_HOME || homedir();
  const pasta = (nome) => join(home, AGENTES[nome], 'skills');
  if (valor === undefined) return [pasta('claude')];
  const partes = valor.split(',').map((p) => p.trim());
  if (partes.some((p) => !p)) throw new Error(`--destino vazio ou com item vazio: "${valor}". Use claude, codex ou um caminho.`);
  const conhecidas = partes.filter((p) => Object.hasOwn(AGENTES, p));
  if (conhecidas.length === partes.length) return [...new Set(partes)].map(pasta);
  if (conhecidas.length) throw new Error(`--destino mistura nome de agente e caminho: ${valor}. Use nomes (claude,codex) ou uma pasta só.`);
  if (!/[\\/]/.test(valor)) throw new Error(`--destino desconhecido: ${valor}. Use claude, codex ou um caminho, por exemplo ./${valor}`);
  return [valor];
}

const arquivos = (pasta, base = pasta) => readdirSync(pasta, { withFileTypes: true }).flatMap((e) => {
  const caminho = join(pasta, e.name);
  return e.isDirectory() ? arquivos(caminho, base) : [relative(base, caminho).split(sep).join('/')];
});

const dentro = (pasta, alvo) => alvo === pasta || alvo.startsWith(pasta + sep);

// Relative links that leave the skills folder would break once installed: point them at this clone.
// Links to sibling skills stay relative, because the sibling is installed next to this one.
function reescreverLinks(texto, arquivo) {
  return texto.replace(/(\]\()([^)\s]+)(\))/g, (inteiro, abre, link, fecha) => {
    if (/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(link)) return inteiro;
    const [caminho, ...ancora] = link.split('#');
    const alvo = resolve(dirname(arquivo), caminho);
    if (dentro(origem, alvo)) return inteiro;
    const absoluto = [alvo.split(sep).join('/'), ...ancora].join('#');
    return `${abre}${/[\s()]/.test(absoluto) ? `<${absoluto}>` : absoluto}${fecha}`;
  });
}

function conteudoDe(skill) {
  return arquivos(join(origem, skill)).map((rel) => {
    const arquivo = join(origem, skill, rel);
    const bruto = readFileSync(arquivo);
    return [rel, rel.endsWith('.md') ? Buffer.from(reescreverLinks(bruto.toString('utf8'), arquivo)) : bruto];
  });
}

const sha = (dados) => createHash('sha256').update(dados).digest('hex');

// What the last run distributed, file by file. Missing, unreadable or old format means "unknown".
function marcaDe(pasta) {
  try {
    return JSON.parse(readFileSync(join(pasta, MARCA), 'utf8')).arquivos ?? {};
  } catch {
    return {};
  }
}

const eLink = (caminho) => lstatSync(caminho, { throwIfNoEntry: false })?.isSymbolicLink() ?? false;

// First symbolic link among the skill folder and every folder and file the run would write through.
function linkNoCaminho(alvo, rels) {
  if (eLink(alvo)) return alvo;
  for (const rel of rels) {
    let atual = alvo;
    for (const parte of rel.split('/')) {
      atual = join(atual, parte);
      if (eLink(atual)) return atual;
    }
  }
  return null;
}

function guardar(destino, data, skill) {
  const alvo = join(destino, '..', 'skills-anteriores', data, skill);
  if (!simular) cpSync(join(destino, skill), alvo, { recursive: true });
  console.log(`${simular ? 'guardaria' : 'guardada'} a cópia antiga de ${skill} em ${resolve(alvo)}`);
}

function instalar(destino, data) {
  if (!simular) mkdirSync(destino, { recursive: true });
  for (const nome of APOSENTADAS) {
    const alvo = join(destino, nome);
    if (!existsSync(join(alvo, 'SKILL.md')) || lstatSync(alvo).isSymbolicLink()) continue;
    guardar(destino, data, nome);
    if (!simular) rmSync(alvo, { recursive: true });
    console.log(`${simular ? 'removeria' : 'removida'} (aposentada): ${nome}`);
  }

  for (const skill of readdirSync(origem)) {
    if (!existsSync(join(origem, skill, 'SKILL.md'))) continue;
    const alvo = join(destino, skill);
    const novos = conteudoDe(skill);
    // Writing through a link would change whatever it points at, outside the installed skill.
    const link = linkNoCaminho(alvo, [...novos.map(([rel]) => rel), MARCA]);
    if (link) {
      console.log(`pulada: ${skill}, porque ${link} é um link simbólico; nada dela foi escrito`);
      continue;
    }
    const existe = existsSync(alvo);
    if (existe && realpathSync(alvo) === realpathSync(join(origem, skill))) {
      console.log(`pulada: ${skill} em ${alvo} é a própria pasta do repositório`);
      continue;
    }
    const mudam = novos.filter(([rel, dados]) => !existsSync(join(alvo, rel)) || !readFileSync(join(alvo, rel)).equals(dados));
    const estado = !existe ? 'nova' : mudam.length ? 'diferente' : 'igual';
    // Owner's work: a file about to be overwritten that is not what the last run distributed.
    const marca = marcaDe(alvo);
    if (mudam.some(([rel]) => existsSync(join(alvo, rel)) && marca[rel] !== sha(readFileSync(join(alvo, rel))))) guardar(destino, data, skill);
    if (simular) {
      console.log(`${estado}: ${skill} -> ${alvo}`);
      continue;
    }
    for (const [rel, dados] of novos) {
      mkdirSync(dirname(join(alvo, rel)), { recursive: true });
      writeFileSync(join(alvo, rel), dados);
    }
    const distribuidos = Object.fromEntries(novos.map(([rel, dados]) => [rel, sha(dados)]));
    if (JSON.stringify(marca) !== JSON.stringify(distribuidos)) {
      writeFileSync(join(alvo, MARCA), `${JSON.stringify({ instaladoEm: new Date().toISOString(), arquivos: distribuidos }, null, 2)}\n`);
    }
    console.log(`instalada (${estado}): ${skill} -> ${alvo}`);
  }
}

// One folder per run, down to the millisecond, so a second run never overwrites a saved copy.
const data = new Date().toISOString().replace(/[:.]/g, '-');
let pastas;
try {
  pastas = destinos(values.destino);
} catch (erro) {
  console.error(erro.message);
  process.exit(1);
}
for (const destino of pastas) instalar(destino, data);
if (simular) console.log('simulação: nada foi gravado');
