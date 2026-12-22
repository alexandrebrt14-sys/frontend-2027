// First reading of the visual judge on the owner's taste: one approved and one refused image at a time,
// under neutral labels. The reader is injected, so nothing here opens a process by itself.
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { judgePrompt, parseJudgment, criteriaFromStyle } from './algoritmos/qualidade/revisao.mjs';
import { drawPreferencePairs, preferenceScore } from './algoritmos/qualidade/calibracao.mjs';
import { oneLine } from './algoritmos/codigo/fronteira.mjs';
import { RAIZ } from './taxonomia.mjs';

export async function exploratoryCalibration({
  arquivo, juiz, leitor, modelo = null, pares = 21, semente = 7, tetoUsd = null,
  raiz = RAIZ, saida = join('saida', 'calibracao'), agora = new Date(), log = () => {},
}) {
  const itens = JSON.parse(readFileSync(arquivo, 'utf8').replace(/^\uFEFF/, ''));
  const criterios = criteriaFromStyle(readFileSync(join(RAIZ, 'skills', 'direcao-de-arte', 'estilo-aprovado.md'), 'utf8'));
  const sorteio = drawPreferencePairs(itens, { pares, semente });
  mkdirSync(saida, { recursive: true });
  // Date and time in the name: a second run of the day never overwrites a paid one.
  const destino = join(saida, `exploratorio-${agora.toISOString().replace(/[:.]/g, '-')}.json`);
  const votos = [];
  let custoUsd = 0;
  let semCusto = 0;
  let maisCara = 0;
  let parada = null;
  const resultado = () => ({
    juiz, modelo, semente, pedidos: sorteio.length, semRodar: sorteio.length - votos.length, ...preferenceScore(votos), custoUsd, semCusto, parada,
    falhas: votos.filter((v) => !v.preferida).map((v) => ({ id: v.id, erro: v.erro })), votos,
  });
  const temporaria = mkdtempSync(join(tmpdir(), 'calibrar-'));
  try {
    for (const par of sorteio) {
      // What is left under the ceiling is also the limit of the call itself.
      const saldo = tetoUsd === null ? null : Number((tetoUsd - custoUsd).toFixed(6));
      if (tetoUsd !== null && semCusto) parada = 'custo de uma chamada desconhecido; com teto, a calibração para aqui';
      else if (saldo !== null && (saldo <= 0 || saldo < maisCara)) parada = `o saldo do teto de US$ ${tetoUsd} não cobre outra chamada`;
      if (parada) break;
      const voto = { ...par, preferida: null };
      // A missing image fails here, before any paid call.
      const pasta = join(temporaria, par.id);
      mkdirSync(pasta, { recursive: true });
      const imagem = {};
      const instante = new Date();
      // Always A then B, with the same date: neither order nor time of the files tells which is which.
      for (const letra of ['A', 'B']) {
        const origem = resolve(raiz, letra === par.aprovadaEm ? par.aprovada : par.recusada);
        imagem[letra] = join(pasta, `${letra}${extname(origem)}`);
        copyFileSync(origem, imagem[letra]);
        utimesSync(imagem[letra], instante, instante);
      }
      let r = null;
      try {
        r = await leitor(juiz, judgePrompt({ criterios, rotuloA: imagem.A, rotuloB: imagem.B }), pasta, { modelo, ...(saldo === null ? {} : { tetoUsd: saldo }) });
        const lido = r.ok !== false && !r.codigo ? parseJudgment(r.saida) : null;
        if (lido?.ok) Object.assign(voto, { preferida: lido.dados.preferida, motivo: oneLine(lido.dados.motivo, { max: 600 }) });
        else voto.erro = oneLine(lido?.erro ?? (r.erro || 'o juiz não concluiu'), { max: 300 });
      } catch (e) {
        voto.erro = oneLine(e.message, { max: 300 });
      }
      voto.custoUsd = Number.isFinite(r?.custoUsd) ? r.custoUsd : null;
      if (voto.custoUsd === null) semCusto += 1;
      else {
        custoUsd += voto.custoUsd;
        maisCara = Math.max(maisCara, voto.custoUsd);
      }
      votos.push(voto);
      // Written after every call: an interruption keeps what was already paid for.
      writeFileSync(destino, `${JSON.stringify(resultado(), null, 2)}\n`);
      log(`${par.id} de ${sorteio.length}: ${voto.preferida ? (voto.preferida === voto.aprovadaEm ? 'preferiu a aprovada' : 'não preferiu a aprovada') : `falhou (${voto.erro})`}`);
    }
  } finally {
    rmSync(temporaria, { recursive: true, force: true });
  }
  writeFileSync(destino, `${JSON.stringify(resultado(), null, 2)}\n`);
  return { ...resultado(), arquivo: destino };
}

export function exploratoryToText(r) {
  const n = (v) => v.toFixed(3).replace('.', ',');
  return [
    `Juiz ${r.juiz}${r.modelo ? ` (${r.modelo})` : ''}, semente ${r.semente}: preferiu a imagem aprovada em ${r.acertos} de ${r.total} par(es) respondidos, de ${r.pedidos} pedidos.`,
    r.total ? `Proporção ${n(r.proporcao)}; intervalo de Wilson de 95% de ${n(r.intervalo[0])} a ${n(r.intervalo[1])}: ${r.acimaDoAcaso ? 'inteiro acima de 0,5 (acima do acaso)' : 'ainda inclui o acaso (0,5)'}.` : 'Sem resposta, sem proporção.',
    `Custo somado: US$ ${r.custoUsd.toFixed(4)}${r.semCusto ? ` (mais ${r.semCusto} chamada(s) de custo desconhecido)` : ''}.`,
    ...(r.parada ? [`Parada: ${r.parada}; ${r.semRodar} par(es) ficaram sem rodar.`] : []),
    ...(r.falhas.length ? ['Pares que falharam:', ...r.falhas.map((f) => `- ${f.id}: ${f.erro}`)] : []),
    `Votos gravados em ${r.arquivo}`,
  ].join('\n');
}
