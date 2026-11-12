// Category registry: each folder in categorias/ has categoria.json, README.md and prompts/.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ_CATEGORIAS = fileURLToPath(new URL('../categorias/', import.meta.url));
export const PROMPTS_OBRIGATORIOS = ['planejar.md', 'gerar.md', 'revisar.md'];

export function listCategories(raiz = RAIZ_CATEGORIAS) {
  return readdirSync(raiz, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => loadCategory(d.name, raiz));
}

export function loadCategory(nome, raiz = RAIZ_CATEGORIAS) {
  const pasta = join(raiz, nome);
  const arquivo = join(pasta, 'categoria.json');
  if (!existsSync(arquivo)) throw new Error(`Categoria sem categoria.json: ${nome}`);
  const meta = JSON.parse(readFileSync(arquivo, 'utf8'));
  const prompts = {};
  for (const p of PROMPTS_OBRIGATORIOS) {
    const caminho = join(pasta, 'prompts', p);
    prompts[p.replace('.md', '')] = existsSync(caminho) ? readFileSync(caminho, 'utf8') : null;
  }
  return { nome, pasta, ...meta, prompts };
}

// Fills {{chave}} placeholders.
export function fillTemplate(modelo, valores) {
  return modelo.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => (k in valores ? String(valores[k]) : `{{${k}}}`));
}
