// Builds the living-system page: one offline HTML file (opens with a double click, no request) that
// inlines the pure algorithms of the repository, the runtime, the icons, the fonts and the spec.
import { readFileSync } from 'node:fs';
import { CAMADAS_DE_DESENHO, ESTADOS_DE_TRABALHO, MEDICAO_CAMADAS } from '../algoritmos/imersivo/sistema-vivo.mjs';
import { UML_DIAGRAMAS } from '../algoritmos/diagramas/uml.mjs';

const aqui = (p) => new URL(p, import.meta.url);
const ler = (p) => readFileSync(aqui(p), 'utf8');

export const ESPEC_PADRAO = JSON.parse(ler('./demo.json'));
const ICONES = JSON.parse(ler('./icones-lucide.json')).icones;

// OKLCH to sRGB hex, reducing chroma until the color fits the gamut (canvas and WebGL read no oklch()).
export function oklchToHex(l, c, h) {
  const conv = (C) => {
    const a = C * Math.cos((h * Math.PI) / 180);
    const b = C * Math.sin((h * Math.PI) / 180);
    const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
      -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
      -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
    ];
  };
  let C = c;
  let rgb = conv(C);
  while (C > 0 && rgb.some((v) => v < -0.0005 || v > 1.0005)) {
    C -= 0.005;
    rgb = conv(Math.max(0, C));
  }
  const gama = (x) => {
    const v = Math.min(1, Math.max(0, x));
    return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
  };
  return `#${rgb.map((v) => Math.round(gama(v) * 255).toString(16).padStart(2, '0')).join('')}`;
}

// Palette of the page: tokens in oklch for the CSS and the same tokens resolved to hex for the canvases.
const TOKENS = {
  fundo: [0.17, 0.035, 240],
  cartao: [0.215, 0.035, 240],
  cartaoClaro: [0.255, 0.04, 238],
  tinta: [0.965, 0.012, 220],
  tinta2: [0.77, 0.03, 225],
  livre: [0.6, 0.03, 235],
  planejando: [0.82, 0.14, 205],
  ferramenta: [0.74, 0.2, 350],
  aguardando: [0.84, 0.15, 80],
  verificando: [0.74, 0.15, 285],
  reprovado: [0.67, 0.22, 28],
  concluido: [0.8, 0.19, 152],
};

export function livingSystemPalette() {
  const hex = Object.fromEntries(Object.entries(TOKENS).map(([k, v]) => [k, oklchToHex(...v)]));
  const css = Object.fromEntries(Object.entries(TOKENS).map(([k, [l, c, h]]) => [k, `oklch(${l} ${c} ${h})`]));
  return {
    css,
    canvas: {
      fundo: hex.fundo, cartao: hex.cartao, cartaoClaro: hex.cartaoClaro, tinta: hex.tinta, tinta2: hex.tinta2,
      linha: 'rgba(120,150,180,0.28)',
      estados: Object.fromEntries(ESTADOS_DE_TRABALHO.map((e) => [e.id, hex[e.id]])),
      acentos: { entrada: hex.planejando, chamada: hex.ferramenta, resposta: hex.aguardando, verificacao: hex.verificando, erro: hex.reprovado, sucesso: hex.concluido },
    },
  };
}

// Brand logos from Simple Icons ("si:<slug>"), when the module is handed in; otherwise a monogram.
function resolverLogos(integracoes, simpleIcons) {
  const avisos = [];
  const itens = integracoes.map((it) => {
    if (typeof it.logo !== 'string' || !it.logo.startsWith('si:')) return it;
    const slug = it.logo.slice(3);
    const nome = `si${slug.charAt(0).toUpperCase()}${slug.slice(1)}`;
    const si = simpleIcons?.[nome];
    if (!si) {
      avisos.push(`${slug}: Simple Icons não disponível ou sem esse slug; entrou o monograma`);
      return { ...it, logo: { monograma: it.nome.slice(0, 3).toUpperCase() } };
    }
    return { ...it, logo: { path: si.path, cor: `#${si.hex}`, largura: 24, altura: 24, titulo: si.title } };
  });
  return { itens, avisos };
}

const escapar = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const svgIcone = (nome, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONES[nome] ?? ICONES['circle-dot']}"/></svg>`;
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

// Algorithms inlined in their own scope (imports removed, exports turned into declarations) and handed
// to the runtime by name, so a helper of a module never collides with a name of the runtime.
function algoritmosEmbutidos() {
  const fontes = ['../algoritmos/diagramas/uml.mjs', '../algoritmos/imersivo/sistema-vivo.mjs'].map(ler);
  const nomes = fontes.flatMap((f) => [...f.matchAll(/^export (?:async )?(?:function|const) ([A-Za-z0-9_]+)/gm)].map((m) => m[1]));
  const corpo = fontes.map((f) => semComentarios(f).replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n');
  return `const { ${nomes.join(', ')} } = (function () {\n${corpo}\nreturn { ${nomes.join(', ')} };\n})();`;
}

const fonte = (arquivo) => readFileSync(aqui(arquivo)).toString('base64');

// Full-line comments leave the inlined code: the page carries only what runs.
const semComentarios = (codigo) => codigo.replace(/^[ \t]*\/\/.*$\n?/gm, '');

// Words wrapped for the reveal by mask: each word clips its own inner span, staggered by --i.
const dividir = (texto, inicio = 0) => escapar(texto).split(' ').map((p, k) => `<span class="word" style="--i:${inicio + k}"><span>${p}</span></span>`).join(' ');

// Three.js for the digital twin: pinned on jsDelivr, loaded by the import map only after the button.
export const THREE_CDN = {
  versao: '0.187.0',
  modulo: 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js',
  nucleo: 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.core.min.js',
  // three.module.min.js imports "./three.core.js" (290 kB gzip); the map sends it to the minified core (106 kB).
  nucleoImportado: 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.core.js',
  integridade: {
    'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js': 'sha384-9bdc/m98xZLhaPIxVG2gNC2aYWzhRmURsrQYkzArHqsLSVeeqWmrumq2FsPRnJEB',
    'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.core.min.js': 'sha384-3j9YQEXY3lwfCB0T8j+4Y3dnA7/9TTX6SzmSRyT9wMgAxNYsftvmGtTZt1QQVmyH',
  },
  kbComprimidos: 196,
};

// Isometric poster of the twin: the same places as the 3D scene, drawn once in SVG; it stands in before
// the button and whenever WebGL or the network is missing.
const posterGemeoSvg = (t, e) => {
  const K = 6.2;
  const iso = (x, y, z) => [400 + (x - z) * 0.866 * K, 232 + (x + z) * 0.5 * K - y * K];
  const pt = (p) => p.map((v) => v.toFixed(1)).join(',');
  const caixa = (x, z, w, d, h, cor, opac = 1) => {
    const a = iso(x - w / 2, h, z - d / 2), b = iso(x + w / 2, h, z - d / 2), c = iso(x + w / 2, h, z + d / 2), dd = iso(x - w / 2, h, z + d / 2);
    const b0 = iso(x + w / 2, 0, z - d / 2), c0 = iso(x + w / 2, 0, z + d / 2), d0 = iso(x - w / 2, 0, z + d / 2);
    return `<g opacity="${opac}"><polygon points="${[a, b, c, dd].map(pt).join(' ')}" fill="${cor}"/><polygon points="${[dd, c, c0, d0].map(pt).join(' ')}" fill="${cor}" fill-opacity=".62"/><polygon points="${[c, b, b0, c0].map(pt).join(' ')}" fill="${cor}" fill-opacity=".4"/></g>`;
  };
  const chao = [iso(-38, 0, -25), iso(38, 0, -25), iso(38, 0, 25), iso(-38, 0, 25)];
  const nE = e.entradas.length;
  const nF = e.ferramentas.length;
  const estados = ['livre', 'planejando', 'ferramenta', 'aguardando', 'verificando', 'concluido', 'livre', 'planejando'];
  const robos = [];
  for (let i = 0; i < 96; i++) {
    const x = -12 + (i % 12) * 2.5 + 1.2;
    const z = -16 + Math.floor(i / 12) * 3.6 + 1.6;
    robos.push(caixa(x, z, 1.1, 1.1, 0.9, t[estados[Math.floor(((i * 0.618) % 1) * estados.length)]]));
  }
  const torre = iso(-20, 0, 0);
  const torreTopo = iso(-20, 7.5, 0);
  const portal = iso(4, 0, 19);
  return `<svg class="gemeo-poster" viewBox="0 0 800 470" role="img" aria-label="Desenho do armazém: docas, torre do orquestrador, frota no pátio, estantes das ferramentas e portal de verificação">
<polygon points="${chao.map(pt).join(' ')}" fill="${t.cartao}" stroke="${t.tinta2}" stroke-opacity=".18"/>
${Array.from({ length: 19 }, (_, k) => `<line x1="${pt(iso(-38 + k * 4.2, 0, -25)).split(',')[0]}" y1="${pt(iso(-38 + k * 4.2, 0, -25)).split(',')[1]}" x2="${pt(iso(-38 + k * 4.2, 0, 25)).split(',')[0]}" y2="${pt(iso(-38 + k * 4.2, 0, 25)).split(',')[1]}" stroke="${t.tinta2}" stroke-opacity=".07"/>`).join('')}
${Array.from({ length: nE }, (_, k) => caixa(-32, -13.5 + (27 / Math.max(1, nE - 1)) * k, 4, 4.6, 0.5, t.planejando, 0.85)).join('')}
<line x1="${torre[0].toFixed(1)}" y1="${torre[1].toFixed(1)}" x2="${torreTopo[0].toFixed(1)}" y2="${torreTopo[1].toFixed(1)}" stroke="${t.planejando}" stroke-width="22" stroke-linecap="round" stroke-opacity=".55"/>
<ellipse cx="${torreTopo[0].toFixed(1)}" cy="${(torreTopo[1] + 12).toFixed(1)}" rx="26" ry="10" fill="none" stroke="${t.planejando}" stroke-width="2.5"/>
${robos.join('')}
${Array.from({ length: nF }, (_, k) => caixa(30, -17 + (34 / Math.max(1, nF - 1)) * k, 2.6, 4.2, 4.4, t.ferramenta, 0.9)).join('')}
<path d="M${(portal[0] - 24).toFixed(1)} ${portal[1].toFixed(1)} a24 22 0 0 1 48 0" fill="none" stroke="${t.verificando}" stroke-width="5"/>
</svg>`;
};

// Layer stack drawn in SVG for the section on draw layers.
const pilhaSvg = (t) => {
  const camadas = [
    ['HTML', 'texto, botões e leitura', t.tinta, 0],
    ['Canvas 2D', 'robôs, pacotes e painéis', t.planejando, 1],
    ['WebGL2', 'fluxo de dados no shader', t.ferramenta, 2],
    ['Fundo', 'grade, brilho e malha', t.verificando, 3],
  ];
  const placa = (y, cor) => `M40 ${y} L200 ${y - 52} L360 ${y} L200 ${y + 52} Z`;
  return `<svg class="pilha" viewBox="0 0 520 380" role="img" aria-label="Pilha de camadas de desenho: HTML por cima, Canvas 2D, WebGL2 e fundo">
<defs>${camadas.map(([, , cor], k) => `<linearGradient id="pl${k}" x1="0" x2="1"><stop offset="0" stop-color="${cor}" stop-opacity=".55"/><stop offset="1" stop-color="${cor}" stop-opacity=".12"/></linearGradient>`).join('')}</defs>
${camadas.map(([nome, papel, cor, k]) => {
    const y = 80 + k * 78;
    return `<g class="placa" style="--k:${k}"><path d="${placa(y, cor)}" fill="url(#pl${k})" stroke="${cor}" stroke-width="1.5"/><path d="M200 ${y - 52} L200 ${y + 52}" stroke="${cor}" stroke-opacity=".25" stroke-dasharray="3 5"/><text x="384" y="${y - 4}" fill="${t.tinta}" font-size="17" font-weight="650">${nome}</text><text x="384" y="${y + 18}" fill="${t.tinta2}" font-size="13.5">${papel}</text></g>`;
  }).join('\n')}
</svg>`;
};

export function livingSystemHtml(espec = {}, { simpleIcons = null, fontes = true } = {}) {
  const e = { ...ESPEC_PADRAO, ...espec };
  const { itens, avisos } = resolverLogos(e.integracoes ?? [], simpleIcons);
  e.integracoes = itens;
  e.agentes = Math.min(e.agentes, e.agentesMax);
  const paleta = livingSystemPalette();
  const { css: t } = paleta;
  const usados = new Set(['boxes', 'circle-dot', 'bot', 'plug', 'workflow', 'list-checks', 'inbox', 'wrench', 'flag', 'git-branch', 'circle-check', 'activity', 'zap', 'timer', 'gauge', 'refresh-cw']);
  for (const x of [...e.entradas, e.nucleo, ...e.ferramentas, ...ESTADOS_DE_TRABALHO]) usados.add(x.icone);
  for (const q of e.roadmap) for (const m of q.marcos) if (m.icone) usados.add(m.icone);
  const icones = Object.fromEntries([...usados].filter((n) => ICONES[n]).map((n) => [n, ICONES[n]]));
  const atos = ['Monta a arquitetura', 'Liga o fluxo', 'Escala a frota', 'Falha e recupera', 'Prova com número', 'Operação contínua'];
  const lenta = e.ferramentas.find((f) => f.id === e.ferramentaLenta)?.nome ?? 'Uma ferramenta';
  const roteiro = [
    { icone: 'layers', titulo: 'Monta a arquitetura', texto: 'As colunas entram uma de cada vez: entrada, orquestração, frota e ferramentas. Quem assiste aprende onde cada peça mora antes de qualquer coisa se mexer, e por isso consegue seguir o primeiro pacote quando o fluxo liga.', olhar: 'a ordem em que as colunas aparecem' },
    { icone: 'activity', titulo: 'Liga o fluxo', texto: 'Uma tarefa entra pelo canal, vai ao orquestrador, desce a um agente, chama uma ferramenta e volta para a verificação. O diagrama UML ao lado da frota desenha as mesmas setas, na mesma ordem, a partir dos eventos dessa tarefa.', olhar: 'o anel tracejado no agente seguido pelo UML' },
    { icone: 'users', titulo: 'Escala a frota', texto: `A frota passa de 12 para ${e.agentes.toLocaleString('pt-BR')} agentes. O robô inteiro vira ícone, depois glifo e depois ponto, conforme o espaço que sobra, e a cor continua contando a etapa. O fluxo de dados passa para a placa de vídeo, que desenha centenas de milhares de pontos sem pesar o quadro.`, olhar: 'a contagem no título da frota e a linha de quadros por segundo' },
    { icone: 'refresh-cw', titulo: 'Falha e recupera', texto: `${lenta} fica três vezes mais lenta e a verificação passa a reprovar mais. A fila do orquestrador cresce, a seta vermelha devolve a tarefa ao agente e ele refaz antes de entregar. Sem esse ato, a demonstração ensinaria que agente acerta sempre.`, olhar: 'a ferramenta em vermelho e as setas que voltam' },
    { icone: 'chart-line', titulo: 'Prova com número', texto: 'Os contadores do alto vêm da própria simulação: tarefas concluídas, vazão por minuto, tempo por tarefa com p95, utilização da frota e reprovações. A semente fica ao lado de cada número, e a mesma semente repete a mesma demonstração.', olhar: 'os contadores que pulsam no alto da cena' },
  ];
  const capacidades = CAMADAS_DE_DESENHO.filter((c) => c.capacidade.desktop60);
  const maxLog = Math.log10(Math.max(...capacidades.map((c) => c.capacidade.desktop60)));
  const corMensagem = [
    ['planejando', 'tarefa entrando e atribuída'], ['ferramenta', 'chamada a uma ferramenta'], ['aguardando', 'resposta da ferramenta'],
    ['verificando', 'pedido de verificação'], ['reprovado', 'reprovação: o agente refaz'], ['concluido', 'aprovação e entrega'],
  ];
  const familia = { estrutura: 'boxes', comportamento: 'git-branch', interacao: 'workflow' };
  for (const n of Object.values(familia)) usados.add(n);
  const fontesCss = fontes
    ? `@font-face{font-family:"Geist";src:url(data:font/woff2;base64,${fonte('./geist-latin.woff2')}) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Geist Mono";src:url(data:font/woff2;base64,${fonte('./geist-mono-latin.woff2')}) format("woff2");font-weight:100 900;font-display:swap}`
    : '';
  const favicon = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${paleta.canvas.fundo}"/><g transform="translate(4 4)" fill="none" stroke="${paleta.canvas.acentos.entrada}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONES.bot}"/></g></svg>`)}`;
  const licencas = ler('./LICENCAS.txt');

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapar(e.titulo)}</title>
<meta name="description" content="${escapar(e.subtitulo)}">
<meta name="generator" content="frontend-2027 sistema-vivo">
<meta name="theme-color" content="${paleta.canvas.fundo}">
<link rel="icon" href="${favicon}">
<script type="importmap">${JSON.stringify({ imports: { three: THREE_CDN.modulo, [THREE_CDN.nucleoImportado]: THREE_CDN.nucleo }, integrity: THREE_CDN.integridade })}</script>
<style>
${fontesCss}
@property --p{syntax:"<number>";inherits:true;initial-value:0}
@property --peso{syntax:"<number>";inherits:true;initial-value:640}
@layer base, pagina;
@layer base{
:root{color-scheme:dark;--fundo:${t.fundo};--cartao:${t.cartao};--cartao-claro:${t.cartaoClaro};--tinta:${t.tinta};--tinta-2:${t.tinta2};
--a1:${t.planejando};--a2:${t.ferramenta};--a3:${t.aguardando};--a4:${t.verificando};--erro:${t.reprovado};--ok:${t.concluido};
--linha:oklch(0.45 0.04 235 / 0.42);--raio:18px;--mola:linear(0,0.03 2%,0.16 6%,0.6 18%,0.93 30%,1.03 40%,1.01 55%,1);
--fonte:"Geist","Segoe UI",sans-serif;--mono:"Geist Mono","Cascadia Mono",monospace}
*{box-sizing:border-box}
html{scroll-padding-top:72px;scroll-snap-type:y proximity}
:root{view-transition-name:none}
}
@layer pagina{
[hidden]{display:none!important}
html{background:var(--fundo)}
body{margin:0;font-family:var(--fonte);color:var(--tinta);font-size:16px;line-height:1.55;-webkit-font-smoothing:antialiased;
background:radial-gradient(1200px 620px at 8% -8%,oklch(0.82 0.14 205 / 0.16),transparent 62%),radial-gradient(900px 520px at 96% 4%,oklch(0.74 0.2 350 / 0.12),transparent 60%),radial-gradient(1000px 700px at 50% 120%,oklch(0.74 0.15 285 / 0.12),transparent 60%),var(--fundo)}
p{text-align:justify;hyphens:auto;margin:0 0 1em}
a{color:var(--a1)}
.ic{width:1.1em;height:1.1em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.topo{max-width:1480px;margin:0 auto;padding:18px 28px 4px;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:10px 44px;align-items:end}
.marca{display:flex;align-items:center;gap:8px;color:var(--tinta-2);font-size:14px;font-weight:540}
.marca .ic{color:var(--a1)}
h1{font-size:clamp(36px,4.4vw,64px);line-height:1.02;letter-spacing:-0.032em;font-weight:680;margin:6px 0 10px;text-wrap:balance}
h1 em{font-style:normal}
h1 em .word>span{background:linear-gradient(90deg in oklch,var(--a1),var(--a4));-webkit-background-clip:text;background-clip:text;color:transparent;font-variation-settings:"wght" var(--peso);animation:sobe .9s var(--mola) both,respira-peso 6s ease-in-out 1.2s infinite alternate;animation-delay:calc(var(--i)*70ms),calc(1.2s + var(--i)*0.4s)}
h1 em .word:nth-child(2)>span{background-image:linear-gradient(90deg in oklch,var(--a4),var(--a2))}
h1 em .word:nth-child(3)>span{background-image:linear-gradient(90deg in oklch,var(--a2),var(--a3))}
.word{display:inline-block;clip-path:inset(-0.08em -0.04em -0.2em -0.04em);vertical-align:top}
.word>span{display:inline-block;animation:sobe .9s var(--mola) both;animation-delay:calc(var(--i)*70ms)}
.secao h2 .word>span{animation:sobe linear forwards;animation-timeline:view();animation-range:entry 0% entry 50%}
@keyframes sobe{from{transform:translateY(105%)}}
@keyframes respira-peso{from{--peso:560}to{--peso:780}}
.sub{color:var(--tinta-2);font-size:15.5px;max-width:66ch;margin:0}
.atos{list-style:none;display:flex;flex-wrap:wrap;gap:6px;padding:0;margin:0 0 12px;counter-reset:ato}
.atos li{counter-increment:ato;position:relative;overflow:hidden;padding:7px 12px 9px;border-radius:999px;border:1px solid var(--linha);font-size:13px;font-weight:560;color:var(--tinta-2);background:oklch(0.21 0.035 240 / 0.7);transition:color .3s,border-color .3s,background .3s}
.atos li::before{content:counter(ato);font-family:var(--mono);font-size:11px;margin-right:7px;opacity:.7}
.atos li::after{content:"";position:absolute;left:0;bottom:0;height:2px;width:calc(var(--p,0)*100%);background:linear-gradient(90deg,var(--a1),var(--a2))}
.atos li[data-estado=agora]{color:var(--tinta);border-color:oklch(0.82 0.14 205 / 0.7);background:oklch(0.82 0.14 205 / 0.12)}
.atos li[data-estado=feito]{color:var(--tinta)}
.narracao{font-size:15.5px;line-height:1.45;min-height:4.4em;margin:0;padding:2px 0 2px 16px;border-left:2px solid var(--a1);color:var(--tinta)}
.barra{position:sticky;top:0;z-index:5;margin:6px 0 0;padding:8px 0;background:color-mix(in oklch,var(--fundo) 68%,transparent);backdrop-filter:blur(16px) saturate(1.4);border-bottom:1px solid color-mix(in oklch,var(--a1) 14%,transparent)}
.barra-dentro{max-width:1480px;margin:0 auto;padding:0 28px;display:flex;gap:16px;align-items:center;justify-content:space-between}
.controles{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.controles:has(.botao[aria-pressed=true]) .botao[data-acao=ato]{box-shadow:0 0 0 2px color-mix(in oklch,var(--a2) 60%,transparent)}
.sumario{display:flex;gap:4px;flex:none}
.sumario a{display:inline-flex;align-items:center;gap:6px;padding:8px 10px;border-radius:10px;color:var(--tinta-2);text-decoration:none;font-size:13px;font-weight:560}
@media (max-width:1599px){.sumario a span{display:none}.sumario a{padding:9px}}
.sumario a:hover,.sumario a[aria-current=true]{color:var(--tinta);background:color-mix(in oklch,var(--a1) 12%,transparent)}
.botao{display:inline-flex;align-items:center;gap:8px;min-height:38px;padding:0 13px;border-radius:12px;border:1px solid var(--linha);background:linear-gradient(180deg,var(--cartao-claro),var(--cartao));color:var(--tinta);font-family:inherit;font-size:13.5px;font-weight:580;cursor:pointer;transition:transform .35s var(--mola),border-color .2s,background .2s}
.botao:hover{border-color:oklch(0.82 0.14 205 / 0.7);transform:translateY(-1px)}
.botao:active{transform:translateY(1px) scale(.98)}
.botao:focus-visible{outline:2px solid var(--a1);outline-offset:2px}
.botao[aria-pressed=true]{background:oklch(0.82 0.14 205 / 0.16);border-color:var(--a1)}
.botao.primario{background:linear-gradient(135deg in oklch,var(--a1),var(--a4));color:var(--fundo);border-color:transparent}
.botao.so-icone{padding:0;width:38px;justify-content:center}
.deslizador{display:inline-flex;align-items:center;gap:10px;padding:0 14px;min-height:38px;border-radius:12px;border:1px solid var(--linha);background:oklch(0.21 0.035 240 / 0.7);font-size:14px;font-weight:560}
.deslizador input{accent-color:var(--a2);width:140px}
.deslizador output{font-family:var(--mono);font-weight:650;min-width:5ch;text-align:right}
#baixar-video{font-weight:600}
.letreiro{max-width:1424px;margin:10px auto 0;height:34px;contain:paint;position:relative;border-radius:12px;border:1px solid var(--linha);background:color-mix(in oklch,var(--cartao) 80%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
.letreiro-trilho{position:absolute;left:0;top:0;height:100%;display:flex;align-items:center;gap:28px;white-space:nowrap;will-change:transform;font-size:13px;color:var(--tinta-2)}
.letreiro-trilho span{display:inline-flex;align-items:center;gap:8px}
.letreiro-trilho b{font-family:var(--mono);font-weight:620;color:var(--tinta)}
.letreiro-trilho i{width:8px;height:8px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c)}
.palco{max-width:1480px;margin:10px auto 0;padding:0 28px;display:grid;gap:12px;grid-template-columns:minmax(0,1.85fr) minmax(340px,1fr);grid-template-areas:"kpi kpi" "arq orb" "arq seq" "road est";grid-template-rows:112px 296px 344px 238px}
.palco:fullscreen{max-width:none;padding:16px;background:var(--fundo);grid-template-rows:112px 1fr 1.15fr 238px;height:100vh}
.painel{position:relative;border-radius:var(--raio);background:linear-gradient(180deg,oklch(0.215 0.035 240 / 0.78),oklch(0.185 0.035 240 / 0.62));border:1px solid var(--linha);overflow:hidden;box-shadow:0 1px 0 oklch(1 0 0 / 0.05) inset,0 40px 90px -44px color-mix(in oklch,var(--a1) 45%,transparent),0 18px 40px -30px color-mix(in oklch,var(--a2) 35%,transparent)}
#p-orbita{box-shadow:0 1px 0 oklch(1 0 0 / 0.05) inset,0 40px 90px -44px color-mix(in oklch,var(--a4) 50%,transparent)}
.painel canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.painel .cgl{pointer-events:none}
.painel.kpi{background:none;border:0;box-shadow:none;border-radius:0}
#p-kpi{grid-area:kpi}#p-arquitetura{grid-area:arq;background:radial-gradient(circle at 1px 1px,oklch(0.6 0.04 230 / 0.16) 1px,transparent 1.4px) 0 0/22px 22px,linear-gradient(180deg,oklch(0.2 0.04 240 / 0.85),oklch(0.17 0.035 240 / 0.7))}
#p-orbita{grid-area:orb}#p-sequencia{grid-area:seq}#p-estados{grid-area:est}#p-roadmap{grid-area:road}
.secao{max-width:1220px;margin:88px auto;padding:0 28px;display:grid;grid-template-columns:minmax(0,0.92fr) minmax(0,1.08fr);gap:28px 56px;align-items:start}
.secao h2{font-size:clamp(28px,2.6vw,40px);line-height:1.1;letter-spacing:-0.02em;font-weight:660;margin:0 0 14px;display:flex;gap:12px;align-items:center;text-wrap:balance}
.secao h2 .ic{color:var(--a1);width:.9em;height:.9em}
.secao p{color:var(--tinta-2);font-size:16.5px}
.legenda{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;list-style:none;padding:0;margin:0}
.legenda li{display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:14px;background:var(--cartao);border:1px solid var(--linha);font-size:14px}
.legenda .ic{color:var(--c);width:20px;height:20px}
.legenda .ponto{width:12px;height:12px;border-radius:50%;background:var(--c);box-shadow:0 0 14px var(--c);flex:none}
.legenda b{font-weight:620;color:var(--tinta)}
.legenda span{color:var(--tinta-2)}
.titulo-lista{font-size:15px;font-weight:620;margin:22px 0 10px;color:var(--tinta)}
.barras{list-style:none;padding:0;margin:0;display:grid;gap:12px}
.barras li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;font-size:14px}
.barras .trilho{grid-column:1/-1;height:10px;border-radius:99px;background:oklch(1 0 0 / 0.06);overflow:hidden}
.barras .trilho i{display:block;height:100%;width:var(--w);border-radius:99px;background:linear-gradient(90deg in oklch,var(--a1),var(--a2));transform-origin:left;animation:crescer 1.2s var(--mola) both}
.barras b{font-family:var(--mono);font-weight:620}
.barras span{color:var(--tinta-2)}
@keyframes crescer{from{transform:scaleX(0)}}
#camadas-ao-vivo{list-style:none;padding:0;margin:0;display:grid;gap:8px}
#camadas-ao-vivo li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;padding:10px 14px;border-radius:12px;background:var(--cartao);border:1px solid var(--linha);font-size:13.5px}
#camadas-ao-vivo .tipo{font-weight:620}#camadas-ao-vivo .qtd{font-family:var(--mono);text-align:right}
#camadas-ao-vivo .camada{color:var(--tinta-2)}#camadas-ao-vivo .pct{color:var(--tinta-2);text-align:right;font-size:12.5px}
#camadas-ao-vivo .medidor{grid-column:1/-1;height:6px;border-radius:9px;background:oklch(1 0 0 / 0.06);overflow:hidden}
#camadas-ao-vivo .medidor i{display:block;height:100%;width:var(--carga);background:var(--a1);transition:width .6s}
.cartoes{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;grid-column:1/-1}
.cartoes article{display:grid;grid-row:span 3;grid-template-rows:subgrid;gap:6px;padding:16px 18px;border-radius:16px;background:linear-gradient(180deg,var(--cartao-claro),var(--cartao));border:1px solid var(--linha);container-type:inline-size;transition:transform .45s var(--mola),border-color .2s}
.cartoes article:hover{transform:translateY(-3px);border-color:color-mix(in oklch,var(--a4) 60%,transparent)}
@container (max-width:240px){.cartoes h3{font-size:15px}.cartoes p{font-size:13.5px}}
.cartoes h3{font-size:16px;margin:0;display:flex;gap:8px;align-items:center;font-weight:640}
.cartoes h3 .ic{color:var(--a4)}
.cartoes p{font-size:14px;margin:0}
.roteiro{max-width:1480px;margin:72px auto 0;padding:0 28px;display:grid;grid-template-columns:minmax(0,0.85fr) minmax(0,1.15fr);gap:0 48px;align-items:start}
.roteiro-titulo{font-size:clamp(28px,2.6vw,40px);line-height:1.1;letter-spacing:-0.02em;font-weight:660;margin:0 0 10px;display:flex;gap:12px;align-items:center;text-wrap:balance}
.roteiro-titulo .ic{color:var(--a2);width:.9em;height:.9em}
.roteiro-intro{color:var(--tinta-2);font-size:16.5px;margin:0 0 8vh}
.ato-bloco{min-height:72vh;display:flex;flex-direction:column;justify-content:center;scroll-snap-align:center;padding:24px 0;opacity:.42;transition:opacity .5s ease,transform .6s var(--mola);transform:translateX(-6px)}
.ato-bloco[data-ativo]{opacity:1;transform:none}
.ato-bloco h3{font-size:clamp(22px,1.9vw,30px);line-height:1.15;margin:0 0 12px;display:flex;gap:10px;align-items:center;font-weight:650}
.ato-bloco h3 .ic{color:var(--a1)}
.ato-bloco p{color:var(--tinta-2);font-size:16.5px}
.ato-numero{font-family:var(--mono);font-size:13px;color:var(--a1);margin:0 0 8px}
.ato-olhar{display:flex;gap:8px;align-items:center;color:var(--tinta);font-weight:560}
.ato-olhar .ic{color:var(--a3)}
.monitor{position:sticky;top:76px;height:min(68vh,620px);margin:0;border-radius:22px;overflow:hidden;border:1px solid var(--linha);background:radial-gradient(circle at 1px 1px,oklch(0.6 0.04 230 / 0.14) 1px,transparent 1.4px) 0 0/22px 22px,linear-gradient(180deg,oklch(0.2 0.04 240),oklch(0.16 0.035 240));box-shadow:0 50px 120px -60px color-mix(in oklch,var(--a1) 55%,transparent),0 0 0 1px oklch(1 0 0 / 0.04) inset}
.monitor canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.monitor figcaption{position:absolute;left:14px;top:12px;padding:7px 12px;border-radius:10px;background:color-mix(in oklch,var(--fundo) 72%,transparent);backdrop-filter:blur(10px);font-size:13.5px;font-weight:600;view-transition-name:legenda-monitor}
#narracao{view-transition-name:narracao}
::view-transition-old(narracao),::view-transition-old(legenda-monitor){animation:.22s ease-in both vt-sai}
::view-transition-new(narracao),::view-transition-new(legenda-monitor){animation:.5s var(--mola) both vt-entra}
@keyframes vt-sai{to{opacity:0;transform:translateY(-6px)}}
@keyframes vt-entra{from{opacity:0;transform:translateY(10px)}}
.gemeo{align-items:center}
.gemeo-palco{position:relative;aspect-ratio:16/10;border-radius:22px;border:1px solid var(--linha);contain:paint;background:linear-gradient(180deg,oklch(0.2 0.04 240),oklch(0.15 0.035 240));box-shadow:0 50px 110px -60px color-mix(in oklch,var(--a2) 50%,transparent)}
.gemeo-poster{position:absolute;inset:0;width:100%;height:100%;transition:opacity .5s ease}
.gemeo-palco.aberto .gemeo-poster{opacity:0;pointer-events:none}
.gemeo-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab}
.gemeo-rotulos span{position:absolute;left:0;top:0;padding:3px 8px;border-radius:8px;background:color-mix(in oklch,var(--fundo) 78%,transparent);border:1px solid var(--linha);font-size:11.5px;font-weight:600;white-space:nowrap;pointer-events:none;transition:opacity .2s}
.gemeo-leitura{position:absolute;left:12px;bottom:10px;margin:0;padding:6px 10px;border-radius:10px;background:color-mix(in oklch,var(--fundo) 76%,transparent);font-family:var(--mono);font-size:11.5px;color:var(--tinta-2);text-align:left}
.linha-botao{margin:6px 0 4px}
.gemeo-aviso{font-size:14px;min-height:1.4em}
.pilha{width:100%;height:auto;margin:8px 0 18px;overflow:visible}
.pilha .placa{animation:flutua 7s ease-in-out infinite alternate;animation-delay:calc(var(--k)*-1.6s)}
.pilha text{font-family:var(--fonte)}
@keyframes flutua{from{transform:translateY(-4px)}to{transform:translateY(6px)}}
.cartoes .anima{color:var(--tinta);font-size:14px;margin:0}
.passos{list-style:none;padding:0;margin:0;display:grid;gap:10px;counter-reset:passo}
.passos li{display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:14px;background:var(--cartao);border:1px solid var(--linha);font-size:15px}
.passos .ic{color:var(--a2);width:22px;height:22px;margin-top:2px}
pre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;padding:18px 20px;border-radius:16px;background:oklch(0.14 0.03 240);border:1px solid var(--linha);overflow:auto;font-family:var(--mono);font-size:13px;line-height:1.6;color:var(--tinta)}
pre .c{color:var(--a3)}
.rodape{max-width:1220px;margin:60px auto 40px;padding:24px 28px 0;border-top:1px solid var(--linha);color:var(--tinta-2);font-size:14px}
.rodape details{margin-top:10px}.rodape summary{cursor:pointer;color:var(--tinta)}
.rodape pre{white-space:pre-wrap;font-size:11.5px;max-height:320px}
}
.dica{position:fixed;z-index:9;max-width:320px;padding:8px 11px;border-radius:10px;background:oklch(0.24 0.04 238 / 0.96);border:1px solid var(--linha);font-size:13px;pointer-events:none;box-shadow:0 12px 30px -10px #000}
@media (max-width:1099px){
.letreiro{margin:10px 12px 0}
.topo{grid-template-columns:minmax(0,1fr);padding:20px 16px 4px}
.barra-dentro{padding:0 16px}
.roteiro{grid-template-columns:minmax(0,1fr);padding:0 16px;margin-top:56px}
.monitor{grid-row:1;top:58px;height:44vh;z-index:2;box-shadow:0 -14px 0 16px var(--fundo),0 30px 60px -30px color-mix(in oklch,var(--a1) 55%,transparent)}
.ato-bloco{min-height:60vh}
.sumario{display:none}
.palco{padding:0 12px;grid-template-columns:minmax(0,1fr);grid-template-areas:"kpi" "arq" "orb" "seq" "est" "road";grid-template-rows:300px 1040px 380px 440px 420px 440px}
.secao{grid-template-columns:minmax(0,1fr);margin:64px auto;padding:0 16px}
.deslizador input{width:120px}
.atos,.controles{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
.atos li,.controles>*{flex:none}
.narracao{min-height:5.8em}
}
</style>
</head>
<body>
<header class="topo">
  <div>
    <div class="marca">${svgIcone('bot')}frontend-2027, laboratório de sistemas vivos</div>
    <h1>${(() => {
      const t = String(e.titulo);
      const k = t.indexOf('ao mesmo tempo');
      if (k < 0) return dividir(t);
      const antes = t.slice(0, k).trim();
      const n = antes ? antes.split(' ').length : 0;
      return `${antes ? `${dividir(antes)} ` : ''}<em>${dividir('ao mesmo tempo', n)}</em>${t.slice(k + 14) ? ` ${dividir(t.slice(k + 14).trim(), n + 3)}` : ''}`;
    })()}</h1>
    <p class="sub">${escapar(e.subtitulo)}</p>
  </div>
  <div>
    <ol class="atos">${atos.map((a) => `<li>${a}</li>`).join('')}</ol>
    <p id="narracao" class="narracao" aria-live="polite"></p>
  </div>
</header>
<div class="barra">
  <div class="barra-dentro">
  <div class="controles" role="toolbar" aria-label="Controles da cena">
    <button class="botao primario" data-acao="ato" type="button">${svgIcone('skip-forward')}<span class="rotulo">Avançar o ato</span></button>
    <button class="botao" data-acao="pausar" type="button" aria-pressed="false">${svgIcone('pause')}<span class="rotulo">Pausar a cena</span></button>
    <button class="botao" data-acao="velocidade" type="button">${svgIcone('gauge')}<span class="rotulo">Velocidade 1x</span></button>
    <label class="deslizador" title="Agentes na frota">${svgIcone('users')}Frota <input id="agentes" type="range" min="0" max="1000" step="1" aria-label="Agentes na frota"><output id="agentes-valor"></output></label>
    <button class="botao" data-acao="fluxo" type="button" aria-pressed="false">${svgIcone('sparkles')}<span class="rotulo">Ocultar o fluxo</span></button>
    <button class="botao" data-acao="gravar" type="button">${svgIcone('video')}<span class="rotulo">Gravar 10 s</span></button>
    <button class="botao so-icone" data-acao="tela-cheia" type="button" aria-label="Abrir a cena em tela cheia" title="Abrir a cena em tela cheia">${svgIcone('monitor')}</button>
    <button class="botao so-icone" data-acao="repetir" type="button" aria-label="Repetir a demonstração do começo" title="Repetir a demonstração do começo">${svgIcone('refresh-cw')}</button>
    <a id="baixar-video" class="botao" hidden>Baixar o vídeo</a>
  </div>
  <nav class="sumario" aria-label="Seções da página">
    <a href="#palco" aria-current="true" title="Cena" aria-label="Cena">${svgIcone('activity')}<span>Cena</span></a>
    <a href="#roteiro" title="Roteiro" aria-label="Roteiro">${svgIcone('flag')}<span>Roteiro</span></a>
    <a href="#gemeo" title="Gêmeo 3D" aria-label="Gêmeo 3D">${svgIcone('boxes')}<span>Gêmeo 3D</span></a>
    <a href="#como-ler" title="Como ler" aria-label="Como ler">${svgIcone('eye')}<span>Como ler</span></a>
    <a href="#camadas" title="Camadas" aria-label="Camadas">${svgIcone('layers')}<span>Camadas</span></a>
    <a href="#uml" title="UML" aria-label="UML">${svgIcone('workflow')}<span>UML</span></a>
    <a href="#gerar" title="Gerar" aria-label="Gerar">${svgIcone('rocket')}<span>Gerar</span></a>
  </nav>
  </div>
</div>
<main>
<div class="letreiro" aria-label="Eventos da simulação em tempo real"><div class="letreiro-trilho" id="letreiro"></div></div>
<section class="palco" id="palco" aria-label="Cena do sistema em operação">
  <div class="painel kpi" id="p-kpi"><canvas class="c2d"></canvas></div>
  <div class="painel" id="p-arquitetura"><canvas class="cgl"></canvas><canvas class="c2d"></canvas></div>
  <div class="painel" id="p-orbita"><canvas class="c2d"></canvas></div>
  <div class="painel" id="p-sequencia"><canvas class="c2d"></canvas></div>
  <div class="painel" id="p-estados"><canvas class="c2d"></canvas></div>
  <div class="painel" id="p-roadmap"><canvas class="c2d"></canvas></div>
</section>

<section class="roteiro" id="roteiro" aria-label="Os cinco atos da demonstração">
  <div class="roteiro-textos">
    <h2 class="roteiro-titulo">${svgIcone('flag')}<span>${dividir('Os cinco atos, um por rolagem')}</span></h2>
    <p class="roteiro-intro">Role devagar: cada bloco leva a cena para o ato que ele explica, e o monitor ao lado mostra a mesma simulação ao vivo.</p>
    ${roteiro.map((a, k) => `<article class="ato-bloco" data-ato="${k}"><p class="ato-numero">Ato ${k + 1} de 5</p><h3>${svgIcone(a.icone)}${a.titulo}</h3><p>${escapar(a.texto)}</p><p class="ato-olhar">${svgIcone('eye')}Olhe para ${escapar(a.olhar)}.</p></article>`).join('')}
  </div>
  <figure class="monitor" id="monitor"><canvas></canvas><figcaption id="monitor-legenda">Ato 1 de 5</figcaption></figure>
</section>

<section class="secao gemeo" id="gemeo">
  <div>
    <h2>${svgIcone('boxes')}<span>${dividir('Gêmeo digital: a mesma frota num armazém em 3D')}</span></h2>
    <p>A cena em 3D lê a mesma simulação da cena acima. Cada robô sai da vaga para a estante da ferramenta que está chamando, leva a caixa até o portal de verificação e volta; quando a verificação reprova, o portal pisca em vermelho e o robô espera ali para refazer. As estantes acendem conforme a fila de espera, e os cubos azuis são as tarefas chegando pelas docas.</p>
    <p>O Three.js ${THREE_CDN.versao} só desce depois do botão, porque pesa cerca de ${THREE_CDN.kbComprimidos} kB comprimidos; antes disso, o desenho ao lado mostra o mesmo armazém sem custo. Robôs, visores e caixas são três malhas instanciadas, uma chamada de desenho por tipo, e as sombras só ligam quando a tela passa de 57 quadros por segundo.</p>
    <div class="linha-botao"><button class="botao primario" id="gemeo-abrir" type="button">${svgIcone('boxes')}<span class="rotulo">Abrir o gêmeo digital em 3D</span></button></div>
    <p class="gemeo-aviso" id="gemeo-aviso" aria-live="polite"></p>
  </div>
  <div class="gemeo-palco" id="gemeo-palco">${posterGemeoSvg(t, e)}</div>
</section>

<section class="secao" id="como-ler">
  <div>
    <h2>${svgIcone('eye')}<span>${dividir('Como ler a cena')}</span></h2>
    <p>Cada robô da frota atende uma tarefa por vez. A cor diz em que etapa ele está, o anel em volta mostra quanto falta para terminar a etapa e a etiqueta rosa aparece enquanto ele espera uma ferramenta. Quando a frota cresce, o robô vira ícone, depois glifo e depois ponto, pelo espaço que sobra na tela, e a cor continua contando a etapa.</p>
    <p>Os pontos que correm pelas linhas são as mensagens das tarefas, e a cor diz o assunto. Por baixo deles passa o fluxo de dados, desenhado pela placa de vídeo: é ele que dá a sensação de volume quando a frota passa de mil agentes.</p>
  </div>
  <div>
    <p class="titulo-lista">Etapas de cada agente</p>
    <ul class="legenda">${ESTADOS_DE_TRABALHO.map((s) => `<li style="--c:${t[s.id]}">${svgIcone(s.icone)}<b>${s.rotulo.charAt(0).toUpperCase() + s.rotulo.slice(1)}</b></li>`).join('')}</ul>
    <p class="titulo-lista">Mensagens entre as peças</p>
    <ul class="legenda">${corMensagem.map(([k, rot]) => `<li style="--c:${t[k]}"><i class="ponto"></i><span>${rot.charAt(0).toUpperCase() + rot.slice(1)}</span></li>`).join('')}</ul>
  </div>
</section>

<section class="secao" id="camadas">
  <div>
    <h2>${svgIcone('layers')}<span>${dividir('Quanto cada tecnologia de desenho aguenta')}</span></h2>
    <p>Cada tecnologia de desenho tem um limite de elementos que se movem a cada quadro antes de a animação engasgar. Medimos no Chromium em ${MEDICAO_CAMADAS.data}, numa máquina com ${MEDICAO_CAMADAS.maquina.split(',').slice(0, 2).join(' e')}: SVG e HTML seguram cerca de 300 elementos, o Canvas 2D 3.000, o PixiJS 100 mil e o WebGL2 com a posição calculada na placa de vídeo passa de 1 milhão.</p>
    <p>Esta cena usa três camadas ao mesmo tempo, cada uma no que faz melhor: texto e botões no HTML, robôs e pacotes no Canvas 2D, fluxo de dados no WebGL2. A lista ao lado acompanha a frota que está na tela e mostra quanto da capacidade medida cada grupo ocupa.</p>
    ${pilhaSvg(t)}
  </div>
  <div>
    <p class="titulo-lista">Agora, nesta tela</p>
    <ul id="camadas-ao-vivo"></ul>
    <p class="titulo-lista">Limite medido a 60 quadros por segundo</p>
    <ul class="barras">${capacidades.map((c) => `<li><span>${c.nome}</span><b>${c.capacidade.desktop60.toLocaleString('pt-BR')}</b><span class="trilho"><i style="--w:${Math.max(6, (Math.log10(c.capacidade.desktop60) / maxLog) * 100).toFixed(1)}%"></i></span></li>`).join('')}</ul>
  </div>
</section>

<section class="secao" id="uml">
  <div>
    <h2>${svgIcone('workflow')}<span>${dividir('Diagramas UML que se mexem com o sistema')}</span></h2>
    <p>O diagrama de sequência ao lado da frota nasce dos eventos da tarefa em foco: cada seta aparece quando a mensagem acontece na simulação, com a barra de ativação de quem está ocupado. Clique num robô para seguir a tarefa dele. A máquina de estados mostra quantos agentes estão em cada etapa e acende a transição a cada passagem.</p>
  </div>
  <div>
    <p>A UML tem 14 tipos de diagrama, e cada um responde a uma pergunta diferente. Os cartões abaixo dizem a pergunta e o que se move quando o sistema está rodando, para escolher o diagrama pela dúvida de quem assiste.</p>
  </div>
  <div class="cartoes">${UML_DIAGRAMAS.map((d) => `<article><h3>${svgIcone(familia[d.familia])}${d.nome}</h3><p>Responde ${escapar(d.pergunta)}.</p><p class="anima">${escapar(d.anima.charAt(0).toUpperCase() + d.anima.slice(1))}.</p></article>`).join('')}</div>
</section>

<section class="secao" id="gerar">
  <div>
    <h2>${svgIcone('rocket')}<span>${dividir('Monte a cena do seu sistema')}</span></h2>
    <p>A página sai de um arquivo JSON com as entradas, as ferramentas, as integrações e o roadmap. Troque os nomes pelos do seu sistema, gere de novo e abra o arquivo com dois cliques: ele roda sem internet e sem instalar nada.</p>
    <ol class="passos">
      <li>${svgIcone('file-text')}<span>Copie <code>src/sistema-vivo/demo.json</code> e troque entradas, ferramentas, integrações e marcos do roadmap.</span></li>
      <li>${svgIcone('terminal')}<span>Gere a página com o comando ao lado.</span></li>
      <li>${svgIcone('gauge')}<span>Confira no canto da cena: 55 quadros por segundo ou mais com a frota no tamanho que você vai mostrar.</span></li>
      <li>${svgIcone('video')}<span>Grave 10 s pelo botão e use o vídeo onde a pessoa só assiste.</span></li>
    </ol>
  </div>
  <pre><span class="c"># plano de camadas, simulação e atos para o pedido</span>
node src/cli.mjs sistema-vivo "frota de 800 agentes com UML e 20 integrações"

<span class="c"># página única, offline, a partir do seu JSON</span>
node src/cli.mjs sistema-vivo --espec meu-sistema.json --html saida/meu-sistema.html

<span class="c"># trecho do JSON</span>
{
  "titulo": "${escapar(e.titulo)}",
  "agentes": ${e.agentes},
  "ferramentaLenta": "${escapar(e.ferramentaLenta)}",
  "integracoes": [
    { "id": "crm", "nome": "CRM", "ferramenta": "banco", "logo": { "monograma": "CRM" } },
    { "id": "github", "nome": "GitHub", "logo": "si:github" }
  ]
}</pre>
</section>
</main>
<footer class="rodape">
  <p>Números da cena: cenário ilustrativo produzido pela simulação determinística com semente ${e.semente}; nenhum deles é medição de produção. Limites das camadas de desenho: medidos em ${MEDICAO_CAMADAS.data} (${escapar(MEDICAO_CAMADAS.maquina)}). Ícones Lucide sob licença ISC e fontes Geist sob a SIL Open Font License 1.1.</p>
  <details><summary>Licenças completas dos recursos incorporados</summary><pre>${escapar(licencas)}</pre></details>
</footer>
<div id="dica" class="dica" hidden></div>
<script>
(function () {
'use strict';
const ESPEC = ${json(e)};
const ICONES = ${json(icones)};
const PALETA = ${json(paleta.canvas)};
${algoritmosEmbutidos()}
${ler('./motor.js')}
${semComentarios(ler('./gemeo.js'))}
})();
</script>
</body>
</html>
`;
  return { html, avisos, bytes: Buffer.byteLength(html), espec: e };
}
