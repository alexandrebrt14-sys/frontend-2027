// Exuberance audit: power score in seven axes and the AI look in seven dimensions. Advisory, never blocks.

const contar = (texto, re) => (texto.match(re) || []).length;

function maxFontPx(codigo) {
  const valores = [];
  for (const m of codigo.matchAll(/font-size\s*:\s*([^;}"']+)/gi)) {
    for (const v of m[1].matchAll(/([\d.]+)\s*(px|rem|em)\b/gi)) valores.push(v[2].toLowerCase() === 'px' ? Number(v[1]) : Number(v[1]) * 16);
  }
  for (const m of codigo.matchAll(/\btext-\[([\d.]+)(px|rem)\]/g)) valores.push(m[2] === 'px' ? Number(m[1]) : Number(m[1]) * 16);
  const tw = { 'text-5xl': 48, 'text-6xl': 60, 'text-7xl': 72, 'text-8xl': 96, 'text-9xl': 128 };
  for (const [classe, px] of Object.entries(tw)) if (codigo.includes(classe)) valores.push(px);
  return valores.length ? Math.max(...valores) : 0;
}

function chromaticColors(codigo) {
  let fortes = 0;
  for (const m of codigo.matchAll(/oklch\(\s*([\d.]+%?)\s+([\d.]+)/gi)) if (Number(m[2]) >= 0.15) fortes++;
  for (const m of codigo.matchAll(/#([0-9a-f]{6})\b/gi)) {
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    if (sat >= 0.6 && max >= 0.5) fortes++;
  }
  return fortes;
}

// A frame callback can also run analytics or a clock. Count native motion only alongside a drawing
// operation in executable code. Inline trace JSON and examples printed in HTML are not animations.
function movimentoPorQuadro(codigo) {
  if (!codigo.includes('requestAnimationFrame')) return false;
  const scripts = [...codigo.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
  const fontes = scripts.length ? scripts.filter(([, attrs]) => {
    const tipo = attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i)?.[1]?.toLowerCase();
    return !tipo || tipo === 'module' || /^(text|application)\/(java|ecma)script$/.test(tipo);
  }).map((m) => m[2]) : /^\s*</.test(codigo) ? [] : [codigo];
  return fontes.some((fonte) => /\brequestAnimationFrame\s*\(/.test(fonte)
    && /(?:\.style\.(?:transform|translate|rotate|opacity)\s*=|\.setAttribute\(\s*['"](?:transform|d|cx|cy)['"]|\.draw(?:Image|Arrays|Elements)\s*\(|\.fill(?:Rect|Text)\s*\()/.test(fonte));
}

const SINAIS_POTENCIA = {
  cor: (c) => Math.min(1, chromaticColors(c) / 6 + contar(c, /(linear|radial|conic)-gradient/gi) / 4),
  escala: (c) => Math.min(1, maxFontPx(c) / 120),
  profundidade: (c) => Math.min(1, (contar(c, /box-shadow|drop-shadow/gi) + 2 * contar(c, /backdrop-filter|perspective|preserve-3d|mix-blend-mode|filter\s*:\s*blur/gi)) / 6),
  movimento: (c) => {
    const animacoes = contar(c, /@keyframes|animation\s*:/gi);
    const recursos = contar(c, /animation-timeline|view-transition|startViewTransition|gsap|ScrollTrigger|motion\/react|useSpring|linear\(/gi);
    return Math.min(1, (animacoes + 3 * (recursos + Number(movimentoPorQuadro(c)))) / 6);
  },
  densidade: (c) => {
    const texto = c.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<[^>]+>/gi, ' ');
    return Math.min(1, contar(texto, /\b\d[\d.,]*\s*(%|k|mi|bi|R\$|US\$|ms|s)?/g) / 40);
  },
  'css-moderno': (c) => Math.min(1, contar(c, /@property|container-type|@container|@layer|color-mix|light-dark|:has\(|subgrid|@supports|anchor-name|position-anchor|text-wrap\s*:\s*balance/gi) / 6),
  'render-rico': (c) => Math.min(1, contar(c, /<canvas|webgl|three|@react-three|echarts|sigma|deck\.gl|@xyflow|maplibre|cosmos|<svg/gi) / 3),
};

const PESOS = { cor: 18, escala: 16, profundidade: 14, movimento: 16, densidade: 12, 'css-moderno': 12, 'render-rico': 12 };

const CARA_DE_IA = {
  cor: [
    [/#3b82f6|#6366f1|#8b5cf6|from-(indigo|violet|purple|blue)-500\s+to-(purple|pink|violet|indigo)-\d00/i, 'azul-violeta de fábrica do Tailwind'],
    [/#f4f1ea[\s\S]*#d97757|#d97757[\s\S]*#f4f1ea/i, 'creme com terracota'],
    [/#(0a0a0a|111111|0b0b0b)[\s\S]*#(a3e635|bef264|84cc16|c6ff00|d4ff00)/i, 'quase-preto com verde-ácido'],
  ],
  tipografia: [
    [/font-family\s*:\s*["']?Inter["']?\s*(,\s*(system-ui|sans-serif|-apple-system)[^;]*)?;/i, 'Inter como única família'],
  ],
  espacamento: [],
  layout: [
    [/grid-cols-3[\s\S]{0,400}grid-cols-3/i, 'grade de três cartões repetida'],
    [/text-center[\s\S]{0,200}<h1/i, 'herói centralizado padrão'],
  ],
  componentes: [
    [/(rounded-(xl|2xl)[^"']*shadow-(md|lg)[\s\S]*){4,}/i, 'kit de cartões SaaS com o mesmo raio e a mesma sombra'],
  ],
  decoracao: [
    [/uppercase[^"']*tracking-(widest|\[0\.2em\])/i, 'eyebrow em caixa alta espaçada'],
    [/\s·\s/, 'ponto médio como separador decorativo'],
    [/(→|-&gt;|&rarr;)\s*<\/(a|button)>/i, 'seta no fim do botão'],
  ],
  conteudo: [
    [/\b(desbloqueie|eleve|potencialize|revolucione|transforme sua|unlock|seamless|elevate|supercharge|game[- ]changer)\b/i, 'texto genérico de landing'],
    [/lorem ipsum/i, 'texto de enchimento'],
  ],
};

function uniformSpacing(codigo) {
  const valores = [...codigo.matchAll(/\bp-(\d+)\b|padding\s*:\s*([\d.]+(px|rem))/g)].map((m) => m[1] || m[2]);
  if (valores.length < 8) return null;
  const freq = {};
  valores.forEach((v) => (freq[v] = (freq[v] || 0) + 1));
  const topo = Math.max(...Object.values(freq));
  return topo / valores.length >= 0.75 ? 'mesmo padding em quase tudo, sem ritmo' : null;
}

const SUGESTOES = {
  cor: 'Leve a cor ao limite do gamut (vividPalette) e use malha de gradiente ou conic-gradient no herói.',
  escala: 'Suba o título para a escala display (displayScale, hero de 120 a 168 px) com tracking negativo.',
  profundidade: 'Empilhe camadas: brilho colorido (glow), backdrop-filter, sombra em duas camadas e perspectiva 3D.',
  movimento: 'Dê uma assinatura de movimento: mola via linear() (springEasing), revelação por rolagem (scrollRevealCss) ou View Transitions.',
  densidade: 'Adense: mais números por dobra, KPI com sparkline, small multiples e bento de 12 colunas (bentoLayout).',
  'css-moderno': 'Use CSS moderno: @property animável, container queries, color-mix, @layer, :has() e subgrid.',
  'render-rico': 'Traga renderização rica onde couber: ECharts, Canvas, WebGL, Three.js, React Flow ou Sigma.',
};

export function auditExuberance(codigo, { alvo = 60 } = {}) {
  const dimensoes = {};
  let pontuacao = 0;
  for (const [nome, fn] of Object.entries(SINAIS_POTENCIA)) {
    const v = fn(codigo);
    dimensoes[nome] = Number(v.toFixed(2));
    pontuacao += v * PESOS[nome];
  }
  const caraDeIa = {};
  for (const [dimensao, regras] of Object.entries(CARA_DE_IA)) {
    const achados = regras.filter(([re]) => re.test(codigo)).map(([, desc]) => desc);
    if (dimensao === 'espacamento') {
      const u = uniformSpacing(codigo);
      if (u) achados.push(u);
    }
    if (achados.length) caraDeIa[dimensao] = achados;
  }
  const penalidade = Object.values(caraDeIa).flat().length * 4;
  pontuacao = Math.max(0, Math.round(pontuacao - penalidade));
  const sugestoes = Object.entries(dimensoes)
    .filter(([, v]) => v < 0.5)
    .sort((a, b) => a[1] - b[1])
    .map(([nome]) => SUGESTOES[nome]);
  for (const [dimensao, achados] of Object.entries(caraDeIa)) sugestoes.push(`Cara de IA em ${dimensao}: troque ${achados.join(', ')} por uma escolha própria da marca.`);
  const nivel = pontuacao >= 80 ? 'exuberante' : pontuacao >= alvo ? 'potente' : pontuacao >= 35 ? 'morno' : 'tímido';
  return { pontuacao, nivel, abaixoDoAlvo: pontuacao < alvo, dimensoes, caraDeIa, sugestoes };
}
