// Tonal palette in OKLCH with guaranteed text/surface pairs for light and dark themes.
import { oklchToHex, contrastRatio } from './cor.mjs';

const PASSOS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
// Lightness per step; chroma peaks mid-scale and tapers at the ends.
const LUZ = [0.975, 0.94, 0.88, 0.8, 0.71, 0.62, 0.53, 0.45, 0.37, 0.29, 0.22];

export function tonalScale(matiz, cromaMax = 0.16) {
  const escala = {};
  PASSOS.forEach((passo, i) => {
    const t = i / (PASSOS.length - 1);
    const croma = cromaMax * Math.sin(Math.PI * (0.15 + 0.7 * t));
    escala[passo] = oklchToHex(LUZ[i], croma, matiz);
  });
  return escala;
}

// Finds, for each theme, the first step pair that meets the target ratio.
export function themePairs(escala, alvo = 4.5) {
  const procurar = (fundos, textos) => {
    for (const f of fundos) {
      for (const t of textos) {
        const razao = contrastRatio(escala[f], escala[t]);
        if (razao >= alvo) return { superficie: escala[f], texto: escala[t], razao: Number(razao.toFixed(2)), passos: [f, t] };
      }
    }
    return null;
  };
  return {
    claro: procurar([50, 100], [700, 800, 900, 950]),
    escuro: procurar([950, 900], [200, 100, 50]),
  };
}

// Categorical series: hues spread by golden angle, same lightness, checked against background.
export function categoricalSeries(n, fundo = '#ffffff', { luz = 0.58, croma = 0.14, inicio = 250, alvo = 3 } = {}) {
  const series = [];
  for (let i = 0; i < n; i++) {
    const matiz = (inicio + i * 137.508) % 360;
    let L = luz;
    let cor = oklchToHex(L, croma, matiz);
    const escuro = contrastRatio(fundo, '#000000') < contrastRatio(fundo, '#ffffff');
    for (let k = 0; k < 20 && contrastRatio(cor, fundo) < alvo; k++) {
      L += escuro ? 0.02 : -0.02;
      cor = oklchToHex(L, croma, matiz);
    }
    series.push({ cor, matiz: Math.round(matiz), razao: Number(contrastRatio(cor, fundo).toFixed(2)) });
  }
  return series;
}

export function paletteToCss(nome, escala) {
  const linhas = Object.entries(escala).map(([passo, hex]) => `  --${nome}-${passo}: ${hex};`);
  return `:root {\n${linhas.join('\n')}\n}\n`;
}
