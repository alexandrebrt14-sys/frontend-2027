// Signature of motion by the vanguard references: the ten studios and product sites the owner holds as
// the bar for motion and depth (Lusion, Unseen, basement.studio, Rive, Runway, Framer, Arc, Daylight,
// Dropbox Brand, Linear), measured in Chromium on 12/11/2026. The catalog names each technique with the
// signal the screen audit detects, the cost, the page profiles that welcome it, the minimum boldness and
// the fallback. signaturePlan composes these techniques around a task, a budget and a seed.
import { REFERENCIAS } from '../qualidade/referencias.mjs';

export const PERFIS_ASSINATURA = ['landing', 'vitrine', 'portal', 'painel', 'aplicativo', 'leitura'];
const TODOS = PERFIS_ASSINATURA;

// `detectar` reads the `tecnicas` block of MEDIR (src/adaptadores/navegador.mjs) and the context
// { maiorFontePx, transform3d, perfil }. `referencias` are ids of REFERENCIAS. `fixos` is the strict
// count of MEDIR: pinned blocks inside <main>, outside header, nav and aside, at least 40% of the
// viewport tall; one such block is a pinned narrative.
export const TECNICAS = [
  { id: 'cena-webgl-fixa', nome: 'Cena WebGL fixa atrás do conteúdo', faz: 'um canvas fixo cobre a página, reage ao ponteiro e à rolagem, e o conteúdo rola por cima', onde: 'herói e fundo', papel: 'assinatura', referencias: ['lusion', 'unseen', 'daylight'], biblioteca: 'three (R3F com React) ou ogl; Paper Shaders (@paper-design/shaders-react em versão exata, ou @paper-design/shaders sem React) para malha, grão e metal líquido sem escrever shader; Unicorn Studio como alternativa hospedada', pesoKb: [150, 600], ousadiaMin: 3, perfis: ['landing', 'vitrine', 'portal'], reserva: 'poster WebP e gradiente animado em CSS no mesmo lugar', cuidado: 'uma cena por página, escala 0,5 e dpr 1; Lighthouse com a cena ligada e desligada (guia 07)', detectar: (t) => !!t.cenaFixa || !!t.cenaHeroi },
  { id: 'rive', nome: 'Rive com máquina de estados', faz: 'vetor animado que reage a estado (hover, foco, dado, rolagem) sem vídeo', onde: 'herói, mascote, ícones e demonstrações de produto', papel: 'ambos', referencias: ['rive', 'framer', 'runway', 'basement'], biblioteca: '@rive-app/canvas (ou @rive-app/react-canvas) com arquivo .riv', pesoKb: [90, 400], ousadiaMin: 2, perfis: TODOS, reserva: 'SVG parado do primeiro quadro', cuidado: 'um .riv por peça, carregado quando entra na tela', detectar: (t) => !!t.rive },
  { id: 'video-cinematico', nome: 'Vídeo cinematográfico em tela cheia', faz: 'vídeo mudo em loop como fundo do herói ou prévia do produto, com corte a cada 3 a 5 s', onde: 'herói e prévias', papel: 'assinatura', referencias: ['rive', 'framer', 'daylight', 'apple', 'anthropic', 'mercury'], biblioteca: 'elemento video com muted, playsinline, poster e preload="metadata"; Remotion para gerar', pesoKb: [800, 4000], ousadiaMin: 2, perfis: ['landing', 'vitrine', 'portal'], reserva: 'poster como primeiro quadro', cuidado: 'fora do git acima de 5 MB; AV1 ou H.265 com H.264 de reserva; 6 a 12 s por loop', detectar: (t) => (t.videos ?? 0) > 0 },
  { id: 'narrativa-fixa', nome: 'Narrativa com visual fixo', faz: 'o visual fica preso (sticky ou pin) enquanto o texto passa e o estado da cena muda com a rolagem', onde: 'seção de produto ou de método', papel: 'assinatura', referencias: ['daylight', 'basement', 'rive', 'framer'], biblioteca: 'position: sticky com animation-timeline: view() (0 KB) ou GSAP ScrollTrigger com pin e scrub', pesoKb: [0, 70], ousadiaMin: 2, perfis: ['landing', 'vitrine', 'portal', 'leitura'], reserva: 'seções soltas, tudo visível', cuidado: 'pista de 200% a 300% da tela; em página de leitura só uma seção fixa', detectar: (t) => (t.fixos ?? 0) >= 1 },
  { id: 'rolagem-virtual', nome: 'Rolagem suave com inércia', faz: 'a rolagem ganha inércia e alimenta a cena e os gatilhos', onde: 'página inteira', papel: 'apoio', referencias: ['daylight', 'lusion', 'unseen'], biblioteca: 'lenis (8 KB) ligado ao ScrollTrigger; os estúdios usam rolagem virtual própria', pesoKb: [8, 30], ousadiaMin: 3, perfis: ['landing', 'vitrine'], reserva: 'rolagem nativa', cuidado: 'nunca em painel, aplicativo ou leitura; âncoras e busca da página continuam funcionando', detectar: (t) => !!t.rolagemVirtual },
  { id: 'tema-por-rolagem', nome: 'Tema que muda com a rolagem', faz: 'a página vai do claro ao escuro (do dia à noite) conforme desce', onde: 'página inteira', papel: 'assinatura', referencias: ['daylight'], biblioteca: 'scroll-timeline numa custom property registrada com @property e cores por color-mix; IntersectionObserver trocando data-tema de reserva', pesoKb: [0, 2], ousadiaMin: 3, perfis: ['landing', 'vitrine'], reserva: 'tema fixo', cuidado: 'os dois temas saem dos mesmos tokens; contraste conferido nos dois extremos', detectar: (t) => !!t.temaPorRolagem },
  { id: 'tipografia-brutal', nome: 'Tipografia brutal', faz: 'título acima de 76 px, caixa alta ou mono de apoio, grade dura e muito preto', onde: 'herói', papel: 'assinatura', referencias: ['basement', 'arc'], biblioteca: 'CSS: clamp(76px, 9vw, 160px), display variável e mono nos rótulos', pesoKb: [0, 0], ousadiaMin: 3, perfis: ['landing', 'vitrine'], reserva: 'escala de leitura (displayScale com tipo leitura)', cuidado: 'nunca em página de leitura: a composição derruba a nota', detectar: (_, ctx) => (ctx.maiorFontePx ?? 0) >= 76 && ctx.perfil !== 'leitura' },
  { id: 'fonte-variavel-em-movimento', nome: 'Fonte variável em movimento', faz: 'peso, largura ou tamanho óptico mudam no hover, no foco ou com a rolagem', onde: 'títulos, navegação e números', papel: 'apoio', referencias: ['framer', 'rive', 'basement', 'runway', 'daylight', 'dropbox', 'linear', 'arc'], biblioteca: 'CSS: transition em font-variation-settings; @property para animar um eixo por scroll-timeline', pesoKb: [0, 0], ousadiaMin: 2, perfis: TODOS, reserva: 'peso fixo', cuidado: 'só eixos que a fonte tem (wght, wdth, opsz); 150 a 300 ms', detectar: (t) => (t.fontesVariaveis ?? 0) >= 1 },
  { id: 'texto-dividido', nome: 'Título revelado por linha', faz: 'o título entra linha a linha (ou palavra a palavra) por máscara, em 400 a 900 ms', onde: 'herói e títulos de seção', papel: 'apoio', referencias: ['lusion', 'daylight', 'linear', 'unseen', 'runway', 'dropbox', 'basement'], biblioteca: 'GSAP SplitText (gratuito desde 2025) ou spans por linha com overflow: clip', pesoKb: [0, 25], ousadiaMin: 2, perfis: ['landing', 'vitrine', 'portal'], reserva: 'título parado, sempre visível (opacity 0 só dentro do @keyframes)', cuidado: 'letra por letra, como máquina de escrever, fica fora (guia 07)', detectar: (t) => (t.textoDividido ?? 0) >= 20 },
  { id: 'transicao-de-pagina', nome: 'Transição entre páginas e estados', faz: 'a troca de rota ou de estado anima os elementos compartilhados em vez de piscar', onde: 'navegação e filtros', papel: 'apoio', referencias: ['rive', 'framer', 'linear', 'unseen'], biblioteca: 'View Transitions (mesmo documento é Baseline; entre documentos com @view-transition); Motion layoutId ou GSAP Flip quando o framework não ajuda', pesoKb: [0, 0], ousadiaMin: 1, perfis: TODOS, reserva: 'troca seca', cuidado: 'view-transition-name único por elemento visível', detectar: (t) => !!t.viewTransitions },
  { id: 'scroll-snap', nome: 'Seções que encaixam na rolagem', faz: 'cada seção de uma ideia encaixa na tela ao rolar', onde: 'seções de produto', papel: 'apoio', referencias: ['rive', 'runway', 'framer', 'arc', 'linear'], biblioteca: 'CSS scroll-snap-type: y proximity', pesoKb: [0, 0], ousadiaMin: 1, perfis: ['landing', 'vitrine'], reserva: 'nenhuma', cuidado: 'proximity, nunca mandatory; só em seções de uma tela', detectar: (t) => !!t.snap },
  { id: 'cursor-reativo', nome: 'Cursor próprio e magnético', faz: 'o cursor vira um círculo da marca que cresce sobre links e é atraído pelos botões; a cena reage à velocidade dele', onde: 'vitrine', papel: 'apoio', referencias: ['unseen', 'rive', 'framer', 'daylight'], biblioteca: 'JS de 2 KB (lerp no pointermove) sob @media (pointer: fine); mix-blend-mode: difference', pesoKb: [1, 3], ousadiaMin: 3, perfis: ['vitrine', 'landing'], reserva: 'cursor do sistema', cuidado: 'nunca em pagamento ou formulário (guia 07, regra 23); some no toque', detectar: (t) => !!t.cursor },
  { id: 'preloader-com-progresso', nome: 'Abertura com progresso', faz: 'contador ou barra enquanto a cena carrega, depois a página se revela', onde: 'antes do herói', papel: 'apoio', referencias: ['lusion', 'unseen'], biblioteca: 'JS próprio: progresso real dos assets (fetch com ReadableStream) e document.fonts.ready', pesoKb: [1, 2], ousadiaMin: 3, perfis: ['vitrine'], reserva: 'nenhuma: a página aparece direto', cuidado: 'só com cena WebGL acima de 2 MB; teto de 2,5 s; nunca em landing de conversão', detectar: (t) => (t.preloader ?? 0) >= 1 },
  { id: 'letreiro', nome: 'Letreiro contínuo', faz: 'faixa de logos, palavras ou números que corre sem parar e pausa no hover', onde: 'prova social e fecho de seção', papel: 'apoio', referencias: ['unseen', 'basement', 'framer', 'daylight', 'linear'], biblioteca: 'CSS: duas cópias do conteúdo e translateX(-50%) em loop', pesoKb: [0, 0], ousadiaMin: 2, perfis: ['landing', 'vitrine', 'portal'], reserva: 'faixa parada com rolagem horizontal (hosts que vetam animação sem fim)', cuidado: '20 a 40 s por volta; pausa no hover', detectar: (t) => !!t.letreiro },
  { id: 'profundidade-3d-css', nome: 'Perspectiva 3D em CSS', faz: 'cartão que inclina com o ponteiro, pilhas com profundidade, mockups rotacionados', onde: 'cartões, mockups e galerias', papel: 'apoio', referencias: ['daylight', 'unseen', 'framer'], biblioteca: 'CSS perspective com transform-style: preserve-3d; 1 KB de JS para o tilt', pesoKb: [0, 1], ousadiaMin: 2, perfis: ['landing', 'vitrine', 'portal', 'aplicativo'], reserva: 'sombra e translação', cuidado: 'rotação até 8 graus; will-change só durante o gesto', detectar: (_, ctx) => (ctx.transform3d ?? 0) >= 5 },
  { id: 'mascaras-e-filtros', nome: 'Máscaras, recortes e misturas', faz: 'imagens reveladas por clip-path, texto recortado sobre vídeo, misturas por mix-blend-mode, vidro por backdrop-filter', onde: 'herói, galerias e sobreposições', papel: 'apoio', referencias: ['framer', 'rive', 'arc', 'dropbox', 'daylight', 'runway'], biblioteca: 'CSS: clip-path, mask-image, mix-blend-mode, backdrop-filter', pesoKb: [0, 0], ousadiaMin: 2, perfis: TODOS, reserva: 'opaco', cuidado: 'backdrop-filter em até 3 superfícies por tela', detectar: (t) => (t.mascaras ?? 0) >= 10 || (t.filtros ?? 0) >= 10 || (t.misturas ?? 0) >= 3 },
  { id: 'som-de-interface', nome: 'Som de interface', faz: 'clique, troca e confirmação com som curto sintetizado, desligado até a pessoa ligar', onde: 'botões e transições de marca', papel: 'apoio', referencias: ['basement', 'dropbox'], biblioteca: 'Web Audio (osciladores, 0 KB), destravado no primeiro gesto, com botão de som visível', pesoKb: [0, 2], ousadiaMin: 3, perfis: ['vitrine', 'landing'], reserva: 'silêncio', cuidado: 'desligado por padrão; nada toca sem gesto', detectar: (t) => !!t.som },
  { id: 'atalhos-de-teclado', nome: 'Atalhos de teclado visíveis', faz: 'teclas abrem busca, criam item e navegam; a dica em kbd aparece no hover', onde: 'aplicativo e painel', papel: 'apoio', referencias: ['linear'], biblioteca: 'keydown com mapa de atalhos (1 KB) e elemento kbd', pesoKb: [1, 1], ousadiaMin: 1, perfis: ['aplicativo', 'painel'], reserva: 'menu', cuidado: 'nunca sobre campos de texto; a tecla ? lista os atalhos', detectar: (t) => (t.atalhos ?? 0) >= 1 },
];

export const tecnicaPorId = (id) => TECNICAS.find((t) => t.id === id) ?? null;
const resumo = ({ detectar, ...t }) => t;
const clampOusadia = (o) => Math.min(3, Math.max(1, Math.round(Number(o) || 2)));
const normalizaPerfil = (p) => (p === 'heroi' ? 'landing' : PERFIS_ASSINATURA.includes(p) ? p : 'landing');

// These cases inform recommendations. The measured inventory above still drives the screen audit.
const DIRECOES_CRIATIVAS = {
  demonstrar: {
    nome: 'Demonstração manipulável', referencia: 'Exat / Studio Size', url: 'https://studio-size.com/work/exat/',
    gesto: 'Deixe a pessoa alterar um atributo real do produto. A mesma amostra responde imediatamente.',
    composicao: 'Repita a mesma forma nos estados da amostra e destaque a propriedade que o controle altera.',
    reserva: 'Mostre dois estados comparáveis na própria página, com o atributo identificado.',
    prova: 'Altere o controle para dois valores, confira a mudança correspondente e retorne ao estado inicial.',
    tecnicas: ['rive', 'tipografia-brutal', 'narrativa-fixa', 'fonte-variavel-em-movimento', 'transicao-de-pagina', 'profundidade-3d-css', 'mascaras-e-filtros'],
  },
  narrar: {
    nome: 'Narrativa em capítulos com qualidade adaptável', referencia: 'Shopify Spring ’26 Editions', url: 'https://tympanus.net/codrops/2026/06/26/engineering-the-web-experience-behind-shopifys-spring-26-edition-everywhere/',
    gesto: 'Cada capítulo muda o estado de uma cena ligada ao conteúdo. Carregue o visual do capítulo ativo e, se couber, o seguinte.',
    composicao: 'Mantenha um motivo da marca entre os capítulos. Mude enquadramento, material ou escala quando a história avançar.',
    reserva: 'Mostre os mesmos capítulos em HTML com imagem estática e controles próprios de navegação.',
    prova: 'Abra um capítulo pelo link direto e confira a mesma informação com a cena ligada e desligada, em duas larguras.',
    tecnicas: ['narrativa-fixa', 'cena-webgl-fixa', 'tema-por-rolagem', 'video-cinematico', 'texto-dividido', 'transicao-de-pagina', 'mascaras-e-filtros', 'rolagem-virtual', 'scroll-snap', 'preloader-com-progresso'],
  },
  explorar: {
    nome: 'Descoberta por atributos do acervo', referencia: 'Pentagram Archive / AREA 17', url: 'https://area17.com/clients/pentagram',
    gesto: 'Deixe a pessoa combinar atributos reconhecíveis do acervo. A troca preserva o contexto e atualiza a URL.',
    composicao: 'Use amostras do próprio acervo nos filtros quando cor, forma ou material ajudar a escolher.',
    reserva: 'Use busca e lista filtrável com os mesmos metadados e links de cada item.',
    prova: 'Combine dois filtros, recarregue e volte no histórico. Confira os mesmos filtros e itens em cada estado.',
    tecnicas: ['transicao-de-pagina', 'mascaras-e-filtros', 'atalhos-de-teclado'],
  },
  investigar: {
    nome: 'Dados navegáveis com detalhe vinculado', referencia: 'Google Language Explorer / Hook', url: 'https://www.oneclub.org/awards/adcawards/-award/62623/language-explorer/',
    gesto: 'Selecione um dado na vista ou na lista e sincronize o detalhe. Use mapa ou globo quando a localização explicar o dado.',
    composicao: 'Repita a marca visual da seleção no gráfico, na lista e no detalhe.',
    reserva: 'Partilhe os mesmos filtros, identificadores e detalhes com uma lista ou tabela.',
    prova: 'Selecione o mesmo item na vista e na lista. Confira se o detalhe sustenta a mesma decisão, com período, denominador e fonte quando couber. Teste um filtro sem resultados.',
    tecnicas: ['transicao-de-pagina', 'atalhos-de-teclado'],
  },
  operar: {
    nome: 'Continuidade entre ação e resultado', referencia: 'Kanban do roadmap Leadlovers', url: 'https://brasilgeo.ai/roadmapleadlovers.html#kanban',
    gesto: 'Traga a primeira tarefa para perto da abertura e use a transição para mostrar onde a ação começou e onde terminou.',
    composicao: 'Dê destaque visual ao item que mudou e ao destino que recebeu a ação.',
    reserva: 'Exiba o destino, a confirmação e a reversão nos próprios controles e no estado do item.',
    prova: 'Meça a distância até a primeira ação. Execute a tarefa, recarregue para conferir a gravação e teste a reversão.',
    tecnicas: ['transicao-de-pagina', 'atalhos-de-teclado'],
  },
};
export const OBJETIVOS_CRIATIVOS = Object.keys(DIRECOES_CRIATIVAS);
const OBJETIVO_POR_PERFIL = { landing: 'demonstrar', vitrine: 'narrar', portal: 'explorar', painel: 'operar', aplicativo: 'operar', leitura: 'narrar' };
const CONTROLES_ROLAGEM = ['rolagem-virtual', 'scroll-snap'];

// mulberry32, so the plan of a seed is the same on every machine.
const aleatorio = (semente) => {
  let a = ((semente >>> 0) + 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const embaralhar = (lista, rnd) => {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
};

// Which catalog techniques a measured screen has: the `tecnicas` block of MEDIR plus the largest font,
// the 3D count and the profile of the page.
export function techniquesOnScreen(tecnicas, { maiorFontePx = 0, transform3d = 0, perfil = 'landing' } = {}) {
  if (!tecnicas) return [];
  const ctx = { maiorFontePx, transform3d, perfil: normalizaPerfil(perfil === 'leitura' ? 'leitura' : perfil) };
  return TECNICAS.filter((t) => { try { return !!t.detectar(tecnicas, ctx); } catch { return false; } }).map((t) => t.id);
}

// How many references use each technique (vanguard and product families together).
export function techniqueUsage(refs = REFERENCIAS) {
  const ids = new Set(refs.map((r) => r.id));
  return Object.fromEntries(TECNICAS.map((t) => [t.id, t.referencias.filter((r) => ids.has(r)).length]));
}

export function eligibleTechniques({ perfil = 'landing', ousadia = 2 } = {}) {
  const p = normalizaPerfil(perfil);
  const o = clampOusadia(ousadia);
  return TECNICAS.filter((t) => t.perfis.includes(p) && t.ousadiaMin <= o);
}

// What the screen has, what the references use and the page lacks (eligible for the profile and the
// boldness), ordered by how many references use it. `temAssinatura` is the gate the audit scores.
export function compareTechniques(presentes = [], { perfil = 'landing', ousadia = 3, refs = REFERENCIAS } = {}) {
  const uso = techniqueUsage(refs);
  const elegiveis = eligibleTechniques({ perfil, ousadia });
  const ausentes = elegiveis.filter((t) => !presentes.includes(t.id))
    .map((t) => ({ id: t.id, nome: t.nome, papel: t.papel, ousadiaMin: t.ousadiaMin, usoNasReferencias: uso[t.id] }))
    .sort((a, b) => b.usoNasReferencias - a.usoNasReferencias || a.ousadiaMin - b.ousadiaMin);
  return {
    presentes,
    assinaturas: presentes.filter((id) => tecnicaPorId(id)?.papel !== 'apoio'),
    apoios: presentes.filter((id) => tecnicaPorId(id)?.papel !== 'assinatura'),
    temAssinatura: presentes.some((id) => tecnicaPorId(id)?.papel !== 'apoio'),
    ausentes,
    cobertura: Number((presentes.filter((id) => elegiveis.some((t) => t.id === id)).length / Math.max(1, elegiveis.length)).toFixed(2)),
  };
}

// Rank by task before using the seed. Preserve measured work and use the upper estimate for every
// new technique. The budget is advisory and never charges existing techniques again.
export function signaturePlan({ perfil = 'landing', objetivo = null, ousadia = 2, semente = 0, presentes = [], stack = [], orcamentoKb = 700, pesoCenaKb = null, excluir = [] } = {}) {
  const p = normalizaPerfil(perfil);
  const o = clampOusadia(ousadia);
  const rnd = aleatorio(semente);
  const objetivoEscolhido = OBJETIVOS_CRIATIVOS.includes(objetivo) ? objetivo : OBJETIVO_POR_PERFIL[p];
  const { tecnicas, ...direcao } = DIRECOES_CRIATIVAS[objetivoEscolhido];
  const direcaoCriativa = { id: objetivoEscolhido, ...direcao };
  const afinidade = (t) => Number(tecnicas.includes(t.id));
  const jaNaTela = new Set(presentes);
  const presente = (t) => jaNaTela.has(t.id);
  const custo = (t) => {
    if (!t || presente(t)) return 0;
    return t.id === 'cena-webgl-fixa' && Number.isFinite(pesoCenaKb) ? Math.max(t.pesoKb[1], pesoCenaKb) : t.pesoKb[1];
  };
  const limite = Number.isFinite(orcamentoKb) ? Math.max(0, orcamentoKb) : 700;
  const elegiveis = TECNICAS.filter((t) => t.perfis.includes(p) && !excluir.includes(t.id) && (presente(t) || t.ousadiaMin <= o));
  const assinaturas = embaralhar(elegiveis.filter((t) => t.papel !== 'apoio'), rnd).sort((a, b) => afinidade(b) - afinidade(a));
  const assinatura = assinaturas.find(presente) ?? assinaturas.find((t) => afinidade(t) && custo(t) <= limite) ?? null;
  const mantida = Boolean(assinatura && presente(assinatura));
  const quantos = { 1: 2, 2: 3, 3: 4 }[o];
  const candidatos = embaralhar(elegiveis.filter((t) => t.papel !== 'assinatura' && t.id !== assinatura?.id), rnd);
  const apoios = candidatos.filter(presente);
  const temCena = assinatura?.id === 'cena-webgl-fixa' || jaNaTela.has('cena-webgl-fixa');
  let temControleRolagem = CONTROLES_ROLAGEM.some((id) => jaNaTela.has(id));
  let peso = custo(assinatura);
  for (const t of candidatos.filter((c) => !presente(c))) {
    if (apoios.length >= quantos) break;
    if (!afinidade(t) || peso + custo(t) > limite) continue;
    if (t.id === 'preloader-com-progresso' && !(temCena && Number.isFinite(pesoCenaKb) && pesoCenaKb > 2000)) continue;
    const controlaRolagem = CONTROLES_ROLAGEM.includes(t.id);
    if (controlaRolagem && temControleRolagem) continue;
    apoios.push(t);
    peso += custo(t);
    temControleRolagem ||= controlaRolagem;
  }
  const react = stack.some((s) => /react|next/i.test(String(s)));
  const biblioteca = (t) => react && t.id === 'rive' ? '@rive-app/react-canvas com arquivo .riv' : t.biblioteca;
  const linha = (t) => presente(t)
    ? `Preserve o efeito já sinalizado como **${t.nome}** e confirme como ele funciona no destino.`
    : `**${t.nome}** (${t.faz}). Use ${biblioteca(t)}. Como reserva, ${t.reserva}.`;
  const linhas = [
    assinatura
      ? `- Assinatura do herói${mantida ? ' (já existe na tela)' : ''}. ${linha(assinatura)}`
      : '- Assinatura do herói. A interação proposta pode entrar com os próprios controles da página.',
    `- **${direcao.nome}**. ${direcao.gesto} ${direcao.composicao} [${direcao.referencia}](${direcao.url})`,
    `- ${direcao.reserva}`,
    `- Para verificar, ${direcao.prova[0].toLowerCase()}${direcao.prova.slice(1)}`,
    `- Técnicas de apoio (${apoios.length}).`,
    ...apoios.map((t) => `  - ${linha(t)}`),
    `- As técnicas novas do catálogo somam até ${peso} KB estimados, com orçamento de ${limite} KB. Use os cuidados do guia 44 e meça a adaptação no destino.`,
  ];
  return { perfil: p, ousadia: o, semente, direcaoCriativa, assinatura: assinatura ? resumo(assinatura) : null, assinaturaMantida: mantida, apoios: apoios.map(resumo), orcamentoKb: limite, pesoKbMax: peso, linhas };
}

// The catalog as a markdown table, for the CLI and the guide.
export function techniquesTable(refs = REFERENCIAS) {
  const uso = techniqueUsage(refs);
  return [
    '| Técnica | Papel | Onde | Ousadia | Perfis | Peso (KB) | Referências | Reserva |',
    '|---|---|---|---|---|---|---|---|',
    ...TECNICAS.map((t) => `| ${t.nome} (\`${t.id}\`) | ${t.papel} | ${t.onde} | ${t.ousadiaMin} | ${t.perfis.join(', ')} | ${t.pesoKb[0]} a ${t.pesoKb[1]} | ${uso[t.id]}: ${t.referencias.join(', ')} | ${t.reserva} |`),
  ].join('\n');
}
