// Temporary target projects for the repository map and the executor tests. Not a test file.
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';

export const projeto = (arquivos, prefixo = 'mapa-') => {
  const pasta = mkdtempSync(join(tmpdir(), prefixo));
  for (const [rel, conteudo] of Object.entries(arquivos)) {
    mkdirSync(dirname(join(pasta, rel)), { recursive: true });
    writeFileSync(join(pasta, rel), typeof conteudo === 'string' ? conteudo : JSON.stringify(conteudo, null, 2));
  }
  return pasta;
};

// Next 16 + Tailwind 4 with @theme, three routes in app/, components/ui, shadcn, cva, Storybook and git.
export const projetoNext = (extra = {}) => projeto({
  'package.json': {
    name: 'site-next', type: 'module', engines: { node: '>=22' },
    scripts: { build: 'next build', dev: 'next dev', deploy: 'vercel --prod' },
    dependencies: { next: '^16.4.1', react: '19.3.0', 'react-dom': '19.3.0', gsap: '~3.15.0', 'class-variance-authority': '^0.7.1', '@radix-ui/react-dialog': '^1.1.0' },
    devDependencies: { tailwindcss: '^4.3.3', typescript: '^6.0.3', storybook: '^10.0.0' },
  },
  'tsconfig.json': '{\n  // comentário permitido no tsconfig\n  "compilerOptions": { "strict": true, "target": "ES2022", "moduleResolution": "bundler", "paths": { "@/*": ["./*"], "@ui/*": ["./components/ui/*"] }, },\n}\n',
  'next.config.mjs': 'export default {};\n',
  'components.json': { style: 'new-york', aliases: { components: '@/components', ui: '@/components/ui' } },
  'app/layout.tsx': "import { Inter, Space_Grotesk } from 'next/font/google';\nimport './globals.css';\nexport default function Layout({ children }) { return <html><body>{children}</body></html>; }\n",
  'app/page.tsx': 'export default function Page() { return <main />; }\n',
  'app/sobre/page.tsx': 'export default function Sobre() { return <main />; }\n',
  'app/(marketing)/blog/[slug]/page.tsx': 'export default function Post() { return <article />; }\n',
  'app/globals.css': '@import "tailwindcss";\n@theme {\n  --color-brand: oklch(72% 0.22 320);\n  --color-ink: oklch(18% 0.03 280);\n  --color-glow: oklch(85% 0.18 95);\n  --font-display: "Space Grotesk";\n  --radius-lg: 1.25rem;\n  --space-3: 0.75rem;\n  --space-5: 1.25rem;\n  --shadow-deep: 0 20px 60px oklch(18% 0.03 280 / 0.4);\n}\n:root { --legacy: #ff0080; }\n',
  'components/ui/button.tsx': 'export const Button = () => null;\n',
  'components/ui/card.tsx': 'export const Card = () => null;\n',
  'components/ui/badge.tsx': 'export const Badge = () => null;\n',
  'components/Header.tsx': 'export const Header = () => null;\n',
  '.git/HEAD': 'ref: refs/heads/main\n',
  '.git/refs/heads/main': 'abcdef1234567890abcdef1234567890abcdef12\n',
  ...extra,
});
