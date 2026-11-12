// A visual element in every section (owner's rule, 12/11/2026): flows, charts, icon sets, dense
// dashboards, diagrams, timelines and comparisons. The type comes from what the section says (numbers,
// steps, layers, dates, before and after, lists); consecutive sections vary the type; the hero gets a
// chart or a scene. Each entry names the repository function that draws it, so the plan is executable.
import { chartForQuestion } from './graficos.mjs';
import { chooseVisualFormat } from '../diagramas/formatos.mjs';

export const TIPOS_VISUAIS = {
  'painel-denso': { nome: 'Painel denso', faz: 'KPIs com denominador, sparkline e duas comparações numa grade bento', funcoes: ['bentoLayout', 'bentoHtml', 'chartForQuestion', 'echartsTheme'], tecnica: 'SVG ou canvas; ECharts quando passa de 1.000 pontos (renderTechnique)', peso: 'até 8 KB em SVG; ECharts sob demanda' },
  grafico: { nome: 'Gráfico', faz: 'a forma que responde à pergunta do leitor (linha, barras ordenadas, small multiples, área empilhada)', funcoes: ['chartForQuestion', 'renderTechnique', 'categoricalSeries'], tecnica: 'SVG inline com o tema da paleta', peso: '2 a 20 KB' },
  fluxo: { nome: 'Fluxo', faz: 'passos numerados com setas, do início ao resultado; empilha no celular', funcoes: ['chooseVisualFormat', 'buildVisualPrompt'], tecnica: 'SVG ou HTML com grid e setas em CSS; Mermaid ou D2 quando é diagrama técnico', peso: '2 a 15 KB' },
  diagrama: { nome: 'Diagrama', faz: 'camadas, arquitetura ou blueprint: o que fica em cima de quê e o que fala com o quê', funcoes: ['chooseVisualFormat', 'buildVisualPrompt'], tecnica: 'SVG (camadas, blueprint, árvore); React Flow quando interativo', peso: '3 a 20 KB' },
  'linha-do-tempo': { nome: 'Linha do tempo', faz: 'datas ou versões num eixo, com o marco atual em destaque', funcoes: ['chooseVisualFormat'], tecnica: 'SVG horizontal no desktop, vertical no celular', peso: '2 a 10 KB' },
  comparacao: { nome: 'Comparação', faz: 'antes e depois lado a lado, barras pareadas ou tabela visual com a faixa de referência', funcoes: ['chartForQuestion', 'compareWithReferences'], tecnica: 'barras agrupadas ou slope chart em SVG', peso: '2 a 12 KB' },
  icones: { nome: 'Grade de ícones', faz: 'cada item da lista com um ícone que explica, traço pelo tamanho, num sprite', funcoes: ['iconDelivery', 'strokeForSize', 'iconLabel'], tecnica: 'sprite SVG (Lucide, Phosphor ou Tabler) com <use>', peso: 'menos de 1 KB por ícone no sprite' },
  cena: { nome: 'Cena', faz: 'canvas ou WebGL que mostra a coisa funcionando (assinatura do herói)', funcoes: ['signaturePlan', 'canvasTier', 'chooseRenderBackend'], tecnica: 'canvas 2D ou WebGL sob orçamento de quadro', peso: '3 a 600 KB' },
};

// Signals in Portuguese text, accents removed before matching.
const sem = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const SINAIS = [
  { tipo: 'comparacao', re: /\b(antes e depois|antes|depois da|versao [0-9]|v1|v2|comparad|contra|versus|x vs|subiu|caiu|melhorou|piorou)\b/g, peso: 1.2 },
  { tipo: 'fluxo', re: /\b(passo|passos|etapa|etapas|fluxo|em seguida|depois|primeiro|segundo|terceiro|por fim|sequencia|ciclo|pipeline|wave|waves|roda|executa)\b|->|→/g, peso: 1 },
  { tipo: 'diagrama', re: /\b(camada|camadas|arquitetura|estrutura|modulo|modulos|dominio|dominios|taxonomia|componente|componentes|stack|hierarquia)\b/g, peso: 1 },
  { tipo: 'linha-do-tempo', re: /\b(20[0-9]{2}|janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|historico|cronologia|marco)\b|\b[0-3]?[0-9]\/[01]?[0-9]\b/g, peso: 0.8 },
  { tipo: 'grafico', re: /\b(evolu|tendencia|cresc|queda|distribui|proporcao|participacao|media|mediana|faixa|ranking)\w*/g, peso: 1 },
];

// The type for one section: { titulo, texto, itens (list length), numeros (count of figures) }.
export function visualForSection({ titulo = '', texto = '', itens = 0, numeros = null, heroi = false } = {}) {
  const t = sem(`${titulo} ${texto}`);
  const nNumeros = numeros ?? (t.match(/\b\d[\d.,]*\s*(%|px|kb|mb|ms|s|mil|h)?\b/g) ?? []).length;
  const pontos = Object.fromEntries(Object.keys(TIPOS_VISUAIS).map((k) => [k, 0]));
  for (const s of SINAIS) pontos[s.tipo] += (t.match(s.re) ?? []).length * s.peso;
  if (nNumeros >= 6) pontos['painel-denso'] += nNumeros / 2;
  else if (nNumeros >= 3) pontos.grafico += nNumeros;
  if (itens >= 3) pontos.icones += itens * 0.8;
  if (heroi) { pontos.grafico += 2; pontos.cena += 3; }
  const ranking = Object.entries(pontos).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const tipo = ranking[0]?.[0] ?? (itens >= 2 ? 'icones' : 'fluxo');
  return { tipo, alternativas: ranking.slice(1, 3).map(([k]) => k), pontos: Object.fromEntries(ranking), numeros: nNumeros };
}

// One visual per section, varied: when the best type repeats the previous section's, the runner-up
// takes its place. Dashboards and reading pages get at least one dense panel. Returns lines for the
// wave prompt and the coverage target (every section).
export function visualPlan({ secoes = [], perfil = 'portal', ousadia = 2 } = {}) {
  const lista = secoes.map((s, i) => (typeof s === 'string' ? { id: s, titulo: s } : { id: s.id ?? `secao-${i + 1}`, ...s }));
  const plano = [];
  for (const [i, s] of lista.entries()) {
    const r = visualForSection({ ...s, heroi: s.heroi ?? i === 0 });
    let tipo = r.tipo;
    const anterior = plano[i - 1]?.tipo;
    if (tipo === anterior) tipo = r.alternativas.find((a) => a !== anterior) ?? (tipo === 'icones' ? 'fluxo' : 'icones');
    const t = TIPOS_VISUAIS[tipo];
    const detalhe = tipo === 'grafico' || tipo === 'comparacao' ? chartForQuestion(`${s.titulo ?? ''} ${s.texto ?? ''}`).forma
      : ['fluxo', 'diagrama', 'linha-do-tempo'].includes(tipo) ? chooseVisualFormat(`${s.titulo ?? ''} ${s.texto ?? ''} ${tipo === 'linha-do-tempo' ? 'linha do tempo' : tipo}`).formato : null;
    plano.push({ secao: s.id, tipo, nome: t.nome, detalhe, funcoes: t.funcoes, tecnica: t.tecnica, motivo: Object.keys(r.pontos).length ? `sinais: ${Object.entries(r.pontos).map(([k, v]) => `${k} ${Number(v.toFixed(1))}`).join(', ')}` : 'sem sinal forte: lista ou passos' });
  }
  const precisaPainel = ['painel', 'aplicativo', 'leitura', 'portal'].includes(perfil) && plano.length >= 4 && !plano.some((p) => p.tipo === 'painel-denso');
  if (precisaPainel) {
    const alvo = plano.slice(1).find((p) => ['grafico', 'comparacao'].includes(p.tipo)) ?? plano[Math.min(plano.length - 1, 1)];
    Object.assign(alvo, { tipo: 'painel-denso', nome: TIPOS_VISUAIS['painel-denso'].nome, funcoes: TIPOS_VISUAIS['painel-denso'].funcoes, tecnica: TIPOS_VISUAIS['painel-denso'].tecnica, motivo: `${alvo.motivo}; perfil ${perfil} pede ao menos um painel denso` });
  }
  const icones = ousadia >= 2 ? 'ícone em todo título de seção, cartão e item de lista (sprite único)' : 'ícone nos cartões e nas listas (sprite único)';
  const linhas = [
    `- Um elemento visual em cada uma das ${plano.length} seções (meta de cobertura: 100%), sem repetir o tipo em seções vizinhas; ${icones}.`,
    ...plano.map((p) => `  - ${p.secao}: ${p.nome}${p.detalhe ? ` (${p.detalhe})` : ''} — ${p.funcoes.map((f) => `\`${f}\``).join(', ')}`),
  ];
  return { plano, cobertura: 1, tipos: [...new Set(plano.map((p) => p.tipo))], linhas };
}

// Coverage measured on screen (composicao block of MEDIR): share of sections with a visual element,
// icon count and charts. Feeds scoreComposition and the diagnosis.
export function scoreVisualCoverage(c = {}) {
  const secoes = c.secoes ?? 0;
  if (!secoes || c.secoesComVisual == null) return { medido: false, pontos: 1, problemas: [] };
  const cobertura = c.secoesComVisual / secoes;
  const problemas = [];
  if (cobertura < 0.8) problemas.push(`${secoes - c.secoesComVisual} de ${secoes} seções sem elemento visual (fluxo, gráfico, ícones, painel ou diagrama): visualPlan dá um para cada seção`);
  if ((c.icones ?? 0) < Math.min(12, secoes * 2)) problemas.push(`${c.icones ?? 0} ícones na página: ícone em títulos, cartões e listas, num sprite (iconDelivery)`);
  if (secoes >= 4 && (c.graficos ?? 0) < 2) problemas.push(`${c.graficos ?? 0} gráfico(s) ou diagrama(s) desenhados: ao menos dois por página, um deles painel denso`);
  const pontos = Math.max(0, Math.min(1, cobertura) - (problemas.length > 1 ? 0.1 * (problemas.length - 1) : 0));
  return { medido: true, pontos: Number(pontos.toFixed(2)), cobertura: Number(cobertura.toFixed(2)), problemas };
}
