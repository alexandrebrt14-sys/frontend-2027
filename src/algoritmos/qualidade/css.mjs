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

// Button CSS scan (advisory, buttons guide): raw hex on hover or pressed, opacity on a whole disabled
// button, animated height, width or margin, glass without an opaque fallback, contrast-color()
// without @supports, and infinite animations other than the 0.8 s loading spinner (the AI glow
// budget is 2 passes of 1.6 s on load and 1 on hover).
export function auditButtonCss(css) {
  const sugestoes = [];
  if (/:(hover|active)[^{]*\{[^}]*#[0-9a-f]{3,8}\b/i.test(css)) sugestoes.push('hover ou pressionado com hex cru: derive com color-mix da variável da marca');
  if (/:disabled[^{]*\{[^}]*opacity\s*:/i.test(css)) sugestoes.push('opacity no botão desabilitado inteiro: derive a cor com color-mix sobre a página');
  if (/transition[^;]*\b(height|width|margin)\b/i.test(css)) sugestoes.push('anima altura, largura ou margem: use transform e opacity');
  if (/backdrop-filter/i.test(css) && !/@supports\s+not\s*\(\s*backdrop-filter/i.test(css)) sugestoes.push('vidro sem fundo opaco de reserva em @supports not (backdrop-filter)');
  if (/contrast-color\(/i.test(css) && !/@supports[^{]*contrast-color/i.test(css)) sugestoes.push('contrast-color() sem @supports e reserva');
  const infinitos = [...css.matchAll(/animation[^;}]*infinite[^;}]*/gi)].map((m) => m[0]);
  if (infinitos.some((a) => !/(0?\.8s[^;]*linear|linear[^;]*0?\.8s)/.test(a))) sugestoes.push('animação infinita no botão: brilho de IA em até 2 passadas de 1,6 s');
  return { ok: !sugestoes.length, sugestoes };
}
