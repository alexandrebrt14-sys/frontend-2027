// Premises of the waves as pure functions: confidence per area, gain in overall points, mode, bet,
// guards, the check after the wave, decision ranking by value per hour and the measured noise.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  areaConfidence, overallGain, expectedGains, waveMode, wavePremises, checkPremises, rankDecisions, scoreNoise,
  RUIDO_DA_NOTA, noiseOf, baselineNoise, MODOS_DA_WAVE, EFEITOS_CRUZADOS, confidenceLabel, effectiveGain,
} from '../../src/algoritmos/qualidade/premissas.mjs';
import { scoreComposition } from '../../src/algoritmos/qualidade/tela.mjs';

const PESOS = { identidade: 13, tipografia: 11, consistencia: 5, layout: 11, fluxos: 9, conversao: 10, dados: 11, movimento: 11, profundidade: 9, cssModerno: 5, desempenho: 5 };
const area = (titulo, nota, confianca = 1, semMedida = []) => ({ titulo, nota, confianca, semMedida });

test('confiança por área: peso medido sobre peso total, vezes a parte das telas capturadas', () => {
  const c = areaConfidence({
    fluxos: [['navegação medida', 50, false], ['estados', 20, true], ['CSS legível', 15, true], ['botões', 15, true]],
    profundidade: [['sombras', 50, true], ['canvas', 40, true], ['stack', 10, true]],
  });
  assert.deepEqual(c.fluxos, { confianca: 0.5, nivel: 'media', faltam: ['navegação medida'] });
  assert.deepEqual(c.profundidade, { confianca: 1, nivel: 'alta', faltam: [] });
  assert.equal(areaConfidence({ x: [['a', 1, true]] }, { fatorCobertura: 0.4 }).x.nivel, 'baixa', 'metade das telas falhou: a nota vale pouco');
  assert.equal(areaConfidence({ x: [] }).x.confianca, 0);
  assert.equal(confidenceLabel('media'), 'média', 'o nível é identificador; o texto visível leva acento');
});

test('ganho na nota geral: mesmos pesos e mesmo denominador da nota, com teto no que falta até 100 e área não medida fora', () => {
  const notas = { identidade: 40, tipografia: 90, consistencia: null, layout: 50, fluxos: 60, conversao: 60, dados: 60, movimento: 60, profundidade: 60, cssModerno: 60, desempenho: 60 };
  const soma = Object.entries(PESOS).filter(([k]) => notas[k] != null).reduce((s, [, w]) => s + w, 0);
  assert.equal(overallGain({ identidade: 30 }, { notas, pesos: PESOS }), Number(((30 * 13) / soma).toFixed(1)));
  assert.equal(overallGain({ tipografia: 30 }, { notas, pesos: PESOS }), Number(((10 * 11) / soma).toFixed(1)), 'teto: só 10 pontos faltam até 100');
  assert.equal(overallGain({ consistencia: 30 }, { notas, pesos: PESOS }), 0, 'área sem nota não conta');
  assert.deepEqual(expectedGains([{ ganho: { identidade: 40 } }, { ganho: { identidade: 30, layout: 8 } }, { ganho: { consistencia: 9 } }], { notas }), { identidade: 60, layout: 8 });
});

test('nota no piso 0: o ganho real é o que tira a nota sem corte de baixo de zero, e as correções somam antes do corte', () => {
  // Layout of 5 pages with horizontal scroll and overlapping blocks: unclamped -29, clamped 0.
  const notas = { layout: 0 }, brutas = { layout: -29 };
  assert.equal(effectiveGain('layout', 75, { notas, brutas }), 46, 'a rolagem corrigida leva o layout a 46, não a 75');
  assert.equal(effectiveGain('layout', 15, { notas, brutas }), 0, 'sozinha, a correção de 15 pontos não sai do zero');
  assert.deepEqual(expectedGains([{ ganho: { layout: 15 } }, { ganho: { layout: 15 } }, { ganho: { layout: 15 } }], { notas, brutas }), { layout: 16 }, 'três correções juntas tiram a nota do zero');
  assert.equal(effectiveGain('layout', 30, { notas: { layout: 90 } }), 10, 'sem nota bruta, o teto de 100 continua valendo');
  assert.equal(effectiveGain('layout', 30, { notas: { layout: null } }), 0);
});

test('modo da wave: medir primeiro, reconstruir, ampliar, polir e preservar, com o limite de decisões de cada um', () => {
  const base = { areas: ['movimento', 'profundidade'], pesos: PESOS, metas: { movimento: 80, profundidade: 80 } };
  const confia = { movimento: 1, profundidade: 1 };
  assert.equal(waveMode({ ...base, notas: { movimento: 0, profundidade: 0 }, confiancas: { movimento: 0.25, profundidade: 0.1 } }).modo, 'medir-primeiro');
  assert.equal(waveMode({ ...base, notas: { movimento: 30, profundidade: 40 }, confiancas: confia }).modo, 'reconstruir');
  assert.equal(waveMode({ ...base, notas: { movimento: 70, profundidade: 75 }, confiancas: confia }).modo, 'ampliar');
  const meta = { ...base, metas: { movimento: 95, profundidade: 95 }, notas: { movimento: 85, profundidade: 88 }, confiancas: confia };
  assert.equal(waveMode({ ...meta, achados: [{ area: 'movimento', severidade: 2, ganho: {} }] }).modo, 'polir', 'acima de 80 e sem lacuna com ganho: só a meta esticada falta');
  assert.equal(waveMode({ ...meta, achados: [{ area: 'movimento', severidade: 1, ganho: {} }] }).modo, 'preservar');
  assert.equal(waveMode({ ...meta, achados: [{ area: 'movimento', severidade: 2, ganho: { movimento: 8 } }] }).modo, 'ampliar');
  assert.deepEqual(Object.fromEntries(Object.entries(MODOS_DA_WAVE).map(([k, m]) => [k, m.limite])), { 'medir-primeiro': 5, reconstruir: 7, ampliar: 6, polir: 4, preservar: 3 });
  // 0.478 must not round to 0.5 before the cut.
  const quase = waveMode({ areas: ['a', 'b'], pesos: { a: 1, b: 1 }, notas: { a: 60, b: 60 }, confiancas: { a: 0.5, b: 0.456 }, metas: {} });
  assert.deepEqual([quase.modo, quase.confianca, quase.nivel], ['medir-primeiro', 0.48, 'baixa']);
});

test('premissas de uma wave: aposta pela fórmula, ganho fora da wave, distância sem lacuna, guardas com o ruído da área e perfil em dúvida só na wave 3', () => {
  const diag = {
    perfil: 'portal', perfilAmbiguo: true, alternativas: ['painel'],
    areas: { dados: area('Dados', 60), layout: area('Layout', 53), desempenho: area('Desempenho', 53, 0.85, ['bytes de JavaScript completos']) },
  };
  const achados = [
    { area: 'dados', severidade: 3, gap: 'seções sem visual', ganho: { layout: 9 } },
    { area: 'dados', severidade: 1, gap: 'nenhum gráfico', ganho: { dados: 6 } },
    { area: 'dados', severidade: 2, gap: 'tabela longa', ganho: {} },
  ];
  const p = wavePremises({ wave: 3, areas: ['dados'], achados, metasPorArea: [{ area: 'dados', meta: 80 }] }, diag, { pesos: PESOS });
  assert.deepEqual(p.aposta.porArea.dados, { titulo: 'Dados', de: 60, para: 66, ganho: 6, meta: 80 });
  assert.deepEqual(p.aposta.foraDaWave, [{ area: 'layout', titulo: 'Layout', ganho: 9 }]);
  assert.deepEqual(p.aposta.descoberto, [{ area: 'dados', titulo: 'Dados', falta: 14 }]);
  assert.deepEqual(p.semEfeitoNaNota, ['tabela longa']);
  assert.deepEqual(p.guardas.map((g) => [g.area, g.piso]), [['desempenho', 48], ['layout', 51]], 'desempenho oscila 5 pontos sem mudança; layout, 2');
  assert.ok(p.perfilEmDuvida);
  const texto = p.linhas.join('\n');
  for (const re of [/^- Modo: ampliar/m, /Dados de 60 para até 66/, /Efeito fora da wave: Layout \+9/, /faltam 14 em Dados até a meta/, /Sem peso na nota: 1 lacuna/, /Não deixar cair: Desempenho \(53, piso 48: biblioteca/, /Perfil em dúvida \(portal ou painel\)/, /Ruído da medida/]) assert.match(texto, re);
  assert.equal(wavePremises({ wave: 2, areas: ['layout'], achados: [], metasPorArea: [] }, diag, { pesos: PESOS }).perfilEmDuvida, null);
  assert.match(wavePremises({ wave: 2, areas: ['layout'], achados: [], metasPorArea: [] }, diag, { pesos: PESOS }).linhas.join('\n'), /nenhuma lacuna medida nesta etapa/);
  assert.match(wavePremises({ wave: 5, areas: ['layout', 'desempenho'], achados: [], metasPorArea: [] }, diag, { pesos: PESOS }).linhas.at(-1), /de até 2 a 5 nas áreas desta wave/, 'faixa em ordem');
  assert.match(wavePremises({ wave: 6, areas: [], achados: [], metasPorArea: [] }, diag, { pesos: PESOS }).linhas.at(-1), /^- Ruído da medida: variação de até 1 ponto\(s\) na nota geral conta como parada\.$/, 'sem área, a frase não quebra');
  assert.ok(Object.keys(EFEITOS_CRUZADOS).every((w) => EFEITOS_CRUZADOS[w].length === 2));
});

test('conferência depois da wave: confirmada, parcial, refutada, sem efeito esperado e não medida; guarda rompida só além do ruído', () => {
  const premissas = {
    aposta: { porArea: { identidade: { titulo: 'Identidade', ganho: 30 }, tipografia: { titulo: 'Tipografia', ganho: 30 }, layout: { titulo: 'Layout', ganho: 30 }, fluxos: { titulo: 'Fluxos', ganho: 2 }, dados: { titulo: 'Dados', ganho: 10 } } },
    guardas: [{ area: 'desempenho', titulo: 'Desempenho', porque: 'x' }, { area: 'movimento', titulo: 'Movimento', porque: 'y' }],
    ruido: RUIDO_DA_NOTA,
  };
  const antes = { areas: { identidade: { nota: 40 }, tipografia: { nota: 40 }, layout: { nota: 40 }, fluxos: { nota: 70 }, dados: { nota: 50 }, desempenho: { nota: 60 }, movimento: { nota: 60 } } };
  const depois = { areas: { identidade: { nota: 60 }, tipografia: { nota: 45 }, layout: { nota: 41 }, fluxos: { nota: 70 }, dados: { nota: null }, desempenho: { nota: 55 }, movimento: { nota: 57 } } };
  const c = checkPremises(premissas, antes, depois);
  assert.deepEqual(Object.fromEntries(c.apostas.map((a) => [a.area, a.estado])), { identidade: 'confirmada', tipografia: 'parcial', layout: 'refutada', fluxos: 'sem-efeito-esperado', dados: 'nao-medida' });
  assert.deepEqual(c.refutadas.map((a) => a.area), ['layout']);
  assert.deepEqual(c.rompidas.map((g) => g.area), ['movimento'], 'desempenho caiu 5, dentro do ruído medido; movimento caiu 3, acima do piso de 2');
  assert.equal(c.estado, 'parcial');
  assert.match(c.linhas.join('\n'), /Layout: esperado \+30, medido \+1 \(refutada\)/);
  assert.match(c.linhas.join('\n'), /Fluxos: esperado \+2, medido 0 \(ganho esperado dentro do ruído\)/);
  assert.match(c.linhas.join('\n'), /Dados: esperado \+10, sem medida antes e depois/);
  assert.doesNotMatch(c.linhas.join('\n'), /nao-medida|sem-efeito-esperado/, 'identificador não vai para o texto');
  assert.deepEqual([c.confirmadas, c.medidas], [1, 4]);
  assert.equal(checkPremises({ ...premissas, aposta: { porArea: { dados: { titulo: 'Dados', ganho: 10 } } } }, antes, depois).estado, 'sem-medida');
  assert.equal(checkPremises(null, antes, depois), null);
});

test('ordem das decisões por valor por hora: a correção grave com ganho vem antes de quatro ajustes sem ganho; a primeira função leva o crédito inteiro', () => {
  const decisoes = ['navigationPlan', 'bentoHtml', 'bentoLayout', 'outraDoDominio'].map((funcao) => ({ decisao: funcao, funcao }));
  const achados = [
    { severidade: 3, ganhoGeral: 1.8, esforco: 2, funcoes: ['bentoHtml', 'bentoLayout'] },
    ...Array.from({ length: 4 }, () => ({ severidade: 2, ganhoGeral: 0, esforco: 1, funcoes: ['navigationPlan'] })),
  ];
  const r = rankDecisions(decisoes, achados);
  assert.deepEqual(r.map((d) => d.funcao), ['bentoHtml', 'bentoLayout', 'navigationPlan', 'outraDoDominio']);
  assert.deepEqual({ responde: r[2].responde, ganhoMaior: r[2].ganhoMaior }, { responde: 4, ganhoMaior: 0 });
  assert.equal(r[3].responde, undefined, 'decisão sem lacuna fica depois, na ordem da taxonomia');
});

test('ruído da nota: amplitude por área entre diagnósticos repetidos e o limiar em uso calibrado em 30/11/2026', () => {
  // The three captures in a row of brasilgeo.ai that calibrated RUIDO_DA_NOTA.
  const d = (geral, desempenho, consistencia, conversao) => ({ pontuacao: geral, areas: { identidade: { nota: 62 }, desempenho: { nota: desempenho }, consistencia: { nota: consistencia }, conversao: { nota: conversao } } });
  const r = scoreNoise([d(66, 52, 69, 68), d(66, 50, 72, 70), d(66, 47, 72, 70)]);
  assert.equal(r.amostras, 3);
  assert.equal(r.geral.amplitude, 0);
  assert.deepEqual(r.limiar, { geral: 1, area: 2, porArea: { desempenho: 5, consistencia: 3, conversao: 2 } }, 'mesma forma da constante: área sem faixa própria fica no piso de 2');
  assert.deepEqual(RUIDO_DA_NOTA.porArea, r.limiar.porArea);
  assert.deepEqual([RUIDO_DA_NOTA.geral, RUIDO_DA_NOTA.area], [r.limiar.geral, r.limiar.area]);
  assert.deepEqual([noiseOf('desempenho'), noiseOf('consistencia'), noiseOf('layout')], [5, 3, 2]);
  assert.equal(scoreNoise([d(66, 52, 69, 68)]).limiar, null, 'uma captura não mede ruído');
});

test('composição devolve quanto cada problema tira do eixo, para o ganho sair da própria fórmula', () => {
  const c = scoreComposition({ largura: 1440, alturaPagina: 9000, composicao: { sobrepostos: 3, titulos: 10, titulosLongos: 0, paragrafos: 0, justificados: 0, secoes: 10, secoesComVisual: 2, icones: 30, graficos: 3, palavras: 2000, midiaVisivel: 3 } });
  assert.equal(c.penalidades.sobrepostos, 0.21);
  assert.equal(c.penalidades.visualSecoes, 0.12);
  assert.equal(Number(Object.values(c.penalidades).reduce((s, v) => s + v, 0).toFixed(2)), Number((1 - c.pontos).toFixed(2)));
  assert.deepEqual(scoreComposition({}).penalidades, {});
});

test('ruído da linha de base: a captura mediana vira o antes e a dispersão vira o ruído; uma captura só não mede', () => {
  const d = (geral, desempenho) => ({ pontuacao: geral, areas: { desempenho: { nota: desempenho } } });
  const r = baselineNoise([d(70, 50), d(64, 58), d(66, 52)]);
  assert.equal(r.indice, 2);
  assert.deepEqual([r.ruido.geral, r.ruido.area, r.ruido.porArea, r.ruido.amostras], [6, 2, { desempenho: 8 }, 3]);
  assert.deepEqual(baselineNoise([d(70, 50)]), { indice: 0, ruido: null });
});
