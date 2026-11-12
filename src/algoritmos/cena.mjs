// Scenes that show the machine working (course chapters 33 and 34): the ten-field scene spec,
// frame budget, stage layout for the orchestrator graph, parallel timing and immersion route.

// Chapter 34 lists ten fields; field 8 (acessibilidade) becomes "assinatura" under the mission.
export const CAMPOS_FICHA = [
  'objetivo_didatico',
  'metafora',
  'roteiro',
  'dado_real',
  'biblioteca',
  'estados_obrigatorios',
  'orcamento',
  'assinatura',
  'criterio_de_aceite',
  'prompt_conteiner',
];

export function validateSceneSpec(ficha = {}) {
  const faltas = CAMPOS_FICHA.filter((c) => !ficha[c]);
  const sugestoes = [];
  const seg = Number(ficha.duracaoSegundos);
  if (seg && (seg < 10 || seg > 20)) sugestoes.push('Roteiro rende melhor entre 10 e 20 s, com quadros de 3 a 8 s.');
  if (ficha.dado_real && !/\d{2}\/\d{2}\/\d{4}|fonte/i.test(String(ficha.dado_real))) sugestoes.push('Dado sem fonte e data entra rotulado como cenário ilustrativo.');
  return { completa: !faltas.length, faltas, sugestoes };
}

// Frame budget in ms for a refresh rate; long frames start at 50 ms.
export function frameBudget(hz = 60) {
  return { quadroMs: Number((1000 / hz).toFixed(1)), quadroLongoMs: 50 };
}

// Orchestrator graph layout by stage width (chapter 33).
export function stageLayout(larguraPx) {
  if (larguraPx >= 1150) return { arranjo: 'horizontal', fitViewPadding: 0.08, minZoom: 0.6, maxZoom: 1 };
  if (larguraPx >= 560) return { arranjo: 'grade-3-2', fitViewPadding: 0.08, minZoom: 0.6, maxZoom: 1 };
  return { arranjo: 'coluna', fitViewPadding: 0.08, minZoom: 0.6, maxZoom: 1 };
}

// Parallel wall time is the max of durations; sequential is the sum.
export function parallelTiming(duracoes) {
  const parede = Math.max(0, ...duracoes);
  const soma = duracoes.reduce((s, d) => s + d, 0);
  return { paredeParalela: parede, somaSequencial: soma, ganho: parede ? Number((soma / parede).toFixed(2)) : 0 };
}

// Worker pool size: min(16, max(8, cores)), and the sweep the lab uses.
export function workerPool(nucleos = 4) {
  const teto = Math.min(16, Math.max(8, nucleos));
  return { teto, varredura: [1, 2, 4, 8, 16].filter((n) => n <= teto) };
}

// Swimlanes: one agent per lane; above 8 agents switch to an aggregated Gantt.
export function laneLayout(agentes) {
  return agentes > 8 ? { forma: 'gantt-agregado' } : { forma: 'raias', raias: Math.max(4, agentes) };
}

// Immersion route by request (chapter 34).
export function immersionRoute(pedido) {
  const p = pedido.toLowerCase();
  if (/objeto|produto|ar\b|realidade aumentada/.test(p)) return { caminho: 'model-viewer', pacote: '@google/model-viewer', versao: '4.3.1' };
  if (/física|fisica|cena própria|vr|realidade virtual/.test(p)) return { caminho: 'webxr-r3f', pacotes: ['@react-three/fiber', '@react-three/xr', '@react-three/rapier'], pesoSobDemandaMb: 2.5 };
  if (/ambiente|vision|em volta/.test(p)) return { caminho: 'visionos-model', formato: 'USDZ no elemento model' };
  return { caminho: 'cena-3d-na-pagina', pacotes: ['three', '@react-three/fiber', '@react-three/drei'] };
}

// Three.js canvas settings: base tier (dpr up to 1.5, render on demand) or showcase tier.
export function canvasTier(tier = 'base') {
  return tier === 'vitrine'
    ? { dpr: [1, 2], frameloop: 'always', sombras: true, posProcessamento: ['bloom'], condicao: 'medidor de quadros acima de 55 fps no desktop' }
    : { dpr: [1, 1.5], frameloop: 'demand', sombras: false, posProcessamento: [] };
}
