#!/usr/bin/env node
// Command line of frontend-2027, grouped by domain. Agents start with `plano`.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { listCategories, loadCategory } from './categorias.mjs';
import { Orquestrador } from './orquestrador.mjs';
import { runPipeline, simulate } from './pipeline.mjs';
import { loadEnv } from './env.mjs';
import { loadStack, installPlan } from './stacks.mjs';
import { loadTaxonomy, plan, planToMarkdown } from './taxonomia.mjs';
import { planWaves, wavesToMarkdown } from './waves.mjs';
import { auditRenderedExuberance, combineAudits } from './algoritmos/qualidade/tela.mjs';
import {
  vividPalette, vividPaletteToCss, ESQUEMAS, tonalScale, paletteToCss, categoricalSeries,
  fluidScale, displayScale, displayScaleToCss, springEasing, MOLAS,
  bentoLayout, bentoCss, densityScore,
  chartForQuestion, renderTechnique, tableStrategy, graphEngine,
  chooseVisualFormat, buildVisualPrompt, FORMATOS_VISUAIS,
  safeArea, LEGENDA_ACESA, remotionScale, ffmpegExport, frameSampling, storyboard,
  auditExuberance, auditCss, auditSvg,
} from './algoritmos/index.mjs';

const AJUDA = `frontend-2027: exuberância e profundidade tecnológica em visual, layout e design.

Entrada para agentes:
  waves "<pedido>" [--wave n] [--janela 24000] [--repo pasta] [--json]
                                         lê intenção, escopo e stack do pedido e divide o trabalho em
                                         waves por etapa do frontend, cada uma com o que carregar
  plano "<pedido>" [--json]              domínios, categoria, skills, decisões em ordem, guias e comandos
  taxonomia                              os 9 domínios com pergunta, skill e categorias
  dominio <id>                           decisões, módulos, guias e receitas de um domínio

direcao (briefing, arte, iteração): use as funções de src/algoritmos/direcao/

fundamentos:
  vibrante --matiz <graus> [--esquema neon|triade|...] [--fundo escuro|claro] [--vars]
  paleta --matiz <graus> [--croma 0.16] [--series 6] [--css nome]
  display [--hero 168] [--razao aurea|oitava|sexta-menor] [--vars]
  tipografia [--base 16,18] [--razao terca-menor,terca-maior]
  mola [--tipo suave|firme|elastica|explosiva|pesada]

layout:
  painel <itens.json> [--largura 1440]   bento de 12 colunas, CSS e densidade

dados e diagramas:
  decidir --pergunta <texto> | --pontos <n> | --linhas <n> | --nos <n>
  formato --intencao <texto> | --id <formato> [--contexto <texto>]

midia:
  video [--formato 9:16|16:9|1:1|4:5] [--duracao 60]

codigo:
  stack [--camadas base,movimento,...]

qualidade (só sugere, nunca bloqueia):
  exuberancia <arquivo>
  auditar-css <arquivo>
  auditar-svg <arquivo>
  tela <arquivo.html|url> [--larguras 390,1440]   captura no Chromium e mede o que foi pintado
                                         (Playwright opcional; PLAYWRIGHT_MODULE aponta outra pasta)

pipeline:
  categorias
  gerar <categoria> --brief <texto|arquivo> [--simular] [--teto 1.00] [--saida pasta]
`;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    json: { type: 'boolean' },
    matiz: { type: 'string' }, croma: { type: 'string' }, series: { type: 'string' }, css: { type: 'string' },
    esquema: { type: 'string' }, fundo: { type: 'string' }, vars: { type: 'boolean' },
    base: { type: 'string' }, razao: { type: 'string' }, hero: { type: 'string' }, tipo: { type: 'string' },
    largura: { type: 'string' }, pergunta: { type: 'string' }, pontos: { type: 'string' }, linhas: { type: 'string' }, nos: { type: 'string' },
    intencao: { type: 'string' }, id: { type: 'string' }, contexto: { type: 'string' },
    formato: { type: 'string' }, duracao: { type: 'string' }, camadas: { type: 'string' },
    wave: { type: 'string' }, janela: { type: 'string' }, repo: { type: 'string' }, larguras: { type: 'string' },
    brief: { type: 'string' }, simular: { type: 'boolean' }, teto: { type: 'string' }, saida: { type: 'string' },
  },
});

const [comando, ...args] = positionals;
const imprimir = (o) => console.log(typeof o === 'string' ? o : JSON.stringify(o, null, 2));
const lerTexto = (v) => (v && existsSync(v) ? readFileSync(v, 'utf8') : v);

async function main() {
  switch (comando) {
    // Entry for agents
    case 'plano': {
      const pedido = args.join(' ').trim();
      if (!pedido) throw new Error('Informe o pedido: node src/cli.mjs plano "Landing do curso com herói 3D"');
      const p = plan(pedido);
      return imprimir(values.json ? p : planToMarkdown(p));
    }
    case 'waves': {
      const pedido = args.join(' ').trim();
      if (!pedido) throw new Error('Informe o pedido: node src/cli.mjs waves "Landing do curso com herói 3D"');
      const r = planWaves(pedido, { janela: Number(values.janela ?? 24000), repo: values.repo ?? null });
      const so = values.wave ? Number(values.wave) : null;
      if (values.json) return imprimir(so ? r.waves.find((w) => w.wave === so) : r);
      return imprimir(wavesToMarkdown(r, { so }));
    }
    case 'taxonomia': {
      const t = loadTaxonomy();
      return imprimir(t.ordem.map((id) => `${id.padEnd(12)} ${t.dominios[id].skill.padEnd(22)} ${t.dominios[id].categorias.join(', ') || '-'}\n             ${t.dominios[id].pergunta}`).join('\n'));
    }
    case 'dominio': {
      const d = loadTaxonomy().dominios[args[0]];
      if (!d) throw new Error(`Domínio desconhecido: ${args[0]}`);
      return imprimir(d);
    }

    // fundamentos
    case 'vibrante': {
      const p = vividPalette({ matiz: Number(values.matiz ?? 285), esquema: values.esquema ?? 'triade', fundo: values.fundo ?? 'escuro' });
      return imprimir(values.vars ? vividPaletteToCss(p) : p);
    }
    case 'paleta': {
      const escala = tonalScale(Number(values.matiz ?? 250), Number(values.croma ?? 0.16));
      if (values.css) return imprimir(paletteToCss(values.css, escala));
      return imprimir({ escala, series: categoricalSeries(Number(values.series ?? 6)) });
    }
    case 'display': {
      const e = displayScale({ heroMaxPx: Number(values.hero ?? 168), razao: values.razao ?? 'aurea' });
      return imprimir(values.vars ? displayScaleToCss(e) : e);
    }
    case 'tipografia':
      return imprimir(fluidScale({
        base: values.base ? values.base.split(',').map(Number) : undefined,
        razao: values.razao ? values.razao.split(',') : undefined,
      }));
    case 'mola':
      return imprimir(springEasing(MOLAS[values.tipo ?? 'elastica']));

    // layout
    case 'painel': {
      const layout = bentoLayout(JSON.parse(readFileSync(args[0], 'utf8')), { larguraTela: Number(values.largura ?? 1440) });
      return imprimir({ ...layout, densidade: densityScore(layout), css: bentoCss(layout) });
    }

    // dados e diagramas
    case 'decidir':
      return imprimir({
        ...(values.pergunta && { grafico: chartForQuestion(values.pergunta) }),
        ...(values.pontos && { desenho: renderTechnique(Number(values.pontos)) }),
        ...(values.linhas && { tabela: tableStrategy({ linhas: Number(values.linhas) }) }),
        ...(values.nos && { grafo: graphEngine(Number(values.nos)) }),
      });
    case 'formato': {
      if (values.id) return imprimir(buildVisualPrompt(values.id, { contexto: values.contexto ?? '' }));
      if (values.intencao) return imprimir(chooseVisualFormat(values.intencao));
      return imprimir(FORMATOS_VISUAIS.map((f) => `${f.id.padEnd(16)} ${f.uso}`).join('\n'));
    }

    // midia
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

    // codigo
    case 'stack':
      return imprimir(installPlan(loadStack(), values.camadas ? values.camadas.split(',') : []));

    // qualidade
    case 'exuberancia':
      return imprimir(auditExuberance(readFileSync(args[0], 'utf8')));
    case 'auditar-css':
      return imprimir(auditCss(readFileSync(args[0], 'utf8')));
    case 'auditar-svg':
      return imprimir(auditSvg(readFileSync(args[0], 'utf8')));

    case 'tela': {
      const { captureAndMeasure } = await import('./adaptadores/navegador.mjs');
      const larguras = (values.larguras ?? '390,1440').split(',').map(Number);
      const capturas = await captureAndMeasure(args[0], { larguras });
      const telas = capturas.map((c) => ({ ...auditRenderedExuberance(c.metricas), captura: c.captura }));
      const codigo = /^https?:/.test(args[0]) ? null : auditExuberance(readFileSync(args[0], 'utf8'));
      return imprimir(codigo ? { ...combineAudits(codigo, telas), detalhes: telas } : { telas });
    }

    // pipeline
    case 'categorias':
      for (const c of listCategories()) console.log(`${c.nome.padEnd(18)} ${c.dominio.padEnd(12)} ${c.titulo}`);
      return;
    case 'gerar': {
      const categoria = loadCategory(args[0]);
      const brief = lerTexto(values.brief);
      if (!brief) throw new Error('Informe --brief com texto ou caminho de arquivo');
      const orquestrador = new Orquestrador({ env: { ...process.env, ...loadEnv() }, teto: Number(values.teto ?? 1) });
      if (values.simular) return imprimir(simulate(categoria, brief, orquestrador));
      const r = await runPipeline(categoria, brief, orquestrador, { log: (m) => console.error(`> ${m}`) });
      const pasta = values.saida || join('saida', `${categoria.nome}-${Date.now()}`);
      mkdirSync(pasta, { recursive: true });
      writeFileSync(join(pasta, `artefato.${categoria.extensao || 'txt'}`), r.artefato);
      writeFileSync(join(pasta, 'relatorio.json'), JSON.stringify({ ...r, artefato: undefined }, null, 2));
      return imprimir({ pasta, forte: r.portoes.forte, sugestoes: r.portoes.sugestoes, corrigido: r.corrigido, custoTotal: r.custoTotal });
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
