// Acceptance criteria of a wave, their check after the measure and the audit of the executor's summary.
// Pure: the diagnoses, the wave and the summary come in, plain data comes out.
import { asData } from '../codigo/fronteira.mjs';
import { compareClarity } from './clareza.mjs';
import { noiseOf } from './premissas.mjs';
import { compareResources } from './diagnostico.mjs';

const TETO_DE_FUNCOES = 20;

const rota = (u) => { try { const p = new URL(u); return p.pathname + p.search + p.hash; } catch { return String(u ?? ''); } };

// "destino /sobre" for the raw function keys compareClarity reports (destino:, acao:, form:, campo:, ...).
export function describeFunction(funcao) {
  const texto = String(funcao ?? '');
  const corte = texto.indexOf(':');
  const tipo = texto.slice(0, corte);
  const alvo = asData(texto.slice(corte + 1), { max: 120 });
  if (tipo === 'destino') return `destino ${alvo}`;
  if (tipo === 'acao') return `ação "${alvo}"`;
  if (tipo === 'form') return `formulário ${alvo}`;
  if (tipo === 'campo') return `campo ${alvo}`;
  return `elemento ${asData(texto, { max: 120 })}`;
}

// Every function of the baseline, by the same rules compareClarity applies: comparing the inventory
// against an emptied copy of itself reports all of them as lost.
function funcoesDaBase(diag) {
  // The baseline against nothing: a cut mark would hide every function it does list.
  const amostras = (diag?.clareza?.amostras ?? []).map(({ cortado, truncado, ...s }) => s);
  const vazias = amostras.map((s) => ({ rota: s.rota, largura: s.largura, tema: s.tema }));
  return compareClarity({ clareza: { amostras } }, { clareza: { amostras: vazias } }).perdas;
}

export function acceptanceCriteria(diag, w) {
  const amostras = diag?.clareza?.amostras ?? [];
  const funcoes = new Map();
  for (const f of funcoesDaBase(diag)) {
    if (f.funcao === 'acao:') continue;
    const chave = JSON.stringify([f.pagina, f.funcao]);
    if (funcoes.has(chave)) continue;
    const daPagina = amostras.filter((s) => s.pagina === f.pagina);
    funcoes.set(chave, {
      pagina: f.pagina, funcao: f.funcao,
      amostras: daPagina.map((s) => ({ rota: s.rota, largura: s.largura, tema: s.tema })),
      principal: daPagina.some((s) => (s.navegacao ?? []).some((n) => { try { return f.funcao === `destino:${destinoDe(n.destino, s.pagina)}`; } catch { return false; } })),
    });
  }
  const deFuncao = [...funcoes.values()]
    .sort((a, b) => Number(b.principal) - Number(a.principal))
    .slice(0, TETO_DE_FUNCOES)
    .map(({ principal, ...alvo }, i) => {
      const verbo = alvo.funcao.startsWith('destino:') ? `continua alcançável a partir de` : 'continua disponível em';
      const artigo = alvo.funcao.startsWith('acao:') ? 'a' : 'o';
      return { id: `funcao-${i + 1}`, tipo: 'funcao', texto: `${artigo} ${describeFunction(alvo.funcao)} ${verbo} ${asData(rota(alvo.pagina), { max: 120 })}`, alvo };
    });
  const deArea = (w?.metasPorArea ?? []).filter((m) => Number.isFinite(m.meta)).map((m) => ({
    id: `area-${m.area}`, tipo: 'wave', texto: `${m.titulo ?? m.area} chega a ${m.meta} ou sobe além do ruído`, alvo: { area: m.area, meta: m.meta },
  }));
  const deInvestigacao = (w?.investigacoes ?? []).filter((p) => p.criterio && p.estado !== 'condicional').map((p) => ({
    id: `investigacao-${p.id}`, tipo: 'wave', texto: `${asData(p.titulo, { max: 80 })}: ${asData(p.criterio, { max: 240 })}`, alvo: { investigacao: p.id },
  }));
  const deRecurso = diag?.brutas?.paginas ? [{ id: 'recursos', tipo: 'recurso', texto: 'nenhum recurso quebrado novo', alvo: {} }] : [];
  return [...deFuncao, ...deRecurso, ...deArea, ...deInvestigacao];
}

// The destination form compareClarity uses: a path inside the same origin, the full address outside.
function destinoDe(u, pagina) {
  const p = new URL(u, pagina);
  return p.origin === new URL(pagina).origin ? p.pathname + p.search + p.hash : p.href;
}

function conferirFuncao(alvo, depois, perdidas, naoVerificadas) {
  const este = (p) => p.pagina === alvo.pagina && p.funcao === alvo.funcao;
  const sumiu = perdidas.filter(este);
  if (sumiu.length) return { passou: false, evidencia: `sumiu em ${[...new Set(sumiu.map((p) => `${p.largura} px`))].join(' e ')}` };
  if (naoVerificadas.some(este)) return { passou: null, evidencia: 'inventário cortado' };
  const chave = (s) => JSON.stringify([s.rota, s.largura, s.tema]);
  const medidas = new Set((depois?.clareza?.amostras ?? []).map(chave));
  return alvo.amostras.length && alvo.amostras.every((s) => medidas.has(chave(s)))
    ? { passou: true, evidencia: 'presente nas mesmas larguras depois da wave' }
    : { passou: null, evidencia: 'rota, largura ou tema fora da amostra depois da wave' };
}

function conferirRecursos(recursos) {
  if (!recursos) return { passou: null, evidencia: 'sem captura bruta para conferir' };
  return recursos.novos.length
    ? { passou: false, evidencia: `falta: ${recursos.novos.slice(0, 5).map((r) => asData(r, { max: 120 })).join(', ')}` }
    : { passou: true, evidencia: 'nenhum arquivo novo sem resposta' };
}

function conferirArea({ area, meta }, comparacao) {
  const a = (comparacao?.areas ?? []).find((x) => x.area === area);
  if (!Number.isFinite(a?.depois)) return { passou: null, evidencia: 'área sem nota depois da wave' };
  const evidencia = `de ${a.antes ?? 'não medida'} para ${a.depois} (meta ${meta})`;
  if (a.depois >= meta) return { passou: true, evidencia };
  if (!Number.isFinite(a.delta)) return { passou: null, evidencia: `${evidencia}; medidas não comparáveis` };
  const ruido = noiseOf(area, comparacao.ruido);
  return { passou: a.delta > ruido, evidencia: `${evidencia}; ruído ${ruido}` };
}

export function checkAcceptance(criterios, antes, depois, comparacao) {
  const inventario = comparacao?.funcoes ? null : compareClarity(antes, depois);
  const perdas = comparacao?.funcoes?.perdidas ?? inventario.perdas;
  const naoVerificadas = comparacao?.funcoes ? comparacao.funcoes.naoVerificadas ?? [] : inventario.naoVerificadas;
  const itens = (criterios ?? []).map(({ id, tipo, texto, alvo }) => ({
    id, tipo, texto,
    ...(tipo === 'funcao' ? conferirFuncao(alvo, depois, perdas, naoVerificadas)
      : tipo === 'recurso' ? conferirRecursos(comparacao?.recursos ?? compareResources(antes, depois))
      : alvo.area ? conferirArea(alvo, comparacao)
        : { passou: null, evidencia: 'critério observável sem medida automática; conferir na página servida' }),
  }));
  return {
    itens,
    perdidas: [...new Set(perdas.map((p) => `${describeFunction(p.funcao)} em ${asData(rota(p.pagina), { max: 120 })}`))],
    // Unmeasured is neither passed nor failed: only a measured failure makes this false.
    todosPassaram: itens.every((i) => i.passou !== false),
  };
}

// ---------- the executor's summary against the record ----------

const caminhoLimpo = (s) => String(s).replace(/\\/g, '/').replace(/^\.\//, '');
const ARQUIVO = /(?:[\w@()[\]$.~-]+\/)*[\w@()[\]$~-]*\.(?:[cm]?[jt]sx?|css|scss|sass|less|html?|mdx?|json|svg|vue|svelte|astro|py|php|rb|go|ya?ml|toml|txt|xml|webp|png|jpe?g|woff2?)(?![\w/])|(?:[\w@()[\]$.~-]+\/)+[\w@()[\]$~-]*\.\w+/gi;
// Selectors, custom properties, colors, color functions and numbers with a CSS unit.
const CITAVEL = /--[\w-]+|#[\w-]{3,}|(?<![\w.])\.[a-z_][\w-]*|(?:oklch|oklab|rgba?|hsla?|cubic-bezier|clamp|linear)\([^()]*\)|(?<![\w.-])\d+(?:\.\d+)?(?:px|rem|em|ms|s|vh|vw|dvh|ch|fr|deg|%)(?![\w])/gi;

function arquivosNaLinha(linha) {
  const texto = caminhoLimpo(linha.replace(/\s+\((?:agente|mtime)\)\s*$/i, '').replace(/[`*]/g, ''));
  const achados = texto.match(ARQUIVO) ?? [];
  // A single word without extension (Dockerfile, LICENSE) is still a file name.
  return achados.length ? achados : /^[\w.@/-]+$/.test(texto) && !/^(?:nenhum|nada)$/i.test(texto) ? [texto] : [];
}

const noRegistro = (arquivo, registro) => registro.some((f) => f === arquivo || f.endsWith(`/${arquivo}`));

function apareceNoDiff(item, diff) {
  const escapado = item.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (new RegExp(`(?<![\\w${/^\d/.test(item) ? '.' : '-'}])${escapado}(?![\\w-])`).test(diff)) return true;
  // A class or id also shows up bare, inside class="..." or id="...".
  const nome = item.match(/^[.#]([a-z_][\w-]*)$/i)?.[1];
  return Boolean(nome) && new RegExp(`(?:class(?:name)?|id)\\s*=[^\\n]*(?<![\\w-])${nome.toLowerCase()}(?![\\w-])`).test(diff);
}

// A null list or diff means the git query failed: nothing is claimed either way. An empty one is evidence.
export function auditSummary(resumo, { arquivosDaWave = [], diffTexto = '' } = {}) {
  const registro = arquivosDaWave?.map(caminhoLimpo) ?? null;
  // Only added lines prove a value: removed and context lines were not written by the wave.
  const diff = String(diffTexto ?? '').split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++ ')).join('\n').toLowerCase();
  const semDiff = diffTexto === null;
  const SEM_PROVA = 'afirmado sem prova no registro';
  const linhas = [];
  const sai = (secao, linha, comprovada, motivo) => linhas.push({ secao, linha, comprovada, motivo });
  for (const linha of resumo?.arquivos ?? []) {
    const citados = arquivosNaLinha(linha);
    if (!registro) sai('Arquivos tocados', linha, null, 'registro de arquivos indisponível');
    else if (!citados.length) sai('Arquivos tocados', linha, null, 'nenhum arquivo citado');
    else if (citados.some((f) => !noRegistro(f, registro))) sai('Arquivos tocados', linha, false, SEM_PROVA);
    else sai('Arquivos tocados', linha, true, 'arquivo no registro da wave');
  }
  for (const [secao, chave] of [['Decisões tomadas', 'decisoes'], ['Valores escolhidos', 'valores']]) {
    for (const linha of resumo?.[chave] ?? []) {
      const arquivos = (linha.match(ARQUIVO) ?? []).map(caminhoLimpo);
      // File names are checked against the record; everything else cited must be in the added lines.
      const resto = linha.replace(ARQUIVO, ' ');
      const valores = [...[...resto.matchAll(/`([^`]+)`/g)].map((m) => m[1].trim()).filter(Boolean), ...(resto.match(CITAVEL) ?? [])];
      const temArquivo = Boolean(registro) && arquivos.some((f) => noRegistro(f, registro));
      if (!valores.length) {
        if (!arquivos.length) sai(secao, linha, null, 'nada conferível por código');
        else if (!registro) sai(secao, linha, null, 'registro de arquivos indisponível');
        else sai(secao, linha, temArquivo, temArquivo ? 'arquivo no registro da wave' : SEM_PROVA);
      } else if (semDiff) sai(secao, linha, null, 'sem diff para conferir');
      // One value in what was added is enough: an honest line often names the old value too ("de 48px para 24px").
      else if (valores.some((v) => apareceNoDiff(v, diff))) sai(secao, linha, true, 'valor presente no que foi acrescentado');
      else sai(secao, linha, false, temArquivo ? 'arquivo no registro, valor citado ausente do que foi acrescentado' : SEM_PROVA);
    }
  }
  return { linhas, semProva: linhas.filter((l) => l.comprovada === false).length };
}
