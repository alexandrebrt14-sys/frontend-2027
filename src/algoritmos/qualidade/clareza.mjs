// Local diagnostic heuristics for subtraction and system coherence. No universal density score.
const normalize = (v) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const unique = (xs) => [...new Set(xs)];
const group = (xs, key) => { const m = new Map(); for (const x of xs) { const k = key(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return [...m.values()]; };
const route = (u) => { try { const p = new URL(u); return p.pathname + p.search + p.hash; } catch { return u; } };
const destination = (u, page) => { try { const p = new URL(u, page); return p.origin === new URL(page).origin ? route(p.href) : p.href; } catch { return u; } };

export function refinementIntent(pedido = '', { modo = 'auto' } = {}) {
  if (!['auto', 'limpeza', 'evolucao'].includes(modo)) throw new Error('Modo inválido: use auto, limpeza ou evolucao.');
  if (modo !== 'auto') return modo;
  const texto = normalize(pedido).replace(/\b(?:nao|sem)\s+(?:limpar|simplificar|reduzir|enxugar|remover)\b/g, '');
  return /\b(?:limp(?:ar|e|em|eza)|simplific\w*|enxug\w*|despolu\w*|pol+uicao|excessos?|sobrecarreg\w*|ruido visual|visao sistemica|coerencia do (?:todo|conjunto)|consolidar)\b/.test(texto) ? 'limpeza' : 'evolucao';
}

export const CLARITY_GUIDE = 'orientacoes/qualidade/49-clareza-e-visao-sistemica.md';
export const CLARITY_WAVES = [
  { wave: 1, dominio: 'fundamentos', titulo: 'Identidade e coerência do conjunto', entrega: 'mapa de rotas, tarefas, componentes compartilhados e exceções; hierarquia visual e tokens consolidados', criterio: 'A assinatura da marca permanece; diferenças entre contextos têm motivo e componentes equivalentes usam a mesma origem.' },
  { wave: 2, dominio: 'layout', titulo: 'Hierarquia, navegação e jornadas', entrega: 'ação principal por contexto; navegação agrupada e caminhos de ida e retorno preservados', criterio: 'A tarefa principal continua concluível; ações secundárias permanecem encontráveis e o mesmo rótulo mantém seu significado.' },
  { wave: 3, dominio: 'dados', titulo: 'Conteúdo, dados e redundância', entrega: 'repetições consolidadas e detalhes posicionados pela tarefa; informação única preservada', criterio: 'Cada seção responde a uma pergunta distinta; números, unidades, filtros, exportação e conteúdo necessário continuam disponíveis.' },
  { wave: 4, dominio: 'fundamentos', titulo: 'Atenção, movimento e camadas', entrega: 'efeitos concorrentes reduzidos ou coordenados; movimento funcional e assinatura preservados', criterio: 'Topo, meio e fim têm foco legível; overlays e efeitos não encobrem a tarefa nem disputam atenção simultaneamente.' },
  { wave: 5, dominio: 'qualidade', titulo: 'Consolidação e prova do sistema', entrega: 'correção na origem compartilhada e comparação das mesmas rotas, larguras, estados e tarefas', criterio: 'A melhoria local não desloca o problema para outra rota; código, imports e dependências só saem após confirmar os consumidores.' },
];

export function clarityWavePlan(wave) {
  const spec = CLARITY_WAVES.find((w) => w.wave === wave) ?? { wave, dominio: 'qualidade', titulo: 'Fechamento da clareza', entrega: 'evidências pendentes resolvidas ou explicitadas', criterio: 'Repetir as tarefas e os estados protegidos; encerrar sem acrescentar ornamentos para elevar a nota de exuberância.' };
  return { ...spec, decisoes: [{ decisao: spec.entrega, funcao: 'auditClarity', cli: null }], metas: [spec.criterio, 'Registrar o que foi mantido, fundido, rebaixado, movido ou retirado, com prova e impacto nas outras rotas.'] };
}

export function auditClarity(captura = {}) {
  const amostras = [];
  let esperadas = 0;
  for (const p of captura.paginas ?? []) for (const t of p.telas ?? []) {
    esperadas++;
    const s = t.inspecao?.sistema;
    if (t.navegacao?.ok === false || s?.versao !== 1 || !['acoes', 'secoes', 'componentes', 'navegacao', 'funcoes'].every((k) => Array.isArray(s[k])) || typeof s.truncado !== 'boolean') continue;
    amostras.push({ pagina: p.url, rota: route(t.navegacao?.urlFinal ?? p.url), largura: t.largura, ...t.inspecao.sistema });
  }
  const achados = [];
  const add = (id, wave, area, gap, recomendacao, evidencias) => achados.push({ id, wave, area, dominio: CLARITY_WAVES[wave - 1].dominio,
    gap, recomendacao, evidencias, tipo: 'heuristica', confianca: 'a-confirmar', fonte: 'sistema', severidade: 2, esforco: 2, esforcoEstimado: true,
    funcoes: ['auditClarity'], criterio: CLARITY_WAVES[wave - 1].criterio,
    decisao: 'Confirmar a função na jornada; escolher manter, fundir, rebaixar, mover ou retirar. Nenhuma contagem autoriza exclusão automática.' });
  const proof = (s, extra) => ({ pagina: s.pagina, largura: s.largura, estado: 'inicial', ...extra });
  for (const s of amostras) {
    for (const xs of group((s.acoes ?? []).filter((a) => a.primaria && a.destino), (a) => a.regiao)) {
      if (unique(xs.map((a) => destination(a.destino, s.pagina))).length >= 3) add('acoes-concorrentes', 2, 'conversao', 'Três ou mais destinos com ênfase primária no mesmo contexto', 'Confirmar a tarefa da região e rebaixar ações secundárias; repetição do mesmo CTA ao longo da jornada pode ser útil.', xs.map((a) => proof(s, a)));
    }
    for (const xs of group((s.secoes ?? []).filter((a) => a.caracteres >= 80 && a.assinatura), (a) => a.assinatura)) {
      if (xs.length > 1) add('conteudo-repetido', 3, 'dados', 'Blocos com texto idêntico na mesma página', 'Conferir a repetição no contexto; fundir a explicação e preservar âncoras, detalhes e pontos de decisão necessários.', xs.map((a) => proof(s, a)));
    }
    if (s.camadas?.quantidade >= 2 && s.camadas.fracaoViewport > 0.3) add('camadas-concorrentes', 4, 'profundidade', 'Camadas fixas ou aderentes ocupam mais de 30% da primeira tela', 'Conferir a sobreposição na tarefa; consolidar barras ou mudar sua posição, preservando controles necessários.', [proof(s, s.camadas)]);
    if (s.movimentos?.continuos > 2) add('movimento-concorrente', 4, 'movimento', 'Mais de dois elementos com movimento contínuo na primeira tela', 'Verificar disputa de atenção ao longo do tempo; coordenar ou retirar efeitos redundantes e manter feedback funcional.', [proof(s, s.movimentos)]);
  }
  const componentes = amostras.flatMap((s) => (s.componentes ?? []).map((c) => ({ ...c, ...proof(s, {}), tema: s.tema })));
  for (const xs of group(componentes, (c) => JSON.stringify([c.papel, c.variante, c.tema, c.largura]))) {
    if (unique(xs.map((c) => c.pagina)).length > 1 && unique(xs.map((c) => c.estilo)).length > 1) add('componente-divergente', 1, 'consistencia', 'Componente identificado com a mesma variante tem aparência divergente entre rotas', 'Localizar o componente e token compartilhados; conferir exceções de contexto antes de consolidar na origem.', xs);
  }
  const nav = amostras.flatMap((s) => (s.navegacao ?? []).filter((n) => n.rotulo && n.destino).map((n) => ({ ...n, ...proof(s, {}), destino: destination(n.destino, s.pagina) })));
  for (const xs of group(nav, (n) => JSON.stringify([normalize(n.rotulo), n.regiao, n.largura]))) {
    if (unique(xs.map((n) => n.pagina)).length > 1 && unique(xs.map((n) => n.destino)).length > 1) add('navegacao-divergente', 2, 'fluxos', 'O mesmo rótulo de navegação leva a destinos diferentes entre rotas', 'Conferir contexto e taxonomia; alinhar significado, destino e retorno no componente compartilhado.', xs);
  }
  const pendencias = [];
  if (!amostras.length) pendencias.push('Inventário de clareza não medido; não concluir que a interface está limpa.');
  if (amostras.length < esperadas || amostras.some((s) => s.truncado)) pendencias.push('Inventário parcial: há tela ausente ou teto de coleta atingido.');
  if (unique(amostras.map((s) => s.pagina)).length < 2) pendencias.push('Uma rota não demonstra coerência do produto; inspecionar rotas vizinhas e consumidores no código.');
  if (amostras.some((s) => s.cortado)) pendencias.push('Inventário cortado: a ausência de um item nessas telas não conta como perda.');
  pendencias.push('A captura não conhece a tarefa de negócio nem prova que uma função é dispensável; validar jornadas antes e depois.');
  return { versao: 1, amostras, estado: !amostras.length ? 'nao-medido' : amostras.length < esperadas || amostras.some((s) => s.truncado) ? 'parcial' : 'amostra-medida',
    achados, pendencias,
    decisoes: ['manter', 'fundir', 'rebaixar', 'mover', 'retirar'],
    criterio: 'Reduzir conflitos de atenção e redundância, preservando informação, funções, identidade e continuidade entre rotas. Densidade isolada não é defeito.' };
}

export function compareClarity(antes, depois) {
  const a = antes?.clareza, b = depois?.clareza;
  const motivos = [];
  if (a?.estado !== 'amostra-medida' || b?.estado !== 'amostra-medida') motivos.push('Inventário de clareza ausente ou parcial.');
  const key = (s) => JSON.stringify([s.rota, s.largura, s.tema]);
  const samples = (d) => (d?.amostras ?? []).map(key).sort();
  if (JSON.stringify(samples(a)) !== JSON.stringify(samples(b))) motivos.push('Rotas, larguras ou temas diferentes no inventário.');
  // Cut inventory: marked by `cortado`, or an older one (no mark) truncated at the old ceilings.
  const incompleto = (p) => p.cortado ?? (p.truncado && (p.acoes?.length === 160 || p.navegacao?.length === 100));
  const perdas = [];
  // Absent from a cut inventory: neither present nor lost.
  const naoVerificadas = [];
  for (const s of a?.amostras ?? []) {
    const next = b?.amostras.find((n) => key(s) === key(n));
    if (!next) continue;
    const functions = (p) => unique([...(p.acoes ?? []).map((x) => x.destino ? `destino:${destination(x.destino, p.pagina)}` : `acao:${x.rotulo}`), ...(p.navegacao ?? []).map((x) => `destino:${destination(x.destino, p.pagina)}`), ...(p.funcoes ?? [])]);
    const available = new Set(functions(next));
    for (const f of functions(s)) if (!available.has(f)) (incompleto(s) || incompleto(next) ? naoVerificadas : perdas).push({ pagina: s.pagina, largura: s.largura, funcao: f });
  }
  if (perdas.length) motivos.push('Funções ou destinos observados desapareceram; confirmar substituição e jornada antes de declarar melhoria.');
  const conflicts = (d) => new Set((d?.achados ?? []).map((f) => JSON.stringify([f.id, f.evidencias.map((e) => [route(e.pagina), e.largura, e.regiao ?? e.papel ?? e.alvo ?? '']).sort()])));
  const previous = conflicts(a), current = conflicts(b);
  const resolvidos = [...previous].filter((k) => !current.has(k)).length;
  const novos = [...current].filter((k) => !previous.has(k)).length;
  return { veredito: motivos.length ? 'inconclusiva' : novos ? 'regrediu' : resolvidos ? 'avancou' : 'parada', motivos, perdas, naoVerificadas,
    sinaisAntes: previous.size, sinaisDepois: current.size, resolvidos: motivos.length ? null : resolvidos, novos: motivos.length ? null : novos,
    limite: 'O veredito compara sinais heurísticos de clareza. Conclusão da tarefa e preservação do conteúdo único exigem prova da jornada; nenhum ganho de nota substitui essa prova.' };
}
