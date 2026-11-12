// Scroll: reveal and progress with scroll-driven animations, five-layer parallax, contact-sheet points
// and the exponential scrub used when motion follows the scroll.

// Native scroll-driven animation (animation-timeline: view()) for reveal-on-scroll.
export function scrollRevealCss(seletor, { de = 'translateY(64px) scale(0.96)', opacidade = 0, faixa = 'entry 0% cover 35%' } = {}) {
  return `@keyframes revelar {\n  from { opacity: ${opacidade}; transform: ${de}; filter: blur(8px); }\n  to { opacity: 1; transform: none; filter: none; }\n}\n@supports (animation-timeline: view()) {\n  ${seletor} {\n    animation: revelar linear both;\n    animation-timeline: view();\n    animation-range: ${faixa};\n  }\n}\n`;
}

// Scroll progress bar bound to the document scroller.
export function scrollProgressCss(seletor = '.progresso-leitura') {
  return `@keyframes crescer { from { transform: scaleX(0); } to { transform: scaleX(1); } }\n${seletor} {\n  position: fixed; inset: 0 0 auto 0; height: 4px; transform-origin: 0 50%;\n  background: var(--gradiente-linear, currentColor);\n  animation: crescer linear both;\n  animation-timeline: scroll(root block);\n}\n`;
}

// Scroll depth (chapter 18): at least 3 planes; the exuberant version uses five with these speeds.
export const CAMADAS_PROFUNDIDADE = [
  { camada: 'fundo', velocidade: 0.2 },
  { camada: 'meio-fundo', velocidade: 0.5 },
  { camada: 'objeto', velocidade: 1.0 },
  { camada: 'texto', velocidade: 1.3 },
  { camada: 'primeiro-plano', velocidade: 1.6 },
];

export function parallaxCss(seletorBase = '.cena', camadas = CAMADAS_PROFUNDIDADE, amplitudePx = 240) {
  const regras = camadas.map((c) => {
    const d = Math.round((1 - c.velocidade) * amplitudePx);
    return `@keyframes prof-${c.camada} { from { transform: translateY(${-d}px); } to { transform: translateY(${d}px); } }\n${seletorBase} [data-camada="${c.camada}"] { animation: prof-${c.camada} linear both; animation-timeline: view(); }`;
  });
  return `@supports (animation-timeline: view()) {\n${regras.join('\n')}\n}\n`;
}

// Scroll capture points for the contact sheet (chapter 18).
export const PONTOS_CAPTURA_ROLAGEM = [0, 0.25, 0.5, 0.75, 1];

export function scrubStep(atual, alvo, dtSegundos, atrasoSegundos) {
  if (atrasoSegundos <= 0) return alvo;
  const tau = atrasoSegundos / 3;
  const dt = Math.min(0.1, Math.max(0, dtSegundos));
  return atual + (alvo - atual) * (1 - Math.exp(-dt / tau));
}

// Time until the loop stops (distance below 0.5 px): t = tau * ln(D / 0.5).
export function scrubSettleSeconds(distanciaPx, atrasoSegundos, cortePx = 0.5) {
  if (atrasoSegundos <= 0 || distanciaPx <= cortePx) return 0;
  return Number(((atrasoSegundos / 3) * Math.log(distanciaPx / cortePx)).toFixed(3));
}

// Allowed delays (0, 0.5, 1, 2 and 3 s; anything else falls back to 0.5) and the delay per role:
// content 0.5 to 1 s, background 1.5 to 2 s; above 2 s it feels disconnected.
export const ATRASOS_SCRUB = [0, 0.5, 1, 2, 3];

export function scrubDelay(valor) {
  return ATRASOS_SCRUB.includes(valor) ? valor : 0.5;
}

export function scrubDelayForRole(papel) {
  return { conteudo: [0.5, 1], fundo: [1.5, 2] }[papel] ?? [0.5, 1];
}
