// Evolution, part 4: before and after comparison of two diagnoses.
import { checkPremises, RUIDO_DA_NOTA, noiseOf } from '../algoritmos/qualidade/premissas.mjs';
import { compareDiagnosticSamples, compareResources } from '../algoritmos/qualidade/diagnostico.mjs';
import { compareClarity } from '../algoritmos/qualidade/clareza.mjs';
import { describeFunction } from '../algoritmos/qualidade/aceite.mjs';
import { virgula } from './comum.mjs';
import { oneLine } from '../algoritmos/codigo/fronteira.mjs';
import { AREAS, META, PESOS_DAS_AREAS, diagnoseSite } from './diagnostico.mjs';

// Canonical route of a page address, the same identity the coverage lists.
const rota = (u) => { try { const x = new URL(u); return (x.pathname.replace(/\/+$/, '') || '/') + x.search; } catch { return u; } };

// Scores a saved diagnosis again from its raw metrics, with the current formula and the mode it was
// made with; `comuns` restricts it to those routes.
function rescore(d, comuns, ignorar = []) {
  const paginas = (d.brutas.paginas ?? []).filter((p) => !comuns || (p.telas ?? []).some((t) => comuns.has(rota((t.navegacao?.ok !== false && t.navegacao?.urlFinal) || p.url))));
  return diagnoseSite({ ...d.brutas, paginas }, { modo: d.refinamento ?? 'auto', pedido: d.pedido ?? '', contextoDados: d.brutas.contextoDados ?? (d.analiseContextual ? {} : null), ignorar });
}

// Before/after comparison per area, used in the review step of every wave. The verdict never comes
// from the executor. With the wave's areas: "pronta" when every one reached its target (the plan's, or
// 80), "avancou" when an area of the wave rose beyond its measured noise and the wave's weighted delta
// is positive, "regrediu" when one fell beyond the noise with a negative weighted delta, or when the
// overall score fell beyond its noise (the wave gained in its areas and lost more in the rest), "parada"
// otherwise, and "ja-na-meta" when nothing moved beyond the noise and the areas already met their target
// before. Areas without a measure stay out of "pronta". Without areas, the overall score against its noise decides. Areas outside the wave that fell
// beyond their noise come back as side effects; the wave's premises come back confirmed or refuted.
// Functions and destinations that disappeared are listed in every mode; with a loss "pronta" is "avancou".
// When the routes or the formula version differ and both sides kept their raw metrics, both are scored
// again over the common routes before anything is subtracted.
export function compareDiagnoses(antes, depois, { areas: daWave = null, metas = null, premissas = null, ruido: ruidoDado = RUIDO_DA_NOTA } = {}) {
  const ruido = ruidoDado ?? RUIDO_DA_NOTA;
  // Function and destination losses are read from the diagnoses as they came: a removed route counts there.
  const inteiros = [antes, depois];
  let amostra = compareDiagnosticSamples(antes, depois);
  const { rotasNovas, rotasPerdidas } = amostra;
  const rotasMudaram = rotasNovas.length + rotasPerdidas.length > 0;
  const outraFormula = (antes.formula ?? 1) !== (depois.formula ?? 1);
  const comBrutas = Boolean(antes.brutas && depois.brutas);
  const comuns = rotasMudaram ? new Set(antes.cobertura.rotas.filter((r) => depois.cobertura.rotas.includes(r))) : null;
  if ((rotasMudaram || outraFormula) && comBrutas && comuns?.size !== 0) {
    antes = rescore(antes, comuns);
    depois = rescore(depois, comuns);
    // A parcel that one side never measured (an older capture) is left out on both sides, or the
    // change of instrument would read as a change of the page.
    const ignorar = [...new Set([...(antes.naoMedidas ?? []), ...(depois.naoMedidas ?? [])])];
    if (ignorar.length) { antes = rescore(antes, comuns, ignorar); depois = rescore(depois, comuns, ignorar); }
    amostra = { ...compareDiagnosticSamples(antes, depois), rotasNovas, rotasPerdidas };
  } else if (outraFormula && !comBrutas) amostra.motivos.push('fórmulas de versões diferentes');
  if (Boolean(antes.analiseContextual) !== Boolean(depois.analiseContextual)) { amostra.comparavel = false; amostra.motivos.push('Protocolo de decisão analítica diferente.'); }
  const limpeza = antes.refinamento === 'limpeza' || depois.refinamento === 'limpeza';
  const preservacao = compareClarity(...inteiros);
  const clareza = limpeza ? preservacao : null;
  const perdidas = preservacao.perdas;
  if ((antes.refinamento ?? 'evolucao') !== (depois.refinamento ?? 'evolucao')) amostra.motivos.push('Modo de refinamento diferente.');
  if (clareza?.motivos.length) amostra.motivos.push(...clareza.motivos);
  if (amostra.motivos.some((m) => m !== 'Captura legada sem protocolo de cobertura; comparação heurística.')) amostra.comparavel = false;
  // Said, not blocking: without the raw metrics the scores still cover different sets of pages.
  if (rotasMudaram && !comBrutas) amostra.motivos.push('notas calculadas sobre conjuntos de rotas diferentes; sem métricas brutas para repontuar');
  const areas = Object.keys(AREAS).map((k) => ({ area: k, titulo: AREAS[k].titulo, antes: antes.areas[k].nota, depois: depois.areas[k].nota, delta: amostra.comparavel && Number.isFinite(antes.areas[k].nota) && Number.isFinite(depois.areas[k].nota) ? depois.areas[k].nota - antes.areas[k].nota : null }));
  const chave = (a) => `${a.area}:${a.gap.replace(/\d+([.,]\d+)?/g, '#')}`;
  const anteriores = new Set(antes.achados.map(chave));
  const alvo = daWave?.length ? daWave : Object.keys(AREAS);
  const delta = amostra.comparavel && Number.isFinite(antes.pontuacao) && Number.isFinite(depois.pontuacao) ? depois.pontuacao - antes.pontuacao : null;
  const analisePendente = depois.analiseContextual || (depois.dadosDecisao && alvo.includes('dados'));
  const metaDe = (k) => (Array.isArray(metas) ? metas.find((m) => m.area === k)?.meta : metas?.[k]) ?? META;
  const naMeta = (d) => {
    const medidas = alvo.filter((k) => Number.isFinite(d.areas[k]?.nota));
    return medidas.length > 0 && medidas.every((k) => d.areas[k].nota >= metaDe(k)) && !d.achados.some((a) => alvo.includes(a.area) && a.tipo === 'observacao' && a.severidade >= 2);
  };
  const pronta = !analisePendente && naMeta(depois);
  const falhaNova = depois.achados.some((a) => a.tipo === 'observacao' && !anteriores.has(chave(a)));
  // The wave's own movement: weighted delta over its measured areas, each area judged against its noise.
  const daWaveMedidas = daWave?.length ? areas.filter((a) => alvo.includes(a.area) && a.delta != null) : [];
  const somaPesos = daWaveMedidas.reduce((s, a) => s + PESOS_DAS_AREAS[a.area], 0);
  const deltaDaWave = somaPesos ? Number((daWaveMedidas.reduce((s, a) => s + a.delta * PESOS_DAS_AREAS[a.area], 0) / somaPesos).toFixed(1)) : null;
  // Only moves beyond each area's own noise count; a rise and a fall in the same wave are weighed by the
  // area weights, and the motive names both.
  const subiram = daWaveMedidas.filter((a) => a.delta > noiseOf(a.area, ruido));
  const cairam = daWaveMedidas.filter((a) => a.delta < -noiseOf(a.area, ruido));
  const saldo = [...subiram, ...cairam].reduce((s, a) => s + a.delta * PESOS_DAS_AREAS[a.area], 0);
  const colaterais = amostra.comparavel ? areas.filter((a) => !alvo.includes(a.area) && a.delta != null && a.delta < -noiseOf(a.area, ruido)).map((a) => ({ area: a.area, titulo: a.titulo, antes: a.antes, depois: a.depois, delta: a.delta })) : [];
  const perdaGeral = delta !== null && delta < -ruido.geral;
  // Without areas, or when none of the wave's areas has a score on both sides, the overall score decides.
  const pelaGeral = !daWaveMedidas.length;
  // A wave that reaches its targets while the site as a whole loses beyond the noise did not finish well.
  const mexidas = areas.filter((a) => alvo.includes(a.area) && a.delta != null && Math.abs(a.delta) > noiseOf(a.area, ruido));
  const jaNaMeta = pronta && naMeta(antes) && !mexidas.length && delta !== null && Math.abs(delta) <= ruido.geral;
  const visual = delta === null ? 'inconclusiva' : daWave?.length && perdaGeral ? 'regrediu' : jaNaMeta ? 'ja-na-meta' : pronta ? 'pronta'
    : pelaGeral ? delta > ruido.geral ? 'avancou' : perdaGeral ? 'regrediu' : 'parada'
      : subiram.length && !cairam.length ? 'avancou' : cairam.length && !subiram.length ? 'regrediu'
        : subiram.length ? saldo > 0 ? 'avancou' : 'regrediu' : 'parada';
  const sinal = (n) => `${n > 0 ? '+' : ''}${virgula(n)}`;
  const listar = (xs) => xs.map((a) => `${a.titulo} ${sinal(a.delta)} (ruído ${noiseOf(a.area, ruido)})`).join(', ');
  // A verdict resting on one area, barely past its noise, asks to be measured again.
  // For "pronta", an area that crossed its target counts even when it moved within the noise.
  const cruzaram = visual === 'pronta' ? areas.filter((a) => alvo.includes(a.area) && a.delta != null && a.antes < metaDe(a.area) && a.depois >= metaDe(a.area)) : [];
  const decisivas = [...new Set([...mexidas, ...cruzaram])];
  const pedeSegundaCaptura = amostra.comparavel && !limpeza && ['avancou', 'regrediu', 'pronta'].includes(visual) && !(daWave?.length && perdaGeral)
    && decisivas.length === 1 && Math.abs(decisivas[0].delta) <= 1.5 * noiseOf(decisivas[0].area, ruido);
  // A wave that hit its targets but lost a function of the page is not finished.
  const semFuncao = visual === 'pronta' && perdidas.length > 0;
  const sumidas = [...new Set(perdidas.map((p) => `${describeFunction(p.funcao)} em ${oneLine(rota(p.pagina), { max: 120 })}`))];
  // The same for a wave that left the page pointing to a file it does not have.
  const recursos = compareResources(...inteiros);
  const novosQuebrados = recursos?.novos ?? [];
  const falta = novosQuebrados.length ? `recurso quebrado novo, falta o arquivo: ${novosQuebrados.slice(0, 3).join(', ')}${novosQuebrados.length > 3 ? ` (+${novosQuebrados.length - 3})` : ''}` : null;
  const motivoBase = semFuncao ? `bateu a meta, mas sumiu: ${sumidas.slice(0, 3).join(', ')}${sumidas.length > 3 ? ` (+${sumidas.length - 3})` : ''}`
    : delta === null || limpeza || visual === 'pronta' ? null
    : visual === 'ja-na-meta' ? 'as áreas já batiam a meta antes e nada passou do ruído medido'
      : visual === 'regrediu' && perdaGeral && deltaDaWave > 0 ? `as áreas da wave subiram (${sinal(deltaDaWave)} ponderado), mas a nota geral caiu ${-delta}: ${colaterais.map((c) => `${c.titulo} ${c.delta}`).join(', ') || 'perda espalhada'}`
      : daWave?.length && pelaGeral ? `nenhuma área da wave tem nota nos dois diagnósticos; veredito pela nota geral (${sinal(delta)}, ruído ${ruido.geral})`
        : subiram.length && cairam.length ? `subiu além do ruído: ${listar(subiram)}; caiu além do ruído: ${listar(cairam)}`
          : visual === 'regrediu' && cairam.length ? `caiu além do ruído: ${listar(cairam)}`
            : visual === 'parada' ? `nenhuma área ${daWave?.length ? 'da wave ' : ''}passou do ruído medido (${daWave?.length ? alvo.map((k) => `${AREAS[k].titulo} ${noiseOf(k, ruido)}`).join(', ') : `nota geral ${ruido.geral}`})`
              : null;
  // Said in the reason, without lowering the verdict by itself.
  const semEstado = amostra.estadosPerdidos?.length
    ? `estado que a página deixou de ter: ${amostra.estadosPerdidos.slice(0, 3).map((e) => `${e.estado} em ${oneLine(e.rota, { max: 120 })} (${e.largura} px)`).join(', ')}` : null;
  const motivoVeredito = [motivoBase, falta, semEstado].filter(Boolean).join('; ') || null;
  // A gap seen only on routes that left the sample was not resolved, it was not looked at.
  const semRota = (a) => {
    const paginas = [a.pagina, ...(a.evidencias ?? []).map((e) => e.pagina)].filter(Boolean);
    return paginas.length > 0 && paginas.every((p) => amostra.rotasPerdidas.includes(rota(p)));
  };
  return {
    antes: antes.pontuacao,
    depois: depois.pontuacao,
    delta,
    deltaDaWave,
    veredito: !amostra.comparavel ? 'inconclusiva' : limpeza ? falhaNova ? 'regrediu' : clareza.veredito : semFuncao || (falta && visual === 'pronta') ? 'avancou' : visual,
    ...(motivoVeredito ? { motivoVeredito } : {}),
    pedeSegundaCaptura,
    criterio: limpeza ? 'clareza-e-preservacao' : 'potencia-visual',
    ...(clareza ? { clareza } : {}),
    funcoes: { perdidas, ...(preservacao.naoVerificadas.length ? { naoVerificadas: preservacao.naoVerificadas } : {}) },
    ...(analisePendente ? { analise: 'Comparação visual; contratos, consulta de origem e tarefa gerencial ainda exigem prova. Não é validação estatística.' } : {}),
    ...(recursos ? { recursos } : {}),
    amostra,
    ruido: { geral: ruido.geral, area: ruido.area, porArea: ruido.porArea ?? {} },
    colaterais,
    premissas: amostra.comparavel && !limpeza ? checkPremises(premissas, antes, depois, { ruido }) : null,
    areasDaWave: alvo,
    areas,
    resolvidos: amostra.comparavel ? antes.achados.filter((a) => depois.areas[a.area]?.nota != null && !semRota(a) && !depois.achados.some((b) => chave(b) === chave(a))).map((a) => a.gap) : [],
    novos: amostra.comparavel ? depois.achados.filter((a) => !anteriores.has(chave(a))).map((a) => a.gap) : [],
  };
}

// Two comparisons of the same wave, each with its own capture: the verdict stands only when both agree.
export function confirmVerdict(primeira, segunda) {
  if (primeira.veredito === segunda.veredito) return primeira;
  return { ...primeira, veredito: 'parada', motivoVeredito: 'a segunda captura não confirmou a mudança' };
}

// A bet of a wave that did not hold (the area stayed within the noise) comes back to the final round as
// a finding that asks for another approach instead of repeating the same functions.
export function refutedPremiseToFinding(r) {
  const tentadas = (r.funcoes ?? []).filter(Boolean).slice(0, 4);
  return {
    area: r.area, dominio: AREAS[r.area]?.dominio ?? 'qualidade', wave: r.wave, severidade: 2,
    gap: `aposta da wave ${r.wave} em ${r.titulo ?? AREAS[r.area]?.titulo ?? r.area} não se confirmou (esperado +${r.esperado}, medido ${r.medido > 0 ? '+' : ''}${r.medido})`,
    recomendacao: `conferir na página servida se a mudança chegou; se chegou, a causa era outra: trocar de abordagem${tentadas.length ? ` (já tentado: ${tentadas.join(', ')})` : ''}`,
    funcoes: [], esforco: 2, esforcoEstimado: true, fonte: 'premissa', tipo: 'heuristica', confianca: 'inferida', ganho: {}, ganhoGeral: 0,
  };
}
