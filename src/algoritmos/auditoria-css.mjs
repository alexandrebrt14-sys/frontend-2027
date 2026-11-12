// CSS/HTML gate for generated pages and components: loose hex outside tokens, dark theme presence,
// reduced-motion fallback, transition duration ceiling and emoji in visible text.
import { contrastRatio } from './cor.mjs';

const EMOJI = /\p{Extended_Pictographic}/u;

export function auditCss(codigo, { duracaoMaxMs = 400 } = {}) {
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

  const usaCor = /color\s*:|background/i.test(semComentarios);
  const temaEscuro = /prefers-color-scheme\s*:\s*dark|\[data-theme=["']?dark/i.test(semComentarios);
  if (usaCor && !temaEscuro) problemas.push('Sem regra de tema escuro (prefers-color-scheme ou data-theme)');

  const temMovimento = /transition|animation/i.test(semComentarios);
  if (temMovimento && !/prefers-reduced-motion/i.test(semComentarios)) {
    problemas.push('Há movimento sem alternativa para prefers-reduced-motion');
  }
  for (const m of semComentarios.matchAll(/(?:transition|animation)[^;{}]*?(\d+(?:\.\d+)?)(ms|s)\b/gi)) {
    const ms = m[2].toLowerCase() === 's' ? Number(m[1]) * 1000 : Number(m[1]);
    if (ms > duracaoMaxMs) problemas.push(`Duração de ${ms} ms acima do teto de ${duracaoMaxMs} ms`);
  }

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
