// React techniques from the leadlovers2026 React guide: exponential scroll scrub, settle time,
// scrub delay by role, where each piece of state lives, long list ladder and leak audit.

// Exponential smoothing (scrub workshop): current += (target - current) * (1 - exp(-dt / tau)),
// tau = delay / 3 so the value covers 95% of the way within the delay; dt is capped at 0.1 s.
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

// Where each piece of state lives (section "Onde mora cada estado").
export function stateHome({ derivavel = false, compartilhado = false, global = false, atomico = false, naUrl = false, doServidor = false, externo = false }) {
  if (derivavel) return { lugar: 'derivado', ferramenta: 'calcular no render', evitar: 'guardar em useState' };
  if (doServidor) return { lugar: 'servidor', ferramenta: '@tanstack/react-query', evitar: 'copiar para estado local' };
  if (naUrl) return { lugar: 'url', ferramenta: 'nuqs ou URLSearchParams', evitar: 'estado que some no F5' };
  if (externo) return { lugar: 'fonte-externa', ferramenta: 'useSyncExternalStore', evitar: 'efeito que sincroniza à mão' };
  if (global) return atomico ? { lugar: 'jotai', ferramenta: 'jotai', evitar: 'store único para átomos soltos' } : { lugar: 'zustand', ferramenta: 'zustand com seletores', evitar: 'Context com valor que muda sempre' };
  if (compartilhado) return { lugar: 'context', ferramenta: 'Context para valor que muda pouco', evitar: 'Context para valor de alta frequência' };
  return { lugar: 'local', ferramenta: 'useState', evitar: 'subir o estado sem necessidade' };
}

// Long list ladder (sections "Tela de dados" and "Portal denso"): native table up to a few thousand
// rows, virtualization above 2000 and up to about 100k, then server slices.
export function listLadder(linhas) {
  if (linhas <= 2000) return { forma: 'tabela-nativa', biblioteca: '<table> com content-visibility' };
  if (linhas <= 100000) return { forma: 'virtualizada', biblioteca: '@tanstack/react-virtual' };
  return { forma: 'fatias-do-servidor', biblioteca: 'paginação por cursor com @tanstack/react-query' };
}

// Leak audit (section "Rolagem e limpeza"): created and disposed counts match, and mounting
// ten times leaves a single listener.
export function leakAudit({ criados, desfeitos, ouvintesDepoisDeDezMontagens }) {
  const problemas = [];
  if (criados !== desfeitos) problemas.push(`${criados - desfeitos} recursos sem limpeza`);
  if (ouvintesDepoisDeDezMontagens !== 1) problemas.push(`${ouvintesDepoisDeDezMontagens} ouvintes depois de 10 montagens; o esperado é 1`);
  return { ok: !problemas.length, problemas };
}

// Reading map (section "Portal denso"): only with 2 or more headings; thresholds 0.25, 0.5 and 0.75.
export const LIMIARES_MAPA_LEITURA = [0.25, 0.5, 0.75];

export function readingMapEnabled(titulos) {
  return titulos >= 2;
}
