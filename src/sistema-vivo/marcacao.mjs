// Markup and CSS of the living scene, as pure string functions with no Node API: the page generator uses
// them at build time and the ES module for apps (React or any other) ships them to the browser. One source
// for both, so the component and the offline page never drift apart.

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

export const escaparHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const criarIcones = (icones) => (nome, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icones[nome] ?? icones['circle-dot']}"/></svg>`;

// Words wrapped for the reveal by mask: each word clips its own inner span, staggered by --i.
export const dividirPalavras = (texto, inicio = 0) => escaparHtml(texto).split(' ').map((p, k) => `<span class="word" style="--i:${inicio + k}"><span>${p}</span></span>`).join(' ');

// Isometric poster of the twin: the same places as the 3D scene, drawn once in SVG; it stands in before
// the button and whenever WebGL or the network is missing.
export function posterGemeoSvg(t, e) {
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
  const linha = (x0, z0, x1, z1) => {
    const [a, b] = iso(x0, 0, z0);
    const [c, d] = iso(x1, 0, z1);
    return `<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" stroke="${t.tinta2}" stroke-opacity=".07"/>`;
  };
  const torre = iso(-20, 0, 0);
  const torreTopo = iso(-20, 7.5, 0);
  const portal = iso(4, 0, 19);
  return `<svg class="gemeo-poster" viewBox="0 0 800 470" role="img" aria-label="Desenho do armazém: docas, torre do orquestrador, frota no pátio, estantes das ferramentas e portal de verificação">
<polygon points="${chao.map(pt).join(' ')}" fill="${t.cartao}" stroke="${t.tinta2}" stroke-opacity=".18"/>
${Array.from({ length: 19 }, (_, k) => linha(-38 + k * 4.2, -25, -38 + k * 4.2, 25)).join('')}
${Array.from({ length: nE }, (_, k) => caixa(-32, -13.5 + (27 / Math.max(1, nE - 1)) * k, 4, 4.6, 0.5, t.planejando, 0.85)).join('')}
<line x1="${torre[0].toFixed(1)}" y1="${torre[1].toFixed(1)}" x2="${torreTopo[0].toFixed(1)}" y2="${torreTopo[1].toFixed(1)}" stroke="${t.planejando}" stroke-width="22" stroke-linecap="round" stroke-opacity=".55"/>
<ellipse cx="${torreTopo[0].toFixed(1)}" cy="${(torreTopo[1] + 12).toFixed(1)}" rx="26" ry="10" fill="none" stroke="${t.planejando}" stroke-width="2.5"/>
${robos.join('')}
${Array.from({ length: nF }, (_, k) => caixa(30, -17 + (34 / Math.max(1, nF - 1)) * k, 2.6, 4.2, 4.4, t.ferramenta, 0.9)).join('')}
<path d="M${(portal[0] - 24).toFixed(1)} ${portal[1].toFixed(1)} a24 22 0 0 1 48 0" fill="none" stroke="${t.verificando}" stroke-width="5"/>
</svg>`;
}

// CSS of the scene. Page mode: global rules in cascade layers, view transitions and proximity snap.
// Scoped mode (apps): every rule inside @scope (.sistema-vivo), html/body/:root mapped to :scope, no view
// transition and a toolbar that does not stick over the host header. Keyframes carry the sv- prefix.
export function cssSistemaVivo(t, { escopo = false } = {}) {
  const vars = `color-scheme:dark;--fundo:${t.fundo};--cartao:${t.cartao};--cartao-claro:${t.cartaoClaro};--tinta:${t.tinta};--tinta-2:${t.tinta2};--a1:${t.planejando};--a2:${t.ferramenta};--a3:${t.aguardando};--a4:${t.verificando};--erro:${t.reprovado};--ok:${t.concluido};--linha:oklch(0.45 0.04 235 / 0.42);--raio:18px;--mola:linear(0,0.03 2%,0.16 6%,0.6 18%,0.93 30%,1.03 40%,1.01 55%,1);--fonte:"Geist","Segoe UI",sans-serif;--mono:"Geist Mono","Cascadia Mono",monospace`;
  const corpo = 'font-family:var(--fonte);color:var(--tinta);font-size:16px;line-height:1.55;-webkit-font-smoothing:antialiased;background:radial-gradient(1200px 620px at 8% -8%,oklch(0.82 0.14 205 / 0.16),transparent 62%),radial-gradient(900px 520px at 96% 4%,oklch(0.74 0.2 350 / 0.12),transparent 60%),radial-gradient(1000px 700px at 50% 120%,oklch(0.74 0.15 285 / 0.12),transparent 60%),var(--fundo)';
  const propriedades = '@property --p{syntax:"<number>";inherits:true;initial-value:0}\n@property --peso{syntax:"<number>";inherits:true;initial-value:640}';
  const quadrosChave = '@keyframes sv-sobe{from{transform:translateY(105%)}}\n@keyframes sv-respira-peso{from{--peso:560}to{--peso:780}}\n@keyframes sv-crescer{from{transform:scaleX(0)}}\n@keyframes sv-flutua{from{transform:translateY(-4px)}to{transform:translateY(6px)}}\n@keyframes sv-vt-sai{to{opacity:0;transform:translateY(-6px)}}\n@keyframes sv-vt-entra{from{opacity:0;transform:translateY(10px)}}';
  const regras = `p{text-align:justify;hyphens:auto;margin:0 0 1em}
a{color:var(--a1)}
.ic{width:1.1em;height:1.1em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.topo{max-width:1480px;margin:0 auto;padding:18px 28px 4px;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:10px 44px;align-items:end}
.marca{display:flex;align-items:center;gap:8px;color:var(--tinta-2);font-size:14px;font-weight:540}
.marca .ic{color:var(--a1)}
h1{font-size:clamp(36px,4.4vw,64px);line-height:1.02;letter-spacing:-0.032em;font-weight:680;margin:6px 0 10px;text-wrap:balance}
h1 em{font-style:normal}
h1 em .word>span{background:linear-gradient(90deg in oklch,var(--a1),var(--a4));-webkit-background-clip:text;background-clip:text;color:transparent;font-variation-settings:"wght" var(--peso);animation:sv-sobe .9s var(--mola) both,sv-respira-peso 6s ease-in-out 1.2s infinite alternate;animation-delay:calc(var(--i)*70ms),calc(1.2s + var(--i)*0.4s)}
h1 em .word:nth-child(2)>span{background-image:linear-gradient(90deg in oklch,var(--a4),var(--a2))}
h1 em .word:nth-child(3)>span{background-image:linear-gradient(90deg in oklch,var(--a2),var(--a3))}
.word{display:inline-block;clip-path:inset(-0.08em -0.04em -0.2em -0.04em);vertical-align:top}
.word>span{display:inline-block;animation:sv-sobe .9s var(--mola) both;animation-delay:calc(var(--i)*70ms)}
.secao h2 .word>span{animation:sv-sobe linear forwards;animation-timeline:view();animation-range:entry 0% entry 50%}
.sub{color:var(--tinta-2);font-size:15.5px;max-width:66ch;margin:0}
.atos{list-style:none;display:flex;flex-wrap:wrap;gap:6px;padding:0;margin:0 0 12px;counter-reset:ato}
.atos li{counter-increment:ato;position:relative;overflow:hidden;padding:7px 12px 9px;border-radius:999px;border:1px solid var(--linha);font-size:13px;font-weight:560;color:var(--tinta-2);background:oklch(0.21 0.035 240 / 0.7);transition:color .3s,border-color .3s,background .3s}
.atos li::before{content:counter(ato);font-family:var(--mono);font-size:11px;margin-right:7px;opacity:.7}
.atos li::after{content:"";position:absolute;left:0;bottom:0;height:2px;width:calc(var(--p,0)*100%);background:linear-gradient(90deg,var(--a1),var(--a2))}
.atos li[data-estado=agora]{color:var(--tinta);border-color:oklch(0.82 0.14 205 / 0.7);background:oklch(0.82 0.14 205 / 0.12)}
.atos li[data-estado=feito]{color:var(--tinta)}
.narracao{font-size:15.5px;line-height:1.45;min-height:4.4em;margin:0;padding:2px 0 2px 16px;border-left:2px solid var(--a1);color:var(--tinta)}
.barra{position:${escopo ? 'relative' : 'sticky'};top:0;z-index:5;margin:6px 0 0;padding:8px 0;background:color-mix(in oklch,var(--fundo) 68%,transparent);backdrop-filter:blur(16px) saturate(1.4);border-bottom:1px solid color-mix(in oklch,var(--a1) 14%,transparent)}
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
.painel .cgl,.painel .cpixi{pointer-events:none}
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
.barras .trilho i{display:block;height:100%;width:var(--w);border-radius:99px;background:linear-gradient(90deg in oklch,var(--a1),var(--a2));transform-origin:left;animation:sv-crescer 1.2s var(--mola) both}
.barras b{font-family:var(--mono);font-weight:620}
.barras span{color:var(--tinta-2)}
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
.monitor figcaption{position:absolute;left:14px;top:12px;padding:7px 12px;border-radius:10px;background:color-mix(in oklch,var(--fundo) 72%,transparent);backdrop-filter:blur(10px);font-size:13.5px;font-weight:600${escopo ? '' : ';view-transition-name:legenda-monitor'}}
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
.pilha .placa{animation:sv-flutua 7s ease-in-out infinite alternate;animation-delay:calc(var(--k)*-1.6s)}
.pilha text{font-family:var(--fonte)}
.cartoes .anima{color:var(--tinta);font-size:14px;margin:0}
.passos{list-style:none;padding:0;margin:0;display:grid;gap:10px;counter-reset:passo}
.passos li{display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:14px;background:var(--cartao);border:1px solid var(--linha);font-size:15px}
.passos .ic{color:var(--a2);width:22px;height:22px;margin-top:2px}
pre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;padding:18px 20px;border-radius:16px;background:oklch(0.14 0.03 240);border:1px solid var(--linha);overflow:auto;font-family:var(--mono);font-size:13px;line-height:1.6;color:var(--tinta)}
pre .c{color:var(--a3)}
.rodape{max-width:1220px;margin:60px auto 40px;padding:24px 28px 0;border-top:1px solid var(--linha);color:var(--tinta-2);font-size:14px}
.rodape details{margin-top:10px}.rodape summary{cursor:pointer;color:var(--tinta)}
.rodape pre{white-space:pre-wrap;font-size:11.5px;max-height:320px}
.editor{align-items:start}
.editor-form{display:grid;gap:14px;margin-top:8px}
.editor-form fieldset{border:1px solid var(--linha);border-radius:16px;padding:12px 14px 14px;margin:0;background:color-mix(in oklch,var(--cartao) 70%,transparent);min-width:0}
.editor-form legend{padding:0 6px;font-weight:640;font-size:14.5px;color:var(--tinta)}
.campo{display:grid;gap:4px;font-size:13px;color:var(--tinta-2);margin:0 0 8px}
.editor-form input,.editor-form textarea,.editor-form select{font:inherit;font-size:14px;color:var(--tinta);background:oklch(0.15 0.03 240);border:1px solid var(--linha);border-radius:10px;padding:7px 10px;min-height:38px;width:100%}
.editor-form textarea{min-height:76px;resize:vertical}
.editor-form input:focus-visible,.editor-form select:focus-visible,.editor-form textarea:focus-visible{outline:2px solid var(--a1);outline-offset:1px}
.duas{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
.linhas{display:grid;gap:8px;margin:4px 0 10px}
.linha-ed{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.linha-ed>label{flex:1 1 130px;display:flex;align-items:center;gap:6px;font-size:13px;color:var(--tinta-2)}
.linha-ed>label.estreito{flex:0 1 92px}
.linha-ed .previa{display:inline-flex;width:30px;height:30px;flex:none;align-items:center;justify-content:center;border-radius:9px;background:color-mix(in oklch,var(--a1) 14%,transparent);color:var(--a1)}
.linha-ed .opcao{flex:0 0 auto;white-space:nowrap}
.linha-ed .opcao input{width:auto;min-height:0}
.botao.pequeno{min-height:34px;padding:0 10px;font-size:13px}
.editor-saida{display:grid;gap:12px;position:sticky;top:76px}
.editor-saida pre{max-height:440px}
.editor-aviso{font-size:14px;color:var(--a3);min-height:1.4em;margin:0}`;
  const dica = '.dica{position:fixed;z-index:9;max-width:320px;padding:8px 11px;border-radius:10px;background:oklch(0.24 0.04 238 / 0.96);border:1px solid var(--linha);font-size:13px;pointer-events:none;box-shadow:0 12px 30px -10px #000}';
  const estreito = `@media (max-width:1099px){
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
}`;
  if (escopo) {
    return `${propriedades}\n${quadrosChave}\n@scope (.sistema-vivo) {\n:scope{${vars};${corpo};display:block}\n*{box-sizing:border-box}\n[hidden]{display:none!important}\n${regras}\n${dica}\n${estreito}\n}`;
  }
  const transicoes = '#narracao{view-transition-name:narracao}\n::view-transition-old(narracao),::view-transition-old(legenda-monitor){animation:.22s ease-in both sv-vt-sai}\n::view-transition-new(narracao),::view-transition-new(legenda-monitor){animation:.5s var(--mola) both sv-vt-entra}';
  return `${propriedades}\n${quadrosChave}\n@layer base, pagina;\n@layer base{\n:root{${vars}}\n*{box-sizing:border-box}\nhtml{scroll-padding-top:72px;scroll-snap-type:y proximity}\n:root{view-transition-name:none}\n}\n@layer pagina{\n[hidden]{display:none!important}\nhtml{background:var(--fundo)}\nbody{margin:0;${corpo}}\n${regras}\n${transicoes}\n}\n${dica}\n${estreito}`;
}

// Parts of the scene. The page joins them with its own sections; an app picks the ones it wants.
export function partesDaCena(e, t, icone, { linksExtras = [], marca = 'frontend-2027, laboratório de sistemas vivos' } = {}) {
  const dividir = dividirPalavras;
  const escapar = escaparHtml;
  const atos = ['Monta a arquitetura', 'Liga o fluxo', 'Escala a frota', 'Falha e recupera', 'Prova com número', 'Operação contínua'];
  const lenta = e.ferramentas.find((f) => f.id === e.ferramentaLenta)?.nome ?? 'Uma ferramenta';
  const roteiro = [
    { icone: 'layers', titulo: 'Monta a arquitetura', texto: 'As colunas entram uma de cada vez: entrada, orquestração, frota e ferramentas. Quem assiste aprende onde cada peça mora antes de qualquer coisa se mexer, e por isso consegue seguir o primeiro pacote quando o fluxo liga.', olhar: 'a ordem em que as colunas aparecem' },
    { icone: 'activity', titulo: 'Liga o fluxo', texto: 'Uma tarefa entra pelo canal, vai ao orquestrador, desce a um agente, chama uma ferramenta e volta para a verificação. O diagrama UML ao lado da frota desenha as mesmas setas, na mesma ordem, a partir dos eventos dessa tarefa.', olhar: 'o anel tracejado no agente seguido pelo UML' },
    { icone: 'users', titulo: 'Escala a frota', texto: `A frota passa de 12 para ${Number(e.agentes).toLocaleString('pt-BR')} agentes. O robô inteiro vira ícone, depois glifo e depois ponto, conforme o espaço que sobra, e a cor continua contando a etapa. O fluxo de dados passa para a placa de vídeo, que desenha centenas de milhares de pontos sem pesar o quadro.`, olhar: 'a contagem no título da frota e a linha de quadros por segundo' },
    { icone: 'refresh-cw', titulo: 'Falha e recupera', texto: `${lenta} fica três vezes mais lenta e a verificação passa a reprovar mais. A fila do orquestrador cresce, a seta vermelha devolve a tarefa ao agente e ele refaz antes de entregar. Sem esse ato, a demonstração ensinaria que agente acerta sempre.`, olhar: 'a ferramenta em vermelho e as setas que voltam' },
    { icone: 'chart-line', titulo: 'Prova com número', texto: 'Os contadores do alto vêm da própria simulação: tarefas concluídas, vazão por minuto, tempo por tarefa com p95, utilização da frota e reprovações. A semente fica ao lado de cada número, e a mesma semente repete a mesma demonstração.', olhar: 'os contadores que pulsam no alto da cena' },
  ];
  const titulo = (() => {
    const s = String(e.titulo);
    const k = s.indexOf('ao mesmo tempo');
    if (k < 0) return dividir(s);
    const antes = s.slice(0, k).trim();
    const n = antes ? antes.split(' ').length : 0;
    return `${antes ? `${dividir(antes)} ` : ''}<em>${dividir('ao mesmo tempo', n)}</em>${s.slice(k + 14) ? ` ${dividir(s.slice(k + 14).trim(), n + 3)}` : ''}`;
  })();
  const link = ([href, rotulo, ic], k) => `<a href="#${href}"${k === 0 ? ' aria-current="true"' : ''} title="${rotulo}" aria-label="${rotulo}">${icone(ic)}<span>${rotulo}</span></a>`;
  const links = [['palco', 'Cena', 'activity'], ['roteiro', 'Roteiro', 'flag'], ['gemeo', 'Gêmeo 3D', 'boxes'], ...linksExtras];
  return {
    topo: `<header class="topo">
  <div>
    <div class="marca">${icone('bot')}${escapar(marca)}</div>
    <h1>${titulo}</h1>
    <p class="sub">${escapar(e.subtitulo)}</p>
  </div>
  <div>
    <ol class="atos">${atos.map((a) => `<li>${a}</li>`).join('')}</ol>
    <p id="narracao" class="narracao" aria-live="polite"></p>
  </div>
</header>`,
    barra: `<div class="barra">
  <div class="barra-dentro">
  <div class="controles" role="toolbar" aria-label="Controles da cena">
    <button class="botao primario" data-acao="ato" type="button">${icone('skip-forward')}<span class="rotulo">Avançar o ato</span></button>
    <button class="botao" data-acao="pausar" type="button" aria-pressed="false">${icone('pause')}<span class="rotulo">Pausar a cena</span></button>
    <button class="botao" data-acao="velocidade" type="button">${icone('gauge')}<span class="rotulo">Velocidade 1x</span></button>
    <label class="deslizador" title="Agentes na frota">${icone('users')}Frota <input id="agentes" type="range" min="0" max="1000" step="1" aria-label="Agentes na frota"><output id="agentes-valor"></output></label>
    <button class="botao" data-acao="fluxo" type="button" aria-pressed="false">${icone('sparkles')}<span class="rotulo">Ocultar o fluxo</span></button>
    <button class="botao" data-acao="gravar" type="button">${icone('video')}<span class="rotulo">Gravar 10 s</span></button>
    <button class="botao so-icone" data-acao="tela-cheia" type="button" aria-label="Abrir a cena em tela cheia" title="Abrir a cena em tela cheia">${icone('monitor')}</button>
    <button class="botao so-icone" data-acao="repetir" type="button" aria-label="Repetir a demonstração do começo" title="Repetir a demonstração do começo">${icone('refresh-cw')}</button>
    <a id="baixar-video" class="botao" hidden>Baixar o vídeo</a>
  </div>
  <nav class="sumario" aria-label="Seções da página">
    ${links.map(link).join('\n    ')}
  </nav>
  </div>
</div>`,
    letreiro: '<div class="letreiro" aria-label="Eventos da simulação em tempo real"><div class="letreiro-trilho" id="letreiro"></div></div>',
    palco: `<section class="palco" id="palco" aria-label="Cena do sistema em operação">
  <div class="painel kpi" id="p-kpi"><canvas class="c2d"></canvas></div>
  <div class="painel" id="p-arquitetura"><canvas class="cgl"></canvas><canvas class="c2d"></canvas></div>
  <div class="painel" id="p-orbita"><canvas class="c2d"></canvas></div>
  <div class="painel" id="p-sequencia"><canvas class="c2d"></canvas></div>
  <div class="painel" id="p-estados"><canvas class="c2d"></canvas></div>
  <div class="painel" id="p-roadmap"><canvas class="c2d"></canvas></div>
</section>`,
    roteiro: `<section class="roteiro" id="roteiro" aria-label="Os cinco atos da demonstração">
  <div class="roteiro-textos">
    <h2 class="roteiro-titulo">${icone('flag')}<span>${dividir('Os cinco atos, um por rolagem')}</span></h2>
    <p class="roteiro-intro">Role devagar: cada bloco leva a cena para o ato que ele explica, e o monitor ao lado mostra a mesma simulação ao vivo.</p>
    ${roteiro.map((a, k) => `<article class="ato-bloco" data-ato="${k}"><p class="ato-numero">Ato ${k + 1} de 5</p><h3>${icone(a.icone)}${a.titulo}</h3><p>${escapar(a.texto)}</p><p class="ato-olhar">${icone('eye')}Olhe para ${escapar(a.olhar)}.</p></article>`).join('')}
  </div>
  <figure class="monitor" id="monitor"><canvas></canvas><figcaption id="monitor-legenda">Ato 1 de 5</figcaption></figure>
</section>`,
    gemeo: `<section class="secao gemeo" id="gemeo">
  <div>
    <h2>${icone('boxes')}<span>${dividir('Gêmeo digital: a mesma frota num armazém em 3D')}</span></h2>
    <p>A cena em 3D lê a mesma simulação da cena acima. Cada robô sai da vaga para a estante da ferramenta que está chamando, leva a caixa até o portal de verificação e volta; quando a verificação reprova, o portal pisca em vermelho e o robô espera ali para refazer. As estantes acendem conforme a fila de espera, e os cubos azuis são as tarefas chegando pelas docas.</p>
    <p>O Three.js ${THREE_CDN.versao} só desce depois do botão, porque pesa cerca de ${THREE_CDN.kbComprimidos} kB comprimidos; antes disso, o desenho ao lado mostra o mesmo armazém sem custo. Robôs, visores e caixas são três malhas instanciadas, uma chamada de desenho por tipo, e as sombras só ligam quando a tela passa de 57 quadros por segundo.</p>
    <div class="linha-botao"><button class="botao primario" id="gemeo-abrir" type="button">${icone('boxes')}<span class="rotulo">Abrir o gêmeo digital em 3D</span></button></div>
    <p class="gemeo-aviso" id="gemeo-aviso" aria-live="polite"></p>
  </div>
  <div class="gemeo-palco" id="gemeo-palco">${posterGemeoSvg(t, e)}</div>
</section>`,
    dica: '<div id="dica" class="dica" hidden></div>',
  };
}


// Spec from the editor form: names trimmed, ASCII ids made from the names and kept unique, counts within what
// the scene draws well, the slow tool and each integration tied to a real tool id. Returns the spec and the
// notes the form shows next to the button.
export const LIMITES_EDITOR = { entradas: 6, ferramentas: 8, integracoes: 24, trimestres: 8, marcos: 3, agentesMin: 12 };

export function especDoEditor(dados = {}, { base = {}, icones = [], tetoAgentes = 2000 } = {}) {
  const avisos = [];
  const texto = (v, max = 80) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
  const slug = (v) => texto(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
  const ids = () => {
    const usados = new Set();
    return (v) => {
      const b = slug(v);
      let id = b;
      for (let k = 2; usados.has(id); k++) id = `${b}-${k}`;
      usados.add(id);
      return id;
    };
  };
  const icone = (v, padrao) => (v && (!icones.length || icones.includes(v)) ? v : padrao);
  const lista = (v, max, nome, chave = 'nome') => {
    const l = (Array.isArray(v) ? v : []).filter((x) => texto(x?.[chave]));
    if (l.length > max) avisos.push(`${nome}: ficaram as ${max} primeiras de ${l.length}.`);
    return l.slice(0, max);
  };
  const idE = ids();
  let entradas = lista(dados.entradas, LIMITES_EDITOR.entradas, 'Entradas').map((e) => ({ id: idE(e.nome), nome: texto(e.nome, 28), icone: icone(e.icone, 'inbox') }));
  if (!entradas.length) {
    entradas = base.entradas ?? [];
    avisos.push('Nenhuma entrada com nome: a cena usa as do exemplo.');
  }
  const idF = ids();
  const ferramentas0 = lista(dados.ferramentas, LIMITES_EDITOR.ferramentas, 'Ferramentas');
  let ferramentas = ferramentas0.map((f) => ({ id: idF(f.nome), nome: texto(f.nome, 28), icone: icone(f.icone, 'wrench'), peso: Math.min(5, Math.max(1, Math.round(Number(f.peso) || 1))) }));
  let ferramentaLenta = ferramentas[ferramentas0.findIndex((f) => f.lenta)]?.id ?? ferramentas[0]?.id;
  if (!ferramentas.length) {
    ferramentas = base.ferramentas ?? [];
    ferramentaLenta = base.ferramentaLenta;
    avisos.push('Nenhuma ferramenta com nome: a cena usa as do exemplo.');
  }
  // The first tool with a name wins when two share it.
  const porNome = {};
  for (const f of ferramentas) for (const k of [f.id, f.nome.toLowerCase()]) if (!(k in porNome)) porNome[k] = f.id;
  const idI = ids();
  const integracoes = lista(dados.integracoes, LIMITES_EDITOR.integracoes, 'Integrações').map((it) => {
    const marca = texto(it.monograma, 40);
    const ferramenta = porNome[texto(it.ferramenta).toLowerCase()];
    return {
      id: idI(it.nome), nome: texto(it.nome, 28),
      ...(ferramenta ? { ferramenta } : {}),
      logo: /^si:[a-z0-9]+$/i.test(marca) ? marca.toLowerCase() : { monograma: (marca || texto(it.nome)).slice(0, 3).toUpperCase() },
    };
  });
  let roadmap = lista(dados.roadmap, LIMITES_EDITOR.trimestres, 'Roadmap', 'rotulo').map((q) => ({
    rotulo: texto(q.rotulo, 14),
    marcos: (q.marcos ?? []).map((m) => texto(m, 26)).filter(Boolean).slice(0, LIMITES_EDITOR.marcos).map((nome) => ({ nome, icone: 'flag' })),
  }));
  if (!roadmap.length) roadmap = base.roadmap ?? [];
  const pedidos = Math.round(Number(dados.agentes) || base.agentes || 48);
  const agentes = Math.min(tetoAgentes, Math.max(LIMITES_EDITOR.agentesMin, pedidos));
  if (pedidos > tetoAgentes) avisos.push(`Acima de ${tetoAgentes.toLocaleString('pt-BR')} robôs a página perde quadros; para frotas maiores, use o componente React com PixiJS.`);
  const agentesMax = Math.min(tetoAgentes, Math.max(agentes, Math.round(Number(dados.agentesMax) || base.agentesMax || agentes)));
  return {
    espec: {
      ...base,
      titulo: texto(dados.titulo, 90) || base.titulo,
      subtitulo: texto(dados.subtitulo, 320) || base.subtitulo,
      agentes, agentesMax, entradas, ferramentas, ferramentaLenta, integracoes, roadmap,
      roadmapInicio: Math.min(base.roadmapInicio ?? 1.4, Math.max(0, roadmap.length - 1)),
    },
    avisos,
  };
}
