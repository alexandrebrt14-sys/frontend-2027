// Motion: durations by role, easing curves, springs and cubic-bezier sampled into CSS linear(),
// choreography and the single stagger used by interface, dashboards and video.

export const CURVAS = {
  entrada: 'cubic-bezier(0.2, 0, 0, 1)',
  saida: 'cubic-bezier(0.3, 0, 1, 1)',
  padrao: 'cubic-bezier(0.2, 0, 0.2, 1)',
  enfase: 'cubic-bezier(0.3, 0, 0, 1.2)',
};

// Interface transitions stay between 150 and 300 ms; large surfaces may reach 400 ms.
export function durationMs({ distanciaPx = 0, area = 'componente', saida = false } = {}) {
  const teto = area === 'tela' ? 400 : 300;
  let ms = 150 + Math.sqrt(Math.max(0, distanciaPx)) * 6;
  if (saida) ms *= 0.8;
  return Math.round(Math.min(teto, Math.max(150, ms)));
}

export function transition(propriedades, opcoes = {}) {
  const ms = durationMs(opcoes);
  const curva = CURVAS[opcoes.curva || (opcoes.saida ? 'saida' : 'entrada')];
  return [].concat(propriedades).map((p) => `${p} ${ms}ms ${curva}`).join(', ');
}

export function springSamples({ rigidez = 170, amortecimento = 14, massa = 1, velocidade = 0, amostras = 60, tolerancia = 0.001 } = {}) {
  const w0 = Math.sqrt(rigidez / massa);
  const zeta = amortecimento / (2 * Math.sqrt(rigidez * massa));
  const pos = (t) => {
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0 - velocidade) / wd) * Math.sin(wd * t));
    }
    if (zeta === 1) return 1 - Math.exp(-w0 * t) * (1 + (w0 - velocidade) * t);
    const s1 = -w0 * (zeta - Math.sqrt(zeta * zeta - 1));
    const s2 = -w0 * (zeta + Math.sqrt(zeta * zeta - 1));
    const c2 = (velocidade - s1) / (s2 - s1);
    const c1 = -1 - c2;
    return 1 + c1 * Math.exp(s1 * t) + c2 * Math.exp(s2 * t);
  };
  // Settle: last time the curve leaves the tolerance band, scanned at 1 ms.
  let assentaEm = 0;
  for (let t = 0; t < 10; t += 0.001) if (Math.abs(1 - pos(t)) > tolerancia) assentaEm = t;
  const duracao = Math.max(0.05, assentaEm);
  const pontos = Array.from({ length: amostras + 1 }, (_, i) => pos((i / amostras) * duracao));
  return { pontos, duracaoMs: Math.round(duracao * 1000), zeta: Number(zeta.toFixed(3)), ultrapassa: Math.max(...pontos) > 1.001 };
}

// CSS linear() easing that reproduces the spring; pair it with duracaoMs.
export function springEasing(opcoes = {}) {
  const { pontos, duracaoMs, zeta, ultrapassa } = springSamples(opcoes);
  const passos = pontos.map((p) => Number(p.toFixed(4)));
  return { css: `linear(${passos.join(', ')})`, duracaoMs, zeta, ultrapassa };
}

export const MOLAS = {
  suave: { rigidez: 120, amortecimento: 20 },
  firme: { rigidez: 260, amortecimento: 24 },
  elastica: { rigidez: 180, amortecimento: 10 },
  explosiva: { rigidez: 420, amortecimento: 16 },
  pesada: { rigidez: 90, amortecimento: 18, massa: 2 },
};

// Duration budget per role. Interface feedback stays fast; signature moments can breathe.
export const ORCAMENTO_MS = {
  feedback: [90, 160],
  componente: [180, 320],
  tela: [320, 520],
  entrada: [500, 900],
  assinatura: [900, 1800],
  ambiente: [6000, 24000],
};

export function durationFor(papel = 'componente', fator = 0.5) {
  const faixa = ORCAMENTO_MS[papel];
  if (!faixa) throw new Error(`Papel desconhecido: ${papel}`);
  return Math.round(faixa[0] + (faixa[1] - faixa[0]) * Math.max(0, Math.min(1, fator)));
}

// Choreography: groups enter in sequence with overlap; items inside a group are staggered.
// Returns absolute start times so GSAP, Motion or CSS can consume the same plan.
export function choreograph(grupos, { sobreposicao = 0.35, escalonamentoMs = 45, totalMaxMs = 2200 } = {}) {
  let cursor = 0;
  const plano = [];
  for (const g of grupos) {
    const duracao = g.duracaoMs ?? durationFor(g.papel ?? 'entrada');
    const n = g.itens ?? 1;
    const passo = n > 1 ? Math.min(escalonamentoMs, (duracao * 0.8) / (n - 1)) : 0;
    for (let i = 0; i < n; i++) plano.push({ grupo: g.nome, item: i, inicioMs: Math.round(cursor + i * passo), duracaoMs: duracao });
    cursor += duracao * (1 - sobreposicao) + passo * (n - 1);
  }
  const fim = Math.max(...plano.map((p) => p.inicioMs + p.duracaoMs));
  if (fim > totalMaxMs) {
    const k = totalMaxMs / fim;
    for (const p of plano) {
      p.inicioMs = Math.round(p.inicioMs * k);
      p.duracaoMs = Math.round(p.duracaoMs * k);
    }
  }
  return plano;
}

// Cubic-bezier sampled into CSS linear() (navigation curve workshop): x is solved by bisection
// in 40 iterations, 30 samples with 3 decimals; overshoot test on 101 points.
export function cubicBezier(x1, y1, x2, y2) {
  const coord = (t, p1, p2) => 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3;
  return (x) => {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (coord(mid, x1, x2) < x) lo = mid;
      else hi = mid;
    }
    return coord((lo + hi) / 2, y1, y2);
  };
}

export function bezierToLinear(x1, y1, x2, y2, amostras = 30) {
  const f = cubicBezier(x1, y1, x2, y2);
  const pontos = Array.from({ length: amostras + 1 }, (_, i) => Number(f(i / amostras).toFixed(3)));
  const teste = Array.from({ length: 101 }, (_, i) => f(i / 100));
  const ultrapassa = teste.some((y) => y > 1.001 || y < -0.001);
  return { css: `linear(${pontos.join(', ')})`, ultrapassa, reserva: 'cubic-bezier(0.16, 1, 0.3, 1)' };
}

// Action panel motion (chapter 17): open, choose, confirm. Course: 180 ms and 8 px;
// exuberant version: 280 to 420 ms with spring and a 40 to 60 ms cascade.
export function actionPanelMotion({ exuberante = true } = {}) {
  return exuberante
    ? { estados: ['abrir', 'escolher', 'confirmar'], duracaoMs: [280, 420], cascataMs: [40, 60], mola: true, propriedades: ['transform', 'opacity'] }
    : { estados: ['abrir', 'escolher', 'confirmar'], duracaoMs: [180, 180], deslocamentoPx: 8, propriedades: ['transform', 'opacity'] };
}

// One stagger for every context. Profiles: interface (40 ms, list capped at 400 ms) and painel
// (60 to 90 ms between views, up to 12 views, ceiling 1600 ms, or 800 ms with up to 6).
// Remotion counts frames instead of ms: see staggerFrames in midia/video.mjs.
export const PERFIS_ESCALONAMENTO = {
  interface: { passoMs: 40, maxItens: Infinity, tetoMs: 400, duracaoMs: 0 },
  painel: { passoMs: 75, passoMin: 60, passoMax: 90, maxItens: 12, tetoMs: 1600, tetoCurtoMs: 800, duracaoMs: 400 },
};

export function stagger(n, { perfil = 'interface', passoMs, duracaoMs } = {}) {
  const p = PERFIS_ESCALONAMENTO[perfil];
  if (!p) throw new Error(`Perfil de escalonamento desconhecido: ${perfil}`);
  const itens = Math.min(n, p.maxItens);
  const dur = duracaoMs ?? p.duracaoMs;
  const teto = p.tetoCurtoMs && itens <= 6 ? p.tetoCurtoMs : p.tetoMs;
  let passo = passoMs ?? p.passoMs;
  if (p.passoMin) passo = Math.min(p.passoMax, Math.max(p.passoMin, passo));
  if (itens > 1 && (itens - 1) * passo + dur > teto) passo = Math.max(0, (teto - dur) / (itens - 1));
  return Array.from({ length: itens }, (_, i) => Math.round(i * passo));
}

// Usable range for a transition: 100 to 900 ms. durationFor(papel) gives the target inside it.
export function durationCheck(ms) {
  if (ms < 100) return 'rapida-demais';
  if (ms > 900) return 'lenta-demais';
  return 'ok';
}

// Button motion budget (buttons guide, "Tempos de movimento"): press 80 to 120 ms with scale(.97),
// hover 150 ms, menu 160 to 200 ms, success 300 ms, ceiling 500 ms; transform and opacity only.
export const MOVIMENTO_BOTAO = {
  pressao: { ms: [80, 120], transform: 'scale(.97)' },
  hover: { ms: [150, 150] },
  menu: { ms: [160, 200] },
  sucesso: { ms: [300, 300] },
  tetoMs: 500,
  propriedades: ['transform', 'opacity'],
};

export function buttonMotionCheck(papel, ms) {
  const faixa = MOVIMENTO_BOTAO[papel]?.ms;
  if (!faixa) throw new Error(`Papel de movimento de botão desconhecido: ${papel}`);
  if (ms > MOVIMENTO_BOTAO.tetoMs) return 'acima-do-teto';
  if (ms < faixa[0]) return 'rapido-demais';
  if (ms > faixa[1]) return 'lento-demais';
  return 'ok';
}
