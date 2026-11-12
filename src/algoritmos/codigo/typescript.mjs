// TypeScript as engineering for vivid interfaces (leadlovers2026 TypeScript guide): tsconfig by scenario,
// removed options, run strategy, error codes, migration steps, typed tokens and variants, button state
// machine, agent type loop and pre-deploy checks. Pure functions; everything only suggests, nothing blocks.

const kebab = (s) => String(s).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);
const ident = (s) => {
  if (!/^[A-Za-z_$][\w$]*$/.test(String(s))) throw new Error(`Identificador inválido: ${s}`);
  return String(s);
};

// Versions (chapter "Do 5.x ao 7.0").
export const TS_VERSOES = [
  { versao: '5.4', data: '2024-03-06', trouxe: 'NoInfer, narrowing preservado em closures, module preserve' },
  { versao: '5.5', data: '2024-06-20', trouxe: 'predicados de tipo inferidos, isolatedDeclarations, verificação de regex, ${configDir}' },
  { versao: '5.6', data: '2024-09-09', trouxe: 'aviso de condições sempre verdadeiras, noUncheckedSideEffectImports, noCheck' },
  { versao: '5.7', data: '2024-11-22', trouxe: 'rewriteRelativeImportExtensions, aviso de variável nunca inicializada, es2024' },
  { versao: '5.8', data: '2025-02-28', trouxe: 'erasableSyntaxOnly, module node18, checagem por ramo em return condicional' },
  { versao: '5.9', data: '2025-07-31', trouxe: 'import defer, module node20' },
  { versao: '6.0', data: '23/03/2026', trouxe: 'novos padrões, descontinuações, es2025, imports com #/' },
  { versao: '6.0.3', data: '16/04/2026', trouxe: 'última versão do compilador escrito em JavaScript' },
  { versao: '7.0', data: '08/07/2026', trouxe: 'compilador nativo em Go, com paralelismo (7.0.2 é o latest no npm)' },
  { versao: '7.1 beta', data: '20/10/2026', trouxe: 'nova API, import source, target/lib es2026 (Math.sumPrecise)' },
];

// The fourteen strictness keys. The guide table did not survive the text export; the list below follows
// the guide text (strict family, the five workshop switches, flags the six scenarios use) and the exact
// choice of the fourteen is an estimate of mine.
export const CHAVES_RIGOR = [
  { chave: 'strict', dentroDeStrict: false, frase: 'Liga a família estrita de checagens; é padrão desde o 6.0.' },
  { chave: 'strictNullChecks', dentroDeStrict: true, frase: 'Mantém null e undefined fora dos demais tipos, então a ausência vira tipo.' },
  { chave: 'noImplicitAny', dentroDeStrict: true, frase: 'Recusa parâmetro sem tipo deduzível (TS7006) em vez de aceitar any calado.' },
  { chave: 'useUnknownInCatchVariables', dentroDeStrict: true, frase: 'A variável do catch vira unknown e exige verificação antes do uso.' },
  { chave: 'noUncheckedIndexedAccess', dentroDeStrict: false, frase: 'Acesso por índice em array ou dicionário devolve T | undefined.' },
  { chave: 'exactOptionalPropertyTypes', dentroDeStrict: false, frase: 'Separa chave ausente de chave com valor undefined, útil em payloads.' },
  { chave: 'noImplicitOverride', dentroDeStrict: false, frase: 'Exige a palavra override ao sobrescrever membro herdado.' },
  { chave: 'noPropertyAccessFromIndexSignature', dentroDeStrict: false, frase: 'Chave de assinatura de índice só por colchetes, para deixar a dinâmica visível.' },
  { chave: 'noFallthroughCasesInSwitch', dentroDeStrict: false, frase: 'Aponta case que cai no seguinte sem break nem return.' },
  { chave: 'noImplicitReturns', dentroDeStrict: false, frase: 'Toda rota da função devolve valor, ou nenhuma devolve.' },
  { chave: 'noUncheckedSideEffectImports', dentroDeStrict: false, frase: 'Import só por efeito, como "./tema.css", precisa apontar para arquivo que existe.' },
  { chave: 'verbatimModuleSyntax', dentroDeStrict: false, frase: 'Obriga import type para tipos, e a saída mantém os imports como escritos.' },
  { chave: 'erasableSyntaxOnly', dentroDeStrict: false, frase: 'Marca sintaxe que gera JavaScript (enum, namespace com valor), incompatível com type stripping (TS1294).' },
  { chave: 'isolatedDeclarations', dentroDeStrict: false, frase: 'Exige tipo explícito no que se exporta, para gerar .d.ts em paralelo (tsdown).' },
];

const BASE_STRICT = { strict: true };

const CENARIOS = {
  'vite-react': {
    nome: 'Aplicação Vite + React',
    arquivo: 'tsconfig.vite.json',
    opcoes: {
      target: 'ES2023', lib: ['ES2023', 'DOM', 'DOM.Iterable'], module: 'preserve', moduleResolution: 'bundler', jsx: 'react-jsx',
      allowImportingTsExtensions: true, verbatimModuleSyntax: true, isolatedModules: true, noEmit: true, ...BASE_STRICT,
      noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, skipLibCheck: true,
    },
    include: ['src'],
  },
  next: {
    nome: 'Aplicação Next.js (App Router)',
    arquivo: 'tsconfig.next.json',
    opcoes: {
      target: 'ES2023', lib: ['DOM', 'DOM.Iterable', 'ES2023'], module: 'preserve', moduleResolution: 'bundler', jsx: 'preserve',
      verbatimModuleSyntax: true, isolatedModules: true, noEmit: true, incremental: true, ...BASE_STRICT,
      noUncheckedIndexedAccess: true, skipLibCheck: true, paths: { '@/*': ['./src/*'] }, plugins: [{ name: 'next' }],
    },
    include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'],
    exclude: ['node_modules'],
  },
  node: {
    nome: 'API Node.js com type stripping (sem build)',
    arquivo: 'tsconfig.node.json',
    opcoes: {
      target: 'ES2024', lib: ['ES2024'], module: 'nodenext', moduleResolution: 'nodenext', allowImportingTsExtensions: true,
      erasableSyntaxOnly: true, verbatimModuleSyntax: true, noEmit: true, ...BASE_STRICT, noUncheckedIndexedAccess: true,
      exactOptionalPropertyTypes: true, skipLibCheck: true,
      // The guide's Node example lists @types/node explicitly because types defaults to [] in 6.0.
      types: ['node'],
    },
    include: ['src'],
  },
  biblioteca: {
    nome: 'Biblioteca publicada no npm (isolatedDeclarations e tsdown)',
    arquivo: 'tsconfig.biblioteca.json',
    opcoes: {
      target: 'ES2023', lib: ['ES2023'], module: 'nodenext', moduleResolution: 'nodenext', rewriteRelativeImportExtensions: true,
      declaration: true, declarationMap: true, isolatedDeclarations: true, erasableSyntaxOnly: true, verbatimModuleSyntax: true,
      ...BASE_STRICT, noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, skipLibCheck: true, outDir: './dist', rootDir: './src',
    },
    include: ['src'],
  },
  monorepo: {
    nome: 'Monorepo com Project References (pacote)',
    arquivo: 'tsconfig.pacote.json',
    opcoes: {
      target: 'ES2023', lib: ['ES2023'], module: 'nodenext', moduleResolution: 'nodenext', rewriteRelativeImportExtensions: true,
      composite: true, declaration: true, declarationMap: true, isolatedDeclarations: true, verbatimModuleSyntax: true,
      ...BASE_STRICT, noUncheckedIndexedAccess: true, skipLibCheck: true, outDir: './dist', rootDir: './src',
    },
    include: ['src'],
    references: [{ path: '../core' }, { path: '../shared-utils' }],
  },
  script: {
    nome: 'Script Bun ou Deno',
    arquivo: 'tsconfig.script.json',
    opcoes: {
      target: 'ESNext', lib: ['ESNext', 'DOM', 'DOM.Iterable'], module: 'preserve', moduleResolution: 'bundler',
      allowImportingTsExtensions: true, verbatimModuleSyntax: true, noEmit: true, ...BASE_STRICT, noUncheckedIndexedAccess: true, skipLibCheck: true,
    },
    include: ['**/*.ts'],
  },
};

const ALIAS_CENARIO = { vite: 'vite-react', react: 'vite-react', 'next.js': 'next', nextjs: 'next', 'node-sem-build': 'node', biblioteca: 'biblioteca', lib: 'biblioteca', pacote: 'monorepo', bun: 'script', deno: 'script', cli: 'script' };

const FRASES_OPCAO = {
  target: 'Nível de sintaxe JavaScript que sai; es2025 é o padrão do 6.0.',
  lib: 'Declarações de API disponíveis (ECMAScript, mais DOM quando há navegador).',
  module: 'Formato de módulo; preserve deixa o bundler ou runtime decidir, nodenext segue as regras do Node.',
  moduleResolution: 'Como os imports são resolvidos; bundler imita o empacotador, nodenext imita o Node.',
  jsx: 'Como o JSX sai; react-jsx usa o runtime automático, preserve deixa para o SWC do Next.',
  allowImportingTsExtensions: 'Permite import "./arquivo.ts" com a extensão explícita.',
  verbatimModuleSyntax: 'Obriga import type e mantém os imports como escritos.',
  isolatedModules: 'Garante que cada arquivo possa ser transpilado sozinho (esbuild, SWC).',
  noEmit: 'O tsc só confere; quem gera o JavaScript é outra ferramenta.',
  strict: 'Liga a família estrita de checagens.',
  noUncheckedIndexedAccess: 'Acesso por índice devolve T | undefined.',
  exactOptionalPropertyTypes: 'Chave ausente é diferente de chave com undefined.',
  skipLibCheck: 'Pula a checagem dos .d.ts de node_modules para acelerar.',
  incremental: 'Guarda cache de checagem em disco.',
  paths: 'Atalhos de import relativos ao tsconfig (sem baseUrl, removido no 7.0).',
  plugins: 'Plugin de linguagem do editor (Next valida rotas e Server Actions).',
  erasableSyntaxOnly: 'Aponta sintaxe que o Node não consegue apagar (TS1294).',
  rewriteRelativeImportExtensions: 'Reescreve imports .ts para .js quando o tsc emite.',
  declaration: 'Gera os arquivos .d.ts para quem consome a biblioteca.',
  declarationMap: 'Mapas dos .d.ts: "ir para a definição" chega ao código-fonte.',
  isolatedDeclarations: 'Exige tipos explícitos no que se exporta, liberando .d.ts em paralelo.',
  composite: 'Habilita Project References e o build incremental entre pacotes.',
  outDir: 'Pasta de saída; substitui o outFile removido.',
  rootDir: 'Raiz do código-fonte (no 6.0 o padrão é a pasta do tsconfig).',
  types: 'Pacotes @types incluídos; no 6.0 o padrão é [] e cada um entra por nome.',
  allowJs: 'O compilador também lê arquivos .js (migração).',
  checkJs: 'Confere tipos dentro de .js; ligue depois, arquivo a arquivo.',
  ignoreDeprecations: 'Silencia os avisos do 6.0 por um tempo; tire antes de ir ao 7.0.',
  noImplicitOverride: 'Exige override ao sobrescrever membro herdado.',
  noPropertyAccessFromIndexSignature: 'Chave dinâmica só por colchetes.',
  noFallthroughCasesInSwitch: 'Case que cai no seguinte vira aviso.',
  noImplicitReturns: 'Toda rota da função devolve valor.',
};

// tsconfig by scenario (chapter 3325). opcoes: { rigor: [extra keys], temJs, ignoreDeprecations, types }.
export function tsconfigFor(cenario, { rigor = [], temJs = false, ignoreDeprecations = false, types } = {}) {
  const chave = ALIAS_CENARIO[String(cenario).toLowerCase()] ?? String(cenario).toLowerCase();
  const base = CENARIOS[chave];
  if (!base) throw new Error(`Cenário desconhecido: ${cenario}. Use: ${Object.keys(CENARIOS).join(', ')}`);
  const compilerOptions = { ...base.opcoes };
  const conhecidas = new Set(CHAVES_RIGOR.map((c) => c.chave));
  for (const r of rigor) {
    if (!conhecidas.has(r)) throw new Error(`Chave de rigor desconhecida: ${r}`);
    if (r !== 'strictNullChecks' && r !== 'noImplicitAny' && r !== 'useUnknownInCatchVariables') compilerOptions[r] = true;
  }
  if (temJs) { compilerOptions.allowJs = true; compilerOptions.checkJs = false; }
  if (types) compilerOptions.types = types;
  if (ignoreDeprecations) compilerOptions.ignoreDeprecations = '6.0';
  const tsconfig = { compilerOptions, include: [...base.include] };
  if (base.exclude) tsconfig.exclude = [...base.exclude];
  if (base.references) tsconfig.references = base.references.map((r) => ({ ...r }));
  const explicacoes = {};
  for (const k of Object.keys(compilerOptions)) explicacoes[k] = FRASES_OPCAO[k] ?? '';
  return {
    cenario: chave,
    nome: base.nome,
    arquivo: base.arquivo,
    tsconfig,
    compilerOptions,
    explicacoes,
    rigor: CHAVES_RIGOR.map((c) => ({ chave: c.chave, frase: c.frase, ligada: c.dentroDeStrict ? !!compilerOptions.strict : !!compilerOptions[c.chave] })),
    removidasNoSeven: deprecatedOptions(tsconfig).achados.map((a) => a.opcao),
  };
}

// Options deprecated in 6.0 and removed in 7.0 (chapter 270), with the replacement the guide gives.
export function deprecatedOptions(tsconfig) {
  const cfg = typeof tsconfig === 'string' ? JSON.parse(tsconfig) : tsconfig ?? {};
  const o = cfg.compilerOptions ?? cfg;
  const lower = (v) => String(v ?? '').toLowerCase();
  const achados = [];
  const add = (opcao, valor, troca) => achados.push({ opcao, valor, desde: '6.0', removida: '7.0', troca });
  if (lower(o.target) === 'es5') add('target', o.target, '"target": "es2025" (padrão do 6.0)');
  if (o.downlevelIteration !== undefined) add('downlevelIteration', o.downlevelIteration, 'apagar a opção; com target moderno ela não tem função');
  if (['node', 'node10', 'classic'].includes(lower(o.moduleResolution))) add('moduleResolution', o.moduleResolution, '"bundler" (Vite, Next) ou "nodenext" (Node direto)');
  if (['amd', 'umd', 'system', 'none'].includes(lower(o.module))) add('module', o.module, '"esnext" (com bundler) ou "nodenext" (Node)');
  if (o.baseUrl !== undefined) add('baseUrl', o.baseUrl, 'paths relativos ao tsconfig, ou imports com #/ no package.json');
  if (o.outFile !== undefined) add('outFile', o.outFile, '"outDir": "dist"; quem junta os arquivos é o bundler');
  if (o.alwaysStrict === false) add('alwaysStrict', false, 'apagar; o modo estrito é padrão');
  const sugestoes = [];
  if (o.ignoreDeprecations !== undefined) sugestoes.push('ignoreDeprecations só serve de transição: limpe os avisos e remova antes de instalar o TypeScript 7');
  if (o.types === undefined) sugestoes.push('types é [] no 6.0: liste "node" e os demais pacotes @types usados');
  return { ok: !achados.length, achados, sugestoes };
}

const BLOQUEIOS_NODE = {
  enum: 'enum gera código: troque por objeto as const e tipo derivado com keyof typeof',
  namespace: 'namespace com valor gera código: troque por módulo comum (export de arquivo)',
  'parameter-property': 'propriedade no construtor gera atribuição: declare o campo na classe e atribua no construtor',
  'import-equals': 'import x = require() é sintaxe de CommonJS: use import ESM',
  decorator: 'decorator legado: o V8 ainda não executa; transpile esse arquivo com tsc, tsx ou bundler',
  tsx: 'o Node não executa .tsx: use tsx, Vite ou Bun',
};

// Run strategy (chapter 409 and workshop 5509): node file.ts when only erasable syntax is used.
export function runStrategy({ alvo = 'node', usaEnum = false, usaNamespaceComValor = false, usaParameterProperties = false, usaImportEquals = false, usaDecorators = false, usaTsx = false, usaPathsDoTsconfig = false, versaoNode = 26 } = {}) {
  const bloqueios = [];
  if (usaEnum) bloqueios.push('enum');
  if (usaNamespaceComValor) bloqueios.push('namespace');
  if (usaParameterProperties) bloqueios.push('parameter-property');
  if (usaImportEquals) bloqueios.push('import-equals');
  if (usaDecorators) bloqueios.push('decorator');
  if (usaTsx) bloqueios.push('tsx');
  const trocas = bloqueios.map((b) => BLOQUEIOS_NODE[b]);
  const checagem = 'tsc --noEmit';
  const alvoN = String(alvo).toLowerCase();
  if (alvoN === 'vite' || alvoN === 'next') return { executor: alvoN, comando: alvoN === 'vite' ? 'vite' : 'next dev', semBuild: false, bloqueios: [], trocas: [], checagem, notas: ['a ferramenta transforma o código; mantenha uma etapa explícita de tsc --noEmit na publicação'] };
  if (alvoN === 'deno') return { executor: 'deno', comando: 'deno run app.ts', semBuild: true, bloqueios: [], trocas: [], checagem: 'deno check app.ts', notas: ['aceita enum e .tsx (JSX com configuração)'] };
  if (alvoN === 'bun') return { executor: 'bun', comando: 'bun run app.ts', semBuild: true, bloqueios: [], trocas: [], checagem, notas: ['aceita enum e .tsx; não confere tipos'] };
  if (alvoN === 'tsx') return { executor: 'tsx', comando: 'npx tsx app.ts', semBuild: true, bloqueios: [], trocas: [], checagem, notas: ['apoiado no esbuild; aceita enum e .tsx; não confere tipos'] };
  const notas = ['o Node não lê o tsconfig.json nem confere tipos', 'imports relativos com extensão .ts e import type para tipos'];
  if (usaPathsDoTsconfig) notas.push('o alias @/ do paths não resolve no Node: use imports do package.json (#/)');
  if (versaoNode < 22.18) notas.push('sem flag só a partir do Node 22.18; abaixo disso use tsx');
  if (!bloqueios.length && versaoNode >= 22.18) return { executor: 'node', comando: 'node app.ts', semBuild: true, bloqueios, trocas, checagem, notas: [...notas, 'ligue erasableSyntaxOnly e verbatimModuleSyntax para o editor avisar antes'] };
  return { executor: 'tsx', comando: 'npx tsx app.ts', semBuild: true, bloqueios, trocas, checagem, notas: [...notas, 'alternativa: reescrever só o necessário e voltar ao node app.ts'] };
}

// Erasable syntax scan by text patterns (workshop 5509); the real verdict is TS1294 from the compiler.
export function erasableSyntaxCheck(fonte) {
  const texto = String(fonte);
  // Blank out comments but keep newlines so line numbers stay true.
  const limpo = texto.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:\\])\/\/[^\n]*/g, (m, p) => p + ' '.repeat(m.length - p.length));
  const linhaDe = (i) => limpo.slice(0, i).split('\n').length;
  const achados = [];
  const add = (tipo, indice, trecho) => achados.push({ linha: linhaDe(indice), tipo, trecho: trecho.trim().slice(0, 80), troca: BLOQUEIOS_NODE[tipo] });
  for (const m of limpo.matchAll(/^[ \t]*(?:export\s+)?(?:declare\s+)?(?:const\s+)?enum\s+\w+/gm)) add('enum', m.index, m[0]);
  for (const m of limpo.matchAll(/^[ \t]*(?:export\s+)?(?:declare\s+)?(?:namespace|module)\s+[\w.]+\s*\{/gm)) {
    if (/\bdeclare\b/.test(m[0])) continue;
    let prof = 1;
    let i = m.index + m[0].length;
    const ini = i;
    while (i < limpo.length && prof > 0) { if (limpo[i] === '{') prof++; else if (limpo[i] === '}') prof--; i++; }
    if (/\b(?:const|let|var|function|class|enum)\b/.test(limpo.slice(ini, i))) add('namespace', m.index, m[0]);
  }
  for (const m of limpo.matchAll(/constructor\s*\(([^)]*)\)/g)) {
    if (/(?:^|,)\s*(?:public|private|protected|readonly)\s+(?:readonly\s+)?\w+/.test(m[1])) add('parameter-property', m.index, m[0]);
  }
  for (const m of limpo.matchAll(/^[ \t]*(?:export\s+)?import\s+\w+\s*=\s*[\w.]+/gm)) add('import-equals', m.index, m[0]);
  for (const m of limpo.matchAll(/^[ \t]*@[A-Za-z_]\w*(?:\.\w+)*(?:\(|\s*$)/gm)) add('decorator', m.index, m[0]);
  const atencao = [];
  for (const m of limpo.matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]*)['"]/g)) {
    if (!/\.(?:ts|js|mjs|cjs|json)$/.test(m[1])) atencao.push({ linha: linhaDe(m.index), trecho: m[1], troca: 'import relativo sem extensão: o Node exige .ts (ERR_MODULE_NOT_FOUND)' });
  }
  achados.sort((a, b) => a.linha - b.linha);
  return { ok: !achados.length, rodaComNode: !achados.length, achados, atencao };
}

// Error codes of chapter 5188 (plus TS2578 from chapter 5042): cause and fix in pt-BR.
export const TS_ERROS = {
  TS2322: { mensagem: "Type 'string' is not assignable to type 'number'", causa: 'O valor atribuído tem tipo incompatível com o declarado, como texto onde se espera número.', correcao: 'Use um valor do tipo declarado; se o dado vem de fora, valide e converta na borda.' },
  TS2345: { mensagem: "Argument of type 'string' is not assignable to parameter of type 'number'", causa: 'O argumento passado na chamada tem tipo diferente do parâmetro da função.', correcao: 'Passe o tipo que a função exige ou converta antes da chamada.' },
  TS2339: { mensagem: "Property 'x' does not exist on type '...'", causa: 'A propriedade acessada não existe no tipo que o compilador conhece.', correcao: 'Inclua o campo no tipo ou no objeto; confira o nome (erro de digitação é o caso mais comum).' },
  TS2304: { mensagem: "Cannot find name 'x'", causa: 'O identificador não foi declarado no escopo.', correcao: 'Declare ou importe o nome; confira lib e types no tsconfig (no 6.0 os @types não entram sozinhos).' },
  TS2307: { mensagem: "Cannot find module 'x' or its corresponding type declarations", causa: 'O compilador não achou o módulo ou as declarações de tipos dele.', correcao: 'Confira nome, instalação e caminho; instale @types/pacote; revise moduleResolution e paths.' },
  TS7006: { mensagem: "Parameter 'x' implicitly has an 'any' type", causa: 'O parâmetro ficou com any implícito porque o tipo não pôde ser deduzido.', correcao: 'Declare o tipo do parâmetro; para dado desconhecido use unknown.' },
  TS2532: { mensagem: "Object is possibly 'undefined'", causa: 'Acesso a objeto que pode ser undefined, como resultado de busca sem item.', correcao: 'Use ?. para acessar e ?? para o padrão, ou trate o caso ausente antes.' },
  TS18048: { mensagem: "'x' is possibly 'undefined'", causa: 'O nome indicado pode conter undefined e o acesso precisa tratar essa ausência.', correcao: 'Trate o parâmetro opcional com ?., ?? ou uma checagem antes de acessar.' },
  TS2769: { mensagem: 'No overload matches this call', causa: 'Nenhuma sobrecarga da função aceita os argumentos fornecidos.', correcao: 'Use uma das assinaturas declaradas; leia a mensagem de cada sobrecarga para ver qual ficou mais perto.' },
  TS2741: { mensagem: "Property 'x' is missing in type '{}' but required in type 'T'", causa: 'O objeto está sem uma propriedade obrigatória do tipo esperado.', correcao: 'Forneça o campo obrigatório ou torne-o opcional no tipo, se fizer sentido.' },
  TS7053: { mensagem: "Element implicitly has an 'any' type because expression of type 'string' can't be used to index type", causa: 'Chave declarada como string indexa um objeto que só aceita campos conhecidos.', correcao: 'Tipe a chave como keyof typeof objeto, ou use Record<string, T> quando o dicionário for aberto.' },
  TS2353: { mensagem: "Object literal may only specify known properties, and 'x' does not exist in type 'T'", causa: 'Objeto literal com campo extra que o tipo de destino não declara.', correcao: 'Envie só os campos previstos ou acrescente o campo ao tipo.' },
  TS2589: { mensagem: 'Type instantiation is excessively deep and possibly infinite', causa: 'Tipo recursivo passou do limite de trabalho do compilador, geralmente sem condição de parada.', correcao: 'Dê uma condição de parada à recursão ou troque por um tipo sem repetição, como T[].' },
  TS1294: { mensagem: "This syntax is not allowed when 'erasableSyntaxOnly' is enabled", causa: 'Sintaxe que gera JavaScript (enum, namespace com valor, parameter property) com erasableSyntaxOnly ligado.', correcao: 'Use objeto as const com tipo derivado, módulo comum, ou campo declarado na classe.' },
  TS2578: { mensagem: "Unused '@ts-expect-error' directive", causa: 'A linha de baixo parou de dar erro, então a diretiva sobrou.', correcao: 'Remova o @ts-expect-error: a pendência se resolveu.' },
};

// Accepts "TS2322", "2322" or a full tsc output line.
export function tsErrorFix(codigo) {
  const m = String(codigo).match(/(?:TS)?(\d{3,5})/i);
  const chave = m ? `TS${m[1]}` : String(codigo);
  const e = TS_ERROS[chave];
  if (!e) return { codigo: chave, conhecido: false, correcao: 'Código fora do catálogo: leia a linha indicada, compare o valor recebido com o tipo esperado e corrija a causa em vez de silenciar.' };
  return { codigo: chave, conhecido: true, ...e };
}

// Seven migration steps (chapter 5042).
export const PASSOS_MIGRACAO = [
  { passo: 1, chave: 'tsconfigAceitaJs', titulo: 'tsconfig que aceita o que já existe', acao: 'allowJs ligado, checkJs desligado e strict false explícito (o padrão virou true no 6.0), noEmit, types ["node"]', ganho: 'Projeto compila sem tocar em código' },
  { passo: 2, chave: 'tscNoCi', titulo: 'tsc no CI desde o primeiro dia', acao: 'npx tsc --noEmit na integração contínua', ganho: 'Arquivos .ts novos já nascem verificados' },
  { passo: 3, chave: 'tsCheckCriticos', titulo: '@ts-check e JSDoc nos arquivos críticos', acao: '// @ts-check no topo, com @param, @typedef e @import', ganho: 'Tipos nos pontos críticos, ainda em .js' },
  { passo: 4, chave: 'pastasRenomeadas', titulo: 'Renomear por pasta e conter os erros', acao: 'uma pasta .js para .ts por PR; erro que não couber recebe @ts-expect-error com explicação', ganho: 'Pastas inteiras em TypeScript' },
  { passo: 5, chave: 'strictPorPasta', titulo: 'strict por pasta', acao: 'tsconfig da pasta estende a raiz e liga strict; o CI roda os dois projetos', ganho: 'Checagem rígida onde já dá' },
  { passo: 6, chave: 'contadorDiretivas', titulo: 'Caçar os @ts-expect-error com contagem no CI', acao: 'arquivo com o teto; o número só desce', ganho: 'Pendências que só diminuem' },
  { passo: 7, chave: 'allowJsFechado', titulo: 'Fechar a porta com allowJs falso', acao: 'raiz com allowJs false e strict true; tsconfigs de pasta podem sumir', ganho: 'Projeto inteiro em TypeScript estrito' },
];

// estadoAtual: { tsconfigAceitaJs, tscNoCi, ... } as booleans, or { concluidos: [1, 2] }.
export function migrationPlan(estadoAtual = {}) {
  const lista = Array.isArray(estadoAtual.concluidos) ? new Set(estadoAtual.concluidos) : null;
  const feito = (p) => (lista ? lista.has(p.passo) : !!estadoAtual[p.chave]);
  const concluidos = PASSOS_MIGRACAO.filter(feito).map((p) => p.passo);
  const faltam = PASSOS_MIGRACAO.filter((p) => !feito(p));
  return { total: PASSOS_MIGRACAO.length, concluidos, faltam, proximo: faltam[0] ?? null, completo: !faltam.length };
}

// Typed tokens (bridge to designTokensToTheme / vividPalette): const as const + satisfies, plus
// template literal types for the CSS variables. Accepts { colors, typography, rounded, spacing } or a
// vividPalette result (primaria, acentos, neutros, superficie).
export function tokensToTypes(tokens, { nome = 'tokens' } = {}) {
  let t = tokens ?? {};
  if (t.primaria && t.neutros) {
    const colors = {};
    for (const [p, c] of Object.entries(t.primaria)) colors[`primaria-${p}`] = c.css;
    (t.acentos ?? []).forEach((c, i) => { colors[`acento-${i + 1}`] = c.css; });
    for (const [p, c] of Object.entries(t.neutros)) colors[`neutro-${p}`] = c.css;
    if (t.superficie) colors.superficie = t.superficie.css;
    t = { colors };
  }
  const id = ident(nome);
  const grupos = [
    ['colors', 'Color', 'color'],
    ['rounded', 'Radius', 'radius'],
    ['spacing', 'Spacing', 'spacing'],
    ['typography', 'Text', 'text'],
  ];
  const corpo = [];
  const tipos = [];
  for (const [g, Tipo, prefixo] of grupos) {
    const entradas = Object.entries(t[g] ?? {});
    if (!entradas.length) continue;
    corpo.push(`  ${g}: ${JSON.stringify(Object.fromEntries(entradas), null, 2).replace(/\n/g, '\n  ')},`);
    const nomes = [...new Set(entradas.map(([k]) => kebab(k)))];
    tipos.push(`export type ${Tipo}Name = ${nomes.map((n) => JSON.stringify(n)).join(' | ')};`);
    tipos.push(`export type ${Tipo}Var = \`--${prefixo}-\${${Tipo}Name}\`;`);
    tipos.push(`export function ${prefixo}Var<N extends ${Tipo}Name>(nome: N): \`var(--${prefixo}-\${N})\` {\n  return \`var(--${prefixo}-\${nome})\`;\n}`);
  }
  if (!corpo.length) return '// Sem tokens para tipar.\n';
  return [
    '// Generated from design tokens: edit the tokens, not this file.',
    'export type TokenTree = {',
    '  [grupo: string]: { [nome: string]: string | { [propriedade: string]: string | number } };',
    '};',
    '',
    `export const ${id} = {`,
    ...corpo,
    '} as const satisfies TokenTree;',
    '',
    ...tipos.flatMap((l) => [l]),
    '',
  ].join('\n').replace(/\n\n\n+/g, '\n\n');
}

// Discriminated variant props for a component (guide chapter 3975 and workshop 5680). Default: the
// button, with the hierarchy and sizes of layout/botoes.mjs and the four send states.
export function variantPropsType(componente = {}) {
  const c = {
    nome: 'Botao',
    variantes: {
      variante: ['primario', 'secundario', 'terciario', 'perigo', 'fantasma', 'link', 'icone', 'flutuante'],
      tamanho: ['compacto', 'pequeno', 'padrao', 'grande', 'heroi'],
    },
    estados: { ocioso: {}, enviando: {}, enviado: { protocolo: 'string' }, erro: { motivo: 'string' } },
    polimorfico: true,
    ...componente,
  };
  const N = ident(c.nome);
  const linhas = ['import type { ComponentProps, ReactNode } from "react";', ''];
  const eixos = Object.entries(c.variantes);
  for (const [eixo, valores] of eixos) {
    if (!valores.length) throw new Error(`Eixo sem valores: ${eixo}`);
    linhas.push(`export type ${N}${cap(ident(eixo))} = ${valores.map((v) => JSON.stringify(v)).join(' | ')};`);
  }
  const estados = Object.entries(c.estados ?? {});
  if (estados.length) {
    linhas.push('', `export type ${N}Estado =`);
    for (const [status, campos] of estados) {
      const extras = Object.entries(campos).map(([k, v]) => `; ${ident(k)}: ${v}`).join('');
      linhas.push(`  | { status: ${JSON.stringify(status)}${extras} }`);
    }
    linhas[linhas.length - 1] += ';';
  }
  linhas.push('', `type ${N}Aparencia = {`);
  for (const [eixo] of eixos) linhas.push(`  ${eixo}?: ${N}${cap(eixo)};`);
  linhas.push('  children: ReactNode;', '};', '');
  const estadoProp = estados.length ? ` & { estado?: ${N}Estado }` : '';
  if (c.polimorfico) {
    linhas.push(`export type ${N}Props = ${N}Aparencia${estadoProp} & (`, '  | (ComponentProps<"button"> & { as?: "button" })', '  | (ComponentProps<"a"> & { as: "a"; href: string })', ');');
  } else {
    linhas.push(`export type ${N}Props = ${N}Aparencia${estadoProp} & ComponentProps<"button">;`);
  }
  return `${linhas.join('\n')}\n`;
}

// Send button as a state machine (workshop 5680): four states, one event ignored out of turn. It is
// the typed counterpart of submitMachine in layout/botoes.mjs (which uses the pt-BR visual state names).
export function buttonStateMachine() {
  return {
    inicial: 'ocioso',
    eventos: ['ENVIAR', 'SUCESSO', 'FALHA', 'REINICIAR'],
    transicoes: {
      ocioso: { ENVIAR: 'enviando' },
      enviando: { SUCESSO: 'enviado', FALHA: 'erro' },
      enviado: { REINICIAR: 'ocioso' },
      erro: { ENVIAR: 'enviando', REINICIAR: 'ocioso' },
    },
    dadosPorEstado: { ocioso: [], enviando: [], enviado: ['protocolo'], erro: ['motivo'] },
    declaracao: [
      'type Envio =',
      '  | { status: "ocioso" }',
      '  | { status: "enviando" }',
      '  | { status: "enviado"; protocolo: string }',
      '  | { status: "erro"; motivo: string };',
      '',
      'function exaustivo(x: never): never {',
      '  throw new Error(`Estado não tratado: ${JSON.stringify(x)}`);',
      '}',
    ].join('\n'),
  };
}

// Out-of-turn event returns the same state (sending twice does not send two requests).
export function nextButtonState(estado, evento) {
  const m = buttonStateMachine();
  if (!m.transicoes[estado]) throw new Error(`Estado desconhecido: ${estado}`);
  const proximo = m.transicoes[estado][evento];
  if (!proximo) return { estado, mudou: false, ignorado: true, exige: m.dadosPorEstado[estado] };
  return { estado: proximo, mudou: true, ignorado: false, exige: m.dadosPorEstado[proximo] };
}

// Agent loop (chapter 5792): write, tsc --noEmit, read the error code, fix, repeat up to maxRodadas.
// Plan only; nothing is executed. On TypeScript 7 the command is plain tsc (tsgo was the preview name).
export function agentTypeLoop({ versao = 7, maxRodadas = 5, rodada = 1, saidaTsc, errosAnteriores, lintPorTipos = true, testesDeTipo = false } = {}) {
  const comandos = {
    checar: versao >= 7 ? 'npx tsc --noEmit' : 'node node_modules/typescript-6/bin/tsc --noEmit',
    lint: lintPorTipos ? 'npx oxlint --type-aware' : null,
    testesDeTipo: testesDeTipo ? 'npx vitest run --typecheck' : null,
  };
  const regras = ['rodar npx tsc --noEmit antes de dizer que terminou', 'não usar any nem @ts-ignore para silenciar erro', 'dado externo entra como unknown e passa por esquema'];
  const passos = ['escrever ou editar o código', `rodar ${comandos.checar}`, 'ler o código do erro e a linha indicada', 'corrigir a causa (não silenciar)', 'repetir até a checagem passar'];
  const linhas = typeof saidaTsc === 'string' ? saidaTsc.split('\n') : [];
  const codigos = [...new Set(linhas.flatMap((l) => [...l.matchAll(/error\s+(TS\d{3,5})/g)].map((m) => m[1])))];
  const total = linhas.filter((l) => /error\s+TS\d{3,5}/.test(l)).length;
  const correcoes = codigos.map((c) => tsErrorFix(c));
  let decisao = 'rodar-checagem';
  if (typeof saidaTsc === 'string') {
    if (total === 0) decisao = 'concluido';
    else if (rodada >= maxRodadas) decisao = 'escalar-para-pessoa';
    else if (typeof errosAnteriores === 'number' && total >= errosAnteriores && rodada > 1) decisao = 'mudar-de-abordagem';
    else decisao = 'corrigir';
  }
  return { maxRodadas, rodada, comandos, passos, regras, codigos, totalErros: total, correcoes, decisao, executa: false };
}

// Twelve pre-deploy checks (chapter 5950). Each returns true/false, or undefined when not informed.
const CONFERENCIAS = [
  { n: 1, id: 'tsc-no-ci', texto: 'tsc --noEmit sem erro no CI', sempre: true, ok: (p) => p.tscNoCi },
  { n: 2, id: 'strict', texto: 'strict ligado (padrão do 6.0; confira se ninguém desligou)', sempre: true, ok: (p) => (p.strict === undefined ? undefined : p.strict !== false) },
  { n: 3, id: 'sem-any-novo', texto: 'Nenhum any novo; dado de tipo desconhecido usa unknown', sempre: true, ok: (p) => (p.anyNovos === undefined ? undefined : p.anyNovos === 0 || p.anyNovos === false) },
  { n: 4, id: 'dado-validado-na-borda', texto: 'Dado externo validado na borda por esquema (Zod, Valibot ou ArkType)', sempre: true, ok: (p) => p.dadoExternoValidado },
  { n: 5, id: 'erasable', texto: 'erasableSyntaxOnly ligado se o código roda no Node sem build', cenario: 'node', ok: (p) => p.erasableSyntaxOnly },
  { n: 6, id: 'imports-ts', texto: 'Imports relativos com .ts e import type para tipos (cenário do item 5)', cenario: 'node', ok: (p) => p.importsComExtensaoTs },
  { n: 7, id: 'retorno-explicito', texto: 'Tipos e funções exportados com retorno explícito (isolatedDeclarations cobra)', sempre: true, ok: (p) => p.retornoExplicito },
  { n: 8, id: 'sem-deprecacao-adiada', texto: 'Nenhum aviso de descontinuação adiado sem prazo (baseUrl, outFile e node10 saíram no 7.0)', sempre: true, ok: (p) => (p.deprecacoesAdiadasSemPrazo === undefined ? undefined : !p.deprecacoesAdiadasSemPrazo) },
  { n: 9, id: 'side-effect-imports', texto: 'noUncheckedSideEffectImports ligado (padrão do 6.0)', sempre: true, ok: (p) => (p.noUncheckedSideEffectImports === undefined ? undefined : p.noUncheckedSideEffectImports !== false) },
  { n: 10, id: 'lint-por-tipos', texto: 'Lint por tipos rodando (typescript-eslint ou oxlint --type-aware)', sempre: true, ok: (p) => p.lintPorTipos },
  { n: 11, id: 'testes-de-tipo', texto: 'Testes de tipo nas APIs públicas (Vitest expectTypeOf e --typecheck)', sempre: true, ok: (p) => p.testesDeTipo },
  { n: 12, id: 'attw', texto: 'attw verde se o projeto é uma biblioteca', cenario: 'biblioteca', ok: (p) => p.attw },
];

// projeto.cenario: 'node' | 'biblioteca' | other. Suggestion only; blocks nothing.
export function preDeployChecks(projeto = {}) {
  const cen = ALIAS_CENARIO[String(projeto.cenario ?? '').toLowerCase()] ?? String(projeto.cenario ?? '').toLowerCase();
  const itens = CONFERENCIAS.map((c) => {
    const aplica = c.sempre || c.cenario === cen;
    const v = aplica ? c.ok(projeto) : undefined;
    const estado = !aplica ? 'nao-se-aplica' : v === true ? 'ok' : v === false ? 'falta' : 'nao-informado';
    return { n: c.n, id: c.id, texto: c.texto, aplica, estado };
  });
  const faltam = itens.filter((i) => i.estado === 'falta' || i.estado === 'nao-informado');
  const script = ['npx tsc --noEmit', 'npx oxlint --type-aware', 'npx vitest run --typecheck', ...(cen === 'biblioteca' ? ['npx attw --pack .'] : [])];
  return { total: itens.length, aplicaveis: itens.filter((i) => i.aplica).length, itens, faltam, bloqueia: false, scriptCi: script };
}
