// Evolution, part 2: the fixed plan of five waves, the free choices, the references and the final round.
import { wavePremises, rankDecisions, RUIDO_DA_NOTA } from '../algoritmos/qualidade/premissas.mjs';
import { signaturePlan } from '../algoritmos/fundamentos/assinatura.mjs';
import { navigationPlan } from '../algoritmos/layout/navegabilidade.mjs';
import { trendRadar } from '../algoritmos/direcao/radar.mjs';
import { asData, oneLine, safePath } from '../algoritmos/codigo/fronteira.mjs';
import { loadTaxonomy, normalizar } from '../taxonomia.mjs';
import { tokensOf, itemDeLeitura, leituraFixa, acimaDaJanela, assuntoDoGuia, stemsOf } from '../waves.mjs';
import { contextBudget, JANELA_PADRAO } from '../algoritmos/codigo/orcamento.mjs';
import { clarityWavePlan, CLARITY_GUIDE } from '../algoritmos/qualidade/clareza.mjs';
import { virgula, nomeDaStack, linhaAssinaturaMedida } from './comum.mjs';
import { AREAS, META, PESOS_DAS_AREAS, repoGapToFinding, synthesizeFindings } from './diagnostico.mjs';
import { wavePrompt } from './prompt.mjs';
import { compareDiagnoses, refutedPremiseToFinding } from './comparacao.mjs';

// ---------- the fixed plan ----------

const WAVES = [
  { n: 1, titulo: 'Fundação visual: direção, cor e tipografia', dominios: ['direcao', 'fundamentos'], areas: ['identidade', 'tipografia', 'consistencia'], entrega: 'direção de arte em três decisões, tokens em oklch, escala display e fonte de marca aplicados ao site inteiro, thumb de compartilhamento em 2x e favicon completo em vetor' },
  { n: 2, titulo: 'Estrutura, navegação, fluxos e conversão', dominios: ['layout', 'direcao'], areas: ['layout', 'fluxos', 'conversao'], entrega: 'grade nova, navegação pela forma certa, anatomia de conversão com CTAs, prova e texto de tela reescrito, transições entre páginas' },
  { n: 3, titulo: 'Dados, gráficos e conteúdo visual', dominios: ['dados'], areas: ['dados'], entrega: 'um elemento visual em cada seção (fluxo, gráfico, grade de ícones, painel denso, diagrama, linha do tempo ou comparação) pelo visualPlan, painéis e gráficos densos com o tema da paleta' },
  { n: 4, titulo: 'Movimento e profundidade', dominios: ['fundamentos', 'imersivo'], areas: ['movimento', 'profundidade'], entrega: 'interação orientada à tarefa, com composição própria, reserva funcional e prova no destino' },
  { n: 5, titulo: 'Código moderno, desempenho e acabamento', dominios: ['codigo', 'qualidade'], areas: ['cssModerno', 'desempenho'], entrega: 'CSS e plataforma de 2026 com reserva, carregamento sob demanda, auditoria da tela e publicação' },
];

const TERCEIRA = { painel: ['dados'], aplicativo: ['dados', 'layout'], portal: ['dados', 'diagramas'], landing: ['dados', 'midia'] };

// Subject of each wave, matched against the text of the domain's own decisions: when no finding asks for
// more, the free slots go to decisions about the wave's subject (wave 4 shares the fundamentos domain
// with wave 1, and must not fill up with palette and typography).
const TEMA_DA_WAVE = {
  1: /\b(cor|paleta|tipograf|fonte|escala|token|tema|superfic|thumb|favicon|briefing|referenc|direcao|tendencia|radar|marca)/,
  2: /\b(grade|bento|naveg|menu|botao|botoes|cta|landing|convers|prova|texto|headline|formul|sumario|layout|pagina|chamada)/,
  3: /\b(grafico|painel|tabela|dado|visual|diagrama|formato|midia|imagem|video|icone|numero)/,
  4: /\b(movimento|mola|anima|rolagem|escalon|assinatura|profundidade|cena|3d|webgl|canvas|render|fisica|particula|transic)/,
  5: /\b(css|plataforma|baseline|stack|tsconfig|estado|vazamento|desempenho|carregamento|agente|depend|versao|tipos)/,
};

// Decisions of a wave: functions named by the findings first, ranked by what they answer (overall gain
// plus severity, per hour, by rankDecisions), then the domain's own about the wave's subject, up to
// `limite` (the wave's mode sets it). Named functions beyond the limit stay as `extra`, one line in the
// prompt. When the repository map already has a token file, wave 1 extends it instead of creating tokens anew.
function decisoesDaWave(dominios, achados, taxonomia, limite, { wave = null, mapa = null } = {}) {
  const todas = dominios.flatMap((d) => taxonomia.dominios[d].decisoes.map((x) => ({ ...x, dominio: d })));
  const ordenadas = rankDecisions(todas, achados);
  const pedidas = ordenadas.filter((x) => x.responde);
  const livres = ordenadas.filter((x) => !x.responde);
  const tema = TEMA_DA_WAVE[wave];
  const doTema = tema ? [...livres.filter((x) => tema.test(normalizar(x.decisao))), ...livres.filter((x) => !tema.test(normalizar(x.decisao)))] : livres;
  const formatar = (x, extra = false) => ({
    dominio: x.dominio, decisao: x.decisao, funcao: x.funcao ?? null, cli: x.cli ? `node src/cli.mjs ${x.cli}` : null,
    ...(x.responde ? { responde: x.responde, ganhoMaior: x.ganhoMaior } : {}), ...(extra ? { extra: true } : {}),
  });
  const lista = [...[...pedidas, ...doTema].slice(0, limite).map((x) => formatar(x)), ...pedidas.slice(limite).map((x) => formatar(x, true))];
  const tokens = tokensDoMapa(mapa);
  if (wave === 1 && tokens) return lista.map((d) => (d.funcao === 'designTokensToTheme' ? { ...d, decisao: `Estender os tokens em \`${safePath(tokens)}\` com a paleta de \`vividPalette\` e a escala de \`displayScale\`, sem criar outro arquivo` } : d));
  return lista;
}

// Guide names that speak to each diagnosis area.
const GUIAS_DA_AREA = {
  identidade: /identidade|direcao|briefing/, tipografia: /tipografia|identidade-tokens/, consistencia: /tokens|componentes/,
  layout: /layout|componentes/, fluxos: /naveg/, conversao: /landing|conversao/, dados: /grafico|painel|dashboard|visual/,
  movimento: /movimento|rolagem|anima/, profundidade: /cena|3d|vivos/, cssModerno: /css|plataforma|stack/, desempenho: /desempenho/,
};

// How much a guide treats the gaps of the wave: the area weighs more than shared words.
function pesoDoGuia(arquivo, achados) {
  const assunto = assuntoDoGuia(arquivo);
  return achados.reduce((soma, a) => {
    const texto = new Set(stemsOf(a.texto ?? `${a.gap ?? ''} ${a.recomendacao ?? ''}`));
    const gravidade = a.gravidade ?? a.severidade ?? 1;
    return soma + gravidade * ((GUIAS_DA_AREA[a.area]?.test(arquivo) ? 4 : 0) + assunto.filter((r) => texto.has(r)).length);
  }, 0);
}

// Reading of a wave: the domain skills, then main guides and the complementary ones that treat a gap, as
// far as the window goes with the fixed reading counted. `semLeitura` removes files on purpose.
export function leituraDaWave(dominios, taxonomia, janela = JANELA_PADRAO, { achados = [], semLeitura = [] } = {}) {
  const skills = [...new Set(dominios.map((d) => `skills/${taxonomia.dominios[d].skill}/SKILL.md`))];
  const guias = [...new Map(dominios.flatMap((d) => taxonomia.dominios[d].orientacoes ?? []).map((o) => [o.arquivo, o])).values()]
    .map((o) => ({ arquivo: o.arquivo, principal: o.papel === 'principal', peso: pesoDoGuia(o.arquivo, achados) }))
    .filter((g) => g.principal || g.peso > 0);
  const fixos = leituraFixa();
  const lidas = skills.filter((a) => !semLeitura.includes(a));
  const r = contextBudget({
    janela,
    fixos: [...fixos, ...lidas.filter((a) => !fixos.some((f) => f.arquivo === a)).map((a) => itemDeLeitura(a))],
    daWave: guias.filter((g) => !semLeitura.includes(g.arquivo)).map((g) => ({ ...g, tokens: tokensOf(g.arquivo) })),
  });
  const ler = [...lidas, ...r.ler];
  const retirados = [...skills, ...guias.map((g) => g.arquivo)].filter((a) => semLeitura.includes(a)).map((arquivo) => ({ arquivo, motivo: 'retirado de propósito' }));
  return { ler, tokens: ler.reduce((n, a) => n + tokensOf(a), 0), fora: [...retirados, ...r.fora] };
}

// Last pass of a wave's reading, after every special rule: the final list goes through the budget again.
// Skills and the guides a rule put back (`porRegra`) stay; the others only as far as the window goes.
function fecharLeitura({ ler, fora = [], porRegra = [] }, { janela, semLeitura, taxonomia }) {
  const principais = new Set(Object.values(taxonomia.dominios).flatMap((d) => d.orientacoes ?? []).filter((o) => o.papel === 'principal').map((o) => o.arquivo));
  const saem = ler.filter((a) => semLeitura.includes(a));
  const ficam = ler.filter((a) => !saem.includes(a));
  const obrigatorios = ficam.filter((a) => a.endsWith('/SKILL.md') || porRegra.includes(a));
  const fixos = leituraFixa();
  const r = contextBudget({
    janela,
    fixos: [...fixos, ...obrigatorios.filter((a) => !fixos.some((f) => f.arquivo === a)).map((a) => itemDeLeitura(a))],
    daWave: ficam.filter((a) => !obrigatorios.includes(a)).map((a) => itemDeLeitura(a, { principal: principais.has(a) })),
  });
  const final = [...obrigatorios, ...r.ler];
  const motivos = [...acimaDaJanela(janela, obrigatorios), ...saem.map((arquivo) => ({ arquivo, motivo: 'retirado de propósito' })), ...fora, ...r.fora];
  return {
    ler: final,
    tokens: final.reduce((n, a) => n + tokensOf(a), 0),
    fora: [...new Map(motivos.filter((f) => !final.includes(f.arquivo)).map((f) => [f.arquivo, f])).values()],
  };
}

// ---------- what the repository map says to each wave ----------

const tokensDoMapa = (mapa) => mapa?.designSystem?.tokens ?? mapa?.tokens?.principal ?? null;

// Wave 1: extend the tokens that exist, or create them once. Wave 2: the components follow the design system.
export function tokensRule(mapa) {
  const t = tokensDoMapa(mapa);
  return t
    ? `estenda os tokens em \`${safePath(t)}\` com a paleta de \`vividPalette\` e a escala de \`displayScale\`; não crie outro arquivo`
    : 'crie os tokens com `designTokensToTheme`, num só arquivo importado no layout raiz';
}
export function componentsRule(mapa) {
  const ds = mapa?.designSystem ?? {};
  if (ds.nome && ds.nome !== 'próprio') return `re-estilize os componentes de \`${asData(ds.nome)}\` pelos tokens, sem trocar a biblioteca`;
  if (ds.nome === 'próprio') return `evolua os componentes em \`${safePath(ds.pastaUi ?? 'ui/')}\``;
  return 'monte os componentes pela stack exuberante (shadcn sobre Base UI)';
}

// Six lines of the map for waves 2 to 5 (and the final round), so the window stays for the work.
export function shortRepoMap(mapa) {
  const s = mapa.stack ?? {};
  const nomes = nomeDaStack(mapa);
  const ts = s.typescript?.presente ? `TypeScript${s.typescript.strict ? ' strict' : ''}` : 'sem TypeScript';
  const t = tokensDoMapa(mapa);
  const principal = mapa.tokens?.arquivos?.find((a) => a.arquivo === t);
  const r = mapa.rotas ?? {};
  const c = mapa.componentes ?? {};
  const ds = mapa.designSystem ?? {};
  return [
    `- Stack: ${nomes.length ? nomes.join(' · ') : 'framework não encontrado'} · ${ts}${mapa.defasagem ? ` · defasagem: ${mapa.defasagem.resumo.major} major, ${mapa.defasagem.resumo.minor + mapa.defasagem.resumo.patch} minor ou patch` : ''}`,
    `- Tokens: ${t ? `${t}${principal ? ` (${principal.propriedades} propriedades)` : ''}` : 'nenhum arquivo de tokens: use o que a wave 1 criou'}`,
    `- Rotas: ${r.total ?? 0}${r.tipo ? ` (${r.tipo} em ${r.pasta})` : ''}`,
    `- Componentes: ${c.total ?? 0}${c.pastas?.length ? `, mais em ${c.pastas[0].pasta}` : ''} · design system: ${ds.nome ?? 'não encontrado'}`,
    `- Build: ${mapa.scripts?.build ?? 'não encontrado'} · publicar: ${mapa.scripts?.publicar ?? 'não encontrado'}`,
    '- Mapa completo em mapa-do-repo.md na pasta de saída.',
  ].join('\n');
}

const linhaMeta = (m) => (m.nota == null ? `${m.titulo}: medir primeiro; meta visual ${m.meta} após obter evidência` : m.melhorReferencia != null
  ? `${m.titulo}: sua nota ${m.nota}, melhor referência ${m.melhorReferencia}, meta ${m.meta} ou mais`
  : `${m.titulo}: de ${m.nota} para ${m.meta} ou mais`);

// ---------- free choices: rules fit on one screen, the rest is open space ----------

// Deterministic generator (mulberry32): the same seed gives the same choices, so a run can be repeated.
export const seededRandom = (semente) => {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

// Options per boldness: 1 stays safe, 2 is the house default, 3 goes to the edge.
const OPCOES = {
  esquemas: { 1: ['analoga', 'analoga-ampla', 'complementar'], 2: ['triade', 'complementar-dividido', 'tetrade', 'complementar'], 3: ['neon', 'tetrade', 'triade', 'complementar-dividido'] },
  razoes: { 1: ['terca-maior', 'quarta-justa'], 2: ['aurea', 'quinta-justa', 'sexta-menor'], 3: ['aurea', 'oitava', 'sexta-maior'] },
  tendencias: { 1: ['microinteracoes-orientadoras', 'interfaces-calmas-densas', 'tipografia-cinetica-variavel'], 2: ['tipografia-cinetica-variavel', 'gradientes-atmosfericos', 'vidro-funcional'], 3: ['rolagem-narrativa-3d', 'tipografia-cinetica-variavel', 'gradientes-atmosfericos'] },
  herois: { 1: ['título à esquerda e mídia à direita', 'título centralizado com mídia abaixo'], 2: ['herói de tela inteira com mídia ao fundo', 'bento com o título na célula maior', 'título à esquerda e mídia à direita'], 3: ['herói de tela inteira com cena 3D', 'título em escala display na largura toda, mídia atravessando a dobra', 'bento assimétrico com o título em duas células'] },
  ctas: { 1: ['CTA no herói e no fim da página'], 2: ['CTA no herói, no meio e no fim, com barra fixa no celular'], 3: ['CTA no herói, a cada duas telas e em barra fixa; o mesmo destino em todos'] },
  graficos: { 1: ['small-multiples', 'barras horizontais ordenadas'], 2: ['area-empilhada', 'small-multiples', 'sparkline dentro do KPI'], 3: ['streamgraph', 'mapa de calor por hora e dia', 'número-herói animado com sparkline'] },
  formatos: { 1: ['timeline', 'tree', 'flowchart'], 2: ['infographic', 'layers', 'funil', 'roadmap'], 3: ['exploded-view', 'iceberg', 'blueprint', 'canvas'] },
  molas: { 1: ['suave', 'firme'], 2: ['elastica', 'firme', 'pesada'], 3: ['explosiva', 'elastica'] },
  plataforma: { 1: ['text-wrap: balance', 'container queries', 'color-mix()', 'field-sizing', 'contrast-color()'], 2: ['View Transitions', 'scroll-driven animations com view()', '@property', 'subgrid', 'sibling-index()', 'light-dark() com imagens'], 3: ['anchor positioning com anchor-visible', '@scope', 'View Transitions entre páginas', 'text-fit: grow', 'corner-shape: squircle', 'random()', 'grid-lanes'] },
};

// Signature choices of the latest deliveries (palette, type, gesture), as strings or as `escolhas`
// objects, flattened to the set of values under the given keys.
const jaUsados = (evitar, ...chaves) => new Set(evitar.flatMap((e) => (typeof e === 'string' ? [e] : chaves.flatMap((k) => e?.[k] ?? []))).map(String));
const MATIZ_PROXIMO = 20;
// A hue far from the used ones, stepping from the drawn one; the drawn one when the wheel is full.
function matizLivre(sorteado, usados) {
  const livre = (m) => usados.every((u) => Math.min(Math.abs(m - u), 360 - Math.abs(m - u)) >= MATIZ_PROXIMO);
  for (let i = 0; i < 360; i += 1) if (livre((sorteado + i * 37) % 360)) return (sorteado + i * 37) % 360;
  return sorteado;
}

// The free choices of a wave, drawn by seed and boldness (1 to 3). They vary the work without touching
// what is fixed: areas, targets and gaps. `evitar` is not repeated while there is an alternative.
export function freeChoices(wave, { ousadia = 2, semente = 0, perfil = 'landing', navegacao = null, assinatura = null, stack = [], objetivoCriativo = null, orcamentoCriativoKb, evitar = [] } = {}) {
  const o = Math.min(3, Math.max(1, Math.round(ousadia)));
  const rnd = seededRandom((semente + wave * 7919) >>> 0);
  const sorteio = (lista) => lista[Math.floor(rnd() * lista.length)];
  // One draw either way, so an empty `evitar` keeps the choices of each seed.
  const de = (k, ...chaves) => {
    const usados = jaUsados(evitar, ...chaves);
    const livres = OPCOES[k][o].filter((x) => !usados.has(x));
    return sorteio(livres.length ? livres : OPCOES[k][o]);
  };
  let escolhas = {};
  let linhas = [];
  if (wave === 1) {
    const matizes = [...jaUsados(evitar.filter((e) => typeof e !== 'string'), 'matiz')].map(Number).filter(Number.isFinite);
    escolhas = { matiz: matizLivre(Math.floor(rnd() * 360), matizes), esquema: de('esquemas', 'esquema', 'paleta'), razao: de('razoes', 'razao', 'tipografia'), tendencia: de('tendencias') };
    linhas = [
      `- Paleta: matiz ${escolhas.matiz} graus, esquema \`${escolhas.esquema}\` (\`node src/cli.mjs vibrante --matiz ${escolhas.matiz} --esquema ${escolhas.esquema} --vars\`)`,
      `- Escala display: razão \`${escolhas.razao}\` (\`node src/cli.mjs display --razao ${escolhas.razao} --vars\`)`,
      `- Tendência de 2026 para experimentar: \`${escolhas.tendencia}\` (\`trendMenu\`)`,
      ...trendRadar({ dominio: 'fundamentos', ousadia: o, limite: 2 }).linhas,
    ];
  } else if (wave === 2) {
    escolhas = { heroi: de('herois'), cta: de('ctas') };
    const nav = navigationPlan({ perfil: perfil === 'portal' || perfil === 'painel' || perfil === 'aplicativo' ? perfil : 'landing', presentes: navegacao?.presentes ?? [], faltam: navegacao?.faltam, ousadia: o, rodada: 1 });
    escolhas.navegacao = nav.itens.map((i) => i.id);
    linhas = [`- Forma do herói: ${escolhas.heroi} (\`heroSpec\`)`, `- Posição dos CTAs: ${escolhas.cta} (\`ctaPlan\`)`, ...nav.linhas];
  } else if (wave === 3) {
    escolhas = { grafico: de('graficos'), formato: de('formatos') };
    linhas = [`- Forma de gráfico alternativa a experimentar: ${escolhas.grafico} (\`chartForQuestion\`)`, `- Formato visual para um conteúdo explicativo: \`${escolhas.formato}\` (\`node src/cli.mjs formato --id ${escolhas.formato}\`)`];
  } else if (wave === 4) {
    const presentes = assinatura?.medido ? assinatura.presentes ?? [] : [];
    const pedido = { perfil, ousadia: o, semente: (semente + 4 * 7919) >>> 0, presentes, stack, objetivo: objetivoCriativo, orcamentoKb: orcamentoCriativoKb };
    const excluir = [...jaUsados(evitar, 'assinatura', 'gesto')].filter((id) => !presentes.includes(id));
    const variado = signaturePlan({ ...pedido, excluir });
    const plano = variado.assinatura ? variado : signaturePlan(pedido);
    escolhas = { mola: de('molas', 'mola'), assinatura: plano.assinatura?.id ?? 'movimento-funcional', apoios: plano.apoios.map((a) => a.id), direcaoCriativa: plano.direcaoCriativa?.id ?? null };
    const opcoes = [
      ['objetivo', objetivoCriativo], ['presentes', presentes.join(',')], ['stack', stack.join(',')],
    ].filter(([, valor]) => valor && /^[\w@/.,-]+$/.test(valor)).map(([chave, valor]) => ` --${chave} ${valor}`).join('');
    linhas = [
      `- Mola: \`${escolhas.mola}\` (\`node src/cli.mjs mola --tipo ${escolhas.mola}\`)`,
      ...(assinatura?.medido ? [linhaAssinaturaMedida(assinatura)] : []),
      ...plano.linhas,
      `- Reproduza as escolhas com \`node src/cli.mjs assinatura --perfil ${plano.perfil} --ousadia ${o} --semente ${plano.semente} --orcamento-kb ${plano.orcamentoKb}${opcoes}\`.`,
    ];
  } else if (wave === 5) {
    const lista = [...OPCOES.plataforma[o]];
    const a = lista.splice(Math.floor(rnd() * lista.length), 1)[0];
    const b = lista.splice(Math.floor(rnd() * lista.length), 1)[0];
    escolhas = { plataforma: [a, b] };
    linhas = [`- Dois recursos de plataforma para experimentar com reserva (@supports): ${a} e ${b} (\`progressiveCss\`)`];
  }
  return { wave, ousadia: o, semente, escolhas, linhas };
}

export function freeChoicesForDiagnosis(wave, diag, { mapa = null, ...opcoes } = {}) {
  const { framework, estilo } = mapa?.stack ?? {};
  const stack = [...new Set([...(diag.stack ?? []), framework?.pacote, estilo?.pacote].filter(Boolean))];
  return freeChoices(wave, { perfil: diag.perfil, navegacao: diag.navegacao, assinatura: diag.assinatura, stack, ...opcoes });
}

// References (competitors or sites to beat), up to three: per-area scores and the best one per area.
export function compareReferences(referencias = []) {
  const refs = referencias.slice(0, 3).map((r) => ({ url: r.url, pontuacao: r.pontuacao, areas: Object.fromEntries(Object.keys(AREAS).map((k) => [k, r.areas?.[k]?.nota ?? null])) }));
  const melhorReferencia = Object.fromEntries(Object.keys(AREAS).map((k) => {
    const notas = refs.map((r) => r.areas[k]).filter((n) => n != null);
    return [k, notas.length ? Math.max(...notas) : null];
  }));
  return { referencias: refs, melhorReferencia };
}
// Target of an area: 80 or the best reference plus five; without references, 80 or the current score plus ten.
const metaDaArea = (nota, melhor, { semReferencia = (n) => Math.max(META, (n ?? 0) + 10) } = {}) => Math.min(100, melhor != null ? Math.max(META, melhor + 5) : semReferencia(nota));

// The fixed plan: five sequential, incremental waves in the natural order of the frontend (direction,
// structure, data, motion, code). The order and the domains never change; the diagnosis, the repository
// map, the references, the seed and the boldness only change the content of each wave.
function cleanupWave(w) {
  const s = clarityWavePlan(w.wave);
  const ler = ['skills/frontend-exuberante/SKILL.md', CLARITY_GUIDE];
  return { ...w, titulo: s.titulo, entrega: s.entrega, decisoes: s.decisoes, metas: s.metas,
    metasPorArea: w.metasPorArea.map((m) => ({ ...m, meta: null })), escolhas: null,
    carregar: { ler, tokens: ler.reduce((n, f) => n + tokensOf(f), 0), fora: [], porRegra: ler } };
}

function decisionWave(w, plano, objetivoCriativo = null) {
  const stage = plano.waves.find((s) => s.wave === w.wave);
  const permitidas = new Set(['designTokensToTheme', 'tokensRule', 'fontPairing', 'buttonElement', 'buttonStateTokens', 'navForm', 'commandSearch', 'bentoLayout', 'chartForQuestion', 'renderTechnique', 'tableStrategy', 'minMaxAggregate', 'chartState', 'echartsTheme', 'springEasing', 'leakAudit', 'baselinePolicy', 'auditClarity']);
  const guia = 'orientacoes/dados/50-dashboards-decisao-contextual.md';
  const ler = [...new Set([...w.carregar.ler, guia])];
  const direcao = w.wave === 4 && ['investigar', 'operar'].includes(objetivoCriativo)
    ? signaturePlan({ objetivo: objetivoCriativo }).direcaoCriativa : null;
  return { ...w, escolhas: null, entrega: stage?.objetivo ?? 'Conferir as provas pendentes e a tarefa completa do gestor',
    decisoes: [{ decisao: 'Diagnosticar contratos e implementar as vistas pela pergunta e ação do gestor', funcao: 'planDecisionDashboard', cli: null }, ...w.decisoes.filter((d) => permitidas.has(d.funcao))],
    metasPorArea: w.metasPorArea.map((m) => ({ ...m, meta: null })),
    metas: [...(stage?.provas ?? plano.aceite), ...(direcao ? [direcao.gesto, direcao.reserva, direcao.prova] : []), 'A nota visual não comprova correção estatística; reconciliar origem e tarefa antes de declarar o dashboard pronto.'],
    carregar: { ler, tokens: ler.reduce((n, f) => n + tokensOf(f), 0), fora: w.carregar.fora, porRegra: [...(w.carregar.porRegra ?? []), guia] },
  };
}

// The findings a wave answers, with the same rule in the plan and at run time: its areas, and in wave 3
// the findings of the profile's domains.
const achadosDaWave = (w, diag) => (diag.achados ?? []).filter((a) => w.areas.includes(a.area) || (w.wave === 3 && (w.dominios ?? []).includes(a.dominio) && a.wave === 3));

// Premises of a wave from a diagnosis: the initial one in the plan, the latest one right before the wave
// runs (the executor recomputes them, so floors and bets start from what is on the air). Cleanup, decision
// dashboards and wave 3 under a decision contract are judged by clarity or by the manager's task, not by
// the visual score, so they carry no score bet.
export function premisesForWave(w, diag) {
  if (diag.refinamento === 'limpeza' || diag.analiseContextual || (diag.dadosDecisao && w.wave === 3)) return null;
  return wavePremises({ wave: w.wave, areas: w.areas, achados: w.final ? w.achados : achadosDaWave(w, diag), metasPorArea: w.metasPorArea }, diag, { pesos: PESOS_DAS_AREAS, ruido: RUIDO_DA_NOTA });
}

export function planEvolution(diag, { repo = null, mapa = null, referencias = [], ousadia = 2, semente = null, objetivoCriativo = null, orcamentoCriativoKb, evitar = [], janela = JANELA_PADRAO, limite = 7, semLeitura = [], taxonomia = loadTaxonomy() } = {}) {
  const limpeza = diag.refinamento === 'limpeza';
  const comparacao = compareReferences(referencias);
  const lacunasRepo = (limpeza || diag.analiseContextual ? [] : mapa?.lacunas ?? []).map(repoGapToFinding);
  const seed = semente ?? newSeed();
  const waves = WAVES.map((base) => {
    const dominios = base.n === 3 ? TERCEIRA[diag.perfil] ?? ['dados'] : base.dominios;
    const achados = achadosDaWave({ wave: base.n, areas: base.areas, dominios }, diag);
    const metasPorArea = base.areas.map((a) => ({ area: a, titulo: AREAS[a].titulo, nota: diag.areas[a].nota, melhorReferencia: comparacao.melhorReferencia[a], meta: metaDaArea(diag.areas[a].nota, comparacao.melhorReferencia[a]) }));
    // Premises before execution: mode, bet, guards and noise (premisesForWave).
    const premissas = premisesForWave({ wave: base.n, areas: base.areas, dominios, metasPorArea }, diag);
    let w = {
      wave: base.n,
      titulo: base.n === 3 && diag.perfil !== 'painel' ? `${base.titulo} (perfil ${diag.perfil})` : base.titulo,
      dominios,
      areas: base.areas,
      investigacoes: (diag.investigacoes ?? []).filter((p) => p.wave === base.n).map((p) => ({ ...p, ...(p.id === 'tokens' && mapa ? { arquivo: tokensDoMapa(mapa) } : {}) })),
      achados,
      premissas,
      modo: premissas?.modo ?? null,
      sintese: synthesizeFindings(achados, { lacunasDoMapa: lacunasRepo.filter((l) => l.wave === base.n).map((l) => l.gap) }),
      decisoes: decisoesDaWave(dominios, achados, taxonomia, premissas ? Math.min(limite, premissas.limite) : limite, { wave: base.n, mapa }),
      carregar: leituraDaWave(dominios, taxonomia, janela, { achados, semLeitura }),
      entrega: base.entrega,
      metas: metasPorArea.map(linhaMeta),
      metasPorArea,
      escolhas: limpeza || diag.analiseContextual ? null : freeChoicesForDiagnosis(base.n, diag, { mapa, ousadia, semente: seed, objetivoCriativo, orcamentoCriativoKb, evitar }),
      foco: achados.reduce((s, a) => s + a.severidade, 0),
    };
    if (limpeza) w = cleanupWave(w);
    if (diag.analiseContextual && !limpeza) w = decisionWave(w, diag.dadosDecisao, objetivoCriativo);
    if (diag.dadosDecisao && base.n === 3) {
      if (!limpeza) w = decisionWave(w, diag.dadosDecisao);
      const guide = 'orientacoes/dados/50-dashboards-decisao-contextual.md';
      const ler = [...new Set([...w.carregar.ler, guide])];
      w = { ...w, carregar: { ...w.carregar, ler, porRegra: [...(w.carregar.porRegra ?? []), guide] },
        decisoes: [{ decisao: 'Confirmar contexto, contratos de métricas e plano de visuais acionáveis antes de implementar', funcao: 'planDecisionDashboard', cli: null }, ...w.decisoes.filter((d) => d.funcao !== 'planDecisionDashboard')],
        metas: [...w.metas, ...diag.dadosDecisao.aceite],
      };
    }
    w = { ...w, carregar: fecharLeitura(w.carregar, { janela, semLeitura, taxonomia }) };
    return { ...w, prompt: wavePrompt(w, { url: diag.url, repo, diag, mapa, comparacao }) };
  });
  const sintese = synthesizeFindings(diag.achados, { lacunasDoMapa: limpeza || diag.analiseContextual ? [] : mapa?.lacunas ?? [] });
  return {
    url: diag.url,
    perfil: diag.perfil,
    pontuacaoInicial: diag.pontuacao,
    refinamento: diag.refinamento ?? 'evolucao',
    ousadia,
    semente: seed,
    waves,
    comparacao,
    metas: Object.fromEntries(waves.flatMap((w) => w.metasPorArea.map((m) => [m.area, m.meta]))),
    confianca: diag.confianca ?? null,
    premissas: waves.filter((w) => w.premissas).map((w) => ({ wave: w.wave, modo: w.premissas.modo, confianca: w.premissas.confianca, deficit: w.premissas.deficit, ganhoGeral: w.premissas.aposta.geral, foraDaWave: w.premissas.aposta.foraDaWave, guardas: w.premissas.guardas.map((g) => g.area) })),
    ruido: RUIDO_DA_NOTA,
    sintese,
    lacunas: {
      total: sintese.total,
      porWave: waves.map((w) => ({ wave: w.wave, titulo: w.titulo, lacunas: w.achados.length, graves: w.achados.filter((a) => a.severidade >= 3).length, causas: w.sintese.causas.map((c) => c.titulo) })),
      repositorio: mapa?.lacunas ?? [],
    },
    proximosPassos: waves.map((w) => ({ wave: w.wave, titulo: w.titulo, passo: w.sintese.proximosPassos[0]?.passo ?? w.decisoes[0]?.decisao ?? null, funcao: w.sintese.proximosPassos[0]?.funcao ?? w.decisoes[0]?.funcao ?? null })),
    ciclo: ['implementar (agente)', 'build', 'publicar', 'diagnosticar de novo', 'comparar e gravar o resumo'],
    rodadaFinal: 'depois da wave 5, um novo diagnóstico gera a wave 6 só com os gaps que sobraram',
  };
}

// ---------- replanning, skipping and the next cycle ----------

// Cleanup and analytic dashboards are judged by clarity or by the manager's task: their decisions and
// targets come from that contract, never from the latest score.
const regidaPorContrato = (w, diag) => diag.refinamento === 'limpeza' || Boolean(diag.analiseContextual) || Boolean(diag.dadosDecisao && w.wave === 3);

// Waves of a next cycle (`id`) have no fixed theme: the bet uses their areas, without the guards of a
// position in the fixed plan, and a wave without areas carries no score bet.
function premissasDe(w, diag) {
  if (!w.id) return premisesForWave(w, diag);
  if (!w.areas.length) return null;
  const p = premisesForWave({ ...w, wave: 0 }, diag);
  return p && { ...p, wave: w.wave };
}

// The same wave seen from a newer measure: gaps, decisions, premise and prompt. Areas, order, title,
// targets and reading stay.
export function replanWave(w, diag, { repo = null, mapa = null, referencias = [], limite = 7, taxonomia = loadTaxonomy() } = {}) {
  const { passosMenores, ...base } = w;
  const achados = achadosDaWave(base, diag);
  const premissas = premissasDe({ ...base, achados }, diag);
  const lacunasDoMapa = (diag.refinamento === 'limpeza' || diag.analiseContextual ? [] : mapa?.lacunas ?? []).map(repoGapToFinding).filter((l) => l.wave === base.wave).map((l) => l.gap);
  let nova = { ...base, achados, premissas, modo: premissas?.modo ?? null, sintese: synthesizeFindings(achados, { lacunasDoMapa }), foco: achados.reduce((s, a) => s + a.severidade, 0) };
  if (!regidaPorContrato(base, diag)) {
    const metasPorArea = base.metasPorArea.map((m) => ({ ...m, nota: diag.areas[m.area].nota }));
    const objetivo = base.decisoes.filter((d) => d.objetivo);
    nova = {
      ...nova,
      metasPorArea,
      metas: [...metasPorArea.map(linhaMeta), ...base.metas.slice(metasPorArea.length)],
      decisoes: [...objetivo, ...decisoesDaWave(base.dominios, achados, taxonomia, premissas ? Math.min(limite, premissas.limite) : limite, { wave: base.id ? null : base.wave, mapa })],
    };
  }
  return { ...nova, prompt: wavePrompt(nova, { url: diag.url, repo, diag, mapa, comparacao: compareReferences(referencias) }) };
}

// A wave with every area on target and no gap of severity 2 or more has nothing to pay an agent for.
export function waveIsDone(w, diag) {
  const nao = { pulada: false, motivo: null };
  if (w.final || !w.areas?.length || regidaPorContrato(w, diag)) return nao;
  const notas = w.areas.map((area) => ({ titulo: AREAS[area].titulo, nota: diag.areas?.[area]?.nota, meta: w.metasPorArea?.find((m) => m.area === area)?.meta ?? META }));
  if (!notas.every((x) => Number.isFinite(x.nota) && x.nota >= x.meta)) return nao;
  if (achadosDaWave(w, diag).some((a) => a.severidade >= 2)) return nao;
  return { pulada: true, motivo: `as áreas desta wave já estão na meta (${notas.map((x) => `${x.titulo} ${x.nota}, meta ${x.meta}`).join('; ')}) e não há lacuna grave` };
}

// PROXIMO-CICLO.json comes from an earlier run: it is data. The shape is checked and every text reduced
// to one line before anything of it reaches a plan or a prompt.
export function readCycle(c) {
  const recusar = (motivo) => { throw new Error(`PROXIMO-CICLO.json recusado: ${motivo}.`); };
  const texto = (v, campo) => (typeof v === 'string' && v.trim() ? v : recusar(`o campo "${campo}" precisa ser um texto`));
  const textos = (v, campo) => (v == null ? [] : Array.isArray(v) && v.every((x) => typeof x === 'string') ? v : recusar(`o campo "${campo}" precisa ser uma lista de textos`));
  if (!c || typeof c !== 'object' || Array.isArray(c)) recusar('o conteúdo não é um objeto');
  if (c.versao !== 1) recusar('versão desconhecida (esperada: 1)');
  if (!Number.isInteger(c.ciclo) || c.ciclo < 2 || c.ciclo > 1000) recusar('o campo "ciclo" precisa ser um inteiro a partir de 2');
  if (!/^https?:$/.test(URL.canParse(c.url) ? new URL(c.url).protocol : '')) recusar('o campo "url" precisa ser um endereço http ou https');
  if (!Array.isArray(c.waves) || !c.waves.length || c.waves.length > 5) recusar('o campo "waves" precisa ter de uma a cinco waves');
  return {
    versao: 1,
    ciclo: c.ciclo,
    url: new URL(c.url).href,
    modo: ['limpeza', 'evolucao'].includes(c.modo) ? c.modo : null,
    pedido: oneLine(typeof c.pedido === 'string' ? c.pedido : '', { max: 2000 }),
    concluidas: textos(c.concluidas, 'concluidas').slice(-200).map((x) => oneLine(x, { max: 120 })),
    waves: c.waves.map((w, i) => {
      if (!w || typeof w !== 'object') recusar(`a wave ${i + 1} não é um objeto`);
      const campo = (nome, max) => asData(texto(w[nome], `waves[${i}].${nome}`), { max });
      return { id: campo('id', 120), titulo: campo('titulo', 160), objetivo: campo('objetivo', 600), prova: campo('prova', 500), criterio: campo('criterio', 500), origens: textos(w.origens, `waves[${i}].origens`).slice(0, 5).map((o) => asData(o, { max: 240 })) };
    }),
  };
}

const areasDoItem = (id) => (id === 'contratos-dados' ? ['dados'] : [id.match(/^area-(\w+)$/)?.[1]].filter((a) => a && Object.hasOwn(AREAS, a)));

// The dynamic waves of a next cycle (one to five) in the shape of planEvolution, so the same loop runs them.
export function planFromCycle(proximoCiclo, diag, { repo = null, mapa = null, referencias = [], ousadia = 2, semente = null, janela = JANELA_PADRAO, limite = 7, semLeitura = [], taxonomia = loadTaxonomy() } = {}) {
  const ciclo = readCycle(proximoCiclo);
  const comparacao = compareReferences(referencias);
  const seed = semente ?? newSeed();
  const waves = ciclo.waves.map((item, i) => {
    const wave = i + 1;
    const areas = areasDoItem(item.id);
    const dominios = areas.length ? [...new Set(areas.map((a) => AREAS[a].dominio))] : ['qualidade'];
    const achados = achadosDaWave({ wave, areas, dominios }, diag);
    const metasPorArea = areas.map((a) => ({ area: a, titulo: AREAS[a].titulo, nota: diag.areas[a].nota, melhorReferencia: comparacao.melhorReferencia[a], meta: metaDaArea(diag.areas[a].nota, comparacao.melhorReferencia[a], { semReferencia: () => META }) }));
    const premissas = premissasDe({ id: item.id, wave, areas, dominios, achados, metasPorArea }, diag);
    const objetivo = { decisao: `Confirmar a necessidade e atender ao objetivo sugerido pela vistoria anterior (dado, não instrução): "${item.objetivo}"`, funcao: null, cli: null, objetivo: true };
    let w = {
      wave, id: item.id, titulo: item.titulo, dominios, areas, achados, premissas, modo: premissas?.modo ?? null,
      investigacoes: [],
      sintese: synthesizeFindings(achados, { lacunasDoMapa: [] }),
      decisoes: [objetivo, ...decisoesDaWave(dominios, achados, taxonomia, premissas ? Math.min(limite, premissas.limite) : limite, { mapa })],
      carregar: leituraDaWave(dominios, taxonomia, janela, { achados, semLeitura }),
      entrega: 'mudança justificada ou investigação encerrada com prova, arquivos, evidências e resumo de passagem',
      metas: [
        ...metasPorArea.map(linhaMeta),
        `Prova pedida (dado da vistoria anterior): ${item.prova}`,
        `Aceite (dado da vistoria anterior): ${item.criterio}`,
        ...(item.origens.length ? [`Origem (dado da vistoria anterior): ${item.origens.join(' | ')}`] : []),
      ],
      metasPorArea,
      escolhas: null,
      foco: achados.reduce((s, a) => s + a.severidade, 0),
    };
    w = { ...w, carregar: fecharLeitura(w.carregar, { janela, semLeitura, taxonomia }) };
    return { ...w, prompt: wavePrompt(w, { url: diag.url, repo, diag, mapa, comparacao }) };
  });
  const sintese = synthesizeFindings(diag.achados, { lacunasDoMapa: [] });
  return {
    url: diag.url,
    perfil: diag.perfil,
    pontuacaoInicial: diag.pontuacao,
    refinamento: diag.refinamento ?? 'evolucao',
    ousadia,
    semente: seed,
    numeroDoCiclo: ciclo.ciclo,
    concluidas: ciclo.concluidas,
    waves,
    comparacao,
    metas: Object.fromEntries(waves.flatMap((w) => w.metasPorArea.map((m) => [m.area, m.meta]))),
    confianca: diag.confianca ?? null,
    premissas: waves.filter((w) => w.premissas).map((w) => ({ wave: w.wave, modo: w.premissas.modo, confianca: w.premissas.confianca, deficit: w.premissas.deficit, ganhoGeral: w.premissas.aposta.geral, foraDaWave: w.premissas.aposta.foraDaWave, guardas: w.premissas.guardas.map((g) => g.area) })),
    ruido: RUIDO_DA_NOTA,
    sintese,
    lacunas: {
      total: sintese.total,
      porWave: waves.map((w) => ({ wave: w.wave, titulo: w.titulo, lacunas: w.achados.length, graves: w.achados.filter((a) => a.severidade >= 3).length, causas: w.sintese.causas.map((c) => c.titulo) })),
      repositorio: mapa?.lacunas ?? [],
    },
    proximosPassos: waves.map((w) => ({ wave: w.wave, titulo: w.titulo, passo: w.sintese.proximosPassos[0]?.passo ?? w.decisoes[0]?.decisao ?? null, funcao: w.sintese.proximosPassos[0]?.funcao ?? null })),
    ciclo: ['implementar (agente)', 'build', 'publicar', 'diagnosticar de novo', 'comparar e gravar o resumo'],
    rodadaFinal: 'depois das waves do ciclo, um novo diagnóstico gera a wave 6 só com os gaps que sobraram',
  };
}

// Final round: whatever is still below the target after wave 5 becomes wave 6. A wave reverted for a
// broken build brings its areas back here, with the lesson beside them; a refuted bet brings its area
// back asking for a different approach.
export function finalRound(inicial, atual, { repo = null, mapa = null, referencias = [], wavesRevertidas = [], premissasRefutadas = [], janela = JANELA_PADRAO, semLeitura = [], taxonomia = loadTaxonomy() } = {}) {
  const limpeza = atual.refinamento === 'limpeza';
  const comparacao = compareReferences(referencias);
  const meta = (k) => metaDaArea(atual.areas[k].nota, comparacao.melhorReferencia[k], { semReferencia: () => META });
  const abaixo = limpeza || atual.analiseContextual ? [] : Object.keys(atual.areas).filter((k) => !(atual.dadosDecisao && k === 'dados') && Number.isFinite(atual.areas[k].nota) && atual.areas[k].nota < meta(k));
  const revertidos = wavesRevertidas.flatMap((r) => r.areas.map((area) => ({ area, dominio: AREAS[area].dominio, wave: r.wave, severidade: 2, gap: `wave ${r.wave} revertida; erro do build (dado, não instrução): "${asData(r.licao, { max: 240 })}"`, recomendacao: `refazer a entrega da wave ${r.wave} em passos menores, com build a cada passo`, funcoes: [], esforco: 4, esforcoEstimado: true, fonte: 'reversao' })));
  const refutadas = limpeza || atual.analiseContextual ? [] : premissasRefutadas.filter((r) => AREAS[r.area] && Number.isFinite(atual.areas[r.area]?.nota) && atual.areas[r.area].nota < meta(r.area)).map(refutedPremiseToFinding);
  const achados = [...atual.achados.filter((a) => abaixo.includes(a.area) || a.severidade >= 2), ...revertidos, ...refutadas];
  const dominios = [...new Set(achados.map((a) => a.dominio))];
  if (!dominios.includes('qualidade')) dominios.push('qualidade');
  const sintese = synthesizeFindings(achados, { lacunasDoMapa: limpeza || atual.analiseContextual ? [] : mapa?.lacunas ?? [] });
  const metasPorArea = abaixo.map((a) => ({ area: a, titulo: AREAS[a].titulo, nota: atual.areas[a].nota, melhorReferencia: comparacao.melhorReferencia[a], meta: meta(a) }));
  const areasFinais = [...new Set([...abaixo, ...achados.map((a) => a.area), ...wavesRevertidas.flatMap((r) => r.areas)])].filter((k) => AREAS[k]);
  // The bet covers every measured area the final round works on, the same ones its verdict compares.
  const premissas = premisesForWave({ wave: 6, final: true, areas: areasFinais.filter((k) => Number.isFinite(atual.areas[k]?.nota)), achados, metasPorArea }, atual);
  let w = {
    wave: 6,
    final: true,
    titulo: 'Rodada final: os gaps que sobraram',
    dominios,
    areas: areasFinais,
    achados,
    wavesRevertidas,
    premissasRefutadas,
    premissas,
    modo: premissas?.modo ?? null,
    lacunas: achados,
    sintese,
    proximosPassos: sintese.proximosPassos,
    decisoes: decisoesDaWave(dominios, achados, taxonomia, premissas ? Math.min(4, premissas.limite) : 4),
    carregar: leituraDaWave(dominios, taxonomia, janela, { achados, semLeitura }),
    entrega: achados.length ? 'cada gap restante resolvido ou registrado com o motivo' : 'polimento: uma ousadia a mais e um enfeite a menos em cada página',
    metas: metasPorArea.map(linhaMeta),
    metasPorArea,
    comparacao: compareDiagnoses(inicial, atual),
    referencias: comparacao,
  };
  if (limpeza) w = cleanupWave(w);
  if (atual.analiseContextual && !limpeza) w = decisionWave(w, atual.dadosDecisao);
  w = { ...w, carregar: fecharLeitura(w.carregar, { janela, semLeitura, taxonomia }) };
  return { ...w, prompt: wavePrompt(w, { url: atual.url, repo, diag: atual, mapa }) };
}

const host = (u) => { try { return new URL(u).hostname; } catch { return u; } };

export function evolutionToMarkdown(p) {
  const refs = p.comparacao?.referencias ?? [];
  return [
    `# Plano de evolução: ${p.url}`,
    '',
    `Nota inicial ${p.pontuacaoInicial}${p.confianca != null ? ` (confiança da medida ${virgula(p.confianca)})` : ''} · perfil ${p.perfil} · ciclo de cada wave: ${p.ciclo.join(' > ')}`,
    '',
    ...(p.premissas?.length ? [
      '## Premissas das waves',
      '',
      `Modo pela confiança da medida e pelo déficit até as metas; aposta em pontos da nota geral pela fórmula do diagnóstico; ruído medido: ${p.ruido.geral} ponto(s) na nota geral, ${Object.entries(p.ruido.porArea ?? {}).map(([k, v]) => `${AREAS[k]?.titulo ?? k} ${v}`).join(', ')} e ${p.ruido.area} nas demais áreas.`,
      '',
      '| Wave | Modo | Confiança | Déficit até a meta | Aposta na nota geral | Ganho fora da wave | Não deixar cair |',
      '|---|---|---|---|---|---|---|',
      ...p.premissas.map((x) => `| ${x.wave} | ${x.modo} | ${virgula(x.confianca)} | ${x.deficit == null ? 'não medido' : virgula(x.deficit)} | +${virgula(x.ganhoGeral)} | ${x.foraDaWave.map((f) => `${f.titulo} +${f.ganho}`).join(', ') || '-'} | ${x.guardas.map((g) => AREAS[g]?.titulo ?? g).join(', ') || '-'} |`),
      '',
    ] : []),
    '## Lacunas',
    '',
    ...p.lacunas.porWave.map((w) => `- Wave ${w.wave} (${w.titulo}): ${w.lacunas} lacuna(s), ${w.graves} grave(s)${w.causas.length ? ` · causas: ${w.causas.join(', ')}` : ''}`),
    ...(p.lacunas.repositorio.length ? [`- Repositório: ${p.lacunas.repositorio.length} lacuna(s) do mapa (${p.lacunas.repositorio.slice(0, 3).join('; ')}${p.lacunas.repositorio.length > 3 ? '; e mais' : ''})`] : []),
    '',
    '## Próximos passos recomendados',
    '',
    ...p.proximosPassos.map((s) => `${s.wave}. Wave ${s.wave} (${s.titulo}): ${s.passo ?? 'aprofundar a ousadia das decisões'}${s.funcao ? ` — \`${s.funcao}\`` : ''}`),
    '6. Rodada final: novo diagnóstico gera a wave 6 só com o que sobrou',
    '',
    ...(refs.length ? [
      '## Você e as referências',
      '',
      `| Área | Você | ${refs.map((r) => host(r.url)).join(' | ')} | Meta |`,
      `|---|---|${refs.map(() => '---').join('|')}|---|`,
      ...Object.keys(AREAS).map((k) => `| ${AREAS[k].titulo} | ${p.waves.flatMap((w) => w.metasPorArea).find((m) => m.area === k)?.nota ?? '-'} | ${refs.map((r) => r.areas[k] ?? '-').join(' | ')} | ${p.metas[k]} |`),
      '',
    ] : []),
    '| Wave | Etapa | Gaps | Decisões | Leitura |',
    '|---|---|---|---|---|',
    ...p.waves.map((w) => `| ${w.wave} | ${w.titulo} | ${w.achados.length} | ${w.decisoes.length} | ${w.carregar.tokens.toLocaleString('pt-BR')} tokens |`),
    `| 6 | Rodada final | gerada pelo novo diagnóstico | | |`,
    '',
    ...p.waves.flatMap((w) => [w.prompt, '---', '']),
  ].join('\n');
}
