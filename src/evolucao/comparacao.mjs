// Evolution, part 4: before and after comparison of two diagnoses.
import { checkPremises, RUIDO_DA_NOTA, noiseOf } from '../algoritmos/qualidade/premissas.mjs';
import { compareDiagnosticSamples } from '../algoritmos/qualidade/diagnostico.mjs';
import { compareClarity } from '../algoritmos/qualidade/clareza.mjs';
import { virgula } from './comum.mjs';
import { AREAS, META, PESOS_DAS_AREAS } from './diagnostico.mjs';

// Before/after comparison per area, used in the review step of every wave. The verdict never comes
// from the executor. With the wave's areas: "pronta" when every one reached its target (the plan's, or
// 80), "avancou" when an area of the wave rose beyond its measured noise and the wave's weighted delta
// is positive, "regrediu" when one fell beyond the noise with a negative weighted delta, or when the
// overall score fell beyond its noise (the wave gained in its areas and lost more in the rest), "parada"
// otherwise. Without areas, the overall score against its noise decides. Areas outside the wave that fell
// beyond their noise come back as side effects; the wave's premises come back confirmed or refuted.
export function compareDiagnoses(antes, depois, { areas: daWave = null, metas = null, premissas = null, ruido = RUIDO_DA_NOTA } = {}) {
  const amostra = compareDiagnosticSamples(antes, depois);
  if (Boolean(antes.analiseContextual) !== Boolean(depois.analiseContextual)) { amostra.comparavel = false; amostra.motivos.push('Protocolo de decisão analítica diferente.'); }
  const limpeza = antes.refinamento === 'limpeza' || depois.refinamento === 'limpeza';
  const clareza = limpeza ? compareClarity(antes, depois) : null;
  if ((antes.refinamento ?? 'evolucao') !== (depois.refinamento ?? 'evolucao')) amostra.motivos.push('Modo de refinamento diferente.');
  if (clareza?.motivos.length) amostra.motivos.push(...clareza.motivos);
  if (amostra.motivos.some((m) => m !== 'Captura legada sem protocolo de cobertura; comparação heurística.')) amostra.comparavel = false;
  const areas = Object.keys(AREAS).map((k) => ({ area: k, titulo: AREAS[k].titulo, antes: antes.areas[k].nota, depois: depois.areas[k].nota, delta: amostra.comparavel && Number.isFinite(antes.areas[k].nota) && Number.isFinite(depois.areas[k].nota) ? depois.areas[k].nota - antes.areas[k].nota : null }));
  const chave = (a) => `${a.area}:${a.gap.replace(/\d+([.,]\d+)?/g, '#')}`;
  const anteriores = new Set(antes.achados.map(chave));
  const alvo = daWave?.length ? daWave : Object.keys(AREAS);
  const delta = amostra.comparavel && Number.isFinite(antes.pontuacao) && Number.isFinite(depois.pontuacao) ? depois.pontuacao - antes.pontuacao : null;
  const analisePendente = depois.analiseContextual || (depois.dadosDecisao && alvo.includes('dados'));
  const metaDe = (k) => (Array.isArray(metas) ? metas.find((m) => m.area === k)?.meta : metas?.[k]) ?? META;
  const pronta = !analisePendente && alvo.every((k) => depois.areas[k].nota >= metaDe(k)) && !depois.achados.some((a) => alvo.includes(a.area) && a.tipo === 'observacao' && a.severidade >= 2);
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
  const visual = delta === null ? 'inconclusiva' : daWave?.length && perdaGeral ? 'regrediu' : pronta ? 'pronta'
    : pelaGeral ? delta > ruido.geral ? 'avancou' : perdaGeral ? 'regrediu' : 'parada'
      : subiram.length && !cairam.length ? 'avancou' : cairam.length && !subiram.length ? 'regrediu'
        : subiram.length ? saldo > 0 ? 'avancou' : 'regrediu' : 'parada';
  const sinal = (n) => `${n > 0 ? '+' : ''}${virgula(n)}`;
  const listar = (xs) => xs.map((a) => `${a.titulo} ${sinal(a.delta)} (ruído ${noiseOf(a.area, ruido)})`).join(', ');
  const motivoVeredito = delta === null || limpeza || visual === 'pronta' ? null
    : visual === 'regrediu' && perdaGeral && deltaDaWave > 0 ? `as áreas da wave subiram (${sinal(deltaDaWave)} ponderado), mas a nota geral caiu ${-delta}: ${colaterais.map((c) => `${c.titulo} ${c.delta}`).join(', ') || 'perda espalhada'}`
      : daWave?.length && pelaGeral ? `nenhuma área da wave tem nota nos dois diagnósticos; veredito pela nota geral (${sinal(delta)}, ruído ${ruido.geral})`
        : subiram.length && cairam.length ? `subiu além do ruído: ${listar(subiram)}; caiu além do ruído: ${listar(cairam)}`
          : visual === 'regrediu' && cairam.length ? `caiu além do ruído: ${listar(cairam)}`
            : visual === 'parada' ? `nenhuma área ${daWave?.length ? 'da wave ' : ''}passou do ruído medido (${daWave?.length ? alvo.map((k) => `${AREAS[k].titulo} ${noiseOf(k, ruido)}`).join(', ') : `nota geral ${ruido.geral}`})`
              : null;
  return {
    antes: antes.pontuacao,
    depois: depois.pontuacao,
    delta,
    deltaDaWave,
    veredito: !amostra.comparavel ? 'inconclusiva' : limpeza ? falhaNova ? 'regrediu' : clareza.veredito : visual,
    ...(motivoVeredito ? { motivoVeredito } : {}),
    criterio: limpeza ? 'clareza-e-preservacao' : 'potencia-visual',
    ...(clareza ? { clareza } : {}),
    ...(analisePendente ? { analise: 'Comparação visual; contratos, consulta de origem e tarefa gerencial ainda exigem prova. Não é validação estatística.' } : {}),
    amostra,
    ruido: { geral: ruido.geral, area: ruido.area, porArea: ruido.porArea ?? {} },
    colaterais,
    premissas: amostra.comparavel && !limpeza ? checkPremises(premissas, antes, depois, { ruido }) : null,
    areasDaWave: alvo,
    areas,
    resolvidos: amostra.comparavel ? antes.achados.filter((a) => depois.areas[a.area]?.nota != null && !depois.achados.some((b) => chave(b) === chave(a))).map((a) => a.gap) : [],
    novos: amostra.comparavel ? depois.achados.filter((a) => !anteriores.has(chave(a))).map((a) => a.gap) : [],
  };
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
