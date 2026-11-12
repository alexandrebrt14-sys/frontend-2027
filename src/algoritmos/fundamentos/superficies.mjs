// Section surfaces: a reading page gets its color from the background of each section, not only from
// accents (titles, chips, borders over a continuous white page leave the screen's color axis at 0.25
// to 0.30). The product references alternate surfaces by section (Stripe, Linear, Mercury, Supabase):
// base, brand-tinted, inverted and, once per page, a mesh gradient in the hero. Every value comes out
// as oklch() or color-mix(in oklch, ...), never a raw hex, so the host theme keeps the primitives.

import { oklchCss } from './cor.mjs';
import { meshGradient, mulberry32 } from './paleta.mjs';

export const SUPERFICIES = ['base', 'tingida', 'invertida', 'malha'];

// Rhythm per boldness: how often an inverted section appears (0 = never), how much brand goes into
// the tinted background (6 to 12%) and whether the hero gets the mesh.
export const RITMO_SUPERFICIES = {
  // Tints measured on the published page of 12/11/2026: 9% of a neon accent over white reads as
  // pale and stays under the audit's vivid threshold; 16% reads as color and still carries text.
  1: { periodoInvertida: 0, tingidaPct: 8, malha: false, invertidaMarcaPct: 0 },
  2: { periodoInvertida: 4, tingidaPct: 16, malha: false, invertidaMarcaPct: 32 },
  3: { periodoInvertida: 3, tingidaPct: 24, malha: true, invertidaMarcaPct: 44 },
};

const TOKENS_SUPERFICIE = ['fundo', 'tinta', 'acento', 'borda'];

const limitarOusadia = (o) => Math.min(3, Math.max(1, Math.round(Number.isFinite(Number(o)) ? Number(o) : 2)));

// Lightness of the tinted neutrals at steps 50 and 950 of vividPalette (LUZ_VIVA ends).
const LUZ_PAGINA = { clara: 0.97, escura: 0.23 };
const CROMA_NEUTRO = 0.012;

// Reads the palette: the vividPalette output (acentos[], neutros, matizes) or the short form
// { acento, acento2, neutro }, where neutro is a hue in degrees or the light neutral as a CSS color.
// Returns the accents, the page background and the ink for the requested theme.
function lerPaleta(paleta = {}, tema) {
  const claro = tema !== 'escuro';
  if (Array.isArray(paleta.acentos) && paleta.acentos.length) {
    const matiz = paleta.matizes?.[0] ?? 285;
    const neutros = paleta.neutros ?? {};
    const clara = neutros[50]?.css ?? oklchCss(LUZ_PAGINA.clara, CROMA_NEUTRO, matiz);
    const escura = neutros[950]?.css ?? oklchCss(LUZ_PAGINA.escura, CROMA_NEUTRO, matiz);
    return { acentos: paleta.acentos.map((a) => a.css ?? a), pagina: claro ? clara : escura, tinta: claro ? escura : clara };
  }
  const acentos = [paleta.acento, paleta.acento2].filter(Boolean);
  if (!acentos.length) throw new Error('sectionSurfaces: paleta sem acento (passe o retorno de vividPalette ou { acento, acento2, neutro })');
  const neutro = paleta.neutro ?? 285;
  const clara = typeof neutro === 'number' ? oklchCss(LUZ_PAGINA.clara, CROMA_NEUTRO, neutro) : neutro;
  const escura = typeof neutro === 'number' ? oklchCss(LUZ_PAGINA.escura, CROMA_NEUTRO, neutro) : `color-mix(in oklch, ${neutro} 10%, black)`;
  return { acentos, pagina: claro ? clara : escura, tinta: claro ? escura : clara };
}

// Section ids from a count, a list of ids or a list of objects ({ id } or { secao } or { titulo }).
function normalizarSecoes(secoes) {
  if (typeof secoes === 'number') return Array.from({ length: Math.max(0, Math.floor(secoes)) }, (_, i) => `secao-${i + 1}`);
  if (!Array.isArray(secoes)) throw new Error('sectionSurfaces: secoes deve ser um número ou uma lista');
  return secoes.map((s, i) => (typeof s === 'string' ? s : s?.id ?? s?.secao ?? s?.titulo ?? `secao-${i + 1}`));
}

// The four surfaces, each with background, ink, accent and border derived from the palette by
// color-mix. The inverted one swaps page and ink; its accent is pulled toward the page color so it
// reads on the opposite background.
function superficies(cores, { ritmo, semente, tema }) {
  const { acentos, pagina, tinta } = cores;
  const marca = acentos[0];
  const claro = tema !== 'escuro';
  const malha = meshGradient(acentos.map((a) => `color-mix(in oklch, ${a} 60%, ${pagina})`), { semente, base: pagina, raio: 60 });
  return {
    base: { fundo: pagina, tinta, acento: marca, borda: `color-mix(in oklch, ${marca} 22%, transparent)`, motivo: 'fundo da página: descanso entre as seções coloridas' },
    tingida: { fundo: `color-mix(in oklch, ${marca} ${ritmo.tingidaPct}%, ${pagina})`, tinta, acento: marca, borda: `color-mix(in oklch, ${marca} 22%, transparent)`, motivo: `fundo com ${ritmo.tingidaPct}% da marca misturada ao fundo da página: cor sem perder a leitura` },
    invertida: { fundo: ritmo.invertidaMarcaPct ? `color-mix(in oklch, ${marca} ${ritmo.invertidaMarcaPct}%, ${tinta})` : tinta, tinta: pagina, acento: `color-mix(in oklch, ${marca} 82%, ${pagina})`, borda: `color-mix(in oklch, ${pagina} 16%, transparent)`, motivo: `seção invertida (${claro ? 'escura sobre página clara' : 'clara sobre página escura'}) a cada ${ritmo.periodoInvertida} seções, quebra de ritmo como Linear e Supabase` },
    malha: { fundo: malha, tinta, acento: marca, borda: `color-mix(in oklch, ${marca} 30%, transparent)`, motivo: 'herói com malha de gradiente dos acentos sobre o fundo da página, uma vez por página (ousadia 3)' },
  };
}

// Plan of surfaces for the sections of a page. Rules: boldness 1 alternates base and tinted only;
// 2 inverts one section every 4; 3 puts the mesh on the hero and inverts every 3. Never two inverted
// in a row, the last section before the footer never inverts, the hero never inverts, and the seed
// (mulberry32) decides where the inverted beat starts and whether the alternation opens on base or
// tinted. Returns the plan per section and the CSS of sectionSurfacesCss.
export function sectionSurfaces({ paleta, secoes = [], ousadia = 2, semente = 0, tema = 'claro', heroi = true } = {}) {
  const o = limitarOusadia(ousadia);
  const ritmo = RITMO_SUPERFICIES[o];
  const cores = lerPaleta(paleta, tema);
  const ids = normalizarSecoes(secoes);
  const n = ids.length;
  const rnd = mulberry32(semente >>> 0);
  const deslocamento = ritmo.periodoInvertida ? Math.floor(rnd() * ritmo.periodoInvertida) : 0;
  const paridade = Math.floor(rnd() * 2);
  const primeiraCandidata = heroi ? 1 : 0;
  const catalogo = superficies(cores, { ritmo, semente, tema });
  const tipos = [];
  const notas = [];
  let alternancia = 0;
  for (let i = 0; i < n; i++) {
    const ultima = i === n - 1;
    if (heroi && i === 0 && ritmo.malha) { tipos.push('malha'); notas.push(null); continue; }
    const k = i - primeiraCandidata - deslocamento;
    const bate = ritmo.periodoInvertida > 0 && k >= 0 && k % ritmo.periodoInvertida === 0;
    if (bate && !ultima && tipos[i - 1] !== 'invertida') { tipos.push('invertida'); notas.push(null); continue; }
    tipos.push((alternancia++ + paridade) % 2 === 0 ? 'base' : 'tingida');
    notas.push(bate && ultima ? 'a última seção antes do rodapé nunca inverte' : null);
  }
  const plano = ids.map((secao, i) => {
    const s = catalogo[tipos[i]];
    return { secao, superficie: tipos[i], fundo: s.fundo, tinta: s.tinta, acento: s.acento, borda: s.borda, motivo: notas[i] ? `${s.motivo}; ${notas[i]}` : s.motivo };
  });
  const contagem = Object.fromEntries(SUPERFICIES.map((s) => [s, tipos.filter((t) => t === s).length]));
  return { plano, css: sectionSurfacesCss(plano), tema: tema === 'escuro' ? 'escuro' : 'claro', ousadia: o, semente, contagem };
}

// CSS of a plan: the four tokens per [data-superficie="..."] (one rule per surface present), then
// the shared rule that paints background and ink with a 320 ms transition only on background-color
// and color. The mesh hero paints through the background shorthand, since a gradient is not a color.
// `seletor` is the attribute selector that marks a section; another selector becomes a prefix.
export function sectionSurfacesCss(plano, { seletor = '[data-superficie]' } = {}) {
  if (!plano.length) return '';
  const atributo = String(seletor).match(/^\[([A-Za-z_][\w:-]*)\]$/)?.[1];
  const por = (s) => (atributo ? `[${atributo}="${s}"]` : `${seletor}[data-superficie="${s}"]`);
  const vistos = new Map();
  for (const p of plano) if (!vistos.has(p.superficie)) vistos.set(p.superficie, p);
  const linhas = [];
  for (const s of SUPERFICIES) {
    const p = vistos.get(s);
    if (!p) continue;
    linhas.push(`${por(s)} {`, ...TOKENS_SUPERFICIE.map((t) => `  --superficie-${t}: ${p[t]};`), '}');
  }
  linhas.push(`${seletor} {`, '  background-color: var(--superficie-fundo);', '  color: var(--superficie-tinta);', '  transition: background-color 320ms ease, color 320ms ease;', '}');
  if (vistos.has('malha')) linhas.push(`${por('malha')} { background: var(--superficie-fundo); }`);
  return linhas.join('\n') + '\n';
}
