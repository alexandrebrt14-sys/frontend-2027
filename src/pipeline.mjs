// Plan -> generate -> local gates -> cross review -> one correction round.
import { auditSvg } from './algoritmos/auditoria-svg.mjs';
import { auditCss } from './algoritmos/auditoria-css.mjs';
import { fillTemplate } from './categorias.mjs';
import { estimateCost, estimateTokens } from './roteador.mjs';

const SISTEMA = `Você é um engenheiro de frontend sênior que produz recursos visuais de produção.
Regras fixas: texto visível em português do Brasil com acentuação completa; zero emoji;
contraste WCAG AA nos temas claro e escuro; cores por token; todo <text> de SVG com fill explícito;
movimento entre 150 e 300 ms com alternativa para prefers-reduced-motion.`;

export const PORTOES = {
  svg: (artefato) => auditSvg(artefato),
  css: (artefato) => auditCss(artefato),
};

// Pulls the first fenced code block, or the whole text if none.
export function extractArtifact(texto) {
  const m = texto.match(/```[\w-]*\n([\s\S]*?)```/);
  return (m ? m[1] : texto).trim();
}

export function runGates(categoria, artefato) {
  const resultados = (categoria.portoes || []).filter((p) => PORTOES[p]).map((p) => ({ portao: p, ...PORTOES[p](artefato) }));
  return { aprovado: resultados.every((r) => r.aprovado), resultados };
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
        problemas: portoes.resultados.flatMap((r) => r.problemas).join('\n') || 'nenhum',
      }),
    }],
    maxTokens: 2000,
  });

  const reprovadoPelaRevisao = /^\s*REPROVADO/im.test(revisao.texto);
  let correcao = null;
  if (!portoes.aprovado || reprovadoPelaRevisao) {
    log('Corrigindo');
    correcao = await roteador.call('codigo', {
      sistema: SISTEMA,
      mensagens: [
        { papel: 'user', conteudo: fillTemplate(categoria.prompts.gerar, { ...valores, plano: plano.texto }) },
        { papel: 'assistant', conteudo: geracao.texto },
        {
          papel: 'user',
          conteudo: `Corrija o artefato. Problemas dos portões automáticos:\n${portoes.resultados.flatMap((r) => r.problemas).join('\n') || 'nenhum'}\n\nParecer da revisão:\n${revisao.texto}\n\nDevolva só o artefato completo num bloco de código.`,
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
