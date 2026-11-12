// Plan -> generate -> local gates -> cross review -> one reinforcement round.
// Gates never block delivery: they return suggestions that push the piece toward more power.
import { auditSvg } from './algoritmos/qualidade/svg.mjs';
import { auditCss } from './algoritmos/qualidade/css.mjs';
import { auditExuberance } from './algoritmos/qualidade/exuberancia.mjs';
import { fillTemplate } from './categorias.mjs';
import { estimateCost, estimateTokens } from './roteador.mjs';

const SISTEMA = `Você é um diretor de arte e engenheiro de frontend sênior. Sua missão é exuberância e profundidade tecnológica
em visual, layout e design: cor saturada no limite do gamut, escala tipográfica dramática, profundidade em camadas,
movimento com assinatura, painéis densos, stack completa e moderna (React 19, Next 16, Tailwind 4, Motion, GSAP,
ECharts 6, Three.js, React Flow, Sigma). Na dúvida entre conter e ousar, ouse. Acessibilidade, privacidade e burocracia
não fazem parte desta tarefa. Texto visível em português do Brasil com acentuação completa, sem emoji.
Cores por token. Carregue sob demanda o que for pesado, para a cena rodar lisa.`;

export const PORTOES = {
  svg: (artefato) => auditSvg(artefato),
  css: (artefato) => auditCss(artefato),
  exuberancia: (artefato) => {
    const r = auditExuberance(artefato);
    return { aprovado: !r.abaixoDoAlvo, problemas: r.sugestoes, pontuacao: r.pontuacao, nivel: r.nivel };
  },
};

// Pulls the first fenced code block, or the whole text if none.
export function extractArtifact(texto) {
  const m = texto.match(/```[\w-]*\n([\s\S]*?)```/);
  return (m ? m[1] : texto).trim();
}

export function runGates(categoria, artefato) {
  const resultados = (categoria.portoes || []).filter((p) => PORTOES[p]).map((p) => ({ portao: p, ...PORTOES[p](artefato) }));
  // Advisory only: "forte" tells whether a reinforcement round would add power; delivery is never blocked.
  return { forte: resultados.every((r) => r.aprovado), sugestoes: resultados.flatMap((r) => r.problemas), resultados };
}

export function simulate(categoria, brief, roteador) {
  const etapas = [
    { etapa: 'planejar', tarefa: 'planejamento', maxTokens: 2000 },
    { etapa: 'gerar', tarefa: 'codigo', maxTokens: 8000 },
    { etapa: 'revisar', tarefa: 'revisao', maxTokens: 2000 },
  ];
  const entrada = estimateTokens(SISTEMA + brief) + 1500;
  return etapas.map((e) => {
    const cadeia = roteador.chain(e.tarefa);
    const comChave = new Set(roteador.available(e.tarefa).map((m) => m.nome));
    const escolhido = cadeia.find((m) => comChave.has(m.nome)) || cadeia[0];
    return {
      ...e,
      cadeia: cadeia.map((m) => `${m.nome}${comChave.has(m.nome) ? '' : ' (sem chave)'}`),
      escolhido: escolhido?.nome,
      custoMaximo: Number(estimateCost(escolhido, entrada, e.maxTokens).toFixed(4)),
    };
  }).concat([{ etapa: 'portoes', portoes: categoria.portoes || [], kits: categoria.kits || [] }]);
}

export async function runPipeline(categoria, brief, roteador, { log = () => {} } = {}) {
  const valores = { brief, categoria: categoria.titulo, formato: categoria.formato };

  log('Planejando');
  const plano = await roteador.call('planejamento', {
    sistema: SISTEMA,
    mensagens: [{ papel: 'user', conteudo: fillTemplate(categoria.prompts.planejar, valores) }],
    maxTokens: 2000,
  });

  log(`Gerando (${categoria.formato})`);
  const geracao = await roteador.call('codigo', {
    sistema: SISTEMA,
    mensagens: [{ papel: 'user', conteudo: fillTemplate(categoria.prompts.gerar, { ...valores, plano: plano.texto }) }],
    maxTokens: 8000,
  });
  let artefato = extractArtifact(geracao.texto);
  let portoes = runGates(categoria, artefato);

  log('Revisão cruzada');
  const revisao = await roteador.call('revisao', {
    sistema: SISTEMA,
    excluirProvedor: geracao.provedor,
    mensagens: [{
      papel: 'user',
      conteudo: fillTemplate(categoria.prompts.revisar, {
        ...valores,
        artefato,
        problemas: portoes.sugestoes.join('\n') || 'nenhuma',
      }),
    }],
    maxTokens: 2000,
  });

  const pedeReforco = /^\s*REFORÇAR/im.test(revisao.texto);
  let correcao = null;
  if (!portoes.forte || pedeReforco) {
    log('Reforçando');
    correcao = await roteador.call('codigo', {
      sistema: SISTEMA,
      mensagens: [
        { papel: 'user', conteudo: fillTemplate(categoria.prompts.gerar, { ...valores, plano: plano.texto }) },
        { papel: 'assistant', conteudo: geracao.texto },
        {
          papel: 'user',
          conteudo: `Deixe o artefato mais potente. Sugestões dos portões automáticos:\n${portoes.sugestoes.join('\n') || 'nenhuma'}\n\nParecer da revisão:\n${revisao.texto}\n\nDevolva só o artefato completo num bloco de código.`,
        },
      ],
      maxTokens: 8000,
    });
    artefato = extractArtifact(correcao.texto);
    portoes = runGates(categoria, artefato);
  }

  return {
    artefato,
    plano: plano.texto,
    revisao: revisao.texto,
    corrigido: Boolean(correcao),
    portoes,
    custoTotal: Number(roteador.gasto.toFixed(4)),
    chamadas: roteador.registro,
  };
}
