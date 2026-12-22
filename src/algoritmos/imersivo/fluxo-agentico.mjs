// Compile once in dependency order. The same timeline drives the CLI, the chart and the inspector.
function texto(valor, campo) {
  if (typeof valor !== 'string' || !valor.trim()) throw new Error(`Informe ${campo}.`);
  return valor.trim();
}

function milissegundos(valor, campo) {
  if (!Number.isSafeInteger(valor) || valor < 0) throw new Error(`${campo} precisa ser um inteiro não negativo em milissegundos.`);
  return valor;
}

function ordenarEtapas(etapas) {
  if (!Array.isArray(etapas) || !etapas.length) throw new Error('Informe ao menos uma etapa.');
  const porId = new Map();
  for (const entrada of etapas) {
    const id = texto(entrada?.id, 'o ID da etapa');
    if (porId.has(id)) throw new Error(`ID de etapa repetido (${id}).`);
    const deps = entrada.dependeDe ?? [];
    if (!Array.isArray(deps)) throw new Error(`dependeDe precisa ser uma lista em ${id}.`);
    const dependeDe = deps.map((d) => texto(d, `uma dependência de ${id}`));
    if (new Set(dependeDe).size !== dependeDe.length) throw new Error(`Dependência repetida em ${id}.`);
    porId.set(id, { entrada, id, dependeDe, faltam: dependeDe.length, seguintes: [] });
  }
  const ordem = [];
  for (const etapa of porId.values()) {
    if (!etapa.faltam) ordem.push(etapa);
    for (const id of etapa.dependeDe) {
      if (!porId.has(id)) throw new Error(`Dependência desconhecida em ${etapa.id} (${id}).`);
      porId.get(id).seguintes.push(etapa);
    }
  }
  for (let i = 0; i < ordem.length; i++) {
    for (const proxima of ordem[i].seguintes) {
      proxima.faltam--;
      if (!proxima.faltam) ordem.push(proxima);
    }
  }
  if (ordem.length !== etapas.length) throw new Error('Há um ciclo nas dependências do fluxo.');
  return ordem;
}

function intervalos(entrada, origem, prontaMs) {
  let anterior = prontaMs;
  return entrada.tentativas.map((t, i, lista) => {
    const campo = `${entrada.id}, tentativa ${i + 1}`;
    if (!t || typeof t !== 'object') throw new Error(`Tentativa inválida em ${campo}.`);
    const resultado = t.resultado ?? (origem === 'simulado' ? 'sucesso' : null);
    if (resultado !== 'sucesso' && resultado !== 'falha') throw new Error(`Resultado inválido em ${campo}. Use sucesso ou falha.`);
    if (resultado === 'sucesso' && i < lista.length - 1) throw new Error(`Há uma tentativa depois do sucesso em ${campo}.`);
    let inicioMs, fimMs;
    if (origem === 'registrado') {
      if ('duracaoMs' in t || 'esperaMs' in t) throw new Error(`Use início e fim registrados em ${campo}.`);
      inicioMs = milissegundos(t.inicioMs, `${campo}, inicioMs`);
      fimMs = milissegundos(t.fimMs, `${campo}, fimMs`);
      if (inicioMs < anterior || fimMs < inicioMs) throw new Error(`Horários incompatíveis com a dependência ou a tentativa em ${campo}.`);
    } else {
      if ('inicioMs' in t || 'fimMs' in t) throw new Error(`Use duracaoMs para simular ${campo}.`);
      inicioMs = milissegundos(anterior + milissegundos(t.esperaMs ?? 0, 'esperaMs'), 'O início');
      fimMs = milissegundos(inicioMs + milissegundos(t.duracaoMs, `${campo}, duracaoMs`), 'O fim');
    }
    anterior = fimMs;
    return { inicioMs, fimMs, resultado, detalhe: String(t.detalhe ?? '') };
  });
}

export function agentFlowTimeline(espec = {}) {
  const origem = espec?.origem ?? 'simulado';
  if (!['simulado', 'registrado'].includes(origem)) throw new Error('Use a origem simulado ou registrado.');
  const compiladas = new Map();
  const variacao = new Map([[0, 0]]);
  const marcar = (ms, delta) => variacao.set(ms, (variacao.get(ms) ?? 0) + delta);
  let repeticoes = 0;

  for (const { entrada, id, dependeDe } of ordenarEtapas(espec?.etapas)) {
    const nome = texto(entrada.nome, `o nome de ${id}`);
    const agente = texto(entrada.agente, `o agente de ${id}`);
    const pais = dependeDe.map((d) => compiladas.get(d));
    let prontaMs = 0, impedimento = null;
    for (const pai of pais) {
      prontaMs = Math.max(prontaMs, pai.fimMs);
      if (pai.estado !== 'concluida' && (!impedimento || pai.fimMs < impedimento.fimMs)) impedimento = pai;
    }
    if (!Array.isArray(entrada.tentativas) || (!impedimento && !entrada.tentativas.length)) {
      throw new Error(`Informe as tentativas de ${id}.`);
    }
    if (impedimento && origem === 'registrado' && entrada.tentativas.length) {
      throw new Error(`A etapa ${id} tem execução registrada após falha de uma dependência.`);
    }
    const tentativas = impedimento ? [] : intervalos(entrada, origem, prontaMs);
    const ultima = tentativas.at(-1);
    const fimMs = impedimento ? impedimento.fimMs : ultima.fimMs;
    const estado = impedimento ? 'bloqueada' : ultima.resultado === 'sucesso' ? 'concluida' : 'falhou';
    for (const t of tentativas) {
      marcar(t.inicioMs, 1);
      marcar(t.fimMs, -1);
    }
    repeticoes += Math.max(0, tentativas.length - 1);
    compiladas.set(id, { id, nome, agente, dependeDe, entrega: String(entrada.entrega ?? ''),
      prontaMs: impedimento ? null : prontaMs, fimMs, estado, bloqueadaPor: impedimento?.id ?? null, tentativas });
  }

  // Half-open spans: simultaneous ends and starts contribute a single net change.
  const marcosMs = [...variacao.keys()].sort((a, b) => a - b);
  let ativas = 0, picoParalelo = 0;
  for (const ms of marcosMs) {
    ativas += variacao.get(ms);
    picoParalelo = Math.max(picoParalelo, ativas);
  }
  const etapas = [...compiladas.values()];
  const duracaoMs = marcosMs.at(-1);
  // One longest dependency chain in the simulated schedule, including configured waits.
  // Recorded gaps may have external causes; they cannot establish a critical path.
  const caminhoCritico = [];
  if (origem === 'simulado' && etapas.every((e) => e.estado === 'concluida')) {
    let etapa = etapas.findLast((e) => e.fimMs === duracaoMs);
    while (etapa) {
      caminhoCritico.push(etapa.id);
      etapa = etapa.dependeDe.map((id) => compiladas.get(id)).find((pai) => pai.fimMs === etapa.prontaMs);
    }
    caminhoCritico.reverse();
  }
  return { titulo: texto(espec.titulo ?? 'Fluxo de trabalho dos agentes', 'o título'), descricao: String(espec.descricao ?? ''),
    origem, fonte: String(espec.fonte ?? ''), etapas, marcosMs, duracaoMs, picoParalelo, repeticoes, caminhoCritico };
}

// Self-contained so the generated offline page only ships the seek operation, not the compiler.
export function agentFlowFrame(plano, instanteMs = 0) {
  if (!Number.isFinite(instanteMs)) throw new Error('Informe um instante finito em milissegundos.');
  const tempoMs = Math.max(0, Math.min(instanteMs, plano.duracaoMs));
  function ultimoAte(lista, instanteDe) {
    let inicio = 0, fim = lista.length;
    while (inicio < fim) {
      const meio = inicio + Math.floor((fim - inicio) / 2);
      if (instanteDe(lista[meio]) <= tempoMs) inicio = meio + 1;
      else fim = meio;
    }
    return inicio - 1;
  }
  const etapas = plano.etapas.map((e) => {
    const indice = ultimoAte(e.tentativas, (t) => t.inicioMs);
    const tentativa = indice + 1;
    const t = e.tentativas[indice];
    let estado, desdeMs;
    if (tempoMs >= e.fimMs) {
      estado = e.estado;
      desdeMs = e.fimMs;
    } else if (t) {
      const executando = tempoMs < t.fimMs;
      estado = executando ? 'executando' : 'retomada';
      desdeMs = executando ? t.inicioMs : t.fimMs;
    } else if (e.prontaMs !== null && tempoMs >= e.prontaMs) {
      estado = 'pronta';
      desdeMs = e.prontaMs;
    } else {
      estado = 'pendente';
      desdeMs = null;
    }
    return { id: e.id, estado, tentativa, desdeMs };
  });
  const contagens = { emExecucao: 0, concluidas: 0, falhas: 0, bloqueadas: 0 };
  for (const e of etapas) {
    switch (e.estado) {
      case 'executando': contagens.emExecucao++; break;
      case 'concluida': contagens.concluidas++; break;
      case 'falhou': contagens.falhas++; break;
      case 'bloqueada': contagens.bloqueadas++; break;
    }
  }
  return { tempoMs, indiceMarco: ultimoAte(plano.marcosMs, (ms) => ms), etapas, ...contagens };
}
