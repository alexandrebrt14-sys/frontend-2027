// Sizes and images: proportions, the single size catalog, safe area, multiples of 16, crop proof,
// responsive widths and derivative pruning.

// Safe area of 10% on every edge (chapter 20): 108 px sides and 192 px top and bottom at 1080x1920.
export function safeArea(proporcao = '9:16', margem = 0.1) {
  const f = PROPORCOES[proporcao];
  if (!f) throw new Error(`Proporção desconhecida: ${proporcao}`);
  const x = Math.round(f.largura * margem);
  const y = Math.round(f.altura * margem);
  return { ...f, x, y, larguraUtil: f.largura - 2 * x, alturaUtil: f.altura - 2 * y };
}

export function snapTo16(largura, altura) {
  const f = (n) => Math.max(16, Math.round(n / 16) * 16);
  return [f(largura), f(altura)];
}

// Crop proof (chapter 12): from a horizontal master, compute crops for at least three ratios,
// keeping the subject inside each crop.
export function cropProof(largura, altura, sujeitoX, proporcoes = ['16:9', '4:5', '9:16']) {
  return proporcoes.map((p) => {
    const [a, b] = p.split(':').map(Number);
    let w = largura;
    let h = Math.round((largura * b) / a);
    if (h > altura) {
      h = altura;
      w = Math.round((altura * a) / b);
    }
    const x = Math.round(Math.max(0, Math.min(largura - w, sujeitoX - w / 2)));
    return { proporcao: p, x, y: Math.round((altura - h) / 2), largura: w, altura: h, contemSujeito: sujeitoX >= x && sujeitoX <= x + w };
  });
}

// Responsive images for the page (chapter 27): lossless WebP for graphics, WebP 82 for photos,
// AVIF 60, widths 480, 960 and 1600; drop any derivative larger than the original.
export const IMAGENS_PAGINA = { larguras: [480, 960, 1600], webpFoto: 82, avif: 60, webpGraficoSemPerda: true };

export function keepDerivatives(original, derivados) {
  return derivados.filter((d) => d.bytes < original.bytes);
}

// Proportions for video and frames.
export const PROPORCOES = {
  '16:9': { largura: 1920, altura: 1080 },
  '9:16': { largura: 1080, altura: 1920 },
  '1:1': { largura: 1080, altura: 1080 },
  '4:5': { largura: 1080, altura: 1350 },
};

// The single size catalog of delivered pieces (replaces five tables). Sizes for image generation
// are multiples of 16 and carry the "geracao" suffix.
export const TAMANHOS = {
  'video-16x9': [1920, 1080],
  'video-9x16': [1080, 1920],
  quadrado: [1080, 1080],
  'carrossel-quadrado': [1080, 1080],
  'carrossel-retrato': [1080, 1350],
  og: [1200, 630],
  miniatura: [1280, 720],
  'capa-podcast': [3000, 3000],
  'capa-podcast-minima': [1400, 1400],
  'newsletter-largura': [600, 640],
  'folha-referencia-geracao': [1024, 1024],
  'quadro-9x16-geracao': [864, 1536],
  'quadro-16x9-geracao': [1536, 864],
  'miniatura-geracao': [1536, 864],
};
