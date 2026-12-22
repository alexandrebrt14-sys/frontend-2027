// Skill evaluation: the same wave with and without some reading files, N times each. The run itself is
// injected (`rodar`), so this module only orders the calls, respects the cost ceiling and compares.
// An unknown figure stays null: it never counts as zero.

const BRACOS = ['com', 'sem'];
const METRICAS = ['custoUsd', 'tokens', 'ms'];
const conhecido = (v) => typeof v === 'number' && Number.isFinite(v);

const resumir = (valores) => {
  const n = valores.filter(conhecido).sort((a, b) => a - b);
  if (!n.length) return { mediana: null, min: null, max: null, n: 0 };
  const meio = Math.floor(n.length / 2);
  return { mediana: n.length % 2 ? n[meio] : (n[meio - 1] + n[meio]) / 2, min: n[0], max: n.at(-1), n: n.length };
};

// What `evaluateSkills` needs from a `runEvolution` report stopped after wave 1. Cost is unknown when
// any call of the run did not inform it: a partial sum would look cheaper than the run was.
export function runResultFromReport(relatorio) {
  const total = relatorio?.rastro?.total;
  const tokens = Object.values(total?.tokens ?? {}).filter(conhecido);
  return {
    veredito: relatorio?.vereditos?.find((v) => v.wave === 1)?.veredito ?? 'não executada',
    custoUsd: relatorio?.rastro?.semCusto ? null : total?.custoUsd ?? null,
    tokens: tokens.length ? tokens.reduce((a, b) => a + b, 0) : null,
    ms: total?.ms ?? null,
  };
}

export async function evaluateSkills({ arquivos, repeticoes = 3, rodar, tetoUsd = null }) {
  // Arms alternate, so drift over time and an early stop by the ceiling fall on both alike.
  const previstas = Array.from({ length: repeticoes }, (_, i) => BRACOS.map((braco) => ({ braco, repeticao: i + 1 }))).flat();
  const corridas = [];
  let gasto = 0;
  let motivoParada = null;
  for (const { braco, repeticao } of previstas) {
    if (tetoUsd !== null) {
      // An unknown cost may already be past the ceiling: with a ceiling, nothing else is launched.
      if (corridas.length && corridas.at(-1).custoUsd === null) motivoParada = 'custo da corrida anterior desconhecido; com teto, a avaliação para aqui';
      else if (gasto >= tetoUsd) motivoParada = `teto de US$ ${tetoUsd} atingido`;
      if (motivoParada) break;
    }
    let r;
    try {
      r = await rodar({ semLeitura: braco === 'sem' ? [...arquivos] : [], repeticao });
    } catch (e) {
      // One failed run does not throw away the ones already paid for.
      r = { veredito: 'falhou', erro: String(e?.message ?? e).split('\n')[0].slice(0, 300) };
    }
    const corrida = { braco, repeticao, veredito: r.veredito ?? null, ...Object.fromEntries(METRICAS.map((m) => [m, conhecido(r[m]) ? r[m] : null])), ...(r.erro ? { erro: r.erro } : {}) };
    corridas.push(corrida);
    gasto += corrida.custoUsd ?? 0;
  }
  const bracos = Object.fromEntries(BRACOS.map((braco) => {
    const deste = corridas.filter((c) => c.braco === braco);
    return [braco, { corridas: deste.length, ...Object.fromEntries(METRICAS.map((m) => [m, resumir(deste.map((c) => c[m]))])) }];
  }));
  const diferenca = Object.fromEntries(METRICAS.map((m) => {
    const com = bracos.com[m].mediana;
    const sem = bracos.sem[m].mediana;
    return [m, com === null || sem === null ? null : sem - com];
  }));
  return {
    arquivos, repeticoes, corridas, bracos, diferenca, tetoUsd,
    custoConhecidoUsd: gasto,
    semCusto: corridas.filter((c) => c.custoUsd === null).length,
    semRodar: previstas.length - corridas.length,
    motivoParada,
    aviso: 'A diferença entre os braços só vale quando supera a dispersão dentro de cada braço.',
  };
}

export function skillsEvaluationToText(r) {
  const valor = {
    custoUsd: (v) => (v === null ? 'desconhecido' : `US$ ${v.toFixed(4)}`),
    tokens: (v) => (v === null ? 'desconhecido' : String(Math.round(v))),
    ms: (v) => (v === null ? 'desconhecido' : `${(v / 1000).toFixed(1)} s`),
  };
  const nomes = { custoUsd: 'custo', tokens: 'tokens', ms: 'tempo' };
  const nome = { com: 'com a leitura', sem: 'sem a leitura' };
  return [
    `# Avaliação de skills: ${r.arquivos.join(', ')}`,
    '',
    '| braço | repetição | veredito | custo | tokens | tempo |',
    '|---|---|---|---|---|---|',
    ...r.corridas.map((c) => `| ${nome[c.braco]} | ${c.repeticao} | ${c.veredito}${c.erro ? `: ${c.erro.replaceAll('|', '/')}` : ''} | ${METRICAS.map((m) => valor[m](c[m])).join(' | ')} |`),
    '',
    '| medida | braço | mediana | mínimo | máximo | corridas medidas |',
    '|---|---|---|---|---|---|',
    ...METRICAS.flatMap((m) => BRACOS.map((b) => {
      const x = r.bracos[b][m];
      return `| ${nomes[m]} | ${nome[b]} | ${valor[m](x.mediana)} | ${valor[m](x.min)} | ${valor[m](x.max)} | ${x.n} de ${r.bracos[b].corridas} |`;
    })),
    '',
    `Diferença das medianas (sem menos com): ${METRICAS.map((m) => `${nomes[m]} ${valor[m](r.diferenca[m])}`).join('; ')}.`,
    r.aviso,
    ...(r.semCusto ? [`Corridas com custo desconhecido (fora da soma): ${r.semCusto}.`] : []),
    ...(r.semRodar ? [`Parada: ${r.motivoParada} (custo conhecido US$ ${r.custoConhecidoUsd.toFixed(4)}). Corridas sem rodar: ${r.semRodar}.`] : []),
  ].join('\n');
}
