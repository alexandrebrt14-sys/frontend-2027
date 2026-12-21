// Premises of the five waves. Before a wave: how much each area score trusts itself (signals measured
// against signals assumed), how many points each finding gives back by the diagnosis' own formula, what
// the wave bets on, in which mode it runs and which neighbouring areas it must not drag down. After the
// wave: whether each bet held, against the measured noise of the score. Pure: no browser, network, model
// or disk. Every number is the formula's own arithmetic, never a prediction of conversion or traffic.

// Test-retest noise of the score: the same site, unchanged, captured again moves the numbers a little
// (timing, fonts, animations caught mid-frame). A change up to this size is "parada", not progress.
// Calibrated with scoreNoise over three captures in a row of brasilgeo.ai (5 pages, 390 and 1440 px,
// 30/11/2026): overall 66, 66, 66; desempenho 52, 50, 47; consistencia 69, 72, 72; conversao 68, 70,
// 70; the other eight areas did not move. `area` is the floor for areas without a measured range (one
// point of rounding plus one of margin). See orientacoes/qualidade/48-diagnostico-profundo-2026.md.
export const RUIDO_DA_NOTA = {
  geral: 1, area: 2, porArea: { desempenho: 5, consistencia: 3, conversao: 2 }, amostras: 3,
  fonte: 'três capturas seguidas de brasilgeo.ai sem mudança no site, 30/11/2026 (scoreNoise)',
};
export const noiseOf = (area, ruido = RUIDO_DA_NOTA) => Math.max(ruido.porArea?.[area] ?? 0, ruido.area ?? 0);

const finito = (v) => typeof v === 'number' && Number.isFinite(v);
const nivelDe = (c) => (c >= 0.8 ? 'alta' : c >= 0.5 ? 'media' : 'baixa');
// The level is an identifier ('media'); visible text carries the accent.
export const confidenceLabel = (nivel) => ({ alta: 'alta', media: 'média', baixa: 'baixa' })[nivel] ?? nivel;
const um = (x) => Number(x.toFixed(1));

// Confidence per area from the signals that feed its formula: `sinais` is { area: [[nome, peso, medido]] }.
// The share of weight actually measured, times the share of screens captured. Below 0.5 the score of the
// area is mostly assumption (a baseline, a placeholder of 50 or a default of zero).
export function areaConfidence(sinais = {}, { fatorCobertura = 1 } = {}) {
  const fator = Math.max(0, Math.min(1, fatorCobertura));
  return Object.fromEntries(Object.entries(sinais).map(([area, lista]) => {
    const total = lista.reduce((s, [, p]) => s + p, 0);
    const medido = lista.filter(([, , m]) => m).reduce((s, [, p]) => s + p, 0);
    const confianca = total ? Number(((medido / total) * fator).toFixed(2)) : 0;
    return [area, { confianca, nivel: nivelDe(confianca), faltam: lista.filter(([, , m]) => !m).map(([n]) => n) }];
  }));
}

// What a raw formula term really gives back to an area: the score is clamped to 0..100, so an area whose
// unclamped score (`bruta`) sits below zero only rises once the terms lift it past zero. Without the raw
// score, the gain is capped by what is left to 100.
export function effectiveGain(area, g, { notas = {}, brutas = {} } = {}) {
  if (!finito(notas[area])) return 0;
  const bruta = finito(brutas[area]) ? brutas[area] : notas[area];
  return Math.max(0, Math.min(100, Math.max(0, bruta + Math.max(0, g))) - notas[area]);
}

// Area points of a finding in points of the overall score: same weights and same denominator (only the
// measured areas) as the overall score, each area gain made effective by effectiveGain.
export function overallGain(ganho = {}, { notas = {}, pesos = {}, brutas = {} } = {}) {
  const medidas = Object.keys(pesos).filter((k) => finito(notas[k]));
  const soma = medidas.reduce((s, k) => s + pesos[k], 0);
  if (!soma) return 0;
  return um(Object.entries(ganho).filter(([k]) => medidas.includes(k)).reduce((s, [k, g]) => s + effectiveGain(k, g, { notas, brutas }) * pesos[k], 0) / soma);
}

// Expected points per area when a set of findings is resolved together: the raw terms add up first and
// the clamp applies once, so three fixes under a floor of zero are not three times nothing.
export function expectedGains(achados = [], { notas = {}, brutas = {} } = {}) {
  const porArea = {};
  for (const a of achados) for (const [k, g] of Object.entries(a.ganho ?? {})) porArea[k] = (porArea[k] ?? 0) + g;
  return Object.fromEntries(Object.entries(porArea).map(([k, g]) => [k, Math.round(effectiveGain(k, g, { notas, brutas }))]).filter(([, g]) => g > 0));
}

// What a wave usually moves outside its own areas. The guard is the score of that area before the wave,
// minus the noise; falling below it is a side effect to report, never a block.
export const EFEITOS_CRUZADOS = {
  1: [['layout', 'título maior e fonte nova mudam quebra de linha, altura e sobreposição'], ['desempenho', 'fonte de marca pesa no carregamento e no deslocamento de layout']],
  2: [['identidade', 'grade e seções novas trocam as superfícies de cor'], ['dados', 'cortar ou fundir seções pode tirar o elemento visual delas']],
  3: [['desempenho', 'biblioteca de gráfico e painel pesam no JavaScript'], ['layout', 'painel e seção nova alongam a página']],
  4: [['desempenho', 'cena e movimento custam quadro por segundo e JavaScript'], ['layout', 'camadas e transformações podem sobrepor blocos']],
  5: [['movimento', 'cortar biblioteca pesada pode tirar a assinatura de movimento'], ['profundidade', 'carregar sob demanda pode sumir com a cena do herói']],
};

// Mode of a wave and the number of decisions it carries. Low evidence first collects what is missing;
// a big deficit rebuilds; a small one extends; areas already at target only get polish or preservation.
export const MODOS_DA_WAVE = {
  'medir-primeiro': { limite: 5, texto: 'medir antes de mudar: a nota destas áreas é mais suposição do que medida' },
  reconstruir: { limite: 7, texto: 'reconstruir: área longe da meta com lacuna grave' },
  ampliar: { limite: 6, texto: 'ampliar: área a caminho da meta' },
  polir: { limite: 4, texto: 'polir: áreas na meta com lacunas pontuais' },
  preservar: { limite: 3, texto: 'preservar e ousar: áreas na meta, sem lacuna relevante' },
};

// An area at 80 or more that is only short of a stretch target (score plus ten, best reference plus five)
// and has no finding that moves it gets polish or preservation, not a full extension.
export function waveMode({ areas = [], notas = {}, metas = {}, confiancas = {}, achados = [], pesos = {}, piso = 80 } = {}) {
  const peso = (k) => pesos[k] ?? 1;
  const somaPesos = areas.reduce((s, k) => s + peso(k), 0) || 1;
  // Decide on the unrounded value: 0.478 rounded to 0.5 would skip "medir primeiro".
  const bruta = areas.reduce((s, k) => s + (finito(notas[k]) ? confiancas[k] ?? 0 : 0) * peso(k), 0) / somaPesos;
  const medidas = areas.filter((k) => finito(notas[k]));
  const deficit = medidas.length ? um(medidas.reduce((s, k) => s + Math.max(0, (metas[k] ?? piso) - notas[k]) * peso(k), 0) / medidas.reduce((s, k) => s + peso(k), 0)) : null;
  const graves = achados.filter((a) => a.severidade >= 3);
  const comGanho = achados.some((a) => areas.some((k) => (a.ganho?.[k] ?? 0) > 0));
  const modo = bruta < 0.5 ? 'medir-primeiro'
    : deficit >= 30 || medidas.some((k) => notas[k] < 50 && graves.some((a) => a.area === k)) ? 'reconstruir'
      : medidas.some((k) => notas[k] < piso) || (deficit > 0 && comGanho) ? 'ampliar'
        : achados.some((a) => a.severidade >= 2) ? 'polir' : 'preservar';
  return { modo, confianca: Number(bruta.toFixed(2)), nivel: nivelDe(bruta), deficit, limite: MODOS_DA_WAVE[modo].limite, motivo: MODOS_DA_WAVE[modo].texto };
}

// Noise of a set of areas as text: "2", "2 a 5"; empty when there is no area.
const faixaDeRuido = (areas, ruido) => {
  const xs = [...new Set(areas.map((k) => noiseOf(k, ruido)))].sort((a, b) => a - b);
  return !xs.length ? '' : xs.length === 1 ? `${xs[0]}` : `${xs[0]} a ${xs.at(-1)}`;
};

// The premises of one wave, written so the comparison after the wave can confirm or refute each one.
// `w` carries wave, areas, achados and metasPorArea; `diag` carries the areas with nota, titulo and
// confianca. Gains landing outside the wave's areas are listed apart: the wave verdict cannot see them.
export function wavePremises(w, diag, { pesos = {}, ruido = RUIDO_DA_NOTA } = {}) {
  const areasDiag = diag.areas ?? {};
  const notas = Object.fromEntries(Object.entries(areasDiag).map(([k, a]) => [k, a.nota]));
  const brutas = Object.fromEntries(Object.entries(areasDiag).map(([k, a]) => [k, a.bruta]));
  const titulo = (k) => areasDiag[k]?.titulo ?? k;
  const metas = Object.fromEntries((w.metasPorArea ?? []).map((m) => [m.area, m.meta ?? 80]));
  const confiancas = Object.fromEntries(Object.entries(areasDiag).map(([k, a]) => [k, a.confianca ?? 1]));
  const achados = w.achados ?? [];
  const modo = waveMode({ areas: w.areas ?? [], notas, metas, confiancas, achados, pesos });
  const ganhos = expectedGains(achados, { notas, brutas });
  const daWave = Object.entries(ganhos).filter(([k]) => (w.areas ?? []).includes(k));
  const foraDaWave = Object.entries(ganhos).filter(([k]) => !(w.areas ?? []).includes(k)).map(([area, ganho]) => ({ area, titulo: titulo(area), ganho }));
  const porArea = Object.fromEntries(daWave.map(([k, g]) => [k, { titulo: titulo(k), de: notas[k], para: Math.min(100, notas[k] + g), ganho: g, meta: metas[k] ?? null }]));
  // The expected gains are already effective; overallGain only converts them to overall points.
  const geral = overallGain(ganhos, { notas, pesos });
  const semEfeito = achados.filter((a) => !Object.values(a.ganho ?? {}).some((g) => g > 0));
  // Distance to the target that no measured finding explains: the findings alone will not get there.
  const descoberto = (w.areas ?? []).filter((k) => finito(notas[k]) && metas[k] != null)
    .map((k) => ({ area: k, titulo: titulo(k), falta: Math.max(0, metas[k] - notas[k] - (ganhos[k] ?? 0)) }))
    .filter((x) => x.falta > noiseOf(x.area, ruido));
  const guardas = (EFEITOS_CRUZADOS[w.wave] ?? []).filter(([k]) => !(w.areas ?? []).includes(k) && finito(notas[k]))
    .map(([area, porque]) => ({ area, titulo: titulo(area), nota: notas[area], piso: Math.max(0, notas[area] - noiseOf(area, ruido)), porque }));
  // What the measure did not see, one entry per area of the wave whose score is not fully measured.
  const medirAntes = (w.areas ?? []).filter((k) => finito(notas[k]) ? (areasDiag[k]?.confianca ?? 1) < 0.8 && areasDiag[k]?.semMedida?.length : true)
    .map((k) => `${titulo(k)} sem leitura de ${(areasDiag[k]?.semMedida ?? ['nenhum sinal']).slice(0, 4).join(', ')}`).slice(0, 3);
  const perfilEmDuvida = w.wave === 3 && diag.perfilAmbiguo ? { perfil: diag.perfil, alternativas: diag.alternativas ?? [] } : null;
  const fmt = (n) => String(n).replace('.', ',');
  const linhas = [
    `- Modo: ${modo.motivo} (déficit ponderado de ${modo.deficit == null ? 'não medido' : `${fmt(modo.deficit)} ponto(s)`} até as metas; confiança da medida ${fmt(modo.confianca)}, ${confidenceLabel(modo.nivel)}).`,
    daWave.length
      ? `- Aposta: ${daWave.map(([k, g]) => `${titulo(k)} de ${notas[k]} para até ${Math.min(100, notas[k] + g)}`).join('; ')}; nota geral até +${fmt(geral)} se as lacunas abaixo forem resolvidas (pela fórmula do diagnóstico).`
      : achados.length
        ? '- Aposta: as lacunas desta wave não movem a nota das suas áreas; a prova é cada observação sumir na mesma rota e largura.'
        : '- Aposta: nenhuma lacuna medida nesta etapa; a wave aprofunda a ousadia sem prometer pontos e sem deixar as áreas caírem.',
    ...(descoberto.length ? [`- Sem lacuna que explique: mesmo com as lacunas resolvidas, faltam ${descoberto.map((x) => `${x.falta} em ${x.titulo}`).join(', ')} até a meta; ali decidem a direção e as escolhas livres desta wave.`] : []),
    ...(foraDaWave.length ? [`- Efeito fora da wave: ${foraDaWave.map((f) => `${f.titulo} +${f.ganho}`).join(', ')}; o veredito desta wave não enxerga esse ganho, a comparação geral sim.`] : []),
    ...(semEfeito.length ? [`- Sem peso na nota: ${semEfeito.length} lacuna(s) (texto, observação ou oportunidade); prove pela observação, não pela nota.`] : []),
    ...(medirAntes.length ? [`- Medir antes de prometer: ${medirAntes.join('; ')}${(w.areas ?? []).includes('conversao') && medirAntes.some((m) => m.startsWith(titulo('conversao'))) ? ' (eixo de conversão sem dado vale 50 na nota)' : ''}.`] : []),
    ...(guardas.length ? [`- Não deixar cair: ${guardas.map((g) => `${g.titulo} (${g.nota}, piso ${g.piso}: ${g.porque})`).join('; ')}.`] : []),
    ...(perfilEmDuvida ? [`- Perfil em dúvida (${perfilEmDuvida.perfil} ou ${perfilEmDuvida.alternativas.join(', ')}): confirme a tarefa principal da página antes de escolher dados, diagramas ou mídia.`] : []),
    `- Ruído da medida: variação de até ${ruido.geral} ponto(s) na nota geral${(w.areas ?? []).length ? ` e de até ${faixaDeRuido(w.areas, ruido)} nas áreas desta wave` : ''} conta como parada.`,
  ];
  return {
    wave: w.wave, ...modo,
    aposta: { porArea, geral, foraDaWave, descoberto },
    semEfeitoNaNota: semEfeito.map((a) => a.gap),
    medirAntes, guardas, perfilEmDuvida,
    ruido: { geral: ruido.geral, area: ruido.area, porArea: ruido.porArea ?? {} },
    linhas,
  };
}

// After the wave: each bet confirmed (above the area noise and at least half of the expected gain),
// partial (above the noise only), refuted (within the noise) or without expected effect (the expected
// gain itself fits in the noise); each guard kept or broken (fell by more than the area noise).
export function checkPremises(premissas, antes, depois, { ruido = premissas?.ruido ?? RUIDO_DA_NOTA } = {}) {
  if (!premissas) return null;
  const nota = (d, k) => d?.areas?.[k]?.nota;
  const apostas = Object.entries(premissas.aposta?.porArea ?? {}).map(([area, a]) => {
    const de = nota(antes, area), para = nota(depois, area);
    if (!finito(de) || !finito(para)) return { area, titulo: a.titulo, esperado: a.ganho, medido: null, estado: 'nao-medida' };
    const esperado = Math.min(a.ganho, 100 - de);
    const medido = para - de;
    const r = noiseOf(area, ruido);
    const estado = esperado <= r ? 'sem-efeito-esperado' : medido > r && medido >= esperado * 0.5 ? 'confirmada' : medido > r ? 'parcial' : 'refutada';
    return { area, titulo: a.titulo, esperado, medido, estado };
  });
  const guardas = (premissas.guardas ?? []).map((g) => {
    const de = nota(antes, g.area), para = nota(depois, g.area);
    return { ...g, antes: de ?? null, depois: para ?? null, rompida: finito(de) && finito(para) && de - para > noiseOf(g.area, ruido) };
  });
  const refutadas = apostas.filter((a) => a.estado === 'refutada');
  const rompidas = guardas.filter((g) => g.rompida);
  const medidas = apostas.filter((a) => a.estado !== 'nao-medida');
  const sinal = (n) => (n > 0 ? `+${n}` : `${n}`);
  return {
    apostas, guardas, refutadas, rompidas,
    confirmadas: apostas.filter((a) => a.estado === 'confirmada').length, medidas: medidas.length,
    estado: !apostas.length ? 'sem-aposta' : !medidas.length ? 'sem-medida' : refutadas.length === medidas.length ? 'refutada' : medidas.every((a) => ['confirmada', 'sem-efeito-esperado'].includes(a.estado)) ? 'confirmada' : 'parcial',
    linhas: [
      ...apostas.map((a) => (a.medido == null
        ? `${a.titulo}: esperado +${a.esperado}, sem medida antes e depois`
        : `${a.titulo}: esperado +${a.esperado}, medido ${sinal(a.medido)} (${ESTADO_DA_APOSTA[a.estado]})`)),
      ...rompidas.map((g) => `${g.titulo} caiu de ${g.antes} para ${g.depois}: ${g.porque}`),
    ],
  };
}
// The states are identifiers; the visible text carries words and accents.
const ESTADO_DA_APOSTA = { confirmada: 'confirmada', parcial: 'parcial', refutada: 'refutada', 'sem-efeito-esperado': 'ganho esperado dentro do ruído', 'nao-medida': 'sem medida' };

// Decisions of a wave ranked by value per hour: each finding is worth its overall gain plus half its
// severity; a decision adds the value of the findings it answers and divides by their effort, crediting
// a finding fully to its first function and less to the next ones. Ties go to the larger total value.
// Decisions no finding asks for keep the taxonomy order after the ranked ones.
export function rankDecisions(decisoes = [], achados = []) {
  const valor = new Map();
  const horas = new Map();
  const respostas = new Map();
  for (const a of achados) {
    const v = (a.ganhoGeral ?? 0) + (a.severidade ?? 1) * 0.5;
    (a.funcoes ?? []).forEach((f, i) => {
      const peso = i === 0 ? 1 : i === 1 ? 0.7 : 0.5;
      valor.set(f, (valor.get(f) ?? 0) + v * peso);
      horas.set(f, (horas.get(f) ?? 0) + Math.max(1, a.esforco ?? 2) * peso);
      respostas.set(f, [...(respostas.get(f) ?? []), a]);
    });
  }
  const porHora = (f) => valor.get(f) / horas.get(f);
  const pedidas = decisoes.filter((d) => d.funcao && valor.has(d.funcao)).sort((a, b) => porHora(b.funcao) - porHora(a.funcao) || valor.get(b.funcao) - valor.get(a.funcao));
  const resto = decisoes.filter((d) => !d.funcao || !valor.has(d.funcao));
  return [
    ...pedidas.map((d) => {
      const xs = respostas.get(d.funcao);
      return { ...d, valor: Number(porHora(d.funcao).toFixed(2)), responde: xs.length, ganhoMaior: Math.max(0, ...xs.map((a) => a.ganhoGeral ?? 0)) };
    }),
    ...resto,
  ];
}

// Test-retest dispersion of repeated diagnoses of the same unchanged site, same routes and widths: the
// range per area and overall, and the threshold below which a change is noise (the largest range seen,
// never under one point). Feed it with `diagnosticar --json` run two or more times in a row.
export function scoreNoise(diagnosticos = []) {
  const validos = diagnosticos.filter((d) => finito(d?.pontuacao));
  const amplitude = (xs) => (xs.length > 1 ? Math.max(...xs) - Math.min(...xs) : null);
  const desvio = (xs) => {
    if (xs.length < 2) return null;
    const m = xs.reduce((s, x) => s + x, 0) / xs.length;
    return um(Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1)));
  };
  const chaves = [...new Set(validos.flatMap((d) => Object.keys(d.areas ?? {})))];
  const areas = Object.fromEntries(chaves.map((k) => {
    const xs = validos.map((d) => d.areas?.[k]?.nota).filter(finito);
    return [k, { notas: xs, amplitude: amplitude(xs), desvio: desvio(xs) }];
  }));
  const gerais = validos.map((d) => d.pontuacao);
  // Same shape as RUIDO_DA_NOTA: areas that moved more than one point get their own range; the others
  // share a floor of one point above the largest range among them (one of rounding, one of margin).
  const proprias = Object.entries(areas).filter(([, a]) => a.amplitude > 1);
  const quietas = Object.values(areas).filter((a) => finito(a.amplitude) && a.amplitude <= 1).map((a) => a.amplitude);
  return {
    amostras: validos.length,
    geral: { notas: gerais, amplitude: amplitude(gerais), desvio: desvio(gerais) },
    areas,
    limiar: validos.length < 2 ? null : {
      geral: Math.max(1, amplitude(gerais)),
      area: Math.max(2, 1 + Math.max(0, ...quietas)),
      porArea: Object.fromEntries(proprias.map(([k, a]) => [k, a.amplitude])),
    },
    limite: 'Amplitude de poucas repetições no mesmo ambiente: limiar prático de ruído, não intervalo de confiança.',
  };
}

// Noise of this site, from captures of the same page without any change: the diagnosis of median overall
// score stands as "before" and the dispersion replaces the constant measured elsewhere.
export function baselineNoise(diagnosticos = []) {
  const validos = diagnosticos.map((d, i) => ({ d, i })).filter(({ d }) => finito(d?.pontuacao));
  const ordenados = [...validos].sort((a, b) => a.d.pontuacao - b.d.pontuacao || a.i - b.i);
  const indice = ordenados.length ? ordenados[Math.floor((ordenados.length - 1) / 2)].i : diagnosticos.length ? 0 : null;
  const { limiar } = scoreNoise(validos.map((v) => v.d));
  return { indice, ruido: limiar ? { ...limiar, amostras: validos.length, fonte: `${validos.length} capturas da linha de base sem mudança no site (scoreNoise)` } : null };
}
