// Evolution from a link: diagnoses a page or portal captured in the browser (src/adaptadores/site.mjs),
// scores ten areas, profiles the site and builds the fixed plan of five sequential, incremental waves
// for vibecoding (Codex or Claude Code), plus a final round that covers the gaps left after review.
// Pure: no browser, no network. Every number here is a target to push the site toward more power.
import { auditRenderedExuberance } from './algoritmos/qualidade/tela.mjs';
import { loadTaxonomy, RAIZ } from './taxonomia.mjs';
import { tokensOf } from './waves.mjs';
import { conversionAudit } from './algoritmos/layout/conversao.mjs';

const media = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);
const desvio = (xs) => { const m = media(xs); return Math.sqrt(media(xs.map((x) => (x - m) ** 2))); };
const limitar = (x) => Math.max(0, Math.min(100, Math.round(x)));
const FONTES_DE_SISTEMA = /^(-apple-system|system-ui|arial|helvetica|segoe ui|roboto|sans-serif|serif|times new roman|blinkmacsystemfont|ui-sans-serif)$/i;

export const AREAS = {
  identidade: { titulo: 'Identidade e cor', dominio: 'fundamentos', wave: 1 },
  tipografia: { titulo: 'Tipografia e escala', dominio: 'fundamentos', wave: 1 },
  consistencia: { titulo: 'Consistência entre páginas', dominio: 'direcao', wave: 1 },
  layout: { titulo: 'Layout e grade', dominio: 'layout', wave: 2 },
  fluxos: { titulo: 'Navegação e fluxos', dominio: 'layout', wave: 2 },
  conversao: { titulo: 'Conversão e comunicação', dominio: 'layout', wave: 2 },
  dados: { titulo: 'Dados, gráficos e painéis', dominio: 'dados', wave: 3 },
  movimento: { titulo: 'Animações e movimento', dominio: 'fundamentos', wave: 4 },
  profundidade: { titulo: 'Profundidade e imersão', dominio: 'imersivo', wave: 4 },
  cssModerno: { titulo: 'CSS e plataforma modernos', dominio: 'codigo', wave: 5 },
  desempenho: { titulo: 'Desempenho percebido', dominio: 'qualidade', wave: 5 },
};

// Site profile decides what the third wave deepens: data, explanatory formats or media.
export function profileSite(paginas) {
  const ins = paginas.map((p) => p.inspecao).filter(Boolean);
  const soma = (f) => ins.reduce((s, i) => s + (f(i) || 0), 0);
  const numeros = media(paginas.flatMap((p) => p.telas.map((t) => t.metricas?.numerosVisiveis ?? 0)));
  const sinais = {
    painel: soma((i) => i.estrutura.linhasDeTabela) / 20 + soma((i) => i.dados.canvas + i.dados.svgsGrafico) + numeros / 40,
    aplicativo: soma((i) => i.estrutura.campos) / 6 + soma((i) => i.estrutura.formularios),
    portal: paginas.length + soma((i) => i.estrutura.secoes) / 10 + soma((i) => i.estrutura.links) / 150,
    landing: (paginas.length <= 2 ? 3 : 0) + soma((i) => i.estrutura.botoes) / 15 + soma((i) => i.estrutura.videos + i.estrutura.imagens / 10),
  };
  const perfil = Object.entries(sinais).sort((a, b) => b[1] - a[1])[0][0];
  return { perfil, sinais: Object.fromEntries(Object.entries(sinais).map(([k, v]) => [k, Number(v.toFixed(1))])) };
}

const achado = (area, severidade, gap, recomendacao, funcoes = []) => ({ area, dominio: AREAS[area].dominio, wave: AREAS[area].wave, severidade, gap, recomendacao, funcoes });

// Full diagnosis of a captured site: per-area score, findings with severity and the function that
// answers each one, rendered score per page and width, stack and profile.
export function diagnoseSite(captura) {
  const paginas = captura.paginas.filter((p) => p.inspecao);
  const telas = paginas.flatMap((p) => p.telas.map((t) => ({ url: p.url, ...auditRenderedExuberance(t.metricas ?? {}), metricas: t.metricas ?? {} })));
  const desktop = telas.filter((t) => t.largura >= 1000);
  const celular = telas.filter((t) => t.largura < 600);
  const ins = paginas.map((p) => p.inspecao);
  const eixo = (k, lista = telas) => media(lista.map((t) => t.eixos?.[k] ?? 0));
  const qualquer = (f) => ins.some(f);
  const total = (f) => ins.reduce((s, i) => s + (f(i) || 0), 0);
  const achados = [];
  const notas = {};

  // 1. Identity and color
  const cor = eixo('cor');
  notas.identidade = limitar(cor * 80 + (qualquer((i) => i.cssModerno.oklch) ? 10 : 0) + (qualquer((i) => i.cssModerno.colorMix) ? 10 : 0));
  if (cor < 0.5) achados.push(achado('identidade', 3, `pouca cor viva na tela (eixo ${cor.toFixed(2)} de 1)`, 'paleta no limite do gamut em oklch, acentos em 25% da área visível, gradiente em malha no herói', ['vividPalette', 'designTokensToTheme']));
  if (!qualquer((i) => i.cssModerno.oklch)) achados.push(achado('identidade', 2, 'cores fora de oklch', 'tokens de cor em oklch com display-p3 e color-mix para variações', ['vividPalette', 'designTokensToTheme']));

  // 2. Typography
  const h1 = media(ins.map((i) => i.tipografia.h1Px ?? 0));
  const familias = [...new Set(ins.flatMap((i) => i.tipografia.familias))];
  const soSistema = familias.length > 0 && familias.every((f) => FONTES_DE_SISTEMA.test(f) || /mono/i.test(f));
  notas.tipografia = limitar(Math.min(1, h1 / 120) * 60 + eixo('escala') * 25 + (soSistema ? 0 : 15));
  if (h1 < 96) achados.push(achado('tipografia', h1 < 60 ? 3 : 2, `título principal de ${Math.round(h1)} px`, 'escala display com herói de 120 a 168 px no desktop e tracking negativo', ['displayScale', 'textFitHero']));
  if (soSistema) achados.push(achado('tipografia', 2, `só fontes de sistema (${familias.slice(0, 3).join(', ')})`, 'fonte variável de marca para títulos, com eixo de peso animável', ['displayScale']));
  if (!qualquer((i) => i.cssModerno.textWrap)) achados.push(achado('tipografia', 1, 'títulos sem text-wrap balance', 'text-wrap: balance nos títulos e pretty nos parágrafos', ['progressiveCss']));

  // 3. Consistency across pages
  const variacaoH1 = desvio(ins.map((i) => i.tipografia.h1Px ?? 0));
  const variacaoNota = desvio(desktop.map((t) => t.pontuacao));
  notas.consistencia = paginas.length < 2 ? 70 : limitar(100 - variacaoH1 * 2 - variacaoNota * 2 - Math.max(0, familias.length - 4) * 8);
  if (paginas.length > 1 && (variacaoH1 > 12 || variacaoNota > 15)) achados.push(achado('consistencia', 2, `páginas com escalas e potência diferentes (desvio de ${Math.round(variacaoH1)} px no título e ${Math.round(variacaoNota)} pontos na tela)`, 'um só sistema de tokens e uma direção de arte em três decisões aplicada a todas as páginas', ['DECISOES_DIRECAO', 'designTokensToTheme']));

  // 4. Layout
  const overflow = celular.filter((t) => t.metricas.overflowHorizontal).length;
  const gradeModerna = ['container', 'subgrid', 'has'].filter((k) => qualquer((i) => i.cssModerno[k])).length;
  notas.layout = limitar(55 + gradeModerna * 10 + eixo('profundidade') * 15 - overflow * 15);
  if (overflow) achados.push(achado('layout', 3, `rolagem horizontal em ${overflow} página(s) no celular`, 'grade pelo contêiner e mídia com max-inline-size: 100%', ['bentoLayout']));
  if (gradeModerna < 2) achados.push(achado('layout', 2, 'grade sem container queries ou subgrid', 'bento de 12 colunas no painel e cartões que se adaptam ao contêiner', ['bentoLayout']));

  // 5. Navigation and flows
  const navLinks = Math.max(0, ...ins.map((i) => i.navLinks?.length ?? 0));
  const viewTransition = qualquer((i) => i.cssModerno.viewTransition);
  notas.fluxos = limitar(60 + (viewTransition ? 15 : 0) + (qualquer((i) => i.estrutura.headerFixo) ? 10 : 0) - (navLinks > 12 ? 15 : 0) + Math.min(15, total((i) => i.estrutura.botoes) / 10));
  if (navLinks > 12) achados.push(achado('fluxos', 2, `${navLinks} destinos na navegação`, 'navegação por forma certa para o volume (mega menu ou paleta de comandos com estado na URL)', ['navForm', 'commandSearch']));
  if (!viewTransition) achados.push(achado('fluxos', 2, 'troca de página sem transição', 'View Transitions entre páginas e entre estados do mesmo fluxo', ['progressiveCss']));
  if (total((i) => i.estrutura.botoes) > 0) achados.push(achado('fluxos', 1, 'botões e chamadas sem hierarquia medida', 'oito níveis de hierarquia, dez estados e rótulo com verbo e objeto', ['buttonElement']));

  // 5b. Conversion and communication (landing anatomy, CTAs, proof, speed as the audit sees it)
  const conv = ins.map((i) => conversionAudit(i));
  notas.conversao = limitar(media(conv.map((c) => c.pontuacao)));
  const sugConv = [...new Set(conv.flatMap((c) => c.sugestoes.map((x) => (typeof x === 'string' ? x : x.sugestao ?? x.mensagem ?? JSON.stringify(x)))))];
  const eixosFracos = [...new Set(conv.flatMap((c) => Object.entries(c.eixos).filter(([, e]) => !e.semDados && e.pontos < 60).map(([k]) => k)))];
  if (eixosFracos.length) achados.push(achado('conversao', 2, `conversão fraca em ${eixosFracos.join(', ')}`, sugConv.slice(0, 3).join('; ') || 'anatomia da landing, CTAs posicionados e prova social', ['landingAnatomy', 'ctaPlan', 'socialProofPlan']));
  achados.push(achado('conversao', 1, 'texto da tela sem auditoria de escrita', 'título com a promessa, botão com verbo e objeto, número amarrado; passar por auditCopy e headlineVariants', ['writingBrief', 'headlineVariants', 'ctaLabel']));
  if (!qualquer((i) => i.estrutura.formularios > 0 || i.estrutura.botoes > 3)) achados.push(achado('conversao', 2, 'nenhum caminho claro de conversão', 'CTA primário repetido, formulário curto ou WhatsApp e página de agradecimento', ['ctaPlan', 'formPlan', 'postConversion']));

  // 6. Data, charts and dashboards
  const numeros = media(telas.map((t) => t.metricas.numerosVisiveis ?? 0));
  const graficos = total((i) => i.dados.canvas + i.dados.svgsGrafico);
  const linhas = Math.max(0, ...ins.map((i) => i.estrutura.linhasDeTabela));
  notas.dados = limitar(40 + Math.min(30, graficos * 6) + eixo('densidade') * 20 + (qualquer((i) => i.stack.includes('echarts') || i.stack.includes('d3')) ? 10 : 0));
  if (numeros > 15 && graficos < 2) achados.push(achado('dados', 3, `${Math.round(numeros)} números por tela e ${graficos} gráfico(s)`, 'gráfico pela pergunta de quem lê, KPI com denominador e sparkline, tema ECharts da paleta', ['chartForQuestion', 'echartsTheme']));
  if (linhas > 50) achados.push(achado('dados', 2, `tabela com até ${linhas} linhas`, 'estratégia pela quantidade de linhas (virtualização, filtro e coluna fixa)', ['tableStrategy']));
  if (graficos === 0) achados.push(achado('dados', 1, 'nenhum gráfico no site', 'ao menos um painel denso com small multiples ou um número-herói animado', ['chartForQuestion', 'bentoLayout']));

  // 7. Motion
  const mov = eixo('movimento');
  const scroll = qualquer((i) => i.cssModerno.scrollTimeline);
  notas.movimento = limitar(mov * 55 + (scroll ? 20 : 0) + (qualquer((i) => i.stack.includes('gsap')) ? 10 : 0) + Math.min(15, total((i) => i.movimento.keyframes)));
  if (mov < 0.5) achados.push(achado('movimento', 2, `pouco movimento em curso (eixo ${mov.toFixed(2)})`, 'assinatura com mola via linear(), entrada escalonada e número que conta', ['springEasing', 'staggerCss']));
  if (!scroll) achados.push(achado('movimento', 2, 'nenhuma animação guiada pela rolagem', 'revelação e parallax com animation-timeline: view()', ['scrollRevealCss']));

  // 8. Depth and immersion
  const prof = eixo('profundidade');
  const rico = eixo('render-rico');
  notas.profundidade = limitar(prof * 50 + rico * 40 + (qualquer((i) => i.stack.includes('three')) ? 10 : 0));
  if (prof < 0.5) achados.push(achado('profundidade', 2, 'tela chapada', 'sombra colorida, vidro com backdrop-filter e camadas com perspectiva', ['vividPalette']));
  if (rico < 0.5) achados.push(achado('profundidade', 1, 'sem canvas nem WebGL', 'uma cena leve no herói com tier e orçamento de quadro, carregada sob demanda', ['canvasTier', 'chooseRenderBackend']));

  // 9. Modern CSS and platform
  const recursos = ins[0] ? Object.keys(ins[0].cssModerno) : [];
  const usados = recursos.filter((k) => qualquer((i) => i.cssModerno[k]));
  notas.cssModerno = limitar((usados.length / Math.max(1, recursos.length)) * 100);
  const faltam = recursos.filter((k) => !usados.includes(k));
  if (faltam.length) achados.push(achado('cssModerno', faltam.length > 6 ? 2 : 1, `recursos de CSS ausentes: ${faltam.join(', ')}`, 'adotar pelo selo Baseline, cada um com bloco @supports e reserva', ['platformAdoption', 'progressiveCss', 'baselinePolicy']));

  // 10. Perceived speed
  const lcp = media(ins.map((i) => i.desempenho.lcpMs).filter(Boolean));
  const cls = Math.max(0, ...ins.map((i) => i.desempenho.cls ?? 0));
  const js = Math.max(0, ...ins.map((i) => i.desempenho.bytesJs ?? 0));
  const imgs = total((i) => i.estrutura.imagens);
  const modernas = imgs ? total((i) => i.estrutura.imagensModernas) / imgs : 1;
  const fps = media(telas.map((t) => t.metricas.fps).filter(Boolean));
  notas.desempenho = limitar(100 - (lcp > 2500 ? Math.min(30, (lcp - 2500) / 100) : 0) - (cls > 0.1 ? 20 : 0) - (js > 400000 ? 15 : 0) - (modernas < 0.6 ? 15 : 0) - (fps && fps < 50 ? 15 : 0));
  if (lcp > 2500) achados.push(achado('desempenho', 2, `maior conteúdo aparece em ${Math.round(lcp)} ms`, 'herói com imagem prioritária em AVIF e o pesado carregado sob demanda', []));
  if (js > 400000) achados.push(achado('desempenho', 2, `${Math.round(js / 1024)} KB de JavaScript`, 'dividir por rota e carregar biblioteca pesada (3D, gráfico) só onde aparece', ['leakAudit']));
  if (modernas < 0.6) achados.push(achado('desempenho', 1, `${Math.round(modernas * 100)}% das imagens em WebP ou AVIF`, 'imagens em AVIF ou WebP no tamanho exibido', []));
  if (cls > 0.1) achados.push(achado('desempenho', 2, `deslocamento de layout de ${cls}`, 'reservar espaço de mídia e fontes com size-adjust', []));

  const PESOS = { identidade: 13, tipografia: 11, consistencia: 5, layout: 11, fluxos: 9, conversao: 10, dados: 11, movimento: 11, profundidade: 9, cssModerno: 5, desempenho: 5 };
  const pontuacao = limitar(Object.entries(PESOS).reduce((s, [k, w]) => s + notas[k] * w, 0) / 100);
  return {
    url: captura.url,
    data: captura.data,
    paginas: paginas.map((p) => p.url),
    stack: [...new Set(ins.flatMap((i) => i.stack))],
    ...profileSite(paginas),
    pontuacao,
    areas: Object.fromEntries(Object.keys(AREAS).map((k) => [k, { titulo: AREAS[k].titulo, nota: notas[k], wave: AREAS[k].wave }])),
    telas: telas.map((t) => ({ url: t.url, largura: t.largura, pontuacao: t.pontuacao, nivel: t.nivel })),
    achados: achados.sort((a, b) => b.severidade - a.severidade),
  };
}

const WAVES = [
  { n: 1, titulo: 'Fundação visual: direção, cor e tipografia', dominios: ['direcao', 'fundamentos'], areas: ['identidade', 'tipografia', 'consistencia'], entrega: 'direção de arte em três decisões, tokens em oklch, escala display e fonte de marca aplicados ao site inteiro' },
  { n: 2, titulo: 'Estrutura, navegação, fluxos e conversão', dominios: ['layout', 'direcao'], areas: ['layout', 'fluxos', 'conversao'], entrega: 'grade nova, navegação pela forma certa, anatomia de conversão com CTAs, prova e texto de tela reescrito, transições entre páginas' },
  { n: 3, titulo: 'Dados, gráficos e conteúdo visual', dominios: ['dados'], areas: ['dados'], entrega: 'painéis, gráficos e formatos visuais densos com o tema da paleta' },
  { n: 4, titulo: 'Movimento e profundidade', dominios: ['fundamentos', 'imersivo'], areas: ['movimento', 'profundidade'], entrega: 'assinatura de movimento, rolagem animada, camadas e uma cena no herói' },
  { n: 5, titulo: 'Código moderno, desempenho e acabamento', dominios: ['codigo', 'qualidade'], areas: ['cssModerno', 'desempenho'], entrega: 'CSS e plataforma de 2026 com reserva, carregamento sob demanda, auditoria da tela e publicação' },
];

const TERCEIRA = { painel: ['dados'], aplicativo: ['dados', 'layout'], portal: ['dados', 'diagramas'], landing: ['dados', 'midia'] };
const META = 80;

// Decisions of a wave: functions named by the findings first, then the domain's own, up to `limite`.
function decisoesDaWave(dominios, achados, taxonomia, limite) {
  const todas = dominios.flatMap((d) => taxonomia.dominios[d].decisoes.map((x) => ({ ...x, dominio: d })));
  const pedidas = new Set(achados.flatMap((a) => a.funcoes));
  const primeiro = todas.filter((x) => pedidas.has(x.funcao));
  const resto = todas.filter((x) => !pedidas.has(x.funcao));
  return [...primeiro, ...resto].slice(0, Math.max(limite, primeiro.length)).map((x) => ({ dominio: x.dominio, decisao: x.decisao, funcao: x.funcao ?? null, cli: x.cli ? `node src/cli.mjs ${x.cli}` : null }));
}

function leituraDaWave(dominios, taxonomia, janela) {
  const ler = [...new Set(dominios.flatMap((d) => [`skills/${taxonomia.dominios[d].skill}/SKILL.md`, ...taxonomia.dominios[d].orientacoes.filter((o) => o.papel === 'principal').map((o) => o.arquivo)]))];
  const escolhidos = [];
  let tokens = 0;
  for (const a of ler) {
    const t = tokensOf(a);
    if (tokens + t > janela && escolhidos.length) continue;
    escolhidos.push(a);
    tokens += t;
  }
  return { ler: escolhidos, tokens };
}

// Vibecoding prompt for one wave, ready for Codex or Claude Code.
export function wavePrompt(w, { url, repo, diag, frontend2027 = RAIZ }) {
  const linhas = [
    `# Wave ${w.wave} de ${w.final ? 'fechamento' : '5'}: ${w.titulo}`,
    '',
    `Site: ${url}${repo ? ` · código em ${repo}` : ''}`,
    `Missão: exuberância e profundidade tecnológica em visual, layout e design. Na dúvida entre conter e ousar, ouse. Texto visível em português do Brasil com acentuação completa: conclusão na frente, título com a promessa em até 12 palavras, número amarrado a base e comparação, botão com verbo e objeto, sem adjetivo vazio (passe o texto por auditCopy).`,
    `Biblioteca de decisões: ${frontend2027} (rode os comandos de lá com node src/cli.mjs; importe funções de src/algoritmos/index.mjs).`,
    '',
    w.wave > 1 ? `Antes de começar, leia RESUMO-WAVE-${w.wave - 1}.md na raiz do projeto: preserve o que as waves anteriores entregaram e construa por cima.` : `Estado de partida: nota geral ${diag.pontuacao} de 100, perfil ${diag.perfil}, stack ${diag.stack.join(', ') || 'não detectada'}. Respeite a stack que existe.`,
    '',
    '## O que corrigir, do mais grave ao mais leve',
    '',
    ...(w.achados.length ? w.achados.map((a) => `- [${'!'.repeat(a.severidade)}] ${a.gap}: ${a.recomendacao}${a.funcoes.length ? ` (${a.funcoes.map((f) => `\`${f}\``).join(', ')})` : ''}`) : ['- Nenhum gap grave nesta etapa: aprofunde a ousadia das decisões abaixo.']),
    '',
    '## Decisões, em ordem',
    '',
    ...w.decisoes.map((d, i) => `${i + 1}. ${d.decisao}${d.funcao ? ` — \`${d.funcao}\`` : ''}${d.cli ? ` — \`${d.cli}\`` : ''}`),
    '',
    `## Leia só isto (cerca de ${w.carregar.tokens.toLocaleString('pt-BR')} tokens)`,
    '',
    ...w.carregar.ler.map((a) => `- ${frontend2027.replace(/[\\/]$/, '')}/${a}`),
    '',
    '## Entrega e metas',
    '',
    `- Entrega: ${w.entrega}.`,
    ...w.metas.map((m) => `- ${m}`),
    `- Rode o build do projeto e corrija o que quebrar. Mude o código de verdade em todas as páginas afetadas, não só na primeira.`,
    `- Ao terminar, grave RESUMO-WAVE-${w.wave}.md (até 10 linhas: decisões, valores escolhidos, arquivos tocados) e faça um commit com a mensagem "wave ${w.wave}: ${w.titulo}".`,
  ];
  return linhas.join('\n') + '\n';
}

// The fixed plan: five sequential, incremental waves chosen from the diagnosis.
export function planEvolution(diag, { repo = null, janela = 28000, limite = 7, taxonomia = loadTaxonomy() } = {}) {
  const waves = WAVES.map((base) => {
    const dominios = base.n === 3 ? TERCEIRA[diag.perfil] ?? ['dados'] : base.dominios;
    const achados = diag.achados.filter((a) => base.areas.includes(a.area) || (base.n === 3 && dominios.includes(a.dominio) && a.wave === 3));
    const metas = base.areas.map((a) => `${AREAS[a].titulo}: de ${diag.areas[a].nota} para ${Math.max(META, diag.areas[a].nota + 10)} ou mais`);
    const w = {
      wave: base.n,
      titulo: base.n === 3 && diag.perfil !== 'painel' ? `${base.titulo} (perfil ${diag.perfil})` : base.titulo,
      dominios,
      areas: base.areas,
      achados,
      decisoes: decisoesDaWave(dominios, achados, taxonomia, limite),
      carregar: leituraDaWave(dominios, taxonomia, janela),
      entrega: base.entrega,
      metas,
      foco: achados.reduce((s, a) => s + a.severidade, 0),
    };
    return { ...w, prompt: wavePrompt(w, { url: diag.url, repo, diag }) };
  });
  return {
    url: diag.url,
    perfil: diag.perfil,
    pontuacaoInicial: diag.pontuacao,
    waves,
    ciclo: ['implementar (agente)', 'build', 'publicar', 'diagnosticar de novo', 'comparar e gravar o resumo'],
    rodadaFinal: 'depois da wave 5, um novo diagnóstico gera a wave 6 só com os gaps que sobraram',
  };
}

// Before/after comparison per area, used in the review step of every wave.
export function compareDiagnoses(antes, depois) {
  const areas = Object.keys(AREAS).map((k) => ({ area: k, titulo: AREAS[k].titulo, antes: antes.areas[k].nota, depois: depois.areas[k].nota, delta: depois.areas[k].nota - antes.areas[k].nota }));
  const chave = (a) => `${a.area}:${a.gap.replace(/\d+([.,]\d+)?/g, '#')}`;
  const anteriores = new Set(antes.achados.map(chave));
  return {
    antes: antes.pontuacao,
    depois: depois.pontuacao,
    delta: depois.pontuacao - antes.pontuacao,
    areas,
    resolvidos: antes.achados.filter((a) => !depois.achados.some((b) => chave(b) === chave(a))).map((a) => a.gap),
    novos: depois.achados.filter((a) => !anteriores.has(chave(a))).map((a) => a.gap),
  };
}

// Final round: whatever is still below the target after wave 5 becomes wave 6.
export function finalRound(inicial, atual, { repo = null, janela = 28000, taxonomia = loadTaxonomy() } = {}) {
  const abaixo = Object.entries(atual.areas).filter(([, a]) => a.nota < META).map(([k]) => k);
  const achados = atual.achados.filter((a) => abaixo.includes(a.area) || a.severidade >= 2);
  const dominios = [...new Set(achados.map((a) => a.dominio))];
  if (!dominios.includes('qualidade')) dominios.push('qualidade');
  const w = {
    wave: 6,
    final: true,
    titulo: 'Rodada final: os gaps que sobraram',
    dominios,
    areas: abaixo,
    achados,
    decisoes: decisoesDaWave(dominios, achados, taxonomia, 4),
    carregar: leituraDaWave(dominios, taxonomia, janela),
    entrega: achados.length ? 'cada gap restante resolvido ou registrado com o motivo' : 'polimento: uma ousadia a mais e um enfeite a menos em cada página',
    metas: abaixo.map((a) => `${AREAS[a].titulo}: de ${atual.areas[a].nota} para ${META} ou mais`),
    comparacao: compareDiagnoses(inicial, atual),
  };
  return { ...w, prompt: wavePrompt(w, { url: atual.url, repo, diag: atual }) };
}

export function diagnosisToMarkdown(d) {
  const linhas = [
    `# Diagnóstico: ${d.url}`,
    '',
    `Nota geral **${d.pontuacao} de 100** · perfil ${d.perfil} · ${d.paginas.length} página(s) · stack ${d.stack.join(', ') || 'não detectada'}`,
    '',
    '| Área | Nota | Wave |',
    '|---|---|---|',
    ...Object.values(d.areas).map((a) => `| ${a.titulo} | ${a.nota} | ${a.wave} |`),
    '',
    '## Gaps, do mais grave ao mais leve',
    '',
    ...d.achados.map((a) => `- [${'!'.repeat(a.severidade)}] **${AREAS[a.area].titulo}:** ${a.gap}. ${a.recomendacao}.`),
    '',
    '## Telas',
    '',
    ...d.telas.map((t) => `- ${t.url} em ${t.largura} px: ${t.pontuacao} (${t.nivel})`),
  ];
  return linhas.join('\n') + '\n';
}

export function evolutionToMarkdown(p) {
  return [
    `# Plano de evolução: ${p.url}`,
    '',
    `Nota inicial ${p.pontuacaoInicial} · perfil ${p.perfil} · ciclo de cada wave: ${p.ciclo.join(' > ')}`,
    '',
    '| Wave | Etapa | Gaps | Decisões | Leitura |',
    '|---|---|---|---|---|',
    ...p.waves.map((w) => `| ${w.wave} | ${w.titulo} | ${w.achados.length} | ${w.decisoes.length} | ${w.carregar.tokens.toLocaleString('pt-BR')} tokens |`),
    `| 6 | Rodada final | gerada pelo novo diagnóstico | | |`,
    '',
    ...p.waves.flatMap((w) => [w.prompt, '---', '']),
  ].join('\n');
}
