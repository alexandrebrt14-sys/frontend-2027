// Decides 3D asset delivery: mesh compression, KTX2 texture target, VRAM estimate, glTF budgets
// and the <model> element plan with fallbacks.

// Draco: best ratio on static geometry (~90-95% smaller), costs decode on CPU/WASM.
// Meshopt: fast decode, keeps animation/morph targets well, gzip on top; 60-70% smaller after gzip.
export function selectMeshCompression({ vertices = 0, animado = false, precisaEditar = false } = {}) {
  if (precisaEditar) return { metodo: 'nenhuma', motivo: 'a compressão com perdas atrapalha edição; comprima só no export final' };
  if (animado) return { metodo: 'meshopt', extensao: 'EXT_meshopt_compression', motivo: 'meshopt preserva animação e morph targets e decodifica rápido' };
  if (vertices >= 50000) return { metodo: 'draco', extensao: 'KHR_draco_mesh_compression', motivo: 'malha estática grande: Draco dá a maior redução' };
  return { metodo: 'meshopt', extensao: 'EXT_meshopt_compression', motivo: 'malha pequena: o decoder do Draco custa mais que o ganho' };
}

// KTX2 (Basis Universal): UASTC = high quality, ~8 bpp, for normal maps and UI; ETC1S = ~1-2 bpp, small, for color.
export function textureTranscodeTarget({ uso = 'cor', qualidade = 'media' } = {}) {
  if (uso === 'normal') return { codec: 'UASTC', bitsPorPixel: 8, mipmaps: true, motivo: 'normal map sofre artefato em ETC1S' };
  if (uso === 'ui') return { codec: 'UASTC', bitsPorPixel: 8, mipmaps: false, motivo: 'bordas nítidas pedem qualidade alta' };
  if (qualidade === 'alta') return { codec: 'UASTC', bitsPorPixel: 8, mipmaps: true, motivo: 'cor com qualidade alta' };
  return { codec: 'ETC1S', bitsPorPixel: 2, mipmaps: true, motivo: 'cor de difusa: menor arquivo, qualidade suficiente' };
}

// Bytes per pixel in GPU memory: RGBA8 = 4; BC7/ASTC 4x4/UASTC transcoded = 1; BC1/ETC1S transcoded = 0.5.
const BYTES_POR_PIXEL = { rgba8: 4, rgb8: 3, bc7: 1, astc4x4: 1, uastc: 1, bc1: 0.5, etc1s: 0.5 };

export function estimateVramBytes({ texturas = [], vertices = 0, bytesPorVertice = 32 } = {}) {
  let tex = 0;
  for (const t of texturas) {
    const bpp = BYTES_POR_PIXEL[String(t.formato || 'rgba8').toLowerCase()] ?? 4;
    const base = (t.largura || 0) * (t.altura || 0) * bpp;
    tex += t.mipmaps ? base * (4 / 3) : base; // full mip chain adds 1/3
  }
  const geo = vertices * bytesPorVertice;
  const total = Math.round(tex + geo);
  return { texturasBytes: Math.round(tex), geometriaBytes: geo, totalBytes: total, totalMb: Number((total / 1048576).toFixed(2)) };
}

// Planning ceilings (Khronos/Three.js practice, common mobile web guidance).
const TETOS_GLTF = {
  celular: { triangulos: 100000, texturas: 8, maxTexturaPx: 2048, drawCalls: 100, mbTransferidos: 5 },
  desktop: { triangulos: 1000000, texturas: 24, maxTexturaPx: 4096, drawCalls: 300, mbTransferidos: 25 },
  vitrine: { triangulos: 3000000, texturas: 48, maxTexturaPx: 4096, drawCalls: 500, mbTransferidos: 50 },
};

export function gltfBudget({ dispositivo = 'desktop' } = {}) {
  return { dispositivo, ...(TETOS_GLTF[dispositivo] ?? TETOS_GLTF.desktop) };
}

// <model> element: Safari 27 on iOS, iPadOS and macOS since 2026-09-14, USDZ source.
export function modelElementPlan({ navegador = 'safari', versao = 27, temUsdz = true, interativo = true } = {}) {
  const suportado = String(navegador).toLowerCase() === 'safari' && Number(versao) >= 27 && temUsdz;
  return {
    suportado,
    desde: 'Safari 27, 14/09/2026 (iOS, iPadOS, macOS)',
    formato: 'USDZ',
    elemento: suportado ? '<model src="peca.usdz" interactive></model>' : null,
    reserva: suportado ? null : interativo ? 'model-viewer com glTF/GLB (e USDZ para Quick Look no iOS)' : 'imagem de capa',
    reservaAvancada: 'React Three Fiber quando a cena exige lógica própria',
  };
}
