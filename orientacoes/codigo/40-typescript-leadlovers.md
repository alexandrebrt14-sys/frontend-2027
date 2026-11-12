# TypeScript do Leadlovers: tsconfig, tokens e variantes tipados, dados de painel validados e compilador nativo
Fonte: guia TypeScript do leadlovers2026, brasilgeo.ai/leadlovers2026/design/typescript/ (2026).

Complementa `02-stack-e-dependencias.md` (escolha da base e das bibliotecas) e `33-react-leadlovers.md` (componente, estado, dado e movimento em React 19). Aqui entra o TypeScript como ferramenta que mantém a interface exuberante firme à medida que ela cresce: tokens de design com nomes conferidos, variantes de componente que só aceitam combinações existentes, máquina de estados no botão de envio, dados de painel tipados do `fetch` ao gráfico, tsconfig por cenário e o compilador nativo do 7.0. O compilador sugere e o editor mostra; a entrega continua sendo decisão de quem desenha. Os blocos de código prontos ficam em `receitas/codigo/typescript-interface-exuberante.md`.

## Essência

O agente que escreve a interface acerta a estrutura e erra o contrato: inventa nome de variante, passa texto onde o gráfico espera número, esquece que a resposta do servidor pode vir diferente do que o tipo promete. O TypeScript põe esse contrato na frente do olho, no editor, antes de a tela ir ao ar. O guia reduz o assunto a cinco hábitos: tipar a forma dos dados e dos componentes, derivar tipos de um valor só (`as const` e `satisfies`) em vez de repetir listas, validar na borda tudo o que vem de fora, deixar o compilador conferir e outra ferramenta executar, e manter o `tsconfig.json` curto, com um motivo por linha.

Dois fatos de 2026 mudam o ponto de partida. O 6.0 (23/03/2026) virou versão de transição: `strict` já vem ligado, `module` é `esnext`, `target` é `es2025` e `types` é `[]`. O 7.0 (08/07/2026) é o compilador reescrito em Go: o pacote continua `typescript`, o comando continua `tsc`, e o build do VS Code caiu de 125,7 s para 10,6 s (11,9 vezes mais rápido; outros projetos ganharam entre 7,7 e 8,9 vezes). Para uma interface com centenas de componentes tipados, a checagem deixa de ser motivo para pular a conferência.

Glossário de primeira aparição: tipo literal é o tipo que aceita só um valor exato (`"glow"`); união discriminada é um conjunto de formas distintas identificadas por um campo fixo (`kind`); `satisfies` confere um valor contra um tipo sem apagar o que foi escrito de específico; template literal type é um tipo que descreve padrões de texto (`` `--cor-${string}` ``); type stripping é a remoção das anotações de tipo antes da execução, que o Node faz sozinho; borda é o ponto onde o dado entra (resposta de API, JSON, parâmetro de URL); erasable é a sintaxe TypeScript que some sem deixar código JavaScript (anotação, `type`, `interface`, `as const`).

## Regras de construção

### Tipos que viram contrato de interface

1. Derive o tipo do valor, nunca o contrário em duas listas. Paleta, escala de texto, tamanhos e variantes são objetos `as const satisfies Tipo`: o `satisfies` recusa valor fora da forma e o `as const` guarda os literais. `keyof typeof paleta` vira a união de nomes sem digitar de novo. Anotar `const x: Record<string, V>` apaga os nomes e o autocompletar passa a sugerir `string`.
2. Variante de componente é união discriminada, não um saco de props opcionais. `look: { kind: "solid"; tone } | { kind: "glow"; intensity: 1 | 2 | 3 } | { kind: "ghost" }` impede `tone` num `ghost` e `intensity: 5` em qualquer lugar. Dentro do `switch` no `kind`, o compilador estreita o tipo; sem caso para uma variante nova, o `noImplicitReturns` acusa.
3. Nome de variável CSS e de classe nasce de template literal type: `` type CssVar<G extends string, K extends string> = `--${G}-${K}` ``. Quem escreve `"--cor-limao"` onde a paleta só tem `lima` recebe o erro na hora, e o sugerido mais próximo aparece (TS2820).
4. Classe montada por concatenação não existe para o Tailwind (`bg-${cor}-500`). Use mapa estático de strings inteiras tipado por `Record<Chave, string>`; o `satisfies Record<...>` garante uma classe por chave, e adicionar uma chave nova sem classe quebra a compilação.
5. Troque `enum` por objeto `as const` mais tipo derivado de mesmo nome: `const Tom = {...} as const; type Tom = (typeof Tom)[keyof typeof Tom]`. O enum gera código, não roda no type stripping do Node e fica fora do `erasableSyntaxOnly`. O objeto vira o próprio JavaScript e aceita a string pura que chega de um JSON.
6. Parâmetro de tipo com `const` (`function definir<const T extends readonly string[]>(x: T)`) infere literais sem exigir `as const` de quem chama; a restrição precisa ser `readonly`, senão a inferência volta para `string[]`.
7. Tipo de marca (branded) para unidade que não se mistura: `type Px = number & { readonly [marca]: true }` com `declare const marca: unique symbol`. Duração em milissegundos, ângulo em graus e distância em pixels deixam de se trocar por engano. A função de criação (`emPx(n)`) valida o valor e é o único lugar com `as`.
8. `any` desliga a checagem daquele valor e se propaga. Para dado de forma desconhecida use `unknown` e estreite com `typeof`, `in`, `instanceof` ou um esquema. `as Tipo` em dado de fora só instrui o compilador a confiar; não valida nada.
9. `@ts-expect-error` com comentário de motivo, nunca `@ts-ignore`: o primeiro vira erro (TS2578) quando a linha deixa de errar, e a pendência se denuncia. Acompanhe a contagem no CI: o número só desce.

### Máquina de estados e props de componente (React 19)

10. O botão de envio é uma máquina de estados fechada: `ready`, `sending`, `done`, `failed`. Duas formas servem: objetos cujas operações devolvem o próximo estado com tipo próprio (`pronto.enviar(): Enviando`, e `Sucesso` não tem `enviar`), ou união de estados com um reducer em `switch` exaustivo. A primeira dá erro de compilação na transição proibida; a segunda cabe em `useReducer`. Os tipos não impedem duas chamadas na mesma referência antiga: desabilite o botão em `sending` e deixe o servidor tratar repetição.
11. Props que preservam o elemento nativo: `ComponentProps<"button"> & { look?: Look }`. O tipo herda `onClick`, `disabled`, `type` e `ref`. No React 19 o `ref` chega como prop comum e o `forwardRef` sai do código novo. Com `exactOptionalPropertyTypes` ligado, passe `signal === undefined ? {} : { signal }` em vez de `{ signal: undefined }`.
12. Componente polimórfico (`as="a"` ou botão) é união discriminada por `as`: `(Aparencia & ComponentProps<"button"> & { as?: "button" }) | (Aparencia & ComponentProps<"a"> & { as: "a"; href: string })`. Estreite com `if (props.as === "a")` antes de separar as props; `as="a"` com `disabled` vira erro de tipo.
13. Componente genérico de lista ou tabela (`Tabela<T>`) restringe a coluna a `keyof T` e pede `obterChave: (linha: T) => Key`. O `T` é inferido de `linhas`; escrever uma coluna que não existe no registro dá erro. A chave do React vem do id do dado (regra 16 de `33-react-leadlovers.md`).
14. Tipos de evento vêm do DOM: `querySelector<HTMLFormElement>(...)` devolve `T | null` e o genérico é só expectativa; confirme com `instanceof` quando a origem for incerta. `currentTarget` é o elemento do ouvinte, `target` pode ser um descendente. Em `pointermove` de cartão que inclina ao cursor, tipe o evento como `PointerEvent` e a posição em número, e limpe o ouvinte na desmontagem.

### Dados do painel: do fetch ao gráfico

15. O tipo desaparece na compilação; o dado continua chegando. Resposta de API, JSON de arquivo, parâmetro de URL e `localStorage` entram como `unknown`, passam por um esquema e só depois recebem tipo. O esquema é a fonte única: `z.infer<typeof esquema>` (Zod 4), `v.InferOutput` (Valibot) ou o tipo do ArkType. Sem segunda declaração à mão.
16. A escolha do validador é por peso e estilo: Zod 4 (API encadeada, `z.iso.date()`, `z.email()`), Zod Mini e Valibot (funções soltas, melhor para tree shaking), ArkType (sintaxe de tipo em string). Todos seguem o Standard Schema, então a camada de formulário ou de rota aceita qualquer um. Valide uma vez, na borda; dentro do app o tipo já é confiável.
17. `safeParse` devolve união discriminada por `success`. Converta em `{ ok: true; data } | { ok: false; issues }` e mostre os problemas por campo, em vez de lançar exceção genérica. `res.json()` devolve `any` em muitos ambientes: anote `const json: unknown = await res.json()`.
18. Unidade explícita no tipo do KPI (`unit: "count" | "percent" | "brl"`) e valor monetário em centavos inteiros até a formatação; `Intl.NumberFormat("pt-BR")` formata só na saída. Divisão por zero tem regra escrita (mostrar 0), não `NaN`.
19. Série de gráfico é tupla nomeada, `type Ponto = readonly [day: string, value: number]`, e o gráfico recebe `EChartsOption` do pacote. `agruparPor<T, K extends keyof T>(itens, chave): Map<T[K], T[]>` serve a qualquer agrupamento (dia, canal, tema) com a chave conferida. Dias sem dado entram na série antes do gráfico; ordenar texto `AAAA-MM-DD` com `localeCompare` funciona quando todas as datas têm o mesmo formato.
20. Valor de ORM e banco: `InferSelectModel` e `InferInsertModel` (Drizzle) ou o cliente gerado (Prisma 7, `prisma-client` com saída explícita) derivam o tipo do esquema do banco. Isso confere o código na compilação; o dado externo continua pedindo validação em execução. Agregue no banco e transporte só os pontos do gráfico.
21. Fronteira cliente/servidor tipada: tRPC, Hono RPC e oRPC compartilham o tipo da rota com o cliente (`hc<typeof app>(url)`). Útil quando o painel e a API moram no mesmo repositório; fora disso, o esquema de resposta validado na borda (regra 15) cobre o contrato.

### Rodar, conferir e migrar

22. Execução e checagem são etapas separadas. Node (type stripping, estável; Node 26 é a linha LTS), Bun e `tsx` rodam sem conferir tipos; `tsc --noEmit` confere sem gerar arquivos. Vite e Next transpilam para executar e deixam a conferência para o `tsc`.
23. Node puro rejeita `enum`, `namespace` com código, `import x = require()`, parameter properties (`constructor(public x)`) e `.tsx`. Ligue `erasableSyntaxOnly` (TS1294 aponta cada ocorrência), use `import type` e extensão `.ts` nos imports relativos (`allowImportingTsExtensions`). O Node não lê o `tsconfig.json`: ajuste de `paths` não vale na execução.
24. Uma ferramenta por etapa: `tsc` verifica; Vite ou Node transpilam; tsdown empacota biblioteca; Oxlint com `--type-aware` ou typescript-eslint fazem lint por tipos; Biome formata; Vitest com `expectTypeOf` testa tipos; `attw` confere pacote antes de publicar. Ordem no CI: formatação, lint sintático, `tsc --noEmit`, lint por tipos, testes de tipo, testes, build.
25. Migração do 5.x ao 7.0 em cinco passos: suba para o 6.0 com `"ignoreDeprecations": "6.0"`; limpe os avisos um a um; troque para o 7.0; ajuste a CI para o `tsc` nativo; aponte o editor para a versão do projeto. Ferramenta que usa a API programática (alguns linters e geradores, Vue, Svelte, parte do Angular) fica com o 6.0 ao lado por alias: `npm i -D typescript-6@npm:typescript@6`. A API nova chega no 7.1 (beta de 20/10/2026).
26. De JavaScript a `strict` em sete passos, sem parar a entrega: `allowJs` ligado com `strict: false` explícito (o padrão virou `true`); `tsc` no CI desde o primeiro dia; `// @ts-check` e JSDoc nos arquivos críticos; renomear por pasta com `@ts-expect-error` para o que não cabe no PR; `strict` por pasta em tsconfig que estende o da raiz; contagem de diretivas no CI com teto que só desce; `allowJs: false` na raiz.
27. Corrija a causa do erro lendo o código, a linha e a relação entre recebido e esperado. Os códigos mais frequentes estão na tabela de erros mais abaixo.
28. O agente escreve, o compilador confere. Peça ao agente o código e o comando de conferência no mesmo prompt; rode `tsc --noEmit` e devolva o texto exato do erro. Sem `any` novo, sem `as` para calar erro e sem `@ts-ignore`.
29. Extensão exuberante. Use os tipos para liberar ousadia visual sem perder o controle: uma paleta com 6 a 10 cores vibrantes e um tipo `Tom` fechado; uma escala display com passos nomeados (`hero`, `xl`, `lg`, `md`) tipada por `satisfies`; variantes `glow` com intensidade 1 a 3; temas como união de objetos de tokens; tokens que o CSS lê por variável (`--cor-aurora`) e o TypeScript lê pelo objeto, gerados do mesmo arquivo. Mais camadas de efeito e mais variantes custam só uma linha no tipo, e o compilador mostra todo lugar que precisa de caso novo.

## Especificações

### Linha do tempo das versões

| Versão | Data | O que trouxe |
|---|---|---|
| 5.4 | sem data no guia | `NoInfer`, narrowing preservado em closures após a última atribuição, `module preserve` |
| 5.5 | sem data no guia | predicados de tipo inferidos, `isolatedDeclarations`, verificação de sintaxe de regex, `${configDir}`, `@import` em JSDoc |
| 5.6 | sem data no guia | aviso de condição sempre verdadeira, `noUncheckedSideEffectImports`, `noCheck` |
| 5.7 | sem data no guia | `rewriteRelativeImportExtensions`, aviso de variável nunca inicializada, `es2024` |
| 5.8 | sem data no guia | `erasableSyntaxOnly`, `module node18`, checagem por ramo em `return` condicional |
| 5.9 | sem data no guia | `import defer`, `module node20` |
| 6.0 | 23/03/2026 | novos padrões, descontinuações, `es2025`, imports com `#/` |
| 6.0.3 | 16/04/2026 | última versão do compilador escrito em JavaScript (roda no navegador) |
| 7.0 | 08/07/2026 | compilador nativo em Go com paralelismo (7.0.2 é o `latest` no npm) |
| 7.1 beta | 20/10/2026 | API estável nova, `import source`, `target` e `lib` `es2026` (`Math.sumPrecise`) |

### Padrões novos do 6.0

| Opção | Padrão no 6.0 | Efeito prático |
|---|---|---|
| `strict` | ligado | checagens rígidas sem pedir |
| `module` | `esnext` | JavaScript moderno na saída |
| `target` | `es2025` | sem rebaixar sintaxe |
| `types` | `[]` | `@types` não entram sozinhos; liste `"node"` e o que usar |
| `rootDir` | pasta do `tsconfig` | saída previsível |
| `noUncheckedSideEffectImports` | ligado | `import "./tema.css"` que não resolve vira erro |
| `libReplacement` | desligado | sem substituição de `lib` por pacote |

### Removido no 7.0 e a troca

| Saiu (aviso no 6.0, erro no 7.0) | Entra |
|---|---|
| `target: es5` e `downlevelIteration` | `target: es2023` ou superior |
| `moduleResolution: node` (node10) e `classic` | `bundler` (Vite, Next) ou `nodenext` (Node direto) |
| `module` amd, umd, system, none | `esnext`, `preserve` ou `nodenext` |
| `baseUrl` | `paths` relativos ao `tsconfig`, ou imports `#/` no `package.json` |
| `outFile` | `outDir`; quem junta arquivos é o bundler |
| `alwaysStrict: false` | removido; `strict` ligado |
| `module Nome {}` para namespace | `namespace Nome {}` |
| `import ... assert {}` | `import ... with {}` |
| diretiva `no-default-lib` | removida |

Quatro delas aparecem em quase todo projeto antigo: `baseUrl`, `moduleResolution: node`, `target: es5` e `outFile`.

### Seis cenários de tsconfig

| Cenário | `module` / `moduleResolution` | Chaves que o definem |
|---|---|---|
| Vite + React | `preserve` / `bundler` | `jsx: react-jsx`, `allowImportingTsExtensions`, `verbatimModuleSyntax`, `isolatedModules`, `noEmit`, `lib` com `DOM` |
| Next.js 16 (App Router) | `preserve` / `bundler` | `jsx: preserve`, `incremental`, `paths`, `plugins: [{ name: "next" }]`, `include` com `.next/types/**/*.ts` |
| API Node sem build | `nodenext` / `nodenext` | `target: ES2024`, `erasableSyntaxOnly`, `allowImportingTsExtensions`, `verbatimModuleSyntax`, `lib` sem `DOM` |
| Biblioteca no npm | `nodenext` / `nodenext` | `declaration`, `declarationMap`, `isolatedDeclarations`, `rewriteRelativeImportExtensions`, `outDir`, `rootDir` |
| Pacote de monorepo | `nodenext` / `nodenext` | `composite`, `declaration`, `isolatedDeclarations`, `references` para `../core` e afins |
| Script Bun ou Deno | `preserve` / `bundler` | `target: ESNext`, `lib` com `DOM`, `allowImportingTsExtensions`, `noEmit` |

Todos os seis levam `strict`, `noUncheckedIndexedAccess` e `skipLibCheck`; os cenários com payload de JSON ou banco levam também `exactOptionalPropertyTypes`. O cenário Vite + React completo e o de Next estão em `receitas/codigo/typescript-interface-exuberante.md`.

### Catorze chaves de rigor

Projeto novo liga todas; projeto antigo liga uma por vez, das de custo baixo para as de custo alto, e usa a contagem de erros no CI para o número não subir. `strictNullChecks` e `noImplicitAny` já estão dentro de `strict`.

| Chave | O que pega | Custo em projeto existente |
|---|---|---|
| `strictNullChecks` | `null` e `undefined` usados sem teste | alto, conjunto grande de erros |
| `noImplicitAny` | parâmetro sem tipo deduzido (TS7006) | alto |
| `useUnknownInCatchVariables` | `catch (e)` com `e` tratado como `any` | baixo |
| `noUncheckedIndexedAccess` | `lista[i]` e `mapa[chave]` sem tratar `undefined` | médio |
| `exactOptionalPropertyTypes` | chave ausente confundida com chave `undefined` | médio |
| `noImplicitOverride` | método que sobrescreve sem `override` | baixo |
| `noPropertyAccessFromIndexSignature` | `obj.chave` onde só há assinatura de índice | baixo a médio |
| `noFallthroughCasesInSwitch` | `case` que cai no seguinte sem `break` | baixo |
| `noImplicitReturns` | caminho de função sem `return` | baixo |
| `verbatimModuleSyntax` | import de tipo sem `import type` | baixo, mecânico |
| `isolatedModules` | construção que o transpilador de um arquivo não resolve | baixo |
| `erasableSyntaxOnly` | `enum`, `namespace` com código, parameter properties | baixo a médio |
| `isolatedDeclarations` | export sem tipo explícito (biblioteca e monorepo) | médio |
| `noUncheckedSideEffectImports` | import de efeito colateral que não resolve | baixo (já vem ligado no 6.0) |

### Como rodar TypeScript

| Executor | Comando | Confere tipos? | Aceita `enum`? | Aceita `.tsx`? |
|---|---|---|---|---|
| Node.js | `node app.ts` | não | não | não |
| Deno | `deno run app.ts` (`deno check` confere) | não | sim | sim, com configuração de JSX |
| Bun | `bun run app.ts` | não | sim | sim |
| Node via tsx | `npx tsx app.ts` | não | sim | sim |
| Vite ou Next | `vite`, `next dev` | não | sim | sim |
| `tsc` ou `tsgo` | `tsc --noEmit` | sim, só confere | sim | sim |

Regra: quem executa não confere, e quem confere não executa. O nome `tsgo` e o pacote `@typescript/native-preview` eram da fase de prévia; no 7.0 o pacote é `typescript` e o comando é `tsc`. O 7 não roda no navegador: os playgrounds usam o 6.0.3.

### Ferramentas em volta do tsc

| Etapa | Ferramenta | Quando |
|---|---|---|
| Checar tipos | `tsc --noEmit` (7.0.2) | padrão para todo projeto |
| Checar tipos | `tsc` 6.0 ao lado, por alias | ferramenta que depende da API ou de plugin de linguagem |
| Transpilar | Node (type stripping) | scripts e serviços sem `.tsx`, `enum` ou parameter properties |
| Transpilar | Vite | front com `.tsx`, servidor de desenvolvimento e recarga rápida |
| Empacotar biblioteca | tsdown 0.23 | JavaScript e `.d.ts` gerados juntos |
| Lint | Oxlint 1.93 `--type-aware` | lint por tipos rápido (precisa de `oxlint-tsgolint`) |
| Lint | typescript-eslint 8.72 | regras sob medida; depende da API do compilador |
| Lint e formato | Biome 2.6 (`biome lint`, `biome format`, `biome ci`) | uma ferramenta só, sem regras por tipos |
| Testar tipos | Vitest 5.1 (`expectTypeOf`, `--typecheck`) | API pública devolve os tipos prometidos |
| Publicar | `attw --pack .` (0.18) e JSR | tipos resolvem em ESM, CommonJS e bundlers |

### Códigos de erro mais comuns

| Código | Mensagem curta | Causa típica na interface | Correção |
|---|---|---|---|
| TS2322 | `Type 'string' is not assignable to type 'number'` | texto no campo numérico de um KPI | converta ou valide na borda; o tipo está certo |
| TS2345 | `Argument of type 'string' is not assignable to parameter...` | `formatar("120")` onde se espera `number` | passe o tipo pedido |
| TS2339 | `Property 'x' does not exist on type` | campo que o tipo não declara, ou estado errado da máquina | declare o campo ou estreite a união (`sucesso.enviar()` não existe) |
| TS2304 | `Cannot find name` | variável fora do escopo ou sem import | declare ou importe |
| TS2307 | `Cannot find module` | pacote não instalado, `types` vazio, `paths` quebrado | confira nome, instalação e `types` (o 6.0 não carrega `@types` sozinho) |
| TS7006 | `Parameter implicitly has an 'any' type` | callback sem tipo | anote a entrada |
| TS2532 / TS18048 | `Object is possibly 'undefined'` | `buscar().label`, `ref.current` | `?.` e `??`, ou guarda com `if` |
| TS2769 | `No overload matches this call` | prop de variante fora das opções | use uma das assinaturas listadas |
| TS2741 | `Property is missing in type` | `look={{ kind: "glow" }}` sem `intensity` | informe o campo obrigatório |
| TS7053 | `Element implicitly has an 'any' type` (índice) | `tokens[nome]` com `nome: string` | `keyof typeof tokens` |
| TS2353 | `Object literal may only specify known properties` | chave extra em literal de props | remova ou declare |
| TS2589 | `Type instantiation is excessively deep` | tipo recursivo sem parada | simplifique o tipo ou limite a profundidade |
| TS1294 | `This syntax is not allowed when 'erasableSyntaxOnly'` | `enum`, parameter property | objeto `as const` ou propriedade declarada |
| TS2578 | `Unused '@ts-expect-error' directive` | a linha deixou de errar | apague a diretiva |
| TS2820 | `Type is not assignable... Did you mean` | nome fora do template literal type | use o nome sugerido |

### Sete passos de JavaScript a strict

| Passo | Mudança | O que a equipe ganha |
|---|---|---|
| 1 | `allowJs` ligado; `checkJs` e `strict` desligados (explícitos) | projeto compila sem tocar em código |
| 2 | `tsc` no CI | todo `.ts` novo já nasce verificado |
| 3 | `// @ts-check` e JSDoc (`@param`, `@typedef`, `@import`) | tipos nos pontos críticos, ainda em `.js` |
| 4 | renomear por pasta; `@ts-expect-error` com motivo | pastas inteiras em TypeScript |
| 5 | `tsconfig` de pasta que estende a raiz e liga `strict` | checagem rígida onde já dá |
| 6 | contagem de `@ts-expect-error` no CI (arquivo de teto) | pendências que só diminuem |
| 7 | `allowJs: false` e `strict: true` na raiz | projeto inteiro em TypeScript estrito |

### Doze conferências antes do deploy

| Nº | Conferência |
|---|---|
| 1 | `tsc --noEmit` sem erro no CI |
| 2 | `strict` ligado (ninguém o desligou para calar erro) |
| 3 | nenhum `any` novo; dado desconhecido é `unknown` |
| 4 | dado externo validado na borda por esquema (Zod, Valibot ou ArkType) |
| 5 | `erasableSyntaxOnly` ligado se o código roda no Node sem build |
| 6 | imports relativos com `.ts` e `import type`, no mesmo cenário do item 5 |
| 7 | tipos e funções exportados com retorno explícito (`isolatedDeclarations` cobra) |
| 8 | nenhum aviso de descontinuação adiado sem prazo (`ignoreDeprecations` é transição) |
| 9 | `noUncheckedSideEffectImports` ligado (padrão no 6.0) |
| 10 | lint por tipos rodando (Oxlint `--type-aware` ou typescript-eslint) |
| 11 | testes de tipo nas APIs públicas (`expectTypeOf`, `--typecheck`) |
| 12 | `attw` verde, se for biblioteca |

Os itens 5, 6 e 12 valem só nos cenários citados; os demais valem sempre.

## Receitas

Os blocos que compilam estão em `receitas/codigo/typescript-interface-exuberante.md`. Os trechos abaixo mostram a ideia de cada um.

**1. Tokens tipados.** Paleta e escala em `as const satisfies`, nome de variável por template literal type.

```ts
export const palette = {
  aurora: "#7c3aed", magenta: "#ff2e93", ciano: "#22d3ee", lima: "#b8ff3d",
} as const satisfies Record<string, `#${string}`>;
export type PaletteName = keyof typeof palette;
type CssVarRef<G extends string, K extends string> = `var(--${G}-${K})`;
export const cssVar = <const G extends string, const K extends string>(g: G, k: K): CssVarRef<G, K> =>
  `var(--${g}-${k})`;
// cssVar("cor", "lima") tem tipo "var(--cor-lima)"
```

**2. Props de variantes como união discriminada.** A aparência carrega só as opções que lhe pertencem.

```ts
type Look =
  | { kind: "solid"; tone: PaletteName }
  | { kind: "glow"; intensity: 1 | 2 | 3 }
  | { kind: "ghost" };
```

**3. Máquina de estados do botão de envio.** Reducer exaustivo; o `switch` sem caso novo quebra a compilação.

```ts
type SubmitState = { status: "ready" } | { status: "sending" } | { status: "done" } | { status: "failed"; message: string };
function submitReducer(s: SubmitState, e: "send" | "resolve" | "reject" | "retry" | "reset"): SubmitState {
  switch (s.status) {
    case "ready": return e === "send" ? { status: "sending" } : s;
    case "sending": return e === "resolve" ? { status: "done" } : e === "reject" ? { status: "failed", message: "Falha no envio" } : s;
    case "failed": return e === "retry" ? { status: "sending" } : s;
    case "done": return e === "reset" ? { status: "ready" } : s;
  }
}
```

**4. Dados do painel do fetch ao gráfico.** Entra `unknown`, sai tipo confiável, o gráfico recebe pares tipados.

```ts
const kpi = z.object({ label: z.string(), unit: z.enum(["count", "percent", "brl"]), value: z.number(),
  series: z.array(z.object({ day: z.iso.date(), value: z.number() })).min(1) });
type Kpi = z.infer<typeof kpi>;
const r = z.array(kpi).safeParse(await (await fetch(url)).json() as unknown);
if (!r.success) return mostrarProblemas(r.error.issues);
chart.setOption({ series: [{ type: "line", data: r.data[0]!.series.map((p) => [p.day, p.value]) }] });
```

**5. Props de componente React 19.** O botão herda o nativo, recebe `ref` como prop e aceita só variantes válidas.

```tsx
type ButtonProps = Omit<ComponentProps<"button">, "children"> & { look?: Look; children?: ReactNode };
export function Button({ look = { kind: "solid", tone: "aurora" }, type = "button", ref, ...rest }: ButtonProps) {
  return <button {...rest} ref={ref} type={type} data-look={look.kind} />;
}
```

## Prompts prontos

Um passo por vez; cada prompt termina com a conferência. O agente devolve o código e o resultado de `npx tsc --noEmit`.

1. Tokens: "Crie `tokens.ts` com paleta de 6 cores vibrantes e escala display de 4 passos, ambas `as const satisfies`. Exporte `PaletteName`, `DisplayStep` e `cssVar(grupo, chave)` com retorno em template literal type. Sem `any`, sem `enum`. Rode `npx tsc --noEmit` e cole a saída."
2. Variantes: "Crie `Button.tsx` (React 19, `ref` como prop, `ComponentProps<'button'>`) com `look` em união discriminada `solid`, `glow` (intensidade 1 a 3) e `ghost`. Classes do Tailwind em mapa estático tipado por `Record`. Mostre duas chamadas inválidas com `@ts-expect-error` e explique cada erro."
3. Estado: "Modele o botão de envio como união `ready`, `sending`, `done`, `failed` com `submitReducer` em `switch` exaustivo e `useReducer`. Desabilite o botão em `sending`. Rode o `tsc` e mostre o erro ao apagar um caso do `switch`."
4. Dados: "Crie `metricas.ts` com esquema Zod 4 de KPI (`label`, `unit`, `value`, `delta`, `series` com `day` ISO e `value`), tipo por `z.infer`, `lerPainel(input: unknown)` com resultado `ok` ou `issues` e `opcaoLinha(kpi)` devolvendo `EChartsOption`. Valor em centavos até a formatação. Rode o `tsc`."
5. tsconfig: "Monte o `tsconfig.json` do cenário Vite + React para TypeScript 6 ou 7: `module preserve`, `moduleResolution bundler`, `noEmit`, `verbatimModuleSyntax`, `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `types` explícito. Comente o motivo de cada linha e liste o que sairia de um tsconfig de 2021."
6. Migração: "Leia o `tsconfig.json` atual, liste as opções descontinuadas no 6.0 (`baseUrl`, `moduleResolution: node`, `target: es5`, `outFile`) e proponha o arquivo novo. Rode o `tsc` com `ignoreDeprecations: '6.0'`, depois sem, e liste os avisos restantes um a um."
7. Rigor: "Ligue `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes`, rode `tsc --noEmit`, conte os erros novos por arquivo e corrija um arquivo por vez sem usar `as` nem `!`."
8. Revisão de entrega: "Confira as doze conferências antes do deploy (tipos, `strict`, `any`, borda validada, `erasableSyntaxOnly` quando houver Node sem build, retornos explícitos, descontinuações, lint por tipos, testes de tipo) e devolva uma tabela com o resultado de cada uma."
9. Extensão exuberante: "Amplie a paleta para 10 cores, acrescente a variante `glow` com intensidade 3 e um tema escuro como união de objetos de tokens. Todo lugar que precisa de caso novo deve falhar no `tsc`; corrija até passar."

## Anti-padrões

1. `const x: Record<string, V> = {...}` em tokens (apaga os nomes); usar `satisfies`.
2. `bg-${cor}-500` e qualquer classe montada por concatenação.
3. Props opcionais soltas (`tone?`, `intensity?`, `glow?`) em vez de união discriminada.
4. `enum` em código que roda no Node sem build, ou sem `erasableSyntaxOnly` para acusar.
5. `as Tipo` em resposta de API ou JSON; `JSON.parse` e `res.json()` usados como se já fossem tipados.
6. `any` para calar erro; `@ts-ignore` em vez de `@ts-expect-error` com motivo.
7. Tipo escrito à mão ao lado do esquema Zod (duas fontes que divergem).
8. `!` (non-null assertion) em acesso a array ou `ref.current` sem guarda.
9. Estado de botão como vários booleanos (`loading`, `done`, `failed`) que permitem combinações impossíveis.
10. `forwardRef` em componente novo de React 19; `ComponentProps` copiado campo a campo em vez de herdado.
11. Citar `baseUrl`, `moduleResolution: node`, `target: es5` ou `outFile` em projeto novo.
12. Confiar no Node para checar tipos, ou esperar que ele leia o `tsconfig.json`.
13. Instalar `@typescript/native-preview` ou chamar `tsgo` depois do 7.0 estável.
14. Ligar todas as chaves de rigor de uma vez em projeto antigo, sem contagem de erros no CI.
15. Tipo recursivo sem condição de parada (TS2589).
16. Valor monetário em `number` solto, misturando reais e centavos.
17. Lib de validação trocada por regex espalhada pelos componentes.
18. Tipo de evento inventado (`any` no `onPointerMove`) em vez de `PointerEvent`.

## Referências

- brasilgeo.ai/leadlovers2026/design/typescript/
- brasilgeo.ai/leadlovers2026/design/react/, tailwind/, dashboards/, icones/ (guias que o TypeScript tipa: componentes, tokens, gráficos)
- Linguagem e compilador: anúncio do TypeScript 7.0, TypeScript 7.1 beta, anúncio do 6.0, notas do 5.9, 5.8, 5.5 e 5.4, repositório typescript-go, Handbook do TypeScript, referência do tsconfig, proposta TC39 de anotações de tipo
- Execução: Node.js (módulos TypeScript), Deno (TypeScript), Bun (TypeScript), tsx
- Validação e esquemas: Zod 4, Valibot, ArkType, Effect Schema, Standard Schema, TypeBox
- APIs, rotas e dados: tRPC, Hono RPC, oRPC, TanStack Router, TanStack Start, Next.js e TypeScript, Drizzle ORM, Prisma ORM, Kysely, React com TypeScript
- Ferramentas: Biome, Oxlint com tipos, typescript-eslint, tsdown, Vitest (testes de tipos), Are The Types Wrong, JSR, ts-pattern, type-fest
