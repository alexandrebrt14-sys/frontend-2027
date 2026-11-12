// Static SVG gate: viewBox, accessible name, explicit fill on every <text>, effective font size at 390 px.
// Regex-based on purpose (no dependencies); good enough for generated SVG, not a full XML parser.

const attr = (tag, nome) => {
  const m = tag.match(new RegExp(`\\s${nome}\\s*=\\s*["']([^"']*)["']`, 'i'));
  return m ? m[1] : null;
};

const styleProp = (tag, prop) => {
  const estilo = attr(tag, 'style');
  if (!estilo) return null;
  const m = estilo.match(new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`, 'i'));
  return m ? m[1].trim() : null;
};

export function auditSvg(svg, { larguraTela = 390, letraMinimaPx = 12 } = {}) {
  const problemas = [];
  const raiz = svg.match(/<svg\b[^>]*>/i)?.[0];
  if (!raiz) return { aprovado: false, problemas: ['Elemento <svg> não encontrado'] };

  const viewBox = attr(raiz, 'viewBox');
  let escala = 1;
  if (!viewBox) {
    problemas.push('Falta viewBox na raiz; o SVG não escala com a tela');
  } else {
    const largura = Number(viewBox.trim().split(/[\s,]+/)[2]);
    if (largura > 0) escala = Math.min(1, larguraTela / largura);
  }

  const temTitulo = /<title\b[^>]*>[^<]+<\/title>/i.test(svg);
  const rotulo = attr(raiz, 'aria-label') || attr(raiz, 'aria-labelledby');
  const decorativo = attr(raiz, 'aria-hidden') === 'true';
  if (!decorativo && !temTitulo && !rotulo) problemas.push('Falta <title> ou aria-label na raiz');
  if (!decorativo && attr(raiz, 'role') !== 'img') problemas.push('Raiz sem role="img"');

  // CSS rules inside <style> that set fill for text count as explicit.
  const css = [...svg.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  const regraTexto = /(^|[\s,}])text[^{]*\{[^}]*fill\s*:/i.test(css);
  const classesComFill = new Set(
    [...css.matchAll(/\.([\w-]+)[^{]*\{[^}]*fill\s*:/gi)].map((m) => m[1]),
  );
  const tamanhoCss = Number(css.match(/(?:^|[\s,}])text[^{]*\{[^}]*font-size\s*:\s*([\d.]+)/i)?.[1]) || null;

  const textos = [...svg.matchAll(/<text\b[^>]*>/gi)].map((m) => m[0]);
  textos.forEach((tag, i) => {
    const classes = (attr(tag, 'class') || '').split(/\s+/).filter(Boolean);
    const fill = attr(tag, 'fill') || styleProp(tag, 'fill');
    const temFill = fill || regraTexto || classes.some((c) => classesComFill.has(c));
    if (!temFill) problemas.push(`<text> nº ${i + 1} sem fill explícito`);
    if (fill && /currentcolor|inherit/i.test(fill)) problemas.push(`<text> nº ${i + 1} com fill herdado (${fill})`);
    const tamanho = Number(attr(tag, 'font-size') || styleProp(tag, 'font-size')?.replace('px', '')) || tamanhoCss || 16;
    const efetivo = tamanho * escala;
    if (efetivo < letraMinimaPx) {
      problemas.push(`<text> nº ${i + 1} com letra efetiva de ${efetivo.toFixed(1)} px a ${larguraTela} px (mínimo ${letraMinimaPx})`);
    }
  });

  return { aprovado: problemas.length === 0, problemas, textos: textos.length, escala: Number(escala.toFixed(3)) };
}
