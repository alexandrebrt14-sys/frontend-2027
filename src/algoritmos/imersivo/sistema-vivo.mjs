// Living systems at scale: platform demos with many elements working at once (agents, robots, packets,
// logos, UML). Picks the draw layer by animated element count (capacities measured in Chromium on
// 02/12/2026), runs a deterministic continuous-work simulation of a fleet, turns a task into a UML
// sequence, plans loop phases for a master loop that closes without a jump, packet flow by Little's law, semantic zoom,
// fleet grid, orbit rings for logos, logo optical size, icon atlas, the keynote acts and the demo grammar.

import { umlForQuestion } from '../diagramas/uml.mjs';

// ---------------------------------------------------------------------------------------------------
// Draw layers. Capacity = most moving elements, each one repositioned every frame, with mean frame up to
// 16.7 ms and p95 up to 25 ms (60 Hz) or mean up to 8.3 ms (120 Hz), on the grid 100, 300, 1k, 3k, 10k,
// 30k, 100k, 300k, 1M. Measured on 02/12/2026: Intel i9-13900HX, RTX 4060 Laptop (ANGLE D3D11), Chromium
// 156 headless with GPU, DPR 1, 1440 x 900, 6 px sprite on orthogonal paths; WebGL figures with the GPU
// synchronized by readPixels. "celular60" is the same machine with the CPU throttled 4x: it slows script
// and DOM, never the GPU, so it is a proxy for a weak phone and the GPU-bound layers stay unmeasured there.
export const MEDICAO_CAMADAS = {
  data: '02/12/2026',
  maquina: 'Intel Core i9-13900HX, NVIDIA RTX 4060 Laptop (ANGLE D3D11), Chromium 156 headless com GPU, DPR 1, 1440 x 900',
  quadroMs: {
    svg: { 100: 2.2, 300: 5.2, 1000: 61.1 },
    dom: { 100: 2.5, 300: 6.4, 1000: 35.1, 3000: 170.5 },
    'canvas-2d': { 100: 0.5, 300: 1.0, 1000: 4.3, 3000: 10.2, 10000: 38.9, 30000: 137.5 },
    'canvas-2d-texto': { 100: 0.7, 300: 2.1, 1000: 12.0, 3000: 42.5, 10000: 142.3 },
    pixi: { 100000: 9.3, 300000: 34.8, 1000000: 119.4 },
    'webgl2-gpu': { 100000: 2.3, 300000: 2.5, 1000000: 5.6 },
  },
  rotulo: 'medido',
};

export const CAMADAS_DE_DESENHO = [
  {
    id: 'dom-svg', nome: 'DOM e SVG',
    capacidade: { desktop60: 300, desktop120: 300, celular60: 100 },
    serve: 'texto, ícones com estado, nós com clique e foco, rótulos e painéis',
    pacotes: [],
    nota: 'entre 300 e 1.000 elementos animados o quadro despenca (SVG: 5,2 ms com 300 e 61 ms com 1.000); animar só transform e opacity',
  },
  {
    id: 'canvas-2d', nome: 'Canvas 2D',
    capacidade: { desktop60: 3000, desktop120: 1000, celular60: 1000 },
    serve: 'frota de robôs em sprites, pacotes com rastro, contadores e painéis desenhados, tudo gravável',
    pacotes: [],
    nota: 'sprite pré-renderizado por estado e tamanho, desenhado com drawImage; um fillText por elemento triplica o custo (1.000 rótulos: 12 ms contra 4,3 ms); o que não muda vai para uma camada fora da tela redesenhada só na célula que mudou',
  },
  {
    id: 'pixi', nome: 'PixiJS 8 (WebGL ou WebGPU)',
    capacidade: { desktop60: 100000, desktop120: 30000, celular60: 30000 },
    serve: 'dezenas de milhares de sprites com interação, filtros e texto em bitmap',
    pacotes: ['pixi.js@8.23.0'],
    react: ['@pixi/react@9.0.0'],
    nota: 'limitado pelo JavaScript que reposiciona cada partícula (1 milhão: 87 ms de JS por quadro); ParticleContainer para massa, Container com eventos para o que recebe clique',
  },
  {
    id: 'webgl2-gpu', nome: 'WebGL2 com posição calculada no shader',
    capacidade: { desktop60: 1000000, desktop120: 1000000, celular60: null },
    serve: 'fluxo de dados em massa: centenas de milhares de pontos ao longo das arestas',
    pacotes: [],
    nota: 'atributos estáticos (caminho, fase, velocidade) e um uniform de tempo; nenhuma atualização por elemento no JS (1 milhão: 5,6 ms com a GPU sincronizada); no celular a GPU manda e não foi medida',
  },
  {
    id: 'webgpu-compute', nome: 'WebGPU com compute shader',
    capacidade: { desktop60: null, desktop120: null, celular60: null },
    serve: 'milhões de partículas que interagem entre si (colisão, campo de força, enxame)',
    pacotes: ['three@0.187.0'],
    nota: 'Three.js WebGPURenderer com TSL compute; reserva em WebGL2 sem interação entre partículas; não medido aqui, conferir no alvo antes de prometer',
  },
];

const ORDEM_CAMADAS = CAMADAS_DE_DESENHO.map((c) => c.id);

// Capacities from the phone bench page (pesquisa/2026-12-sistemas-vivos/bench-celular.html): the largest
// smooth count per renderer at the phone's own refresh rate, with DOM and SVG folded into one layer (the
// smaller of the two). A renderer the phone could not run stays null, never a guess.
export function phoneCapacities(resultado = {}) {
  const m = resultado.maiorN ?? {};
  const valor = (x) => (Number.isFinite(x) && x > 0 ? x : null);
  const domSvg = [m.svg, m.dom].filter((x) => Number.isFinite(x));
  return {
    data: resultado.data ?? null,
    aparelho: { gpu: resultado.gpu ?? null, hz: resultado.hz ?? null, tela: resultado.tela ?? null, dpr: resultado.dprUsado ?? null, nucleos: resultado.nucleos ?? null, userAgent: resultado.userAgent ?? null },
    celular60: {
      'dom-svg': valor(domSvg.length ? Math.min(...domSvg) : null),
      'canvas-2d': valor(m.canvas2d),
      pixi: valor(m.pixi),
      'webgl2-gpu': valor(m['webgl2-gpu']),
    },
    rotulo: 'medido',
    aviso: resultado.hz && resultado.hz !== 60 ? `tela a ${resultado.hz} Hz: o limite vale para o quadro dessa tela` : null,
  };
}

// Which layers each kind of element accepts, from the cheapest up.
const TIPOS_DE_ELEMENTO = {
  rotulos: { aceita: ['dom-svg', 'canvas-2d', 'pixi'], animado: false },
  nos: { aceita: ['dom-svg', 'canvas-2d', 'pixi'], animado: true },
  logos: { aceita: ['dom-svg', 'canvas-2d', 'pixi'], animado: false },
  agentes: { aceita: ['dom-svg', 'canvas-2d', 'pixi', 'webgl2-gpu'], animado: true },
  pacotes: { aceita: ['canvas-2d', 'pixi', 'webgl2-gpu'], animado: true },
  particulas: { aceita: ['canvas-2d', 'pixi', 'webgl2-gpu', 'webgpu-compute'], animado: true },
};

// Unmeasured capacity (null) counts as unlimited only as the last resort, and the plan says so.
const capacidadeDe = (camada, chave) => CAMADAS_DE_DESENHO.find((x) => x.id === camada).capacidade[chave] ?? Infinity;
const medida = (camada, chave) => CAMADAS_DE_DESENHO.find((x) => x.id === camada).capacidade[chave] !== null;

// Layer plan for a scene with many kinds of elements on screen at once. Each kind takes the cheapest
// layer where it uses at most `fatia` of that layer's capacity (several kinds share one frame); the sum
// of loads across layers must stay under 1. Video capture needs every moving element in a canvas.
export function liveSceneRenderer({ elementos = {}, dispositivo = 'desktop', hz = 60, react = false, gravarVideo = false, interacaoPorElemento = false, fatia = 0.5 } = {}) {
  const chave = dispositivo === 'celular' ? 'celular60' : hz >= 120 ? 'desktop120' : 'desktop60';
  const orcamentoMs = Number((1000 / (dispositivo === 'celular' ? 60 : hz)).toFixed(1));
  const atribuicoes = [];
  const sugestoes = [];
  for (const [tipo, quantidade] of Object.entries(elementos)) {
    const regra = TIPOS_DE_ELEMENTO[tipo];
    if (!regra || !quantidade) continue;
    let aceita = regra.aceita;
    if (gravarVideo && regra.animado) aceita = aceita.filter((c) => c !== 'dom-svg');
    if (interacaoPorElemento && tipo !== 'particulas') aceita = aceita.filter((c) => c !== 'webgl2-gpu');
    const camada = aceita.find((c) => medida(c, chave) && quantidade <= capacidadeDe(c, chave) * fatia) ?? aceita.find((c) => !medida(c, chave)) ?? aceita[aceita.length - 1];
    const carga = Number((quantidade / capacidadeDe(camada, chave)).toFixed(3));
    atribuicoes.push({ tipo, quantidade, camada, carga, medida: medida(camada, chave) });
    if (!medida(camada, chave)) sugestoes.push(`${tipo}: ${camada} não foi medida em ${dispositivo}; confira o quadro no aparelho de referência antes de prometer ${quantidade}.`);
    if (carga > fatia) sugestoes.push(`${tipo}: ${quantidade} passa do teto de ${camada}; agregue com zoom semântico (cada ponto vale k elementos) ou reduza no tier base.`);
  }
  const camadas = ORDEM_CAMADAS.filter((id) => atribuicoes.some((a) => a.camada === id)).map((id) => {
    const doTipo = atribuicoes.filter((a) => a.camada === id);
    const def = CAMADAS_DE_DESENHO.find((c) => c.id === id);
    return { id, nome: def.nome, tipos: doTipo.map((a) => a.tipo), carga: Number(doTipo.reduce((s, a) => s + a.carga, 0).toFixed(3)), pacotes: react && def.react ? def.react.concat(def.pacotes) : def.pacotes };
  });
  const cargaTotal = Number(camadas.reduce((s, c) => s + c.carga, 0).toFixed(3));
  if (cargaTotal > 1) sugestoes.push(`Carga somada ${cargaTotal}: o quadro estoura. Suba a camada do tipo mais pesado ou agregue.`);
  if (gravarVideo) sugestoes.push('Gravação: tudo o que se move fica em canvas; o DOM só para controles, que não entram no vídeo.');
  if (react && atribuicoes.some((a) => a.tipo === 'nos' && a.camada === 'dom-svg')) sugestoes.push('Nós em React Flow (@xyflow/react) com posições do ELK (flowLayout).');
  // Paint order: GPU mass at the bottom, 2D in the middle, DOM text and controls on top.
  const pilha = ['fundo', ...['webgpu-compute', 'webgl2-gpu', 'pixi', 'canvas-2d', 'dom-svg'].filter((id) => camadas.some((c) => c.id === id))];
  return {
    dispositivo, hz, orcamentoMs, atribuicoes, camadas, pilha, cargaTotal,
    dentroDoOrcamento: cargaTotal <= 1,
    pacotes: [...new Set(camadas.flatMap((c) => c.pacotes))],
    sugestoes,
  };
}

// ---------------------------------------------------------------------------------------------------
// Continuous work of a fleet. A task arrives (Poisson), waits in a FIFO queue, takes the next free agent
// after the last one served (round robin, so the work spreads over the whole fleet) and walks the states
// below; verification may fail once and send it back to plan.
export const ESTADOS_DE_TRABALHO = [
  { id: 'livre', rotulo: 'livre', papel: 'neutro', icone: 'bot', movimento: 'respira' },
  { id: 'planejando', rotulo: 'planejando', papel: 'acento-1', icone: 'brain', movimento: 'pulsa' },
  { id: 'ferramenta', rotulo: 'chamando ferramenta', papel: 'acento-2', icone: 'wrench', movimento: 'gira' },
  { id: 'aguardando', rotulo: 'aguardando resposta', papel: 'acento-3', icone: 'hourglass', movimento: 'respira' },
  { id: 'verificando', rotulo: 'verificando', papel: 'acento-4', icone: 'list-checks', movimento: 'varre' },
  { id: 'reprovado', rotulo: 'reprovado: refaz', papel: 'erro', icone: 'circle-x', movimento: 'tremor' },
  { id: 'concluido', rotulo: 'concluído', papel: 'sucesso', icone: 'circle-check', movimento: 'brilho' },
];

export const TRANSICOES_DE_TRABALHO = [
  ['livre', 'planejando', 'recebe tarefa'],
  ['planejando', 'ferramenta', 'escolhe ferramenta'],
  ['ferramenta', 'aguardando', 'chamada enviada'],
  ['aguardando', 'verificando', 'resposta chega'],
  ['verificando', 'concluido', 'aprovado'],
  ['verificando', 'reprovado', 'reprovado'],
  ['reprovado', 'planejando', 'refaz'],
  ['concluido', 'livre', 'entrega'],
];

// Share of the mean service time per phase, plus fixed visual beats for failure and delivery.
const FRACAO_FASE = { planejando: 0.2, ferramenta: 0.1, aguardando: 0.5, verificando: 0.2 };
const FIXO_S = { reprovado: 0.8, concluido: 0.5 };
const PROXIMA = { planejando: 'ferramenta', ferramenta: 'aguardando', aguardando: 'verificando' };

export const FERRAMENTAS_PADRAO = [
  { id: 'busca', nome: 'Busca', icone: 'search', peso: 3 },
  { id: 'banco', nome: 'Banco de dados', icone: 'database', peso: 3 },
  { id: 'codigo', nome: 'Execução de código', icone: 'code-xml', peso: 2 },
  { id: 'navegador', nome: 'Navegador', icone: 'globe', peso: 2 },
  { id: 'mensagens', nome: 'E-mail e chat', icone: 'mail', peso: 1 },
  { id: 'arquivos', nome: 'Arquivos', icone: 'file-text', peso: 1 },
];

// mulberry32 as a pure step over a 32-bit state: [value in [0, 1), next state].
function sortear(estado) {
  const a = (estado + 0x6d2b79f5) >>> 0;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, a];
}

// Exponential factor with mean close to 1, clipped to [0.3, 3] so no phase is instant or endless.
function fatorExp(estado) {
  const [u, s] = sortear(estado);
  return [Math.min(3, Math.max(0.3, -Math.log(1 - u))), s];
}

export function initWork({ agentes = 12, servicoMedioS = 8, utilizacaoAlvo = 0.75, chegadasPorMinuto = null, falha = 0.08, ferramentas = FERRAMENTAS_PADRAO, lentidao = null, semente = 2026 } = {}) {
  // Expected time per task: service + delivery beat + a share of rework (whole service again plus the red beat).
  const tempoMedio = servicoMedioS + FIXO_S.concluido + falha * (servicoMedioS + FIXO_S.reprovado);
  const lambda = chegadasPorMinuto ? chegadasPorMinuto / 60 : (utilizacaoAlvo * agentes) / tempoMedio;
  let rng = (semente >>> 0) || 1;
  let u;
  [u, rng] = sortear(rng);
  return {
    t: 0, rng,
    opcoes: { agentes, servicoMedioS, falha, lambda, ferramentas, tempoMedio, utilizacaoAlvo, lentidao },
    proximaChegada: -Math.log(1 - u) / lambda,
    proximoId: 1,
    cursor: 0,
    ocupados: 0,
    heap: [],
    fila: [],
    agentes: Array.from({ length: agentes }, (_, i) => ({ id: i, estado: 'livre', tarefa: null, desde: 0, fim: Infinity, ferramenta: null, tentativa: 0 })),
    tarefas: {},
    contadores: { chegadas: 0, concluidas: 0, reprovacoes: 0, emAndamento: 0 },
    acumulado: { areaSistema: 0, areaOcupados: 0, areaFila: 0, somaW: 0, somaEspera: 0, ultimosW: [] },
    eventos: [],
  };
}

// Next phase end among all agents: a binary min-heap of [end, agent] with lazy deletion (an entry whose end
// no longer matches the agent is stale and is dropped when it reaches the top). Ties go to the lower index,
// the same order as a scan from index 0, so results do not change; the cost per event drops from the fleet
// size to its logarithm (20.000 agents: 44,5 ms per 1/60 s step with the scan).
const antes = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
function empilhar(h, e) {
  h.push(e);
  let i = h.length - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (!antes(h[i], h[p])) break;
    [h[i], h[p]] = [h[p], h[i]];
    i = p;
  }
}
function desempilhar(h) {
  const topo = h[0];
  const ultimo = h.pop();
  if (h.length) {
    h[0] = ultimo;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1;
      const r = l + 1;
      let m = i;
      if (l < h.length && antes(h[l], h[m])) m = l;
      if (r < h.length && antes(h[r], h[m])) m = r;
      if (m === i) break;
      [h[i], h[m]] = [h[m], h[i]];
      i = m;
    }
  }
  return topo;
}

// Advances the simulation by dt seconds and returns a new state. Agents that did not change keep the
// same object, so a fleet of thousands steps every frame without copying it all.
export function stepWork(estado, dt) {
  const s = {
    ...estado,
    fila: [...estado.fila],
    agentes: [...estado.agentes],
    tarefas: { ...estado.tarefas },
    contadores: { ...estado.contadores },
    acumulado: { ...estado.acumulado, ultimosW: [...estado.acumulado.ultimosW] },
    eventos: [],
  };
  const { opcoes } = s;
  const tFim = estado.t + dt;
  let rng = s.rng;
  const sorteio = () => {
    let v;
    [v, rng] = sortear(rng);
    return v;
  };
  const fator = () => {
    let f;
    [f, rng] = fatorExp(rng);
    return f;
  };
  const somaPesos = opcoes.ferramentas.reduce((a, f) => a + (f.peso ?? 1), 0);
  const escolherFerramenta = () => {
    let x = sorteio() * somaPesos;
    for (const f of opcoes.ferramentas) {
      x -= f.peso ?? 1;
      if (x <= 0) return f.id;
    }
    return opcoes.ferramentas[opcoes.ferramentas.length - 1].id;
  };
  // A slow tool (opcoes.lentidao = { [tool]: factor }) stretches only the wait for its answer.
  const duracao = (fase, ferramenta) => FIXO_S[fase] ?? FRACAO_FASE[fase] * opcoes.servicoMedioS * fator() * (fase === 'aguardando' ? opcoes.lentidao?.[ferramenta] ?? 1 : 1);
  // The heap is copied once per step (entries are never mutated), so the state stays a value.
  const heap = estado.heap ? estado.heap.slice() : [];
  if (!estado.heap) estado.agentes.forEach((a, i) => { if (a.fim !== Infinity) empilhar(heap, [a.fim, i]); });
  let ocupadosN = estado.ocupados ?? estado.agentes.reduce((n, a) => n + (a.estado !== 'livre' ? 1 : 0), 0);
  const mudar = (i, para, t, extra = {}) => {
    const a = s.agentes[i];
    const novo = { ...a, ...extra, estado: para, desde: t, fim: Infinity };
    if (para !== 'livre') {
      novo.fim = t + duracao(para, novo.ferramenta);
      empilhar(heap, [novo.fim, i]);
    }
    if (a.estado === 'livre' && para !== 'livre') ocupadosN++;
    else if (a.estado !== 'livre' && para === 'livre') ocupadosN--;
    s.agentes[i] = novo;
    s.eventos.push({ t, tipo: 'transicao', agente: i, tarefa: novo.tarefa ?? a.tarefa, de: a.estado, para, ferramenta: novo.ferramenta ?? a.ferramenta });
  };
  const atribuir = (i, t) => {
    const id = s.fila.shift();
    const tarefa = { ...s.tarefas[id], agente: i, inicio: t };
    s.tarefas[id] = tarefa;
    s.acumulado.somaEspera += t - tarefa.chegada;
    mudar(i, 'planejando', t, { tarefa: id, tentativa: 1, ferramenta: escolherFerramenta() });
  };
  let t = estado.t;
  for (;;) {
    while (heap.length && s.agentes[heap[0][1]]?.fim !== heap[0][0]) desempilhar(heap);
    const iMin = heap.length ? heap[0][1] : -1;
    const fimMin = heap.length ? heap[0][0] : Infinity;
    const proximo = Math.min(fimMin, s.proximaChegada);
    const ate = Math.min(proximo, tFim);
    const emSistema = s.fila.length + ocupadosN;
    s.acumulado.areaSistema += emSistema * (ate - t);
    s.acumulado.areaOcupados += (emSistema - s.fila.length) * (ate - t);
    s.acumulado.areaFila += s.fila.length * (ate - t);
    t = ate;
    if (proximo > tFim) break;
    if (s.proximaChegada <= fimMin) {
      const id = s.proximoId++;
      s.tarefas[id] = { id, chegada: t, agente: null, inicio: null };
      s.fila.push(id);
      s.contadores.chegadas++;
      s.eventos.push({ t, tipo: 'chegada', tarefa: id });
      s.proximaChegada = t - Math.log(1 - sorteio()) / opcoes.lambda;
      const n = s.agentes.length;
      let livre = -1;
      for (let k = 0; k < n; k++) {
        const i = (s.cursor + k) % n;
        if (s.agentes[i].estado === 'livre') {
          livre = i;
          break;
        }
      }
      if (livre >= 0) {
        s.cursor = (livre + 1) % n;
        atribuir(livre, t);
      }
      continue;
    }
    desempilhar(heap);
    const a = s.agentes[iMin];
    if (PROXIMA[a.estado]) mudar(iMin, PROXIMA[a.estado], t);
    else if (a.estado === 'verificando') {
      if (a.tentativa === 1 && sorteio() < opcoes.falha) {
        s.contadores.reprovacoes++;
        mudar(iMin, 'reprovado', t);
      } else mudar(iMin, 'concluido', t);
    } else if (a.estado === 'reprovado') mudar(iMin, 'planejando', t, { tentativa: a.tentativa + 1, ferramenta: escolherFerramenta() });
    else if (a.estado === 'concluido') {
      const tarefa = s.tarefas[a.tarefa];
      const w = t - tarefa.chegada;
      s.acumulado.somaW += w;
      s.acumulado.ultimosW.push(w);
      if (s.acumulado.ultimosW.length > 400) s.acumulado.ultimosW.shift();
      s.contadores.concluidas++;
      delete s.tarefas[a.tarefa];
      s.eventos.push({ t, tipo: 'conclusao', tarefa: a.tarefa, agente: iMin, tempoS: w });
      mudar(iMin, 'livre', t, { tarefa: null, ferramenta: null, tentativa: 0 });
      if (s.fila.length) atribuir(iMin, t);
    }
  }
  // Stale entries pile up; rebuild when the heap grows past three times the fleet.
  if (heap.length > 3 * s.agentes.length + 64) {
    const limpo = [];
    s.agentes.forEach((a, i) => { if (a.fim !== Infinity) empilhar(limpo, [a.fim, i]); });
    s.heap = limpo;
  } else s.heap = heap;
  s.t = tFim;
  s.rng = rng;
  s.ocupados = ocupadosN;
  s.contadores.emAndamento = ocupadosN;
  return s;
}

// Live readings of a state: throughput, utilization, queue, mean and p95 time in system, Little's law.
export function workMetrics(estado) {
  const { t, contadores: c, acumulado: a, opcoes } = estado;
  const tempo = Math.max(t, 1e-9);
  const ordenados = [...a.ultimosW].sort((x, y) => x - y);
  const p95 = ordenados.length ? ordenados[Math.min(ordenados.length - 1, Math.floor(0.95 * ordenados.length))] : 0;
  const L = a.areaSistema / tempo;
  const lambdaMedida = c.concluidas / tempo;
  const W = c.concluidas ? a.somaW / c.concluidas : 0;
  const porEstado = Object.fromEntries(ESTADOS_DE_TRABALHO.map((e) => [e.id, 0]));
  for (const ag of estado.agentes) porEstado[ag.estado]++;
  return {
    segundos: Number(t.toFixed(2)),
    chegadas: c.chegadas, concluidas: c.concluidas, reprovacoes: c.reprovacoes, emAndamento: c.emAndamento, naFila: estado.fila.length,
    vazaoPorMin: Number((lambdaMedida * 60).toFixed(2)),
    utilizacao: Number((a.areaOcupados / tempo / opcoes.agentes).toFixed(3)),
    filaMedia: Number((a.areaFila / tempo).toFixed(2)),
    esperaMediaS: c.concluidas ? Number((a.somaEspera / Math.max(1, c.chegadas - estado.fila.length)).toFixed(2)) : 0,
    tempoMedioS: Number(W.toFixed(2)),
    p95S: Number(p95.toFixed(2)),
    little: { L: Number(L.toFixed(2)), lambdaW: Number((lambdaMedida * W).toFixed(2)) },
    porEstado,
  };
}

// Runs the fleet for a window at a fixed step and returns the readings and a sample of events.
export function continuousWork(opcoes = {}) {
  const { segundos = 600, passoS = 0.1, amostraEventos = 40, ...resto } = opcoes;
  let s = initWork(resto);
  const amostra = [];
  for (let k = 0; k < Math.round(segundos / passoS); k++) {
    s = stepWork(s, passoS);
    if (amostra.length < amostraEventos) amostra.push(...s.eventos.slice(0, amostraEventos - amostra.length));
  }
  return { opcoes: { ...s.opcoes, lambdaPorMin: Number((s.opcoes.lambda * 60).toFixed(2)) }, metricas: workMetrics(s), amostra, rotulo: 'cenário ilustrativo' };
}

// UML sequence of one task, built from its transition events in the simulation.
export function sequenceFromWork(eventos = [], { canal = 'Canal', orquestrador = 'Orquestrador', agente = 'Agente', verificacao = 'Verificação', nomeFerramenta = (id) => id } = {}) {
  const msgs = [];
  for (const e of eventos) {
    if (e.tipo === 'chegada') msgs.push({ de: canal, para: orquestrador, texto: `tarefa ${e.tarefa}`, tipo: 'assincrona' });
    if (e.tipo !== 'transicao') continue;
    const f = e.ferramenta ? nomeFerramenta(e.ferramenta) : 'Ferramenta';
    if (e.para === 'planejando' && e.de === 'livre') msgs.push({ de: orquestrador, para: agente, texto: 'atribui', tipo: 'sincrona' });
    if (e.para === 'aguardando') msgs.push({ de: agente, para: f, texto: 'chama', tipo: 'sincrona' });
    if (e.para === 'verificando') {
      msgs.push({ de: f, para: agente, texto: 'resultado', tipo: 'retorno' });
      msgs.push({ de: agente, para: verificacao, texto: 'confere', tipo: 'sincrona' });
    }
    if (e.para === 'reprovado') msgs.push({ de: verificacao, para: agente, texto: 'reprovado: refaz', tipo: 'retorno', alerta: true });
    if (e.para === 'concluido') {
      msgs.push({ de: verificacao, para: agente, texto: 'aprovado', tipo: 'retorno' });
      msgs.push({ de: agente, para: orquestrador, texto: 'entrega', tipo: 'retorno' });
    }
    if (e.para === 'livre') msgs.push({ de: orquestrador, para: canal, texto: 'resposta', tipo: 'assincrona' });
  }
  return msgs;
}

// ---------------------------------------------------------------------------------------------------
// Choreography of continuous loops. Periods snap to divisors of one master loop (the video loop closes without a jump);
// phases follow the golden ratio so no two loops pulse together; only one focus loop speaks at a time.
const PHI = 0.6180339887;

export function liveLoopPlan(loops = [], { mestreMaxS = 24, passoS = 0.5 } = {}) {
  const arred = (x) => Math.max(passoS, Math.round(x / passoS) * passoS);
  const mdc = (a, b) => (b < 1e-9 ? a : mdc(b, a % b));
  const unidades = loops.map((l) => Math.round(arred(l.periodoS) / passoS));
  const mmc = unidades.reduce((m, u) => (m * u) / mdc(m, u), 1);
  let mestreS = mmc * passoS;
  let ajustados = 0;
  if (mestreS > mestreMaxS) mestreS = Math.max(passoS, Math.floor(Math.max(mestreMaxS, ...loops.map((l) => l.periodoS)) / passoS) * passoS);
  const focos = loops.filter((l) => l.papel === 'foco');
  const plano = loops.map((l, i) => {
    const ciclos = Math.max(1, Math.round(mestreS / l.periodoS));
    const periodoS = Number((mestreS / ciclos).toFixed(3));
    if (Math.abs(periodoS - l.periodoS) > 1e-6) ajustados++;
    const fase = (i * PHI) % 1;
    const iFoco = focos.indexOf(l);
    return {
      id: l.id, papel: l.papel ?? 'ambiente', pedidoS: l.periodoS, periodoS, ciclos,
      faseS: Number((fase * periodoS).toFixed(3)),
      turno: iFoco >= 0 ? { inicioS: Number(((mestreS / focos.length) * iFoco).toFixed(3)), fimS: Number(((mestreS / focos.length) * (iFoco + 1)).toFixed(3)) } : null,
    };
  });
  // Unison: two loops with the same period whose phases are within 5% of the period.
  let emUnissono = 0;
  for (let i = 0; i < plano.length; i++) for (let j = i + 1; j < plano.length; j++) {
    const a = plano[i];
    const b = plano[j];
    if (Math.abs(a.periodoS - b.periodoS) < 1e-6 && Math.abs(a.faseS - b.faseS) < 0.05 * a.periodoS) emUnissono++;
  }
  return { mestreS: Number(mestreS.toFixed(3)), loops: plano, ajustados, emUnissono, emenda: 'perfeita: todo laço fecha um número inteiro de ciclos no laço mestre' };
}

// Packets per edge by Little's law: in flight = throughput x crossing time. Points are capped by spacing
// on the edge and by a global ceiling; above it each point stands for k messages, and the legend says so.
export function packetFlowPlan(arestas = [], { velocidadePxS = 240, espacamentoMinPx = 12, teto = 20000 } = {}) {
  const base = arestas.map((a) => {
    const travessiaS = a.comprimentoPx / velocidadePxS;
    const emTransito = (a.vazaoPorS ?? 0) * travessiaS;
    const maxAresta = Math.max(1, Math.floor(a.comprimentoPx / espacamentoMinPx));
    return { id: a.id, travessiaS: Number(travessiaS.toFixed(3)), emTransito, desenhados: Math.min(emTransito, maxAresta) };
  });
  const total = base.reduce((s, a) => s + a.desenhados, 0);
  const escala = total > teto ? teto / total : 1;
  const saida = base.map((a) => {
    const desenhados = a.emTransito > 0 ? Math.max(1, Math.round(a.desenhados * escala)) : 0;
    const representa = desenhados ? Math.max(1, a.emTransito / desenhados) : 0;
    return { id: a.id, travessiaS: a.travessiaS, emTransito: Number(a.emTransito.toFixed(2)), desenhados, representa: Number(representa.toFixed(2)), intervaloS: desenhados ? Number((a.travessiaS / desenhados).toFixed(4)) : null };
  });
  const maior = saida.reduce((m, a) => Math.max(m, a.representa), 0);
  return {
    arestas: saida,
    totalDesenhados: saida.reduce((s, a) => s + a.desenhados, 0),
    teto,
    legenda: maior > 1.05 ? `cada ponto representa até ${Math.round(maior)} mensagens` : 'cada ponto é uma mensagem',
  };
}

// ---------------------------------------------------------------------------------------------------
// Semantic zoom: what an element shows by its size on screen.
const NIVEIS_ZOOM = [
  { nivel: 'ponto', ate: 3, mostra: ['cor do estado'] },
  { nivel: 'glifo', ate: 10, mostra: ['cor do estado', 'brilho no foco'] },
  { nivel: 'icone', ate: 22, mostra: ['ícone', 'anel de estado'] },
  { nivel: 'cartao', ate: 48, mostra: ['ícone', 'anel de estado', 'rótulo curto', 'ferramenta em uso'] },
  { nivel: 'completo', ate: Infinity, mostra: ['ícone', 'anel de estado', 'rótulo', 'ferramenta em uso', 'métrica', 'logo'] },
];

export function semanticZoom(tamanhoPx) {
  const n = NIVEIS_ZOOM.find((z) => tamanhoPx < z.ate);
  const todos = NIVEIS_ZOOM[NIVEIS_ZOOM.length - 1].mostra;
  return { nivel: n.nivel, mostra: n.mostra, esconde: todos.filter((m) => !n.mostra.includes(m)) };
}

// Fleet grid: the largest square cell that fits n agents in the area, and the zoom level of the cell.
export function fleetGrid(n, { largura = 600, altura = 400, vao = 0.18 } = {}) {
  let melhor = { colunas: 1, linhas: n, celulaPx: 0 };
  for (let colunas = 1; colunas <= Math.max(1, n); colunas++) {
    const linhas = Math.ceil(n / colunas);
    const celula = Math.min(largura / colunas, altura / linhas);
    if (celula > melhor.celulaPx) melhor = { colunas, linhas, celulaPx: celula };
  }
  const ladoPx = melhor.celulaPx * (1 - vao);
  return {
    ...melhor,
    celulaPx: Number(melhor.celulaPx.toFixed(2)),
    ladoPx: Number(ladoPx.toFixed(2)),
    nivel: semanticZoom(ladoPx).nivel,
    ocupacao: Number(((n * melhor.celulaPx ** 2) / (largura * altura)).toFixed(3)),
  };
}

// Orbit rings for a hub and its integrations: ring k holds floor(2 pi r / (size + gap)); rings fill in
// order, the last one spreads evenly, and odd rings shift half a step so logos never line up radially.
export function orbitLayout(n, { raioInicial = 120, passoRaio = 72, tamanho = 44, vao = 18, centro = [0, 0], inicioGraus = -90 } = {}) {
  const aneis = [];
  const posicoes = [];
  let resta = n;
  for (let k = 0; resta > 0 && k < 64; k++) {
    const raio = raioInicial + k * passoRaio;
    const capacidade = Math.max(1, Math.floor((2 * Math.PI * raio) / (tamanho + vao)));
    const usados = Math.min(capacidade, resta);
    const passo = 360 / usados;
    const desvio = k % 2 ? passo / 2 : 0;
    for (let j = 0; j < usados; j++) {
      const ang = inicioGraus + desvio + j * passo;
      const rad = (ang * Math.PI) / 180;
      posicoes.push({ i: n - resta + j, anel: k, angulo: Number(ang.toFixed(2)), x: Number((centro[0] + raio * Math.cos(rad)).toFixed(2)), y: Number((centro[1] + raio * Math.sin(rad)).toFixed(2)) });
    }
    aneis.push({ raio, capacidade, usados });
    resta -= usados;
  }
  return { aneis, posicoes, raioExterno: aneis.length ? aneis[aneis.length - 1].raio + tamanho / 2 : 0 };
}

// Logo optical size: equal area instead of equal width or height, so a wide wordmark and a square
// symbol carry the same visual weight; width and height have ceilings. Six or more logos together go
// monochrome on the stage and take their own color only in focus.
export function logoNormalize(logos = [], { alturaBase = 32, larguraMaxFator = 3.2, alturaMaxFator = 1.25 } = {}) {
  const area = alturaBase * alturaBase;
  const itens = logos.map((l) => {
    const r = l.largura / l.altura;
    let h = Math.sqrt(area / r);
    let w = h * r;
    if (w > larguraMaxFator * alturaBase) {
      w = larguraMaxFator * alturaBase;
      h = w / r;
    }
    if (h > alturaMaxFator * alturaBase) {
      h = alturaMaxFator * alturaBase;
      w = h * r;
    }
    return { id: l.id, largura: Number(w.toFixed(1)), altura: Number(h.toFixed(1)), respiroPx: Number((0.25 * h).toFixed(1)) };
  });
  return {
    itens,
    tratamento: logos.length >= 6 ? 'monocromático no palco, cor da marca só no foco' : 'cor da marca',
    fonte: 'kit oficial da marca; na falta, Simple Icons (dados CC0, a marca continua de quem a registrou); sem nenhum dos dois, monograma',
    uso: 'uso nominativo: mostrar que o sistema conversa com a ferramenta, sem sugerir parceria ou endosso',
  };
}

// Icon atlas for a GPU layer: square cells with padding, power-of-two side up to 4096, split when it
// does not fit; MSDF when the same icon shows at sizes more than 2x apart.
export function iconAtlasPlan({ icones = 40, estados = 1, tamanhoPx = 32, dpr = 2, padding = 2, escalaMin = 1, escalaMax = 1, ladoMax = 4096 } = {}) {
  const celula = Math.ceil(tamanhoPx * dpr) + 2 * padding;
  const total = icones * estados;
  const porAtlas = Math.floor(ladoMax / celula) ** 2;
  const atlas = Math.max(1, Math.ceil(total / porAtlas));
  const noAtlas = Math.ceil(total / atlas);
  const colunas = Math.ceil(Math.sqrt(noAtlas));
  let lado = 1;
  while (lado < colunas * celula) lado *= 2;
  return {
    celulaPx: celula, colunas, ladoPx: lado, atlas,
    ocupacao: Number(((noAtlas * celula * celula) / (lado * lado)).toFixed(3)),
    memoriaKb: Math.round((lado * lado * 4 * atlas) / 1024),
    msdf: escalaMax / escalaMin > 2,
    motivo: escalaMax / escalaMin > 2 ? 'o ícone aparece em tamanhos mais de 2x diferentes: MSDF mantém a borda nítida' : 'bitmap no tamanho de exibição x dpr basta',
  };
}

// ---------------------------------------------------------------------------------------------------
// Keynote acts: build the architecture, turn the flow on, scale, fail and recover, prove with a number.
const ATOS_PADRAO = [
  { id: 'montar', titulo: 'Monta a arquitetura', peso: 0.18, camera: 'plano aberto parado', entra: 'camadas aparecem uma a uma, arestas se desenham', narracao: 'Cada camada entra no lugar: entrada, orquestração, frota e ferramentas.' },
  { id: 'ligar', titulo: 'Liga o fluxo', peso: 0.2, camera: 'aproxima do orquestrador', entra: 'pacotes começam a correr e a sequência UML acompanha uma tarefa', narracao: 'Uma tarefa entra, o orquestrador escolhe um agente e a ferramenta responde.' },
  { id: 'escalar', titulo: 'Escala a frota', peso: 0.22, camera: 'afasta até ver a frota inteira', entra: 'a frota cresce e o zoom semântico troca robô por glifo e glifo por ponto', narracao: 'De uma dúzia para centenas de agentes trabalhando ao mesmo tempo.' },
  { id: 'falhar', titulo: 'Falha e recupera', peso: 0.2, camera: 'foco na verificação', entra: 'a verificação reprova, a seta vermelha volta e a tarefa refaz', narracao: 'A verificação reprova uma resposta; o agente refaz antes de entregar.' },
  { id: 'provar', titulo: 'Prova com número', peso: 0.2, camera: 'plano aberto com os contadores', entra: 'contadores grandes, linha do agora no roadmap', narracao: 'O número na tela vem da própria simulação, com a fonte ao lado.' },
];

export function keynoteActs({ duracaoS = 60, atos = ATOS_PADRAO } = {}) {
  const somaPesos = atos.reduce((s, a) => s + (a.peso ?? 1), 0);
  let inicio = 0;
  const saida = atos.map((a) => {
    const dur = (duracaoS * (a.peso ?? 1)) / somaPesos;
    const ato = { ...a, inicioS: Number(inicio.toFixed(2)), fimS: Number((inicio + dur).toFixed(2)), duracaoS: Number(dur.toFixed(2)) };
    inicio += dur;
    return ato;
  });
  const sugestoes = [];
  for (const a of saida) {
    if (a.duracaoS < 6) sugestoes.push(`${a.id}: ${a.duracaoS} s é curto para o olho acompanhar; junte com o ato vizinho ou alongue.`);
    if (a.duracaoS > 20) sugestoes.push(`${a.id}: ${a.duracaoS} s cansa; divida em dois atos.`);
  }
  if (!saida.some((a) => a.id === 'falhar')) sugestoes.push('Sem o ato de falha, a demo ensina que agente acerta sempre; mostre a reprovação.');
  return { duracaoS, atos: saida, sugestoes };
}

// Demo grammar seen in platform keynotes and roadmaps: the pattern, when it fits, the stack and the trap.
export const GRAMATICA_DE_DEMO = [
  { id: 'montagem-em-camadas', nome: 'Montagem em camadas', quando: 'explicar uma arquitetura nova', mostra: 'as camadas entram uma por vez, as arestas se desenham e só então o fluxo liga', stack: 'SVG com GSAP (DrawSVG) ou Canvas com traço progressivo', armadilha: 'tudo aparecer de uma vez, sem ordem de leitura' },
  { id: 'hub-e-raios', nome: 'Hub e raios', quando: 'mostrar integrações em volta de uma plataforma', mostra: 'logos em anéis em volta do núcleo, com pacotes indo e voltando', stack: 'orbitLayout e logoNormalize; logos em sprite ou atlas', armadilha: 'logos de tamanhos desiguais e coloridos competindo com o dado' },
  { id: 'frota', nome: 'Frota trabalhando', quando: 'provar trabalho simultâneo e contínuo de agentes ou robôs', mostra: 'grade de agentes com estado, ferramenta em uso e contadores ao vivo', stack: 'continuousWork, fleetGrid e semanticZoom em Canvas 2D ou PixiJS', armadilha: 'todos piscando juntos (sem fase) ou fila reta de tarefas paralelas' },
  { id: 'gemeo-digital', nome: 'Gêmeo digital', quando: 'a pergunta é espacial: fábrica, armazém, datacenter, robô físico', mostra: 'réplica 3D com robôs e esteiras rodando a mesma simulação', stack: 'Three.js com instâncias (InstancedMesh) e WebGPU; Rapier só se a física ensina', armadilha: 'filme de robô bonito sem dado nem estado' },
  { id: 'linha-do-agora', nome: 'Roadmap com linha do agora', quando: 'mostrar o que já foi entregue, o que roda e o que vem', mostra: 'trimestres, marcos que mudam de planejado para entregue e a linha do agora correndo', stack: 'Canvas ou SVG com o mesmo relógio da simulação', armadilha: 'roadmap estático com datas sem estado' },
  { id: 'sala-de-controle', nome: 'Sala de controle', quando: 'dar a sensação de operação real com números', mostra: 'contadores grandes, vazão, p95, utilização e medidor de quadros', stack: 'workMetrics no mesmo quadro do desenho; número com rótulo medido ou cenário ilustrativo', armadilha: 'número inventado sem rótulo' },
  { id: 'zoom-semantico', nome: 'Zoom semântico', quando: 'ir do sistema inteiro ao detalhe de um agente', mostra: 'do ponto ao glifo, do glifo ao robô completo com ferramenta e métrica', stack: 'semanticZoom por tamanho na tela', armadilha: 'encolher tudo até virar pó ilegível' },
  { id: 'antes-e-depois', nome: 'Antes e depois', quando: 'provar ganho de paralelismo ou de automação', mostra: 'a mesma carga no sequencial e no paralelo, com o tempo de parede de cada um', stack: 'parallelTiming e raias (laneLayout)', armadilha: 'comparar números de execuções diferentes' },
  { id: 'fluxo-agentico', nome: 'Passagem de trabalho entre agentes', quando: 'acompanhar uma execução com dependências', mostra: 'capítulos de paralelismo, falha, retomada e entrega com as tentativas de cada etapa', stack: 'agentFlowTimeline e agentFlowStoryboard no build, circuito e órbita em Canvas 2D e cronologia em SVG sob o mesmo relógio', armadilha: 'começar a síntese enquanto uma das entradas ainda está em produção' },
];

// ---------------------------------------------------------------------------------------------------
// Whole plan for a request: signals in the text, patterns, element counts, layers, simulation, loops,
// acts, UML and acceptance criteria.
const numeroNoTexto = (p, rotulo) => {
  const m = p.match(new RegExp(`(\\d[\\d.]*)\\s*(mil\\s+)?${rotulo}`));
  if (!m) return null;
  const n = Number(m[1].replace(/\./g, ''));
  return m[2] ? n * 1000 : n;
};

export function isAgentFlowRequest(pedido = '') {
  return /ag[eê]ntic|fluxos? (?:animados? )?de agentes?\b|replay de agentes|passagem (?:de trabalho )?entre agentes/i.test(pedido);
}

export function livingSystemPlan(pedido = '', { agentes = null, dispositivo = 'desktop', hz = 60, duracaoS = 60, semente = 2026 } = {}) {
  const p = String(pedido).toLowerCase();
  const sinais = {
    uml: /uml|sequ[eê]ncia|m[aá]quina de estados|diagrama de (classes|componentes|implanta)/.test(p),
    logos: /logo|integra[cç]|marcas?\b|parceir|conectores?/.test(p),
    robos: /rob[oô]|bra[cç]o|f[aá]brica|armaz[eé]m|esteira/.test(p),
    agentes: /agente|ag[eê]ntic|frota|subagente|workers?|tarefas? simult|paralel/.test(p),
    fluxoAgentico: isAgentFlowRequest(p),
    roadmap: /roadmap|linha do tempo|marcos?\b|trimestre|cronograma/.test(p),
    video: /v[ií]deo|gravar|mp4|keynote|apresenta[cç][aã]o/.test(p),
    react: /react|next/.test(p),
    espacial: /3d|three|g[eê]meo digital|datacenter|f[aá]brica/.test(p),
  };
  const nAgentes = agentes ?? numeroNoTexto(p, '(agentes|rob[oô]s)') ?? (sinais.agentes || sinais.robos ? 48 : 12);
  const nLogos = numeroNoTexto(p, '(logos|integra[cç][oõ]es)') ?? (sinais.logos ? 12 : 0);
  const padroes = ['montagem-em-camadas', 'sala-de-controle'];
  if (sinais.fluxoAgentico) padroes.unshift('fluxo-agentico');
  if (sinais.agentes || sinais.robos) padroes.push('frota');
  if (sinais.logos) padroes.push('hub-e-raios');
  if (sinais.roadmap) padroes.push('linha-do-agora');
  if (sinais.espacial) padroes.push('gemeo-digital');
  if (nAgentes > 120) padroes.push('zoom-semantico');
  const nos = 12 + nLogos;
  const grade = fleetGrid(nAgentes, { largura: 420, altura: 420 });
  const comRotulo = ['cartao', 'completo'].includes(grade.nivel);
  const pacotes = Math.round(nAgentes * 4);
  const particulas = Math.round(Math.min(400000, nAgentes * 120));
  const elementos = { nos, logos: nLogos, rotulos: nos + (comRotulo ? nAgentes : 0), agentes: nAgentes, pacotes, particulas };
  const desenho = liveSceneRenderer({ elementos, dispositivo, hz, react: sinais.react, gravarVideo: sinais.video });
  const sim = continuousWork({ agentes: Math.min(nAgentes, 200), segundos: 240, semente });
  const loops = liveLoopPlan([
    { id: 'respiracao-da-frota', periodoS: 4 },
    { id: 'piscar-dos-robos', periodoS: 5.5 },
    { id: 'varredura-do-radar', periodoS: 3 },
    { id: 'sequencia-uml-em-foco', periodoS: 12, papel: 'foco' },
    { id: 'trimestre-do-roadmap', periodoS: 12, papel: 'foco' },
  ]);
  const uml = sinais.uml ? umlForQuestion(pedido) : umlForQuestion('sequência de chamadas entre agentes');
  const atos = keynoteActs({ duracaoS });
  return {
    pedido, sinais, padroes: padroes.map((id) => GRAMATICA_DE_DEMO.find((g) => g.id === id)),
    elementos, frota: grade, desenho, simulacao: sim, loops, uml, maquinaDeEstados: { estados: ESTADOS_DE_TRABALHO.map((e) => e.id), transicoes: TRANSICOES_DE_TRABALHO },
    atos,
    criteriosDeAceite: [
      'cada número na tela vem da simulação ou de fonte com data, e carrega o rótulo medido ou cenário ilustrativo',
      'nenhum par de laços pisca junto (emUnissono 0) e o laço mestre fecha sem salto',
      'a reprovação aparece e volta ao planejamento antes da entrega',
      `quadro médio dentro de ${desenho.orcamentoMs} ms com a frota no tamanho pedido, conferido no medidor da própria cena`,
      'o zoom semântico troca o desenho pelo tamanho na tela, sem texto abaixo de 10 px',
      'logos com tamanho óptico igual (logoNormalize) e monocromáticos quando são seis ou mais',
    ],
    laboratorio: sinais.fluxoAgentico ? 'node src/cli.mjs fluxo-agentico --html saida/fluxo-agentico.html' : 'node src/cli.mjs sistema-vivo "<pedido>" --html saida/sistema-vivo.html',
  };
}
