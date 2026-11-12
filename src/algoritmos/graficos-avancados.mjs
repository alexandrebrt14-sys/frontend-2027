// Advanced chart rules from the leadlovers2026 charts guide: OKLab neighbor distance for categorical
// palettes, min/max aggregation that keeps peaks, marks per pixel, series budget per form, when a
// stack becomes a matrix, data states (null, zero, no base), axis check and the entry chain.
import { hexToRgb } from './cor.mjs';

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

export function hexToOklab(hex) {
  const rgb = hexToRgb(hex);
  const [r, g, b] = (Array.isArray(rgb) ? rgb : [rgb.r, rgb.g, rgb.b]).map((v) => lin(v > 1 ? v / 255 : v));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

// Euclidean distance in OKLab (delta E OK).
export function deltaEOK(a, b) {
  const [l1, a1, b1] = hexToOklab(a);
  const [l2, a2, b2] = hexToOklab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
}

// Neighbor check (sections "Gere e valide a sua própria paleta" and "A paleta categórica de oito"):
// floor 0.15 between neighbors, alert below 0.1.
export function paletteNeighbors(cores, { piso = 0.15, alerta = 0.1 } = {}) {
  const pares = [];
  for (let i = 0; i < cores.length - 1; i++) {
    const d = Number(deltaEOK(cores[i], cores[i + 1]).toFixed(3));
    pares.push({ de: cores[i], para: cores[i + 1], distancia: d, nivel: d < alerta ? 'alerta' : d < piso ? 'abaixo-do-piso' : 'ok' });
  }
  return { ok: pares.every((p) => p.nivel === 'ok'), pares };
}

// Min/max aggregation (dense series workshop): first, min, max and last of each block, in index
// order; the displayed peak equals the original peak.
export function minMaxAggregate(serie, bloco = 50) {
  const saida = [];
  for (let i = 0; i < serie.length; i += bloco) {
    const fatia = serie.slice(i, i + bloco).map((y, k) => [i + k, y]);
    const escolhidos = new Map();
    const porY = [...fatia].sort((a, b) => a[1] - b[1]);
    for (const p of [fatia[0], porY[0], porY[porY.length - 1], fatia[fatia.length - 1]]) escolhidos.set(p[0], p);
    saida.push(...[...escolhidos.values()].sort((a, b) => a[0] - b[0]));
  }
  return saida;
}

// Marks per pixel (section "Marcas por pixel").
export function marksPerPixel(forma, { marcas, larguraPx }) {
  if (forma === 'linha') return { ok: marcas <= larguraPx, sugestao: marcas > larguraPx ? 'agregue por extremos até 1 ponto por pixel' : null };
  if (forma === 'barra') {
    const largura = (larguraPx - 2 * (marcas - 1)) / marcas;
    if (marcas > 60 || largura < 3) return { ok: false, sugestao: 'acima de cerca de 60 barras, ou abaixo de 3 px por barra, vire linha ou histograma' };
    return { ok: true, larguraBarraPx: Number(largura.toFixed(1)) };
  }
  if (forma === 'dispersao') return { ok: true, marcadorMinPx: 8, modoLarge: marcas > 2000 };
  return { ok: true };
}

// Series budget per form (sections "Como escolher um gráfico" and catalog).
export const ORCAMENTO_FORMA = {
  'series-com-legenda': 4,
  'series-com-rotulo-direto': 5,
  'series-com-marcador': 8,
  barras: 15,
  'barras-por-grupo': 3,
  degraus: 8,
  fatias: 3,
  retas: 8,
  anotacoes: 4,
  'camadas-empilhadas': 5,
};

export function formBudgetCheck(contagem) {
  const excessos = Object.entries(contagem).filter(([k, v]) => ORCAMENTO_FORMA[k] !== undefined && v > ORCAMENTO_FORMA[k]).map(([k, v]) => `${k}: ${v} (teto ${ORCAMENTO_FORMA[k]})`);
  return { ok: !excessos.length, excessos };
}

// When a stack becomes a small-multiples matrix (section "Somar e empilhar sem enganar").
export function stackOrMatrix({ camadas, cruzam = false, menorSegmentoPx = 10, pergunta = '' }) {
  const motivos = [];
  if (camadas > 5) motivos.push('mais de 5 camadas');
  if (cruzam) motivos.push('camadas que se cruzam');
  if (menorSegmentoPx < 2) motivos.push('segmento menor que 2 px');
  if (/qual cresceu mais|qual subiu mais/i.test(pergunta)) motivos.push('a pergunta compara crescimento');
  return motivos.length ? { forma: 'matriz-small-multiples', motivos } : { forma: 'pilha', ordem: 'maior e mais estável embaixo, "Outros" no topo, cor pela entidade' };
}

// Data contract with three states (workshop "dados conferíveis"): absence, zero and zero base differ.
export function rateCell(numerador, base) {
  if (numerador === null || numerador === undefined || base === null || base === undefined) return { valor: null, rotulo: 'Sem informação' };
  if (base === 0) return { valor: null, rotulo: 'Sem base' };
  return { valor: numerador / base, rotulo: null };
}

// Chart state classifier (section "Números, datas e estados").
export function chartState({ carregandoMs = 0, atualizando = false, credencial = true, fonteNoAr = true, pontos = 0, massa = Infinity, massaMinima = 100, dataDado, dataRotina } = {}) {
  if (!credencial) return 'sem-credencial';
  if (!fonteNoAr) return 'fonte-fora-do-ar';
  if (carregandoMs > 0) return carregandoMs < 1000 ? 'carregando-sem-nada' : 'carregando-esqueleto';
  if (atualizando) return 'atualizando';
  if (!pontos) return 'sem-serie';
  if (massa < massaMinima) return 'sem-massa';
  if (dataDado && dataRotina && new Date(dataDado) < new Date(dataRotina)) return 'dado-atrasado';
  return 'pronto';
}

// Axis check (section "Título, eixo e escala"): bars and areas start at zero; dual, inverted and
// irregular time axes are rejected, except the Pareto cumulative axis.
export function axisCheck({ forma, minEixo = 0, eixoDuplo = false, invertido = false, tempoIrregular = false, pareto = false }) {
  const problemas = [];
  if ((forma === 'barra' || forma === 'area') && minEixo !== 0) problemas.push('barra e área partem de zero');
  if (eixoDuplo && !pareto) problemas.push('eixo duplo');
  if (invertido) problemas.push('eixo invertido');
  if (tempoIrregular) problemas.push('tempo com espaçamento irregular');
  return { ok: !problemas.length, problemas };
}

// Entry chain (sections "Animar dado" and "Movimento simples e natural"): 60 to 90 ms between items,
// up to 12 items, ceiling 1600 ms on a dense panel or 800 ms up to 6 items.
export function entryChain(n, { passoMs = 75, duracaoMs = 400 } = {}) {
  const itens = Math.min(n, 12);
  const teto = itens <= 6 ? 800 : 1600;
  let passo = Math.min(90, Math.max(60, passoMs));
  if (itens > 1 && (itens - 1) * passo + duracaoMs > teto) passo = Math.max(0, (teto - duracaoMs) / (itens - 1));
  return Array.from({ length: itens }, (_, i) => ({ item: i, inicioMs: Math.round(i * passo), duracaoMs }));
}
