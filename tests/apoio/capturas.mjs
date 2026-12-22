// Simulated site captures (what src/adaptadores/site.mjs would return) for the evolution tests. Not a test file.
export const inspecao = (extra = {}) => ({
  url: 'https://exemplo.com/', titulo: 'Exemplo', stack: [],
  estrutura: { navs: 1, headerFixo: false, links: 40, botoes: 6, formularios: 1, campos: 3, tabelas: 0, linhasDeTabela: 0, secoes: 6, cartoes: 4, imagens: 10, imagensModernas: 1, videos: 0 },
  dados: { canvas: 0, svgsGrafico: 0, svgs: 5 },
  tipografia: { familias: ['Arial', 'system-ui'], h1Px: 40 },
  movimento: { transicoes: 10, keyframes: 0 },
  cssModerno: { container: false, has: false, oklch: false, colorMix: false, layer: false, property: false, subgrid: false, viewTransition: false, scrollTimeline: false, scope: false, anchor: false, textWrap: false },
  desempenho: { carregamentoMs: 3000, lcpMs: 3400, cls: 0.2, bytesJs: 600000, bytes: 900000, requisicoes: 40 },
  links: ['https://exemplo.com/sobre'], navLinks: ['https://exemplo.com/sobre'],
  ...extra,
});
// What INSPECIONAR reports as applied to visible elements: nothing on the weak site, all on the strong one.
export const aplicado = (peso = 0, extra = {}) => ({
  css: Object.fromEntries(Object.keys(inspecao().cssModerno).map((k) => [k, peso])),
  keyframes: 0, keyframesUsados: 0, keyframesDeclarados: 0, bibliotecas: { gsap: peso, three: peso, d3: peso, echarts: peso }, canvas: 0, svgsGrafico: 0, ...extra,
});
export const telaFraca = (largura) => ({ largura, metricas: { largura, cores: [{ cor: 'rgb(250,250,250)', area: 100 }], fontesPx: [16, 40], numerosVisiveis: 2, overflowHorizontal: largura < 600 } });
export const telaForte = (largura) => ({ largura, metricas: { largura, cores: [{ cor: 'rgb(255,0,128)', area: 40 }, { cor: 'rgb(0,200,255)', area: 30 }, { cor: 'rgb(255,200,0)', area: 20 }], fontesPx: [14, 160], sombras: 6, vidros: 2, transform3d: 1, animacoes: 5, scrollTimeline: true, canvas: 1, webgl: 1, numerosVisiveis: 40, fps: 60 } });
export const capturaFraca = { url: 'https://exemplo.com/', data: '2026-11-12T00:00:00Z', paginas: [
  { url: 'https://exemplo.com/', telas: [telaFraca(1440), telaFraca(390)], inspecao: inspecao({ aplicado: aplicado() }) },
  { url: 'https://exemplo.com/sobre', telas: [telaFraca(1440), telaFraca(390)], inspecao: inspecao({ tipografia: { familias: ['Arial'], h1Px: 72 }, aplicado: aplicado() }) },
] };
const todoCss = Object.fromEntries(Object.keys(inspecao().cssModerno).map((k) => [k, true]));
export const capturaForte = { url: 'https://exemplo.com/', data: '2026-11-12T00:00:00Z', paginas: [
  { url: 'https://exemplo.com/', telas: [telaForte(1440), telaForte(390)], inspecao: inspecao({ aplicado: aplicado(1, { keyframes: 12, keyframesUsados: 12, keyframesDeclarados: 12, canvas: 3, svgsGrafico: 2 }), stack: ['next', 'react', 'echarts', 'gsap', 'three'], tipografia: { familias: ['Inter Variable'], h1Px: 150 }, cssModerno: todoCss, dados: { canvas: 3, svgsGrafico: 2, svgs: 9 }, movimento: { transicoes: 60, keyframes: 12 }, estrutura: { ...inspecao().estrutura, headerFixo: true, imagensModernas: 10 }, desempenho: { carregamentoMs: 900, lcpMs: 1200, cls: 0.01, bytesJs: 150000, bytes: 400000, requisicoes: 20 } }) },
] };
// Strong in identity and layout, with one gap left in movement and one in speed: waves 4 and 5 keep having work to do.
export const capturaQuaseForte = { ...capturaForte, paginas: capturaForte.paginas.map((p) => ({ ...p,
  telas: p.telas.map((t) => ({ ...t, metricas: { ...t.metricas, animacoes: 0, scrollTimeline: false } })),
  inspecao: { ...p.inspecao, movimento: inspecao().movimento, desempenho: { ...p.inspecao.desempenho, carregamentoMs: 2600, lcpMs: 2900, bytesJs: 400000 }, aplicado: { ...p.inspecao.aplicado, keyframes: 0, keyframesUsados: 0, keyframesDeclarados: 0, bibliotecas: { ...p.inspecao.aplicado.bibliotecas, gsap: 0 } } },
})) };
