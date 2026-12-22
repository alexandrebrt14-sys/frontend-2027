// Maintenance script: learns the router's term weights from avaliacoes/corpus-gatilhos.jsonl and
// writes categorias/modelo-roteador.json. Every fifth line of the corpus (index % 5 == 0) is kept
// out of the learning, to check the result. Run: node scripts/derivar-roteador.mjs
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, termos } from '../src/taxonomia.mjs';

const VERSAO = 1;
const APOIO_MINIMO = 4;
const TERMOS_POR_CATEGORIA = 150;
const SUAVIZACAO = 0.5;
const PESO = 0.35; // share of the learned sum added to the hand-written trigger score

// Line endings are normalised first, so the same corpus gives the same hash on every checkout.
const conteudo = readFileSync(join(RAIZ, 'avaliacoes', 'corpus-gatilhos.jsonl'), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
const hash = createHash('sha256').update(conteudo).digest('hex').slice(0, 12);
const corpus = conteudo.split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
const aprender = corpus.filter((_, i) => i % 5 !== 0);

const total = new Map(); // term -> number of learning requests that have it
const porCategoria = {};
for (const { pedido, categoria } of aprender) {
  const c = (porCategoria[categoria] ??= { n: 0, termos: new Map() });
  c.n++;
  for (const t of termos(pedido)) {
    c.termos.set(t, (c.termos.get(t) ?? 0) + 1);
    total.set(t, (total.get(t) ?? 0) + 1);
  }
}

// Smoothed log odds ratio of a term inside the category against the other categories.
const chances = (com, todos) => Math.log((com + SUAVIZACAO) / (todos - com + SUAVIZACAO));
const categorias = Object.fromEntries(Object.keys(porCategoria).sort().map((nome) => {
  const { n, termos: contagem } = porCategoria[nome];
  const pesos = [...contagem]
    .filter(([t]) => total.get(t) >= APOIO_MINIMO)
    .map(([t, k]) => [t, Math.round((chances(k, n) - chances(total.get(t) - k, aprender.length - n)) * 100) / 100])
    .filter(([, p]) => p > 0)
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, TERMOS_POR_CATEGORIA);
  return [nome, Object.fromEntries(pesos)];
}));

const arquivo = join(RAIZ, 'categorias', 'modelo-roteador.json');
const linhas = Object.entries(categorias).map(([nome, pesos]) => `    ${JSON.stringify(nome)}: ${JSON.stringify(pesos)}`);
const texto = `{\n  "versao": ${VERSAO},\n  "corpus": ${corpus.length},\n  "hash": "${hash}",\n  "aprendizado": ${aprender.length},\n  "peso": ${PESO},\n  "categorias": {\n${linhas.join(',\n')}\n  }\n}\n`;
writeFileSync(arquivo, texto);
console.log(`categorias/modelo-roteador.json: ${linhas.length} categorias, ${Buffer.byteLength(texto)} bytes`);
