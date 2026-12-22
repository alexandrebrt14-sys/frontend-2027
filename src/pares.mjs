// Before and after pairs from a real run of `evoluir`, in the format that marcar.html and `calibrar` read.
import { constants, copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, isAbsolute, join, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';

const POSICOES = ['topo', 'meio', 'fim'];
const IMAGEM = /\.(png|jpe?g|webp)$/i;
const PREFERIDAS = ['antes', 'depois', 'empate', 'nao-mexer'];

const lerJson = (arquivo) => JSON.parse(readFileSync(arquivo, 'utf8').replace(/^\uFEFF/, ''));
// The measured URL may change between measures (production, then a local build): the path identifies the page.
const caminho = (url) => { try { const u = new URL(url); return u.pathname + u.search; } catch { return String(url); } };
const hashDe = (arquivo) => `sha256:${createHash('sha256').update(readFileSync(arquivo)).digest('hex')}`;

const FORA = Symbol('fora');
const dentro = (pasta, arquivo) => {
  const r = relative(realpathSync(pasta), realpathSync(arquivo));
  return r !== '' && r !== '..' && !r.startsWith(`..${sep}`) && !isAbsolute(r);
};

// The file inside the run folder first, so a copied or moved run still works; then the recorded path.
// A capture whose real path leaves the run folder is never exported.
function localizar(corrida, gravado) {
  const arquivo = typeof gravado === 'string' ? gravado : gravado?.arquivo;
  if (typeof arquivo !== 'string' || !IMAGEM.test(arquivo)) return null;
  const existentes = [join(corrida, basename(dirname(arquivo)), basename(arquivo)), arquivo].filter((a) => existsSync(a));
  return existentes.find((a) => dentro(corrida, a)) ?? (existentes.length ? FORA : null);
}

// Crops by position when both sides have them; the whole capture otherwise.
function imagensDoPar(corrida, antes, depois) {
  const recortes = POSICOES.map((posicao) => ({ posicao, antes: localizar(corrida, antes.recortes?.[posicao]), depois: localizar(corrida, depois.recortes?.[posicao]) }))
    .filter((r) => r.antes && r.depois);
  const escolhidas = recortes.length ? recortes : [{ posicao: null, antes: localizar(corrida, antes.arquivo), depois: localizar(corrida, depois.arquivo) }];
  if (escolhidas.some((r) => r.antes === FORA || r.depois === FORA)) return FORA;
  return escolhidas.filter((r) => r.antes && r.depois);
}

// Where the score itself went, whatever the verdict says.
const RUIDO_SEM_REGISTRO = 2;
function notaDa({ antes, depois, ruido }) {
  const delta = depois - antes;
  if (Math.abs(delta) <= (Number.isFinite(ruido?.geral) ? ruido.geral : RUIDO_SEM_REGISTRO)) return 'empate';
  return delta > 0 ? 'depois' : 'antes';
}

const SEM_PAR = ['sem medida', 'não executada', 'pulada', 'desfeita', 'revertida', 'reversão não confirmada'];

// Each measured wave against the measure in force before it: an undone wave does not move that base.
function medidas(corrida) {
  const historico = lerJson(join(corrida, 'historico.json'));
  const diagnostico = (rotulo) => { const a = join(corrida, `diagnostico-${rotulo}.json`); return existsSync(a) ? lerJson(a) : null; };
  let antes = diagnostico('inicial');
  if (!antes) throw new Error(`diagnostico-inicial.json não encontrado em ${corrida}.`);
  const lista = [];
  for (const registro of [...historico].sort((a, b) => a.wave - b.wave)) {
    const revisao = registro.revisao;
    // The wave number goes into a file name.
    if (!Number.isInteger(registro.wave) || registro.wave < 1) continue;
    // An undone wave is skipped before it can move the base.
    if (!revisao?.veredito || SEM_PAR.includes(revisao.veredito)) continue;
    const depois = diagnostico(`wave-${registro.wave}`);
    if (!depois) continue;
    if (Number.isFinite(revisao.antes) && Number.isFinite(revisao.depois)) lista.push({ registro, antes, depois });
    antes = depois;
  }
  return lista;
}

const ehLink = (arquivo) => lstatSync(arquivo, { throwIfNoEntry: false })?.isSymbolicLink() ?? false;

// Never overwrites: the same content is reused, any other one gets the next free name.
function copiarSemSobrescrever(origem, saida, nome, hash) {
  const extensao = extname(origem).toLowerCase();
  for (let n = 1; ; n++) {
    const relativo = `imagens/${nome}${n > 1 ? `-${n}` : ''}${extensao}`;
    const destino = join(saida, relativo);
    try {
      copyFileSync(origem, destino, constants.COPYFILE_EXCL);
      return relativo;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      if (lstatSync(destino).isFile() && hashDe(destino) === hash) return relativo;
    }
  }
}

export function buildPairs({ corrida, saida = join('saida', 'pares') }) {
  if (!existsSync(join(corrida, 'historico.json'))) throw new Error(`historico.json não encontrado em ${corrida}: informe a pasta de uma corrida do evoluir.`);
  const arquivo = join(saida, 'pares.json');
  for (const alvo of [join(saida, 'imagens'), arquivo]) {
    if (ehLink(alvo)) throw new Error(`${alvo} é um link simbólico: escolha outra pasta em --saida.`);
  }
  // An unreadable file stops here: it may hold the owner's choices.
  const lido = existsSync(arquivo) ? lerJson(arquivo) : [];
  const pares = Array.isArray(lido) ? lido : lido.pares ?? (lido.pares = []);
  const chave = (hash) => `${hash?.antes}|${hash?.depois}`;
  const vistos = new Set(pares.map((p) => chave(p.hash)));
  const ids = new Set(pares.map((p) => p.id));
  mkdirSync(join(saida, 'imagens'), { recursive: true });
  let novos = 0;
  let foraDaCorrida = 0;
  for (const { registro, antes, depois } of medidas(corrida)) {
    // The judge of the loop only saw the entry page at 1440 px: its answer goes to that page and width.
    const entrada = caminho(antes.provasCaptura?.[0]?.pagina);
    const juiz = registro.juiz?.estado === 'ok' && PREFERIDAS.includes(registro.juiz.preferida) ? registro.juiz.preferida : null;
    for (const tela of antes.provasCaptura ?? []) {
      const outra = (depois.provasCaptura ?? []).find((t) => t.largura === tela.largura && caminho(t.pagina) === caminho(tela.pagina));
      if (!outra) continue;
      const escolhidas = imagensDoPar(corrida, tela, outra);
      if (escolhidas === FORA) { foraDaCorrida += 1; continue; }
      for (const imagens of escolhidas) {
        const hash = { antes: hashDe(imagens.antes), depois: hashDe(imagens.depois) };
        // Identical images leave nothing to choose.
        if (hash.antes === hash.depois || vistos.has(chave(hash))) continue;
        const base = `p-${createHash('sha256').update(chave(hash)).digest('hex').slice(0, 12)}`;
        let id = base;
        for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
        const destino = Object.fromEntries(['antes', 'depois'].map((lado) => [lado, copiarSemSobrescrever(imagens[lado], saida, `${id}-${lado}`, hash[lado])]));
        pares.push({
          id, pagina: tela.pagina, largura: tela.largura, ...(imagens.posicao ? { posicao: imagens.posicao } : {}),
          antes: destino.antes, depois: destino.depois, escolha: null,
          nota: notaDa(registro.revisao), notaAntes: registro.revisao.antes, notaDepois: registro.revisao.depois, juiz: tela.largura === 1440 && caminho(tela.pagina) === entrada ? juiz : null, hash,
        });
        vistos.add(chave(hash));
        ids.add(id);
        novos += 1;
      }
    }
  }
  writeFileSync(arquivo, `${JSON.stringify(lido, null, 2)}\n`);
  return { arquivo, imagens: join(saida, 'imagens'), novos, total: pares.length, foraDaCorrida };
}
