// Repository map (adapter, outside the zero-dependency core, like site.mjs): the factual reading of
// the target code before wave 1, in the spirit of the Overseer's repo-explorer without its weight.
// Facts by layer of the exuberant stack, scripts, routes, components, tokens, fonts, design system,
// size and git branch/SHA, all read from disk: no LLM, no network, no child process, no git binary
// (HEAD and refs come from the filesystem). Absent facts are reported as "não encontrado", never
// invented. "Conselheiro não executa": this module only reads. The Markdown summary that enters the
// wave 1 prompt stays within 40 lines and closes with the gaps found and the recommended next steps,
// which are advice, never a gate.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, resolve, extname, dirname, isAbsolute } from 'node:path';
import { loadStack } from '../stacks.mjs';
import { stackDrift, catalogFromStack } from '../algoritmos/codigo/defasagem.mjs';
import { readPackage, cleanVersion } from '../waves.mjs';
import { asPath, safePath, safePackage, safeVersion } from '../algoritmos/codigo/fronteira.mjs';

export const NAO_ENCONTRADO = 'não encontrado';
const NE = NAO_ENCONTRADO;
const IGNORAR = new Set(['node_modules', '.git', 'dist', '.next', 'build', 'coverage', 'saida', '.svelte-kit', '.astro', '.nuxt', '.output', '.vercel', '.turbo', '.cache', '.wrangler', 'storybook-static']);
const EXT_COMPONENTE = new Set(['.tsx', '.jsx', '.vue', '.svelte', '.astro']);
const EXT_CSS = new Set(['.css', '.scss', '.pcss']);
const EXT_JS = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.mts', '.cts']);
const LIMITE_LEITURA = 512 * 1024;
const MAX_CSS = 200;
const MAX_HTML = 80;
const MAX_FONTES_JS = 40;
const LINHAS_RESUMO = 40;

const kb = (bytes) => Math.round(bytes / 1024);
const unicos = (xs) => [...new Set(xs)];
// Values read from the target repository are reduced only where they become text (E9): the map object
// keeps the originals, which are run as commands and used as paths.
const dados = (xs) => xs.map((x) => asPath(x));

// Breadth-first walk: root manifests and shallow folders come first, so a cut at `maxArquivos`
// still leaves the facts that matter. Only files count toward the limit; ignored folders are skipped.
function walk(raiz, maxArquivos) {
  const arquivos = [];
  const fila = [''];
  let cortado = false;
  let pastas = 0;
  percorrer: while (fila.length) {
    const rel = fila.shift();
    let entradas;
    try { entradas = readdirSync(join(raiz, rel), { withFileTypes: true }); } catch { continue; }
    pastas++;
    entradas.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (let i = 0; i < entradas.length; i++) {
      const e = entradas[i];
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) { if (!IGNORAR.has(e.name)) fila.push(r); continue; }
      if (!e.isFile()) continue;
      arquivos.push({ rel: r, nome: e.name, ext: extname(e.name).toLowerCase(), bytes: null });
      if (arquivos.length >= maxArquivos) {
        cortado = fila.length > 0 || entradas.slice(i + 1).some((x) => x.isFile() || (x.isDirectory() && !IGNORAR.has(x.name)));
        break percorrer;
      }
    }
  }
  return { arquivos, cortado, pastas };
}

const lerTexto = (caminho, limite = LIMITE_LEITURA) => {
  try {
    if (statSync(caminho).size > limite) return null;
    return readFileSync(caminho, 'utf8');
  } catch { return null; }
};

// JSON with comments and trailing commas, as tsconfig.json and components.json often come.
const lerJsonTolerante = (caminho) => {
  const texto = lerTexto(caminho);
  if (texto == null) return null;
  try {
    return JSON.parse(texto.replace(/^﻿/, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/,(\s*[}\]])/g, '$1'));
  } catch { return null; }
};

const existeArquivo = (c) => { try { return statSync(c).isFile(); } catch { return false; } };
const existePasta = (c) => { try { return statSync(c).isDirectory(); } catch { return false; } };
const primeiroArquivo = (raiz, candidatos) => candidatos.find((c) => existeArquivo(join(raiz, c))) ?? null;
const primeiraPasta = (raiz, candidatos) => candidatos.find((c) => existePasta(join(raiz, c))) ?? null;

// ---------- stack: framework, style, layers of the exuberant stack, TypeScript ----------

const FRAMEWORKS = [
  ['next', 'Next', ['next.config.js', 'next.config.mjs', 'next.config.ts']],
  ['astro', 'Astro', ['astro.config.mjs', 'astro.config.ts', 'astro.config.js']],
  ['@sveltejs/kit', 'SvelteKit', ['svelte.config.js']],
  ['@remix-run/react', 'Remix', ['remix.config.js']],
  ['@react-router/dev', 'React Router', ['react-router.config.ts']],
  ['nuxt', 'Nuxt', ['nuxt.config.ts', 'nuxt.config.js']],
  ['gatsby', 'Gatsby', ['gatsby-config.js', 'gatsby-config.ts']],
  ['@11ty/eleventy', 'Eleventy', ['.eleventy.js', 'eleventy.config.js', 'eleventy.config.mjs']],
  ['vue', 'Vue', ['vite.config.ts', 'vite.config.js']],
  ['svelte', 'Svelte', ['vite.config.ts', 'vite.config.js']],
  ['react', 'React', ['vite.config.ts', 'vite.config.js']],
  ['vite', 'Vite', ['vite.config.ts', 'vite.config.js']],
];
const ESTILOS = [
  ['tailwindcss', 'Tailwind'], ['unocss', 'UnoCSS'], ['@pandacss/dev', 'Panda CSS'], ['@vanilla-extract/css', 'vanilla-extract'],
  ['styled-components', 'styled-components'], ['@emotion/react', 'Emotion'], ['sass', 'Sass'], ['sass-embedded', 'Sass'], ['less', 'Less'],
];
const BIBLIOTECAS_DS = [
  [/^shadcn(-ui)?$/, 'shadcn'], [/^@radix-ui\//, 'Radix UI'], [/^@base-ui\/react$/, 'Base UI'], [/^@mui\//, 'MUI'], [/^@chakra-ui\//, 'Chakra UI'],
  [/^antd$/, 'Ant Design'], [/^@mantine\//, 'Mantine'], [/^@headlessui\//, 'Headless UI'], [/^react-aria(-components)?$/, 'React Aria'],
];
const OUTRAS_VISUAIS = ['framer-motion', 'pixi.js', 'remotion', 'chart.js', 'recharts', 'lottie-react', '@lottiefiles/dotlottie-react', '@paper-design/shaders-react', '@paper-design/shaders', 'elkjs', 'react-resizable-panels', 'pmtiles', 'swiper', 'embla-carousel-react', 'leva', 'ogl', 'p5', 'konva'];

function lerTypescript(raiz, deps) {
  const arquivo = primeiroArquivo(raiz, ['tsconfig.json', 'tsconfig.base.json', 'tsconfig.app.json']);
  const presente = Boolean(deps.typescript || arquivo);
  const vazio = { presente, versao: deps.typescript ? cleanVersion(deps.typescript) : null, strict: null, paths: [], target: null, moduleResolution: null, tsconfig: arquivo, extends: null };
  if (!presente || !arquivo) return vazio;
  const cfg = lerJsonTolerante(join(raiz, arquivo)) ?? {};
  // One level of `extends`: a relative file, or a package inside node_modules when it is installed.
  let base = {};
  let herdado = null;
  const ext = Array.isArray(cfg.extends) ? cfg.extends[0] : cfg.extends;
  if (typeof ext === 'string') {
    const local = ext.startsWith('.') || isAbsolute(ext);
    const candidatos = local
      ? [resolve(raiz, dirname(arquivo), ext), resolve(raiz, dirname(arquivo), `${ext}.json`)]
      : [join(raiz, 'node_modules', ext), join(raiz, 'node_modules', ext, 'tsconfig.json')];
    const achado = candidatos.find(existeArquivo);
    if (achado) { base = lerJsonTolerante(achado)?.compilerOptions ?? {}; herdado = ext; } else herdado = `${ext} (${NE})`;
  }
  const op = { ...base, ...(cfg.compilerOptions ?? {}) };
  return {
    ...vazio,
    strict: typeof op.strict === 'boolean' ? op.strict : null,
    paths: Object.keys(op.paths ?? {}).slice(0, 10),
    target: op.target ?? null,
    moduleResolution: op.moduleResolution ?? null,
    extends: herdado,
  };
}

function lerStack(raiz, pkg, deps) {
  const fw = FRAMEWORKS.find(([p]) => deps[p]);
  const es = ESTILOS.find(([p]) => deps[p]);
  const camadas = {};
  for (const c of loadStack().camadas) {
    const presentes = Object.keys({ ...c.pacotes, ...c.dev }).filter((p) => deps[p]);
    if (presentes.length) camadas[c.camada] = presentes.map((p) => `${p}@${cleanVersion(deps[p])}`);
  }
  return {
    manifesto: pkg ? 'package.json' : null,
    // Present and unreadable is a different fact from absent: the framework is then unknown.
    manifestoIlegivel: !pkg && existeArquivo(join(raiz, 'package.json')),
    nome: pkg?.name ?? null,
    engines: pkg?.engines?.node ?? null,
    type: pkg ? pkg.type ?? 'commonjs' : null,
    framework: fw ? { pacote: fw[0], nome: fw[1], versao: cleanVersion(deps[fw[0]]), config: primeiroArquivo(raiz, fw[2]) } : null,
    estilo: es ? { pacote: es[0], nome: es[1], versao: cleanVersion(deps[es[0]]), theme: false } : null,
    camadas,
    outras: OUTRAS_VISUAIS.filter((p) => deps[p]).map((p) => `${p}@${cleanVersion(deps[p])}`),
    typescript: lerTypescript(raiz, deps),
    dependencias: Object.keys(deps).length,
  };
}

// ---------- scripts: build, dev and publish as ready commands, by the lockfile's package manager ----------

const GERENCIADORES = [
  ['pnpm-lock.yaml', 'pnpm', (s) => `pnpm ${s}`],
  ['bun.lockb', 'bun', (s) => `bun run ${s}`],
  ['bun.lock', 'bun', (s) => `bun run ${s}`],
  ['yarn.lock', 'yarn', (s) => `yarn ${s}`],
];
const CMD_BUILD = /\b(next|astro|vite|tsc|webpack|rollup|esbuild|wrangler|nuxt|remix|react-router|svelte-kit|eleventy|gatsby)\s+build\b/;
const CMD_DEV = /\b(next|astro|vite|nuxt|remix|wrangler|eleventy)\s+(dev|--serve)\b/;
const CMD_PUBLICAR = /\b(vercel|wrangler\s+(pages\s+)?deploy|netlify\s+deploy|firebase\s+deploy|gh-pages|surge)\b/;

function lerScripts(raiz, pkg) {
  const scripts = pkg?.scripts ?? {};
  const nomes = Object.keys(scripts);
  const g = GERENCIADORES.find(([lock]) => existeArquivo(join(raiz, lock)));
  const gerenciador = g ? g[1] : 'npm';
  const comando = g ? g[2] : (s) => `npm run ${s}`;
  const achar = (regras) => {
    for (const [porNome, porComando] of regras) {
      const n = nomes.find((x) => porNome.test(x)) ?? (porComando ? nomes.find((x) => porComando.test(String(scripts[x]))) : undefined);
      if (n) return n;
    }
    return null;
  };
  // A sub-build (build:pdf, build:docs) only counts when it is the single one: the result becomes the
  // default `--build` of every wave, so a wrong guess costs more than "não encontrado".
  const subBuilds = nomes.filter((x) => /^build[:.-]/.test(x));
  const build = achar([[/^build$/], [/^compile$/, CMD_BUILD]]) ?? (subBuilds.length === 1 ? subBuilds[0] : null);
  const dev = achar([[/^dev$/], [/^dev[:.-]/], [/^(start:dev|serve|start)$/, CMD_DEV]]);
  const publicar = achar([[/^(deploy|publish|publicar|release)$/], [/^(deploy|publish|publicar|release)[:.-]/, CMD_PUBLICAR]]);
  return {
    gerenciador,
    build: build ? comando(build) : null,
    dev: dev ? comando(dev) : null,
    publicar: publicar ? comando(publicar) : null,
    nomes: { build, dev, publicar },
    candidatosBuild: build ? [] : subBuilds,
    todos: nomes,
  };
}

// ---------- routes: Next (app and pages), Astro, SvelteKit, Remix, Nuxt, or static HTML ----------

const semIndex = (caminho) => caminho.replace(/(^|\/)index$/, '$1').replace(/\/+$/, '');
const paginaParaRota = (m) => `/${semIndex(m[2])}`.replace(/\/+$/, '') || '/';
const TIPOS_DE_ROTA = {
  'next-app': { re: /^((?:src\/)?app)\/(?:(.+)\/)?page\.(?:tsx|jsx|js|ts|mdx|md)$/, rota: (m) => `/${(m[2] ?? '').split('/').filter((s) => s && !/^[(@]/.test(s)).join('/')}` },
  sveltekit: { re: /^(src\/routes)\/(?:(.+)\/)?\+page\.(?:svelte|md|svx)$/, rota: (m) => `/${(m[2] ?? '').split('/').filter((s) => s && !/^\(/.test(s)).join('/')}` },
  remix: { re: /^((?:src\/)?app\/routes)\/(.+)\.(?:tsx|jsx|js|ts|mdx|md)$/, rota: (m) => { const r = m[2].replace(/\/route$/, ''); return r === '_index' ? '/' : `/${r.replace(/\._index$/, '').replace(/\./g, '/')}`; } },
  astro: { re: /^(src\/pages)\/(.+)\.(?:astro|md|mdx)$/, rota: paginaParaRota },
  pages: { re: /^((?:src\/)?pages)\/(.+)\.(?:tsx|jsx|js|ts|mdx|md)$/, rota: paginaParaRota, aceita: (m) => !/^api(\/|$)/.test(m[2]) && !/^_(app|document|error)$/.test(m[2]) },
  nuxt: { re: /^((?:app\/)?pages)\/(.+)\.vue$/, rota: paginaParaRota },
  html: { re: /^(?:(.+)\/)?([^/]+)\.html?$/, rota: (m) => `/${semIndex([m[1], m[2]].filter(Boolean).join('/'))}`.replace(/\/+$/, '') || '/', pasta: (m) => m[1] ?? '.', aceita: (m) => !(m[1] ?? '').split('/').some((s) => /^[._]/.test(s) || PASTAS_SEM_ROTA.has(s)) },
};
// HTML under these folders is a template, a test or a tool, not a page of the site.
const PASTAS_SEM_ROTA = new Set(['scripts', 'script', 'templates', 'template', 'tests', 'test', '__tests__', 'fixtures', 'emails', 'email', 'tools', 'tmp', 'temp']);
// For static HTML the base folder is the one that holds most pages ('.' when they sit at the root).
const pastaMaisComum = (casados) => {
  const n = new Map();
  for (const c of casados) { const topo = c.pasta === '.' ? '.' : c.pasta.split('/')[0]; n.set(topo, (n.get(topo) ?? 0) + 1); }
  return [...n].sort((a, b) => b[1] - a[1])[0][0];
};
const PREFERENCIA = { next: ['next-app', 'pages'], astro: ['astro'], '@sveltejs/kit': ['sveltekit'], '@remix-run/react': ['remix'], '@react-router/dev': ['remix'], nuxt: ['nuxt'] };

function lerRotas(arquivos, framework) {
  const ordem = unicos([...(PREFERENCIA[framework?.pacote] ?? []), 'next-app', 'sveltekit', 'remix', 'astro', 'pages', 'nuxt', 'html']);
  for (const tipo of ordem) {
    const t = TIPOS_DE_ROTA[tipo];
    const casados = [];
    for (const a of arquivos) {
      const m = a.rel.match(t.re);
      if (m && (!t.aceita || t.aceita(m))) casados.push({ rota: t.rota(m), arquivo: a.rel, pasta: t.pasta ? t.pasta(m) : m[1] });
    }
    if (!casados.length) continue;
    casados.sort((a, b) => (a.rota < b.rota ? -1 : a.rota > b.rota ? 1 : 0));
    return {
      tipo: tipo === 'pages' && framework?.pacote === 'next' ? 'next-pages' : tipo,
      pasta: tipo === 'html' ? pastaMaisComum(casados) : casados[0].pasta,
      total: casados.length,
      lista: casados.slice(0, 60).map(({ rota, arquivo }) => ({ rota, arquivo })),
    };
  }
  return { tipo: null, pasta: null, total: 0, lista: [] };
}

// ---------- components ----------

function lerComponentes(arquivos) {
  const comps = arquivos.filter((a) => EXT_COMPONENTE.has(a.ext));
  const porPasta = new Map();
  const porExtensao = new Map();
  for (const a of comps) {
    const d = dirname(a.rel);
    porPasta.set(d, (porPasta.get(d) ?? 0) + 1);
    porExtensao.set(a.ext, (porExtensao.get(a.ext) ?? 0) + 1);
  }
  return {
    total: comps.length,
    pastas: [...porPasta].map(([pasta, n]) => ({ pasta, n })).sort((a, b) => b.n - a.n || (a.pasta < b.pasta ? -1 : 1)).slice(0, 8),
    porExtensao: Object.fromEntries([...porExtensao].sort((a, b) => b[1] - a[1])),
  };
}

// ---------- CSS, tokens and fonts ----------

const familiasGoogle = (texto) => {
  const nomes = [];
  for (const m of texto.replace(/&amp;/g, '&').matchAll(/fonts\.googleapis\.com\/css2?\?([^"'\s)>]+)/g)) {
    for (const parte of m[1].split('&')) {
      if (!parte.startsWith('family=')) continue;
      let valor = parte.slice(7);
      try { valor = decodeURIComponent(valor); } catch { /* keep as written */ }
      for (const f of valor.split('|')) nomes.push(f.split(':')[0].replace(/\+/g, ' ').trim());
    }
  }
  return unicos(nomes.filter(Boolean));
};

// Build output and vendored files: counted in size, left out of the token and color reading.
const GERADO = /(^|\/)(public|static|tw-build|out|_site|vendor|bundles)\//;

function lerCss(texto, rel) {
  const linhas = texto.split('\n').length;
  const gerado = /\.min\.css$|-[0-9a-f]{8,}\.css$/i.test(rel) || GERADO.test(rel) || texto.length / Math.max(1, linhas) > 400;
  const propriedades = (texto.match(/--(?!tw-)[a-zA-Z_][\w-]*\s*:/g) ?? []).length;
  const temRoot = /:root\s*[{,]/.test(texto);
  const temTheme = /@theme\b/.test(texto);
  return {
    arquivo: rel,
    propriedades,
    oklch: (texto.match(/\boklch\(/g) ?? []).length,
    hsl: (texto.match(/\bhsla?\(/g) ?? []).length,
    hex: (texto.match(/(?<=[:\s(,])#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?=[\s;,)!}\/]|$)/gm) ?? []).length,
    temRoot,
    temTheme,
    gerado,
    tokens: !gerado && (temTheme || propriedades >= 8 || (temRoot && propriedades >= 3)),
    fontFace: (texto.match(/@font-face\b/g) ?? []).length,
    familias: unicos([...texto.matchAll(/@font-face\s*\{[^}]*?font-family\s*:\s*["']?([^;"'}]+)/g)].map((m) => m[1].trim())),
    google: familiasGoogle(texto),
  };
}

function lerEstilosEFontes(raiz, arquivos, deps) {
  const css = [];
  for (const a of arquivos.filter((x) => EXT_CSS.has(x.ext)).slice(0, MAX_CSS)) {
    const texto = lerTexto(join(raiz, a.rel));
    if (texto != null) css.push(lerCss(texto, a.rel));
  }
  const googleHtml = [];
  for (const a of arquivos.filter((x) => x.ext === '.html' || x.ext === '.htm').slice(0, MAX_HTML)) {
    const texto = lerTexto(join(raiz, a.rel));
    if (texto == null) continue;
    googleHtml.push(...familiasGoogle(texto));
    const inline = [...texto.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
    if (inline.trim()) css.push(lerCss(inline, `${a.rel} (style)`));
  }
  // next/font lives in the root layout, _app or a fonts module; reading only those keeps it cheap.
  const nextFont = [];
  let nextFontLocal = false;
  for (const a of arquivos.filter((x) => EXT_JS.has(x.ext) && /^(layout|_app|_document|root)\.|font/i.test(x.nome)).slice(0, MAX_FONTES_JS)) {
    const texto = lerTexto(join(raiz, a.rel));
    if (texto == null) continue;
    for (const m of texto.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']next\/font\/google["']/g)) nextFont.push(...m[1].split(',').map((s) => s.trim().split(/\s+as\s+/)[0].replace(/_/g, ' ')).filter(Boolean));
    if (/from\s*["']next\/font\/local["']/.test(texto)) nextFontLocal = true;
  }
  const fontsource = Object.keys(deps).filter((d) => /^@fontsource(-variable)?\//.test(d)).map((d) => d.split('/')[1]);
  const fontes = {
    fontFace: css.reduce((s, c) => s + c.fontFace, 0),
    familias: unicos(css.flatMap((c) => c.familias)),
    nextFont: unicos(nextFont),
    nextFontLocal,
    fontsource,
    googleFonts: unicos([...googleHtml, ...css.flatMap((c) => c.google)]),
  };
  fontes.alguma = fontes.fontFace > 0 || fontes.nextFont.length > 0 || fontes.nextFontLocal || fontes.fontsource.length > 0 || fontes.googleFonts.length > 0;
  return { css, fontes };
}

function lerTokens(raiz, arquivos, css) {
  const vivos = css.filter((c) => !c.gerado);
  const comTokens = css.filter((c) => c.tokens).sort((a, b) => Number(b.temTheme) - Number(a.temTheme) || b.propriedades - a.propriedades);
  const soma = (k) => vivos.reduce((s, c) => s + c[k], 0);
  const tw = arquivos.find((a) => /^tailwind\.config\.(js|cjs|mjs|ts)$/.test(a.nome) && !GERADO.test(a.rel));
  const twTexto = tw ? lerTexto(join(raiz, tw.rel)) : null;
  const dtcg = arquivos.filter((a) => /^design-tokens.*\.json$|\.tokens\.json$|^tokens\.json$/i.test(a.nome)).filter((a) => /"\$value"/.test(lerTexto(join(raiz, a.rel)) ?? '')).map((a) => a.rel);
  return {
    principal: null, // filled from the design system reading
    arquivos: comTokens.slice(0, 8).map(({ arquivo, propriedades, temRoot, temTheme, oklch, hsl, hex }) => ({ arquivo, propriedades, temRoot, temTheme, oklch, hsl, hex })),
    propriedades: comTokens.reduce((s, c) => s + c.propriedades, 0),
    cores: { oklch: soma('oklch'), hsl: soma('hsl'), hex: soma('hex') },
    arquivosCss: vivos.length,
    gerados: css.length - vivos.length,
    theme: comTokens.find((c) => c.temTheme)?.arquivo ?? null,
    tailwindConfig: tw ? { arquivo: tw.rel, extend: /extend\s*:/.test(twTexto ?? '') } : null,
    designMd: arquivos.find((a) => /^design\.md$/i.test(a.nome))?.rel ?? null,
    dtcg,
  };
}

// ---------- design system: library, own folder, or nothing ----------

function lerDesignSystem(raiz, deps, arquivos, css, tokens) {
  const bibliotecas = unicos(Object.keys(deps).flatMap((d) => BIBLIOTECAS_DS.filter(([re]) => re.test(d)).map(([, nome]) => nome)));
  const pastaUi = primeiraPasta(raiz, ['components/ui', 'src/components/ui', 'app/components/ui', 'packages/ui', 'src/ui', 'ui']);
  const componentes = pastaUi ? arquivos.filter((a) => a.rel.startsWith(`${pastaUi}/`) && EXT_COMPONENTE.has(a.ext)).length : 0;
  const componentsJson = existeArquivo(join(raiz, 'components.json')) ? lerJsonTolerante(join(raiz, 'components.json')) : null;
  const shadcn = Boolean(componentsJson?.aliases || componentsJson?.style || deps.shadcn || deps['shadcn-ui']);
  const cva = Boolean(deps['class-variance-authority'] || deps.cva);
  const storybook = Boolean(deps.storybook || Object.keys(deps).some((d) => d.startsWith('@storybook/')) || existePasta(join(raiz, '.storybook')));
  const tokensCss = arquivos.find((a) => a.nome === 'tokens.css')?.rel ?? null;
  const tokensArquivo = tokensCss ?? tokens.theme ?? (tokens.tailwindConfig?.extend ? tokens.tailwindConfig.arquivo : null) ?? tokens.dtcg[0] ?? tokens.arquivos[0]?.arquivo ?? null;
  const nome = shadcn ? 'shadcn' : bibliotecas[0] ?? (pastaUi && componentes > 0 ? 'próprio' : null);
  const sinais = [shadcn && 'components.json do shadcn', ...bibliotecas.filter((b) => b !== 'shadcn'), pastaUi && `pasta ${pastaUi}`, cva && 'cva', storybook && 'Storybook', tokensCss && 'tokens.css', tokens.theme && '@theme'].filter(Boolean);
  return { nome, tokens: tokensArquivo, componentes, pastaUi, bibliotecas, shadcn, cva, storybook, sinais };
}

// Files whose modification time is later than `desde` (ms since the epoch): what a wave touched,
// read without running git. Same walk and the same limit as the map.
export function filesChangedSince(pasta, desde, { maxArquivos = 4000 } = {}) {
  const raiz = resolve(pasta);
  if (!existePasta(raiz)) return [];
  const { arquivos } = walk(raiz, maxArquivos);
  const mudados = [];
  for (const a of arquivos) {
    try { if (statSync(join(raiz, a.rel)).mtimeMs > desde) mudados.push(a.rel); } catch { /* removed meanwhile */ }
  }
  return mudados;
}

// ---------- git from the filesystem: HEAD, loose refs, packed-refs, worktrees ----------

export function readGit(pasta) { return lerGit(pasta); }

function lerGit(pasta) {
  try {
    let dir = join(pasta, '.git');
    if (!existsSync(dir)) return null;
    if (statSync(dir).isFile()) {
      const m = readFileSync(dir, 'utf8').match(/gitdir:\s*(.+)/);
      if (!m) return null;
      dir = resolve(pasta, m[1].trim());
    }
    const head = readFileSync(join(dir, 'HEAD'), 'utf8').trim();
    const ref = head.match(/^ref:\s*(.+)$/)?.[1];
    if (!ref) return { branch: null, sha: head.slice(0, 7), destacado: true };
    const comum = existsSync(join(dir, 'commondir')) ? resolve(dir, readFileSync(join(dir, 'commondir'), 'utf8').trim()) : dir;
    let sha = null;
    if (existsSync(join(comum, ref))) sha = readFileSync(join(comum, ref), 'utf8').trim();
    else if (existsSync(join(comum, 'packed-refs'))) sha = readFileSync(join(comum, 'packed-refs'), 'utf8').split('\n').find((l) => l.endsWith(` ${ref}`))?.split(' ')[0] ?? null;
    return { branch: ref.replace(/^refs\/heads\//, ''), sha: sha ? sha.slice(0, 7) : null, destacado: false };
  } catch { return null; }
}

// ---------- gaps and next steps (advice only, never a gate) ----------

function lacunasDoMapa(m) {
  const l = [];
  const { stack: s, scripts, tokens, designSystem: ds, fontes, rotas, tamanho, git } = m;
  const pkg = Boolean(s.manifesto);
  if (!pkg) l.push('sem package.json: stack, scripts e dependências não lidos');
  if (pkg && !s.framework) l.push('sem framework detectado no package.json (site estático ou sem manifesto de framework)');
  if (!ds.tokens) l.push('sem arquivo de tokens (nenhum tokens.css, @theme, tailwind.config com theme.extend, DTCG ou CSS com :root em massa)');
  const principal = tokens.arquivos.find((a) => a.arquivo === ds.tokens);
  if (principal && principal.hex > 0 && principal.oklch === 0) l.push(`tokens em hex sem oklch em ${safePath(ds.tokens)} (${principal.hex} cores em hex)`);
  else if (tokens.cores.hex > 0 && tokens.cores.oklch === 0) l.push(`${tokens.cores.hex} cores em hex soltas no CSS e nenhuma em oklch`);
  if (!ds.nome) l.push('sem design system detectado (nem pasta ui/, components.json, cva ou biblioteca de componentes)');
  if (s.typescript.presente && s.typescript.strict !== true) l.push(s.typescript.strict === false ? 'tsconfig sem strict' : 'tsconfig sem strict declarado');
  if (pkg && !s.typescript.presente) l.push('sem TypeScript');
  if (pkg && !scripts.build) l.push('sem script de build no package.json');
  if (pkg && !scripts.publicar) l.push('sem script de publicação (deploy, publish, vercel, wrangler)');
  if (!fontes.alguma) l.push('fontes só de sistema: nenhum @font-face, next/font, @fontsource ou Google Fonts');
  if (rotas.total === 0) l.push('nenhuma rota detectada (app/, pages/, src/pages, src/routes, app/routes ou .html)');
  if (pkg && !Object.keys(s.camadas).length) l.push('nenhuma biblioteca da stack exuberante instalada (movimento, dados, 3D, grafos)');
  const atras = (m.defasagem?.itens ?? []).filter((i) => i.tipo === 'major' && !i.observar);
  if (atras.length) l.push(`${atras.length} biblioteca(s) uma major atrás do catálogo de ${String(m.defasagem.revisado).split('-').reverse().join('/')}: ${atras.slice(0, 4).map((i) => `${safePackage(i.pacote)} ${safeVersion(i.instalada)} para ${safeVersion(i.referencia)}`).join(', ')}`);
  if (tamanho.cortado) l.push(`varredura parada em ${tamanho.arquivos} arquivos: mapa parcial`);
  if (!git) l.push('sem .git: branch e SHA não lidos');
  return l;
}

// The drift report writes the declared spec into its lines. The comparison runs on the original; a spec
// that does not look like a version is replaced in everything that becomes text.
function defasagemSegura(deps) {
  const d = stackDrift(deps, catalogFromStack(loadStack()), { hoje: new Date().toISOString().slice(0, 10) });
  // Longest first, so a spec contained in another is not replaced inside it.
  const estranhas = d.itens.map((i) => i.instalada).filter((v) => safeVersion(v) !== v).sort((a, b) => b.length - a.length);
  if (!estranhas.length) return d;
  const limpar = (t) => estranhas.reduce((s, v) => s.split(v).join(safeVersion(v)), t);
  for (const i of d.itens) i.instalada = safeVersion(i.instalada);
  return { ...d, linhas: d.linhas.map(limpar), ordem: d.ordem.map((l) => (l.comando ? { ...l, comando: limpar(l.comando) } : l)) };
}

// Candidate steps ordered by effect over effort; at least three, at most seven.
function proximosPassosDoMapa(m) {
  const { stack: s, scripts, tokens, designSystem: ds, fontes } = m;
  const principal = tokens.arquivos.find((a) => a.arquivo === ds.tokens);
  const c = [];
  const passo = (texto, efeito, esforco) => c.push({ texto, efeito, esforco });
  if (!ds.tokens) passo('criar os tokens em oklch com `designTokensToTheme` a partir de `vividPalette`, num só arquivo importado no layout raiz (`node src/cli.mjs vibrante --matiz <h> --vars`)', 3, 2);
  else if (principal && principal.hex > 0 && principal.oklch === 0) passo(`migrar as ${principal.hex} cores em hex de \`${safePath(ds.tokens)}\` para oklch com \`vividPalette\` (\`node src/cli.mjs vibrante --vars\`)`, 3, 1);
  else if (tokens.cores.hex > tokens.cores.oklch) passo(`levar as ${tokens.cores.hex} cores em hex do CSS para os tokens em oklch de \`${safePath(ds.tokens)}\` (\`vividPalette\`, \`auditCss\`)`, 2, 2);
  if (!fontes.alguma) passo('adotar uma fonte variável de marca para títulos (next/font ou @fontsource-variable) e a escala display com `displayScale` (`node src/cli.mjs display --hero 168 --vars`)', 3, 1);
  if (!ds.nome) passo('montar os componentes pela stack exuberante (shadcn sobre Base UI) com variantes por `cva` e `buttonElement` (`node src/cli.mjs stack --camadas componentes`)', 2, 2);
  else if (ds.nome !== 'próprio') passo(`re-estilizar os componentes de ${ds.nome} pelos tokens, sem trocar a biblioteca (\`buttonElement\`, \`auditButtonCss\`)`, 1, 2);
  if (s.manifesto && !s.camadas.movimento) passo('instalar a camada de movimento (`node src/cli.mjs stack --camadas movimento`) e aplicar `springEasing` e `scrollRevealCss`', 2, 1);
  if (s.manifesto && !scripts.build) passo('definir `scripts.build` no package.json e passar `--build` ao `evoluir`', 2, 1);
  if (s.manifesto && !scripts.publicar) passo('definir o script de publicação e passar `--publicar` ao `evoluir`', 1, 1);
  if (s.typescript.presente && s.typescript.strict !== true) passo('ligar `strict` no tsconfig (`node src/cli.mjs tsconfig <cenario>`, `tsconfigFor`)', 1, 2);
  if (s.estilo?.pacote === 'tailwindcss' && /^[0-3]\./.test(s.estilo.versao)) passo('migrar o Tailwind 3 para 4 com tokens em `@theme` (`designTokensToTheme`)', 2, 4);
  if (s.manifesto && !s.camadas['3d-e-imersao']) passo('uma cena leve no herói com `canvasTier` e `chooseRenderBackend`, carregada sob demanda', 2, 4);
  const d = m.defasagem?.resumo;
  if (d && (d.major || d.minor || d.patch)) passo(`atualizar a stack em lotes (${d.major} major, ${d.minor + d.patch} patch ou minor): patches e minors num PR, uma major por PR com a nota de migração (\`node src/cli.mjs defasagem --repo <pasta>\`, \`stackDrift\`)`, d.major ? 2 : 1, 2);
  if (c.length < 3) passo('rodar `node src/cli.mjs evoluir <url> --repo <pasta>` para o diagnóstico em onze áreas e as 5 waves', 1, 1);
  if (c.length < 3 && m.tamanho.maiorCss) passo(`auditar o maior CSS: \`node src/cli.mjs auditar-css "${safePath(m.tamanho.maiorCss.arquivo)}"\``, 1, 1);
  return c.sort((a, b) => b.efeito / b.esforco - a.efeito / a.esforco || b.efeito - a.efeito).slice(0, 7).map((x) => x.texto);
}

// ---------- the 40-line summary that enters the wave 1 prompt ----------

function resumir(m) {
  const { stack: s, scripts, rotas, componentes, tokens, fontes, designSystem: ds, tamanho, git } = m;
  const fw = s.framework ? `${s.framework.nome} ${asPath(s.framework.versao)}${s.framework.config ? ` (${s.framework.config})` : ''}` : NE;
  const estilo = s.estilo ? `${s.estilo.nome} ${asPath(s.estilo.versao)}${s.estilo.theme ? ' (@theme)' : ''}` : (tokens.arquivosCss ? 'CSS puro' : NE);
  const ts = s.typescript.presente
    ? `TypeScript${s.typescript.versao ? ` ${asPath(s.typescript.versao)}` : ''}${s.typescript.strict === true ? ' strict' : s.typescript.strict === false ? ' sem strict' : ''}${s.typescript.target ? `, target ${asPath(s.typescript.target)}` : ''}${s.typescript.paths.length ? `, ${s.typescript.paths.length} alias` : ''}`
    : 'sem TypeScript';
  const modulo = s.manifesto ? ` · módulo ${s.type === 'module' ? 'ESM' : 'CommonJS'}${s.engines ? ` · Node ${asPath(s.engines)}` : ''}` : '';
  const camadas = Object.entries(s.camadas).map(([c, p]) => `${c} ${dados(p).join(', ')}`).join('; ');
  const principal = tokens.arquivos.find((a) => a.arquivo === ds.tokens);
  const descTokens = ds.tokens ? `${asPath(ds.tokens)}${principal ? ` (${principal.propriedades} propriedades${principal.temTheme ? ', @theme' : principal.temRoot ? ', :root' : ''}${principal.oklch ? ', oklch' : principal.hex ? ', hex' : ''})` : ds.tokens === tokens.tailwindConfig?.arquivo ? ' (theme.extend)' : ''}` : NE;
  const fontesDesc = [
    fontes.nextFont.length || fontes.nextFontLocal ? `next/font ${[...dados(fontes.nextFont), ...(fontes.nextFontLocal ? ['local'] : [])].join(', ')}` : null,
    fontes.fontsource.length ? `@fontsource ${dados(fontes.fontsource).join(', ')}` : null,
    fontes.fontFace ? `@font-face ${fontes.fontFace}${fontes.familias.length ? ` (${dados(fontes.familias.slice(0, 4)).join(', ')})` : ''}` : null,
    fontes.googleFonts.length ? `Google Fonts ${dados(fontes.googleFonts.slice(0, 4)).join(', ')}` : null,
  ].filter(Boolean);
  const dsDesc = ds.nome
    ? `${ds.nome}${ds.pastaUi ? ` em ${ds.pastaUi} (${ds.componentes} componentes)` : ''}${ds.tokens ? `; tokens em ${asPath(ds.tokens)}` : ''}${ds.sinais.length ? ` · sinais: ${ds.sinais.join(', ')}` : ''}`
    : `${NE}${ds.sinais.length ? ` · sinais soltos: ${ds.sinais.join(', ')}` : ''}`;
  const fatos = [
    `- Projeto: ${asPath(m.nome)} · ${git ? `${asPath(git.branch ?? 'HEAD destacado')}@${asPath(git.sha ?? '?')}` : 'sem git'} · ${tamanho.arquivos} arquivos lidos em ${tamanho.pastas} pastas${tamanho.cortado ? ' (varredura parada: mapa parcial)' : ''}`,
    `- Framework: ${fw} · estilo: ${estilo} · ${ts}${modulo}`,
    `- Bibliotecas por camada da stack exuberante: ${camadas || (s.manifesto ? 'nenhuma instalada' : NE)}${s.outras.length ? ` · outras: ${dados(s.outras).join(', ')}` : ''}`,
    `- Scripts (${scripts.gerenciador}): build ${scripts.build ? `\`${asPath(scripts.build)}\`` : `${NE}${scripts.candidatosBuild.length ? ` (candidatos: ${dados(scripts.candidatosBuild.slice(0, 6)).join(', ')}${scripts.candidatosBuild.length > 6 ? ` e mais ${scripts.candidatosBuild.length - 6}` : ''})` : ''}`} · dev ${scripts.dev ? `\`${asPath(scripts.dev)}\`` : NE} · publicar ${scripts.publicar ? `\`${asPath(scripts.publicar)}\`` : NE}`,
    rotas.total ? `- Rotas: ${rotas.total} (${rotas.tipo} em ${asPath(rotas.pasta)}/): ${dados(rotas.lista.slice(0, 10).map((r) => r.rota)).join(', ')}${rotas.total > 10 ? ` (+${rotas.total - 10})` : ''}` : `- Rotas: ${NE}`,
    componentes.total ? `- Componentes: ${componentes.total} arquivos (${Object.entries(componentes.porExtensao).map(([e, n]) => `${n} ${e}`).join(', ')}) · pastas: ${componentes.pastas.map((p) => `${asPath(p.pasta)} ${p.n}`).join(', ')}` : '- Componentes: nenhum arquivo .tsx, .jsx, .vue, .svelte ou .astro',
    `- Tokens: ${descTokens} · Tailwind config: ${tokens.tailwindConfig ? `${asPath(tokens.tailwindConfig.arquivo)}${tokens.tailwindConfig.extend ? ' (theme.extend)' : ''}` : NE} · DESIGN.md: ${asPath(tokens.designMd ?? NE)} · DTCG: ${tokens.dtcg.length ? dados(tokens.dtcg).join(', ') : NE}`,
    `- Cores no CSS: ${tokens.cores.oklch} oklch, ${tokens.cores.hsl} hsl, ${tokens.cores.hex} hex em ${tokens.arquivosCss} arquivo(s)${tokens.gerados ? ` (${tokens.gerados} gerado(s) fora da conta)` : ''}`,
    `- Fontes: ${fontesDesc.length ? fontesDesc.join(' · ') : `${NE} (só fontes de sistema)`}`,
    `- Design system: ${dsDesc}`,
    `- Maior CSS: ${tamanho.maiorCss ? `${asPath(tamanho.maiorCss.arquivo)} ${tamanho.maiorCss.kb} KB` : NE} · maior JS: ${tamanho.maiorJs ? `${asPath(tamanho.maiorJs.arquivo)} ${tamanho.maiorJs.kb} KB` : NE}`,
  ];
  if (tokens.arquivos.length > 1) fatos.push(`- Outros arquivos com tokens: ${tokens.arquivos.filter((a) => a.arquivo !== ds.tokens).slice(0, 5).map((a) => `${asPath(a.arquivo)} (${a.propriedades})`).join(', ')}`);
  const linhas = [
    ...fatos.slice(0, 14),
    '',
    '## Lacunas',
    ...(m.lacunas.length ? m.lacunas.slice(0, 9).map((x) => `- ${x}`) : ['- nenhuma lacuna de repositório encontrada']),
    '',
    '## Próximos passos recomendados',
    ...m.proximosPassos.slice(0, 7).map((x, i) => `${i + 1}. ${x}`),
  ];
  return linhas.slice(0, LINHAS_RESUMO).join('\n');
}

// Maps the target repository from disk. Options: maxArquivos (the walk stops there; 4000 keeps a
// 5 thousand-file repository under two seconds). Throws only when the folder does not exist.
export function mapRepo(pasta, { maxArquivos = 4000 } = {}) {
  const raiz = resolve(pasta);
  if (!existePasta(raiz)) throw new Error(`Pasta não encontrada: ${pasta}`);
  const inicio = performance.now();
  const { arquivos, cortado, pastas } = walk(raiz, maxArquivos);
  const { pkg, deps } = readPackage(raiz);
  const stack = lerStack(raiz, pkg, deps);
  const scripts = lerScripts(raiz, pkg);
  const rotas = lerRotas(arquivos, stack.framework);
  const componentes = lerComponentes(arquivos);
  const { css, fontes } = lerEstilosEFontes(raiz, arquivos, deps);
  const tokens = lerTokens(raiz, arquivos, css);
  const designSystem = lerDesignSystem(raiz, deps, arquivos, css, tokens);
  tokens.principal = designSystem.tokens;
  if (stack.estilo) stack.estilo.theme = Boolean(tokens.theme);

  let maiorCss = null;
  let maiorJs = null;
  for (const a of arquivos) {
    if (!EXT_CSS.has(a.ext) && !EXT_JS.has(a.ext)) continue;
    try { a.bytes = statSync(join(raiz, a.rel)).size; } catch { continue; }
    if (EXT_CSS.has(a.ext) && (!maiorCss || a.bytes > maiorCss.bytes)) maiorCss = a;
    if (EXT_JS.has(a.ext) && (!maiorJs || a.bytes > maiorJs.bytes)) maiorJs = a;
  }
  const porExtensao = new Map();
  for (const a of arquivos) porExtensao.set(a.ext || '(sem extensão)', (porExtensao.get(a.ext || '(sem extensão)') ?? 0) + 1);
  const tamanho = {
    arquivos: arquivos.length,
    pastas,
    cortado,
    maiorCss: maiorCss && { arquivo: maiorCss.rel, kb: kb(maiorCss.bytes) },
    maiorJs: maiorJs && { arquivo: maiorJs.rel, kb: kb(maiorJs.bytes) },
    porExtensao: [...porExtensao].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([ext, n]) => ({ ext, n })),
  };

  const mapa = {
    pasta: raiz,
    nome: pkg?.name ?? raiz.split(/[\\/]/).filter(Boolean).pop(),
    data: new Date().toISOString(),
    stack, scripts, rotas, componentes, tokens, fontes, designSystem, tamanho,
    defasagem: pkg ? defasagemSegura(deps) : null,
    parcial: cortado,
    git: lerGit(raiz),
  };
  mapa.lacunas = lacunasDoMapa(mapa);
  mapa.proximosPassos = proximosPassosDoMapa(mapa);
  mapa.resumo = resumir(mapa);
  mapa.duracaoMs = Math.round(performance.now() - inicio);
  return mapa;
}

// The file written to the output folder: the summary plus the full route list and the token files.
export function repoMapToMarkdown(m) {
  const linhas = [
    `# Mapa do repositório: ${asPath(m.nome)}`,
    '',
    `Pasta ${asPath(m.pasta)} · lido em ${m.data} em ${m.duracaoMs} ms · só leitura.`,
    '',
    '## Resumo (o que entra no prompt da wave 1)',
    '',
    m.resumo,
    '',
    `## Rotas (${m.rotas.total}${m.rotas.tipo ? `, ${m.rotas.tipo}` : ''})`,
    '',
    ...(m.rotas.lista.length ? m.rotas.lista.map((r) => `- ${asPath(r.rota)} (${asPath(r.arquivo)})`) : [`- ${NE}`]),
    ...(m.rotas.total > m.rotas.lista.length ? [`- (+${m.rotas.total - m.rotas.lista.length} rotas além das 60 listadas)`] : []),
    '',
    '## Pastas de componentes',
    '',
    '| Pasta | Componentes |',
    '|---|---|',
    ...(m.componentes.pastas.length ? m.componentes.pastas.map((p) => `| ${asPath(p.pasta)} | ${p.n} |`) : [`| ${NE} | 0 |`]),
    '',
    '## Arquivos com tokens',
    '',
    '| Arquivo | Propriedades | :root | @theme | oklch | hsl | hex |',
    '|---|---|---|---|---|---|---|',
    ...(m.tokens.arquivos.length ? m.tokens.arquivos.map((a) => `| ${asPath(a.arquivo)} | ${a.propriedades} | ${a.temRoot ? 'sim' : 'não'} | ${a.temTheme ? 'sim' : 'não'} | ${a.oklch} | ${a.hsl} | ${a.hex} |`) : [`| ${NE} | 0 | não | não | 0 | 0 | 0 |`]),
    '',
  ];
  return linhas.join('\n');
}
