# Receita: TypeScript para interface exuberante (tokens, botão, KPI e tsconfig)
Fonte: guia TypeScript do leadlovers2026, brasilgeo.ai/leadlovers2026/design/typescript/ (2026), adaptado à lente do repositório. Regras e números em `orientacoes/codigo/40-typescript-leadlovers.md`.

Quatro arquivos que compilam em `strict` com TypeScript 6.0.3, React 19.3, Zod 4.6 e ECharts 6.1 (conferidos com `tsc --noEmit`; no TypeScript 7 o comando é o mesmo). Cada bloco abre com uma linha do que entrega. Os blocos são independentes do bundler: `tokens.ts` e `metricas.ts` não importam React; só `Button.tsx` importa.

Dependências: `npm i react zod echarts` e `npm i -D typescript @types/react`.

## 1. tokens.ts

Paleta vibrante e escala display com valores fixos (`as const satisfies`), nomes de variável CSS gerados por template literal type e uma função que devolve `var(--cor-lima)` já tipado.

```ts
// Paleta vibrante: valores fixos, nomes preservados e forma conferida.
export const palette = {
  aurora: "#7c3aed",
  magenta: "#ff2e93",
  ciano: "#22d3ee",
  lima: "#b8ff3d",
  ambar: "#ffb020",
  grafite: "#0b0b14",
} as const satisfies Record<string, `#${string}`>;

export type PaletteName = keyof typeof palette;

// Escala display: tamanho em rem, entrelinha e espaçamento entre letras.
export const display = {
  hero: { size: 6.5, leading: 0.92, tracking: -0.045 },
  xl: { size: 4.5, leading: 0.96, tracking: -0.035 },
  lg: { size: 3, leading: 1.02, tracking: -0.025 },
  md: { size: 1.75, leading: 1.15, tracking: -0.01 },
} as const satisfies Record<string, { size: number; leading: number; tracking: number }>;

export type DisplayStep = keyof typeof display;

// Nome de variável CSS gerado por template literal type.
export type CssVarName<Group extends string, Key extends string> = `--${Group}-${Key}`;
export type CssVarRef<Group extends string, Key extends string> = `var(${CssVarName<Group, Key>})`;

export function cssVar<const G extends string, const K extends string>(
  group: G,
  key: K,
): CssVarRef<G, K> {
  return `var(--${group}-${key})`;
}

type PaletteVars = { [K in PaletteName as CssVarName<"cor", K>]: string };

// Objeto pronto para `style` ou para um bloco :root gerado no build.
export function paletteVars(): PaletteVars {
  const entries = Object.entries(palette).map(([name, value]) => [`--cor-${name}`, value]);
  // A cast é segura: as chaves vêm do próprio objeto `palette`.
  return Object.fromEntries(entries) as PaletteVars;
}

export function displayStyle(step: DisplayStep): {
  fontSize: string;
  lineHeight: number;
  letterSpacing: string;
} {
  const { size, leading, tracking } = display[step];
  return { fontSize: `${size}rem`, lineHeight: leading, letterSpacing: `${tracking}em` };
}
```

Uso: `cssVar("cor", "lima")` tem tipo `"var(--cor-lima)"`; `displayStyle("hero")` devolve o objeto de `style`; `paletteVars()` alimenta um `:root` gerado no build. Trocar `"lima"` por um nome fora da paleta passa em `cssVar` (o grupo é livre) e falha em `Look`, que usa `PaletteName`.

## 2. Button.tsx

Botão com aparência em união discriminada (`solid`, `glow`, `ghost`), máquina de estados do envio (`ready`, `sending`, `done`, `failed`), classes em mapas estáticos para o Tailwind e `ref` como prop do React 19.

```tsx
import type { ComponentProps, ReactNode } from "react";
import { cssVar, type PaletteName } from "./tokens.ts";

// União discriminada: cada aparência só aceita as suas opções.
export type Look =
  | { kind: "solid"; tone: Exclude<PaletteName, "grafite"> }
  | { kind: "glow"; intensity: 1 | 2 | 3 }
  | { kind: "ghost" };

// Máquina de estados do botão de envio: transições fechadas.
export type SubmitState =
  | { status: "ready" }
  | { status: "sending" }
  | { status: "done" }
  | { status: "failed"; message: string };

export type SubmitEvent = "send" | "resolve" | "reject" | "retry" | "reset";

export function submitReducer(
  state: SubmitState,
  event: SubmitEvent,
  message = "Falha no envio",
): SubmitState {
  switch (state.status) {
    case "ready":
      return event === "send" ? { status: "sending" } : state;
    case "sending":
      if (event === "resolve") return { status: "done" };
      if (event === "reject") return { status: "failed", message };
      return state;
    case "failed":
      return event === "retry" ? { status: "sending" } : state;
    case "done":
      return event === "reset" ? { status: "ready" } : state;
  }
}

// Classes inteiras em mapas estáticos: o Tailwind enxerga todas.
const glowRing = {
  1: "shadow-[0_0_16px_var(--cor-aurora)]",
  2: "shadow-[0_0_32px_var(--cor-aurora)]",
  3: "shadow-[0_0_56px_var(--cor-aurora)]",
} as const satisfies Record<1 | 2 | 3, string>;

const statusLabel = {
  ready: "Enviar",
  sending: "Enviando…",
  done: "Enviado",
  failed: "Tentar de novo",
} as const satisfies Record<SubmitState["status"], string>;

function lookStyle(look: Look): { className: string; background?: string } {
  switch (look.kind) {
    case "solid":
      return { className: "text-white", background: cssVar("cor", look.tone) };
    case "glow":
      return {
        className: `text-white ${glowRing[look.intensity]}`,
        background: cssVar("cor", "aurora"),
      };
    case "ghost":
      return { className: "bg-transparent text-white ring-1 ring-white/30" };
  }
}

export type ButtonProps = Omit<ComponentProps<"button">, "children"> & {
  look?: Look;
  state?: SubmitState;
  children?: ReactNode;
};

// React 19: `ref` chega como prop, sem forwardRef.
export function Button({
  look = { kind: "solid", tone: "aurora" },
  state = { status: "ready" },
  type = "button",
  className = "",
  style,
  children,
  ref,
  ...rest
}: ButtonProps) {
  const { className: lookClass, background } = lookStyle(look);
  const busy = state.status === "sending";
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      disabled={busy || rest.disabled === true}
      data-look={look.kind}
      data-status={state.status}
      className={`rounded-full px-6 py-3 font-semibold transition-transform active:scale-95 ${lookClass} ${className}`}
      style={background === undefined ? style : { background, ...style }}
    >
      {children ?? statusLabel[state.status]}
      {state.status === "failed" ? (
        <small className="ml-2 opacity-70">{state.message}</small>
      ) : null}
    </button>
  );
}
```

Uso com o reducer:

```tsx
const [state, dispatch] = useReducer(submitReducer, { status: "ready" } as SubmitState);

<Button
  look={{ kind: "glow", intensity: 3 }}
  state={state}
  onClick={async () => {
    dispatch("send");
    try { await salvar(); dispatch("resolve"); } catch { dispatch("reject"); }
  }}
/>;
```

Erros que o compilador acusa: `look={{ kind: "glow", intensity: 5 }}` (5 fora de 1, 2, 3) e `look={{ kind: "ghost", tone: "lima" }}` (`tone` só existe em `solid`).

## 3. metricas.ts

Esquema de KPI em Zod 4 (o tipo sai do esquema), leitura na borda que devolve união `ok`/`issues`, formatação por unidade e a opção de linha do ECharts com série tipada em pares `[dia, valor]`.

```ts
import { z } from "zod";
import type { EChartsOption } from "echarts";

// Esquema de KPI: o tipo sai do esquema, sem declaração paralela.
export const kpiSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  unit: z.enum(["count", "percent", "brl"]),
  value: z.number(),
  delta: z.number(),
  series: z.array(z.object({ day: z.iso.date(), value: z.number() })).min(1),
});

export const painelSchema = z.object({ kpis: z.array(kpiSchema) });

export type Kpi = z.infer<typeof kpiSchema>;
export type Painel = z.infer<typeof painelSchema>;

export type Lido<T> =
  | { ok: true; data: T }
  | { ok: false; issues: readonly string[] };

// Validação na borda: entra unknown, sai tipo confiável ou lista de problemas.
export function lerPainel(input: unknown): Lido<Painel> {
  const r = painelSchema.safeParse(input);
  if (r.success) return { ok: true, data: r.data };
  return { ok: false, issues: r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) };
}

export async function carregarPainel(url: string, signal?: AbortSignal): Promise<Lido<Painel>> {
  const res = await fetch(url, signal === undefined ? {} : { signal });
  if (!res.ok) return { ok: false, issues: [`HTTP ${res.status}`] };
  const json: unknown = await res.json();
  return lerPainel(json);
}

export function formatarValor(kpi: Pick<Kpi, "unit" | "value">): string {
  switch (kpi.unit) {
    case "count":
      return new Intl.NumberFormat("pt-BR").format(kpi.value);
    case "percent":
      return `${kpi.value.toFixed(1).replace(".", ",")}%`;
    case "brl":
      return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
        kpi.value / 100,
      );
  }
}

// Série tipada para o ECharts: pares [dia, valor].
export type Ponto = readonly [day: string, value: number];

export function paraPontos(kpi: Kpi): Ponto[] {
  return kpi.series.map((p): Ponto => [p.day, p.value]);
}

export function opcaoLinha(kpi: Kpi, cor: string): EChartsOption {
  return {
    backgroundColor: "transparent",
    grid: { left: 8, right: 8, top: 16, bottom: 8 },
    xAxis: { type: "category", show: false },
    yAxis: { type: "value", show: false },
    series: [
      {
        type: "line",
        smooth: true,
        symbol: "none",
        lineStyle: { width: 3, color: cor },
        areaStyle: { opacity: 0.18, color: cor },
        data: paraPontos(kpi).map(([day, value]) => [day, value]),
      },
    ],
  };
}
```

Uso com o ECharts: `chart.setOption(opcaoLinha(kpi, palette.ciano))`. Se preferir Valibot, troque `z.object` por `v.object` e `z.infer` por `v.InferOutput`; o resto fica igual.

## 4. tsconfig.json (Vite + React)

Cenário Vite + React do guia: `module: preserve` com `moduleResolution: bundler`, `noEmit` (o Vite gera o JavaScript), `verbatimModuleSyntax` e as chaves de rigor extras. `types` lista o que o 6.0 deixou de carregar sozinho.

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "module": "preserve",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "isolatedModules": true,
    "noEmit": true,
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "types": ["vite/client"]
  },
  "include": ["src"]
}
```

No Next.js 16 (App Router), troque `jsx` por `"preserve"`, acrescente `"incremental": true`, `"paths": { "@/*": ["./src/*"] }`, `"plugins": [{ "name": "next" }]` e use `"include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"]`; remova `allowImportingTsExtensions` e `types`.

## Conferência

```bash
npx tsc --noEmit
```

Rodado com TypeScript 6.0.3 sobre os três arquivos (com `types: []`, sem o Vite instalado), saída vazia. Duas chamadas com erro proposital (`intensity: 5` e `tone` em `ghost`) são recusadas, como esperado.
