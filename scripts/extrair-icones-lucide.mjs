// Extracts the Lucide icons the living-system page uses into src/sistema-vivo/icones-lucide.json, one path
// string per icon (circle, rect, line and polyline converted to path). Each element's leading relative moveto
// becomes absolute with the rest kept relative ("m15 9-6 6" -> "M15 9l-6 6"), because joining sub-paths would
// otherwise move them. Usage: node scripts/extrair-icones-lucide.mjs <lucide-react package dir> <output json>
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const base = process.argv[2];
const saida = process.argv[3];
const nomes = ['bot','brain','cpu','database','server','cloud','shield-check','git-branch','git-pull-request','git-merge','code-xml','terminal','search','file-text','mail','message-square','workflow','network','boxes','layers','zap','gauge','timer','circle-check','circle-x','refresh-cw','hourglass','wrench','globe','lock','key-round','users','user','chart-line','activity','rocket','flag','calendar','package','plug','webhook','factory','truck','cog','sparkles','eye','list-checks','container','smartphone','monitor','inbox','route','scan-search','bug','book-open','shopping-cart','headset','radar','warehouse','play','pause','skip-forward','video','circle-dot','satellite','hard-drive','sliders-horizontal','layout-dashboard','link'];
const n = (v) => Number(v);
const NUM = '[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[-+]?\\d+)?';
const absoluto = (d) => {
  const m = d.match(new RegExp('^\\s*m\\s*(' + NUM + ')(?:[\\s,]+|(?=[-+.]))(' + NUM + ')'));
  if (!m) return d;
  const resto = d.slice(m[0].length);
  return 'M' + m[1] + ' ' + m[2] + (/^[\s,]*[-+.\d]/.test(resto) ? 'l' + resto.replace(/^[\s,]+/, '') : resto);
};
const conv = ([tag, a]) => {
  if (tag === 'path') return absoluto(a.d);
  if (tag === 'circle') { const cx = n(a.cx), cy = n(a.cy), r = n(a.r); return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; }
  if (tag === 'ellipse') { const cx = n(a.cx), cy = n(a.cy), rx = n(a.rx), ry = n(a.ry); return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`; }
  if (tag === 'line') return `M${a.x1} ${a.y1}L${a.x2} ${a.y2}`;
  if (tag === 'polyline' || tag === 'polygon') { const p = a.points.trim().split(/[\s,]+/).map(Number); let d = `M${p[0]} ${p[1]}`; for (let i = 2; i < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`; return tag === 'polygon' ? d + 'Z' : d; }
  if (tag === 'rect') {
    const x = n(a.x ?? 0), y = n(a.y ?? 0), w = n(a.width), h = n(a.height);
    const r = Math.min(n(a.rx ?? a.ry ?? 0), w / 2, h / 2);
    if (!r) return `M${x} ${y}h${w}v${h}h${-w}Z`;
    return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
  }
  throw new Error('tag ' + tag);
};
const ler = (nome) => readFileSync(`${base}/dist/esm/icons/${nome}.mjs`, 'utf8').replace(/\r\n/g, '\n');
const icones = {};
const faltam = [];
for (const nome of [...new Set(nomes)]) {
  if (!existsSync(`${base}/dist/esm/icons/${nome}.mjs`)) { faltam.push(nome); continue; }
  let txt = ler(nome);
  const alias = txt.match(/from '\.\/([a-z0-9-]+)\.mjs'/);
  if (!/node:/.test(txt) && alias) txt = ler(alias[1]);
  const m = txt.match(/node: (\[\[.*\]\])\n/) || txt.match(/node: (\[[\s\S]*?\n  \])/);
  if (!m) { faltam.push(`${nome}(formato)`); continue; }
  const node = Function(`return ${m[1]}`)();
  icones[nome] = node.map(conv).join('');
}
const versao = JSON.parse(readFileSync(`${base}/package.json`, 'utf8')).version;
writeFileSync(saida, JSON.stringify({ origem: `lucide-react ${versao}`, licenca: 'ISC (Lucide); partes de Feather sob MIT. Aviso completo em src/sistema-vivo/LICENCAS.txt.', grade: 24, traco: 2, icones }));
console.log(Object.keys(icones).length, 'ícones; faltam:', faltam.join(',') || 'nenhum');
