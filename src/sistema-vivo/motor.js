// Runtime of the living-system page: one deterministic simulation drives the fleet of robots, the
// packets on the architecture, the GPU data flow, the orbit of integrations, the UML sequence and state
// machine, the KPIs and the roadmap. Plain browser JavaScript, no dependency. The page generator wraps
// this file in one function together with the pure algorithms of the repository and the data below.
// It runs inside montarRuntime(RAIZ, ESPEC, ICONES, PALETA, OPCOES): RAIZ is the document (page) or the
// element an app hands in; destruir() stops the loop, observers, listeners and GPU contexts.
/* global RAIZ, OPCOES, ESPEC, ICONES, PALETA, initWork, stepWork, workMetrics, sequenceFromWork, sequenceTimeline,
   fleetGrid, semanticZoom, orbitLayout, logoNormalize, liveSceneRenderer, keynoteActs, liveLoopPlan,
   ESTADOS_DE_TRABALHO, TRANSICOES_DE_TRABALHO, CAMADAS_DE_DESENHO */

const TAU = Math.PI * 2;
const PHI = 0.6180339887;
const fmt = new Intl.NumberFormat('pt-BR');
const fmt1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const $ = (s, raiz = RAIZ) => raiz.querySelector(s);
const $$ = (s, raiz = RAIZ) => [...raiz.querySelectorAll(s)];
const PAGINA = RAIZ === document;
const OBSERVADORES = [];
const observar = (o) => {
  OBSERVADORES.push(o);
  return o;
};
const ABORTAR = new AbortController();
// Every listener of the scene leaves with destruir(), so a remount never doubles a button's action.
const ouvir = (alvo, tipo, fn, extra = {}) => alvo?.addEventListener(tipo, fn, { ...extra, signal: ABORTAR.signal });
let parado = false;
let idQuadro = 0;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const suave = (t) => t * t * (3 - 2 * t);
const FONTE = '"Geist", "Segoe UI", sans-serif';
const MONO = '"Geist Mono", "Cascadia Mono", monospace';
const estreito = () => innerWidth < 1100;

// ---------------------------------------------------------------------------------------------------
// Colors arrive resolved to hex by the generator (canvas and WebGL do not read oklch or var()).
const RGB = {};
function rgbDe(hex) {
  if (RGB[hex]) return RGB[hex];
  const h = hex.replace('#', '');
  const v = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  RGB[hex] = v;
  return v;
}
const rgba = (hex, a) => {
  const [r, g, b] = rgbDe(hex);
  return `rgba(${r},${g},${b},${a})`;
};
const COR_ESTADO = PALETA.estados;
const ACENTO = PALETA.acentos;

// Icons: Lucide paths on a 24 grid, stroked.
const CAMINHOS = {};
const caminho = (nome) => (CAMINHOS[nome] ??= new Path2D(ICONES[nome] ?? ICONES['circle-dot']));
function icone(ctx, nome, x, y, tam, cor, traco = 2) {
  ctx.save();
  ctx.translate(x - tam / 2, y - tam / 2);
  const k = tam / 24;
  ctx.scale(k, k);
  ctx.lineWidth = traco;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = cor;
  ctx.stroke(caminho(nome));
  ctx.restore();
}

// Sprites drawn once and reused with drawImage.
const SPRITES = new Map();
function sprite(chave, lado, desenhar) {
  let s = SPRITES.get(chave);
  if (!s) {
    s = document.createElement('canvas');
    s.width = s.height = Math.max(1, Math.ceil(lado));
    desenhar(s.getContext('2d'), s.width);
    SPRITES.set(chave, s);
  }
  return s;
}
const brilho = (cor, raio = 16) => sprite(`brilho|${cor}|${raio}`, raio * 2, (c, l) => {
  const g = c.createRadialGradient(l / 2, l / 2, 0, l / 2, l / 2, l / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.18, rgba(cor, 0.95));
  g.addColorStop(0.45, rgba(cor, 0.35));
  g.addColorStop(1, rgba(cor, 0));
  c.fillStyle = g;
  c.fillRect(0, 0, l, l);
});

function caber(ctx, t, max, fonte) {
  if (fonte) ctx.font = fonte;
  if (ctx.measureText(t).width <= max) return t;
  let s = t;
  while (s.length > 1 && ctx.measureText(`${s}…`).width > max) s = s.slice(0, -1);
  return `${s.trimEnd()}…`;
}

function retangulo(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function texto(ctx, t, x, y, { tam = 12, peso = 500, cor = PALETA.tinta, alinhar = 'left', base = 'middle', mono = false, alfa = 1 } = {}) {
  const antes = ctx.globalAlpha;
  ctx.globalAlpha = antes * alfa;
  ctx.font = `${peso} ${tam}px ${mono ? MONO : FONTE}`;
  ctx.fillStyle = cor;
  ctx.textAlign = alinhar;
  ctx.textBaseline = base;
  ctx.fillText(t, x, y);
  ctx.globalAlpha = antes;
}

// ---------------------------------------------------------------------------------------------------
// Paths for packets and particles: polyline with cumulative lengths.
function rota(pts) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, total: cum[cum.length - 1] || 1 };
}
function pontoNa(r, s) {
  const { pts, cum } = r;
  for (let i = 1; i < pts.length; i++) {
    if (s <= cum[i] || i === pts.length - 1) {
      const seg = cum[i] - cum[i - 1] || 1;
      const u = clamp((s - cum[i - 1]) / seg, 0, 1);
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
    }
  }
  return pts[pts.length - 1];
}

// ---------------------------------------------------------------------------------------------------
// State of the show.
const FERRAMENTAS = ESPEC.ferramentas;
const NOME_FERRAMENTA = Object.fromEntries(FERRAMENTAS.map((f) => [f.id, f.nome]));
const ICONE_FERRAMENTA = Object.fromEntries(FERRAMENTAS.map((f) => [f.id, f.icone]));
const INDICE_FERRAMENTA = Object.fromEntries(FERRAMENTAS.map((f, i) => [f.id, i]));
const ESTADO_INFO = Object.fromEntries(ESTADOS_DE_TRABALHO.map((e) => [e.id, e]));
const nomeAgente = (i) => `A${String(i + 1).padStart(3, '0')}`;

const show = {
  pausado: false,
  velocidade: 1,
  tReal: 0,
  tSim: 0,
  sim: null,
  alvoAgentes: ESPEC.agentes,
  inicioFrota: Math.min(12, ESPEC.agentes),
  atos: keynoteActs({ duracaoS: ESPEC.duracaoS }),
  tAto: 0,
  ato: 0,
  continuo: false,
  pacotes: [],
  recentes: [],
  logTarefas: new Map(),
  limpeza: [],
  janelaConclusoes: [],
  ultimosW: [],
  serie: { vazao: [], andamento: [], utilizacao: [] },
  kpi: { concluidas: 0, andamento: 0, fila: 0, vazao: 0, w: 0, p95: 0, utilizacao: 0, reprovadas: 0 },
  exibido: { concluidas: 0, andamento: 0, fila: 0, vazao: 0, w: 0, p95: 0, utilizacao: 0, reprovadas: 0 },
  transicoes: new Map(),
  fichas: [],
  orbitaPacotes: [],
  logoAceso: new Map(),
  amostra: 1,
  medidor: { quadros: [], custo: [], longos: 0 },
  camadas: null,
  fluxoGpu: true,
  falhaBase: ESPEC.falha,
};

function reiniciar() {
  show.sim = initWork({ agentes: show.inicioFrota, servicoMedioS: ESPEC.servicoMedioS, utilizacaoAlvo: ESPEC.utilizacao, falha: ESPEC.falha, ferramentas: FERRAMENTAS, semente: ESPEC.semente });
  show.tSim = 0;
  show.tAto = 0;
  show.ato = 0;
  show.continuo = false;
  show.pacotes = [];
  show.recentes = [];
  show.logTarefas.clear();
  show.limpeza = [];
  show.janelaConclusoes = [];
  show.ultimosW = [];
  show.fichas = [];
  show.orbitaPacotes = [];
  show.transicoes.clear();
  for (const k of Object.keys(show.serie)) show.serie[k] = [];
  for (const k of Object.keys(show.kpi)) show.kpi[k] = show.exibido[k] = 0;
  foco.tarefa = null;
  foco.msgs = [];
  atualizarAtosDom(true);
}

// Grow or shrink the fleet without stopping it: new agents join free; only free agents at the end leave.
function ajustarFrota(n) {
  const s = show.sim;
  if (n > s.agentes.length) {
    const novos = Array.from({ length: n - s.agentes.length }, (_, k) => ({ id: s.agentes.length + k, estado: 'livre', tarefa: null, desde: s.t, fim: Infinity, ferramenta: null, tentativa: 0 }));
    show.sim = { ...s, agentes: s.agentes.concat(novos) };
  } else if (n < s.agentes.length) {
    const ag = [...s.agentes];
    while (ag.length > n && ag[ag.length - 1].estado === 'livre') ag.pop();
    if (ag.length === s.agentes.length) return;
    show.sim = { ...s, agentes: ag };
  } else return;
  const total = show.sim.agentes.length;
  show.sim.opcoes = { ...show.sim.opcoes, agentes: total, lambda: (show.sim.opcoes.utilizacaoAlvo * total) / show.sim.opcoes.tempoMedio };
  painelArq.relayout = true;
}

// ---------------------------------------------------------------------------------------------------
// Panels: each one is a box with its own canvas, measured by ResizeObserver and skipped off screen.
const PAINEIS = [];
function criarPainel(id, desenhar, aoMedir) {
  const caixa = $(`#${id}`);
  const canvas = $('canvas.c2d', caixa);
  const p = { id, caixa, canvas, ctx: canvas.getContext('2d'), w: 0, h: 0, dpr: 1, visivel: true, desenhar, aoMedir, relayout: true };
  observar(new ResizeObserver(() => medirPainel(p))).observe(caixa);
  observar(new IntersectionObserver(([e]) => { p.visivel = e.isIntersecting; }, { rootMargin: '120px' })).observe(caixa);
  medirPainel(p);
  PAINEIS.push(p);
  return p;
}
function medirPainel(p) {
  const r = p.caixa.getBoundingClientRect();
  if (!r.width || !r.height) return;
  p.w = r.width;
  p.h = r.height;
  p.dpr = Math.min(devicePixelRatio || 1, estreito() ? 1.5 : 2, show.dprMax ?? 2);
  p.canvas.width = Math.round(p.w * p.dpr);
  p.canvas.height = Math.round(p.h * p.dpr);
  p.relayout = true;
  p.aoMedir?.(p);
}
function comecar(p) {
  const { ctx } = p;
  ctx.setTransform(p.dpr, 0, 0, p.dpr, 0, 0);
  ctx.clearRect(0, 0, p.w, p.h);
  return ctx;
}
function tituloPainel(ctx, t, sub, x = 18, y = 22, nomeIcone = null) {
  let dx = x;
  if (nomeIcone) {
    icone(ctx, nomeIcone, x + 8, y, 16, ACENTO.entrada, 2);
    dx += 24;
  }
  texto(ctx, t, dx, y, { tam: 14, peso: 640, cor: PALETA.tinta });
  if (sub) texto(ctx, sub, dx + ctx.measureText(t).width + 10, y + 0.5, { tam: 12, peso: 450, cor: PALETA.tinta2 });
}

// ---------------------------------------------------------------------------------------------------
// Architecture: inputs, orchestrator, verification, fleet and tools, in columns (wide) or rows (narrow).
let L = null;

function layoutArquitetura(w, h, n) {
  const largo = w >= 760;
  const lay = { largo, w, h };
  if (largo) {
    const colE = clamp(w * 0.085, 70, 110);
    const colO = colE + clamp(w * 0.17, 140, 200);
    const fx = colO + 96;
    const fw = Math.max(200, w * 0.73 - fx);
    const colF = w - clamp(w * 0.11, 84, 120);
    lay.cabecalhos = [
      { x: colE, texto: 'Entrada', icone: 'inbox' },
      { x: colO, texto: 'Orquestração', icone: 'workflow' },
      { x: fx + fw / 2, texto: 'Frota de agentes', icone: 'bot', frota: true },
      { x: colF, texto: 'Ferramentas', icone: 'wrench' },
    ];
    lay.topo = 64;
    const altUtil = h - lay.topo - 64;
    lay.entradas = ESPEC.entradas.map((e, i) => ({ ...e, cx: colE, cy: lay.topo + altUtil * ((i + 0.5) / ESPEC.entradas.length), w: 124, h: 46 }));
    lay.orq = { cx: colO, cy: lay.topo + altUtil * 0.34, w: 172, h: 104, nome: ESPEC.nucleo.nome, icone: ESPEC.nucleo.icone };
    lay.ver = { cx: colO, cy: lay.topo + altUtil * 0.84, w: 150, h: 58, nome: 'Verificação', icone: 'list-checks' };
    lay.frota = { x: fx, y: lay.topo, w: fw, h: altUtil };
    lay.busE = fx - 16;
    lay.busD = fx + fw + 16;
    lay.ferramentas = FERRAMENTAS.map((f, i) => ({ ...f, cx: colF, cy: lay.topo + altUtil * ((i + 0.5) / FERRAMENTAS.length), w: 150, h: 44 }));
  } else {
    const m = 14;
    lay.topo = 46;
    const ew = (w - m * 2 - 8 * (ESPEC.entradas.length - 1)) / ESPEC.entradas.length;
    lay.entradas = ESPEC.entradas.map((e, i) => ({ ...e, cx: m + ew / 2 + i * (ew + 8), cy: 74, w: ew, h: 42 }));
    lay.orq = { cx: w * 0.3, cy: 160, w: Math.min(170, w * 0.44), h: 78, nome: ESPEC.nucleo.nome, icone: ESPEC.nucleo.icone };
    lay.ver = { cx: w * 0.76, cy: 160, w: Math.min(150, w * 0.4), h: 58, nome: 'Verificação', icone: 'list-checks' };
    const fy = 236;
    const fh = h - fy - 168;
    lay.frota = { x: m, y: fy, w: w - m * 2, h: fh };
    lay.busE = fy - 14;
    lay.busD = fy + fh + 14;
    const fw3 = (w - m * 2 - 16) / 3;
    lay.ferramentas = FERRAMENTAS.map((f, i) => ({ ...f, cx: m + fw3 / 2 + (i % 3) * (fw3 + 8), cy: h - 112 + Math.floor(i / 3) * 54, w: fw3, h: 42 }));
    lay.cabecalhos = [];
  }
  const g = fleetGrid(Math.max(1, n), { largura: lay.frota.w, altura: lay.frota.h, vao: 0.16 });
  const lado = Math.min(g.ladoPx, 92);
  const cel = g.celulaPx;
  lay.grade = {
    cols: g.colunas, linhas: g.linhas, cel, lado, nivel: semanticZoom(lado).nivel,
    ox: lay.frota.x + (lay.frota.w - g.colunas * cel) / 2,
    oy: lay.frota.y + (lay.frota.h - g.linhas * cel) / 2,
  };
  return lay;
}

function centroAgente(i) {
  const { cols, cel, ox, oy } = L.grade;
  return [ox + (i % cols) * cel + cel / 2, oy + Math.floor(i / cols) * cel + cel / 2];
}

const borda = (no, lado) => {
  if (lado === 'esq') return [no.cx - no.w / 2, no.cy];
  if (lado === 'dir') return [no.cx + no.w / 2, no.cy];
  if (lado === 'cima') return [no.cx, no.cy - no.h / 2];
  return [no.cx, no.cy + no.h / 2];
};

// Orthogonal routes between nodes, through the buses beside (wide) or above and below (narrow) the fleet.
const ROTAS = {
  entradaOrq(e) {
    const a = borda(e, L.largo ? 'dir' : 'baixo');
    const b = borda(L.orq, L.largo ? 'esq' : 'cima');
    if (L.largo) {
      const xm = (a[0] + b[0]) / 2;
      return [a, [xm, a[1]], [xm, b[1]], b];
    }
    const ym = (a[1] + b[1]) / 2;
    return [a, [a[0], ym], [b[0], ym], b];
  },
  orqAgente(i) {
    const [x, y] = centroAgente(i);
    const r = L.grade.lado / 2;
    if (L.largo) {
      const a = borda(L.orq, 'dir');
      return [a, [L.busE, a[1]], [L.busE, y], [x - r, y]];
    }
    const a = borda(L.orq, 'baixo');
    return [a, [a[0], L.busE], [x, L.busE], [x, y - r]];
  },
  agenteFerramenta(i, f) {
    const [x, y] = centroAgente(i);
    const r = L.grade.lado / 2;
    const t = L.ferramentas[f];
    if (L.largo) {
      const b = borda(t, 'esq');
      return [[x + r, y], [L.busD, y], [L.busD, b[1]], b];
    }
    const b = borda(t, 'cima');
    return [[x, y + r], [x, L.busD], [b[0], L.busD], b];
  },
  agenteVer(i) {
    const [x, y] = centroAgente(i);
    const r = L.grade.lado / 2;
    if (L.largo) {
      const b = borda(L.ver, 'dir');
      return [[x - r, y], [L.busE, y], [L.busE, b[1]], b];
    }
    const b = borda(L.ver, 'baixo');
    return [[x, y - r], [x, L.busE], [b[0], L.busE], b];
  },
  agenteOrq(i) {
    return ROTAS.orqAgente(i).reverse();
  },
  orqEntrada(e) {
    return ROTAS.entradaOrq(e).reverse();
  },
};

// GPU flow routes: the streams that carry the mass of data across the architecture.
function rotasDeFluxo() {
  const out = [];
  const { grade } = L;
  for (const e of L.entradas) out.push({ pts: ROTAS.entradaOrq(e), cor: 0, peso: 1.2 });
  const linhas = Math.min(6, grade.linhas);
  for (let k = 0; k < linhas; k++) {
    const r = Math.round(((k + 0.5) / linhas) * (grade.linhas - 1));
    const i = Math.min(show.sim.agentes.length - 1, r * grade.cols);
    out.push({ pts: ROTAS.orqAgente(i), cor: 0, peso: 1 });
    const f = k % L.ferramentas.length;
    out.push({ pts: ROTAS.agenteFerramenta(Math.min(show.sim.agentes.length - 1, i + grade.cols - 1), f), cor: 1, peso: 1.4 });
    out.push({ pts: ROTAS.agenteFerramenta(Math.min(show.sim.agentes.length - 1, i + grade.cols - 1), f).reverse(), cor: 2, peso: 1 });
  }
  for (let k = 0; k < Math.min(4, grade.linhas); k++) {
    const y = grade.oy + ((k + 1) / (Math.min(4, grade.linhas) + 1)) * grade.linhas * grade.cel;
    const x0 = grade.ox - 4;
    const x1 = grade.ox + grade.cols * grade.cel + 4;
    if (L.largo) out.push({ pts: [[x0, y], [x1, y]], cor: 3, peso: 0.9 });
    else {
      const x = grade.ox + ((k + 1) / 5) * grade.cols * grade.cel;
      out.push({ pts: [[x, grade.oy - 4], [x, grade.oy + grade.linhas * grade.cel + 4]], cor: 3, peso: 0.9 });
    }
  }
  out.push({ pts: ROTAS.agenteVer(Math.max(0, show.sim.agentes.length - 1)), cor: 3, peso: 0.8 });
  return out.slice(0, 32);
}

// ---------------------------------------------------------------------------------------------------
// WebGL2 data flow: positions computed in the vertex shader from static attributes and one time uniform.
const VS = `#version 300 es
precision highp float;
layout(location=0) in float aC; layout(location=1) in float aF; layout(location=2) in float aV;
layout(location=3) in float aT; layout(location=4) in float aK;
uniform vec4 uP[64]; uniform vec4 uC[32]; uniform float uTempo; uniform vec2 uTela; uniform float uDpr;
uniform vec3 uCor[4]; uniform float uAlfa;
out vec3 vCor; out float vA;
vec2 ponto(int c, int k) { vec4 q = uP[c * 2 + k / 2]; return (k % 2 == 0) ? q.xy : q.zw; }
void main() {
  int c = int(aC + 0.5);
  vec4 cum = uC[c];
  float total = max(cum.w, 1.0);
  float u = fract(aF + uTempo * aV / total);
  float s = u * total;
  vec2 p;
  if (s <= cum.y) p = mix(ponto(c, 0), ponto(c, 1), s / max(cum.y, 0.001));
  else if (s <= cum.z) p = mix(ponto(c, 1), ponto(c, 2), (s - cum.y) / max(cum.z - cum.y, 0.001));
  else p = mix(ponto(c, 2), ponto(c, 3), (s - cum.z) / max(cum.w - cum.z, 0.001));
  vec2 clip = p / uTela * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = aT * uDpr;
  vCor = uCor[int(aK + 0.5)];
  vA = uAlfa * smoothstep(0.0, 0.06, u) * (1.0 - smoothstep(0.94, 1.0, u));
}`;
const FS = `#version 300 es
precision mediump float;
in vec3 vCor; in float vA; out vec4 o;
void main() {
  float r = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, r);
  a *= a;
  o = vec4(vCor * a * vA, a * vA);
}`;

function criarFluxoGpu(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const compilar = (tipo, fonte) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  try {
    gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) {
    console.warn('Fluxo em WebGL2 indisponível:', e.message);
    return null;
  }
  const u = Object.fromEntries(['uP', 'uC', 'uTempo', 'uTela', 'uDpr', 'uCor', 'uAlfa'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  const vao = gl.createVertexArray();
  const buf = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  for (let k = 0; k < 5; k++) {
    gl.enableVertexAttribArray(k);
    gl.vertexAttribPointer(k, 1, gl.FLOAT, false, 20, k * 4);
  }
  gl.bindVertexArray(null);
  const cores = new Float32Array([ACENTO.entrada, ACENTO.chamada, ACENTO.resposta, ACENTO.verificacao].flatMap((h) => rgbDe(h).map((v) => v / 255)));
  const fg = { gl, n: 0, rotas: [], chave: '' };
  fg.definir = (rotas, n, semente = 7) => {
    const P = new Float32Array(64 * 4);
    const C = new Float32Array(32 * 4);
    rotas.forEach((r, c) => {
      const pts = [...r.pts];
      while (pts.length < 4) pts.push(pts[pts.length - 1]);
      const rr = rota(pts.slice(0, 4));
      P.set([pts[0][0], pts[0][1], pts[1][0], pts[1][1]], c * 8);
      P.set([pts[2][0], pts[2][1], pts[3][0], pts[3][1]], c * 8 + 4);
      C.set([0, rr.cum[1], rr.cum[2], rr.cum[3]], c * 4);
    });
    fg.P = P;
    fg.C = C;
    if (n !== fg.n || rotas.length !== fg.rotas.length) {
      let a = semente >>> 0;
      const rnd = () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      const soma = rotas.reduce((s, r) => s + r.peso, 0);
      const dados = new Float32Array(n * 5);
      let k = 0;
      rotas.forEach((r, c) => {
        const q = c === rotas.length - 1 ? n - k : Math.round((n * r.peso) / soma);
        for (let j = 0; j < q && k < n; j++, k++) {
          dados.set([c, rnd(), 70 + rnd() * 120, 1.2 + rnd() * rnd() * 3.4, rnd() < 0.85 ? r.cor : (r.cor + 1) % 4], k * 5);
        }
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW);
      fg.n = n;
    }
    fg.rotas = rotas;
  };
  fg.desenhar = (w, h, dpr, tempo, alfa) => {
    const W = Math.round(w * dpr);
    const H = Math.round(h * dpr);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!fg.n || alfa <= 0.001) return;
    gl.useProgram(prog);
    gl.uniform4fv(u.uP, fg.P);
    gl.uniform4fv(u.uC, fg.C);
    gl.uniform1f(u.uTempo, tempo);
    gl.uniform2f(u.uTela, w, h);
    gl.uniform1f(u.uDpr, dpr);
    gl.uniform3fv(u.uCor, cores);
    gl.uniform1f(u.uAlfa, alfa);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.POINTS, 0, fg.n);
    gl.bindVertexArray(null);
  };
  return fg;
}

// ---------------------------------------------------------------------------------------------------
// Fleet: robots drawn in full when the cell is large; sprites on an offscreen layer when it is small.
const frotaCache = { canvas: document.createElement('canvas'), chave: '', estados: [] };

function desenharRobo(ctx, x, y, S, ag, i, tR, tSim) {
  const cor = COR_ESTADO[ag.estado];
  const fase = (i * PHI) % 1;
  const prog = ag.fim === Infinity ? 0 : clamp((tSim - ag.desde) / Math.max(0.001, ag.fim - ag.desde), 0, 1);
  const mov = ESTADO_INFO[ag.estado].movimento;
  const base = ctx.globalAlpha;
  let dx = 0;
  let escala = 1;
  if (mov === 'tremor') dx = Math.sin(tR * 70 + i) * S * 0.025;
  if (mov === 'respira') escala = 1 + Math.sin((tR / 4 + fase) * TAU) * 0.025;
  ctx.save();
  ctx.translate(x + dx, y);
  ctx.scale(escala, escala);
  if (mov === 'brilho' || mov === 'tremor') {
    const b = brilho(cor, 24);
    ctx.globalAlpha = base * 0.55 * (1 - prog);
    ctx.drawImage(b, -S * 0.7, -S * 0.7, S * 1.4, S * 1.4);
    ctx.globalAlpha = base;
  }
  // progress ring
  ctx.lineWidth = Math.max(1.4, S * 0.03);
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.beginPath();
  ctx.arc(0, 0, S * 0.47, 0, TAU);
  ctx.stroke();
  if (prog > 0) {
    ctx.strokeStyle = rgba(cor, 0.9);
    ctx.beginPath();
    ctx.arc(0, 0, S * 0.47, -Math.PI / 2, -Math.PI / 2 + prog * TAU);
    ctx.stroke();
  }
  if (mov === 'gira') {
    const a = tR * 5 + fase * TAU;
    ctx.strokeStyle = rgba(cor, 0.9);
    ctx.lineWidth = Math.max(2, S * 0.05);
    ctx.beginPath();
    ctx.arc(0, 0, S * 0.47, a, a + 0.7);
    ctx.stroke();
  }
  // antenna and LED
  ctx.strokeStyle = rgba(cor, 0.8);
  ctx.lineWidth = Math.max(1, S * 0.025);
  ctx.beginPath();
  ctx.moveTo(0, -S * 0.26);
  ctx.lineTo(0, -S * 0.36);
  ctx.stroke();
  const pulso = mov === 'pulsa' ? 0.5 + 0.5 * Math.sin((tR * 2.4 + fase) * TAU) : 0.8;
  ctx.globalAlpha = base * (0.45 + 0.55 * pulso);
  const led = brilho(cor, 16);
  ctx.drawImage(led, -S * 0.11, -S * 0.49, S * 0.22, S * 0.22);
  ctx.globalAlpha = base;
  // head
  retangulo(ctx, -S * 0.33, -S * 0.27, S * 0.66, S * 0.5, S * 0.14);
  ctx.fillStyle = PALETA.cartao;
  ctx.fill();
  ctx.lineWidth = Math.max(1.2, S * 0.032);
  ctx.strokeStyle = rgba(cor, 0.95);
  ctx.stroke();
  // ears
  ctx.fillStyle = rgba(cor, 0.7);
  ctx.fillRect(-S * 0.39, -S * 0.08, S * 0.06, S * 0.14);
  ctx.fillRect(S * 0.33, -S * 0.08, S * 0.06, S * 0.14);
  // visor
  retangulo(ctx, -S * 0.24, -S * 0.17, S * 0.48, S * 0.2, S * 0.08);
  ctx.fillStyle = rgba(cor, 0.16);
  ctx.fill();
  const piscar = (tR + fase * 5.5) % 5.5 < 0.14;
  ctx.fillStyle = cor;
  for (const sx of [-1, 1]) {
    if (piscar) ctx.fillRect(sx * S * 0.11 - S * 0.05, -S * 0.075, S * 0.1, S * 0.018);
    else {
      ctx.beginPath();
      ctx.arc(sx * S * 0.11, -S * 0.07, S * 0.045, 0, TAU);
      ctx.fill();
    }
  }
  if (mov === 'varre') {
    const vx = Math.sin((tR * 1.6 + fase) * TAU) * S * 0.2;
    ctx.fillStyle = rgba(cor, 0.55);
    ctx.fillRect(vx - S * 0.012, -S * 0.16, S * 0.024, S * 0.18);
  }
  // mouth bar: phase progress
  retangulo(ctx, -S * 0.18, S * 0.08, S * 0.36, S * 0.045, S * 0.02);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  if (prog > 0) {
    retangulo(ctx, -S * 0.18, S * 0.08, S * 0.36 * prog, S * 0.045, S * 0.02);
    ctx.fillStyle = cor;
    ctx.fill();
  }
  // tool badge
  if (ag.ferramenta && (ag.estado === 'ferramenta' || ag.estado === 'aguardando')) {
    ctx.beginPath();
    ctx.arc(S * 0.31, S * 0.27, S * 0.15, 0, TAU);
    ctx.fillStyle = ACENTO.chamada;
    ctx.fill();
    if (S >= 40) icone(ctx, ICONE_FERRAMENTA[ag.ferramenta], S * 0.31, S * 0.27, S * 0.17, PALETA.fundo, 2.6);
  }
  ctx.restore();
  if (S >= 52) texto(ctx, nomeAgente(i), x, y + S * 0.58, { tam: Math.max(10, S * 0.12), peso: 600, cor: PALETA.tinta2, alinhar: 'center', mono: true });
}

function spriteAgente(estado, nivel, lado, dpr) {
  return sprite(`ag|${estado}|${nivel}|${lado.toFixed(1)}|${dpr}`, (lado + 4) * dpr, (c) => {
    c.scale(dpr, dpr);
    const cor = COR_ESTADO[estado];
    const s = lado;
    const o = 2;
    if (nivel === 'icone') {
      c.beginPath();
      c.roundRect(o, o + s * 0.08, s, s * 0.84, s * 0.22);
      c.fillStyle = estado === 'livre' ? PALETA.cartao : rgba(cor, 0.22);
      c.fill();
      c.lineWidth = Math.max(1, s * 0.08);
      c.strokeStyle = rgba(cor, estado === 'livre' ? 0.55 : 1);
      c.stroke();
      c.fillStyle = cor;
      for (const sx of [0.33, 0.67]) {
        c.beginPath();
        c.arc(o + s * sx, o + s * 0.45, Math.max(0.8, s * 0.09), 0, TAU);
        c.fill();
      }
    } else {
      c.beginPath();
      c.roundRect(o, o, s, s, Math.max(1, s * 0.25));
      c.fillStyle = rgba(cor, estado === 'livre' ? 0.35 : 0.95);
      c.fill();
    }
  });
}

// Fleet above 3.000 robots in PixiJS, when the app hands the module in (OPCOES.pixi): one ParticleContainer
// with a white glyph tinted per state; positions are rewritten only when the grid changes and tints only for
// the agents that changed. The 2D canvas keeps edges, nodes, packets and sparkles on top.
const LIMIAR_PIXI = 3000;
let frotaPixi = null;
let frotaPixiCarregando = false;
const TINTA = Object.fromEntries(Object.entries(COR_ESTADO).map(([k, h]) => [k, parseInt(h.slice(1), 16)]));
async function prepararFrotaPixi() {
  const PIXI = OPCOES.pixi;
  if (!PIXI || frotaPixi || frotaPixiCarregando) return;
  frotaPixiCarregando = true;
  try {
    const app = new PIXI.Application();
    await app.init({ width: painelArq.w, height: painelArq.h, backgroundAlpha: 0, resolution: painelArq.dpr, autoDensity: true, antialias: false, preference: 'webgl', autoStart: false });
    if (parado) {
      app.destroy(true);
      return;
    }
    app.canvas.className = 'cpixi';
    painelArq.caixa.insertBefore(app.canvas, painelArq.canvas);
    const glifo = document.createElement('canvas');
    glifo.width = glifo.height = 32;
    const g = glifo.getContext('2d');
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.roundRect(2, 2, 28, 28, 7);
    g.fill();
    const textura = PIXI.Texture.from(glifo);
    const pc = new PIXI.ParticleContainer({ dynamicProperties: { position: true, vertex: true, color: true } });
    app.stage.addChild(pc);
    frotaPixi = {
      PIXI, app, pc, textura, particulas: [], chave: '',
      destruir() {
        app.destroy(true, { children: true, texture: true });
      },
    };
  } catch (e) {
    console.warn('PixiJS indisponível para a frota:', e.message);
    OPCOES.pixi = null;
  } finally {
    frotaPixiCarregando = false;
  }
}
function desenharFrotaPixi(sujos, alfa) {
  const { PIXI, app, pc, textura, particulas } = frotaPixi;
  const { grade } = L;
  const n = show.sim.agentes.length;
  if (app.screen.width !== painelArq.w || app.screen.height !== painelArq.h) app.renderer.resize(painelArq.w, painelArq.h);
  while (particulas.length < n) {
    const p = new PIXI.Particle({ texture: textura, anchorX: 0.5, anchorY: 0.5 });
    particulas.push(p);
    pc.addParticle(p);
  }
  while (particulas.length > n) pc.removeParticle(particulas.pop());
  const chave = `${grade.cols}|${grade.cel}|${grade.lado}|${n}`;
  const tudo = chave !== frotaPixi.chave;
  frotaPixi.chave = chave;
  const escala = Math.max(0.05, grade.lado / 28);
  const pintar = (i) => {
    const ag = show.sim.agentes[i];
    const p = particulas[i];
    p.tint = TINTA[ag.estado];
    p.alpha = ag.estado === 'livre' ? 0.38 : 1;
  };
  if (tudo) {
    for (let i = 0; i < n; i++) {
      const [x, y] = centroAgente(i);
      const p = particulas[i];
      p.x = x;
      p.y = y;
      p.scaleX = p.scaleY = escala;
      pintar(i);
    }
  } else for (const i of sujos) if (i < n) pintar(i);
  app.stage.alpha = alfa;
  app.canvas.style.visibility = 'visible';
  app.renderer.render(app.stage);
}

function desenharFrotaCache(sujos) {
  const { grade } = L;
  const n = show.sim.agentes.length;
  const dpr = painelArq.dpr;
  const cv = frotaCache.canvas;
  const chave = `${grade.cols}|${grade.linhas}|${grade.cel}|${grade.lado}|${n}|${dpr}|${painelArq.w}|${painelArq.h}`;
  const cx = cv.getContext('2d');
  const tudo = chave !== frotaCache.chave;
  if (tudo) {
    cv.width = Math.round(painelArq.w * dpr);
    cv.height = Math.round(painelArq.h * dpr);
    frotaCache.chave = chave;
    frotaCache.estados = [];
  }
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const lado = grade.lado;
  const desenhar = (i) => {
    const ag = show.sim.agentes[i];
    const [x, y] = centroAgente(i);
    cx.clearRect(x - grade.cel / 2, y - grade.cel / 2, grade.cel, grade.cel);
    if (grade.nivel === 'ponto') {
      cx.fillStyle = rgba(COR_ESTADO[ag.estado], ag.estado === 'livre' ? 0.4 : 1);
      cx.fillRect(x - lado / 2, y - lado / 2, Math.max(1.2, lado), Math.max(1.2, lado));
    } else cx.drawImage(spriteAgente(ag.estado, grade.nivel, lado, dpr), x - lado / 2 - 2, y - lado / 2 - 2, lado + 4, lado + 4);
    frotaCache.estados[i] = ag.estado;
  };
  if (tudo) {
    cx.clearRect(0, 0, painelArq.w, painelArq.h);
    for (let i = 0; i < n; i++) desenhar(i);
  } else for (const i of sujos) if (i < n && frotaCache.estados[i] !== show.sim.agentes[i].estado) desenhar(i);
}

// ---------------------------------------------------------------------------------------------------
// Packets: semantic messages from simulation events, sampled when the fleet is large.
const VEL_PACOTE = 420;
function hash32(n) {
  let x = (n * 2654435761) >>> 0;
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}
function emitir(pts, cor, atraso = 0, tam = 1) {
  if (show.pacotes.length > 1600) return 0;
  const r = rota(pts);
  const dur = r.total / (VEL_PACOTE * Math.min(2.5, Math.sqrt(show.velocidade)));
  show.pacotes.push({ r, t0: show.tReal + atraso, dur, cor, tam });
  return dur;
}

function processarEventos(eventos) {
  const nAg = show.sim.agentes.length;
  if (!L) L = layoutArquitetura(painelArq.w || 900, painelArq.h || 640, nAg);
  const sujos = [];
  for (const e of eventos) {
    if (e.tarefa != null) {
      let log = show.logTarefas.get(e.tarefa);
      if (!log) show.logTarefas.set(e.tarefa, (log = []));
      log.push(e);
    }
    if (e.tipo === 'conclusao') {
      if (hash32(e.tarefa * 13) < 6 / Math.max(6, nAg)) letreiroNovo(`<b>${nomeAgente(e.agente)}</b> entregou a tarefa ${fmt.format(e.tarefa)} em ${fmt1.format(e.tempoS)} s`, ACENTO.sucesso);
      show.janelaConclusoes.push(e.t);
      show.ultimosW.push(e.tempoS);
      if (show.ultimosW.length > 600) show.ultimosW.shift();
      show.limpeza.push([e.tarefa, show.tReal + 6]);
      continue;
    }
    const visivel = e.tarefa === foco.tarefa || hash32(e.tarefa ?? 0) < show.amostra;
    if (e.tipo === 'chegada') {
      if (visivel) emitir(ROTAS.entradaOrq(L.entradas[e.tarefa % L.entradas.length]), ACENTO.entrada);
      continue;
    }
    if (e.tipo !== 'transicao' || e.agente >= nAg) continue;
    sujos.push(e.agente);
    show.recentes.push({ i: e.agente, t: show.tReal, estado: e.para });
    const chave = `${e.de}>${e.para}`;
    show.transicoes.set(chave, (show.transicoes.get(chave) ?? 0) + 1);
    if (show.fichas.length < 60 && hash32(e.agente * 7 + Math.floor(e.t * 10)) < 24 / Math.max(24, nAg)) show.fichas.push({ chave, t0: show.tReal });
    if (!visivel) continue;
    const i = e.agente;
    const f = INDICE_FERRAMENTA[e.ferramenta] ?? 0;
    if (e.de === 'livre' && e.para === 'planejando') emitir(ROTAS.orqAgente(i), ACENTO.entrada);
    else if (e.para === 'aguardando') {
      emitir(ROTAS.agenteFerramenta(i, f), ACENTO.chamada);
      if (hash32(e.tarefa * 3) < 0.6) orbitaPedido(e);
    } else if (e.para === 'verificando') {
      const d = emitir(ROTAS.agenteFerramenta(i, f).reverse(), ACENTO.resposta);
      emitir(ROTAS.agenteVer(i), ACENTO.verificacao, d);
    } else if (e.para === 'reprovado') {
      letreiroNovo(`Verificação reprovou a tarefa ${fmt.format(e.tarefa)} de <b>${nomeAgente(i)}</b>: refaz`, ACENTO.erro);
      emitir(ROTAS.agenteVer(i).reverse(), ACENTO.erro, 0, 1.4);
      show.verificacaoFlash = { cor: ACENTO.erro, t: show.tReal };
    } else if (e.para === 'concluido') {
      emitir(ROTAS.agenteVer(i).reverse(), ACENTO.sucesso);
      show.verificacaoFlash = { cor: ACENTO.sucesso, t: show.tReal };
    } else if (e.para === 'livre' && e.de === 'concluido') {
      const d = emitir(ROTAS.agenteOrq(i), ACENTO.sucesso);
      emitir(ROTAS.orqEntrada(L.entradas[(e.tarefa ?? 0) % L.entradas.length]), ACENTO.sucesso, d);
    }
  }
  return sujos;
}

function desenharPacotes(ctx) {
  const vivos = [];
  const rastros = new Map();
  ctx.globalCompositeOperation = 'lighter';
  for (const p of show.pacotes) {
    const u = (show.tReal - p.t0) / p.dur;
    if (u >= 1) continue;
    vivos.push(p);
    if (u < 0) continue;
    const s = u * p.r.total;
    const [x, y] = pontoNa(p.r, s);
    const [tx, ty] = pontoNa(p.r, Math.max(0, s - 46));
    let lista = rastros.get(p.cor);
    if (!lista) rastros.set(p.cor, (lista = []));
    lista.push(tx, ty, x, y);
    const t = 13 * p.tam;
    ctx.drawImage(brilho(p.cor, 16), x - t / 2, y - t / 2, t, t);
  }
  ctx.lineCap = 'round';
  ctx.lineWidth = 2;
  for (const [cor, l] of rastros) {
    ctx.strokeStyle = rgba(cor, 0.42);
    ctx.beginPath();
    for (let k = 0; k < l.length; k += 4) {
      ctx.moveTo(l[k], l[k + 1]);
      ctx.lineTo(l[k + 2], l[k + 3]);
    }
    ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
  show.pacotes = vivos;
  return vivos.length;
}

// ---------------------------------------------------------------------------------------------------
// Architecture panel.
function desenharNo(ctx, no, { cor = ACENTO.entrada, sub = null, aceso = 0, alfa = 1, grande = false } = {}) {
  const x = no.cx - no.w / 2;
  const y = no.cy - no.h / 2;
  ctx.globalAlpha = alfa;
  if (aceso > 0.01) {
    const b = brilho(cor, 32);
    ctx.globalAlpha = alfa * aceso * 0.7;
    ctx.drawImage(b, no.cx - no.w * 0.75, no.cy - no.h * 1.1, no.w * 1.5, no.h * 2.2);
    ctx.globalAlpha = alfa;
  }
  retangulo(ctx, x, y, no.w, no.h, 12);
  const g = ctx.createLinearGradient(x, y, x, y + no.h);
  g.addColorStop(0, PALETA.cartaoClaro);
  g.addColorStop(1, PALETA.cartao);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = rgba(cor, 0.35 + 0.6 * aceso);
  ctx.stroke();
  const pequeno = no.w < 110;
  const ic = grande ? 22 : pequeno ? 15 : 17;
  const ix = pequeno ? no.cx : x + 12 + ic / 2 + 4;
  const iy = pequeno ? no.cy - 7 : grande ? y + 26 : no.cy;
  ctx.beginPath();
  ctx.arc(ix, iy, ic * 0.85, 0, TAU);
  ctx.fillStyle = rgba(cor, 0.16);
  ctx.fill();
  icone(ctx, no.icone, ix, iy, ic, cor, 2);
  if (pequeno) texto(ctx, no.nome, no.cx, no.cy + 12, { tam: 11, peso: 560, alinhar: 'center' });
  else if (grande) {
    texto(ctx, caber(ctx, no.nome, no.w - (ix - x) - ic - 14, `650 14.5px ${FONTE}`), ix + ic + 8, iy, { tam: 14.5, peso: 650 });
    if (sub) texto(ctx, sub, x + 14, y + no.h - 36, { tam: 11.5, peso: 480, cor: PALETA.tinta2 });
  } else {
    const livre = no.w - (ix - x) - ic - 12;
    texto(ctx, caber(ctx, no.nome, livre, `600 12.5px ${FONTE}`), ix + ic + 6, no.cy - (sub ? 7 : 0), { tam: 12.5, peso: 600 });
    if (sub) texto(ctx, caber(ctx, sub, livre, `480 10.5px ${MONO}`), ix + ic + 6, no.cy + 9, { tam: 10.5, peso: 480, cor: PALETA.tinta2, mono: true });
  }
  ctx.globalAlpha = 1;
}

let fluxo = null;
const painelArq = criarPainel('p-arquitetura', desenharArquitetura, (p) => {
  p.relayout = true;
});

function revelar(ordem) {
  if (show.ato > 0 || show.continuo) return 1;
  const r = show.tAto / show.atos.atos[0].duracaoS;
  return suave(clamp((r - ordem * 0.12) / 0.3, 0, 1));
}

function desenharArquitetura(p, sujos) {
  const ctx = comecar(p);
  const nAg = show.sim.agentes.length;
  if (p.relayout || !L) {
    L = layoutArquitetura(p.w, p.h, nAg);
    p.relayout = false;
    frotaCache.chave = '';
    if (fluxo) fluxo.definir(rotasDeFluxo(), quantidadeFluxo());
  }
  const emFalha = atoAtual()?.id === 'falhar';
  const ferramentaLenta = ESPEC.ferramentaLenta;
  // buses and connectors
  const rLinhas = revelar(2.2);
  ctx.globalAlpha = rLinhas;
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = PALETA.linha;
  ctx.beginPath();
  for (const e of L.entradas) {
    const pts = ROTAS.entradaOrq(e);
    ctx.moveTo(...pts[0]);
    for (const q of pts.slice(1)) ctx.lineTo(...q);
  }
  const { grade } = L;
  if (L.largo) {
    const y0 = grade.oy;
    const y1 = grade.oy + grade.linhas * grade.cel;
    ctx.moveTo(L.orq.cx + L.orq.w / 2, L.orq.cy);
    ctx.lineTo(L.busE, L.orq.cy);
    ctx.moveTo(L.busE, Math.min(y0, L.orq.cy));
    ctx.lineTo(L.busE, Math.max(y1, L.ver.cy));
    ctx.moveTo(L.busE, L.ver.cy);
    ctx.lineTo(L.ver.cx + L.ver.w / 2, L.ver.cy);
    ctx.moveTo(L.busD, Math.min(y0, L.ferramentas[0].cy));
    ctx.lineTo(L.busD, Math.max(y1, L.ferramentas[L.ferramentas.length - 1].cy));
    for (const f of L.ferramentas) {
      ctx.moveTo(L.busD, f.cy);
      ctx.lineTo(f.cx - f.w / 2, f.cy);
    }
  } else {
    const x0 = grade.ox;
    const x1 = grade.ox + grade.cols * grade.cel;
    ctx.moveTo(L.orq.cx, L.orq.cy + L.orq.h / 2);
    ctx.lineTo(L.orq.cx, L.busE);
    ctx.moveTo(Math.min(x0, L.orq.cx), L.busE);
    ctx.lineTo(Math.max(x1, L.ver.cx), L.busE);
    ctx.moveTo(L.ver.cx, L.busE);
    ctx.lineTo(L.ver.cx, L.ver.cy + L.ver.h / 2);
    ctx.moveTo(x0, L.busD);
    ctx.lineTo(x1, L.busD);
    for (const f of L.ferramentas) {
      ctx.moveTo(f.cx, L.busD);
      ctx.lineTo(f.cx, f.cy - f.h / 2);
    }
  }
  ctx.stroke();
  // glowing buses
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineWidth = 3;
  ctx.strokeStyle = rgba(ACENTO.entrada, 0.12 + 0.05 * Math.sin(show.tReal * 2));
  ctx.beginPath();
  if (L.largo) {
    ctx.moveTo(L.busE, grade.oy);
    ctx.lineTo(L.busE, grade.oy + grade.linhas * grade.cel);
    ctx.moveTo(L.busD, grade.oy);
    ctx.lineTo(L.busD, grade.oy + grade.linhas * grade.cel);
  } else {
    ctx.moveTo(grade.ox, L.busE);
    ctx.lineTo(grade.ox + grade.cols * grade.cel, L.busE);
    ctx.moveTo(grade.ox, L.busD);
    ctx.lineTo(grade.ox + grade.cols * grade.cel, L.busD);
  }
  ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;

  // column headers
  for (const [k, c] of L.cabecalhos.entries()) {
    const a = revelar(k * 0.5);
    const t = c.frota ? `${c.texto} (${fmt.format(nAg)})` : c.texto;
    ctx.globalAlpha = a;
    ctx.font = `600 12.5px ${FONTE}`;
    icone(ctx, c.icone, c.x - ctx.measureText(t).width / 2 - 12, 30, 14, PALETA.tinta2, 2);
    texto(ctx, t, c.x + 2, 30, { tam: 12.5, peso: 600, cor: PALETA.tinta2, alinhar: 'center' });
    ctx.globalAlpha = 1;
  }
  if (!L.largo) texto(ctx, `Frota de agentes (${fmt.format(nAg)})`, 14, L.frota.y - 30, { tam: 12.5, peso: 600, cor: PALETA.tinta2 });

  // nodes
  const agora = show.tReal;
  const aceso = (t) => (t ? Math.exp(-(agora - t) * 3) : 0);
  L.entradas.forEach((e, k) => desenharNo(ctx, e, { cor: ACENTO.entrada, alfa: revelar(0.2 + k * 0.15) }));
  const fila = show.sim.fila.length;
  desenharNo(ctx, L.orq, { cor: ACENTO.entrada, grande: L.largo, sub: `fila: ${fmt.format(fila)}`, aceso: 0.35 + 0.25 * Math.sin(agora * 2.2), alfa: revelar(1) * (emFalha ? 0.55 : 1) });
  if (L.largo) {
    // queue chips under the orchestrator
    const chips = Math.min(fila, 14);
    for (let k = 0; k < chips; k++) {
      retangulo(ctx, L.orq.cx - 64 + k * 9.2, L.orq.cy + L.orq.h / 2 - 22, 6.5, 12, 2);
      ctx.fillStyle = rgba(ACENTO.entrada, 0.5 + 0.5 * ((k + 1) / chips));
      ctx.fill();
    }
    if (fila > 14) texto(ctx, `+${fmt.format(fila - 14)}`, L.orq.cx + 66, L.orq.cy + L.orq.h / 2 - 16, { tam: 10.5, mono: true, cor: PALETA.tinta2, alinhar: 'right' });
  }
  const vf = show.verificacaoFlash;
  desenharNo(ctx, L.ver, { cor: vf ? vf.cor : ACENTO.verificacao, aceso: vf ? aceso(vf.t) : 0, sub: `reprovadas: ${fmt.format(show.sim.contadores.reprovacoes)}`, alfa: revelar(1.4) });
  const carga = new Array(FERRAMENTAS.length).fill(0);
  for (const ag of show.sim.agentes) if (ag.estado === 'aguardando' && ag.ferramenta) carga[INDICE_FERRAMENTA[ag.ferramenta]]++;
  L.ferramentas.forEach((f, k) => {
    const lenta = emFalha && f.id === ferramentaLenta;
    desenharNo(ctx, f, { cor: lenta ? ACENTO.erro : ACENTO.chamada, sub: lenta ? `lenta: ${carga[k]} em espera` : `${fmt.format(carga[k])} em curso`, aceso: lenta ? 0.6 + 0.4 * Math.sin(agora * 6) : Math.min(1, carga[k] / Math.max(4, nAg / 12)), alfa: revelar(1.8 + k * 0.1) * (emFalha && !lenta ? 0.5 : 1) });
  });

  // fleet
  const rFrota = revelar(1.2);
  ctx.globalAlpha = rFrota;
  if (grade.nivel === 'completo' || grade.nivel === 'cartao') {
    for (let i = 0; i < nAg; i++) {
      const [x, y] = centroAgente(i);
      const ri = show.ato === 0 && !show.continuo ? clamp(rFrota * 1.6 - (i / nAg) * 0.6, 0, 1) : 1;
      if (ri <= 0) continue;
      ctx.globalAlpha = ri * (emFalha && show.sim.agentes[i].estado !== 'reprovado' ? 0.55 : 1);
      desenharRobo(ctx, x, y, grade.lado * (0.6 + 0.4 * ri), show.sim.agentes[i], i, show.tReal, show.tSim);
    }
  } else {
    const usarPixi = OPCOES.pixi && nAg > LIMIAR_PIXI;
    if (usarPixi) prepararFrotaPixi();
    if (frotaPixi && usarPixi) desenharFrotaPixi(sujos, rFrota * (emFalha ? 0.6 : 1));
    else {
      if (frotaPixi) {
        frotaPixi.app.canvas.style.visibility = 'hidden';
        frotaPixi.chave = '';
      }
      desenharFrotaCache(sujos);
      ctx.globalAlpha = rFrota * (emFalha ? 0.6 : 1);
      ctx.drawImage(frotaCache.canvas, 0, 0, p.w, p.h);
    }
    // sparkle on agents that just changed state
    ctx.globalCompositeOperation = 'lighter';
    const vivos = [];
    for (const r of show.recentes) {
      const idade = show.tReal - r.t;
      if (idade > 0.5 || r.i >= nAg) continue;
      vivos.push(r);
      if (vivos.length > 420) continue;
      const [x, y] = centroAgente(r.i);
      const t = grade.lado * 2.4;
      ctx.globalAlpha = (1 - idade / 0.5) * 0.75;
      ctx.drawImage(brilho(COR_ESTADO[r.estado], 16), x - t / 2, y - t / 2, t, t);
    }
    show.recentes = vivos;
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalAlpha = 1;
  if (grade.nivel !== 'completo' && grade.nivel !== 'cartao') show.recentes = show.recentes.filter((r) => show.tReal - r.t < 0.5);
  else show.recentes.length = 0;

  // focus ring on the agent the UML follows
  if (foco.agente != null && foco.agente < nAg) {
    const [x, y] = centroAgente(foco.agente);
    const r = Math.max(9, grade.lado * 0.62);
    ctx.strokeStyle = PALETA.tinta;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.lineDashOffset = -show.tReal * 18;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    if (grade.lado < 52) texto(ctx, nomeAgente(foco.agente), x, y - r - 9, { tam: 11, peso: 650, mono: true, alinhar: 'center' });
  }

  const nPac = show.ato > 0 || show.continuo ? desenharPacotes(ctx) : 0;

  // layers readout
  const nGpu = fluxo && show.fluxoGpu ? fluxo.n : 0;
  show.leitura = { agentes: nAg, pacotes: nPac, gpu: nGpu };
  const fps = show.medidor.fps ?? 0;
  const custo = show.medidor.custoMedio ?? 0;
  const linhas = [
    frotaPixi && frotaPixi.app.canvas.style.visibility === 'visible' ? `PixiJS: ${fmt.format(nAg)} robôs num ParticleContainer; Canvas 2D: ${fmt.format(nPac)} pacotes` : `Canvas 2D: ${fmt.format(nAg)} robôs (${semanticZoomRotulo(grade.nivel)}), ${fmt.format(nPac)} pacotes`,
    nGpu ? `WebGL2: ${fmt.format(nGpu)} pontos de dados, posição calculada na placa de vídeo` : 'WebGL2 desligado: fluxo de dados oculto',
    `${fmt.format(Math.round(fps))} quadros por segundo, ${fmt1.format(custo)} ms de trabalho por quadro`,
  ];
  if (show.amostra < 0.999) linhas.push(`cada pacote visível representa cerca de ${fmt.format(Math.round(1 / show.amostra))} tarefas`);
  const lh = 16;
  const by = p.h - 14 - lh * (linhas.length - 1);
  retangulo(ctx, 10, by - 14, Math.min(p.w - 20, 430), lh * linhas.length + 10, 8);
  ctx.fillStyle = rgba(PALETA.fundo, 0.72);
  ctx.fill();
  linhas.forEach((t, k) => texto(ctx, t, 20, by + k * lh - 1, { tam: 11, peso: 500, cor: k === 2 ? PALETA.tinta : PALETA.tinta2, mono: true }));
}

const semanticZoomRotulo = (n) => ({ ponto: 'como pontos', glifo: 'como glifos', icone: 'como ícones', cartao: 'como cartões', completo: 'completos' })[n];

// Particle count in half-octave steps, so growing the fleet rebuilds the GPU buffer only now and then.
function quantidadeFluxo() {
  const n = show.sim.agentes.length;
  const teto = (estreito() ? 60000 : 400000) * (show.fatorFluxo ?? 1);
  const bruto = clamp(n * 150 * (show.fatorFluxo ?? 1), Math.min(6000, teto), teto);
  const q = 6000 * Math.pow(2, Math.round(Math.log2(bruto / 6000) * 2) / 2);
  return Math.round(Math.min(teto, q));
}

// ---------------------------------------------------------------------------------------------------
// Orbit of integrations: logos on rings around the connector hub, monochrome until a call lights them.
const LOGOS = ESPEC.integracoes;
const TAM_LOGO = logoNormalize(LOGOS.map((l) => ({ id: l.id, largura: l.logo?.largura ?? 24, altura: l.logo?.altura ?? 24 })), { alturaBase: 20 });
const painelOrbita = criarPainel('p-orbita', desenharOrbita);
let orbita = null;

function orbitaPedido(e) {
  if (!orbita || show.orbitaPacotes.length > 24) return;
  const candidatos = LOGOS.map((l, k) => ({ l, k })).filter(({ l }) => !l.ferramenta || l.ferramenta === e.ferramenta);
  const lista = candidatos.length ? candidatos : LOGOS.map((l, k) => ({ l, k }));
  const { k } = lista[Math.floor(hash32(e.tarefa ?? 1) * lista.length)];
  show.orbitaPacotes.push({ k, t0: show.tReal, cor: ACENTO.chamada });
}

function desenharOrbita(p) {
  const ctx = comecar(p);
  const acesos = LOGOS.filter((_, k) => show.tReal - (show.logoAceso.get(k) ?? -9) < 1.2).map((l) => l.nome);
  tituloPainel(ctx, 'Integrações', caber(ctx, acesos.length ? `agora: ${acesos.slice(-3).join(', ')}` : `${LOGOS.length} sistemas conectados`, p.w - 150, `450 12px ${FONTE}`), 18, 22, 'plug');
  const cx = p.w / 2;
  const cy = p.h / 2 + 14;
  const base = Math.min(p.w, p.h - 40);
  if (p.relayout || !orbita) {
    orbita = orbitLayout(LOGOS.length, { raioInicial: base * 0.24, passoRaio: base * 0.17, tamanho: 34, vao: 14, centro: [0, 0] });
    p.relayout = false;
  }
  const rv = revelar(2.6);
  // rings
  ctx.globalAlpha = rv;
  for (const [k, a] of orbita.aneis.entries()) {
    ctx.strokeStyle = PALETA.linha;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 6]);
    ctx.lineDashOffset = (k % 2 ? 1 : -1) * show.tReal * 6;
    ctx.beginPath();
    ctx.arc(cx, cy, a.raio, 0, TAU);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // radar sweep
  const ang = (show.tReal / 3) * TAU;
  const g = ctx.createConicGradient(ang, cx, cy);
  g.addColorStop(0, rgba(ACENTO.entrada, 0.18));
  g.addColorStop(0.12, rgba(ACENTO.entrada, 0));
  g.addColorStop(1, rgba(ACENTO.entrada, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, orbita.raioExterno + 6, 0, TAU);
  ctx.fill();
  // logo positions with rotation per ring
  const pos = orbita.posicoes.map((q) => {
    const giro = (q.anel % 2 ? -1 : 1) * show.tReal * (0.05 / (q.anel + 1));
    const raio = orbita.aneis[q.anel].raio;
    const a = (q.angulo * Math.PI) / 180 + giro;
    return [cx + raio * Math.cos(a), cy + raio * Math.sin(a)];
  });
  // packets hub -> logo -> hub
  const vivos = [];
  ctx.globalCompositeOperation = 'lighter';
  for (const op of show.orbitaPacotes) {
    const u = (show.tReal - op.t0) / 1.3;
    if (u >= 1) continue;
    vivos.push(op);
    const [lx, ly] = pos[op.k];
    const ida = u < 0.5;
    const v = ida ? u * 2 : (1 - u) * 2;
    const x = cx + (lx - cx) * v;
    const y = cy + (ly - cy) * v;
    ctx.strokeStyle = rgba(ida ? ACENTO.chamada : ACENTO.resposta, 0.25);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(lx, ly);
    ctx.stroke();
    ctx.drawImage(brilho(ida ? ACENTO.chamada : ACENTO.resposta, 16), x - 6, y - 6, 12, 12);
    if (!ida && u < 0.55) show.logoAceso.set(op.k, show.tReal);
  }
  ctx.globalCompositeOperation = 'source-over';
  show.orbitaPacotes = vivos;
  // hub
  const hub = brilho(ACENTO.entrada, 32);
  ctx.globalAlpha = rv * (0.55 + 0.15 * Math.sin(show.tReal * 2));
  ctx.drawImage(hub, cx - 46, cy - 46, 92, 92);
  ctx.globalAlpha = rv;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, TAU);
  ctx.fillStyle = PALETA.cartao;
  ctx.fill();
  ctx.strokeStyle = rgba(ACENTO.entrada, 0.9);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  icone(ctx, 'plug', cx, cy, 20, ACENTO.entrada, 2);
  // logos
  LOGOS.forEach((l, k) => {
    const [x, y] = pos[k];
    const ac = Math.exp(-(show.tReal - (show.logoAceso.get(k) ?? -9)) * 2.2);
    const cor = l.logo?.cor ?? ACENTO.entrada;
    const lado = 34;
    retangulo(ctx, x - lado / 2, y - lado / 2, lado, lado, 9);
    ctx.fillStyle = PALETA.cartao;
    ctx.fill();
    ctx.lineWidth = 1 + ac;
    ctx.strokeStyle = ac > 0.05 ? rgba(cor, 0.4 + 0.6 * ac) : PALETA.linha;
    ctx.stroke();
    const tinta = ac > 0.05 ? cor : rgba(PALETA.tinta, 0.82);
    if (l.logo?.path) {
      const t = TAM_LOGO.itens[k];
      ctx.save();
      ctx.translate(x - t.largura / 2, y - t.altura / 2);
      ctx.scale(t.largura / (l.logo.largura ?? 24), t.altura / (l.logo.altura ?? 24));
      ctx.fillStyle = tinta;
      ctx.fill(new Path2D(l.logo.path));
      ctx.restore();
    } else {
      const sigla = l.logo?.monograma ?? l.nome.slice(0, 3).toUpperCase();
      texto(ctx, sigla, x, y + 0.5, { tam: sigla.length > 2 ? 10.5 : 12.5, peso: 700, cor: tinta, alinhar: 'center', mono: true });
    }
  });
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------------------------------------------
// UML sequence of the focused task, built live from its simulation events.
const foco = { tarefa: null, agente: null, msgs: [], aparicao: [], fimReal: null, desde: 0 };
const painelSeq = criarPainel('p-sequencia', desenharSequencia);

function escolherFoco() {
  const agora = show.tReal;
  const terminado = foco.tarefa != null && !show.sim.tarefas[foco.tarefa];
  if (foco.tarefa != null && !terminado) return;
  if (terminado && foco.fimReal == null) foco.fimReal = agora;
  if (terminado && agora - foco.fimReal < 2.4) return;
  // In the failure act, prefer a task that was just sent back.
  const emFalha = atoAtual()?.id === 'falhar';
  let alvo = null;
  if (emFalha) {
    const ag = show.sim.agentes.find((a) => a.estado === 'reprovado' || (a.tentativa > 1 && a.tarefa != null));
    if (ag) alvo = ag.tarefa;
  }
  if (alvo == null) {
    const ag = show.sim.agentes.find((a) => a.estado === 'planejando' && a.tentativa === 1 && show.logTarefas.has(a.tarefa));
    if (ag) alvo = ag.tarefa;
  }
  if (alvo == null) return;
  foco.tarefa = alvo;
  foco.agente = show.sim.tarefas[alvo]?.agente ?? null;
  foco.msgs = [];
  foco.aparicao = [];
  foco.fimReal = null;
  foco.desde = agora;
}

function atualizarFoco() {
  escolherFoco();
  if (foco.tarefa == null) return;
  const eventos = show.logTarefas.get(foco.tarefa) ?? [];
  const msgs = sequenceFromWork(eventos, { agente: foco.agente != null ? `Agente ${nomeAgente(foco.agente)}` : 'Agente', nomeFerramenta: (id) => NOME_FERRAMENTA[id] ?? id });
  for (let k = foco.msgs.length; k < msgs.length; k++) foco.aparicao[k] = show.tReal + Math.max(0, k - foco.msgs.length) * 0.18;
  foco.msgs = msgs;
}

function desenharSequencia(p) {
  const ctx = comecar(p);
  const msgs = foco.msgs;
  tituloPainel(ctx, 'Sequência UML', foco.tarefa != null ? `tarefa ${fmt.format(foco.tarefa)}, gerada da simulação` : 'aguardando a primeira tarefa', 18, 22, 'workflow');
  if (!msgs.length) return;
  const agente = foco.agente != null ? `Agente ${nomeAgente(foco.agente)}` : 'Agente';
  const ferramentas = [...new Set(msgs.filter((m) => m.texto === 'chama').map((m) => m.para))];
  const linha = sequenceTimeline(msgs, { participantes: ['Canal', 'Orquestrador', agente, ...ferramentas, 'Verificação'] });
  const parts = linha.participantes;
  const topo = 46;
  const mx = 16;
  const colW = (p.w - mx * 2) / parts.length;
  const colX = (k) => mx + colW * (k + 0.5);
  const maxLinhas = Math.max(6, Math.floor((p.h - topo - 44) / 24));
  const inicio = Math.max(0, msgs.length - maxLinhas);
  const rowH = Math.min(30, (p.h - topo - 44) / Math.max(maxLinhas, msgs.length - inicio));
  const rowY = (i) => topo + 40 + (i - inicio) * rowH;
  const icones = { Canal: 'inbox', Orquestrador: 'workflow', Verificação: 'list-checks' };
  parts.forEach((nome, k) => {
    const x = colX(k);
    ctx.strokeStyle = PALETA.linha;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(x, topo + 24);
    ctx.lineTo(x, p.h - 10);
    ctx.stroke();
    ctx.setLineDash([]);
    const bw = Math.min(colW - 6, 118);
    retangulo(ctx, x - bw / 2, topo, bw, 26, 7);
    ctx.fillStyle = PALETA.cartaoClaro;
    ctx.fill();
    ctx.strokeStyle = nome === agente ? rgba(ACENTO.entrada, 0.8) : PALETA.linha;
    ctx.stroke();
    const ic = icones[nome] ?? (nome.startsWith('Agente') ? 'bot' : ICONE_FERRAMENTA[FERRAMENTAS.find((f) => f.nome === nome)?.id] ?? 'wrench');
    const comIcone = bw >= 74;
    const curto = caber(ctx, nome.replace('Agente ', bw < 96 ? '' : 'Agente '), bw - (comIcone ? 30 : 8), `600 10.5px ${FONTE}`);
    if (comIcone) icone(ctx, ic, x - bw / 2 + 12, topo + 13, 12, PALETA.tinta2, 2);
    texto(ctx, curto, comIcone ? x + 8 : x, topo + 13.5, { tam: 10.5, peso: 600, alinhar: 'center' });
  });
  // activations
  for (const a of linha.ativacoes) {
    const k = parts.indexOf(a.participante);
    const y0 = rowY(Math.max(inicio, a.inicioLinha));
    const fimL = a.fimLinha ?? msgs.length - 1;
    if (fimL < inicio) continue;
    const y1 = rowY(fimL) + 4;
    const x = colX(k) - 4 + a.profundidade * 5;
    retangulo(ctx, x, y0, 8, Math.max(6, y1 - y0), 2);
    ctx.fillStyle = rgba(ACENTO.entrada, 0.22);
    ctx.fill();
    ctx.strokeStyle = rgba(ACENTO.entrada, 0.6);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  // messages
  for (let i = inicio; i < msgs.length; i++) {
    const m = linha.mensagens[i];
    const u = clamp((show.tReal - (foco.aparicao[i] ?? 0)) / 0.45, 0, 1);
    if (u <= 0) continue;
    const y = rowY(i);
    const x0 = colX(m.colunaDe);
    const x1 = colX(m.colunaPara);
    const ultima = i === msgs.length - 1;
    const cor = msgs[i].alerta ? ACENTO.erro : m.tipo === 'retorno' ? ACENTO.resposta : ACENTO.chamada;
    ctx.globalAlpha = ultima ? 1 : 0.62;
    ctx.strokeStyle = cor;
    ctx.fillStyle = cor;
    ctx.lineWidth = ultima ? 1.8 : 1.3;
    if (m.tracejada) ctx.setLineDash([5, 4]);
    const xa = x0 + (x1 - x0) * suave(u);
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(xa, y);
    ctx.stroke();
    ctx.setLineDash([]);
    const dir = Math.sign(x1 - x0) || 1;
    ctx.beginPath();
    ctx.moveTo(xa, y);
    ctx.lineTo(xa - dir * 7, y - 4);
    if (m.pontaAberta) {
      ctx.moveTo(xa, y);
      ctx.lineTo(xa - dir * 7, y + 4);
      ctx.stroke();
    } else {
      ctx.lineTo(xa - dir * 7, y + 4);
      ctx.closePath();
      ctx.fill();
    }
    if (ultima && u < 1) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(brilho(cor, 16), xa - 9, y - 9, 18, 18);
      ctx.globalCompositeOperation = 'source-over';
    }
    texto(ctx, msgs[i].texto, (x0 + x1) / 2, y - 8, { tam: 10.5, peso: ultima ? 620 : 500, cor: ultima ? PALETA.tinta : PALETA.tinta2, alinhar: 'center', alfa: u * (ultima ? 1 : 0.8) });
    ctx.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------------------------------------------
// UML state machine of the fleet: agents per state and the transitions flashing as they happen.
const painelEstados = criarPainel('p-estados', desenharEstados);
const POS_ESTADO = {
  livre: [0.11, 0.55], planejando: [0.33, 0.3], ferramenta: [0.58, 0.3], aguardando: [0.84, 0.3],
  verificando: [0.84, 0.78], reprovado: [0.58, 0.78], concluido: [0.33, 0.78],
};
const POS_ESTADO_ESTREITO = {
  livre: [0.5, 0.1], planejando: [0.27, 0.27], ferramenta: [0.73, 0.27], aguardando: [0.73, 0.47],
  verificando: [0.73, 0.68], reprovado: [0.27, 0.56], concluido: [0.5, 0.88],
};

function desenharEstados(p) {
  const ctx = comecar(p);
  tituloPainel(ctx, 'Máquina de estados UML', `${fmt.format(show.sim.agentes.length)} agentes ao vivo`, 18, 22, 'git-branch');
  const pos = p.w < 380 || p.h > p.w * 0.9 ? POS_ESTADO_ESTREITO : POS_ESTADO;
  const area = { x: 10, y: 44, w: p.w - 20, h: p.h - 54 };
  const P = (id) => [area.x + pos[id][0] * area.w, area.y + pos[id][1] * area.h];
  const cont = {};
  for (const e of ESTADOS_DE_TRABALHO) cont[e.id] = 0;
  for (const a of show.sim.agentes) cont[a.estado]++;
  const nAg = show.sim.agentes.length;
  const nw = Math.min(pos === POS_ESTADO_ESTREITO ? 150 : 124, area.w * (pos === POS_ESTADO_ESTREITO ? 0.4 : 0.22));
  const nh = 34;
  // transitions
  for (const [de, para, evento] of TRANSICOES_DE_TRABALHO) {
    const [x0, y0] = P(de);
    const [x1, y1] = P(para);
    const k = `${de}>${para}`;
    const int = show.transicaoBrilho?.get(k) ?? 0;
    const mx = (x0 + x1) / 2 + (y1 - y0) * 0.12;
    const my = (y0 + y1) / 2 - (x1 - x0) * 0.12;
    const cor = para === 'reprovado' || de === 'reprovado' ? ACENTO.erro : ACENTO.entrada;
    ctx.strokeStyle = rgba(cor, 0.22 + 0.7 * int);
    ctx.lineWidth = 1.2 + 2 * int;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx, my, x1, y1);
    ctx.stroke();
    // arrow head near the target border
    const t = 0.78;
    const ax = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1;
    const ay = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
    const ang = Math.atan2(y1 - ay, x1 - ax);
    ctx.fillStyle = rgba(cor, 0.4 + 0.6 * int);
    ctx.beginPath();
    ctx.moveTo(ax + Math.cos(ang) * 6, ay + Math.sin(ang) * 6);
    ctx.lineTo(ax + Math.cos(ang + 2.5) * 6, ay + Math.sin(ang + 2.5) * 6);
    ctx.lineTo(ax + Math.cos(ang - 2.5) * 6, ay + Math.sin(ang - 2.5) * 6);
    ctx.fill();
    if (p.w > 420 && int > 0.25) texto(ctx, evento, mx, my - 6, { tam: 9.5, cor: PALETA.tinta2, alinhar: 'center', alfa: int });
  }
  // tokens
  ctx.globalCompositeOperation = 'lighter';
  const vivos = [];
  for (const f of show.fichas) {
    const u = (show.tReal - f.t0) / 0.7;
    if (u >= 1) continue;
    vivos.push(f);
    const [de, para] = f.chave.split('>');
    if (!pos[de] || !pos[para]) continue;
    const [x0, y0] = P(de);
    const [x1, y1] = P(para);
    const mx = (x0 + x1) / 2 + (y1 - y0) * 0.12;
    const my = (y0 + y1) / 2 - (x1 - x0) * 0.12;
    const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1;
    const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
    ctx.drawImage(brilho(COR_ESTADO[para], 16), x - 6, y - 6, 12, 12);
  }
  show.fichas = vivos;
  ctx.globalCompositeOperation = 'source-over';
  // initial pseudo-state
  const [lx, ly] = P('livre');
  ctx.fillStyle = PALETA.tinta;
  ctx.beginPath();
  ctx.arc(lx - nw / 2 - 16, ly, 5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PALETA.tinta2;
  ctx.beginPath();
  ctx.moveTo(lx - nw / 2 - 11, ly);
  ctx.lineTo(lx - nw / 2 - 2, ly);
  ctx.stroke();
  // states
  for (const e of ESTADOS_DE_TRABALHO) {
    const [x, y] = P(e.id);
    const cor = COR_ESTADO[e.id];
    retangulo(ctx, x - nw / 2, y - nh / 2, nw, nh, nh / 2);
    ctx.fillStyle = PALETA.cartao;
    ctx.fill();
    const frac = nAg ? cont[e.id] / nAg : 0;
    if (frac > 0) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = rgba(cor, 0.28);
      ctx.fillRect(x - nw / 2, y - nh / 2, nw * frac, nh);
      ctx.restore();
    }
    retangulo(ctx, x - nw / 2, y - nh / 2, nw, nh, nh / 2);
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = rgba(cor, 0.9);
    ctx.stroke();
    icone(ctx, e.icone, x - nw / 2 + 15, y, 13, cor, 2.2);
    const rot = nw < 110 ? e.rotulo.split(':')[0].replace('chamando ferramenta', 'ferramenta').replace('aguardando resposta', 'aguardando') : e.rotulo.replace('aguardando resposta', 'aguardando').replace('chamando ferramenta', 'chama ferramenta');
    texto(ctx, rot, x - nw / 2 + 27, y, { tam: 10.5, peso: 560 });
    texto(ctx, fmt.format(cont[e.id]), x + nw / 2 - 10, y, { tam: 11, peso: 700, mono: true, alinhar: 'right', cor });
  }
}

// ---------------------------------------------------------------------------------------------------
// KPIs drawn on canvas so the recording carries them.
const painelKpi = criarPainel('p-kpi', desenharKpi);
function desenharKpi(p) {
  const ctx = comecar(p);
  const k = show.exibido;
  const tiles = [
    { rotulo: 'Tarefas concluídas', valor: fmt.format(Math.round(k.concluidas)), serie: null, icone: 'circle-check', cor: ACENTO.sucesso },
    { rotulo: 'Em andamento', valor: fmt.format(Math.round(k.andamento)), sub: `fila: ${fmt.format(Math.round(k.fila))}`, serie: show.serie.andamento, icone: 'activity', cor: ACENTO.entrada },
    { rotulo: 'Vazão por minuto', valor: fmt.format(Math.round(k.vazao)), serie: show.serie.vazao, icone: 'zap', cor: ACENTO.chamada },
    { rotulo: 'Tempo por tarefa', valor: `${fmt1.format(k.w)} s`, sub: `p95: ${fmt1.format(k.p95)} s`, serie: null, icone: 'timer', cor: ACENTO.resposta },
    { rotulo: 'Utilização da frota', valor: `${Math.round(k.utilizacao * 100)}%`, serie: show.serie.utilizacao, icone: 'gauge', cor: ACENTO.verificacao },
    { rotulo: 'Reprovadas e refeitas', valor: fmt.format(Math.round(k.reprovadas)), serie: null, icone: 'refresh-cw', cor: ACENTO.erro },
  ];
  const cols = p.w < 700 ? 2 : 6;
  const linhas = Math.ceil(tiles.length / cols);
  const gap = 10;
  const tw = (p.w - gap * (cols - 1)) / cols;
  const th = (p.h - 18 - gap * (linhas - 1)) / linhas;
  const destaque = atoAtual()?.id === 'provar';
  tiles.forEach((t, i) => {
    const x = (i % cols) * (tw + gap);
    const y = Math.floor(i / cols) * (th + gap);
    const rv = revelar(i * 0.2);
    ctx.globalAlpha = rv;
    retangulo(ctx, x, y, tw, th, 14);
    const g = ctx.createLinearGradient(x, y, x + tw, y + th);
    g.addColorStop(0, PALETA.cartaoClaro);
    g.addColorStop(1, PALETA.cartao);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = destaque ? 1.6 : 1;
    ctx.strokeStyle = destaque ? rgba(t.cor, 0.5 + 0.4 * Math.sin(show.tReal * 3 + i)) : PALETA.linha;
    ctx.stroke();
    icone(ctx, t.icone, x + 20, y + 21, 15, t.cor, 2.2);
    texto(ctx, t.rotulo, x + 34, y + 21.5, { tam: 11.5, peso: 540, cor: PALETA.tinta2 });
    const tamValor = clamp(th * 0.34, 18, 36);
    texto(ctx, t.valor, x + 16, y + th * 0.6, { tam: tamValor, peso: 650, mono: true, cor: PALETA.tinta });
    if (t.sub) texto(ctx, t.sub, x + 16, y + th - 14, { tam: 11, peso: 500, mono: true, cor: PALETA.tinta2 });
    if (t.serie && t.serie.length > 2) {
      const sx = x + tw * 0.52;
      const sw = tw * 0.42;
      const sy = y + th * 0.42;
      const sh = th * 0.36;
      const max = Math.max(...t.serie, 1e-6);
      const min = Math.min(...t.serie);
      ctx.beginPath();
      t.serie.forEach((v, j) => {
        const px = sx + (j / (t.serie.length - 1)) * sw;
        const py = sy + sh - ((v - min) / Math.max(1e-6, max - min)) * sh;
        if (j) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      });
      ctx.strokeStyle = rgba(t.cor, 0.9);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.lineTo(sx + sw, sy + sh);
      ctx.lineTo(sx, sy + sh);
      ctx.closePath();
      const gg = ctx.createLinearGradient(0, sy, 0, sy + sh);
      gg.addColorStop(0, rgba(t.cor, 0.28));
      gg.addColorStop(1, rgba(t.cor, 0));
      ctx.fillStyle = gg;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  });
  texto(ctx, `Cenário ilustrativo: simulação determinística, semente ${ESPEC.semente}. Nenhum número é medição de produção.`, 2, p.h - 6, { tam: 10.5, cor: PALETA.tinta2, base: 'alphabetic' });
}

// ---------------------------------------------------------------------------------------------------
// Roadmap with the now line running on the same clock.
const painelRoadmap = criarPainel('p-roadmap', desenharRoadmap);
const SEG_TRIMESTRE = 10;
function desenharRoadmap(p) {
  const ctx = comecar(p);
  const tri = ESPEC.roadmap;
  tituloPainel(ctx, 'Roadmap', 'a linha do agora anda com a simulação', 18, 22, 'flag');
  const vertical = p.w < 520;
  const area = { x: 18, y: 48, w: p.w - 36, h: p.h - 60 };
  const total = tri.length * SEG_TRIMESTRE;
  const agoraS = (show.tSim * 0.8 + ESPEC.roadmapInicio * SEG_TRIMESTRE) % (total + 4);
  const fracAgora = clamp(agoraS / total, 0, 1);
  const n = tri.length;
  tri.forEach((q, k) => {
    const inicio = k / n;
    const fim = (k + 1) / n;
    const estadoQ = fracAgora >= fim ? 'entregue' : fracAgora >= inicio ? 'curso' : 'planejado';
    const prog = clamp((fracAgora - inicio) / (fim - inicio), 0, 1);
    let x, y, w, h;
    if (vertical) {
      x = area.x;
      w = area.w;
      h = area.h / n;
      y = area.y + k * h;
    } else {
      w = area.w / n;
      h = area.h;
      x = area.x + k * w;
      y = area.y;
    }
    ctx.fillStyle = estadoQ === 'curso' ? rgba(ACENTO.entrada, 0.07) : 'rgba(255,255,255,0.015)';
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    texto(ctx, q.rotulo, x + 10, y + 14, { tam: 11.5, peso: 650, mono: true, cor: estadoQ === 'planejado' ? PALETA.tinta2 : PALETA.tinta });
    q.marcos.forEach((m, j) => {
      const fracM = inicio + ((j + 1) / (q.marcos.length + 1)) * (fim - inicio);
      const st = fracAgora >= fracM ? 'entregue' : estadoQ === 'curso' ? 'curso' : 'planejado';
      const cor = st === 'entregue' ? ACENTO.sucesso : st === 'curso' ? ACENTO.entrada : PALETA.tinta2;
      const cy = vertical ? y + 30 + j * 0 : y + 36 + j * 30;
      const cx = vertical ? x + 10 + (j * (w - 20)) / q.marcos.length : x + 10;
      const cw = vertical ? (w - 20) / q.marcos.length - 8 : w - 20;
      retangulo(ctx, cx, cy, cw, 24, 12);
      ctx.fillStyle = st === 'entregue' ? rgba(ACENTO.sucesso, 0.14) : st === 'curso' ? rgba(ACENTO.entrada, 0.14) : 'rgba(255,255,255,0.03)';
      ctx.fill();
      ctx.strokeStyle = rgba(cor, st === 'planejado' ? 0.35 : 0.85);
      ctx.lineWidth = 1;
      if (st === 'planejado') ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      icone(ctx, st === 'entregue' ? 'circle-check' : st === 'curso' ? 'circle-dot' : m.icone ?? 'flag', cx + 13, cy + 12, 12, cor, 2.2);
      texto(ctx, caber(ctx, m.nome, cw - 32, `560 10.5px ${FONTE}`), cx + 25, cy + 12.5, { tam: 10.5, peso: 560, cor: st === 'planejado' ? PALETA.tinta2 : PALETA.tinta });
      if (st === 'curso' && estadoQ === 'curso') {
        ctx.fillStyle = rgba(ACENTO.entrada, 0.8);
        ctx.fillRect(cx + 6, cy + 21, (cw - 12) * prog, 2);
      }
    });
  });
  // now line
  const rv = Math.min(1, agoraS / total < 1 ? 1 : 1 - (agoraS - total) / 4);
  ctx.globalAlpha = rv;
  if (vertical) {
    const y = area.y + fracAgora * area.h;
    ctx.strokeStyle = ACENTO.chamada;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(area.x, y);
    ctx.lineTo(area.x + area.w, y);
    ctx.stroke();
    texto(ctx, 'agora', area.x + area.w - 4, y - 8, { tam: 10.5, peso: 700, cor: ACENTO.chamada, alinhar: 'right' });
  } else {
    const x = area.x + fracAgora * area.w;
    const g = ctx.createLinearGradient(x - 40, 0, x, 0);
    g.addColorStop(0, rgba(ACENTO.chamada, 0));
    g.addColorStop(1, rgba(ACENTO.chamada, 0.16));
    ctx.fillStyle = g;
    ctx.fillRect(x - 40, area.y, 40, area.h);
    ctx.strokeStyle = ACENTO.chamada;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, area.y - 4);
    ctx.lineTo(x, area.y + area.h);
    ctx.stroke();
    texto(ctx, 'agora', x + 5, area.y + area.h - 8, { tam: 10.5, peso: 700, cor: ACENTO.chamada });
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------------------------------------------
// Acts, narration and controls.
function atoAtual() {
  return show.continuo ? null : show.atos.atos[show.ato];
}

function narracao() {
  const a = atoAtual();
  if (!a) return `Operação contínua: ${fmt.format(show.sim.agentes.length)} agentes seguem trabalhando, a fila se esvazia e enche, e nenhum quadro se repete. A semente ${ESPEC.semente} torna cada execução igual à anterior.`;
  if (a.id === 'provar') {
    const k = show.kpi;
    return `Na simulação até aqui: ${fmt.format(Math.round(k.concluidas))} tarefas concluídas, ${fmt.format(Math.round(k.vazao))} por minuto agora, ${fmt1.format(k.p95)} s no p95 e ${Math.round(k.utilizacao * 100)}% da frota ocupada. Cenário ilustrativo, com a semente ao lado.`;
  }
  if (a.id === 'falhar') return `${NOME_FERRAMENTA[ESPEC.ferramentaLenta] ?? 'Uma ferramenta'} fica três vezes mais lenta e a verificação passa a reprovar mais: a fila cresce, a seta vermelha volta ao agente e a tarefa refaz antes de sair.`;
  if (a.id === 'escalar') return `A frota cresce de ${fmt.format(show.inicioFrota)} para ${fmt.format(show.alvoAgentes)} agentes. O desenho troca o robô inteiro por ícone, glifo ou ponto pelo tamanho na tela, e a placa de vídeo leva o fluxo de dados.`;
  return a.narracao;
}

function atualizarAtosDom(forcar = false) {
  const lis = $$('.atos li');
  const idx = show.continuo ? show.atos.atos.length : show.ato;
  lis.forEach((li, k) => {
    li.dataset.estado = k < idx ? 'feito' : k === idx ? 'agora' : 'depois';
    const p = k < idx ? 1 : k === idx && !show.continuo ? clamp(show.tAto / show.atos.atos[k].duracaoS, 0, 1) : k === idx ? 1 : 0;
    li.style.setProperty('--p', p.toFixed(3));
  });
  const t = narracao();
  const el = $('#narracao') ?? { dataset: {}, set textContent(_) {} };
  if (forcar || el.dataset.texto !== t) {
    const legenda = $('#monitor-legenda');
    const a = atoAtual();
    const trocar = () => {
      el.dataset.texto = t;
      el.textContent = t;
      if (legenda) legenda.textContent = a ? `Ato ${show.ato + 1} de ${show.atos.atos.length}: ${a.titulo}` : 'Operação contínua';
    };
    // Only named elements take part (the root has view-transition-name: none), so the canvases keep running.
    // One transition at a time: a quick second act change updates the text directly, and the skipped
    // transition's promises are handled so they never surface as page errors.
    if (PAGINA && forcar && document.startViewTransition && !document.hidden && show.tReal > 0.5 && !show.transicao) {
      const vt = document.startViewTransition(trocar);
      show.transicao = vt;
      vt.ready.catch(() => {});
      vt.updateCallbackDone.catch(() => {});
      vt.finished.catch(() => {}).finally(() => {
        if (show.transicao === vt) show.transicao = null;
      });
    } else trocar();
  }
}

function avancarAto() {
  if (show.continuo) return;
  show.ato++;
  show.tAto = 0;
  if (show.ato >= show.atos.atos.length) {
    show.continuo = true;
    show.ato = show.atos.atos.length;
  }
  aplicarAto();
}

function aplicarAto() {
  const a = atoAtual();
  const o = { ...show.sim.opcoes };
  o.falha = a?.id === 'falhar' ? Math.max(0.3, show.falhaBase * 4) : show.falhaBase;
  o.lentidao = a?.id === 'falhar' ? { [ESPEC.ferramentaLenta]: 3 } : null;
  show.sim = { ...show.sim, opcoes: o };
  atualizarAtosDom(true);
}

function alvoDaFrota() {
  const a = atoAtual();
  if (!a) return show.alvoAgentes;
  if (a.id === 'montar' || a.id === 'ligar') return show.inicioFrota;
  if (a.id === 'escalar') {
    const u = suave(clamp(show.tAto / (a.duracaoS * 0.8), 0, 1));
    return Math.round(show.inicioFrota * Math.pow(show.alvoAgentes / show.inicioFrota, u));
  }
  return show.alvoAgentes;
}

// Slider: logarithmic from 12 to the maximum of the spec.
const deslizador = $('#agentes');
const nDoDeslizador = (v) => Math.round(12 * Math.pow(ESPEC.agentesMax / 12, v / 1000));
const deslizadorDoN = (n) => Math.round((1000 * Math.log(n / 12)) / Math.log(ESPEC.agentesMax / 12));
const rotuloAgentes = $('#agentes-valor');
if (deslizador) deslizador.value = deslizadorDoN(show.alvoAgentes);
if (rotuloAgentes) rotuloAgentes.textContent = fmt.format(show.alvoAgentes);
ouvir(deslizador, 'input', () => {
  show.alvoAgentes = nDoDeslizador(Number(deslizador.value));
  if (rotuloAgentes) rotuloAgentes.textContent = fmt.format(show.alvoAgentes);
  if (show.ato < 2 && !show.continuo) {
    show.ato = 2;
    show.tAto = 0;
    aplicarAto();
  }
});

for (const b of $$('[data-acao]')) {
  ouvir(b, 'click', () => {
    const acao = b.dataset.acao;
    if (acao === 'pausar') {
      show.pausado = !show.pausado;
      b.setAttribute('aria-pressed', String(show.pausado));
      $('.rotulo', b).textContent = show.pausado ? 'Retomar a cena' : 'Pausar a cena';
    } else if (acao === 'ato') avancarAto();
    else if (acao === 'repetir') reiniciar();
    else if (acao === 'velocidade') {
      const opcoes = [0.5, 1, 2, 4];
      show.velocidade = opcoes[(opcoes.indexOf(show.velocidade) + 1) % opcoes.length];
      $('.rotulo', b).textContent = `Velocidade ${fmt.format(show.velocidade)}x`;
    } else if (acao === 'fluxo') {
      show.fluxoGpu = !show.fluxoGpu;
      b.setAttribute('aria-pressed', String(!show.fluxoGpu));
      $('.rotulo', b).textContent = show.fluxoGpu ? 'Ocultar o fluxo' : 'Mostrar o fluxo';
    } else if (acao === 'gravar') gravar(b);
    else if (acao === 'tela-cheia') $('.palco')?.requestFullscreen?.();
  });
}

// Tooltip and focus by pointer on the fleet.
const dica = $('#dica');
function agenteNoPonto(ev) {
  if (!L) return -1;
  const r = painelArq.canvas.getBoundingClientRect();
  const x = ev.clientX - r.left;
  const y = ev.clientY - r.top;
  const { grade } = L;
  const c = Math.floor((x - grade.ox) / grade.cel);
  const l = Math.floor((y - grade.oy) / grade.cel);
  if (c < 0 || l < 0 || c >= grade.cols || l >= grade.linhas) return -1;
  const i = l * grade.cols + c;
  return i < show.sim.agentes.length ? i : -1;
}
ouvir(painelArq.canvas, 'pointermove', (ev) => {
  const i = agenteNoPonto(ev);
  if (!dica) return;
  if (i < 0) {
    dica.hidden = true;
    return;
  }
  const a = show.sim.agentes[i];
  dica.hidden = false;
  dica.style.left = `${ev.clientX + 14}px`;
  dica.style.top = `${ev.clientY + 14}px`;
  dica.textContent = `Agente ${nomeAgente(i)}: ${ESTADO_INFO[a.estado].rotulo}${a.ferramenta && a.estado !== 'livre' ? `, ${NOME_FERRAMENTA[a.ferramenta]}` : ''}${a.tarefa ? `, tarefa ${fmt.format(a.tarefa)}` : ''}${a.tentativa > 1 ? ', segunda tentativa' : ''}. Clique para seguir no UML.`;
});
ouvir(painelArq.canvas, 'pointerleave', () => {
  if (dica) dica.hidden = true;
});
ouvir(painelArq.canvas, 'click', (ev) => {
  const i = agenteNoPonto(ev);
  const a = show.sim.agentes[i];
  if (!a?.tarefa || !show.logTarefas.has(a.tarefa)) return;
  foco.tarefa = a.tarefa;
  foco.agente = i;
  foco.msgs = [];
  foco.aparicao = [];
  foco.fimReal = null;
});

// ---------------------------------------------------------------------------------------------------
// The artifact viewer's downloads capability, when this page runs inside it; null anywhere else.
const capacidadeDownloads = typeof window !== 'undefined' && window.claude?.use ? Promise.resolve(window.claude.use('downloads')).catch(() => null) : Promise.resolve(null);

// Recording: composes every canvas of the stage into one and records 10 s.
let gravacao = null;
function gravar(botao) {
  if (gravacao || typeof MediaRecorder === 'undefined') return;
  const palco = $('.palco');
  const r = palco.getBoundingClientRect();
  const esc = Math.min(2, devicePixelRatio || 1);
  const cv = document.createElement('canvas');
  cv.width = Math.round(r.width * esc);
  cv.height = Math.round(r.height * esc);
  const tipos = ['video/mp4;codecs=avc1.42E01E', 'video/webm;codecs=av01', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const mime = tipos.find((t) => MediaRecorder.isTypeSupported(t)) ?? '';
  const rec = new MediaRecorder(cv.captureStream(30), { mimeType: mime, videoBitsPerSecond: 8000000 });
  const partes = [];
  rec.ondataavailable = (e) => e.data.size && partes.push(e.data);
  rec.onstop = async () => {
    const blob = new Blob(partes, { type: rec.mimeType });
    const ext = /mp4/.test(rec.mimeType) ? 'mp4' : 'webm';
    const nome = `sistema-vivo.${ext}`;
    $('.rotulo', botao).textContent = 'Gravar 10 s';
    gravacao = null;
    const a = $('#baixar-video');
    if (!a) return;
    a.hidden = false;
    a.textContent = `Baixar o vídeo (${fmt1.format(blob.size / 1048576)} MB, ${ext.toUpperCase()})`;
    // Inside the Claude artifact viewer a page cannot start a download: the downloads capability asks the
    // viewer to confirm. Opened from disk or inside an app, the plain link does the job.
    const downloads = await capacidadeDownloads;
    if (downloads) {
      a.removeAttribute('href');
      a.onclick = async (ev) => {
        ev.preventDefault();
        try {
          await downloads.save({ filename: nome, data: blob });
          a.textContent = 'Vídeo salvo';
        } catch (e) {
          if (e?.code === 'declined') a.textContent = 'Download recusado; toque de novo para tentar';
          else if (e?.code === 'rate_limited') a.textContent = 'Há uma confirmação aberta; responda a ela e tente de novo';
          else {
            a.textContent = 'Download indisponível nesta visualização';
            a.onclick = null;
          }
        }
      };
    } else {
      a.href = URL.createObjectURL(blob);
      a.download = nome;
    }
  };
  rec.start(500);
  gravacao = { cv, cx: cv.getContext('2d'), esc, r, fim: performance.now() + 10000, rec };
  $('.rotulo', botao).textContent = 'Gravando 10 s';
}
function comporGravacao() {
  if (!gravacao) return;
  const { cx, esc, cv } = gravacao;
  const r = $('.palco').getBoundingClientRect();
  cx.fillStyle = PALETA.fundo;
  cx.fillRect(0, 0, cv.width, cv.height);
  const g = cx.createRadialGradient(cv.width * 0.15, 0, 0, cv.width * 0.15, 0, cv.width * 0.6);
  g.addColorStop(0, rgba(ACENTO.entrada, 0.12));
  g.addColorStop(1, rgba(ACENTO.entrada, 0));
  cx.fillStyle = g;
  cx.fillRect(0, 0, cv.width, cv.height);
  for (const c of $$('.palco canvas')) {
    const q = c.getBoundingClientRect();
    if (!q.width) continue;
    cx.drawImage(c, (q.left - r.left) * esc, (q.top - r.top) * esc, q.width * esc, q.height * esc);
  }
  if (performance.now() > gravacao.fim && gravacao.rec.state === 'recording') gravacao.rec.stop();
}

// ---------------------------------------------------------------------------------------------------
// Live readings: windowed throughput, time per task and utilization, smoothed for display.
let proximaAmostra = 0;
function atualizarLeituras(dtReal) {
  const s = show.sim;
  const agora = s.t;
  while (show.janelaConclusoes.length && agora - show.janelaConclusoes[0] > 30) show.janelaConclusoes.shift();
  const janela = Math.min(30, Math.max(1, agora));
  const ws = show.ultimosW;
  const ord = [...ws].sort((a, b) => a - b);
  const ocupados = s.agentes.reduce((n, a) => n + (a.estado !== 'livre' ? 1 : 0), 0);
  Object.assign(show.kpi, {
    concluidas: s.contadores.concluidas,
    andamento: ocupados,
    fila: s.fila.length,
    vazao: (show.janelaConclusoes.length / janela) * 60,
    w: ws.length ? ws.reduce((a, b) => a + b, 0) / ws.length : 0,
    p95: ord.length ? ord[Math.min(ord.length - 1, Math.floor(ord.length * 0.95))] : 0,
    utilizacao: s.agentes.length ? ocupados / s.agentes.length : 0,
    reprovadas: s.contadores.reprovacoes,
  });
  const k = 1 - Math.exp(-dtReal * 6);
  for (const c of Object.keys(show.kpi)) show.exibido[c] += (show.kpi[c] - show.exibido[c]) * (c === 'concluidas' || c === 'reprovadas' ? Math.max(k, 0.3) : k);
  if (show.tReal > proximaAmostra) {
    proximaAmostra = show.tReal + 0.5;
    for (const [c, v] of [['vazao', show.kpi.vazao], ['andamento', show.kpi.andamento], ['utilizacao', show.kpi.utilizacao]]) {
      show.serie[c].push(v);
      if (show.serie[c].length > 90) show.serie[c].shift();
    }
  }
  // transition flash decays
  show.transicaoBrilho ??= new Map();
  for (const [ch, v] of show.transicaoBrilho) show.transicaoBrilho.set(ch, v * Math.exp(-dtReal * 2.5));
  for (const [ch, n] of show.transicoes) show.transicaoBrilho.set(ch, Math.min(1, (show.transicaoBrilho.get(ch) ?? 0) + n / (2 + s.agentes.length / 40)));
  show.transicoes.clear();
  while (show.limpeza.length && show.limpeza[0][1] < show.tReal) show.logTarefas.delete(show.limpeza.shift()[0]);
  // packet sampling: about 1.200 visible packet starts per second at most
  const taxa = (s.opcoes.lambda ?? 1) * 7;
  show.amostra = Math.min(1, (estreito() ? 380 : 1200) / Math.max(1, taxa));
}

// Layer plan of the current scene, shown in the readout section.
let proximoPlano = 0;
function atualizarCamadas() {
  if (show.tReal < proximoPlano) return;
  proximoPlano = show.tReal + 1;
  const chave = estreito() ? 'celular60' : 'desktop60';
  const cap = (id) => CAMADAS_DE_DESENHO.find((c) => c.id === id).capacidade[chave] ?? CAMADAS_DE_DESENHO.find((c) => c.id === id).capacidade.desktop60;
  const nAg = show.sim.agentes.length;
  const inteiro = L && (L.grade.nivel === 'completo' || L.grade.nivel === 'cartao');
  const linhas = [
    frotaPixi && frotaPixi.app.canvas.style.visibility === 'visible' ? { tipo: 'Robôs', qtd: nAg, camada: 'PixiJS 8, um ParticleContainer com cor por robô', carga: nAg / cap('pixi') } : { tipo: 'Robôs', qtd: nAg, camada: inteiro ? 'Canvas 2D, desenhados inteiros a cada quadro' : `Canvas 2D, camada fora da tela: só ${fmt.format(Math.round(show.redesenhados ?? 0))} por quadro são redesenhados`, carga: (inteiro ? nAg * 4 : (show.redesenhados ?? 0) + 1) / cap('canvas-2d') },
    { tipo: 'Pacotes e rastros', qtd: show.leitura?.pacotes ?? 0, camada: 'Canvas 2D, um sprite e um traço em lote por cor', carga: (show.leitura?.pacotes ?? 0) / cap('canvas-2d') },
    { tipo: 'Pontos de dados', qtd: fluxo && show.fluxoGpu ? fluxo.n : 0, camada: fluxo ? 'WebGL2, posição calculada no shader' : 'WebGL2 indisponível neste navegador', carga: (fluxo && show.fluxoGpu ? fluxo.n : 0) / cap('webgl2-gpu') },
    { tipo: 'Painéis, UML e órbita', qtd: 5, camada: 'Canvas 2D, um por painel, pausado fora da tela', carga: 0.02 },
    { tipo: 'Texto e botões', qtd: $$('button, a, h1, h2, h3, p, li').length, camada: 'HTML', carga: 0.01 },
  ];
  show.camadas = linhas;
  const alvo = $('#camadas-ao-vivo');
  if (!alvo) return;
  alvo.replaceChildren(...linhas.map((l) => {
    const li = document.createElement('li');
    const pct = Math.min(100, Math.round(l.carga * 100));
    for (const [cls, t] of [['tipo', l.tipo], ['qtd', fmt.format(l.qtd)], ['camada', l.camada], ['medidor', ''], ['pct', `${pct}% da capacidade medida`]]) {
      const sp = document.createElement('span');
      sp.className = cls;
      sp.textContent = t;
      if (cls === 'medidor') {
        sp.style.setProperty('--carga', `${Math.max(1, pct)}%`);
        sp.append(document.createElement('i'));
      }
      li.append(sp);
    }
    return li;
  }));
}

// ---------------------------------------------------------------------------------------------------
// Main loop.
let ultimo = performance.now();
function quadro(agora) {
  if (parado) return;
  const inicio = performance.now();
  show.quadro = (show.quadro ?? 0) + 1;
  const dtReal = Math.min(0.1, (agora - ultimo) / 1000);
  ultimo = agora;
  let sujos = [];
  if (!show.pausado) {
    show.tReal += dtReal;
    if (!show.continuo) {
      show.tAto += dtReal;
      if (show.tAto >= show.atos.atos[show.ato].duracaoS) avancarAto();
    }
    const alvo = alvoDaFrota();
    if (alvo !== show.sim.agentes.length) ajustarFrota(alvo);
    if (show.ato > 0 || show.continuo) {
      const dt = dtReal * show.velocidade;
      show.sim = stepWork(show.sim, dt);
      show.tSim += dt;
      sujos = processarEventos(show.sim.eventos);
      show.redesenhados = (show.redesenhados ?? 0) * 0.9 + sujos.length * 0.1;
      atualizarFoco();
    }
    atualizarLeituras(dtReal);
  }
  if (painelArq.visivel || monitorVisivel || show.quadro % 20 === 0) {
    painelArq.desenhar(painelArq, sujos);
    if (fluxo) {
      const alfaGpu = show.fluxoGpu ? (show.ato === 0 && !show.continuo ? 0 : clamp((show.ato > 1 || show.continuo ? 1 : show.tAto / 3), 0, 1)) * (atoAtual()?.id === 'falhar' ? 0.5 : 1) : 0;
      fluxo.desenhar(painelArq.w, painelArq.h, painelArq.dpr, show.tReal * (0.6 + 0.4 * Math.min(2, show.velocidade)), alfaGpu);
    }
  } else if (sujos.length) frotaCache.chave = '';
  for (const p of [painelOrbita, painelSeq, painelEstados, painelKpi, painelRoadmap]) if (p.visivel || show.quadro % 20 === 0) p.desenhar(p);
  desenharMonitor();
  if (gemeo.ativo) gemeo.desenhar(dtReal);
  comporGravacao();
  moverLetreiro(dtReal);
  atualizarAtosDom();
  atualizarCamadas();
  // frame meter
  const custo = performance.now() - inicio;
  const m = show.medidor;
  m.quadros.push(dtReal);
  m.custo.push(custo);
  if (m.quadros.length > 60) {
    m.quadros.shift();
    m.custo.shift();
  }
  if (dtReal > 0.05) m.longos++;
  m.fps = m.quadros.length / Math.max(0.001, m.quadros.reduce((a, b) => a + b, 0));
  // Quality follows the measured frame: under 50 fps for 2 s halves the GPU flow; above 58 fps for 6 s
  // gives half of it back. The readout in the scene shows the count in use.
  if (m.quadros.length >= 60 && !show.pausado) {
    if (m.fps < 50) m.lento = (m.lento ?? 0) + dtReal;
    else m.lento = 0;
    if (m.fps > 58) m.folga = (m.folga ?? 0) + dtReal;
    else m.folga = 0;
    const fator = show.fatorFluxo ?? 1;
    if (m.lento > 2 && fator > 1 / 32) {
      show.fatorFluxo = fator / 2;
      m.lento = 0;
      painelArq.relayout = true;
      if (fator <= 0.25 && (show.dprMax ?? 2) > 1) {
        show.dprMax = 1;
        for (const p of PAINEIS) medirPainel(p);
      }
    } else if (m.folga > 6 && fator < 1) {
      show.fatorFluxo = Math.min(1, fator * 2);
      m.folga = 0;
      painelArq.relayout = true;
    }
  }
  m.custoMedio = m.custo.reduce((a, b) => a + b, 0) / m.custo.length;
  idQuadro = requestAnimationFrame(quadro);
}

// Live ticker: newest events enter on the right while the strip runs left without stopping; hover pauses.
const trilho = $('#letreiro');
const filaLetreiro = [];
let deslocamento = 0;
let pausaLetreiro = false;
ouvir(trilho?.parentElement, 'pointerenter', () => { pausaLetreiro = true; });
ouvir(trilho?.parentElement, 'pointerleave', () => { pausaLetreiro = false; });
function letreiroNovo(html, cor) {
  if (filaLetreiro.length < 30) filaLetreiro.push({ html, cor });
}
function letreiroItem({ html, cor }) {
  const sp = document.createElement('span');
  const i = document.createElement('i');
  i.style.setProperty('--c', cor);
  const t = document.createElement('span');
  t.innerHTML = html;
  sp.append(i, t);
  return sp;
}
let vezLeitura = 0;
function leituraDoLetreiro() {
  const k = show.kpi;
  const ocupados = show.sim.agentes.length - (show.sim.agentes.filter((a) => a.estado === 'livre').length);
  const opcoes = [
    { html: `<b>${fmt.format(show.sim.agentes.length)}</b> agentes na frota, <b>${fmt.format(ocupados)}</b> trabalhando agora`, cor: ACENTO.entrada },
    { html: `<b>${fmt.format(Math.round(k.vazao))}</b> tarefas por minuto na janela de 30 s`, cor: ACENTO.chamada },
    { html: `p95 de <b>${fmt1.format(k.p95)} s</b> por tarefa, média de <b>${fmt1.format(k.w)} s</b>`, cor: ACENTO.resposta },
    { html: `<b>${fmt.format(fluxo && show.fluxoGpu ? fluxo.n : 0)}</b> pontos de dados calculados na placa de vídeo`, cor: ACENTO.verificacao },
    { html: `Fila do orquestrador: <b>${fmt.format(show.sim.fila.length)}</b> tarefas esperando`, cor: ACENTO.entrada },
  ];
  vezLeitura = (vezLeitura + 1) % opcoes.length;
  return opcoes[vezLeitura];
}

// Widths are read once per item, when it enters; the strip then moves by transform only, with no layout.
const largurasLetreiro = [];
let larguraTrilho = 0;
let larguraJanela = trilho?.parentElement.clientWidth ?? 0;
if (trilho) observar(new ResizeObserver(() => { larguraJanela = trilho.parentElement.clientWidth; })).observe(trilho.parentElement);
function moverLetreiro(dtReal) {
  if (!trilho) return;
  let novos = 0;
  while (larguraTrilho - deslocamento < larguraJanela + 400 && novos < 4) {
    const ev = filaLetreiro.shift() ?? leituraDoLetreiro();
    const item = letreiroItem(ev);
    trilho.append(item);
    const w = item.offsetWidth + 28;
    largurasLetreiro.push(w);
    larguraTrilho += w;
    novos++;
  }
  if (!pausaLetreiro && !show.pausado) deslocamento += dtReal * 48;
  if (largurasLetreiro.length && largurasLetreiro[0] < deslocamento) {
    const w = largurasLetreiro.shift();
    deslocamento -= w;
    larguraTrilho -= w;
    trilho.firstElementChild?.remove();
  }
  trilho.style.transform = `translateX(${-deslocamento}px)`;
}

// Sticky narrative: the monitor mirrors the live architecture while the reader scrolls the five acts, and
// the block in the middle of the screen takes the show to its act.
const monitor = $('#monitor canvas');
const monitorCtx = monitor?.getContext('2d');
let monitorVisivel = false;
if (monitor) observar(new IntersectionObserver(([en]) => { monitorVisivel = en.isIntersecting; })).observe(monitor);
const blocosAto = $$('.ato-bloco');
function irParaAto(k) {
  const atual = show.continuo ? show.atos.atos.length : show.ato;
  for (const b of blocosAto) b.toggleAttribute('data-ativo', Number(b.dataset.ato) === k);
  if (k === atual) return;
  show.continuo = false;
  show.ato = k;
  show.tAto = k === 0 ? 0 : Math.min(show.tAto, 1);
  aplicarAto();
}
const observadorAtos = observar(new IntersectionObserver((entradas) => {
  for (const en of entradas) if (en.isIntersecting) irParaAto(Number(en.target.dataset.ato));
}, { rootMargin: '-45% 0px -45% 0px' }));
for (const b of blocosAto) observadorAtos.observe(b);
function desenharMonitor() {
  if (!monitorVisivel || !monitorCtx || !painelArq.w) return;
  const r = monitor.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2, show.dprMax ?? 2);
  const W = Math.round(r.width * dpr);
  const H = Math.round(r.height * dpr);
  if (monitor.width !== W || monitor.height !== H) {
    monitor.width = W;
    monitor.height = H;
  }
  monitorCtx.setTransform(1, 0, 0, 1, 0, 0);
  monitorCtx.clearRect(0, 0, W, H);
  // Similar shapes show the whole panel; a monitor much wider than the panel (phone) crops around the fleet.
  const pw = painelArq.w;
  const ph = painelArq.h;
  const cobrir = W / H / (pw / ph) > 1.4 && L;
  const s = cobrir ? W / pw : Math.min(W / pw, H / ph);
  let sy = 0;
  let sh = ph;
  if (cobrir) {
    sh = Math.min(ph, H / s);
    const centro = L.frota.y + L.frota.h * 0.35;
    sy = clamp(centro - sh / 2, 0, ph - sh);
  }
  const w = pw * s;
  const h = sh * s;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  const k = painelArq.dpr;
  if (fluxo && show.fluxoGpu) monitorCtx.drawImage(glCanvas, 0, sy * k, pw * k, sh * k, x, y, w, h);
  if (frotaPixi && frotaPixi.app.canvas.style.visibility === 'visible') monitorCtx.drawImage(frotaPixi.app.canvas, 0, sy * k, pw * k, sh * k, x, y, w, h);
  monitorCtx.drawImage(painelArq.canvas, 0, sy * k, pw * k, sh * k, x, y, w, h);
}

// Table of contents follows the section on screen.
const linksSumario = $$('.sumario a');
const observadorSecoes = observar(new IntersectionObserver((entradas) => {
  for (const en of entradas) if (en.isIntersecting) for (const a of linksSumario) a.setAttribute('aria-current', String(a.getAttribute('href') === `#${en.target.id}`));
}, { rootMargin: '-40% 0px -55% 0px' }));
for (const a of linksSumario) {
  const alvo = $(a.getAttribute('href'));
  if (alvo) observadorSecoes.observe(alvo);
}

const glCanvas = $('#p-arquitetura canvas.cgl');
fluxo = criarFluxoGpu(glCanvas);
if (!fluxo) {
  glCanvas.hidden = true;
  show.fluxoGpu = false;
}
reiniciar();
Promise.all([`600 12px "Geist"`, `600 12px "Geist Mono"`].map((f) => document.fonts?.load(f))).catch(() => {});
document.fonts?.ready.then(() => {
  for (const p of PAINEIS) p.relayout = true;
});
idQuadro = requestAnimationFrame(quadro);
if (PAGINA) window.__sistemaVivo = show;

// Stops everything this scene started, so an app can mount and unmount it (React StrictMode mounts twice).
function destruir() {
  if (parado) return;
  parado = true;
  cancelAnimationFrame(idQuadro);
  for (const o of OBSERVADORES) o.disconnect();
  ABORTAR.abort();
  if (gravacao?.rec.state === 'recording') gravacao.rec.stop();
  fluxo?.gl.getExtension('WEBGL_lose_context')?.loseContext();
  frotaPixi?.destruir();
  gemeo.destruir?.();
}
