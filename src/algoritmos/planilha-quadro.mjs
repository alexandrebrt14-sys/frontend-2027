// Visual structure for spreadsheets and whiteboards (course "Claude Sheets, Whiteboards e Data",
// chapters 3 to 10): tab templates, vivid conditional color scales, status palette, board layouts
// (lanes, groups, 2x2 matrix, timeline) and sticky-note card fields.
import { vividColor, oklchCss } from './cor-vibrante.mjs';
import { oklchToHex } from './cor.mjs';

// Tabs per spreadsheet type (chapters 3, 4 and 10).
export const ABAS = {
  campanhas: ['Resumo', '<uma aba por canal>', 'Dicionário'],
  'palavras-chave': ['Keywords', 'Pontuação', 'Plano'],
  backlog: ['Backlog', 'Calendário', 'Capacidade'],
  'auditoria-on-page': ['Auditoria', 'Recomendações', 'Resumo'],
  'links-internos': ['Páginas', 'Links sugeridos', 'Resumo'],
  'decisao-ferramenta': ['Decisão', 'Critérios'],
};

// Four semantic states used across sheets and boards (success, warning, info, danger),
// pushed to the gamut edge for the exuberant profile.
export function statusPalette({ fundo = 'escuro' } = {}) {
  const L = fundo === 'escuro' ? 0.74 : 0.6;
  const papel = { sucesso: 150, alerta: 75, info: 245, perigo: 25 };
  return Object.fromEntries(Object.entries(papel).map(([k, h]) => [k, vividColor(L, h)]));
}

// Board state colors (chapter 5): A fazer, Em revisão, Aprovado, Risco.
export function boardStates(opcoes) {
  const s = statusPalette(opcoes);
  return { 'A fazer': s.info, 'Em revisão': s.alerta, Aprovado: s.sucesso, Risco: s.perigo };
}

// Three-point conditional color scale (min, mid, max) interpolated in OKLCH.
// Returns a function value -> { css, hex } and the CSS stops for a legend.
export function conditionalScale({ min, meio, max, matizes = [25, 75, 150], luz = 0.68, inverter = false }) {
  const [hMin, hMeio, hMax] = inverter ? [...matizes].reverse() : matizes;
  const meioV = meio ?? (min + max) / 2;
  const cor = (v) => {
    const x = Math.max(min, Math.min(max, v));
    const [a, b, t] = x <= meioV ? [hMin, hMeio, (x - min) / (meioV - min || 1)] : [hMeio, hMax, (x - meioV) / (max - meioV || 1)];
    const h = a + (b - a) * t;
    const c = vividColor(luz, h, 0.9);
    return { css: c.css, hex: c.hex };
  };
  return { cor, legenda: [cor(min).css, cor(meioV).css, cor(max).css] };
}

// Data bar: width percentage plus a gradient fill, for in-cell bars in HTML tables.
export function dataBar(valor, maximo, corCss = 'oklch(0.72 0.2 285)') {
  const pct = maximo > 0 ? Math.max(0, Math.min(100, (valor / maximo) * 100)) : 0;
  return { pct: Number(pct.toFixed(1)), css: `linear-gradient(90deg, ${corCss} ${pct}%, transparent ${pct}%)` };
}

// Board layouts (chapters 5 and 6).
export const QUADROS = {
  'calendario-editorial': { forma: 'raias', grupos: ['Conteúdo', 'SEO', 'Mídia', 'Aprovação', 'Publicação'] },
  retrospectiva: { forma: 'grade', grupos: 6, colunas: ['Funcionou', 'Atrapalhou', 'Próxima ação'] },
  'quadro-externo': { forma: 'areas', grupos: ['Estratégia', 'Calendário', 'Produção', 'Aprovação'] },
  geo: { forma: 'colunas', grupos: ['Perguntas', 'Intenção', 'Evidências', 'Páginas existentes', 'Lacunas', 'Ações'] },
  'trilha-geo': { forma: 'trilha', grupos: ['Pergunta', 'Entidade', 'Evidência', 'Página'] },
};

export const CAMPOS_CARTAO = ['Ação', 'Dono', 'Data', 'Dependência', 'Status'];

// Lays out a board on a canvas: equal columns or lanes with gutters, returns rectangles in px.
export function boardLayout(tipo, { largura = 4000, altura = 2500, margem = 120, vao = 48 } = {}) {
  const q = QUADROS[tipo];
  if (!q) throw new Error(`Quadro desconhecido: ${tipo}`);
  const grupos = Array.isArray(q.grupos) ? q.grupos : Array.from({ length: q.grupos }, (_, i) => `Grupo ${i + 1}`);
  const n = grupos.length;
  const util = { w: largura - 2 * margem, h: altura - 2 * margem };
  const horizontal = q.forma === 'raias';
  const tamanho = ((horizontal ? util.h : util.w) - vao * (n - 1)) / n;
  const paleta = vividPaletteHues(n);
  return grupos.map((nome, i) => ({
    nome,
    x: Math.round(horizontal ? margem : margem + i * (tamanho + vao)),
    y: Math.round(horizontal ? margem + i * (tamanho + vao) : margem),
    largura: Math.round(horizontal ? util.w : tamanho),
    altura: Math.round(horizontal ? tamanho : util.h),
    cor: paleta[i],
    ...(q.colunas && { colunas: q.colunas }),
  }));
}

// Hues spread by golden angle for group colors.
function vividPaletteHues(n, inicio = 285) {
  return Array.from({ length: n }, (_, i) => {
    const h = (inicio + i * 137.508) % 360;
    return { css: oklchCss(0.74, 0.17, h), hex: oklchToHex(0.74, 0.17, h) };
  });
}

// 2x2 matrix (chapter 12): X is effort, Y is impact, both on a 1 to 5 scale.
// Quick win: impact >= 4 and effort <= 3; strategic bet: impact >= 4 and effort > 3;
// light improvement: impact < 4 and effort <= 3; otherwise low priority. Priority = impact - effort.
export function matrix2x2(itens) {
  const s = statusPalette();
  const classificar = (impacto, esforco) =>
    impacto >= 4 ? (esforco <= 3 ? 'ganho-rapido' : 'aposta-estrategica') : esforco <= 3 ? 'melhoria-leve' : 'baixa-prioridade';
  const cores = { 'ganho-rapido': s.sucesso, 'aposta-estrategica': s.info, 'melhoria-leve': s.alerta, 'baixa-prioridade': s.perigo };
  return itens
    .map((it) => {
      const q = classificar(it.impacto, it.esforco);
      return { ...it, quadrante: q, prioridade: it.impacto - it.esforco, cor: cores[q].css };
    })
    .sort((a, b) => b.prioridade - a.prioridade);
}

// Weighted decision matrix: total = sum of score x weight per option.
export function weightedMatrix(opcoes, pesos) {
  return opcoes
    .map((o) => ({ ...o, total: Object.entries(pesos).reduce((t, [k, p]) => t + (o.notas[k] ?? 0) * p, 0) }))
    .sort((a, b) => b.total - a.total);
}

// Timeline with 5 to 9 steps, each with owner and date (chapter 5).
export function validateTimeline(etapas) {
  const sugestoes = [];
  if (etapas.length < 5 || etapas.length > 9) sugestoes.push('Linha do tempo rende melhor com 5 a 9 etapas.');
  etapas.forEach((e, i) => {
    if (!e.dono || !e.data) sugestoes.push(`Etapa ${i + 1} sem dono ou data.`);
  });
  return { ok: !sugestoes.length, sugestoes };
}
