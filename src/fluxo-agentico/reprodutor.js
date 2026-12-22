const el = (id) => document.getElementById(id);
const plano = JSON.parse(el('dados-fluxo').textContent);
const roteiro = JSON.parse(el('roteiro-fluxo').textContent);
const capitulos = [...document.querySelectorAll('[data-capitulo]')];
const linhas = [...document.querySelectorAll('.nome')];
const trilhas = [...document.querySelectorAll('.trilha')];
const trechos = trilhas.map((trilha) => [...trilha.querySelectorAll('.trecho')]);
const conexoes = [...document.querySelectorAll('.conexoes g')];
const porId = new Map(plano.etapas.map((e, i) => [e.id, i]));
const cursor = document.querySelector('.cursor');
const posicao = el('posicao');
const reproduzir = el('reproduzir');
const tempoVisivel = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const lista = new Intl.ListFormat('pt-BR');
const rotulos = { executando: 'Em execução', retomada: 'Aguarda nova tentativa', pronta: 'Pronta para começar',
  concluida: 'Concluída', falhou: 'Falhou', bloqueada: 'Bloqueada', pendente: 'Aguarda dependências' };
const prioridade = ['executando', 'falhou', 'retomada', 'concluida', 'bloqueada', 'pronta', 'pendente'];
let tempo = 0, ritmo = 1, emCurso = false, quadroAnterior = null, pedidoQuadro = null;
let quadro, emMovimento = [], fixa = null, tentativaFixa = null;
const palco = criarPalco(plano, roteiro, (i) => {
  fixa = i;
  tentativaFixa = null;
  mostrarDetalhe();
  palco.pintar(tempo);
});

function acontecimento() {
  const instante = plano.marcosMs[quadro.indiceMarco];
  const mudaram = quadro.etapas.filter((f) => f.desdeMs === instante);
  const falha = mudaram.find((f) => f.estado === 'falhou' || f.estado === 'retomada');
  if (falha) {
    const e = plano.etapas[porId.get(falha.id)];
    return `${e.agente} registrou uma falha. ${e.tentativas[falha.tentativa - 1].detalhe || `Terminou a tentativa ${falha.tentativa} de “${e.nome}”.`}`;
  }
  const iniciadas = mudaram.filter((f) => f.estado === 'executando').map((f) => plano.etapas[porId.get(f.id)]);
  if (iniciadas.length > 1) return `Etapas iniciadas em paralelo por ${lista.format(iniciadas.map((e) => e.agente))}.`;
  if (iniciadas.length) {
    const e = iniciadas[0];
    const n = quadro.etapas[porId.get(e.id)].tentativa;
    if (n > 1) return `${e.agente} iniciou a tentativa ${n} de “${e.nome}”.`;
    if (e.dependeDe.length > 1) return `${e.agente} recebeu as entregas de ${lista.format(e.dependeDe.map((id) => plano.etapas[porId.get(id)].agente))}.`;
    return `${e.agente} iniciou a etapa “${e.nome}”.`;
  }
  const entrega = mudaram.findLast((f) => f.estado === 'concluida');
  if (!entrega) return 'Aguardando o início da execução.';
  const e = plano.etapas[porId.get(entrega.id)];
  return e.entrega || `${e.agente} concluiu a etapa “${e.nome}”.`;
}

function mostrarDetalhe() {
  // At a handoff, follow the starting agent. A click pins any other step across seeks.
  const foco = fixa ?? quadro.etapas.reduce((melhor, e, i, etapas) => {
    const anterior = etapas[melhor];
    if ((e.desdeMs ?? -1) !== (anterior.desdeMs ?? -1)) return (e.desdeMs ?? -1) > (anterior.desdeMs ?? -1) ? i : melhor;
    return prioridade.indexOf(e.estado) < prioridade.indexOf(anterior.estado) ? i : melhor;
  }, 0);
  const e = plano.etapas[foco];
  palco.atualizar(foco, quadro);
  const f = tentativaFixa === null ? quadro.etapas[foco] : {
    tentativa: tentativaFixa + 1, estado: e.tentativas[tentativaFixa].resultado === 'sucesso' ? 'concluida' : 'falhou',
  };
  const tentativa = e.tentativas[f.tentativa - 1];
  const nomeDe = (id) => plano.etapas[porId.get(id)].nome;
  let detalhe = '';
  if (f.estado === 'bloqueada') detalhe = `A etapa depende de “${nomeDe(e.bloqueadaPor)}”, que não entregou o resultado.`;
  if (f.estado === 'pendente') {
    const faltam = e.dependeDe.filter((id) => quadro.etapas[porId.get(id)].estado !== 'concluida');
    detalhe = `Espera a entrega de ${faltam.map((id) => `“${nomeDe(id)}”`).join(' e ')}.`;
  }
  if (f.estado === 'pronta') detalhe = 'A etapa está disponível e aguarda o início da primeira tentativa.';
  if (f.estado === 'retomada' || f.estado === 'falhou') detalhe = tentativa.detalhe || 'A tentativa terminou com falha.';
  if (f.estado === 'concluida') detalhe = [tentativa.detalhe, e.entrega].filter(Boolean).join(' ');
  el('etapa').textContent = e.nome;
  el('situacao').textContent = [e.agente, rotulos[f.estado], f.tentativa ? `Tentativa ${f.tentativa}` : ''].filter(Boolean).join(' / ');
  el('observacao').textContent = detalhe;
  el('recebe').textContent = e.dependeDe.length && f.estado !== 'pendente' ? `Recebe de ${e.dependeDe.map(nomeDe).join(' e ')}.` : '';
  el('seguir').hidden = fixa === null;
  el('acontecimento').textContent = fixa === null ? acontecimento() : `${e.nome}. ${rotulos[f.estado]}. ${detalhe}`.trim();
  linhas.forEach((linha, i) => {
    linha.setAttribute('aria-pressed', String(i === foco));
    linha.classList.toggle('ativa', quadro.etapas[i].estado === 'executando');
    trilhas[i].classList.toggle('foco', i === foco);
  });
  for (const grupo of conexoes) {
    const i = Number(grupo.dataset.destino);
    grupo.classList.toggle('destaque', i === foco || (fixa === null && quadro.etapas[i].estado === 'executando'));
  }
}

function atualizarEtapas() {
  const anterior = quadro;
  quadro = agentFlowFrame(plano, tempo);
  emMovimento = [];
  quadro.etapas.forEach((f, i) => {
    const e = plano.etapas[i];
    if (f.estado === 'executando') {
      const n = f.tentativa - 1;
      emMovimento.push({ barra: trechos[i][n].firstElementChild, t: e.tentativas[n] });
    }
    const antes = anterior?.etapas[i];
    if (antes?.estado === f.estado && antes.tentativa === f.tentativa) return;
    const impedimento = trilhas[i].querySelector('.impedimento');
    if (impedimento) impedimento.hidden = f.estado !== 'bloqueada';
    e.tentativas.forEach((t, n) => {
      const barra = trechos[i][n];
      barra.firstElementChild.style.removeProperty('transform');
      if (tempo >= t.fimMs) barra.dataset.estado = t.resultado;
      else if (tempo >= t.inicioMs) barra.dataset.estado = 'executando';
      else delete barra.dataset.estado;
    });
  });
  const concluidas = quadro.concluidas === 1 ? '1 concluída' : `${quadro.concluidas} concluídas`;
  const resumo = [`${quadro.emExecucao} em execução`, `${concluidas} de ${plano.etapas.length}`];
  if (quadro.falhas) resumo.push(`${quadro.falhas} com falha`);
  if (quadro.bloqueadas) resumo.push(quadro.bloqueadas === 1 ? '1 bloqueada' : `${quadro.bloqueadas} bloqueadas`);
  el('contagem').textContent = `${resumo.join(', ')}.`;
  const atual = roteiro.capitulos.findLastIndex((c) => c.ms <= tempo);
  capitulos.forEach((b, i) => {
    if (i !== atual) { b.removeAttribute('aria-current'); return; }
    if (b.hasAttribute('aria-current')) return;
    b.setAttribute('aria-current', 'step');
    const lista = b.closest('ol');
    if (lista.scrollWidth > lista.clientWidth && !lista.contains(document.activeElement)) {
      const x = b.getBoundingClientRect().left - lista.getBoundingClientRect().left;
      if (x < 0 || x + b.offsetWidth > lista.clientWidth) lista.scrollLeft += x;
    }
  });
  mostrarDetalhe();
}

function desenhar(ms) {
  tempo = Math.max(0, Math.min(ms, plano.duracaoMs));
  if (!quadro || tempo < plano.marcosMs[quadro.indiceMarco] || tempo >= (plano.marcosMs[quadro.indiceMarco + 1] ?? Infinity)) atualizarEtapas();
  palco.pintar(tempo);
  for (const { barra, t } of emMovimento) barra.style.transform = `scaleX(${(tempo - t.inicioMs) / (t.fimMs - t.inicioMs)})`;
  cursor.style.transform = `translateX(${100 * tempo / (plano.duracaoMs || 1)}%)`;
  posicao.value = String(Math.round(tempo));
  const relogio = tempoVisivel.format(tempo / 1000);
  if (el('tempo').textContent !== relogio) {
    el('tempo').textContent = relogio;
    posicao.setAttribute('aria-valuetext', `${relogio} segundos`);
  }
  el('anterior').disabled = tempo <= 0;
  el('proximo').disabled = tempo >= plano.duracaoMs;
}

function sincronizar() {
  if (pedidoQuadro !== null) cancelAnimationFrame(pedidoQuadro);
  quadroAnterior = null;
  pedidoQuadro = emCurso && !document.hidden ? requestAnimationFrame(avancar) : null;
  reproduzir.classList.toggle('rodando', emCurso);
  reproduzir.querySelector('span').textContent = emCurso ? 'Pausar' : tempo >= plano.duracaoMs ? 'Rever fluxo' : 'Reproduzir';
}

function avancar(agora) {
  pedidoQuadro = null;
  if (quadroAnterior !== null) desenhar(tempo + (agora - quadroAnterior) * ritmo);
  quadroAnterior = agora;
  if (tempo >= plano.duracaoMs) {
    emCurso = false;
    sincronizar();
  } else pedidoQuadro = requestAnimationFrame(avancar);
}

function irPara(ms, tentativa = null) {
  emCurso = false;
  tentativaFixa = tentativa;
  desenhar(ms);
  mostrarDetalhe();
  sincronizar();
}

reproduzir.addEventListener('click', () => {
  tentativaFixa = null;
  if (!emCurso && tempo >= plano.duracaoMs) desenhar(0);
  mostrarDetalhe();
  emCurso = !emCurso;
  sincronizar();
});
posicao.addEventListener('input', () => irPara(Number(posicao.value)));
posicao.addEventListener('keydown', (evento) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(evento.key)) return;
  evento.preventDefault();
  const passo = Math.max(1, Math.min(1000, Math.round(plano.duracaoMs / 50)));
  irPara(tempo + (evento.key === 'ArrowRight' ? passo : -passo));
});
el('proximo').addEventListener('click', () => irPara(plano.marcosMs[quadro.indiceMarco + 1] ?? plano.duracaoMs));
el('anterior').addEventListener('click', () => {
  const i = quadro.indiceMarco;
  irPara(plano.marcosMs[i] < tempo ? plano.marcosMs[i] : plano.marcosMs[i - 1] ?? 0);
});
el('velocidade').addEventListener('change', (evento) => { ritmo = Number(evento.target.value); });
capitulos.forEach((b, i) => b.addEventListener('click', () => {
  fixa = null;
  irPara(roteiro.capitulos[i].ms);
}));
el('seguir').addEventListener('click', () => { fixa = null; tentativaFixa = null; mostrarDetalhe(); palco.pintar(tempo); });
document.querySelector('.grafico').addEventListener('click', (evento) => {
  const linha = evento.target.closest('[data-linha]');
  if (!linha) return;
  fixa = Number(linha.dataset.linha);
  const trecho = evento.target.closest('[data-tentativa]');
  if (trecho) {
    const indice = Number(trecho.dataset.tentativa);
    irPara(plano.etapas[fixa].tentativas[indice].fimMs, indice);
  } else {
    tentativaFixa = null;
    mostrarDetalhe();
  }
});
document.addEventListener('visibilitychange', sincronizar);
desenhar(0);
emCurso = plano.duracaoMs > 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
reproduzir.disabled = plano.duracaoMs === 0;
sincronizar();
