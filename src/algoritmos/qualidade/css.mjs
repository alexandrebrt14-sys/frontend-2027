// CSS and code hygiene (advisory): loose colors outside the theme, dynamic Tailwind classes and emoji
// in visible text.

// Loose colors (conferir-cores): hex outside the theme, and literals equal to a token value.
export function looseColors(codigo, temaHex = []) {
  const norm = (h) => {
    let x = h.replace('#', '').toUpperCase();
    if (x.length === 3) x = x.split('').map((c) => c + c).join('');
    return `#${x}`;
  };
  const tema = new Set(temaHex.map(norm));
  const achados = [];
  codigo.split('\n').forEach((linha, i) => {
    const semTokens = linha.replace(/--[\w-]+\s*:[^;}]*/g, '');
    for (const m of semTokens.matchAll(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi)) {
      const hex = norm(m[0]);
      achados.push({ linha: i + 1, hex, tipo: tema.has(hex) ? 'literal-igual-a-token' : 'fora-do-tema' });
    }
  });
  return achados;
}

// Dynamic class detector (section "Armadilhas da geração por IA"): Tailwind reads source as text,
// so bg-${cor} never compiles; use a variants map with whole strings.
export function dynamicClasses(codigo) {
  const achados = [];
  codigo.split('\n').forEach((linha, i) => {
    for (const m of linha.matchAll(/\b(bg|text|border|ring|fill|stroke|from|to|via|shadow|outline|decoration)-\$\{/g)) achados.push({ linha: i + 1, trecho: m[0] });
  });
  return { ok: !achados.length, achados, sugestao: achados.length ? 'troque por um mapa de variantes com a classe inteira em cada valor' : null };
}

const EMOJI = /\p{Extended_Pictographic}/u;

// CSS gate used by the pipeline: loose colors outside the theme and emoji in visible text.
// Without a theme list, every hex outside a custom property counts as loose.
export function auditCss(codigo, { temaHex = [] } = {}) {
  const limpo = codigo.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\shref=["'][^"']*["']/gi, '');
  const problemas = looseColors(limpo, temaHex)
    .filter((a) => a.tipo === 'fora-do-tema')
    .map((a) => `Linha ${a.linha}: cor hexadecimal fora de token (${a.hex})`);
  if (EMOJI.test(codigo.replace(/<[^>]*>/g, ''))) problemas.push('Emoji em texto visível');
  return { aprovado: problemas.length === 0, problemas };
}
