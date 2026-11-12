// Rendered-screen audit: scores what the browser actually painted (computed colors, type scale,
// depth, running animations, canvas and WebGL, numbers on screen, frame rate) instead of the source
// code. Input comes from src/adaptadores/navegador.mjs; the function is pure and never blocks.
import { hexToOklab } from '../fundamentos/cor.mjs';

const rgbParaHex = (rgb) => {
  const m = String(rgb).match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?/i);
  if (!m || (m[4] !== undefined && Number(m[4]) === 0)) return null;
  return '#' + [m[1], m[2], m[3]].map((v) => Number(v).toString(16).padStart(2, '0')).join('');
};

// Chroma in OKLab of a computed color; null when transparent or unreadable.
export function chromaOf(corComputada) {
  const hex = String(corComputada).startsWith('#') ? corComputada : rgbParaHex(corComputada);
  if (!hex) return null;
  const [, a, b] = hexToOklab(hex);
  return Math.hypot(a, b);
}

// Rendered metrics shape (all optional): { largura, cores: [{ cor, area }], fontesPx: [n],
// sombras, vidros, transform3d, animacoes, scrollTimeline, viewTransition, canvas, webgl,
// numerosVisiveis, overflowHorizontal, textoMenorPx, fps }.
export function auditRenderedExuberance(m, { alvo = 60 } = {}) {
  const cores = (m.cores ?? []).map((c) => ({ ...c, croma: chromaOf(c.cor) })).filter((c) => c.croma !== null);
  const area = cores.reduce((s, c) => s + (c.area ?? 1), 0) || 1;
  const vivas = cores.filter((c) => c.croma >= 0.12);
  const areaViva = vivas.reduce((s, c) => s + (c.area ?? 1), 0) / area;
  const matizesVivos = new Set(vivas.map((c) => {
    const hex = String(c.cor).startsWith('#') ? c.cor : rgbParaHex(c.cor);
    const [, a, b] = hexToOklab(hex);
    return Math.round(((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 / 30);
  })).size;
  const fontes = (m.fontesPx ?? []).filter((x) => x > 0);
  const maior = fontes.length ? Math.max(...fontes) : 0;
  const menor = fontes.length ? Math.min(...fontes) : 0;
  const razaoEscala = menor ? maior / menor : 0;

  const eixos = {
    cor: Math.min(1, matizesVivos / 3 * 0.6 + Math.min(1, areaViva / 0.25) * 0.4),
    escala: Math.min(1, Math.max(maior / 120, razaoEscala / 8)),
    profundidade: Math.min(1, ((m.sombras ?? 0) + 2 * (m.vidros ?? 0) + 2 * (m.transform3d ?? 0)) / 8),
    movimento: Math.min(1, ((m.animacoes ?? 0) + 3 * ((m.scrollTimeline ? 1 : 0) + (m.viewTransition ? 1 : 0))) / 6),
    densidade: Math.min(1, (m.numerosVisiveis ?? 0) / 30),
    'render-rico': Math.min(1, ((m.canvas ?? 0) + 2 * (m.webgl ?? 0)) / 2),
  };
  const PESOS = { cor: 22, escala: 20, profundidade: 16, movimento: 18, densidade: 12, 'render-rico': 12 };
  let pontuacao = Object.entries(eixos).reduce((s, [k, v]) => s + v * PESOS[k], 0);

  const problemas = [];
  if (m.overflowHorizontal) problemas.push(`rolagem horizontal em ${m.largura} px: algo passa da largura da tela`);
  if (m.textoMenorPx && m.textoMenorPx < 12) problemas.push(`texto de ${m.textoMenorPx} px na tela: suba para 12 px ou mais`);
  if (m.fps && m.fps < 50) problemas.push(`${Math.round(m.fps)} quadros por segundo: alivie a cena (tier base, menos efeitos ou carregamento sob demanda)`);
  pontuacao = Math.max(0, Math.round(pontuacao - problemas.length * 5));

  const SUGESTOES = {
    cor: 'a tela renderizada tem pouca cor viva: leve acentos da vividPalette a pelo menos 25% da área visível',
    escala: 'o maior texto da tela está pequeno: herói de 120 a 168 px (displayScale)',
    profundidade: 'a tela está chapada: sombra colorida, vidro com backdrop-filter ou perspectiva 3D',
    movimento: 'nada se move na tela: assinatura com mola, revelação por rolagem ou View Transitions',
    densidade: 'poucos números visíveis: KPI com denominador e sparkline',
    'render-rico': 'nenhum canvas ou WebGL: um gráfico em canvas ou uma cena leve dá profundidade técnica',
  };
  const sugestoes = Object.entries(eixos).filter(([, v]) => v < 0.5).sort((a, b) => a[1] - b[1]).map(([k]) => SUGESTOES[k]);
  const nivel = pontuacao >= 80 ? 'exuberante' : pontuacao >= alvo ? 'potente' : pontuacao >= 35 ? 'morno' : 'tímido';
  return { largura: m.largura, pontuacao, nivel, eixos: Object.fromEntries(Object.entries(eixos).map(([k, v]) => [k, Number(v.toFixed(2))])), problemas, sugestoes };
}

// Combines the source audit (auditExuberance) and the rendered audit per width into one verdict.
export function combineAudits(codigo, telas) {
  const media = telas.length ? Math.round(telas.reduce((s, t) => s + t.pontuacao, 0) / telas.length) : null;
  const pontuacao = media === null ? codigo.pontuacao : Math.round(codigo.pontuacao * 0.35 + media * 0.65);
  return {
    pontuacao,
    codigo: codigo.pontuacao,
    telas: telas.map((t) => ({ largura: t.largura, pontuacao: t.pontuacao })),
    sugestoes: [...new Set([...telas.flatMap((t) => [...t.problemas, ...t.sugestoes]), ...codigo.sugestoes])],
  };
}
