import { mulberry32, vividColor } from '../fundamentos/paleta.mjs';
import atlas from '../../sistema-vivo/icones-lucide.json' with { type: 'json' };

export const CENAS_DE_FLUXO = ['auto', 'circuito', 'orbita', 'cronologia'];

// Keep the first example of each narrative beat. A failure and its retry stay paired.
// Events with the same timestamp share one stop, including a run completed at time zero.
function capitulosDoFluxo(plano, rede) {
  let abertura, paralelo, falha, recuperacao, juncao, fim;
  const simultaneas = new Map();
  const primeiro = (atual, novo) => !atual || novo.ms < atual.ms ? novo : atual;
  const marcar = (ms, delta) => simultaneas.set(ms, (simultaneas.get(ms) ?? 0) + delta);
  const comecam = new Map();
  for (const [i, etapa] of plano.etapas.entries()) {
    const ts = etapa.tentativas;
    if (!ts.length) continue;
    const inicio = { ms: ts[0].inicioMs, etapa: etapa.id };
    abertura = primeiro(abertura, inicio);
    if (rede[i].pais.length > 1) juncao = primeiro(juncao, inicio);
    if (!fim || etapa.fimMs >= fim.ms) fim = { ms: etapa.fimMs, etapa: etapa.id };
    for (const [n, t] of ts.entries()) {
      if (t.inicioMs < t.fimMs) {
        marcar(t.inicioMs, 1);
        marcar(t.fimMs, -1);
        if (!comecam.has(t.inicioMs)) comecam.set(t.inicioMs, etapa.id);
      }
      if (t.resultado === 'falha') {
        const evento = { ms: t.fimMs, etapa: etapa.id };
        falha = primeiro(falha, evento);
        if (ts[n + 1]) recuperacao = primeiro(recuperacao, { ...evento, retornoMs: ts[n + 1].inicioMs });
      }
    }
  }
  let ativas = 0;
  const atividade = [];
  for (const ms of plano.marcosMs) {
    const delta = simultaneas.get(ms) ?? 0;
    ativas += delta;
    if (ms === 0 || delta) atividade.push({ ms, ativas });
    if (!paralelo && ativas > 1 && ativas === plano.picoParalelo) {
      const etapas = plano.etapas.filter((e) => e.tentativas.some((t) => t.inicioMs <= ms && ms < t.fimMs)).map((e) => e.id);
      paralelo = { ms, etapa: comecam.get(ms), etapas };
    }
  }
  const paradas = new Map();
  function incluir(evento, tipo, titulo) {
    if (!evento) return;
    if (!paradas.has(evento.ms)) paradas.set(evento.ms, { ms: evento.ms, fatos: [] });
    const fato = { tipo, titulo, etapa: evento.etapa };
    if (evento.etapas) fato.etapas = evento.etapas;
    paradas.get(evento.ms).fatos.push(fato);
  }
  incluir(abertura, 'inicio', 'Início');
  incluir(paralelo, 'paralelo', 'Em paralelo');
  incluir(recuperacao ?? falha, 'falha', 'Falha');
  if (recuperacao) incluir({ ms: recuperacao.retornoMs, etapa: recuperacao.etapa }, 'retomada', 'Retomada');
  incluir(juncao, 'juncao', 'Junção');
  const falharam = plano.etapas.filter((e) => e.estado === 'falhou').map((e) => e.id);
  if (falharam.length) fim.etapas = falharam;
  incluir(fim, 'fim', falharam.length ? 'Fim com falha' : 'Entrega final');
  return { capitulos: [...paradas.values()].sort((a, b) => a.ms - b.ms), atividade };
}

// The seed directs color and orbital phase. Timestamps, dependencies and outcomes come only from the trace.
export function agentFlowStoryboard(plano, direcao = {}) {
  if (!direcao || typeof direcao !== 'object' || Array.isArray(direcao)) throw new Error('Informe a direção da cena como um objeto.');
  const { cena = 'auto', semente = 0, icones = {} } = direcao;
  if (!CENAS_DE_FLUXO.includes(cena)) throw new Error(`Cena inválida. Use ${CENAS_DE_FLUXO.join(', ')}.`);
  if (!Number.isInteger(semente) || semente < 0 || semente > 0xffffffff) throw new Error('Use uma semente inteira entre 0 e 4294967295.');
  const indice = new Map(plano.etapas.map((e, i) => [e.id, i]));
  if (!icones || typeof icones !== 'object' || Array.isArray(icones)) throw new Error('Informe os ícones por ID de etapa.');
  const escolhas = new Map(Object.entries(icones));
  for (const [id, icone] of escolhas) {
    if (!indice.has(id)) throw new Error(`A etapa ${id} indicada nos ícones não existe.`);
    if (typeof icone !== 'string' || !Object.hasOwn(atlas.icones, icone)) throw new Error(`Ícone desconhecido para a etapa ${id}.`);
  }
  const rede = plano.etapas.map((e) => ({ pais: e.dependeDe.map((id) => indice.get(id)), filhos: [] }));
  const niveis = [];
  let altura = 0, ramificacao = 0;
  rede.forEach((no, i) => {
    let nivel = 0;
    for (const pai of no.pais) {
      rede[pai].filhos.push(i);
      nivel = Math.max(nivel, niveis[pai] + 1);
    }
    niveis.push(nivel);
    altura = Math.max(altura, nivel + 1);
  });
  for (const [i, no] of rede.entries()) {
    ramificacao = Math.max(ramificacao, no.pais.length, no.filhos.length);
    const e = plano.etapas[i];
    const papel = no.filhos.length > 1 ? 'git-branch' : no.pais.length > 1 ? 'git-merge'
      : !no.filhos.length ? 'flag' : !no.pais.length ? 'workflow'
      : /dados|consulta/i.test(e.agente) ? 'database' : /pesquisa|busca/i.test(e.agente) ? 'search' : 'bot';
    no.icone = escolhas.get(e.id) ?? papel;
  }
  const rnd = mulberry32(semente);
  const matizes = [190, 219, 279, 167];
  const matiz = matizes[Math.floor(rnd() * matizes.length)];
  const paleta = {
    acento: vividColor(0.86, matiz, 0.88).hex,
    superficie: vividColor(0.48, matiz, 0.95).hex,
    tinta: vividColor(0.27, matiz, 0.85).hex,
  };
  const inicial = cena === 'auto' ? (ramificacao >= 3 && altura <= 4 ? 'orbita' : 'circuito') : cena;
  return { cena: inicial, semente, paleta, giro: (rnd() - 0.5) * Math.PI / 4, rede, ...capitulosDoFluxo(plano, rede) };
}

// Also inlined in the offline player. Large graphs are explored around the focus; only real
// edges between the visible vertices are drawn. Sample both directions before going another hop.
export function agentFlowMap(roteiro, foco, cena, largura) {
  const { rede, giro } = roteiro;
  if (!Number.isInteger(foco) || !rede[foco]) throw new Error('Etapa de foco desconhecida.');
  if (!['circuito', 'orbita'].includes(cena)) throw new Error('Escolha circuito ou órbita para o mapa.');
  if (!Number.isFinite(largura) || largura <= 0) throw new Error('Informe a largura do mapa em pixels.');
  const limite = 7;
  const grupo = new Set(rede.length <= limite ? rede.keys() : [foco]);
  for (const i of grupo) {
    if (grupo.size >= limite) break;
    const { pais, filhos } = rede[i];
    for (let j = 0; j < Math.max(pais.length, filhos.length) && grupo.size < limite; j++) {
      if (j < pais.length) grupo.add(pais[j]);
      if (j < filhos.length && grupo.size < limite) grupo.add(filhos[j]);
    }
  }
  const indices = [...grupo].sort((a, b) => a - b);
  const niveis = [], nivelPorNo = new Map(), arestas = [];
  let centro = foco, maiorGrau = -1;
  for (const i of indices) {
    let nivel = 0;
    for (const pai of rede[i].pais) {
      if (!grupo.has(pai)) continue;
      nivel = Math.max(nivel, nivelPorNo.get(pai) + 1);
      arestas.push({ de: pai, para: i });
    }
    (niveis[nivel] ??= []).push(i);
    nivelPorNo.set(i, nivel);
    const grau = rede[i].pais.length + rede[i].filhos.length;
    if (rede.length <= limite && grau > maiorGrau) { maiorGrau = grau; centro = i; }
  }
  const compacto = largura < 660;
  const margemX = Math.min(76, largura * 0.18);
  const xDe = (n, total) => total === 1 ? largura / 2 : margemX + n * (largura - 2 * margemX) / (total - 1);
  const nos = [];
  let altura;
  if (cena === 'orbita') {
    const satelites = indices.filter((i) => i !== centro);
    altura = compacto && satelites.length >= 5 ? 364 : 288;
    nos.push({ i: centro, x: largura / 2, y: altura / 2 - 8 });
    satelites.forEach((i, j) => {
      const angulo = -Math.PI / 2 + giro + 2 * Math.PI * j / satelites.length;
      nos.push({ i, x: largura / 2 + (largura / 2 - margemX) * Math.cos(angulo), y: altura / 2 - 8 + (altura / 2 - 51) * Math.sin(angulo) });
    });
  } else if (compacto) {
    const porLinha = Math.max(1, Math.floor(largura / 98));
    let linha = 0;
    for (const nivel of niveis) {
      for (let k = 0; k < nivel.length; k += porLinha) {
        const faixa = nivel.slice(k, k + porLinha);
        faixa.forEach((i, j) => nos.push({ i, x: xDe(j, faixa.length), y: 43 + linha * 77 }));
        linha++;
      }
    }
    altura = Math.max(100, linha * 77 + 17);
  } else {
    altura = Math.max(258, Math.max(...niveis.map((n) => n.length)) * 79 + 18);
    niveis.forEach((nivel, k) => nivel.forEach((i, j) => nos.push({
      i, x: xDe(k, niveis.length), y: (j + 0.5) * (altura - 30) / nivel.length + 7,
    })));
  }
  return { cena, largura, altura, compacto, centro, nos, arestas };
}

// An edge cannot appear to pass through an unrelated agent. Try a smooth curve first,
// then the shortest visible polyline around the projected stations and their labels.
export function agentFlowRoute(mapa, { de, para }) {
  const a = mapa.nos.find((n) => n.i === de), b = mapa.nos.find((n) => n.i === para);
  if (!a || !b || de === para) throw new Error('Informe duas etapas distintas e visíveis no mapa.');
  const outros = mapa.nos.filter((n) => n !== a && n !== b);
  const dx = b.x - a.x, dy = b.y - a.y;
  const caixas = outros.map((n) => ({ x: n.x - 47, X: n.x + 47, y: n.y - 26, Y: n.y + 45 }));
  const dentro = (p) => p.x >= 2 && p.y >= 2 && p.x <= mapa.largura - 2 && p.y <= mapa.altura - 2;
  function corta(p, q, r) {
    let entrada = 0, saida = 1;
    for (const [k, teto] of [['x', 'X'], ['y', 'Y']]) {
      const d = q[k] - p[k];
      if (d === 0) { if (p[k] < r[k] || p[k] > r[teto]) return false; }
      else {
        const v = (r[k] - p[k]) / d, w = (r[teto] - p[k]) / d;
        entrada = Math.max(entrada, Math.min(v, w));
        saida = Math.min(saida, Math.max(v, w));
        if (entrada > saida) return false;
      }
    }
    return true;
  }
  const livre = (p, q) => dentro(q) && !caixas.some((r) => corta(p, q, r));
  const curvas = mapa.cena === 'orbita' ? [0.14, -0.14, 0.36, -0.36, 0.65, -0.65] : [0, 0.32, -0.32];
  for (const curva of curvas) {
    let x1 = a.x + dx / 3 - curva * dy, x2 = b.x - dx / 3 - curva * dy;
    let y1 = a.y + dy / 3 + curva * dx, y2 = b.y - dy / 3 + curva * dx;
    if (curva === 0 && mapa.compacto) { x1 = a.x; x2 = b.x; y1 = y2 = (a.y + b.y) / 2; }
    if (curva === 0 && !mapa.compacto) { y1 = a.y; y2 = b.y; x1 = x2 = (a.x + b.x) / 2; }
    const pontos = [a];
    for (let j = 1; j <= 28; j++) {
      const t = j / 28, u = 1 - t;
      const p = { x: u ** 3 * a.x + 3 * u * t * (u * x1 + t * x2) + t ** 3 * b.x,
        y: u ** 3 * a.y + 3 * u * t * (u * y1 + t * y2) + t ** 3 * b.y };
      if (!livre(pontos.at(-1), p)) break;
      pontos.push(p);
    }
    if (pontos.length === 29) return pontos;
  }
  const vertices = [a, b];
  for (const r of caixas) {
    for (const x of [r.x - 2, r.X + 2]) for (const y of [r.y - 2, r.Y + 2]) {
      if (dentro({ x, y })) vertices.push({ x, y });
    }
  }
  const distancias = vertices.map(() => Infinity), anterior = [], abertos = new Set(vertices.keys());
  distancias[0] = 0;
  while (abertos.size) {
    let i;
    for (const k of abertos) if (i === undefined || distancias[k] < distancias[i]) i = k;
    if (!Number.isFinite(distancias[i]) || i === 1) break;
    abertos.delete(i);
    const p = vertices[i];
    for (const k of abertos) {
      const q = vertices[k], d = distancias[i] + Math.hypot(q.x - p.x, q.y - p.y);
      if (d < distancias[k] && livre(p, q)) { distancias[k] = d; anterior[k] = i; }
    }
  }
  const rota = [];
  if (Number.isFinite(distancias[1])) for (let i = 1; i !== undefined; i = anterior[i]) rota.push(vertices[i]);
  return rota.reverse();
}
