// CSS/HTML hygiene gate (advisory): loose hex outside tokens and emoji in visible text.
// Theme, motion duration and accessibility are outside this repository's mission (see MISSAO.md).
import { contrastRatio } from './cor.mjs';

const EMOJI = /\p{Extended_Pictographic}/u;

export function auditCss(codigo) {
  const problemas = [];
  const semComentarios = codigo.replace(/\/\*[\s\S]*?\*\//g, '');

  // Hex is allowed only inside custom property declarations (tokens).
  const linhas = semComentarios.split('\n');
  linhas.forEach((linha, i) => {
    const semTokens = linha.replace(/--[\w-]+\s*:[^;}]*/g, '').replace(/\shref=["'][^"']*["']/gi, '');
    if (/#[0-9a-f]{3,8}\b/i.test(semTokens)) {
      problemas.push(`Linha ${i + 1}: cor hexadecimal fora de token`);
    }
  });

  if (EMOJI.test(codigo.replace(/<[^>]*>/g, ''))) problemas.push('Emoji em texto visível');

  return { aprovado: problemas.length === 0, problemas };
}

// Checks declared token pairs, e.g. { claro: [['--texto','--fundo']], escuro: [...] } against values.
export function auditTokenPairs(tokens, pares, alvo = 4.5) {
  const falhas = [];
  for (const [tema, lista] of Object.entries(pares)) {
    for (const [frente, fundo] of lista) {
      const a = tokens[tema]?.[frente];
      const b = tokens[tema]?.[fundo];
      if (!a || !b) {
        falhas.push(`${tema}: token ausente (${frente} ou ${fundo})`);
        continue;
      }
      const razao = contrastRatio(a, b);
      if (razao < alvo) falhas.push(`${tema}: ${frente} sobre ${fundo} = ${razao.toFixed(2)}:1 (mínimo ${alvo})`);
    }
  }
  return { aprovado: falhas.length === 0, problemas: falhas };
}
