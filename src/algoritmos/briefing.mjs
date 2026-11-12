// Screen briefing (course chapters 2, 3 and 29), adapted to the exuberant mission:
// seven parts, three repertoire lines and the container order the agent reads.

// Chapter 2 lists objetivo, público, tokens, layout, estados, acessibilidade, dados de exemplo.
// Here the accessibility slot becomes "ousadia": the one bold move the screen commits to.
export const PARTES_BRIEFING = ['objetivo', 'publico', 'tokens', 'layout', 'estados', 'ousadia', 'dados'];

export const REPERTORIO = ['referencias', 'eixosFixos', 'fraseAssinatura'];

export const ESTADOS_OBRIGATORIOS = ['vazio', 'carregando', 'erro', 'sucesso'];

// Default list of generic patterns the prompt bans by name (chapters 2, 25 and 30).
export const PADROES_PROIBIDOS = [
  'azul-violeta de fábrica com Inter',
  'creme com serifa e terracota',
  'quase-preto com verde-ácido',
  'kit de cartões SaaS com um raio e uma sombra',
  'acabamento de template: eyebrow em caixa alta, ponto médio, seta no botão',
];

// Container order for the request (chapter 29).
export const ORDEM_CONTEINER = ['assunto', 'designMd', 'restricoes', 'componentes', 'movimento', 'copy', 'critica'];

export function validateBriefing(b = {}) {
  const faltas = PARTES_BRIEFING.filter((p) => !b[p] || (Array.isArray(b[p]) && !b[p].length));
  const repertorio = REPERTORIO.filter((p) => !b[p] || (Array.isArray(b[p]) && !b[p].length));
  const sugestoes = [];
  if (b.objetivo && !/^\s*\p{Lu}?\p{Ll}+(ar|er|ir|or)\b/u.test(b.objetivo)) sugestoes.push('Comece o objetivo por um verbo de ação (comprar, cadastrar, comparar).');
  const estados = [].concat(b.estados || []).map((e) => String(e).toLowerCase());
  const semEstado = ESTADOS_OBRIGATORIOS.filter((e) => !estados.some((x) => x.includes(e)));
  if (b.estados && semEstado.length) sugestoes.push(`Desenhe também os estados: ${semEstado.join(', ')}.`);
  const refs = [].concat(b.referencias || []);
  if (b.referencias && (refs.length < 3 || refs.length > 5)) sugestoes.push('Traga de 3 a 5 referências de fora do algoritmo (revista, arquitetura, cinema, embalagem).');
  return { completo: !faltas.length, faltas, repertorioFaltando: repertorio, sugestoes };
}

// Builds the agent prompt in container order, with the exuberant defaults filled in.
export function buildBriefingPrompt(b) {
  const lista = (v) => [].concat(v || []).map((x) => `- ${x}`).join('\n');
  const blocos = [
    ['Assunto e tarefa', `${b.objetivo ?? ''}\nPúblico: ${b.publico ?? ''}`],
    ['Identidade (DESIGN.md e tokens)', `${b.tokens ?? 'Leia o DESIGN.md antes de desenhar.'}\nEixos fixos da marca:\n${lista(b.eixosFixos)}\nFrase de assinatura: ${b.fraseAssinatura ?? ''}`],
    ['Restrições nomeadas', `Proibido:\n${lista(b.proibidos ?? PADROES_PROIBIDOS)}\nReferências de fora do algoritmo:\n${lista(b.referencias)}`],
    ['Layout e componentes', `${b.layout ?? ''}\n${lista(b.componentes)}`],
    ['Ousadia e movimento', `${b.ousadia ?? ''}\n${b.movimento ?? 'Uma assinatura de movimento no herói; o resto responde rápido.'}`],
    ['Estados e dados de exemplo', `Estados: ${[].concat(b.estados || ESTADOS_OBRIGATORIOS).join(', ')}\nDados de exemplo realistas:\n${lista(b.dados)}`],
    ['Copy', b.copy ?? 'Texto em português do Brasil, direto, com números concretos e sem frase genérica de landing.'],
    ['Crítica antes de devolver', 'Capture a tela em 390 px e 1440 px, compare com este pedido, aplique uma ousadia a mais e um enfeite a menos, e só então devolva.'],
  ];
  return blocos.map(([t, c]) => `## ${t}\n${c.trim()}`).join('\n\n');
}
