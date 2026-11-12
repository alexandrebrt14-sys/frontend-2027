// React: where each piece of state lives and the leak audit for effects and listeners.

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

// Leak audit (section "Rolagem e limpeza"): created and disposed counts match, and mounting
// ten times leaves a single listener.
export function leakAudit({ criados, desfeitos, ouvintesDepoisDeDezMontagens }) {
  const problemas = [];
  if (criados !== desfeitos) problemas.push(`${criados - desfeitos} recursos sem limpeza`);
  if (ouvintesDepoisDeDezMontagens !== 1) problemas.push(`${ouvintesDepoisDeDezMontagens} ouvintes depois de 10 montagens; o esperado é 1`);
  return { ok: !problemas.length, problemas };
}
