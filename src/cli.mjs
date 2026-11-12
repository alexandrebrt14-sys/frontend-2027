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
import { loadStack, installPlan } from './stacks.mjs';
import {
  vividPalette, vividPaletteToCss, displayScale, displayScaleToCss, springEasing, MOLAS,
  bentoLayout, bentoCss, densityScore, chartForQuestion, renderTechnique, tableStrategy, graphEngine,
  auditExuberance, ESQUEMAS, chooseVisualFormat, buildVisualPrompt, FORMATOS,
  safeArea, LEGENDA_ACESA, remotionScale, ffmpegExport, frameSampling, storyboard,
} from './algoritmos/index.mjs';

const AJUDA = `frontend-2027

Comandos:
  categorias                               lista as categorias
  contraste <cor1> <cor2>                  razão WCAG e níveis atendidos
  paleta --matiz <graus> [--croma 0.16] [--series 6] [--css nome]
  tipografia [--base 16,18] [--razao terca-menor,terca-maior]
  auditar-svg <arquivo.svg>
  auditar-css <arquivo>
  gerar <categoria> --brief <texto|arquivo> [--simular] [--teto 1.00] [--saida pasta]

Exuberância:
  vibrante --matiz <graus> [--esquema triade|neon|complementar|...] [--fundo escuro|claro] [--vars]
  display [--hero 168] [--razao aurea|oitava|sexta-menor] [--vars]
  mola [--tipo suave|firme|elastica|explosiva|pesada]
  painel <itens.json> [--largura 1440]     bento de 12 colunas, CSS e densidade
  decidir --pergunta <texto> | --pontos <n> | --linhas <n> | --nos <n>
  exuberancia <arquivo>                    pontuação de potência e cara de IA (só sugere)
  stack [--camadas base,movimento,...]     comandos npm da stack exuberante
  formato --intencao <texto> | --id <formato> [--contexto <texto>]   um dos 18 formatos visuais e o prompt em seis blocos
  video [--formato 9:16|16:9|1:1] [--duracao 60]   área segura, legenda acesa, escala Remotion, storyboard, ffmpeg e amostragem de revisão
`;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    matiz: { type: 'string' }, croma: { type: 'string' }, series: { type: 'string' }, css: { type: 'string' },
    base: { type: 'string' }, razao: { type: 'string' },
    esquema: { type: 'string' }, fundo: { type: 'string' }, hero: { type: 'string' }, tipo: { type: 'string' },
    largura: { type: 'string' }, pergunta: { type: 'string' }, pontos: { type: 'string' }, linhas: { type: 'string' },
    nos: { type: 'string' }, camadas: { type: 'string' }, vars: { type: 'boolean' }, intencao: { type: 'string' }, id: { type: 'string' }, contexto: { type: 'string' },
    formato: { type: 'string' }, duracao: { type: 'string' },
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
      process.exitCode = 0;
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
      imprimir({ pasta, forte: r.portoes.forte, sugestoes: r.portoes.sugestoes, corrigido: r.corrigido, custoTotal: r.custoTotal });
      return;
    }
    case 'vibrante': {
      const p = vividPalette({ matiz: Number(values.matiz ?? 285), esquema: values.esquema ?? 'triade', fundo: values.fundo ?? 'escuro' });
      return imprimir(values.vars ? vividPaletteToCss(p) : p);
    }
    case 'display': {
      const e = displayScale({ heroMaxPx: Number(values.hero ?? 168), razao: values.razao ?? 'aurea' });
      return imprimir(values.vars ? displayScaleToCss(e) : e);
    }
    case 'mola':
      return imprimir(springEasing(MOLAS[values.tipo ?? 'elastica']));
    case 'painel': {
      const layout = bentoLayout(JSON.parse(readFileSync(args[0], 'utf8')), { larguraTela: Number(values.largura ?? 1440) });
      return imprimir({ ...layout, densidade: densityScore(layout), css: bentoCss(layout) });
    }
    case 'decidir':
      return imprimir({
        ...(values.pergunta && { grafico: chartForQuestion(values.pergunta) }),
        ...(values.pontos && { desenho: renderTechnique(Number(values.pontos)) }),
        ...(values.linhas && { tabela: tableStrategy({ linhas: Number(values.linhas) }) }),
        ...(values.nos && { grafo: graphEngine(Number(values.nos)) }),
      });
    case 'exuberancia':
      return imprimir(auditExuberance(readFileSync(args[0], 'utf8')));
    case 'formato': {
      if (values.id) return imprimir(buildVisualPrompt(values.id, { contexto: values.contexto ?? '' }));
      if (values.intencao) return imprimir(chooseVisualFormat(values.intencao));
      return imprimir(FORMATOS.map((f) => `${f.id.padEnd(16)} ${f.uso}`).join('\n'));
    }
    case 'video': {
      const formato = values.formato ?? '9:16';
      const duracao = Number(values.duracao ?? 60);
      const area = safeArea(formato);
      return imprimir({
        areaSegura: area,
        legenda: LEGENDA_ACESA,
        escalaRemotion: remotionScale(area.largura),
        storyboard: storyboard(duracao),
        exportar: ffmpegExport('entrada.mp4', 'saida.mp4', { proporcao: formato, legendaSrt: 'legenda.srt' }),
        revisao: frameSampling(duracao),
      });
    }
    case 'stack': {
      const plano = installPlan(loadStack(), values.camadas ? values.camadas.split(',') : []);
      return imprimir(plano);
    }
    default:
      console.log(AJUDA);
      console.log(`Esquemas de cor: ${Object.keys(ESQUEMAS).join(', ')}`);
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
