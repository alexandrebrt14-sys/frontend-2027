#!/usr/bin/env node
// Command line of frontend-2027, grouped by domain. Agents start with `plano`.
import { readFileSync, statSync, existsSync, mkdirSync, writeFileSync, realpathSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { listCategories, loadCategory } from './categorias.mjs';
import { Orquestrador } from './orquestrador.mjs';
import { runPipeline, simulate } from './pipeline.mjs';
import { loadEnv } from './env.mjs';
import { loadStack, installPlan, idadeDoCatalogo } from './stacks.mjs';
import { tsconfigFor, tsErrorFix } from './algoritmos/codigo/typescript.mjs';
import { auditCopy, headlineVariants } from './algoritmos/direcao/escrita.mjs';
import { loadTaxonomy, plan, planToMarkdown, RAIZ } from './taxonomia.mjs';
import { planWaves, wavesToMarkdown } from './waves.mjs';
import { checkRequests, evaluateRouter } from './avaliacao.mjs';
import { evaluateSkills, skillsEvaluationToText, runResultFromReport } from './avaliacao-skills.mjs';
import { diagnoseSite, diagnosisToMarkdown, evolutionToMarkdown } from './evolucao.mjs';
import { runEvolution, saveClosure, podarCapturas } from './execucao.mjs';
import { abrirBase } from './base.mjs';
import { learningTable, learningTableToMarkdown, learningProposal, corridasNaBase } from './algoritmos/qualidade/licoes.mjs';
import { decisionDataToMarkdown } from './dados-decisao.mjs';
import { auditRenderedExuberance, combineAudits } from './algoritmos/qualidade/tela.mjs';
import { scoreNoise, RUIDO_DA_NOTA } from './algoritmos/qualidade/premissas.mjs';
import { twoReadingsAudit, compareTwoReadings } from './algoritmos/qualidade/duas-leituras.mjs';
import { livingSystemPlanToMarkdown } from './sistema-vivo/plano.mjs';
import {
  vividPalette, vividPaletteToCss, ESQUEMAS, tonalScale, paletteToCss, categoricalSeries,
  fluidScale, displayScale, displayScaleToCss, springEasing, MOLAS, signaturePlan, OBJETIVOS_CRIATIVOS, techniquesTable, thumbSvg, thumbTags, faviconPlan,
  bentoLayout, bentoCss, densityScore,
  chartForQuestion, renderTechnique, tableStrategy, graphEngine,
  chooseVisualFormat, buildVisualPrompt, FORMATOS_VISUAIS,
  safeArea, LEGENDA_ACESA, remotionScale, ffmpegExport, frameSampling, storyboard,
  auditExuberance, auditCss, auditSvg,
  trendRadar,
  stackDrift, catalogFromStack,
  refinementIntent,
  planDecisionDashboard,
  livingSystemPlan, isAgentFlowRequest, agentFlowTimeline, agentFlowStoryboard,
} from './algoritmos/index.mjs';

const AJUDA = `frontend-2027: exuberância e profundidade tecnológica em visual, layout e design.

Entrada normal: um link
  diagnosticar <url> [--paginas 5] [--larguras 390,1440] [--json]  abre a página ou portal no Chromium, segue os links e
                                         diagnostica onze áreas (cor, tipografia, consistência, layout, fluxos,
                                         conversão, dados, movimento, profundidade, CSS moderno, desempenho),
                                         com a confiança da medida por área e o ganho de cada lacuna
  ruido <diag-1.json> <diag-2.json> [...] [--json]
                                         ruído da nota: amplitude por área entre diagnósticos repetidos do
                                         mesmo site sem mudança; abaixo do limiar, variação é parada
  mapa <pasta> [--json]                  mapa factual do código: stack, scripts, rotas, componentes, tokens,
                                         fontes, design system, git, lacunas e próximos passos (só leitura)
  vistoriar <inicial.json> <final.json> [--evidencias arquivo.json] [--saida pasta] [--repo pasta]
                                         compara a entrega com a linha de base e sugere cinco waves dinâmicas;
                                         evidências contêm entrega, provasVisuais, historico, ciclo e concluidas
  evoluir <url> [--repo pasta] [--agente claude|codex] [--build cmd] [--previa cmd] [--publicar cmd]
          [--revisao url] [--producao-por-wave] [--referencias url,url] [--revisor codex] [--juiz-visual claude|codex] [--git cmd]
          [--modelo-juiz nome] [--modelo-revisor nome]
          [--ousadia 1..3] [--semente n] [--objetivo <objetivo criativo>] [--orcamento-kb n]
          [--modo auto|limpeza|evolucao] [--pedido "<demanda>"] [--executar]
          [--modelo nome] [--teto-usd n] [--ate-wave n] [--no-lugar] [--preparar cmd] [--worktrees pasta]
          [--servir cmd --url-local url] [--capturas-da-base n]
          [--permitir "<ferramentas>"] [--segredos VAR1,VAR2] [--manter VAR1,VAR2]
                                         mapa do repo + diagnóstico + plano fixo de 5 waves + rodada final;
                                         com --executar roda o agente no repo, builda (dois reparos, depois
                                         reverte), publica a prévia por wave e a produção uma vez no fim,
                                         espera a sentinela e mede de novo. --revisor só quando o dono pedir.
                                         --modo e --pedido também valem em diagnosticar; limpeza compara
                                         clareza e preservação de funções, sem impor mais ornamentos.
                                         sem --previa nem --revisao, cada wave é medida no build local
                                         servido em 127.0.0.1 (dist, out, build, _site, public ou a raiz
                                         com index.html); --servir com --url-local troca isso pelo seu
                                         comando. --capturas-da-base (3) mede o ruído do próprio site.
                                         com --executar a corrida roda numa worktree própria do repositório
                                         alvo (--no-lugar desliga; --preparar instala dependências nela), grava
                                         uma pasta por corrida com eventos.jsonl (tokens, custo e tempo por
                                         etapa) e pausa com ponto de retomada quando o agente falha duas vezes.
                                         agente, build e git rodam sem variável com cara de credencial
                                         (--segredos acrescenta nomes, --manter deixa); --permitir chega ao claude como
                                         --allowedTools. Saída: 0 concluída, 2 pausada, 1 erro ou corrida em
                                         que nenhuma wave foi executada.
  evoluir --continuar <PROXIMO-CICLO.json> --repo <pasta>   roda as cinco waves do ciclo seguinte; a URL vem do arquivo
                                         (--manter-melhor desfaz a wave medida que regredir além do ruído)
  evoluir --retomar <pasta da corrida>   continua uma corrida pausada ou interrompida, da wave em que parou
  evoluir --limpar --repo <pasta> [--sim] [--com-branches] [--descartar-trabalho] [--incluir-desconhecidas]
                                         lista as worktrees e branches de corridas antigas; só remove com --sim
  aprender [--base saida/base] [--propor] [--json]
                                         funções que rendem ganho por perfil e a que custo, nas corridas
                                         registradas; --propor grava a proposta de guia, skill ou limiar
                                         com a evidência e o comando do PR (quem abre é o dono)
  calibrar <pares.json>                  concordância da nota e do juiz visual com as escolhas do dono
                                         (desligado por padrão: --juiz-visual liga o juiz no evoluir)
  calibrar --exploratorio <exploratorio.json> --juiz claude|codex [--pares 21] [--modelo-juiz sonnet]
          [--teto-usd 3] [--semente 7] [--json]
                                         primeira leitura do juiz, em chamadas pagas: quantas vezes prefere
                                         a imagem aprovada à recusada
  pares <pasta da corrida> [--saida saida/pares]
                                         pares de antes e depois de uma corrida, para o dono marcar

Entrada para agentes:
  waves "<pedido>" [--wave n] [--janela <tokens>] [--repo pasta] [--modo auto|limpeza|evolucao] [--json]
                                         lê intenção, escopo e stack do pedido e divide o trabalho em
                                         waves por etapa do frontend, cada uma com o que carregar
  plano "<pedido>" [--json]              domínios, categoria, skills, decisões em ordem, guias e comandos
  avaliar-roteador [--json]              acerto de categoria, cobertura e excesso de domínios no conjunto de
                                         ajuste e no reservado (avaliacoes/)
  avaliar-skills <url> --repo <pasta> --arquivos a,b [--repeticoes 3] [--teto-usd n] [--build cmd]
          [--agente claude|codex] [--modelo nome] [--semente 7] [--ousadia 1..3] [--json]
                                         roda a wave 1 com e sem os arquivos de leitura, em corridas pagas,
                                         e compara veredito, custo, tokens e tempo (mediana e dispersão)
  taxonomia                              os 9 domínios com pergunta, skill e categorias
  dominio <id>                           decisões, módulos, guias e receitas de um domínio

direcao (briefing, arte, iteração, escrita):
  auditar-texto <arquivo> [--genero heroi|botao|kpi|...]   texto de tela: frase longa, enchimento, vícios de máquina
  headlines --promessa <texto> [--prova <texto>] [--leitor <texto>]
  radar [--dominio <id>] [--ousadia 1..3] [--json]   radar datado de tendências: o que está em alta, o que satura e a troca

fundamentos:
  vibrante --matiz <graus> [--esquema neon|triade|...] [--fundo escuro|claro] [--vars]
  paleta --matiz <graus> [--croma 0.16] [--series 6] [--css nome]
  display [--hero 168] [--razao aurea|oitava|sexta-menor] [--vars]
  tipografia [--base 16,18] [--razao terca-menor,terca-maior]
  mola [--tipo suave|firme|elastica|explosiva|pesada]
  thumb --titulo <texto> [--subtitulo <texto>] [--rotulo <texto>] [--marca <texto>] [--numeros "93:decisões,356:funções"] [--saida thumb.jpg] [--url <url pública>]
                                         thumb de compartilhamento 1200 x 630 em 2x (JPEG 88) e as meta tags; sem Playwright, grava o SVG
  favicon [--base /]                     links do conjunto completo de favicons e os arquivos que ele pede
  assinatura [--perfil landing|vitrine|portal|painel|aplicativo|leitura] [--ousadia 1..3] [--semente n] [--tecnicas]
             [--objetivo ${OBJETIVOS_CRIATIVOS.join('|')}] [--orcamento-kb n]
             [--presentes id,id] [--stack nome,nome] [--peso-cena-kb n] [--json]
                                         técnica principal, apoios e versão leve com prova da interação. --tecnicas lista o catálogo

layout:
  painel <itens.json> [--largura 1440]   bento de 12 colunas, CSS e densidade

imersivo (sistemas vivos):
  fluxo-agentico [--espec <arquivo.json>] [--html <arquivo.html>] [--roteiro] [--json]
                                         compõe entregas entre agentes em circuito, órbita ou cronologia.
                                         --cena auto|circuito|orbita|cronologia e --semente n dirigem a cena.
                                         --roteiro mostra os momentos da execução e --roteiro --json exporta a direção.
                                         Usa o exemplo do boletim de vendas quando a especificação é omitida.
  sistema-vivo "<pedido>" [--agentes n] [--json]   plano de demonstração com muitos elementos ao mesmo tempo:
                                         padrões de keynote, camada de desenho por contagem (medida em
                                         02/12/2026), simulação contínua da frota, laços, atos e UML
  sistema-vivo ["<pedido>"] --html <arquivo.html> [--espec <arquivo.json>]
                                         página única e offline com a cena viva (robôs, pacotes, fluxo em
                                         WebGL2, órbita de integrações, UML de sequência e de estados,
                                         KPIs e roadmap); logos "si:<slug>" usam o pacote simple-icons
                                         quando instalado ou apontado em SIMPLE_ICONS_MODULE
  sistema-vivo --modulo <arquivo.mjs> [--espec <arquivo.json>]
                                         módulo ES para apps (React e outros): marcacao(), CSS escopado em
                                         .sistema-vivo e montarSistemaVivo(raiz, { espec, pixi, three }) com
                                         destruir(); gera também as tipagens .d.mts

dados e diagramas:
  dashboard <contexto.json> [--json]   diagnóstico de métricas, estratégia e visuais acionáveis por decisão
                                      (metadados até 256 KiB; sem consulta a banco ou perfilamento de linhas)
  --contexto-dados <contexto.json>    também em waves, diagnosticar e evoluir; personaliza as cinco waves
  decidir --pergunta <texto> | --pontos <n> | --linhas <n> | --nos <n>
  formato --intencao <texto> | --id <formato> [--contexto <texto>]

midia:
  video [--formato 9:16|16:9|1:1|4:5] [--duracao 60]

codigo:
  stack [--camadas base,movimento,...]
  tsconfig <vite-react|next|node|biblioteca|monorepo|script>
  ts-erro <TSxxxx>
  defasagem [--repo pasta] [--json]     distância do package.json ao catálogo de 19/11/2026: lote de patches e
                                         minors, uma major por PR com a nota, majors jovens em observação

qualidade (só sugere, nunca bloqueia):
  exuberancia <arquivo>
  auditar-css <arquivo>
  auditar-svg <arquivo>
  duas-leituras <arquivo.html|url> [--antes <arquivo.html|url>] [--json]
                                         a tela para gente e o arquivo para agentes: seções, títulos, peso,
                                         primeira tela e o par .md e .json; com --antes, compara as versões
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
    genero: { type: 'string' }, promessa: { type: 'string' }, prova: { type: 'string' }, leitor: { type: 'string' },
    paginas: { type: 'string' }, agente: { type: 'string' }, build: { type: 'string' }, publicar: { type: 'string' }, executar: { type: 'boolean' }, revisao: { type: 'string' },
    previa: { type: 'string' }, 'producao-por-wave': { type: 'boolean' }, retomar: { type: 'string' }, 'ate-wave': { type: 'string' }, limpar: { type: 'boolean' }, sim: { type: 'boolean' }, 'com-branches': { type: 'boolean' }, 'descartar-trabalho': { type: 'boolean' }, 'incluir-desconhecidas': { type: 'boolean' }, permitir: { type: 'string' }, segredos: { type: 'string' }, manter: { type: 'string' }, modelo: { type: 'string' }, 'teto-usd': { type: 'string' }, 'no-lugar': { type: 'boolean' }, 'manter-melhor': { type: 'boolean' }, continuar: { type: 'string' }, preparar: { type: 'string' }, worktrees: { type: 'string' }, referencias: { type: 'string' }, revisor: { type: 'string' }, 'juiz-visual': { type: 'string' }, 'modelo-revisor': { type: 'string' }, git: { type: 'string' }, ousadia: { type: 'string' }, semente: { type: 'string' },
    wave: { type: 'string' }, janela: { type: 'string' }, repo: { type: 'string' }, larguras: { type: 'string' },
    modo: { type: 'string' }, pedido: { type: 'string' }, objetivo: { type: 'string' },
    presentes: { type: 'string' }, stack: { type: 'string' }, 'orcamento-kb': { type: 'string' }, 'peso-cena-kb': { type: 'string' },
    'contexto-dados': { type: 'string' },
    evidencias: { type: 'string' },
    arquivos: { type: 'string' }, repeticoes: { type: 'string' },
    servir: { type: 'string' }, 'url-local': { type: 'string' }, 'capturas-da-base': { type: 'string' },
    antes: { type: 'string' },
    propor: { type: 'boolean' },
    exploratorio: { type: 'string' }, juiz: { type: 'string' }, pares: { type: 'string' }, 'modelo-juiz': { type: 'string' },
    dominio: { type: 'string' },
    perfil: { type: 'string' }, tecnicas: { type: 'boolean' }, titulo: { type: 'string' }, subtitulo: { type: 'string' }, rotulo: { type: 'string' }, marca: { type: 'string' }, numeros: { type: 'string' }, url: { type: 'string' }, base: { type: 'string' },
    brief: { type: 'string' }, simular: { type: 'boolean' }, teto: { type: 'string' }, saida: { type: 'string' },
    html: { type: 'string' }, espec: { type: 'string' }, agentes: { type: 'string' }, modulo: { type: 'string' },
    cena: { type: 'string' }, roteiro: { type: 'boolean' },
  },
});

const [comando, ...args] = positionals;
const imprimir = (o) => console.log(typeof o === 'string' ? o : JSON.stringify(o, null, 2));
const lerTexto = (v) => (v && existsSync(v) ? readFileSync(v, 'utf8') : v);
const listaCsv = (v = '') => v.split(',').map((s) => s.trim()).filter(Boolean);
const lerObjetivoCriativo = (v) => {
  if (v != null && !OBJETIVOS_CRIATIVOS.includes(v)) throw new Error(`Objetivo criativo inválido. Use ${OBJETIVOS_CRIATIVOS.join(', ')}.`);
  return v ?? null;
};
const lerPeso = (flag, padrao) => {
  const valor = values[flag];
  if (valor == null) return padrao;
  const numero = Number(valor);
  if (!valor.trim() || !Number.isFinite(numero) || numero < 0) throw new Error(`--${flag} deve ser um número maior ou igual a zero.`);
  return numero;
};
const lerContextoDados = (arquivo) => {
  if (!arquivo) return null;
  if (statSync(arquivo).size > 256 * 1024) throw new Error('Contexto de dados acima de 256 KiB: forneça metadados e resumos, sem linhas brutas.');
  const c = JSON.parse(readFileSync(arquivo, 'utf8').replace(/^\uFEFF/, ''));
  if (!c || typeof c !== 'object' || Array.isArray(c)) throw new Error('O contexto de dados deve ser um objeto JSON.');
  return c;
};

// Same age and size rule as the runs; never inside a folder that is a project of its own.
const podarSaida = (pasta) => { if (!['.git', 'package.json'].some((f) => existsSync(join(pasta, f)))) podarCapturas(pasta); };

const lerEspec = (caminho) => JSON.parse(readFileSync(caminho, 'utf8').replace(/^\uFEFF/, ''));

const mesmoArquivo = (a, b) => resolve(a) === resolve(b)
  || (existsSync(a) && existsSync(b) && realpathSync.native(a) === realpathSync.native(b));

async function exibirFluxoAgentico(espec) {
  // Only a missing --espec falls back to the example; a file holding null or a list is an error.
  const entrada = espec === undefined ? lerEspec(new URL('../receitas/imersivo/fluxo-agentico.json', import.meta.url)) : espec;
  if (!entrada || typeof entrada !== 'object' || Array.isArray(entrada)) throw new Error('A especificação do fluxo deve ser um objeto JSON.');
  if (values.espec && values.html && mesmoArquivo(values.espec, values.html)) {
    throw new Error('--html aponta para o arquivo de --espec: escolha outro destino para não sobrescrever a especificação.');
  }
  const plano = agentFlowTimeline(entrada);
  if (entrada.direcao !== undefined && (!entrada.direcao || typeof entrada.direcao !== 'object' || Array.isArray(entrada.direcao))) {
    throw new Error('Informe a direção da cena como um objeto.');
  }
  const direcao = { ...entrada.direcao };
  if (values.cena !== undefined) direcao.cena = values.cena;
  if (values.semente !== undefined) direcao.semente = values.semente.trim() ? Number(values.semente) : NaN;
  if (values.html) {
    const { agentFlowHtml } = await import('./fluxo-agentico/pagina.mjs');
    const html = agentFlowHtml(plano, direcao);
    mkdirSync(dirname(values.html), { recursive: true });
    writeFileSync(values.html, html);
    if (!values.json) imprimir(`Reprodução offline em ${values.html} (${Buffer.byteLength(html).toLocaleString('pt-BR')} bytes).`);
    if (!values.roteiro) return values.json ? imprimir(plano) : undefined;
  }
  const roteiro = agentFlowStoryboard(plano, direcao);
  if (values.roteiro) {
    if (values.json) return imprimir(roteiro);
    const nomes = new Map(plano.etapas.map((e) => [e.id, e.agente]));
    const rotulo = (f) => `${f.titulo} (${[...new Set((f.etapas ?? [f.etapa]).map((id) => nomes.get(id)))].join(', ')})`;
    const momentos = roteiro.capitulos.map((c) => `${(c.ms / 1000).toLocaleString('pt-BR')} s — ${c.fatos.map(rotulo).join(' / ')}`);
    const nomeCena = { circuito: 'Circuito', orbita: 'Órbita', cronologia: 'Cronologia' };
    return imprimir([`# ${plano.titulo}`, '', `${nomeCena[roteiro.cena]}, semente ${roteiro.semente}.`, '', ...momentos].join('\n'));
  }
  if (values.json) return imprimir(plano);
  const origem = plano.origem === 'registrado' ? 'Execução registrada' : 'Cenário ilustrativo';
  const linhas = plano.etapas.map((e) => {
    const intervalo = e.bloqueadaPor ? `bloqueada por ${e.bloqueadaPor}` : `${e.tentativas[0].inicioMs}–${e.fimMs} ms`;
    return `- ${e.nome} (${e.agente}), ${intervalo}.`;
  });
  return imprimir([`# ${plano.titulo}`, '', `${origem}. Duração de ${plano.duracaoMs} ms e pico de ${plano.picoParalelo} etapas em paralelo.`, '', ...linhas].join('\n'));
}

async function main() {
  switch (comando) {
    // Entry for agents
    case 'plano': {
      const pedido = args.join(' ').trim();
      if (!pedido) throw new Error('Informe o pedido: node src/cli.mjs plano "Landing do curso com herói 3D"');
      if (values['contexto-dados'] || refinementIntent(pedido, { modo: values.modo ?? 'auto' }) === 'limpeza') {
        const r = planWaves(pedido, { repo: values.repo ?? null, modo: values.modo ?? 'auto', contextoDados: lerContextoDados(values['contexto-dados']) });
        return imprimir(values.json ? r : wavesToMarkdown(r));
      }
      const p = plan(pedido);
      return imprimir(values.json ? p : planToMarkdown(p));
    }
    case 'waves': {
      const pedido = args.join(' ').trim();
      if (!pedido) throw new Error('Informe o pedido: node src/cli.mjs waves "Landing do curso com herói 3D"');
      const r = planWaves(pedido, { janela: values.janela ? Number(values.janela) : undefined, repo: values.repo ?? null, modo: values.modo ?? 'auto', contextoDados: lerContextoDados(values['contexto-dados']) });
      const so = values.wave ? Number(values.wave) : null;
      if (so !== null && !r.waves.some((w) => w.wave === so)) throw new Error(`A wave ${values.wave} não existe: este pedido tem ${r.waves.length} wave(s).`);
      if (values.json) return imprimir(so ? { ...r.waves.find((w) => w.wave === so), ...(r.dadosDecisao ? { dadosDecisao: r.dadosDecisao } : {}) } : r);
      return imprimir(wavesToMarkdown(r, { so }));
    }
    case 'avaliar-roteador': {
      const conjuntos = [['ajuste', 'pedidos.jsonl'], ['reservado', 'pedidos-reservados.jsonl']].map(([conjunto, arquivo]) => {
        const { pedidos, invalidas } = checkRequests(join(RAIZ, 'avaliacoes', arquivo));
        return { conjunto, arquivo: `avaliacoes/${arquivo}`, tamanho: pedidos.length, ...evaluateRouter(pedidos, plan), invalidas };
      });
      if (values.json) return imprimir({ conjuntos });
      const [a, r] = conjuntos;
      const linha = (nome, x, y) => `${nome.padEnd(22)}${String(x).padStart(10)}${String(y).padStart(12)}`;
      const pct = (v) => v.toFixed(3).replace('.', ',');
      return imprimir([
        linha('', a.conjunto, r.conjunto),
        linha('pedidos', a.tamanho, r.tamanho),
        linha('acerto de categoria', pct(a.acertoCategoria), pct(r.acertoCategoria)),
        linha('cobertura de domínios', pct(a.coberturaDominios), pct(r.coberturaDominios)),
        linha('excesso de domínios', pct(a.excessoDeDominios), pct(r.excessoDeDominios)),
        ...conjuntos.flatMap((c) => c.invalidas.map((i) => `linha inválida, fora da conta: ${c.arquivo}:${i.linha} (${i.motivo})`)),
      ].join('\n'));
    }
    case 'avaliar-skills': {
      const url = args[0];
      const arquivos = listaCsv(values.arquivos);
      if (!url || !values.repo || !arquivos.length) throw new Error('Informe: node src/cli.mjs avaliar-skills <url> --repo <pasta> --arquivos a,b');
      // A mistyped file would compare two identical arms and still charge for them.
      const ausentes = arquivos.filter((f) => !existsSync(join(RAIZ, f)));
      if (ausentes.length) throw new Error(`Arquivo de leitura não encontrado no frontend-2027: ${ausentes.join(', ')}`);
      const numero = (nome, padrao, ok) => {
        if (values[nome] == null) return padrao;
        const n = Number(values[nome]);
        if (!values[nome].trim() || !ok(n)) throw new Error(`--${nome} inválido: ${values[nome]}`);
        return n;
      };
      const repeticoes = numero('repeticoes', 3, (n) => Number.isInteger(n) && n >= 1);
      const tetoUsd = numero('teto-usd', null, (n) => Number.isFinite(n) && n > 0);
      // Same seed and boldness in every run: the only difference between the arms is the reading.
      const semente = numero('semente', 7, Number.isInteger);
      const ousadia = numero('ousadia', 2, (n) => [1, 2, 3].includes(n));
      const modelo = values.modelo ?? null;
      const { captureSite } = await import('./adaptadores/site.mjs');
      const { criarRunner } = await import('./runner.mjs');
      const capturar = (alvo, pasta, extra) => captureSite(alvo, { maxPaginas: Number(values.paginas ?? 5), larguras: (values.larguras ?? '390,1440').split(',').map(Number), pasta, ...extra });
      const base = join('saida', 'avaliacao-skills', new Date().toISOString().replace(/[:.]/g, '-'));
      const rodar = async ({ semLeitura, repeticao }) => {
        // One host folder per run, so the lessons of one run never reach the next.
        const relatorio = await runEvolution({
          url, repo: values.repo, agente: values.agente ?? 'claude', build: values.build ?? null, executar: true, ateWave: 1, semLeitura,
          pasta: join(base, `${repeticao}-${semLeitura.length ? 'sem' : 'com'}`), semente, ousadia, modelo, tetoUsd, capturar,
          runner: criarRunner({ modelo, tetoUsd }), log: (m) => console.error(`> ${m}`),
        });
        return runResultFromReport(relatorio);
      };
      const r = await evaluateSkills({ arquivos, repeticoes, rodar, tetoUsd });
      return imprimir(values.json ? { ...r, pasta: base } : `${skillsEvaluationToText(r)}\nCorridas, worktrees e branches ficam para conferir; registros em ${base}`);
    }
    case 'auditar-texto':
      return imprimir(auditCopy(readFileSync(args[0], 'utf8'), { genero: values.genero }));
    case 'headlines':
      return imprimir(headlineVariants({ promessa: values.promessa, prova: values.prova, leitor: values.leitor }));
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
    case 'thumb': {
      if (!values.titulo) throw new Error('Informe --titulo');
      const numeros = (values.numeros ?? '').split(',').filter(Boolean).map((par) => { const [valor, ...r] = par.split(':'); return { valor, rotulo: r.join(':') }; });
      const svg = thumbSvg({ titulo: values.titulo, subtitulo: values.subtitulo, rotulo: values.rotulo, marca: values.marca, numeros });
      const saida = values.saida ?? 'saida/thumb.jpg';
      mkdirSync(join(saida, '..'), { recursive: true });
      try {
        const { renderThumb } = await import('./adaptadores/navegador.mjs');
        const r = await renderThumb(svg, saida);
        return imprimir([`thumb: ${r.saida} (${r.largura} x ${r.altura} px)`, '', thumbTags({ url: values.url ?? r.saida, alt: values.titulo })].join('\n'));
      } catch (e) {
        const svgSaida = saida.replace(/\.jpe?g$/i, '.svg');
        writeFileSync(svgSaida, svg);
        return imprimir(`${e.message}. SVG gravado em ${svgSaida}.`);
      }
    }
    case 'favicon':
      return imprimir(faviconPlan({ base: values.base ?? '/' }).links);
    case 'radar': {
      const r = trendRadar({ dominio: values.dominio ?? null, ousadia: Number(values.ousadia ?? 2) });
      if (values.json) return imprimir(r);
      return imprimir([`# Radar de tendências (${r.revisao}, revisar até ${r.revisarAte})`, '', ...r.linhas, '', '## Em alta', '',
        ...r.adotar.flatMap((a) => [`- ${a.nome} (${a.fase}, desde ${a.desde}, frescor ${a.frescor}, custo ${a.custo}) [${a.fonte}]`, `  Técnica: ${a.tecnica}`, `  Reserva: ${a.reserva}`, `  Exemplo: ${a.exemplo.nome} ${a.exemplo.url}`]),
        '', '## Saturando', '', ...(r.evitar.length ? r.evitar.map((e) => `- ${e.nome}: ${e.motivo} Troque por ${e.troca?.nome ?? 'uma escolha própria da marca'}. [${e.fonte}]`) : ['- nada saturando neste domínio'])].join('\n'));
    }

    case 'assinatura': {
      if (values.tecnicas) return imprimir(techniquesTable());
      const p = signaturePlan({
        perfil: values.perfil ?? 'landing', objetivo: lerObjetivoCriativo(values.objetivo),
        ousadia: Number(values.ousadia ?? 2), semente: Number(values.semente ?? 0),
        presentes: listaCsv(values.presentes), stack: listaCsv(values.stack),
        orcamentoKb: lerPeso('orcamento-kb', 700), pesoCenaKb: lerPeso('peso-cena-kb', null),
      });
      return imprimir(values.json ? p : [`# Assinatura de movimento para ${p.direcaoCriativa.id}`, '', `Perfil ${p.perfil}, ousadia ${p.ousadia}, semente ${p.semente}.`, '', ...p.linhas].join('\n'));
    }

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
        ...(idadeDoCatalogo() && { catalogo: idadeDoCatalogo() }),
      });
    case 'formato': {
      if (values.id) return imprimir(buildVisualPrompt(values.id, { contexto: values.contexto ?? '' }));
      if (values.intencao) return imprimir(chooseVisualFormat(values.intencao));
      return imprimir(FORMATOS_VISUAIS.map((f) => `${f.id.padEnd(16)} ${f.uso}`).join('\n'));
    }

    // imersivo: living systems
    case 'fluxo-agentico':
      return exibirFluxoAgentico(values.espec ? lerEspec(values.espec) : undefined);
    case 'sistema-vivo': {
      const pedido = args.join(' ').trim();
      const agentes = values.agentes ? Number(values.agentes) : null;
      if (values.modulo) {
        const { livingSystemModule } = await import('./sistema-vivo/pagina.mjs');
        const espec = values.espec ? lerEspec(values.espec) : {};
        if (agentes) espec.agentes = agentes;
        const m = livingSystemModule(espec);
        mkdirSync(dirname(values.modulo), { recursive: true });
        writeFileSync(values.modulo, m.js);
        writeFileSync(values.modulo.replace(/\.m?js$/, '.d.mts'), m.dts);
        return imprimir(`módulo: ${values.modulo} (${(m.bytes / 1024).toFixed(0)} KB) e tipos em ${values.modulo.replace(/\.m?js$/, '.d.mts')}`);
      }
      if (values.html) {
        const espec = values.espec ? lerEspec(values.espec) : {};
        if (Object.hasOwn(espec, 'etapas') || (!values.espec && !agentes && isAgentFlowRequest(pedido))) {
          return exibirFluxoAgentico(values.espec ? espec : undefined);
        }
        const { livingSystemHtml } = await import('./sistema-vivo/pagina.mjs');
        if (agentes) espec.agentes = agentes;
        else if (pedido && !espec.agentes) espec.agentes = livingSystemPlan(pedido).elementos.agentes;
        if (espec.agentes && !espec.agentesMax) espec.agentesMax = Math.max(2000, espec.agentes);
        const precisaLogos = (espec.integracoes ?? []).some((i) => typeof i.logo === 'string' && i.logo.startsWith('si:'));
        let simpleIcons = null;
        if (precisaLogos) {
          const alvo = process.env.SIMPLE_ICONS_MODULE;
          try {
            simpleIcons = await import(alvo ? pathToFileURL(alvo).href : 'simple-icons');
          } catch {
            simpleIcons = null;
          }
        }
        const r = livingSystemHtml(espec, { simpleIcons });
        mkdirSync(dirname(values.html), { recursive: true });
        writeFileSync(values.html, r.html);
        const linhas = [`página: ${values.html} (${(r.bytes / 1024).toFixed(0)} KB, offline, ${r.espec.agentes} agentes, até ${r.espec.agentesMax})`];
        return imprimir(linhas.concat(r.avisos.map((a) => `aviso: ${a}`)).join(String.fromCharCode(10)));
      }
      if (!pedido) throw new Error('Informe o pedido: node src/cli.mjs sistema-vivo "frota de 800 agentes com UML e 20 integrações"');
      const p = livingSystemPlan(pedido, { agentes });
      return imprimir(values.json ? p : livingSystemPlanToMarkdown(p));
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
    case 'defasagem': {
      const pasta = values.repo ?? '.';
      const pkg = JSON.parse(readFileSync(join(pasta, 'package.json'), 'utf8').replace(/^\uFEFF/, ''));
      const r = stackDrift({ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }, catalogFromStack(loadStack()), { hoje: new Date().toISOString().slice(0, 10) });
      const comandos = r.ordem.filter((l) => l.comando).map((l) => `\n\`${l.comando}\``);
      return imprimir(values.json ? r : [`# Defasagem de ${pkg.name ?? pasta}`, '', ...r.linhas, ...comandos].join('\n'));
    }

    case 'tsconfig':
      return imprimir(tsconfigFor(args[0] ?? 'vite-react'));
    case 'ts-erro':
      return imprimir(tsErrorFix(args[0] ?? ''));

    // qualidade
    case 'exuberancia':
      return imprimir(auditExuberance(readFileSync(args[0], 'utf8')));
    case 'auditar-css':
      return imprimir(auditCss(readFileSync(args[0], 'utf8')));
    case 'auditar-svg':
      return imprimir(auditSvg(readFileSync(args[0], 'utf8')));
    case 'duas-leituras': {
      // The HTML as the server sends it: a file on disk or a URL fetched without running scripts.
      const ler = async (alvo) => (alvo.startsWith('http://') || alvo.startsWith('https://') ? (await fetch(alvo, { headers: { accept: 'text/html' } })).text() : readFileSync(alvo, 'utf8'));
      const depois = twoReadingsAudit(await ler(args[0]), { url: args[0] });
      if (!values.antes) return imprimir(values.json ? depois : depois.linhas.join(String.fromCharCode(10)));
      const antes = twoReadingsAudit(await ler(values.antes), { url: values.antes });
      return imprimir({ antes: antes.medidas, depois: depois.medidas, ...compareTwoReadings(antes, depois), avisos: { tela: depois.tela, arquivo: depois.arquivo } });
    }

    case 'diagnosticar': {
      const modo = refinementIntent(values.pedido ?? '', { modo: values.modo ?? 'auto' });
      const contextoDados = lerContextoDados(values['contexto-dados']);
      const { captureSite } = await import('./adaptadores/site.mjs');
      const d = diagnoseSite(await captureSite(args[0], { maxPaginas: Number(values.paginas ?? 5), larguras: (values.larguras ?? '390,1440').split(',').map(Number) }), { modo, pedido: values.pedido ?? '', contextoDados });
      podarSaida('saida/diagnostico');
      return imprimir(values.json ? d : diagnosisToMarkdown(d));
    }
    case 'mapa': {
      const { mapRepo, repoMapToMarkdown } = await import('./adaptadores/repositorio.mjs');
      if (!args[0]) throw new Error('Informe a pasta do código: node src/cli.mjs mapa ../site');
      const m = mapRepo(args[0]);
      return imprimir(values.json ? m : repoMapToMarkdown(m));
    }
    case 'evoluir': {
      if (values.limpar) {
        if (!values.repo) throw new Error('Informe --repo com a pasta do repositório: node src/cli.mjs evoluir --limpar --repo <pasta>');
        const { limparRestos } = await import('./adaptadores/isolamento.mjs');
        const { criarRunner } = await import('./runner.mjs');
        const runner = criarRunner({ git: values.git ?? 'git' });
        const r = await limparRestos({ repo: values.repo, git: (a, pasta) => runner.git(a, pasta), sim: Boolean(values.sim), comBranches: Boolean(values['com-branches']), descartarTrabalho: Boolean(values['descartar-trabalho']), incluirDesconhecidas: Boolean(values['incluir-desconhecidas']) });
        if (!r.ok) throw new Error(`Não foi possível listar as corridas: ${r.motivo}`);
        if (values.json) return imprimir({ esquema: 1, ...r });
        const feito = (x) => (x.motivo ? (x.motivo.endsWith('mantida') ? x.motivo : `mantida: ${x.motivo}`) : !r.sim ? 'seria removida' : [x.worktreeRemovida ? 'worktree removida' : null, x.branchRemovida ? 'branch apagada' : 'branch mantida'].filter(Boolean).join(', '));
        return imprimir([
          r.restos.length ? `Corridas encontradas: ${r.restos.length}` : 'Nenhuma worktree nem branch de corrida encontrada.',
          ...r.restos.map((x) => `- ${x.branch} · ${x.caminho ?? 'sem worktree'} · ${x.estado} · ${x.data ?? 'sem data'} · ${x.commitsSoNela === 0 ? 'sem commit exclusivo' : `${x.commitsSoNela ?? '?'} commit(s) que nenhuma outra branch tem`} · ${feito(x)}`),
          ...(r.sim ? [] : ['Nada foi tocado. Use --sim para remover as worktrees; --com-branches apaga também as branches, e --descartar-trabalho as que têm commits exclusivos. Corrida de estado desconhecido só entra com --incluir-desconhecidas.']),
        ].join('\n'));
      }
      const objetivoCriativo = lerObjetivoCriativo(values.objetivo);
      const orcamentoCriativoKb = lerPeso('orcamento-kb', undefined);
      // The next-cycle file is data of an earlier run: checked and reduced before anything uses it.
      let ciclo = null;
      if (values.continuar && !values.retomar) {
        const { readCycle } = await import('./evolucao.mjs');
        if (statSync(values.continuar).size > 1024 * 1024) throw new Error('PROXIMO-CICLO.json recusado: arquivo acima de 1 MiB.');
        let lido;
        try { lido = JSON.parse(readFileSync(values.continuar, 'utf8').replace(/^\uFEFF/, '')); } catch { throw new Error('PROXIMO-CICLO.json recusado: não é um JSON válido.'); }
        ciclo = readCycle(lido);
      }
      const url = args[0] ?? ciclo?.url;
      const pedido = values.pedido ?? ciclo?.pedido ?? '';
      const modo = refinementIntent(pedido, { modo: values.modo ?? ciclo?.modo ?? 'auto' });
      const manterMelhor = Boolean(values['manter-melhor']);
      const contextoDados = lerContextoDados(values['contexto-dados']);
      const { captureSite } = await import('./adaptadores/site.mjs');
      const capturar = (alvo, pasta, extra) => captureSite(alvo, { maxPaginas: Number(values.paginas ?? 5), larguras: (values.larguras ?? '390,1440').split(',').map(Number), pasta, ...extra });
      const referencias = (values.referencias ?? '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 3);
      const ousadia = Number(values.ousadia ?? 2);
      const semente = values.semente != null ? Number(values.semente) : null;
      const { criarRunner } = await import('./runner.mjs');
      const numeroDe = (nome, { min, max = Infinity, inteiro = false }) => {
        if (values[nome] == null) return null;
        const n = Number(values[nome]);
        if (!Number.isFinite(n) || n < min || n > max || (inteiro && !Number.isInteger(n))) throw new Error(`--${nome} inválido: ${values[nome]}`);
        return n;
      };
      const modelo = values.modelo ?? null;
      const tetoUsd = numeroDe('teto-usd', { min: 0.01 });
      const ateWave = numeroDe('ate-wave', { min: 1, max: 6, inteiro: true });
      const capturasDaBase = numeroDe('capturas-da-base', { min: 1, max: 9, inteiro: true }) ?? 3;
      const medida = { servir: values.servir ?? null, urlLocal: values['url-local'] ?? null, capturasDaBase };
      // The owner's lists, fixed here, before anything of the target repository is read.
      const lista = (texto) => String(texto ?? '').split(/[,\s]+(?![^()]*\))/).map((x) => x.trim()).filter(Boolean);
      const permitidos = values.permitir ? lista(values.permitir) : null;
      const segredos = lista(values.segredos);
      const manter = lista(values.manter);
      if (permitidos && (values.agente ?? 'claude') !== 'claude') console.error('> --permitir só vale para o agente claude; com codex a lista é ignorada.');
      // A paused or interrupted run comes back from its own folder: URL, repository and commands are in estado.json.
      const imprimirCorrida = (r) => {
        // Exit code: 0 finished, 2 paused (waiting for --retomar), 1 when no wave got to run or all were reverted.
        const semTrabalho = (r.vereditos ?? []).length > 0 && r.vereditos.every((v) => ['revertida', 'não executada'].includes(v.veredito));
        process.exitCode = r.estado === 'pausada' ? 2 : r.executado && semTrabalho ? 1 : 0;
        const comum = { esquema: 1, estado: r.estado ?? 'concluida', corrida: r.corrida ?? null, pasta: r.pasta, trabalho: r.isolamento?.modo === 'worktree' ? `branch ${r.isolamento.branch} (worktree em ${r.isolamento.pasta})` : r.isolamento?.motivo ?? null, vereditos: r.vereditos ?? [], rastro: r.rastro?.total ?? null };
        if (r.estado === 'pausada') return imprimir(values.json ? { ...comum, retomada: r.retomada } : JSON.stringify({ ...comum, motivo: r.retomada?.motivo ?? null, wave: r.retomada?.wave ?? null }, null, 2) + `\n\nA automação pausou; a última versão com build verde continua disponível. Para continuar:\n${r.retomada?.comando ?? ''}\n`);
        const resumo = { ...comum, inicial: r.inicial, final: r.final, modo: r.modo, gapsRestantes: r.gapsRestantes, vistoria: r.vistoria?.estado ?? null, arquivoPrompt: r.arquivoPrompt };
        return imprimir(values.json ? { ...resumo, proximoCiclo: r.proximoCiclo, promptContinuacao: r.promptContinuacao } : JSON.stringify(resumo, null, 2) + '\n\n' + (r.promptContinuacao ?? ''));
      };
      if (values.retomar) {
        const { abrirEstado } = await import('./estado.mjs');
        const salvo = abrirEstado(values.retomar).ler();
        if (!salvo) throw new Error(`Nada para retomar em ${values.retomar}: estado.json não encontrado.`);
        const cap = salvo.metadados?.captura ?? {};
        const capturarSalvo = (alvo, pasta, extra) => captureSite(alvo, { maxPaginas: Number(values.paginas ?? cap.paginas ?? 5), larguras: String(values.larguras ?? cap.larguras ?? '390,1440').split(',').map(Number), pasta, ...extra });
        const r = await runEvolution({
          retomar: values.retomar, executar: true, ateWave, capturar: capturarSalvo, log: (m) => console.error(`> ${m}`),
          runner: criarRunner({ modelo: modelo ?? salvo.opcoes?.modelo ?? null, tetoUsd: tetoUsd ?? salvo.opcoes?.tetoUsd ?? null, git: values.git ?? salvo.metadados?.git ?? 'git', permitidos: permitidos ?? salvo.metadados?.permitidos ?? null, segredos: segredos.length ? segredos : salvo.metadados?.segredos ?? [], manter: manter.length ? manter : salvo.metadados?.manter ?? [] }),
        });
        return imprimirCorrida(r);
      }
      if (!url) throw new Error('Informe a URL do site, --continuar <PROXIMO-CICLO.json> ou --retomar <pasta da corrida>.');
      if (!values.executar) {
        // Dry run through the same path as the real one: plan and the six prompts are written to the run folder.
        const e = await runEvolution({
          url, ciclo, manterMelhor, urlRevisao: values.revisao ?? null, repo: values.repo ?? null, agente: values.agente ?? 'claude', revisor: values.revisor ?? null, juizVisual: values['juiz-visual'] ?? null, modeloJuiz: values['modelo-juiz'] ?? null, modeloRevisor: values['modelo-revisor'] ?? null,
          build: values.build ?? null, previa: values.previa ?? null, publicar: values.publicar ?? null, producaoPorWave: Boolean(values['producao-por-wave']),
          referencias, ousadia, semente, objetivoCriativo, orcamentoCriativoKb, modoRefinamento: modo, pedido, contextoDados, executar: false, capturar, log: (m) => console.error(`> ${m}`),
        });
        const lerDaCorrida = (nome) => { const arquivo = join(e.pasta, nome); return existsSync(arquivo) ? JSON.parse(readFileSync(arquivo, 'utf8')) : null; };
        const d = lerDaCorrida('diagnostico-inicial.json');
        const p = lerDaCorrida('plano.json');
        return imprimir(values.json
          ? { esquema: 1, estado: 'ensaio', pasta: e.pasta, mapa: lerDaCorrida('mapa-do-repo.json'), diagnostico: d, plano: p }
          : `${diagnosisToMarkdown(d)}\n${evolutionToMarkdown(p)}\nPlano e prompts das seis waves gravados em ${e.pasta}\n`);
      }
      const r = await runEvolution({
        url, ciclo, manterMelhor, urlRevisao: values.revisao ?? null, repo: values.repo ?? null, agente: values.agente ?? 'claude', revisor: values.revisor ?? null, juizVisual: values['juiz-visual'] ?? null, modeloJuiz: values['modelo-juiz'] ?? null, modeloRevisor: values['modelo-revisor'] ?? null,
        build: values.build ?? null, previa: values.previa ?? null, publicar: values.publicar ?? null, producaoPorWave: Boolean(values['producao-por-wave']),
        referencias, ousadia, semente, objetivoCriativo, orcamentoCriativoKb, modoRefinamento: modo, pedido, contextoDados, executar: true, capturar, ...medida, log: (m) => console.error(`> ${m}`),
        runner: criarRunner({ modelo, tetoUsd, git: values.git ?? 'git', permitidos, segredos, manter }), modelo, tetoUsd, ateWave, isolar: !values['no-lugar'], preparar: values.preparar ?? null, raizWorktrees: values.worktrees ?? null,
        metadados: { captura: { paginas: values.paginas ?? null, larguras: values.larguras ?? null }, git: values.git ?? null, permitidos, segredos, manter },
      });
      return imprimirCorrida(r);
    }
    case 'aprender': {
      const base = abrirBase(values.base ?? 'saida/base', { aviso: (m) => console.error(`> ${m}`) });
      const corridas = base.lerCorridas();
      if (values.propor) {
        const data = new Date().toISOString().slice(0, 10);
        const arquivo = join(base.pasta, `proposta-${data}.md`);
        const texto = learningProposal(corridas, { data, arquivo });
        mkdirSync(base.pasta, { recursive: true });
        writeFileSync(arquivo, texto);
        return imprimir(values.json ? { arquivo, corridas: corridasNaBase(corridas), tabela: learningTable(corridas) } : `${texto}\nProposta gravada em ${arquivo}`);
      }
      const tabela = learningTable(corridas);
      return imprimir(values.json ? { corridas: corridasNaBase(corridas), tabela } : learningTableToMarkdown(tabela));
    }
    case 'pares': {
      if (!args[0]) throw new Error('Informe a pasta da corrida: node src/cli.mjs pares saida/evolucao/<site>/<corrida>');
      const { buildPairs } = await import('./pares.mjs');
      const r = buildPairs({ corrida: args[0], saida: values.saida });
      return imprimir([
        `${r.novos} par(es) montado(s), ${r.total} no arquivo ${r.arquivo}.`,
        ...(r.foraDaCorrida ? [`${r.foraDaCorrida} par(es) pulado(s): captura fora da corrida.`] : []),
        `Próxima ação: abra avaliacoes/preferencias/marcar.html, escolha esse pares.json e as imagens de ${r.imagens}.`,
      ].join('\n'));
    }
    case 'calibrar': {
      if (values.exploratorio) {
        const juiz = values.juiz;
        if (!['claude', 'codex'].includes(juiz)) throw new Error('Informe --juiz claude ou --juiz codex.');
        const numero = (nome, padrao, ok) => {
          if (values[nome] == null) return padrao;
          const n = Number(values[nome]);
          if (!values[nome].trim() || !ok(n)) throw new Error(`--${nome} inválido: ${values[nome]}`);
          return n;
        };
        const pares = numero('pares', 21, (n) => Number.isInteger(n) && n >= 1);
        const semente = numero('semente', 7, Number.isInteger);
        // codex reports no cost: a default ceiling would stop it after one pair, so only an asked one applies.
        const tetoUsd = numero('teto-usd', juiz === 'claude' ? 3 : null, (n) => Number.isFinite(n) && n > 0);
        const modelo = values['modelo-juiz'] ?? (juiz === 'claude' ? 'sonnet' : null);
        const { exploratoryCalibration, exploratoryToText } = await import('./calibracao-exploratoria.mjs');
        const { criarRunner } = await import('./runner.mjs');
        const r = await exploratoryCalibration({
          arquivo: values.exploratorio, juiz, modelo, pares, semente, tetoUsd,
          // One runner per call: what is left of the ceiling is the limit of that call.
          leitor: (agente, prompt, pasta, opcoes) => criarRunner({ modelo, tetoUsd: opcoes.tetoUsd ?? null }).leitor(agente, prompt, pasta, opcoes), log: (m) => console.error(`> ${m}`),
        });
        return imprimir(values.json ? r : exploratoryToText(r));
      }
      if (!args[0]) throw new Error('Informe o arquivo de pares: node src/cli.mjs calibrar pares.json');
      const { agreement } = await import('./algoritmos/qualidade/calibracao.mjs');
      const lido = JSON.parse(readFileSync(args[0], 'utf8').replace(/^\uFEFF/, ''));
      const pares = Array.isArray(lido) ? lido : lido.pares ?? [];
      return imprimir({ nota: agreement(pares, 'nota'), juiz: agreement(pares, 'juiz') });
    }
    case 'vistoriar': {
      if (!args[0] || !args[1]) throw new Error('Informe os diagnósticos inicial e final em JSON.');
      const ler = (arquivo) => {
        if (statSync(arquivo).size > 8 * 1024 * 1024) throw new Error('Diagnóstico acima de 8 MiB; divida a amostra.');
        return JSON.parse(readFileSync(arquivo, 'utf8'));
      };
      const inicial = ler(args[0]), final = ler(args[1]);
      if (!Array.isArray(inicial.achados) || !Array.isArray(final.achados)) throw new Error('Use diagnósticos produzidos por diagnoseSite, com achados e cobertura.');
      const provas = values.evidencias ? ler(values.evidencias) : {};
      const r = saveClosure(inicial, final, { ...provas, pasta: values.saida ?? join('saida', 'vistoria'), repo: values.repo ?? null });
      return imprimir(values.json ? r : `Vistoria: ${r.vistoria.estado}. Prompt salvo em ${r.arquivoPrompt}\n\n${r.promptContinuacao}`);
    }
    case 'ruido': {
      if (args.length < 2) throw new Error('Informe dois ou mais diagnósticos em JSON do mesmo site, sem mudança entre eles: node src/cli.mjs diagnosticar <url> --json > 1.json (repita).');
      const r = scoreNoise(args.map((a) => JSON.parse(readFileSync(a, 'utf8'))));
      if (values.json) return imprimir(r);
      const sinal = (a) => (a == null ? '-' : a);
      return imprimir([
        `Ruído da nota em ${r.amostras} diagnóstico(s): nota geral ${r.geral.notas.join(', ')} (amplitude ${sinal(r.geral.amplitude)}).`,
        ...Object.entries(r.areas).map(([k, a]) => `- ${k}: ${a.notas.join(', ')} (amplitude ${sinal(a.amplitude)})`),
        r.limiar ? `Limiar sugerido: nota geral ${r.limiar.geral}; ${Object.entries(r.limiar.porArea).map(([k, v]) => `${k} ${v}, `).join('')}demais áreas ${r.limiar.area}. Em uso (RUIDO_DA_NOTA): nota geral ${RUIDO_DA_NOTA.geral}; ${Object.entries(RUIDO_DA_NOTA.porArea).map(([k, v]) => `${k} ${v}, `).join('')}demais áreas ${RUIDO_DA_NOTA.area}.` : 'Limiar: são precisos dois diagnósticos com nota.',
        r.limite,
      ].join('\n') + '\n');
    }
    case 'tela': {
      const { captureAndMeasure } = await import('./adaptadores/navegador.mjs');
      const larguras = (values.larguras ?? '390,1440').split(',').map(Number);
      const capturas = await captureAndMeasure(args[0], { larguras });
      podarSaida('saida/capturas');
      const telas = capturas.map((c) => {
        const a = auditRenderedExuberance(c.metricas);
        const falhas = c.recursosFalhos ?? [];
        return { ...a, ...(falhas.length ? { avisos: [...(a.avisos ?? []), `medição contaminada: ${falhas.length} recurso(s) falharam ao carregar (${falhas.slice(0, 2).join('; ')}); meça de novo antes de agir`], recursosFalhos: falhas } : {}), captura: c.captura };
      });
      const codigo = /^https?:/.test(args[0]) ? null : auditExuberance(readFileSync(args[0], 'utf8'));
      return imprimir(codigo ? { ...combineAudits(codigo, telas), detalhes: telas } : { telas });
    }

    case 'dashboard': {
      if (!args[0]) throw new Error('Informe contexto.json com persona, decisão, métricas e perguntas do gestor.');
      const p = planDecisionDashboard(lerContextoDados(args[0]));
      return imprimir(values.json ? p : decisionDataToMarkdown(p, { limite: 32 }));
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
      const pasta = values.saida || join('saida', `${categoria.nome}-${Date.now()}`);
      mkdirSync(pasta, { recursive: true });
      // Each step is written when it ends: a later failure never throws away work already paid for.
      const aoEtapa = ({ etapa, texto }) => { if (typeof texto === 'string') writeFileSync(join(pasta, `etapa-${etapa}.md`), texto); };
      let r;
      try {
        r = await runPipeline(categoria, brief, orquestrador, { log: (m) => console.error(`> ${m}`), aoEtapa });
      } catch (erro) {
        if (erro.parcial) {
          writeFileSync(join(pasta, 'parcial.json'), JSON.stringify({ ...erro.parcial, erro: erro.message }, null, 2));
          if (erro.parcial.artefato) writeFileSync(join(pasta, `artefato-parcial.${categoria.extensao || 'txt'}`), erro.parcial.artefato);
          erro.message = `${erro.message}\nO que já tinha sido gerado ficou em ${pasta}.`;
        }
        throw erro;
      }
      writeFileSync(join(pasta, `artefato.${categoria.extensao || 'txt'}`), r.artefato);
      writeFileSync(join(pasta, 'relatorio.json'), JSON.stringify({ ...r, artefato: undefined }, null, 2));
      return imprimir({ pasta, forte: r.portoes.forte, sugestoes: r.portoes.sugestoes, corrigido: r.corrigido, revisaoCruzada: r.revisaoCruzada ?? null, incompleto: r.incompleto ?? false, avisos: r.avisos ?? [], custoTotal: r.custoTotal });
    }
    default:
      console.log(AJUDA);
      console.log(`Esquemas de cor: ${Object.keys(ESQUEMAS).join(', ')}`);
      if (comando) throw new Error(`Comando desconhecido: ${comando}`);
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
