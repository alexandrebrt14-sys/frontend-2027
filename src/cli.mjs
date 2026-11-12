#!/usr/bin/env node
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { contrastRatio, LIMITES } from './algoritmos/cor.mjs';
import { tonalScale, themePairs, categoricalSeries, paletteToCss } from './algoritmos/paleta.mjs';
import { fluidScale } from './algoritmos/tipografia.mjs';
import { auditSvg } from './algoritmos/auditoria-svg.mjs';
import { auditCss } from './algoritmos/auditoria-css.mjs';
import { listCategories, loadCategory } from './categorias.mjs';
import { Roteador } from './roteador.mjs';
import { runPipeline, simulate } from './pipeline.mjs';
import { loadEnv } from './env.mjs';

const AJUDA = `frontend-2027

Comandos:
  categorias                               lista as categorias
  contraste <cor1> <cor2>                  razão WCAG e níveis atendidos
  paleta --matiz <graus> [--croma 0.16] [--series 6] [--css nome]
  tipografia [--base 16,18] [--razao terca-menor,terca-maior]
  auditar-svg <arquivo.svg>
  auditar-css <arquivo>
  gerar <categoria> --brief <texto|arquivo> [--simular] [--teto 1.00] [--saida pasta]
`;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    matiz: { type: 'string' }, croma: { type: 'string' }, series: { type: 'string' }, css: { type: 'string' },
    base: { type: 'string' }, razao: { type: 'string' },
    brief: { type: 'string' }, simular: { type: 'boolean' }, teto: { type: 'string' }, saida: { type: 'string' },
  },
});

const [comando, ...args] = positionals;
const imprimir = (o) => console.log(typeof o === 'string' ? o : JSON.stringify(o, null, 2));
const lerTexto = (v) => (v && existsSync(v) ? readFileSync(v, 'utf8') : v);

async function main() {
  switch (comando) {
    case 'categorias':
      for (const c of listCategories()) console.log(`${c.nome.padEnd(22)} ${c.titulo}`);
      return;
    case 'contraste': {
      const r = contrastRatio(args[0], args[1]);
      imprimir({ razao: Number(r.toFixed(2)), atende: Object.keys(LIMITES).filter((k) => r >= LIMITES[k]) });
      return;
    }
    case 'paleta': {
      const escala = tonalScale(Number(values.matiz ?? 250), Number(values.croma ?? 0.16));
      if (values.css) return imprimir(paletteToCss(values.css, escala));
      imprimir({ escala, pares: themePairs(escala), series: categoricalSeries(Number(values.series ?? 6)) });
      return;
    }
    case 'tipografia':
      imprimir(fluidScale({
        base: values.base ? values.base.split(',').map(Number) : undefined,
        razao: values.razao ? values.razao.split(',') : undefined,
      }));
      return;
    case 'auditar-svg':
    case 'auditar-css': {
      const r = (comando === 'auditar-svg' ? auditSvg : auditCss)(readFileSync(args[0], 'utf8'));
      imprimir(r);
      process.exitCode = r.aprovado ? 0 : 1;
      return;
    }
    case 'gerar': {
      const categoria = loadCategory(args[0]);
      const brief = lerTexto(values.brief);
      if (!brief) throw new Error('Informe --brief com texto ou caminho de arquivo');
      const roteador = new Roteador({ env: loadEnv(), teto: Number(values.teto ?? 1) });
      if (values.simular) return imprimir(simulate(categoria, brief, roteador));
      const r = await runPipeline(categoria, brief, roteador, { log: (m) => console.error(`> ${m}`) });
      const pasta = values.saida || join('saida', `${categoria.nome}-${Date.now()}`);
      mkdirSync(pasta, { recursive: true });
      writeFileSync(join(pasta, `artefato.${categoria.extensao || 'txt'}`), r.artefato);
      writeFileSync(join(pasta, 'relatorio.json'), JSON.stringify({ ...r, artefato: undefined }, null, 2));
      imprimir({ pasta, aprovado: r.portoes.aprovado, corrigido: r.corrigido, custoTotal: r.custoTotal });
      return;
    }
    default:
      console.log(AJUDA);
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
