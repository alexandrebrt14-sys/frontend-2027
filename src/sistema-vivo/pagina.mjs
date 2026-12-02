// Builds the living-system page: one offline HTML file (opens with a double click, no request) that
// inlines the pure algorithms of the repository, the runtime, the icons, the fonts and the spec.
import { readFileSync } from 'node:fs';
import { CAMADAS_DE_DESENHO, ESTADOS_DE_TRABALHO, MEDICAO_CAMADAS } from '../algoritmos/imersivo/sistema-vivo.mjs';
import { UML_DIAGRAMAS } from '../algoritmos/diagramas/uml.mjs';
import { THREE_CDN, escaparHtml, criarIcones, dividirPalavras, cssSistemaVivo, partesDaCena } from './marcacao.mjs';

export { THREE_CDN };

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

const escapar = escaparHtml;
const svgIcone = criarIcones(ICONES);
const dividir = dividirPalavras;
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

// The runtime (motor and twin) as one function: the page mounts it on the document, an app on its element.
const runtimeMontavel = () => `function montarRuntime(RAIZ, ESPEC, ICONES, PALETA, OPCOES = {}) {
${ler('./motor.js')}
${semComentarios(ler('./gemeo.js'))}
return { show, destruir };
}`;

// Full-line comments leave the inlined code: the page carries only what runs.
const semComentarios = (codigo) => codigo.replace(/^[ \t]*\/\/.*$\n?/gm, '');

// Table of contents links of the page sections that only the page has.
const LINKS_PAGINA = [['como-ler', 'Como ler', 'eye'], ['camadas', 'Camadas', 'layers'], ['uml', 'UML', 'workflow'], ['gerar', 'Montar', 'sliders-horizontal']];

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
  const cena = partesDaCena(e, t, svgIcone, { linksExtras: LINKS_PAGINA });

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
${cssSistemaVivo(t)}
</style>
</head>
<body>
${cena.topo}
${cena.barra}
<main>
${cena.letreiro}
${cena.palco}

${cena.roteiro}

${cena.gemeo}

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

<section class="secao editor" id="gerar">
  <div>
    <h2>${svgIcone('sliders-horizontal')}<span>${dividir('Monte a cena do seu sistema')}</span></h2>
    <p>Troque os nomes pelos do seu sistema e aplique: a cena acima remonta com a mesma simulação, agora com as suas entradas, ferramentas, integrações e marcos. O JSON ao lado é o que os comandos usam para gerar a página offline ou o componente React.</p>
    <form id="editor" class="editor-form" novalidate>
      <fieldset><legend>Título e frota</legend>
        <label class="campo">Título<input name="titulo" type="text" maxlength="90" value="${escapar(e.titulo)}"></label>
        <label class="campo">Subtítulo<textarea name="subtitulo" maxlength="320">${escapar(e.subtitulo)}</textarea></label>
        <div class="duas">
          <label class="campo">Agentes no ato de escala<input name="agentes" type="number" min="12" max="2000" step="1" value="${e.agentes}"></label>
          <label class="campo">Máximo no controle<input name="agentesMax" type="number" min="12" max="2000" step="1" value="${e.agentesMax}"></label>
        </div>
      </fieldset>
      <fieldset><legend>Entradas</legend><div class="linhas" data-lista="entradas"></div><button class="botao pequeno" type="button" data-mais="entradas">${svgIcone('inbox')}Acrescentar entrada</button></fieldset>
      <fieldset><legend>Ferramentas</legend><div class="linhas" data-lista="ferramentas"></div><button class="botao pequeno" type="button" data-mais="ferramentas">${svgIcone('wrench')}Acrescentar ferramenta</button></fieldset>
      <fieldset><legend>Integrações</legend><div class="linhas" data-lista="integracoes"></div><button class="botao pequeno" type="button" data-mais="integracoes">${svgIcone('plug')}Acrescentar integração</button></fieldset>
      <fieldset><legend>Roadmap</legend><div class="linhas" data-lista="roadmap"></div><button class="botao pequeno" type="button" data-mais="roadmap">${svgIcone('flag')}Acrescentar trimestre</button></fieldset>
      <div class="linha-botao"><button class="botao primario" type="submit">${svgIcone('play')}Aplicar na cena</button> <button class="botao" type="button" data-acao-editor="exemplo">${svgIcone('refresh-cw')}Voltar ao exemplo</button></div>
      <p class="editor-aviso" id="editor-aviso" aria-live="polite"></p>
    </form>
  </div>
  <div class="editor-saida">
    <div class="linha-botao"><button class="botao" type="button" id="copiar-json">${svgIcone('file-text')}Copiar o JSON</button> <button class="botao" type="button" id="baixar-json">${svgIcone('package')}Baixar o JSON</button></div>
    <pre id="json-saida" aria-label="JSON da cena"></pre>
    <pre><span class="c"># página única, offline, a partir do JSON</span>
node src/cli.mjs sistema-vivo --espec meu-sistema.json --html saida/meu-sistema.html

<span class="c"># módulo e componente para um app React</span>
node src/cli.mjs sistema-vivo --espec meu-sistema.json --modulo src/sistema-vivo/sistema-vivo.mjs</pre>
  </div>
</section>
</main>
<footer class="rodape">
  <p>Números da cena: cenário ilustrativo produzido pela simulação determinística com semente ${e.semente}; nenhum deles é medição de produção. Limites das camadas de desenho: medidos em ${MEDICAO_CAMADAS.data} (${escapar(MEDICAO_CAMADAS.maquina)}). Ícones Lucide sob licença ISC e fontes Geist sob a SIL Open Font License 1.1.</p>
  <details><summary>Licenças completas dos recursos incorporados</summary><pre>${escapar(licencas)}</pre></details>
</footer>
${cena.dica}
<script>
(function () {
'use strict';
${algoritmosEmbutidos()}
${semComentarios(ler('./marcacao.mjs')).replace(/^export /gm, '')}
${runtimeMontavel()}
const ESPEC_INICIAL = ${json(e)};
const ICONES = ${json(ICONES)};
const PALETA = ${json(paleta.canvas)};
const PALETA_CSS = ${json(t)};
const LINKS_EXTRAS = ${json(LINKS_PAGINA)};
window.__vivo = montarRuntime(document, ESPEC_INICIAL, ICONES, PALETA, {});
${semComentarios(ler('./editor.js'))}
})();
</script>
</body>
</html>
`;
  return { html, avisos, bytes: Buffer.byteLength(html), espec: e };
}

// ES module for apps (React, Vue, Svelte or plain JS): the scene markup and its CSS scoped under
// .sistema-vivo, the pure algorithms, every icon and the runtime as montarSistemaVivo(raiz, opcoes), which
// returns destruir(). PixiJS and Three.js come from the app (opcoes.pixi, opcoes.three), so the module
// imports nothing and a bundler never resolves a package the app did not install.
export function livingSystemModule(espec = {}) {
  const e = { ...ESPEC_PADRAO, ...espec };
  const paleta = livingSystemPalette();
  const marcacaoFonte = ler('./marcacao.mjs');
  const js = `// Generated by frontend-2027 (node src/cli.mjs sistema-vivo --modulo <arquivo.mjs>). Do not edit by hand.
// Lucide icons (ISC) inside; licenses in src/sistema-vivo/LICENCAS.txt of the frontend-2027 repository.
${marcacaoFonte}
${algoritmosEmbutidos()}
const ICONES_TODOS = ${json(ICONES)};
const PALETA_CANVAS = ${json(paleta.canvas)};
const PALETA_CSS = ${json(paleta.css)};
export const ESPEC_PADRAO = ${json(e)};
export const cssSistemaVivoEscopado = cssSistemaVivo(PALETA_CSS, { escopo: true });
// Brand logos as "si:<slug>" need Simple Icons at build time; in the browser they become a monogram.
function normalizarEspec(espec = {}) {
  const r = { ...ESPEC_PADRAO, ...espec };
  r.agentesMax = Math.max(r.agentesMax ?? 2000, r.agentes ?? 12);
  r.integracoes = (r.integracoes ?? []).map((it) => (typeof it.logo === 'string' ? { ...it, logo: { monograma: String(it.nome).slice(0, 3).toUpperCase() } } : it));
  return r;
}
export function marcacao(espec = {}, { partes = ['topo', 'barra', 'letreiro', 'palco', 'roteiro', 'gemeo'] } = {}) {
  const p = partesDaCena(normalizarEspec(espec), PALETA_CSS, criarIcones(ICONES_TODOS), { marca: 'Sistema em operação' });
  return partes.map((k) => p[k] ?? '').join(String.fromCharCode(10)) + p.dica;
}
${runtimeMontavel()}
export function montarSistemaVivo(raiz, { espec = {}, pixi = null, three = null } = {}) {
  return montarRuntime(raiz, normalizarEspec(espec), ICONES_TODOS, PALETA_CANVAS, { pixi, three });
}
`;
  const dts = `// Types of the living-system module generated by frontend-2027.
export interface EspecSistemaVivo {
  titulo?: string; subtitulo?: string; semente?: number; agentes?: number; agentesMax?: number;
  servicoMedioS?: number; falha?: number; utilizacao?: number; duracaoS?: number; ferramentaLenta?: string; roadmapInicio?: number;
  entradas?: { id: string; nome: string; icone: string }[];
  nucleo?: { id: string; nome: string; icone: string };
  ferramentas?: { id: string; nome: string; icone: string; peso?: number }[];
  integracoes?: { id: string; nome: string; ferramenta?: string; logo?: string | { monograma?: string; path?: string; cor?: string; largura?: number; altura?: number } }[];
  roadmap?: { rotulo: string; marcos: { nome: string; icone?: string }[] }[];
}
export type ParteDaCena = 'topo' | 'barra' | 'letreiro' | 'palco' | 'roteiro' | 'gemeo';
export declare const ESPEC_PADRAO: Required<EspecSistemaVivo>;
export declare const cssSistemaVivoEscopado: string;
export declare function marcacao(espec?: EspecSistemaVivo, opcoes?: { partes?: ParteDaCena[] }): string;
export declare function montarSistemaVivo(raiz: HTMLElement, opcoes?: { espec?: EspecSistemaVivo; pixi?: unknown; three?: () => Promise<unknown> }): { destruir(): void; show: unknown };
`;
  return { js, dts, bytes: Buffer.byteLength(js) };
}
