// Visual trends 2026: twelve directions with real examples and technique, and a menu that suggests
// two or three compatible ones for a briefing, by domain and boldness.

// ousadia: 1 calm, 2 medium, 3 high.
export const TENDENCIAS_2026 = [
  {
    id: 'microinteracoes-orientadoras', nome: 'Microinterações orientadoras', ousadia: 1,
    visual: 'Pequenos movimentos indicam onde agir e dão continuidade à interação, sem transformar a interface em espetáculo.',
    exemplos: [{ nome: 'Vercel Virtual Product Tour', url: 'https://vercel.com/blog/designing-the-vercel-virtual-product-tour' }],
    tecnica: 'Transições e animações CSS; ponto pulsante e tooltip com sequência coordenada.',
    dominios: ['fundamentos', 'layout', 'codigo'],
  },
  {
    id: 'interfaces-calmas-densas', nome: 'Interfaces mais calmas e densas', ousadia: 1,
    visual: 'Hierarquia por contraste, espaçamento e componentes discretos; a navegação recua e o conteúdo de trabalho ganha destaque.',
    exemplos: [{ nome: 'Linear, atualização visual de 2026', url: 'https://linear.app/now/behind-the-latest-design-refresh' }],
    tecnica: 'Sistema de componentes e tokens de cor com paleta ajustada em ferramenta própria.',
    dominios: ['layout', 'dados', 'fundamentos'],
  },
  {
    id: 'rolagem-narrativa-3d', nome: 'Rolagem como narrativa 3D', ousadia: 3,
    visual: 'A página vira percurso: câmera, objetos e texto avançam em capítulos conforme a rolagem, com ritmo de cinema.',
    exemplos: [{ nome: 'Noomo ValenTime', url: 'https://noomoagency.com/insights/noomo-valentime-immersive-storytelling' }],
    tecnica: 'Three.js, WebGPU, TSL, Blender e GSAP com transições ligadas à rolagem.',
    dominios: ['imersivo', 'fundamentos', 'direcao'],
  },
  {
    id: '3d-tempo-real-webgpu', nome: '3D em tempo real com WebGPU', ousadia: 3,
    visual: 'Cenas de marca com iluminação, materiais e transições de aparência cinematográfica, renderizadas ao vivo no navegador.',
    exemplos: [{ nome: 'IVRESS, da Utsubo', url: 'https://webgpu.com/showcase/ivress-utsubo-webgpu-story/' }],
    tecnica: 'Three.js WebGPURenderer, shaders em TSL e alternativa em WebGL.',
    dominios: ['imersivo', 'midia'],
  },
  {
    id: 'tipografia-cinetica-variavel', nome: 'Tipografia cinética e variável', ousadia: 2,
    visual: 'Letras que ocupam a tela, mudam de forma ou se movem; fontes variáveis exploram eixos contínuos de peso e caráter.',
    exemplos: [
      { nome: 'Mat Voyce', url: 'https://www.awwwards.com/case-study-mat-voyce-designing-a-digital-home-for-a-kinetic-creative.html' },
      { nome: 'GT Mechanik, da Grilli Type', url: 'https://uiuxshowcase.com/resources/gt-mechanik-by-grilli-type/' },
    ],
    tecnica: 'GSAP, React Three Fiber e WebGL; fonte variável com eixos interativos.',
    dominios: ['fundamentos', 'direcao', 'midia'],
  },
  {
    id: 'gradientes-atmosfericos', nome: 'Gradientes atmosféricos', ousadia: 2,
    visual: 'Campos de cor fluidos dão identidade e profundidade à primeira dobra, com texto e controles em hierarquia clara.',
    exemplos: [{ nome: 'Stripe', url: 'https://uiscanner.com/blog/stripe-design-system-broken-down' }],
    tecnica: 'Canvas WebGL animando uma malha de gradiente (implementação minigl, segundo análise independente).',
    dominios: ['fundamentos', 'direcao', 'layout'],
  },
  {
    id: 'vidro-funcional', nome: 'Vidro como camada funcional', ousadia: 2,
    visual: 'Controles translúcidos refletem e refratam o conteúdo e dão profundidade entre navegação e informação.',
    exemplos: [{ nome: 'Apple iOS 26, Liquid Glass', url: 'https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/' }],
    tecnica: 'Material renderizado em tempo real; na web, backdrop-filter com reserva opaca.',
    dominios: ['fundamentos', 'layout', 'imersivo'],
  },
  {
    id: 'texturas-analogicas-granulado', nome: 'Texturas analógicas e granulado', ousadia: 2,
    visual: 'Superfícies imperfeitas, camadas gráficas e referências a materiais físicos quebram o acabamento digital liso demais.',
    exemplos: [{ nome: 'Spotify Wrapped 2025, visual de mixtape', url: 'https://newsroom.spotify.com/2025-12-03/wrapped-marketing-campaign/' }],
    tecnica: 'Granulado por SVG feTurbulence ou textura em WebP sobre o fundo (a fonte descreve a direção, sem técnica).',
    dominios: ['direcao', 'midia', 'fundamentos'],
  },
  {
    id: 'video-como-conteudo', nome: 'Vídeo como conteúdo principal', ousadia: 2,
    visual: 'Showreels e filmes de projeto ocupam a experiência, em vez de servir só de fundo decorativo.',
    exemplos: [{ nome: 'Esnine Studio', url: 'https://www.framer.com/community/gallery/esnine-studio/' }],
    tecnica: 'Framer com CMS para cases e reels; vídeo em tela cheia e carrossel vertical.',
    dominios: ['midia', 'layout', 'direcao'],
  },
  {
    id: 'interfaces-geradas-por-ia', nome: 'Interfaces geradas por IA', ousadia: 3,
    visual: 'Gráficos e componentes aparecem dentro da conversa e se ajustam conforme a pergunta muda.',
    exemplos: [
      { nome: 'Claude, visuais inline', url: 'https://claude.com/resources/articles/claude-builds-visuals' },
      { nome: 'Central de ajuda do Claude', url: 'https://support.claude.com/en/articles/13979539-custom-visuals-in-chat-and-cowork' },
    ],
    tecnica: 'Visuais construídos em HTML dentro da conversa.',
    dominios: ['codigo', 'dados', 'diagramas'],
  },
  {
    id: 'paineis-contexto-operacional', nome: 'Painéis com contexto operacional', ousadia: 1,
    visual: 'Cards e gráficos priorizam comparação e decisão: séries, percentis e limites aparecem juntos, não números isolados.',
    exemplos: [{ nome: 'Vercel Sandbox Observability', url: 'https://vercel.com/changelog/vercel-sandbox-now-supports-memory-observability' }],
    tecnica: 'Escala vertical ajustada ao limite e linha de referência tracejada em 85%; média, P75 e P95 no mesmo card.',
    dominios: ['dados', 'layout'],
  },
  {
    id: 'dados-como-historia', nome: 'Dados como história personalizada', ousadia: 3,
    visual: 'Métricas viram sequências animadas e compartilháveis, com formas e posições que mudam conforme os dados de cada pessoa.',
    exemplos: [
      { nome: 'Spotify Wrapped 2025, Top Artist Sprint', url: 'https://newsroom.spotify.com/2025-12-03/2025-wrapped-user-experience/' },
      { nome: 'YLLW, estúdio do Wrapped 2025', url: 'https://www.yllw.co.uk/work/wrapped25' },
    ],
    tecnica: 'Rive para animação e interação ligadas aos dados.',
    dominios: ['dados', 'midia', 'diagramas', 'direcao'],
  },
];

const NIVEIS = { baixa: 1, media: 2, alta: 3 };

// Suggests 2 to 3 trends for the domain, closest to the requested boldness first.
export function trendMenu({ dominio, ousadia = 'media' } = {}) {
  const alvo = typeof ousadia === 'number' ? ousadia : NIVEIS[ousadia] ?? 2;
  const dist = (t) => Math.abs(t.ousadia - alvo);
  const doDominio = TENDENCIAS_2026.filter((t) => t.dominios.includes(dominio)).sort((a, b) => dist(a) - dist(b));
  const resto = TENDENCIAS_2026.filter((t) => !doDominio.includes(t)).sort((a, b) => dist(a) - dist(b));
  const n = doDominio.length >= 3 ? 3 : 2;
  return [...doDominio, ...resto].slice(0, n).map(({ id, nome, visual, tecnica, exemplos }) => ({ id, nome, visual, tecnica, exemplo: exemplos[0] }));
}
