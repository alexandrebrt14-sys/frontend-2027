// Expressive motion: spring physics sampled into CSS linear() easing, choreography timelines,
// scroll-driven animation CSS and per-role duration budgets for the "exuberante" profile.

// Damped harmonic oscillator, unit mass, from 0 to 1. Returns samples and settle time.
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

// Native scroll-driven animation (animation-timeline: view()) for reveal-on-scroll.
export function scrollRevealCss(seletor, { de = 'translateY(64px) scale(0.96)', opacidade = 0, faixa = 'entry 0% cover 35%' } = {}) {
  return `@keyframes revelar {\n  from { opacity: ${opacidade}; transform: ${de}; filter: blur(8px); }\n  to { opacity: 1; transform: none; filter: none; }\n}\n@supports (animation-timeline: view()) {\n  ${seletor} {\n    animation: revelar linear both;\n    animation-timeline: view();\n    animation-range: ${faixa};\n  }\n}\n`;
}

// Scroll progress bar bound to the document scroller.
export function scrollProgressCss(seletor = '.progresso-leitura') {
  return `@keyframes crescer { from { transform: scaleX(0); } to { transform: scaleX(1); } }\n${seletor} {\n  position: fixed; inset: 0 0 auto 0; height: 4px; transform-origin: 0 50%;\n  background: var(--gradiente-linear, currentColor);\n  animation: crescer linear both;\n  animation-timeline: scroll(root block);\n}\n`;
}
