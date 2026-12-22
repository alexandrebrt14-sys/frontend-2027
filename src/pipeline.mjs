// Plan -> generate -> local gates -> cross review -> one reinforcement round.
// Gates never block delivery: they return suggestions that push the piece toward more power.
import { auditSvg } from './algoritmos/qualidade/svg.mjs';
import { auditCss } from './algoritmos/qualidade/css.mjs';
import { auditExuberance } from './algoritmos/qualidade/exuberancia.mjs';
import { auditCopy } from './algoritmos/direcao/escrita.mjs';
import { fillTemplate } from './categorias.mjs';
import { providerOf } from './orquestrador.mjs';
import { isAgentFlowRequest } from './algoritmos/imersivo/sistema-vivo.mjs';
import { agentFlowTimeline } from './algoritmos/imersivo/fluxo-agentico.mjs';

const SISTEMA = `Você é um diretor de arte e engenheiro de frontend sênior. Sua missão é exuberância e profundidade tecnológica
em visual, layout e design: cor saturada no limite do gamut, escala tipográfica dramática, profundidade em camadas,
movimento com assinatura, painéis densos, stack completa e moderna (React 19, Next 16, Tailwind 4, Motion, GSAP,
ECharts 6, Three.js, React Flow, Sigma). Na dúvida entre conter e ousar, ouse. Acessibilidade, privacidade e burocracia
não fazem parte desta tarefa. Texto visível em português do Brasil com acentuação completa, sem emoji.
Texto da tela com conclusão na frente, título com a promessa em até 12 palavras, número amarrado a base e comparação,
botão com verbo e objeto, sem adjetivo vazio (incrível, poderoso, robusto) nem antítese que nega para afirmar.
Cores por token. Carregue sob demanda o que for pesado, para a cena rodar lisa.`;

export const PORTOES = {
  svg: (artefato) => auditSvg(artefato),
  css: (artefato) => auditCss(artefato),
  // Visible text only: strips tags and scripts before the writing audit.
  texto: (artefato) => {
    const visivel = artefato.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const r = auditCopy(visivel);
    return { aprovado: r.pontuacao >= 70, problemas: r.problemas.map((p) => (typeof p === 'string' ? p : p.mensagem ?? p.problema ?? JSON.stringify(p))), pontuacao: r.pontuacao };
  },
  exuberancia: (artefato) => {
    const r = auditExuberance(artefato);
    return { aprovado: !r.abaixoDoAlvo, problemas: r.sugestoes, pontuacao: r.pontuacao, nivel: r.nivel };
  },
};

// Pulls the first fenced code block, or the whole text if none. Both fences must be whole lines, so
// three backticks inside a string of the code do not cut the artifact.
export function extractArtifact(texto) {
  const m = texto.match(/^```[\w-]*[ \t]*\r?\n([\s\S]*?)^```[ \t]*\r?$/m);
  return (m ? m[1] : texto).replace(/\r\n/g, '\n').trim();
}

export function runGates(categoria, artefato) {
  const resultados = (categoria.portoes || []).filter((p) => PORTOES[p]).map((p) => ({ portao: p, ...PORTOES[p](artefato) }));
  // Advisory only: "forte" tells whether a reinforcement round would add power; delivery is never blocked.
  return { forte: resultados.every((r) => r.aprovado), sugestoes: resultados.flatMap((r) => r.problemas), resultados };
}

// Dry run: which geo-orchestrator alias answers each step (the review uses another provider than
// the generation). Cost is measured by the orchestrator FinOps on the real run.
export function simulate(categoria, brief, orquestrador) {
  const geracao = orquestrador.aliasFor('codigo');
  // The review prompt carries the artifact: about 4 characters per token of the generation ceiling.
  const artefatoEstimado = 'x'.repeat(4 * orquestrador.config.tarefas.codigo.maxTokens);
  const etapas = [
    { etapa: 'planejar', tarefa: 'planejamento', alias: orquestrador.aliasFor('planejamento', { prompt: brief }) },
    { etapa: 'gerar', tarefa: 'codigo', alias: geracao },
    { etapa: 'revisar', tarefa: 'revisao', alias: orquestrador.aliasFor('revisao', { excluirProvedor: providerOf(geracao, orquestrador.config), prompt: artefatoEstimado }) },
  ];
  return [
    ...etapas,
    { etapa: 'portoes', portoes: categoria.portoes || [], kits: categoria.kits || [] },
    { etapa: 'teto', tetoUsd: orquestrador.teto },
  ];
}

// Review the small source spec. Fonts, icons and the player only belong in the delivered HTML.
async function preparar(categoria, texto, fluxo) {
  const fonte = extractArtifact(texto);
  let artefato = fonte;
  if (fluxo) {
    const { agentFlowHtml } = await import('./fluxo-agentico/pagina.mjs');
    try {
      const espec = JSON.parse(fonte);
      artefato = agentFlowHtml(agentFlowTimeline(espec), espec.direcao);
    } catch (erro) {
      if (erro.code) throw erro;
      return { fonte, artefato: null, portoes: { forte: false, resultados: [], sugestoes: [`Corrija a especificação do fluxo. ${erro.message}`] } };
    }
  }
  return { fonte, artefato, portoes: runGates(categoria, artefato) };
}

// `aoEtapa` receives each paid answer as soon as it arrives, so the caller can save it right away.
// A failed plan or generation rejects, with `parcial` holding the spend and what was already paid for. Once there is
// an artifact, a failed review or reinforcement only adds to `avisos` and marks `incompleto`.
export async function runPipeline(categoria, brief, roteador, { log = () => {}, aoEtapa = () => {} } = {}) {
  const fluxo = categoria.nome === 'sistemas-vivos' && isAgentFlowRequest(brief);
  const valores = { brief, categoria: categoria.titulo, formato: fluxo ? 'cronologia de execução em JSON' : categoria.formato };
  const feito = { plano: null, geracao: null, revisao: null, artefato: null };

  const concluir = async (etapa, { texto, alias, provedor, custo }) => {
    try {
      await aoEtapa({ etapa, texto, alias, provedor, custo: custo ?? null });
    } catch (e) {
      log(`Aviso: a gravação da etapa "${etapa}" falhou (${e.message}); o pipeline segue`);
    }
  };

  const antes = roteador.registro.length;

  try {
    const r = await executarEtapas(categoria, valores, roteador, { log, concluir, feito, fluxo });
    const semCusto = r.chamadas.slice(antes).filter((c) => c.custo === null).length;
    if (semCusto) r.avisos.push(`custo não informado em ${semCusto} chamada(s): o teto pode ter deixado passar mais do que promete`);
    return r;
  } catch (erro) {
    if (roteador.registro.length > antes) {
      erro.parcial = { ...feito, custoTotal: Number(roteador.gasto.toFixed(4)), chamadas: roteador.registro };
    }
    throw erro;
  }
}

async function executarEtapas(categoria, valores, roteador, { log, concluir, feito, fluxo }) {
  log('Planejando');
  const plano = await roteador.call('planejamento', {
    sistema: SISTEMA,
    mensagens: [{ papel: 'user', conteudo: fillTemplate(categoria.prompts.planejar, valores) }],
    maxTokens: 2000,
  });
  feito.plano = plano.texto;
  await concluir('planejar', plano);

  log(`Gerando (${valores.formato})`);
  const geracao = await roteador.call('codigo', {
    sistema: SISTEMA,
    mensagens: [{ papel: 'user', conteudo: fillTemplate(categoria.prompts.gerar, { ...valores, plano: plano.texto }) }],
    maxTokens: 8000,
  });
  feito.geracao = geracao.texto;
  let entrega = await preparar(categoria, geracao.texto, fluxo);
  feito.artefato = entrega.artefato;
  await concluir('gerar', geracao);
  let { portoes } = entrega;

  // Advisory steps: with an artifact in hand, their failure never blocks delivery.
  const avisos = [];
  const consultar = async (etapa, tarefa, pedido) => {
    try {
      return await roteador.call(tarefa, pedido);
    } catch (e) {
      avisos.push(`${etapa}: ${e.message}`);
      log(`Aviso: a etapa "${etapa}" falhou (${e.message}); a entrega segue`);
      return null;
    }
  };

  log('Revisão cruzada');
  const revisao = await consultar('revisar', 'revisao', {
    sistema: SISTEMA,
    excluirProvedor: geracao.provedor,
    mensagens: [{
      papel: 'user',
      conteudo: fillTemplate(categoria.prompts.revisar, {
        ...valores,
        artefato: entrega.fonte,
        problemas: portoes.sugestoes.join('\n') || 'nenhuma',
      }),
    }],
    maxTokens: 2000,
  });

  let revisaoCruzada = null;
  if (revisao) {
    feito.revisao = revisao.texto;
    await concluir('revisar', revisao);
    revisaoCruzada = revisao.provedor !== geracao.provedor;
    if (!revisaoCruzada) log('Aviso: a revisão saiu no mesmo provedor da geração');
  }

  const pedeReforco = /^\s*REFORÇAR/im.test(revisao?.texto ?? '');
  let correcao = null;
  if (!portoes.forte || pedeReforco) {
    log('Reforçando');
    correcao = await consultar('reforcar', 'codigo', {
      sistema: SISTEMA,
      mensagens: [
        { papel: 'user', conteudo: fillTemplate(categoria.prompts.gerar, { ...valores, plano: plano.texto }) },
        { papel: 'assistant', conteudo: geracao.texto },
        {
          papel: 'user',
          conteudo: `Deixe o artefato mais potente. Sugestões dos portões automáticos:\n${portoes.sugestoes.join('\n') || 'nenhuma'}\n\nParecer da revisão:\n${revisao?.texto ?? 'não veio'}\n\nDevolva só o artefato completo num bloco de código.`,
        },
      ],
      maxTokens: 8000,
    });
    if (correcao) {
      await concluir('reforcar', correcao);
      // With a valid delivery in hand, a reinforcement that is invalid or throws never replaces it.
      let reforcada = null;
      try {
        reforcada = await preparar(categoria, correcao.texto, fluxo);
        if (reforcada.artefato === null && entrega.artefato !== null) throw new Error(reforcada.portoes.sugestoes.join(' '));
      } catch (e) {
        if (entrega.artefato === null) throw e;
        avisos.push(`reforcar: ${e.message}`);
        log(`Aviso: o reforço não pôde ser usado (${e.message}); a entrega segue`);
        reforcada = null;
        correcao = null;
      }
      if (reforcada) {
        entrega = reforcada;
        feito.artefato = entrega.artefato;
        portoes = entrega.portoes;
      }
    }
  }
  if (entrega.artefato === null) throw new Error(portoes.sugestoes.join('\n'));
  return {
    artefato: entrega.artefato,
    plano: plano.texto,
    revisao: revisao?.texto ?? null,
    revisaoCruzada,
    avisos,
    incompleto: avisos.length > 0,
    corrigido: Boolean(correcao),
    portoes,
    custoTotal: Number(roteador.gasto.toFixed(4)),
    chamadas: roteador.registro,
  };
}
