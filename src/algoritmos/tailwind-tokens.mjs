// Tailwind 4 and token rules from the leadlovers2026 Tailwind guide: DTCG alias resolution,
// DESIGN.md tokens to @theme, loose colors outside the theme, dynamic class detection, cascade
// winner, Baseline adoption policy, derived state cost, container bento and skeleton policy.

// Resolves {a.b} aliases in a DTCG tree with cycle and missing-token errors (up to 8 hops).
export function resolveDtcg(arvore, { maxSaltos = 8 } = {}) {
  const pegar = (caminho) => caminho.split('.').reduce((n, k) => (n == null ? undefined : n[k]), arvore);
  const saida = {};
  const visitar = (no, prefixo) => {
    for (const [k, v] of Object.entries(no)) {
      if (k.startsWith('$')) continue;
      const caminho = prefixo ? `${prefixo}.${k}` : k;
      if (v && typeof v === 'object' && '$value' in v) {
        let valor = v.$value;
        const vistos = [caminho];
        for (let i = 0; typeof valor === 'string' && /^\{.+\}$/.test(valor); i++) {
          const alvo = valor.slice(1, -1);
          if (vistos.includes(alvo)) throw new Error(`Ciclo de alias: ${[...vistos, alvo].join(' -> ')}`);
          if (i >= maxSaltos) throw new Error(`Alias com mais de ${maxSaltos} saltos: ${caminho}`);
          const ref = pegar(alvo);
          if (!ref || !('$value' in ref)) throw new Error(`Token ausente: ${alvo}`);
          vistos.push(alvo);
          valor = ref.$value;
        }
        saida[caminho] = valor;
      } else if (v && typeof v === 'object') visitar(v, caminho);
    }
  };
  visitar(arvore, '');
  return saida;
}

const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

// DESIGN.md token groups to Tailwind 4 @theme (DESIGN.md workshop): colors -> --color-*,
// typography -> --font-*, --text-*, --text-*--line-height, --font-weight-*, rounded -> --radius-*,
// spacing -> --spacing-*. Repeated names are refused.
export function designTokensToTheme({ colors = {}, typography = {}, rounded = {}, spacing = {} }) {
  const linhas = [];
  const nomes = new Set();
  const add = (nome, valor) => {
    if (nomes.has(nome)) throw new Error(`Nome repetido: ${nome}`);
    nomes.add(nome);
    linhas.push(`  ${nome}: ${valor};`);
  };
  for (const [k, v] of Object.entries(colors)) add(`--color-${kebab(k)}`, v);
  for (const [k, t] of Object.entries(typography)) {
    const n = kebab(k);
    if (t.fontFamily) add(`--font-${n}`, t.fontFamily);
    if (t.fontSize) add(`--text-${n}`, t.fontSize);
    if (t.lineHeight) add(`--text-${n}--line-height`, t.lineHeight);
    if (t.fontWeight) add(`--font-weight-${n}`, t.fontWeight);
  }
  for (const [k, v] of Object.entries(rounded)) add(`--radius-${kebab(k)}`, v);
  for (const [k, v] of Object.entries(spacing)) add(`--spacing-${kebab(k)}`, v);
  return `@theme {\n${linhas.join('\n')}\n}\n`;
}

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

// Cascade winner (portable component workshop): !important inverts layer order, then unlayered
// beats layered, then the last declared layer, then specificity, then source order.
export function cascadeWinner(regras, ordemCamadas = []) {
  const pesoCamada = (r) => (r.camada == null ? ordemCamadas.length : ordemCamadas.indexOf(r.camada));
  return [...regras].sort((a, b) => {
    if (!!a.important !== !!b.important) return a.important ? -1 : 1;
    const ca = pesoCamada(a);
    const cb = pesoCamada(b);
    if (ca !== cb) return a.important ? ca - cb : cb - ca;
    for (let i = 0; i < 3; i++) if ((a.especificidade?.[i] ?? 0) !== (b.especificidade?.[i] ?? 0)) return (b.especificidade?.[i] ?? 0) - (a.especificidade?.[i] ?? 0);
    return (b.ordem ?? 0) - (a.ordem ?? 0);
  })[0];
}

// Baseline adoption policy: Widely enters freely, Newly behind @supports with fallback, outside
// Baseline only on request; a decision without a review date is rejected.
export function baselinePolicy({ selo, pedidoExplicito = false, dataRevisao }) {
  if (!dataRevisao) return { entra: false, motivo: 'sem data de revisão' };
  if (selo === 'widely') return { entra: true, modo: 'livre' };
  if (selo === 'newly') return { entra: true, modo: '@supports com reserva', regra: 'a sonda testa a propriedade exata usada no código' };
  return pedidoExplicito ? { entra: true, modo: 'melhoria progressiva sob pedido' } : { entra: false, motivo: 'fora do Baseline sem pedido' };
}

// Derived states: m hues with e states cost m*e hand-written values, or m tokens and one function.
export function derivedStatesCost(matizes, estados) {
  return { aMao: matizes * estados, comFuncao: matizes, exemplo: 'color-mix(in oklch, var(--marca) 88%, white)' };
}

// Container bento (dense sites workshop): 6 columns with cards of 2 and a highlight of 4;
// up to 640 px of container, 2 columns (highlight 2); up to 400 px, 1 column.
export function containerBento(larguraConteiner) {
  if (larguraConteiner <= 400) return { colunas: 1, cartao: 1, destaque: 1 };
  if (larguraConteiner <= 640) return { colunas: 2, cartao: 1, destaque: 2 };
  return { colunas: 6, cartao: 2, destaque: 4 };
}

// Skeleton policy: nothing below 1 s, skeleton from 1 to 10 s, progress above 10 s;
// pulse of 1 s repeated 3 times, line widths 100/85/60%, fade-in of 240 ms.
export function skeletonPolicy(esperaMs) {
  if (esperaMs < 1000) return { forma: 'nada' };
  if (esperaMs <= 10000) return { forma: 'esqueleto', pulsoMs: 1000, repeticoes: 3, larguras: ['100%', '85%', '60%'], entradaMs: 240 };
  return { forma: 'progresso-com-etapa' };
}

// Table filter debounce and summary threshold: 120 ms after the last key; summary only for
// sections above 600 words; at most 2 levels of reveal.
export const FILTRO_TABELA_MS = 120;
export const RESUMO_ACIMA_DE_PALAVRAS = 600;
