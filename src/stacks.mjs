// Stack registry: reads stacks/<name>.json and builds npm install commands per layer.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const RAIZ_STACKS = fileURLToPath(new URL('../stacks/', import.meta.url));

export function loadStack(nome = 'exuberante', raiz = RAIZ_STACKS) {
  return JSON.parse(readFileSync(`${raiz}${nome}.json`, 'utf8'));
}

export const RAIZ_CATALOGO = fileURLToPath(new URL('../bibliotecas/catalogo.json', import.meta.url));
export const DIAS_DADO_VELHO = 90;
const dataAtual = () => new Date().toISOString().slice(0, 10);

// Age of a dated record, said only when it is older than 90 days.
export function idadeDoDado(conferidoEm, hoje = dataAtual()) {
  const dias = Math.floor((Date.parse(hoje) - Date.parse(conferidoEm)) / 86400000);
  return dias > DIAS_DADO_VELHO ? `conferido há ${dias} dias` : null;
}

// Age of the oldest item of the library catalog, for outputs that recommend a library.
export function idadeDoCatalogo(hoje, arquivo = RAIZ_CATALOGO) {
  const datas = JSON.parse(readFileSync(arquivo, 'utf8')).recursos.map((r) => r.conferidoEm).filter(Boolean).sort();
  return idadeDoDado(datas[0], hoje);
}

const fixar = ([pacote, versao]) => (versao ? `${pacote}@${versao}` : pacote);

// Returns { dependencias, dev, comandos } for the chosen layers (all when empty).
export function installPlan(stack, camadas = [], { hoje } = {}) {
  const escolhidas = stack.camadas.filter((c) => !camadas.length || camadas.includes(c.camada));
  const desconhecidas = camadas.filter((c) => !stack.camadas.some((x) => x.camada === c));
  if (desconhecidas.length) throw new Error(`Camada desconhecida: ${desconhecidas.join(', ')}`);
  const dependencias = escolhidas.flatMap((c) => Object.entries(c.pacotes || {}).map(fixar));
  const dev = escolhidas.flatMap((c) => Object.entries(c.dev || {}).map(fixar));
  const comandos = [];
  if (dependencias.length) comandos.push(`npm install ${dependencias.join(' ')}`);
  if (dev.length) comandos.push(`npm install -D ${dev.join(' ')}`);
  if (dependencias.some((d) => d.startsWith('shadcn'))) comandos.push('npx shadcn@latest init');
  const idade = idadeDoDado(stack.revisado, hoje);
  const nativos = [...new Set(escolhidas.flatMap((c) => c.nativos ?? []))];
  return { camadas: escolhidas.map((c) => c.camada), dependencias, dev, comandos, ...(nativos.length ? { nativos } : {}), ...(idade ? { idade } : {}) };
}
