// Tokens and CSS architecture: DTCG aliases, DESIGN.md to Tailwind 4 @theme, cascade winner,
// Baseline adoption policy and the cost of hand-written states.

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

// Corner radius by tone and size (buttons guide, "Forma e movimento"): serious 2 px, neutral 8 to
// 12 px, friendly 999 px; neutral scale xs 8, m 10, g 12; squircle 28 px under @supports.
export const RAIO_POR_TOM = { serio: 2, neutro: [8, 12], amigavel: 999 };
export const RAIO_POR_TAMANHO = { xs: 8, m: 10, g: 12 };

export function buttonRadius({ tom = 'neutro', tamanho = 'm', squircle = false } = {}) {
  const px = tom === 'neutro' ? RAIO_POR_TAMANHO[tamanho] ?? 10 : RAIO_POR_TOM[tom];
  return {
    px,
    css: `border-radius: ${px}px;`,
    squircle: squircle ? '@supports (corner-shape: squircle) { border-radius: 28px; corner-shape: squircle; }' : null,
  };
}

// Material 3 Expressive button sizes (dp) with the square-shape radius; L and XL only for the main action.
export const ESCALA_EXPRESSIVE = {
  XS: { altura: 32, raio: 12 },
  S: { altura: 40, raio: 12 },
  M: { altura: 56, raio: 16 },
  L: { altura: 96, raio: 28 },
  XL: { altura: 136, raio: 28 },
};

// Component-layer button tokens over the semantic layer (primitive, semantic, component), with a
// fixed label color as fallback where contrast-color() is not supported.
export function buttonTokensCss({ marca = 'var(--cor-acao)', perigo = 'var(--cor-perigo)', raio = 10 } = {}) {
  return [
    '@layer tokens {',
    '  :root {',
    `    --botao-fundo: ${marca};`,
    '    --botao-texto: #ffffff;',
    '    --botao-fundo-hover: color-mix(in srgb, var(--botao-fundo) 86%, black);',
    '    --botao-fundo-pressionado: color-mix(in srgb, var(--botao-fundo) 74%, black);',
    '    --botao-borda: color-mix(in srgb, var(--botao-fundo) 60%, transparent);',
    '    --botao-foco: color-mix(in srgb, var(--botao-fundo) 70%, white);',
    `    --botao-raio: ${raio}px;`,
    `    --botao-perigo: ${perigo};`,
    '  }',
    '  @supports (color: contrast-color(red)) {',
    '    :root { --botao-texto: contrast-color(var(--botao-fundo)); }',
    '  }',
    '}',
    '',
  ].join('\n');
}
