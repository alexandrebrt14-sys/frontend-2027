// Motion rules: duration by distance and element size, standard easing curves, reduced-motion CSS.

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

export const REDUCED_MOTION_CSS = `@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
`;

// Staggered list: total time capped so long lists do not drag.
export function staggerDelays(n, { passoMs = 40, totalMaxMs = 400 } = {}) {
  const passo = n > 1 ? Math.min(passoMs, totalMaxMs / (n - 1)) : 0;
  return Array.from({ length: n }, (_, i) => Math.round(i * passo));
}
