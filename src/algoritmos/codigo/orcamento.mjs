// Context budget of a wave: one window for `waves` and `evoluir`, with the reading every run loads
// (AGENTS.md, orchestrator skill, approved style) counted in, and every guide left out named with why.
// Pure: the caller measures the tokens of each file.

// Window per wave: 75% of 48k is 36k; minus about 13k of fixed reading leaves about 23k for the wave.
export const JANELA_PADRAO = 48000;

const milhar = (n) => Math.round(n).toLocaleString('pt-BR');

// fixos and daWave: [{ arquivo, tokens, principal?, peso? }]. Items of daWave enter by priority (main
// guides first, then weight), so what leaves first is the lightest complementary guide.
export function contextBudget({ janela = JANELA_PADRAO, fixos = [], daWave = [], reserva = 0.25 } = {}) {
  const jaLidos = new Set(fixos.map((f) => f.arquivo));
  const fixo = fixos.reduce((s, f) => s + f.tokens, 0);
  const reservaDeTrabalho = Math.round(janela * reserva);
  const disponivel = janela - reservaDeTrabalho - fixo;
  const ordem = [...daWave].sort((a, b) => Number(Boolean(b.principal)) - Number(Boolean(a.principal)) || (b.peso ?? 0) - (a.peso ?? 0));
  const ler = [];
  const fora = [];
  let leitura = 0;
  for (const g of ordem) {
    const custo = jaLidos.has(g.arquivo) ? 0 : g.tokens;
    const sobra = Math.max(0, disponivel - leitura);
    if (custo === 0 || custo <= sobra) {
      ler.push(g.arquivo);
      leitura += custo;
    } else {
      const motivo = `não coube na janela (${milhar(g.tokens)} tokens, sobravam ${milhar(sobra)})`;
      fora.push({ arquivo: g.arquivo, motivo: g.principal ? `guia principal do domínio ${motivo}; abra só a seção que a decisão pedir` : motivo });
    }
  }
  return { janela, fixo, leitura, reservaDeTrabalho, cabe: !fora.length && disponivel >= 0, ler, fora };
}
