// The canvas only paints the graph. Buttons keep names, inspection and keyboard focus in the DOM.
// The replay owns the clock: pausing, seeking or changing composition all paint the same instant.
function criarPalco(plano, roteiro, inspecionar) {
  const raiz = document.getElementById('palco');
  const canvas = raiz.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const camada = raiz.querySelector('.estacoes');
  const recorte = raiz.querySelector('.recorte');
  const vistas = document.querySelector('.vistas');
  const tempoView = document.getElementById('vista-tempo');
  const botoes = new Map();
  const { acento } = roteiro.paleta;
  const corFalha = '#ff9b78', corPendente = '#7296ab';
  let cena, mapa, ligacoes = [], foco = 0, quadro, tempo = 0, raizDoMapa, dprAnterior;

  function botaoDoNo(i) {
    const e = plano.etapas[i], papel = roteiro.rede[i].icone;
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'estacao';
    botao.title = `${e.agente} — ${e.nome}`;
    botao.setAttribute('aria-label', `Inspecionar ${e.nome} (${e.agente})`);
    const selo = document.createElement('span');
    selo.className = 'selo';
    selo.append(document.getElementById(`icone-${papel}`).content.cloneNode(true));
    const ponteiro = document.createElement('i');
    ponteiro.className = 'ponteiro';
    selo.append(ponteiro);
    const nome = document.createElement('span');
    nome.className = 'agente-mapa';
    nome.textContent = e.agente;
    botao.append(selo, nome);
    botao.addEventListener('click', () => inspecionar(i));
    camada.append(botao);
    return { botao, ponteiro };
  }

  function trajetoria(aresta) {
    const pontos = agentFlowRoute(mapa, aresta);
    if (!pontos.length) return null;
    const path = new Path2D();
    const distancias = [0];
    path.moveTo(pontos[0].x, pontos[0].y);
    for (let i = 1; i < pontos.length; i++) {
      const a = pontos[i - 1], b = pontos[i];
      distancias.push(distancias[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
      path.lineTo(b.x, b.y);
    }
    function ponto(t) {
      const d = t * distancias.at(-1);
      const i = Math.max(1, distancias.findIndex((s) => s >= d));
      const a = pontos[i - 1], b = pontos[i], parte = (d - distancias[i - 1]) / (distancias[i] - distancias[i - 1] || 1);
      return { x: a.x + parte * (b.x - a.x), y: a.y + parte * (b.y - a.y) };
    }
    const seta = ponto(0.59), ponta = ponto(0.61);
    return { ...aresta, path, ponto, seta, angulo: Math.atan2(ponta.y - seta.y, ponta.x - seta.x) };
  }

  function posicionar() {
    if (!ctx || cena === 'cronologia') return;
    const largura = raiz.clientWidth;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const centro = roteiro.rede.length <= 7 ? 0 : foco;
    if (!largura || (mapa?.largura === largura && mapa.cena === cena && raizDoMapa === centro && dprAnterior === dpr)) return;
    mapa = agentFlowMap(roteiro, centro, cena, largura);
    raizDoMapa = centro;
    dprAnterior = dpr;
    raiz.style.height = `${mapa.altura}px`;
    canvas.width = Math.round(largura * dpr);
    canvas.height = Math.round(mapa.altura * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pontos = new Map(mapa.nos.map((no) => [no.i, no]));
    ctx.lineJoin = 'round';
    ligacoes = mapa.arestas.map(trajetoria).filter(Boolean);
    for (const [i, { botao }] of botoes) {
      if (!pontos.has(i)) { botao.remove(); botoes.delete(i); }
    }
    for (const { i, x, y } of mapa.nos) {
      if (!botoes.has(i)) botoes.set(i, botaoDoNo(i));
      const { botao } = botoes.get(i);
      botao.style.left = `${x}px`;
      botao.style.top = `${y}px`;
    }
    const notas = [];
    if (pontos.size < roteiro.rede.length) notas.push(`${pontos.size} de ${roteiro.rede.length} etapas no mapa local`);
    if (ligacoes.length < mapa.arestas.length) notas.push('Veja as demais ligações na cronologia');
    recorte.hidden = notas.length === 0;
    recorte.textContent = notas.join('. ');
  }

  function pintar(ms) {
    tempo = ms;
    if (!ctx || !mapa || !quadro || cena === 'cronologia') return;
    const { largura, altura } = mapa;
    ctx.clearRect(0, 0, largura, altura);
    if (cena === 'orbita' && mapa.nos.length > 1) {
      ctx.strokeStyle = '#c9eeff35';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 7]);
      ctx.beginPath();
      ctx.ellipse(largura / 2, altura / 2 - 8, largura / 2 - Math.min(76, largura * 0.18), altura / 2 - 51, 0, 0, 2 * Math.PI);
      ctx.stroke();
    }
    for (const l of ligacoes) {
      const e = plano.etapas[l.de], estado = quadro.etapas[l.de].estado;
      const entrega = estado === 'concluida';
      const falhou = estado === 'falhou' || estado === 'bloqueada';
      ctx.strokeStyle = falhou ? corFalha : entrega ? acento : corPendente;
      ctx.lineWidth = entrega ? 2.4 : 1.45;
      ctx.setLineDash(entrega ? [] : [4, 5]);
      ctx.stroke(l.path);
      ctx.save();
      ctx.translate(l.seta.x, l.seta.y);
      ctx.rotate(l.angulo);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(-4, -3); ctx.lineTo(0, 0); ctx.lineTo(-4, 3);
      ctx.stroke();
      ctx.restore();
      // A brief echo of the recorded handoff. Never draw a packet before the source delivers.
      const p = (ms - e.fimMs) / 680;
      if (entrega && p >= 0 && p < 1) {
        const pos = l.ponto(p);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = acento; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(pos.x, pos.y, 3.6, 0, 2 * Math.PI); ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
    ctx.setLineDash([]);
    for (const no of mapa.nos) {
      const f = quadro.etapas[no.i];
      if (f.estado !== 'executando') continue;
      const { botao, ponteiro } = botoes.get(no.i);
      const t = plano.etapas[no.i].tentativas[f.tentativa - 1];
      const progresso = (ms - t.inicioMs) / (t.fimMs - t.inicioMs);
      const fase = ((ms - t.inicioMs) / 1150) % 1;
      ctx.globalAlpha = 0.52 * (1 - fase);
      ctx.strokeStyle = acento; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(no.x, no.y, 24 + 13 * fase, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
      botao.style.setProperty('--volta', `${360 * progresso}deg`);
      ponteiro.style.transform = `rotate(${360 * progresso}deg)`;
    }
  }

  function atualizar(indice, estado) {
    foco = indice;
    quadro = estado;
    if (cena === 'cronologia') return;
    posicionar();
    for (const [i, { botao }] of botoes) {
      const situacao = quadro.etapas[i].estado;
      botao.dataset.estado = situacao;
      botao.setAttribute('aria-pressed', String(i === foco));
      if (situacao !== 'executando') botao.style.setProperty('--volta', situacao === 'concluida' ? '360deg' : '0deg');
    }
  }

  function trocar(modo) {
    cena = ctx && typeof Path2D === 'function' ? modo : 'cronologia';
    raiz.dataset.cena = cena;
    raiz.hidden = cena === 'cronologia';
    tempoView.hidden = !raiz.hidden;
    for (const btn of vistas.querySelectorAll('button')) btn.setAttribute('aria-pressed', String(btn.dataset.cena === cena));
    if (quadro) { atualizar(foco, quadro); pintar(tempo); }
  }
  vistas.hidden = !ctx || typeof Path2D !== 'function';
  vistas.addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (b) trocar(b.dataset.cena);
  });
  const redimensionar = () => { if (quadro && !raiz.hidden) { atualizar(foco, quadro); pintar(tempo); } };
  if (typeof ResizeObserver === 'function') new ResizeObserver(redimensionar).observe(raiz);
  else window.addEventListener('resize', redimensionar);
  trocar(roteiro.cena);
  return { atualizar, pintar };
}
