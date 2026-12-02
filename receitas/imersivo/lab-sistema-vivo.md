# Laboratório de sistema vivo: gerar a cena, adaptar ao seu sistema e medir as camadas de desenho

Esta receita tem duas partes. A primeira gera a página viva deste repositório e mostra onde mexer para levá-la a outro sistema. A segunda é o benchmark que mediu, em 02/12/2026, quantos elementos cada tecnologia de desenho aguenta; rode-o de novo quando a máquina de referência, o navegador ou a versão do PixiJS mudarem, e atualize `CAMADAS_DE_DESENHO` com os números novos.

## 1. Gerar e adaptar a cena

```bash
node src/cli.mjs sistema-vivo "frota de 800 agentes com UML e 20 integrações"   # plano
node src/cli.mjs sistema-vivo --html saida/sistema-vivo/demo.html                 # demonstração padrão
node src/cli.mjs sistema-vivo --espec meu-sistema.json --html saida/meu-sistema.html
```

O JSON segue `src/sistema-vivo/demo.json`. Os campos que mudam a cena:

- `agentes` e `agentesMax`: tamanho da frota no ato "Escala a frota" e teto do controle deslizante.
- `entradas`, `nucleo` e `ferramentas`: as colunas da arquitetura; cada ferramenta tem `peso` (quanto é sorteada) e `icone` (nome do Lucide).
- `ferramentaLenta`: a ferramenta que fica três vezes mais lenta no ato de falha.
- `integracoes`: logos em órbita; `ferramenta` liga o logo à ferramenta que o chama; `logo` aceita `{ "monograma": "CRM" }`, `{ "path": "<caminho SVG 24x24>", "cor": "#hex" }` ou `"si:<slug>"` do Simple Icons.
- `roadmap`: trimestres com dois marcos cada; `roadmapInicio` diz em que trimestre a linha do agora começa.
- `semente`, `servicoMedioS`, `falha` e `utilizacao`: a simulação. A mesma semente repete a mesma demonstração.

Para usar logos de marca, instale o pacote só no projeto que precisa dele (16 MB descompactado) ou aponte um que já exista:

```bash
npm install -D simple-icons@16.39.0
# ou
SIMPLE_ICONS_MODULE=/caminho/para/node_modules/simple-icons/index.mjs node src/cli.mjs sistema-vivo --espec meu-sistema.json --html saida/meu-sistema.html
```

Confira o resultado abrindo o arquivo com dois cliques: a linha de quadros por segundo, no canto da arquitetura, fica em 55 ou mais com a frota no tamanho que você vai mostrar, e o botão "Gravar 10 s" devolve um vídeo para baixar.

## 2. Levar para um app React

```bash
node src/cli.mjs sistema-vivo --modulo src/sistema-vivo/sistema-vivo.mjs --espec meu-sistema.json
cp receitas/imersivo/SistemaVivo.tsx src/sistema-vivo/
```

No app, use o componente com o módulo do PixiJS quando a frota passar de 3.000 robôs e com uma função que importa o Three.js para o gêmeo:

```tsx
import * as PIXI from 'pixi.js';
import { SistemaVivo } from './sistema-vivo/SistemaVivo';

<SistemaVivo espec={{ agentes: 9000, agentesMax: 12000 }} pixi={PIXI} three={() => import('three')} />
```

Confira desmontando e montando o componente: depois de desmontar não sobra nenhum canvas na página, e os quadros por segundo do app não caem a cada nova montagem.

## 3. Benchmark das camadas de desenho

Os dois arquivos abaixo ficam numa pasta própria do laboratório, ao lado de um `node_modules` com `playwright` e `pixi.js@8.23.0`. O HTML recebe o renderizador e a quantidade pela URL (`?r=canvas2d&n=3000`); o script percorre a grade de quantidades, para quando o quadro médio passa de 50 ms e grava o resultado em JSON. Com `SYNC=1`, o desenho na placa de vídeo espera a leitura de um pixel, para a medida incluir o trabalho da placa; `THROT=4` estrangula a CPU em 4x.

```bash
npm install -D playwright pixi.js@8.23.0
node run.mjs                              # todas as camadas, CPU normal e 4x
SYNC=1 RENDS=pixi,webgl2-gpu node run.mjs # placa de vídeo sincronizada
```

### bench.html

```html
<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#06080f;overflow:hidden}#stage{position:absolute;left:0;top:0;width:1440px;height:900px;overflow:hidden}.d{position:absolute;left:0;top:0;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle,rgba(120,200,255,1) 0,rgba(120,200,255,.5) 30%,rgba(120,200,255,0) 70%);mix-blend-mode:screen;will-change:transform}</style></head><body><div id="stage"></div>
<script>
const q=new URLSearchParams(location.search);const R=q.get('r'),N=+q.get('n');const W=1440,H=900;
// pseudo-random determinístico
let s=12345;const rnd=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
// 64 caminhos: 4 pontos (3 segmentos ortogonais alternados H-V-H)
const NP=64;const P=new Float32Array(NP*8);const LEN=new Float32Array(NP);
for(let i=0;i<NP;i++){const x0=40+rnd()*(W-80),y0=40+rnd()*(H-80),x1=40+rnd()*(W-80),y1=40+rnd()*(H-80);
 const pts=[x0,y0,x1,y0,x1,y1,rnd()*(W-80)+40,y1];for(let k=0;k<8;k++)P[i*8+k]=pts[k];
 LEN[i]=Math.abs(pts[2]-pts[0])+Math.abs(pts[5]-pts[3])+Math.abs(pts[6]-pts[4])+1;}
const SPEED=160; // px/s
const ph=new Float32Array(N),sp=new Float32Array(N),pi=new Uint8Array(N);
for(let i=0;i<N;i++){pi[i]=i%64;ph[i]=rnd();sp[i]=SPEED*(0.8+rnd()*0.4);}
// posição em t(s)
const pos=[0,0];
function at(i,t){const p=pi[i],L=LEN[p];let u=((ph[i]+t*sp[i]/L)%1)*L;const b=p*8;
 const a=Math.abs(P[b+2]-P[b]),c=Math.abs(P[b+5]-P[b+3]);
 if(u<a){const f=u/a;pos[0]=P[b]+(P[b+2]-P[b])*f;pos[1]=P[b+1];}
 else if(u<a+c){const f=(u-a)/c;pos[0]=P[b+2];pos[1]=P[b+3]+(P[b+5]-P[b+3])*f;}
 else{const e=Math.abs(P[b+6]-P[b+4])||1;const f=(u-a-c)/e;pos[0]=P[b+4]+(P[b+6]-P[b+4])*f;pos[1]=P[b+5];}}
function sprite(){const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');
 const gr=g.createRadialGradient(8,8,0,8,8,8);gr.addColorStop(0,'rgba(120,200,255,1)');gr.addColorStop(.3,'rgba(120,200,255,.5)');gr.addColorStop(1,'rgba(120,200,255,0)');g.fillStyle=gr;g.fillRect(0,0,16,16);return c;}
const SYNC=q.get('sync')==='1';const rb=new Uint8Array(4);
const stage=document.getElementById('stage');
window.__result=null;window.__info={};
let update=()=>{},draw=()=>{};let ready=false;
async function init(){
 if(R==='svg'){const NS='http://www.w3.org/2000/svg';const svg=document.createElementNS(NS,'svg');svg.setAttribute('width',W);svg.setAttribute('height',H);
  const defs=document.createElementNS(NS,'defs');defs.innerHTML='<radialGradient id="g"><stop offset="0" stop-color="#78c8ff" stop-opacity="1"/><stop offset=".3" stop-color="#78c8ff" stop-opacity=".5"/><stop offset="1" stop-color="#78c8ff" stop-opacity="0"/></radialGradient>';svg.appendChild(defs);
  const els=[];for(let i=0;i<N;i++){const c=document.createElementNS(NS,'circle');c.setAttribute('r',8);c.setAttribute('fill','url(#g)');c.style.mixBlendMode='screen';svg.appendChild(c);els.push(c);}
  stage.appendChild(svg);draw=t=>{for(let i=0;i<N;i++){at(i,t);els[i].setAttribute('cx',pos[0]);els[i].setAttribute('cy',pos[1]);}};
 }else if(R==='dom'){const els=[];const f=document.createDocumentFragment();for(let i=0;i<N;i++){const d=document.createElement('div');d.className='d';f.appendChild(d);els.push(d);}stage.appendChild(f);
  draw=t=>{for(let i=0;i<N;i++){at(i,t);els[i].style.transform='translate3d('+(pos[0]-8)+'px,'+(pos[1]-8)+'px,0)';}};
 }else if(R==='canvas2d'||R==='canvas2d-texto'){const cv=document.createElement('canvas');cv.width=W;cv.height=H;stage.appendChild(cv);const g=cv.getContext('2d');const sp16=sprite();const tx=R==='canvas2d-texto';
  if(tx){g.font='11px sans-serif';}
  draw=t=>{g.globalCompositeOperation='source-over';g.fillStyle='#06080f';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';
   if(tx){g.font='11px sans-serif';g.fillStyle='#9fd8ff';}
   for(let i=0;i<N;i++){at(i,t);g.drawImage(sp16,pos[0]-8,pos[1]-8);if(tx)g.fillText('AG-'+(i%1000).toString().padStart(3,'0'),pos[0]+6,pos[1]+3);}};
 }else if(R==='pixi'){const app=new PIXI.Application();await app.init({width:W,height:H,background:'#06080f',preference:'webgl',antialias:false,resolution:1,autoDensity:false,autoStart:false});stage.appendChild(app.canvas);
  const tex=PIXI.Texture.from(sprite());const pc=new PIXI.ParticleContainer({dynamicProperties:{position:true},blendMode:'add'});
  const ps=[];for(let i=0;i<N;i++){const p=new PIXI.Particle({texture:tex,x:0,y:0,anchorX:.5,anchorY:.5});ps.push(p);pc.addParticle(p);}
  app.stage.addChild(pc);window.__info.pixiRenderer=app.renderer.name||app.renderer.type;
  draw=t=>{for(let i=0;i<N;i++){at(i,t);const p=ps[i];p.x=pos[0];p.y=pos[1];}};
  window.__render=()=>{app.renderer.render(app.stage);if(SYNC){const gl=app.renderer.gl;gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rb);}};window.__flush=()=>{const gl=app.renderer.gl;if(gl){gl.getParameter(gl.VERSION);}};
 }else if(R==='webgl2-gpu'){const cv=document.createElement('canvas');cv.width=W;cv.height=H;stage.appendChild(cv);const gl=cv.getContext('webgl2',{antialias:false,alpha:false});
  const vs=`#version 300 es
precision highp float;in vec3 a;uniform float t;uniform vec4 P[128];uniform float L[64];out float v;
void main(){int p=int(a.x);float len=L[p];float u=fract(a.y+t*a.z/len)*len;vec4 A=P[p*2],B=P[p*2+1];
float s1=abs(A.z-A.x),s2=abs(B.y-A.w),s3=max(abs(B.w-B.x),1.0);vec2 r;
if(u<s1){r=vec2(A.x+(A.z-A.x)*u/s1,A.y);}else if(u<s1+s2){r=vec2(A.z,A.w+(B.y-A.w)*(u-s1)/s2);}else{r=vec2(B.x+(B.w-B.x)*(u-s1-s2)/s3,B.y);}
gl_Position=vec4(r.x/${W}.0*2.0-1.0,1.0-r.y/${H}.0*2.0,0,1);gl_PointSize=16.0;}`;
  const fs=`#version 300 es
precision mediump float;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;float r=length(d)*2.0;float al=r>1.0?0.0:(r<0.4?1.0-r*0.6:0.76*(1.0-(r-0.4)/0.6)*0.65);o=vec4(vec3(.47,.78,1.)*al,al);}`;
  const mk=(ty,src)=>{const sh=gl.createShader(ty);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));return sh;};
  const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,vs));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
  const arr=new Float32Array(N*3);for(let i=0;i<N;i++){arr[i*3]=pi[i];arr[i*3+1]=ph[i];arr[i*3+2]=sp[i];}
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);const loc=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
  gl.uniform4fv(gl.getUniformLocation(pr,'P'),P);gl.uniform1fv(gl.getUniformLocation(pr,'L'),LEN);const tl=gl.getUniformLocation(pr,'t');
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.viewport(0,0,W,H);gl.clearColor(.024,.03,.06,1);
  draw=t=>{gl.uniform1f(tl,t);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,N);if(SYNC)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rb);};
  window.__finish=()=>gl.finish();
 }
 const gc=document.createElement('canvas').getContext('webgl2');const e=gc&&gc.getExtension('WEBGL_debug_renderer_info');
 window.__info.gpu=e?gc.getParameter(e.UNMASKED_RENDERER_WEBGL):'n/a';window.__info.hc=navigator.hardwareConcurrency;ready=true;
}
window.__run=function(warm,meas){return new Promise(res=>{const iv=[],js=[];let last=0,n=0;const t0=performance.now();
 function f(now){const j0=performance.now();draw((j0-t0)/1000);if(window.__render)window.__render();const j1=performance.now();
  if(last){n++;if(n>warm){iv.push(now-last);js.push(j1-j0);}}last=now;
  if(iv.length>=meas){res({iv,js});return;}requestAnimationFrame(f);}
 requestAnimationFrame(f);});};
window.__ready=new Promise(r=>addEventListener('load',()=>init().then(()=>r(true)).catch(e=>{window.__err=String(e&&e.stack||e);r(false);})));
</script>
<script src="../node_modules/pixi.js/dist/pixi.min.js" onerror="window.__pixiErr=1"></script>
</body></html>
```

### run.mjs

```js
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const HEADLESS = process.env.HEADLESS !== '0';
const Ns = (process.env.NS||'100,300,1000,3000,10000,30000,100000,300000,1000000').split(',').map(Number);
const RENDS = (process.env.RENDS||'svg,dom,canvas2d,canvas2d-texto,pixi,webgl2-gpu').split(',');
const THROT = (process.env.THROT||'1,4').split(',').map(Number);
const THROTTLEABLE = ['svg','dom','canvas2d','pixi'];
const args = ['--disable-frame-rate-limit','--disable-gpu-vsync','--ignore-gpu-blocklist','--enable-gpu-rasterization','--use-angle=d3d11'];
if (!HEADLESS) args.push('--window-position=-3000,0');
const browser = await chromium.launch({ headless: HEADLESS, args });
const out = { data:'02/12/2026', modo: HEADLESS?'headless':'janela fora da tela', chromium: browser.version(), resultados: [] };
const file = pathToFileURL(path.resolve('bench.html')).href;
const stat = a => { const s=[...a].sort((x,y)=>x-y); const m=a.reduce((x,y)=>x+y,0)/a.length; return {mean:m,p95:s[Math.min(s.length-1,Math.floor(s.length*0.95))],max:s[s.length-1]}; };
try {
 for (const thr of THROT) for (const r of RENDS) {
  if (thr>1 && !THROTTLEABLE.includes(r)) continue;
  for (const n of Ns) {
   const ctx = await browser.newContext({ viewport:{width:1440,height:900}, deviceScaleFactor:1 });
   const page = await ctx.newPage();
   const errs=[]; page.on('pageerror',e=>errs.push(String(e))); page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
   let rec = { renderer:r, n, cpu:thr };
   try {
    const cdp = await ctx.newCDPSession(page);
    if (thr>1) await cdp.send('Emulation.setCPUThrottlingRate',{rate:thr});
    await page.goto(`${file}?r=${r}&n=${n}&sync=${process.env.SYNC||0}`,{timeout:120000});
    const ok = await Promise.race([page.evaluate(()=>window.__ready), new Promise(res=>setTimeout(()=>res('timeout'),180000))]);
    if (ok!==true) { rec.erro = ok==='timeout'?'init timeout':(await page.evaluate(()=>window.__err)); rec.pixiErr = await page.evaluate(()=>!!window.__pixiErr); out.resultados.push(rec); console.log(JSON.stringify(rec)); await ctx.close(); if(ok==='timeout')break; else break; }
    if (!out.gpu) { const i = await page.evaluate(()=>window.__info); out.gpu=i.gpu; out.hardwareConcurrency=i.hc; console.log('GPU:',i.gpu); }
    const res = await Promise.race([page.evaluate(()=>window.__run(30,120)), new Promise(res=>setTimeout(()=>res(null),90000))]);
    if (!res) { rec.erro='run timeout 90s (>50ms)'; rec.mean=Infinity; }
    else { const a=stat(res.iv), j=stat(res.js); Object.assign(rec,{mean:a.mean,p95:a.p95,max:a.max,jsMean:j.mean,jsP95:j.p95}); if(r==='pixi') rec.pixiRenderer=await page.evaluate(()=>window.__info.pixiRenderer); }
    if (errs.length) rec.consoleErros=errs.slice(0,3);
   } catch(e){ rec.erro=String(e).slice(0,300); rec.mean=Infinity; }
   out.resultados.push(rec); console.log(JSON.stringify(rec));
   await ctx.close().catch(()=>{});
   if (rec.mean>50 || rec.erro) break;
  }
 }
} finally { await browser.close(); }
const suf = process.env.SUF||'';
fs.writeFileSync(`resultado-parcial${suf}.json`, JSON.stringify(out,null,1));
```

O resultado de 02/12/2026 está em `pesquisa/2026-12-sistemas-vivos/medicao-camadas-de-desenho.json`, e a leitura dele, no guia 55 de `orientacoes/imersivo/`.
