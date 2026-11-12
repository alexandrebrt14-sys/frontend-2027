# Receitas de ícones (leadlovers2026)
Fonte: guia Ícones do leadlovers2026, brasilgeo.ai/leadlovers2026/design/icones/ (2026). Texto de orientação em `orientacoes/fundamentos/34-icones-leadlovers.md`.

## Traço e tamanho

Traço por tamanho em SVG Lucide (viewBox 24): `stroke-width = traço real × 24 ÷ tamanho`.

```css
/* Lucide: viewBox 24 × 24. stroke-width = traço desejado × 24 ÷ tamanho */
.icon { width: 24px; height: 24px; stroke-width: 2; }      /* página: 2 px reais */
.icon--painel { width: 20px; height: 20px; stroke-width: 1.8; } /* painel: 1,5 px reais */
.icon--16 { width: 16px; height: 16px; stroke-width: 2.25; }    /* 1,5 px reais em 16 px */

/* Alternativa do próprio SVG: o traço ignora a escala do desenho */
.icon--fixo path { vector-effect: non-scaling-stroke; stroke-width: 1.5px; }
```

Material Symbols: eixos da fonte variável, com o item ativo da navegação preenchido (só vale para essa família).

```css
.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}
/* Item ativo da navegação: preenchido, com o mesmo peso e tamanho óptico */
.nav-item[aria-current="page"] .material-symbols-outlined {
  font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}
```

## Cor por token

Par de temas com o mesmo nome de token e outros valores (acento muda de `#99264a` para `#ffacc7`; tinta clara quente no escuro).

```css
/* Tema claro: valores padrão */
:root {
  --surface: #faf9f7;
  --ink: #1f2024;
  --accent: #99264a;
  --focus: #99264a;
}
/* Tema escuro: os mesmos nomes, outros valores */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --surface: #17191f;
    --ink: #f6f3f4;   /* tinta clara, não branco puro */
    --accent: #ffacc7;
    --focus: #ffacc7;
  }
}
:root[data-theme="dark"] {
  --surface: #17191f; --ink: #f6f3f4; --accent: #ffacc7; --focus: #ffacc7;
}

body { background: var(--surface); color: var(--ink); }
.link-acao { color: var(--accent); }

/* O SVG não declara cor: herda do elemento pai */
.link-acao svg { stroke: currentColor; fill: none; }
```

## Máscara CSS

Ícone decorativo por máscara, com a cor vinda do texto ao redor.

```css
/* Ícone decorativo por máscara: a cor vem do texto ao redor */
.icon-check {
  display: inline-block;
  width: 1em;
  height: 1em;
  background-color: currentColor;
  mask: url("/icons/check.svg") center / contain no-repeat;
}
```

Marcador de lista de benefícios pela mesma máscara.

```css
.lista-beneficios li::before {
  content: "";
  display: inline-block;
  width: 1em;
  height: 1em;
  margin-inline-end: 0.5em;
  background-color: currentColor;
  mask: url("/icons/check.svg") center / contain no-repeat;
}
```

## Sprite SVG e `<use>`

Sprite externo na mesma origem, com ids prefixados para não colidir com ids da página.

```html
<!-- sprite.svg, servido na mesma origem da página -->
<svg xmlns="http://www.w3.org/2000/svg">
  <!-- Prefixo "mir-" evita colisão com outros ids da página -->
  <symbol id="mir-archive" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect width="20" height="5" x="2" y="3" rx="1"/>
    <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/>
    <path d="M10 12h4"/>
  </symbol>
  <symbol id="mir-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/>
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
  </symbol>
</svg>
```

Variante embutida no início do `<body>`: fora da tela, nunca com `display: none`.

```html
<svg class="sprite-host">
  <!-- os mesmos symbol acima -->
</svg>
<style>
  .sprite-host { position: absolute; width: 0; height: 0; overflow: hidden; }
</style>
```

Sprite embutido gerado pela oficina (contexto: um símbolo por ícone, ids `i-`).

```html
<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden">
  <symbol id="i-download" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">...</symbol>
</svg>

<a href="#" class="acao">
  <svg class="icone" width="20" height="20"><use href="#i-download"></use></svg>
  Baixar checklist <small>(PDF, 240 KB)</small>
</a>
```

Botão principal e pergunta frequente com o chevron que gira (contexto: página de captação, sprite local).

```html
<a class="cta" href="#inscricao">
  Quero minha vaga
  <svg class="icon" width="20" height="20">
    <use href="#i-arrow-right"/>
  </svg>
</a>

<details class="faq">
  <summary>
    O curso tem certificado?
    <svg class="icon" width="20" height="20">
      <use href="#i-chevron-down"/>
    </svg>
  </summary>
  <p>Sim. O certificado é liberado ao concluir todas as aulas.</p>
</details>

<style>
  /* o chevron gira quando a resposta está aberta */
  .faq[open] summary .icon { transform: rotate(180deg); }
  .cta { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; }
</style>
```

Botão com ícone e texto, alvo de 44 px (contexto: oficina de rótulo e toque).

```html
<button type="button" class="action">
  <svg width="20" height="20" viewBox="0 0 24 24"
       fill="none" stroke="currentColor" stroke-width="2">
    <path d="M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>
  </svg>
  Baixar checklist
</button>
<style>
.action { min-width:44px; min-height:44px; display:inline-flex;
  align-items:center; gap:8px; padding:8px 16px;
  background:#99264a; color:#fff; border:2px solid transparent; }
</style>
```

Botão só com ícone no menu da linha da tabela (contexto: painel de campanhas, 32 px em tabela densa).

```html
<tr>
  <th scope="row">Fotografe para vender: boas-vindas</th>
  <td>
    <!-- estado: forma própria + palavra; a cor só reforça -->
    <span class="estado estado-falha">
      <svg class="icon" width="16" height="16">
        <use href="#i-circle-x"/>
      </svg>
      Envio falhou
    </span>
  </td>
  <td>
    <button type="button" class="acao-linha"
      aria-label="Mais ações para a campanha Fotografe para vender: boas-vindas">
      <svg class="icon" width="20" height="20">
        <use href="#i-ellipsis-vertical"/>
      </svg>
    </button>
  </td>
</tr>

<style>
  .acao-linha { min-width: 32px; min-height: 32px; }
</style>
```

Mostrar senha: o olho alterna com o olho riscado e o texto do botão fica (contexto: formulário de inscrição).

```html
<label for="senha">Senha</label>
<input id="senha" type="password" autocomplete="new-password">
<button type="button" class="ver-senha" aria-controls="senha" aria-pressed="false">
  <svg class="icon" width="20" height="20">
    <use href="#i-eye"/>
  </svg>
  Mostrar senha
</button>

<script>
  const botao = document.querySelector('.ver-senha');
  botao.addEventListener('click', () => {
    const campo = document.getElementById('senha');
    const visivel = campo.type === 'text';
    campo.type = visivel ? 'password' : 'text';
    botao.setAttribute('aria-pressed', String(!visivel));
    // troca o desenho entre olho e olho riscado; o texto do botão não muda
    botao.querySelector('use').setAttribute('href', visivel ? '#i-eye' : '#i-eye-off');
  });
</script>
```

Erro de campo com ícone, mensagem que diz o que corrigir e exemplo.

```html
<label for="email">E-mail</label>
<input id="email" type="email" autocomplete="email"
  aria-invalid="true" aria-describedby="email-erro">
<p id="email-erro" class="erro">
  <svg class="icon" width="16" height="16">
    <use href="#i-circle-alert"/>
  </svg>
  Falta o @. Exemplo: nome@loja.com.br
</p>
```

## SVGO

Configuração do kit local (SVGO 4.1.0): ids preservados, `removeHiddenElems` desligado para não apagar `<symbol>`.

```js
// svgo.config.mjs
export default {
  multipass: true,
  plugins: [
    { name: 'preset-default', params: { overrides: { cleanupIds: false, removeHiddenElems: false } } },
  ],
};
```

Configuração do guia para sprites e SVGs com ids (a primeira linha de plugins mostra por que o preset padrão não serve).

```js
// svgo.config.mjs
export default {
  multipass: true,
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          // Mantém ids usados por aria-labelledby e por <use href="#...">
          cleanupIds: false,
        },
      },
    },
  ],
};
```

Script de build em múltiplas passadas, precisão de duas casas (contexto: `src/assets/icons` para `public/icons`).

```js
// scripts/svgo.mjs
import { optimize } from "svgo";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

for (const f of readdirSync("src/assets/icons").filter(n => n.endsWith(".svg"))) {
  const { data } = optimize(readFileSync(`src/assets/icons/${f}`, "utf8"), {
    multipass: true,
    floatPrecision: 2,
    plugins: [{ name: "preset-default", params: { overrides: { cleanupIds: false, removeHiddenElems: false } } }],
  });
  writeFileSync(`public/icons/${f}`, data);
}
```

Comandos do kit local de ícones (contexto: busca, sprite, gate de build e SVGO, rodados dentro da pasta do kit).

```bash
node scripts/inventario.mjs                       # versões, quantidades e licenças (o que fixar no contrato)
node scripts/buscar.mjs download                  # procura nas 13 coleções locais, com sinônimos em inglês
node scripts/buscar.mjs --svg lucide:download     # SVG pronto, sem cor fixa (currentColor)
node scripts/buscar.mjs --online rocket           # Iconify API, só para o símbolo ausente na família
node scripts/gerar-sprite.mjs --prefixo i --saida saida/sprite.svg lucide:download lucide:calendar
node scripts/gerar-sprite.mjs --embutido ...      # variante para colar no início do body (fora da tela)
node scripts/conferir-use.mjs --sprite saida/sprite.svg pagina.html   # gate: <use> sem alvo falha com exit 1
npx svgo --config svgo.config.mjs entrada.svg -o saida.svg
```

## Iconify, Lucide e ícone-herói

Ícone da barra pintado por token, com `currentColor` e traço fixo (contexto: React, família Lucide).

```tsx
import { Bell, Settings, User } from "lucide-react";

export function BarraIcones() {
  return (
    <nav className="flex gap-2 text-[--accent]">
      {[Bell, Settings, User].map((Icon, i) => (
        <button key={i} className="grid size-11 place-items-center rounded-xl hover:bg-white/10" aria-label={["Notificações","Configurações","Perfil"][i]}>
          <Icon size={20} strokeWidth={1.75} color="currentColor" />
        </button>
      ))}
    </nav>
  );
}
```

Iconify registrado no build, sem chamada a `api.iconify.design` (contexto: símbolo que a família não tem).

```tsx
import { Icon, addIcon, addCollection } from "@iconify/react";
import simpleIcons from "@iconify-json/simple-icons/icons.json";

addCollection(simpleIcons);                 // conjunto inteiro, vindo do pacote
addIcon("meu:selo", { body: '<path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z" fill="none" stroke="currentColor" stroke-width="1.75"/>', width: 24, height: 24 });

<Icon icon="simple-icons:github" width={20} height={20} />
```

Ícone-herói que se desenha na entrada, com `pathLength="1"` no SVG (extensão exuberante, vinda do guia 05).

```css
.heroi-icone path {
  stroke: var(--accent);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  fill: none;
  stroke-dasharray: 1;
  animation: desenha 1.6s ease-out .3s 1 both;
}
@keyframes desenha { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
```

## Favicon, manifesto e ícone de app

Links do `<head>`: ICO de reserva, SVG que vence o empate, apple-touch-icon e manifesto.

```html
<!-- ICO de reserva, com 16, 32 e 48 px dentro do mesmo arquivo -->
<link rel="icon" href="/favicon.ico" sizes="32x32">
<!-- SVG para navegadores atuais; declarado depois, vence o empate -->
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<!-- iPhone e iPad: PNG quadrado, fundo opaco, sem cantos arredondados -->
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<!-- Manifesto com os ícones de instalação -->
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#17191f">
```

Manifesto com os pares `any` e `maskable` em arquivos separados (contexto: PWA instalável).

```json
{
  "name": "Fotografe para vender",
  "short_name": "Fotografe",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#17191f",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "/icons/icon-maskable-192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable" },
    { "src": "/icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

Favicon em SVG que troca a cor no tema escuro (extensão: o guia informa que o formato aceita `prefers-color-scheme` dentro do arquivo).

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <style>
    path, circle, rect { stroke: #99264a; stroke-width: 2.5; fill: none; stroke-linecap: round; stroke-linejoin: round; }
    @media (prefers-color-scheme: dark) { path, circle, rect { stroke: #ffacc7; } }
  </style>
  <rect x="3" y="8" width="26" height="18" rx="4"/>
  <circle cx="16" cy="17" r="5"/>
  <path d="M11 8l2-3h6l2 3"/>
</svg>
```

## E-mail

Tabela de e-mail com PNG em 2x (arquivo de 48 px exibido a 24 px), `alt` vazio porque o texto repete a ação, e botão em texto.

```html
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
  <tr>
    <td style="padding:0 8px 0 0;vertical-align:top;">
      <!-- PNG com placa clara atrás do traço: aparece nos dois temas -->
      <img src="https://cdn.exemplo.com.br/icones/calendario-check-48.png"
        width="24" height="24" alt="" style="display:block;border:0;">
    </td>
    <td style="font:16px/1.5 Arial,sans-serif;color:#1a1a1a;">
      Sua vaga está reservada para a turma de 10 de novembro.
    </td>
  </tr>
</table>

<!-- a ação é texto: continua legível com imagens bloqueadas -->
<a href="https://exemplo.com.br/aula-1"
  style="display:inline-block;padding:12px 20px;background:#99264a;color:#ffffff;
  font:bold 16px Arial,sans-serif;text-decoration:none;">Assistir à primeira aula</a>
```

Cabeçalho que declara claro e escuro, com o PNG de contorno claro e a ação em texto.

```html
<head>
  <!-- Declara que a mensagem foi preparada para claro e escuro -->
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
</head>

<!-- PNG em 2x: arquivo de 48 px exibido a 24 px, com contorno claro translúcido -->
<img src="https://exemplo.com/email/icone-calendario-48.png"
     width="24" height="24" alt=""
     style="display:block; border:0;">
<!-- A ação continua em texto; o ícone ao lado é decorativo -->
<a href="https://exemplo.com/aula-1">Ver a data da primeira aula</a>
```

Três linhas de benefício com ícone, uma por célula (contexto: oficina do e-mail sem imagem).

```html
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
  <tr>
    <td width="40" valign="top">
      <img src="https://exemplo.invalid/icone-calendario@2x.png" width="24" height="24" alt="" style="display:block;border:0">
    </td>
    <td valign="top" style="font:16px/1.5 Arial,sans-serif;color:#20242c">Lembrete 24 horas antes de cada aula ao vivo.</td>
  </tr>
</table>
```

## Estados

Estado como bloco com forma própria, frase e cor do tema (contexto: oficina de estados, claro e escuro).

```html
<div class="status" data-state="success">
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
  <div>
    <strong>Envio concluído</strong>
    <p>O envio terminou. Consulte os resultados antes de avaliar leitura ou conversão.</p>
  </div>
</div>
<style>
  body { margin: 24px; color: #20242c; background: #faf9f7; font: 16px/1.6 system-ui, sans-serif; }
  .status { display: flex; align-items: flex-start; gap: 12px; max-width: 42rem; padding: 20px; color: #176638; background: #eaf5ed; border: 1px solid currentColor; border-radius: 8px; }
  .status svg { flex: 0 0 auto; margin-top: 2px; }
  .status p { margin: 4px 0 0; }
  [data-theme="dark"] body { color: #f6f3f4; background: #17191f; }
  [data-theme="dark"] .status { color: #a1e2b4; background: #193326; }
</style>
```

Objeto de estados com a paleta nos dois temas (JS da oficina de estados, literal).

```js
const states = Object.freeze({
  draft: { label: "Rascunho", detail: "Revise a mensagem antes de programar o envio.", color: "#20242c", background: "#ffffff", darkColor: "#f6f3f4", darkBackground: "#22252d" },
  processing: { label: "Em processamento", detail: "O envio está em processamento. Aguarde a confirmação.", color: "#795000", background: "#fff4d6", darkColor: "#f7d083", darkBackground: "#382e19" },
  success: { label: "Envio concluído", detail: "O envio terminou. Consulte os resultados antes de avaliar leitura ou conversão.", color: "#176638", background: "#eaf5ed", darkColor: "#a1e2b4", darkBackground: "#193326" },
  error: { label: "Envio falhou", detail: "A mensagem foi preservada. Confira o endereço e tente novamente.", color: "#9b2334", background: "#fff0f1", darkColor: "#ffb1b8", darkBackground: "#43252d" }
});
```

Desenhos Lucide dos quatro estados (corpo do SVG, viewBox 24).

```js
const paths = {
  draft: '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  processing: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  success: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  error: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>'
};
```

Outros desenhos Lucide usados nas oficinas (corpo do SVG, viewBox 24).

```js
const paths2 = {
  download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
  menu: '<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
  bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  filter: '<path d="M2 5h20"/><path d="M6 12h12"/><path d="M9 19h6"/>',
  sparkles: '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'
};
```

Montagem de SVG e de sprite por código (JS da oficina de sprite, literal).

```js
const ATTRS = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const svgMarkup = (name, size, extra = ' aria-hidden="true" focusable="false"') => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" ${ATTRS}${extra}>${paths[name]}</svg>`;
const symbolMarkup = (key) => `  <symbol id="i-${key}" ${ATTRS}>${paths[key]}</symbol>`;
const spriteFile = (keys, external) => `<svg xmlns="http://www.w3.org/2000/svg"${external ? "" : ' style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"'}>\n${keys.map(symbolMarkup).join("\n")}\n</svg>`;
```

Estimativa de bytes do sprite contra o inline, para decidir pelo medido (JS da mesma oficina).

```js
const inlineBytes = keys.reduce((total, key) => total + svgMarkup(key, 20).length, 0) * repeats;
const useBytes = keys.reduce((total, key) => total + `<svg class="icone" width="20" height="20" aria-hidden="true" focusable="false"><use href="${external ? "icones-sprite.svg" : ""}#i-${key}"></use></svg>`.length, 0) * repeats;
const spriteBytes = sprite.length + useBytes;
```

Cores do PNG de e-mail por variante (contexto: oficina do e-mail; "fundo" é a placa clara que funciona nos dois modos).

```js
const pngColors = { escuro: { stroke: "#20242c", badge: "" }, claro: { stroke: "#f6f3f4", badge: "" }, fundo: { stroke: "#20242c", badge: "#f1eeeb" } };
// placa clara: style="background:#f1eeeb;border-radius:50%;padding:6px"
```

## Contrato visual

Contrato de ícones em texto de 12 linhas, colável no prompt do agente (saída da oficina de contrato, contexto página de campanha).

```text
Família: Lucide, versão fixada no projeto.
Contexto: página de campanha.
Desenho: 24 px; traço de 2 px em grade 24 × 24.
Botões: área mínima de 44 × 44 CSS px e rótulo visível.
Significado: download para baixar; calendário para agendar; envelope para mensagem.
Cor: token do texto ou do estado, conferido nos temas claro e escuro.
Estados: forma e texto; cor como reforço.
Arquivo: SVG local; carregar apenas os símbolos usados.
Licença: preservar os avisos exigidos na distribuição.
```

Parâmetros do contrato por contexto (JS da oficina: tamanho de partida e formato do arquivo).

```js
const contexts = {
  landing:   { size: 24, format: "Web: SVG com viewBox, dimensão explícita e currentColor. Carregue somente os ícones usados." },
  dashboard: { size: 20, format: "Web: SVG com viewBox, dimensão explícita e currentColor. Carregue somente os ícones usados." },
  email:     { size: 24, format: "E-mail: PNG exportado da mesma família. Para exibir a 24 × 24 px, use arquivo de 48 × 48 px e declare width=24 e height=24." }
};
```

## Teste de compreensão

Cabeçalho do CSV e embaralhamento das alternativas (JS da oficina de teste, literal).

```js
const linhas = ["simbolo;significado_pretendido;modo;resposta;acerto"];
for (const item of testItems) for (const m of ["isolado", "contexto"]) {
  const resposta = answers[m][item.key];
  if (resposta === undefined) continue;
  linhas.push([item.key, item.intended, m, resposta, resposta === item.intended ? "sim" : "nao"].map((v) => String(v).replace(/;/g, ",")).join(";"));
}

const shuffle = (list) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
```

Seis símbolos do teste, com o significado pretendido e as quatro alternativas de cada um.

```js
const itens = [
  { key: "bookmark",  intended: "Salvar material para depois", options: ["Salvar material para depois", "Marcar como favorito", "Adicionar etiqueta", "Fixar no topo"] },
  { key: "filter",    intended: "Filtrar a lista de campanhas", options: ["Filtrar a lista de campanhas", "Ordenar por data", "Ver o funil de vendas", "Resumir os resultados"] },
  { key: "bell",      intended: "Ver notificações", options: ["Ver notificações", "Criar um alarme", "Silenciar o som", "Programar lembrete"] },
  { key: "shareIcon", intended: "Compartilhar o relatório", options: ["Compartilhar o relatório", "Enviar por e-mail", "Sair da conta", "Exportar arquivo"] },
  { key: "copy",      intended: "Duplicar a campanha", options: ["Duplicar a campanha", "Copiar o link", "Ver arquivos", "Colar conteúdo"] },
  { key: "sparkles",  intended: "Gerar variações com IA", options: ["Gerar variações com IA", "Marcar como novidade", "Destacar o item", "Limpar formatação"] }
];
```

## Estado vazio, ilustração e imagem de compartilhamento

Estado vazio em SVG inline com cor por variável (contexto: tela sem dado, vinda do guia 05).

```html
<svg viewBox="0 0 160 120">
  <path d="M20 90 L80 20 L140 90 Z" fill="var(--marca-suave)" stroke="var(--marca)" stroke-width="2"/>
  <circle cx="120" cy="30" r="12" fill="var(--marca)"/>
</svg>
```

Pintura do SVG por token no CSS, com o desenho herdando a cor da marca nos dois temas.

```css
.ilustracao { color: var(--marca); }
.ilustracao .corpo   { fill: var(--marca-suave); stroke: currentColor; }
.ilustracao .destaque { fill: currentColor; }
```

Extensão exuberante: ícone-herói com gradiente de marca no traço, por token (SVG inline, porque o gradiente é referenciado por id).

```html
<svg class="heroi-icone" width="96" height="96" viewBox="0 0 24 24" fill="none" stroke="url(#grad-marca)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
  <defs>
    <linearGradient id="grad-marca" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="var(--marca-a)"/>
      <stop offset="1" stop-color="var(--marca-b)"/>
    </linearGradient>
  </defs>
  <path pathLength="1" d="M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>
</svg>
```
