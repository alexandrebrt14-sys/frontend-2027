// Decides the render backend (WebGPU or WebGL2), post-processing cut by frame budget, Gaussian splat caps,
// HTML-in-Canvas support and the linear color target of the WebGPU canvas.

// Frame budgets in ms: 60 Hz = 16.7, 120 Hz = 8.3.
const BUDGET_MS = { base: 16.7, '120hz': 8.3 };

// Backend choice. Fallback is always declared so the caller never ships a blank canvas.
export function chooseRenderBackend({ webgpu = false, computeShaders = false, splats = false, particulas = 0, htmlNoCanvas = false } = {}) {
  const precisaCompute = computeShaders || splats || particulas > 100000;
  const motivos = [];
  if (webgpu) {
    if (precisaCompute) motivos.push('compute shader, splats ou mais de 100 mil partículas pedem WebGPU');
    else motivos.push('WebGPU disponível; TSL entrega os mesmos materiais nos dois backends');
    return {
      backend: 'webgpu',
      renderer: 'WebGPURenderer (Three.js r186) com materiais TSL',
      reserva: 'webgl2',
      reservaDetalhe: 'o mesmo WebGPURenderer cai sozinho para WebGL2; compute pesado vira versão reduzida',
      htmlNoCanvas: htmlNoCanvas ? 'requer Chrome 157; reserva em overlay DOM' : null,
      motivos,
    };
  }
  motivos.push('WebGPU indisponível');
  return {
    backend: 'webgl2',
    renderer: 'WebGLRenderer ou WebGPURenderer em modo WebGL2',
    reserva: precisaCompute ? 'imagem-estatica-ou-video' : 'nenhuma',
    reservaDetalhe: precisaCompute ? 'sem compute, splats e partículas em massa viram vídeo ou poster' : 'cena rasterizada comum',
    htmlNoCanvas: htmlNoCanvas ? 'reserva em overlay DOM' : null,
    motivos,
  };
}

// Post-processing cost in ms per frame on a mid-range desktop GPU (rough planning figures at 1080p).
const EFEITOS = {
  'tone-mapping': { ms: 0.2, minTier: 'base' },
  vinheta: { ms: 0.2, minTier: 'base' },
  granulado: { ms: 0.3, minTier: 'base' },
  bloom: { ms: 1.5, minTier: 'base' },
  ssao: { ms: 2.5, minTier: 'vitrine' },
  dof: { ms: 3.0, minTier: 'vitrine' },
};

export function postProcessingPlan({ tier = 'base', efeitos = ['tone-mapping', 'bloom'], hz = 60, toneMapping = 'AgX' } = {}) {
  const orcamentoMs = hz >= 120 ? BUDGET_MS['120hz'] : BUDGET_MS.base;
  // Leave 50% of the frame to geometry and shading; post-processing gets the other half.
  const fatia = orcamentoMs * 0.5;
  const tm = String(toneMapping).toUpperCase() === 'ACES' ? 'ACESFilmic' : 'AgX';
  const ordem = ['tone-mapping', 'vinheta', 'granulado', 'bloom', 'ssao', 'dof'];
  const pedidos = ordem.filter((e) => efeitos.includes(e));
  const mantidos = [];
  const cortados = [];
  let custo = 0;
  for (const e of pedidos) {
    const { ms, minTier } = EFEITOS[e];
    if (minTier === 'vitrine' && tier !== 'vitrine') cortados.push({ efeito: e, motivo: 'exclusivo do tier vitrine' });
    else if (custo + ms > fatia) cortados.push({ efeito: e, motivo: `estoura ${fatia.toFixed(1)} ms de pós-processamento` });
    else {
      mantidos.push(e);
      custo += ms;
    }
  }
  return {
    tier,
    orcamentoQuadroMs: orcamentoMs,
    fatiaPosMs: Number(fatia.toFixed(1)),
    toneMapping: tm,
    mantidos,
    cortados,
    custoMs: Number(custo.toFixed(1)),
    custos: Object.fromEntries(Object.entries(EFEITOS).map(([k, v]) => [k, v.ms])),
  };
}

// Splat caps per device class (planning figures; 3DGS scenes run 0.5-6 M splats, mobile holds ~1 M at 30-60 fps).
const TETO_SPLATS = { celular: 1000000, tablet: 2000000, desktop: 4000000, vitrine: 8000000 };

export function gaussianSplatPlan({ splats = 1000000, dispositivo = 'desktop' } = {}) {
  const teto = TETO_SPLATS[dispositivo] ?? TETO_SPLATS.desktop;
  const usar = Math.min(splats, teto);
  // Each splat: position(12) + scale(12) + rotation(16) + color/opacity(4) ~ 44-48 B; use 48.
  const bytes = usar * 48;
  const lod = splats <= teto ? 'sem-lod' : splats <= teto * 2 ? 'poda-por-opacidade' : 'lod-em-niveis-com-ordenacao-parcial';
  return {
    renderer: 'WebGPURenderer (Three.js r186) com addon de Gaussian Splatting em TSL',
    dispositivo,
    tetoSplats: teto,
    splatsUsados: usar,
    cortados: splats - usar,
    lod,
    memoriaMb: Number((bytes / 1048576).toFixed(1)),
    ordenacao: 'por profundidade em compute shader, a cada quadro ou a cada movimento da câmera',
    reserva: 'sem WebGPU: poster, vídeo orbital ou malha simplificada',
  };
}

// HTML-in-Canvas: Chrome 157 stable since 2026-11-03.
export function htmlInCanvasPlan({ navegador = 'chrome', versao = 157, alvo = '2d' } = {}) {
  const suportado = String(navegador).toLowerCase() === 'chrome' && Number(versao) >= 157;
  return {
    suportado,
    desde: 'Chrome 157 estável, 03/11/2026',
    alvo,
    uso: suportado ? 'desenhar HTML interativo no canvas e usá-lo como textura em 3D' : null,
    reserva: suportado ? null : alvo === '2d' ? 'DOM sobreposto ao canvas, alinhado por CSS transform' : 'CSS3DRenderer ou plano de textura gerado do DOM em pré-render',
    detectar: 'por detecção de recurso, nunca pelo user agent',
  };
}

// WebGPU linear color targets (Chrome 155-156).
export function linearColorTarget({ gamaAmpla = false, composicao = false } = {}) {
  const alvo = gamaAmpla ? 'display-p3-linear' : 'srgb-linear';
  return {
    colorSpace: alvo,
    motivo: gamaAmpla ? 'tela de gama ampla e iluminação física' : composicao ? 'composição e mistura em espaço linear' : 'iluminação física no espaço linear',
    desde: 'Chrome 155-156, outubro de 2026; depende do dispositivo',
    reserva: 'srgb com conversão manual no shader final',
  };
}
