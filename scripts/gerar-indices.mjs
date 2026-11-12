#!/usr/bin/env node
// Generates TAXONOMIA.md and the README of every domain folder in orientacoes/ and receitas/
// from taxonomia.json, categorias/ and the domain modules. Run `npm run indices` after changing
// the taxonomy; tests/taxonomia.test.mjs fails when the generated files are out of date.
import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));

const ler = (p) => readFileSync(join(RAIZ, p), 'utf8').replace(/\r\n/g, '\n');
const primeiraLinha = (p) => ler(p).split('\n').find((l) => l.trim())?.replace(/^#\s*/, '').trim() ?? p;
const fonte = (p) => ler(p).split('\n').find((l) => l.startsWith('Fonte:'))?.replace(/^Fonte:\s*/, '').replace(/\s*Orientação complementar.*$/, '').trim() ?? '';

function exportsDe(modulo) {
  return [...ler(`src/algoritmos/${modulo}`).matchAll(/^export (?:async )?(?:function|const) ([A-Za-z0-9_]+)/gm)].map((m) => m[1]);
}

function categorias() {
  return readdirSync(join(RAIZ, 'categorias')).filter((n) => existsSync(join(RAIZ, 'categorias', n, 'categoria.json')))
    .map((n) => ({ nome: n, ...JSON.parse(ler(`categorias/${n}/categoria.json`)) }));
}

export function gerarIndices() {
  const t = JSON.parse(ler('taxonomia.json'));
  const cats = categorias();
  const saida = {};

  const l = [
    '# Taxonomia do frontend-2027',
    '',
    'Arquivo gerado por `npm run indices` a partir de `taxonomia.json`. Não edite à mão.',
    '',
    'Como um agente usa este mapa:',
    '',
    '1. Rode `node src/cli.mjs plano "<pedido>"`. Ele devolve os domínios na ordem, a categoria do pipeline, as skills a carregar, as decisões com a função de cada uma e os guias principais.',
    `2. Carregue a skill \`${t.orquestrador}\` e depois a skill de cada domínio do plano.`,
    '3. Resolva as decisões na ordem, chamando a função indicada. Abra um guia só quando a decisão pedir mais profundidade.',
    '4. Gere com `node src/cli.mjs gerar <categoria>` e feche com `node src/cli.mjs exuberancia <artefato>`.',
    '',
    `Ordem dos domínios: ${t.ordem.map((d) => `\`${d}\``).join(' > ')}. \`${t.sempre.inicio}\` abre todo plano, \`${t.sempre.base}\` entra como base visual (as ${t.sempre.decisoesDaBase} primeiras decisões quando o pedido não a aciona) e \`${t.sempre.fim}\` fecha.`,
    '',
    '| Domínio | Pergunta | Skill | Categorias | Módulos |',
    '|---|---|---|---|---|',
    ...t.ordem.map((id) => {
      const d = t.dominios[id];
      return `| \`${id}\` | ${d.pergunta} | \`${d.skill}\` | ${d.categorias.map((c) => `\`${c}\``).join(', ') || '-'} | ${d.modulos.map((m) => `\`${m}\``).join(', ')} |`;
    }),
    '',
    '## Fronteiras entre categorias vizinhas',
    '',
    '| Entre | Regra |',
    '|---|---|',
    ...t.fronteiras.map((f) => `| \`${f.entre[0]}\` e \`${f.entre[1]}\` | ${f.regra} |`),
    '',
  ];

  for (const id of t.ordem) {
    const d = t.dominios[id];
    l.push(`## ${d.titulo} (\`${id}\`)`, '', d.pergunta, '', `Skill: \`skills/${d.skill}/SKILL.md\`. Guias: \`orientacoes/${id}/\`. Receitas: \`receitas/${id}/\`.`, '', '### Decisões em ordem', '');
    d.decisoes.forEach((x, i) => l.push(`${i + 1}. ${x.decisao}${x.funcao ? ` — \`${x.funcao}\`` : ''}${x.cli ? ` — \`node src/cli.mjs ${x.cli}\`` : ''}`));
    l.push('', '### Módulos e funções', '');
    for (const m of d.modulos) l.push(`- \`src/algoritmos/${m}\`: ${exportsDe(m).map((e) => `\`${e}\``).join(', ')}`);
    if (d.categorias.length) {
      l.push('', '### Categorias do pipeline', '');
      for (const c of d.categorias) {
        const cat = cats.find((x) => x.nome === c);
        l.push(`- \`${c}\`: ${cat.titulo}. Gatilhos: ${cat.gatilhos.join(', ')}.`);
      }
    }
    l.push('');
  }
  saida['TAXONOMIA.md'] = l.join('\n');

  for (const id of t.ordem) {
    const d = t.dominios[id];
    const g = [`# Guias de ${d.titulo.toLowerCase()}`, '', 'Arquivo gerado por `npm run indices`. Não edite à mão.', '', d.pergunta, '', 'Leia o principal primeiro. Os complementares acrescentam números, receitas e casos; abra só quando a decisão pedir.', '', '| Papel | Guia | Fonte |', '|---|---|---|'];
    for (const o of d.orientacoes) g.push(`| ${o.papel} | [${primeiraLinha(o.arquivo)}](${o.arquivo.split('/').pop()}) | ${fonte(o.arquivo)} |`);
    g.push('');
    saida[`orientacoes/${id}/README.md`] = g.join('\n');

    const pasta = join(RAIZ, 'receitas', id);
    const arquivos = existsSync(pasta) ? readdirSync(pasta).filter((f) => f !== 'README.md').sort() : [];
    const r = [`# Receitas de ${d.titulo.toLowerCase()}`, '', 'Arquivo gerado por `npm run indices`. Não edite à mão.', '', 'Códigos e prompts prontos, copiados das fontes. Use quando a decisão já estiver tomada e faltar a implementação.', '', '| Arquivo | Conteúdo | Tamanho |', '|---|---|---|'];
    for (const f of arquivos) {
      // Size of the content with LF line endings, so Windows (CRLF) and CI (LF) agree.
      const kb = Math.round(Buffer.byteLength(readFileSync(join(pasta, f), 'utf8').replace(/\r\n/g, '\n')) / 1024);
      r.push(`| [${f}](${f}) | ${f.endsWith('.json') ? 'dados em JSON' : primeiraLinha(`receitas/${id}/${f}`).slice(0, 110)} | ${kb} KB |`);
    }
    r.push('');
    saida[`receitas/${id}/README.md`] = r.join('\n');
  }
  return saida;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const arquivos = gerarIndices();
  for (const [p, c] of Object.entries(arquivos)) writeFileSync(join(RAIZ, p), c);
  console.log(`${Object.keys(arquivos).length} índices gerados`);
}
