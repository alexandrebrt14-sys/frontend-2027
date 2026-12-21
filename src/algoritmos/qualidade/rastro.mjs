// Totals of a run trace: calls, time, cost and tokens per wave and overall. Pure. A field that no call
// informed stays null: unknown cost and zero cost are different answers.

const CHAMADAS = new Set(['agente', 'reparo', 'revisor']);
const AVANCARAM = new Set(['avancou', 'pronta']);
const CAMPOS_DE_TOKENS = ['entrada', 'cacheLido', 'cacheGravado', 'saida'];

const somar = (valores) => {
  const numeros = valores.filter((v) => typeof v === 'number' && Number.isFinite(v));
  return numeros.length ? numeros.reduce((a, b) => a + b, 0) : null;
};

const totalDe = (chamadas) => ({
  chamadas: chamadas.length,
  ms: somar(chamadas.map((e) => e.ms)),
  custoUsd: somar(chamadas.map((e) => e.custoUsd)),
  tokens: Object.fromEntries(CAMPOS_DE_TOKENS.map((campo) => [campo, somar(chamadas.map((e) => e.tokens?.[campo]))])),
});

export function summarizeTrace(eventos) {
  const validos = (eventos ?? []).filter((e) => e && typeof e === 'object');
  const chamadas = validos.filter((e) => CHAMADAS.has(e.etapa));
  // Calls without a wave number count in the total only.
  const waves = [...new Set(validos.filter((e) => (CHAMADAS.has(e.etapa) || e.etapa === 'veredito') && typeof e.wave === 'number').map((e) => e.wave))].sort((a, b) => a - b);
  const porWave = waves.map((wave) => ({
    wave,
    ...totalDe(chamadas.filter((e) => e.wave === wave)),
    veredito: validos.filter((e) => e.etapa === 'veredito' && e.wave === wave).at(-1)?.veredito ?? null,
  }));
  const total = totalDe(chamadas);
  const avancadas = porWave.filter((w) => AVANCARAM.has(w.veredito)).length;
  return {
    porWave,
    total,
    custoPorWaveQueAvancou: total.custoUsd !== null && avancadas ? total.custoUsd / avancadas : null,
    semCusto: chamadas.filter((e) => somar([e.custoUsd]) === null).length,
  };
}
