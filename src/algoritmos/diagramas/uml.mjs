// UML that moves: the 14 diagram types of UML 2.5 with the question each answers, how each one animates
// when the system is running, the static tool and the live stack; sequence timeline with nested
// activations (sync, async, return and self-call) and a state machine check (unreachable, dead end,
// ambiguous event).

// Families of UML 2.5: structure (7), behavior (3) and interaction (4).
export const UML_DIAGRAMAS = [
  {
    id: 'sequencia', nome: 'Sequência', familia: 'interacao',
    pergunta: 'quem chama quem, em que ordem e quanto tempo cada participante fica ocupado',
    gatilho: /sequ[eê]ncia|ordem das chamadas|quem chama|chamadas? entre|requisi[cç][aã]o e resposta|handoff|troca de mensagens/,
    anima: 'a mensagem percorre a seta da linha de vida de origem até a de destino; a barra de ativação cresce no destino até o retorno; a mensagem atual brilha e as anteriores esmaecem',
    ritmoMs: [600, 900],
    estatico: ['Mermaid sequenceDiagram', 'D2 com shape: sequence_diagram', 'PlantUML'],
    vivo: 'SVG com GSAP (DrawSVG e MotionPath) até 40 mensagens; Canvas quando a sequência repete sem parar',
  },
  {
    id: 'estados', nome: 'Máquina de estados', familia: 'comportamento',
    pergunta: 'em que estado algo está e qual evento o faz mudar',
    gatilho: /estados?\b|m[aá]quina de estados|ciclo de vida|status|transi[cç][aã]o/,
    anima: 'o estado ativo acende e a ficha percorre a transição disparada; com frota, cada estado mostra quantos estão nele e a transição pisca a cada passagem',
    ritmoMs: [300, 600],
    estatico: ['Mermaid stateDiagram-v2', 'PlantUML'],
    vivo: 'Rive com view model para um elemento só; Canvas com contagem por estado para uma frota',
  },
  {
    id: 'atividade', nome: 'Atividade', familia: 'comportamento',
    pergunta: 'qual é o passo a passo, com decisões, divisão em paralelo (fork) e espera conjunta (join)',
    gatilho: /atividade|passo a passo|fork|join|bifurca|processo de neg[oó]cio|bpmn|workflow/,
    anima: 'fichas correm pelos passos (semântica de rede de Petri): no fork viram várias, no join esperam a última chegar',
    ritmoMs: [400, 800],
    estatico: ['Mermaid flowchart', 'PlantUML activity'],
    vivo: 'React Flow com posições do ELK e fichas em Canvas',
  },
  {
    id: 'componentes', nome: 'Componentes', familia: 'estrutura',
    pergunta: 'quais peças compõem o sistema e por quais interfaces conversam',
    gatilho: /componentes?|arquitetura|servi[cç]os?|microsservi|interfaces?|plataforma|integra/,
    anima: 'pacotes correm pelos conectores, com densidade pela vazão; a peça sob carga pulsa e a que falha fica vermelha até o desvio',
    ritmoMs: [800, 1600],
    estatico: ['Mermaid architecture-beta', 'D2 com ELK', 'C4 no Structurizr'],
    vivo: 'nós em SVG ou Canvas e pacotes em Canvas, PixiJS ou WebGL2 pela contagem (liveSceneRenderer)',
  },
  {
    id: 'implantacao', nome: 'Implantação', familia: 'estrutura',
    pergunta: 'onde cada peça roda: nuvem, região, máquina, contêiner',
    gatilho: /implanta[cç][aã]o|deploy|kubernetes|cont[eê]iner|regi[aã]o|nuvem|cluster|infraestrutura/,
    anima: 'réplicas aparecem e somem na escala; o nó de infraestrutura pulsa pela carga; o tráfego troca de região no failover',
    ritmoMs: [1000, 2000],
    estatico: ['D2', 'PlantUML deployment', 'Mermaid architecture-beta'],
    vivo: 'Canvas com réplicas em grade e pacotes; 3D só quando a pergunta é espacial (datacenter, fábrica)',
  },
  {
    id: 'classes', nome: 'Classes', familia: 'estrutura',
    pergunta: 'quais tipos existem, o que guardam e como se relacionam',
    gatilho: /classes?|modelo de dom[ií]nio|heran[cç]a|entidades? e rela|tipos e campos/,
    anima: 'parado por padrão; o destaque percorre herança e associações a partir da classe escolhida',
    ritmoMs: [250, 400],
    estatico: ['Mermaid classDiagram', 'PlantUML'],
    vivo: 'SVG com destaque por clique e foco',
  },
  {
    id: 'casos-de-uso', nome: 'Casos de uso', familia: 'comportamento',
    pergunta: 'quem usa o sistema e para quê',
    gatilho: /casos? de uso|atores?|quem usa|jornada do usu/,
    anima: 'cada ator acende, um por vez, os casos que dispara',
    ritmoMs: [500, 900],
    estatico: ['PlantUML usecase', 'Mermaid flowchart com atores'],
    vivo: 'SVG com GSAP',
  },
  {
    id: 'tempo', nome: 'Tempo', familia: 'interacao',
    pergunta: 'quando cada participante muda de estado numa linha de tempo comum',
    gatilho: /diagrama de tempo|timing|linha de tempo comum|lat[eê]ncia|janela de tempo/,
    anima: 'o cursor do agora corre e as faixas de estado trocam de cor; equivale às raias de agentes',
    ritmoMs: [16, 16],
    estatico: ['PlantUML timing', 'WaveDrom'],
    vivo: 'Canvas com cursor e faixas (laneLayout)',
  },
  {
    id: 'comunicacao', nome: 'Comunicação', familia: 'interacao',
    pergunta: 'quem fala com quem, com as mensagens numeradas sobre os elos',
    gatilho: /comunica[cç][aã]o entre|quem fala com quem|colabora[cç][aã]o/,
    anima: 'as mensagens numeradas acendem em ordem sobre os elos fixos',
    ritmoMs: [500, 800],
    estatico: ['PlantUML', 'D2'],
    vivo: 'SVG ou React Flow com a mensagem como ficha',
  },
  {
    id: 'visao-geral-interacao', nome: 'Visão geral de interação', familia: 'interacao',
    pergunta: 'como várias interações se encadeiam num fluxo maior',
    gatilho: /vis[aã]o geral|encadeamento de intera|macrofluxo/,
    anima: 'o quadro de cada interação abre por zoom quando a ficha chega nele',
    ritmoMs: [800, 1400],
    estatico: ['PlantUML', 'Mermaid flowchart com subgráficos'],
    vivo: 'React Flow com subfluxos e zoom semântico',
  },
  {
    id: 'objetos', nome: 'Objetos', familia: 'estrutura',
    pergunta: 'como ficam as instâncias e seus valores num instante',
    gatilho: /objetos?|inst[aâ]ncias?|retrato de um instante|snapshot/,
    anima: 'retrato de um instante; troca de quadro a cada passo, com os valores que mudaram destacados',
    ritmoMs: [400, 700],
    estatico: ['PlantUML object', 'Mermaid classDiagram'],
    vivo: 'SVG com troca de quadro',
  },
  {
    id: 'pacotes', nome: 'Pacotes', familia: 'estrutura',
    pergunta: 'como o código se divide em módulos e quem depende de quem',
    gatilho: /pacotes? de c[oó]digo|m[oó]dulos|depend[eê]ncias? entre|monorepo|camadas do c[oó]digo/,
    anima: 'a dependência acende ao passar o mouse; ciclo entre módulos fica vermelho',
    ritmoMs: [250, 400],
    estatico: ['D2', 'Graphviz', 'PlantUML package'],
    vivo: 'SVG com destaque; acima de 300 módulos, graphEngine',
  },
  {
    id: 'estrutura-composta', nome: 'Estrutura composta', familia: 'estrutura',
    pergunta: 'quais partes vivem dentro de um componente e por quais portas se ligam',
    gatilho: /estrutura composta|portas? e partes|partes internas/,
    anima: 'o componente abre e mostra as partes; o pacote entra pela porta e percorre as partes',
    ritmoMs: [600, 1000],
    estatico: ['PlantUML', 'D2 com contêineres'],
    vivo: 'React Flow com grupos aninhados (ELK com INCLUDE_CHILDREN)',
  },
  {
    id: 'perfil', nome: 'Perfil', familia: 'estrutura',
    pergunta: 'quais estereótipos e extensões o modelo usa',
    gatilho: /perfil uml|estere[oó]tipos?|metamodelo/,
    anima: 'parado; serve de legenda para os outros diagramas',
    ritmoMs: [0, 0],
    estatico: ['PlantUML'],
    vivo: 'SVG estático',
  },
];

const minusculo = (s) => String(s ?? '').toLowerCase();

// UML type by the question in the request. Order matters: the specific interaction and behavior
// types come before components, which also answers "architecture".
export function umlForQuestion(pergunta = '') {
  const p = minusculo(pergunta);
  const ordem = ['sequencia', 'estados', 'atividade', 'tempo', 'comunicacao', 'visao-geral-interacao', 'casos-de-uso', 'implantacao', 'classes', 'objetos', 'pacotes', 'estrutura-composta', 'perfil', 'componentes'];
  const achado = ordem.map((id) => UML_DIAGRAMAS.find((d) => d.id === id)).find((d) => d.gatilho.test(p));
  const d = achado ?? UML_DIAGRAMAS.find((x) => x.id === (/agente|robo|rob[oô]|chamad|api/.test(p) ? 'sequencia' : 'componentes'));
  const { gatilho, ...resto } = d;
  return { ...resto, porPadrao: !achado };
}

// Sequence timeline. Messages: { de, para, texto, tipo: 'sincrona' | 'assincrona' | 'retorno' | 'propria' }.
// A sync call opens an activation on the receiver that the matching return closes; a self-call nests one
// level deeper on the same participant; an async message opens a one-row activation. Times are planned
// for playback: each message takes msPorMensagem and a pause separates them.
export function sequenceTimeline(mensagens = [], { participantes = null, msPorMensagem = 700, pausaMs = 160 } = {}) {
  const ordem = participantes ? [...participantes] : [];
  for (const m of mensagens) for (const p of [m.de, m.para]) if (p && !ordem.includes(p)) ordem.push(p);
  const pilhas = Object.fromEntries(ordem.map((p) => [p, []]));
  const ativacoes = [];
  const problemas = [];
  const passo = msPorMensagem + pausaMs;
  const linhas = mensagens.map((m, i) => {
    const tipo = m.tipo ?? 'sincrona';
    const inicioMs = i * passo;
    const fimMs = inicioMs + msPorMensagem;
    if (!ordem.includes(m.de) || !ordem.includes(m.para)) problemas.push(`mensagem ${i + 1}: participante ausente`);
    const abrir = (p) => {
      const a = { participante: p, inicioLinha: i, fimLinha: null, inicioMs: fimMs, fimMs: null, profundidade: pilhas[p].length };
      pilhas[p].push(a);
      ativacoes.push(a);
    };
    const fechar = (p, linha, ms) => {
      const a = pilhas[p].pop();
      if (!a) {
        problemas.push(`mensagem ${i + 1}: retorno de ${p} sem chamada aberta`);
        return;
      }
      a.fimLinha = linha;
      a.fimMs = ms;
    };
    if (tipo === 'sincrona' || tipo === 'propria') abrir(m.para);
    else if (tipo === 'assincrona') {
      abrir(m.para);
      fechar(m.para, i, fimMs + pausaMs);
    } else if (tipo === 'retorno') fechar(m.de, i, inicioMs);
    return {
      indice: i, de: m.de, para: m.para, texto: m.texto ?? '', tipo, inicioMs, fimMs, linha: i,
      colunaDe: ordem.indexOf(m.de), colunaPara: ordem.indexOf(m.para),
      tracejada: tipo === 'retorno', pontaAberta: tipo === 'assincrona' || tipo === 'retorno',
    };
  });
  const duracaoMs = mensagens.length ? (mensagens.length - 1) * passo + msPorMensagem : 0;
  for (const p of ordem) {
    for (const a of pilhas[p]) {
      problemas.push(`ativação de ${p} aberta na mensagem ${a.inicioLinha + 1} sem retorno`);
      a.fimLinha = mensagens.length - 1;
      a.fimMs = duracaoMs;
    }
  }
  const profundidadeMax = ativacoes.reduce((m, a) => Math.max(m, a.profundidade), 0);
  return { participantes: ordem, mensagens: linhas, ativacoes, duracaoMs, profundidadeMax, problemas, ok: !problemas.length };
}

// State machine check: states unreachable from the initial one, states with no exit (except finals)
// and events that leave one state to two destinations (ambiguous without a guard).
export function stateMachineCheck({ estados = [], transicoes = [], inicial, finais = [] } = {}) {
  const alcancados = new Set(inicial ? [inicial] : []);
  const fila = inicial ? [inicial] : [];
  while (fila.length) {
    const atual = fila.shift();
    for (const [de, para] of transicoes) if (de === atual && !alcancados.has(para)) {
      alcancados.add(para);
      fila.push(para);
    }
  }
  const inalcancaveis = estados.filter((e) => !alcancados.has(e));
  const semSaida = estados.filter((e) => !finais.includes(e) && !transicoes.some(([de]) => de === e));
  const vistos = new Map();
  const ambiguas = [];
  for (const [de, para, evento] of transicoes) {
    if (!evento) continue;
    const k = `${de}|${evento}`;
    if (vistos.has(k) && vistos.get(k) !== para) ambiguas.push({ estado: de, evento });
    vistos.set(k, para);
  }
  return { ok: !inalcancaveis.length && !semSaida.length && !ambiguas.length, inalcancaveis, semSaida, ambiguas };
}
