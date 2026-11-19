// Sites for AI agents (research of 19/11/2026, pesquisa/2026-11-radar/, A01 to A14): readiness in four
// axes measured by the capture (discovery, content, control, capabilities), robots.txt read for the AI
// crawlers that answer questions, and the agent surface to build for each goal (semantic HTML, Markdown
// by negotiation, WebMCP, MCP Apps, A2UI, AG-UI). Advice only; a failed read is "sem leitura", never zero.

// AI crawlers by role: search (answers and citations), user (fetch on behalf of a person), training.
export const ROBOS_IA = [
  { nome: 'OAI-SearchBot', dono: 'OpenAI', papel: 'busca' },
  { nome: 'ChatGPT-User', dono: 'OpenAI', papel: 'usuario' },
  { nome: 'GPTBot', dono: 'OpenAI', papel: 'treino' },
  { nome: 'Claude-SearchBot', dono: 'Anthropic', papel: 'busca' },
  { nome: 'Claude-User', dono: 'Anthropic', papel: 'usuario' },
  { nome: 'ClaudeBot', dono: 'Anthropic', papel: 'treino' },
  { nome: 'PerplexityBot', dono: 'Perplexity', papel: 'busca' },
  { nome: 'Perplexity-User', dono: 'Perplexity', papel: 'usuario' },
  { nome: 'Google-Extended', dono: 'Google', papel: 'treino' },
  { nome: 'Applebot-Extended', dono: 'Apple', papel: 'treino' },
  { nome: 'CCBot', dono: 'Common Crawl', papel: 'treino' },
  { nome: 'meta-externalagent', dono: 'Meta', papel: 'treino' },
  { nome: 'Bytespider', dono: 'ByteDance', papel: 'treino' },
];

// robots.txt -> groups of user-agents and rules; each AI crawler is judged by its own group or by "*".
export function parseRobots(texto = '') {
  const grupos = [];
  let atual = null;
  let ultimaFoiAgente = false;
  const sitemaps = [];
  const sinais = [];
  for (const bruta of String(texto).split(/\r?\n/)) {
    const linha = bruta.replace(/#.*$/, '').trim();
    if (!linha) continue;
    const i = linha.indexOf(':');
    if (i === -1) continue;
    const chave = linha.slice(0, i).trim().toLowerCase();
    const valor = linha.slice(i + 1).trim();
    if (chave === 'user-agent') {
      if (!ultimaFoiAgente || !atual) { atual = { agentes: [], regras: [] }; grupos.push(atual); }
      atual.agentes.push(valor.toLowerCase());
      ultimaFoiAgente = true;
      continue;
    }
    ultimaFoiAgente = false;
    if (chave === 'sitemap') sitemaps.push(valor);
    else if (chave === 'content-signal') sinais.push(valor);
    else if ((chave === 'allow' || chave === 'disallow') && atual) atual.regras.push({ tipo: chave, caminho: valor });
  }
  const grupoDe = (nome) => grupos.find((g) => g.agentes.includes(nome.toLowerCase())) ?? grupos.find((g) => g.agentes.includes('*')) ?? null;
  const bloqueiaTudo = (g) => Boolean(g) && g.regras.some((r) => r.tipo === 'disallow' && r.caminho === '/') && !g.regras.some((r) => r.tipo === 'allow' && r.caminho === '/');
  const robos = ROBOS_IA.map((r) => { const g = grupoDe(r.nome); return { ...r, grupoProprio: Boolean(g && g.agentes.includes(r.nome.toLowerCase())), bloqueado: bloqueiaTudo(g) }; });
  return { grupos: grupos.length, sitemap: sitemaps.length > 0, sitemaps: sitemaps.slice(0, 5), contentSignal: sinais[0] ?? null, robos, bloqueioGeral: bloqueiaTudo(grupos.find((g) => g.agentes.includes('*'))) };
}

const media = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const fracao = (a, b) => (b ? a / b : null);

// Readiness in the four axes of the Cloudflare rubric (A06), from the per-page inspection (`agentes`)
// and the site-level reads (`robots` text or null, `markdown` negotiation result or null). An axis with
// nothing read stays "sem-leitura" with null points.
export function agentReadiness(paginas = [], site = {}) {
  const ins = paginas.filter(Boolean);
  const robots = site.robots?.lido ? parseRobots(site.robots.texto ?? '') : null;
  const eixos = {};
  const oportunidades = [];

  // 1. Discovery: robots read, sitemap declared, AI search crawlers allowed.
  if (robots) {
    const busca = robots.robos.filter((r) => r.papel === 'busca');
    const bloqueados = busca.filter((r) => r.bloqueado);
    const pontos = (robots.sitemap ? 0.4 : 0) + 0.6 * (1 - bloqueados.length / busca.length);
    eixos.descoberta = { estado: 'medido', pontos: Number(pontos.toFixed(2)), sinais: [`robots.txt lido (${robots.grupos} grupo(s))`, robots.sitemap ? 'sitemap declarado' : 'sem sitemap no robots.txt', bloqueados.length ? `bloqueia ${bloqueados.map((r) => r.nome).join(', ')}` : 'robôs de busca de IA liberados'] };
    if (bloqueados.length) oportunidades.push({ eixo: 'descoberta', gravidade: 3, texto: `liberar no robots.txt os robôs que montam as respostas das IAs (${bloqueados.map((r) => r.nome).join(', ')}); bloquear só os de treino, se for a política`, fonte: 'A06' });
    if (!robots.sitemap) oportunidades.push({ eixo: 'descoberta', gravidade: 1, texto: 'declarar o sitemap no robots.txt', fonte: 'A06' });
  } else eixos.descoberta = { estado: 'sem-leitura', pontos: null, sinais: [site.robots ? `robots.txt sem leitura (status ${site.robots.status ?? 'sem resposta'})` : 'robots.txt não lido nesta captura'] };

  // 2. Content: readable without script (Markdown by negotiation or alternate link), JSON-LD, landmarks.
  if (ins.length) {
    const comLd = ins.filter((i) => i.jsonLd?.length).length;
    const comMarcos = ins.filter((i) => i.marcos?.main && (i.marcos?.nav || i.marcos?.header)).length;
    const markdown = Boolean(site.markdown?.servido) || ins.some((i) => i.markdownAlternativo);
    const pontos = (markdown ? 0.35 : 0) + 0.35 * fracao(comLd, ins.length) + 0.3 * fracao(comMarcos, ins.length);
    eixos.conteudo = { estado: 'medido', pontos: Number(pontos.toFixed(2)), sinais: [markdown ? 'versão em Markdown disponível' : site.markdown?.lido ? 'Markdown não servido por negociação' : 'negociação de Markdown não lida', `JSON-LD em ${comLd} de ${ins.length} página(s)${comLd ? ` (${[...new Set(ins.flatMap((i) => i.jsonLd ?? []))].slice(0, 4).join(', ')})` : ''}`, `main com nav ou header em ${comMarcos} de ${ins.length}`] };
    if (!markdown && site.markdown?.lido) oportunidades.push({ eixo: 'conteudo', gravidade: 2, texto: 'servir a página em Markdown quando o pedido trouxer Accept: text/markdown (ou link rel="alternate" type="text/markdown")', fonte: 'A06' });
    if (comLd < ins.length) oportunidades.push({ eixo: 'conteudo', gravidade: 2, texto: `JSON-LD com o tipo certo (Organization, Article, Course, Product, FAQPage) nas ${ins.length - comLd} página(s) sem dado estruturado`, fonte: 'A13' });
    if (comMarcos < ins.length) oportunidades.push({ eixo: 'conteudo', gravidade: 1, texto: 'regiões delimitadas (main, nav, header, footer) para o agente achar o conteúdo e a navegação', fonte: 'A13' });
  } else eixos.conteudo = { estado: 'sem-leitura', pontos: null, sinais: ['nenhuma página inspecionada'] };

  // 3. Control: an explicit policy (Content-Signal or groups for the training crawlers).
  if (robots) {
    const politica = Boolean(robots.contentSignal) || robots.robos.some((r) => r.papel === 'treino' && r.grupoProprio);
    eixos.controle = { estado: 'medido', pontos: politica ? 1 : 0.3, sinais: [robots.contentSignal ? `Content-Signal: ${robots.contentSignal}` : 'sem Content-Signal', politica ? 'política declarada para robôs de IA' : 'sem regra própria para robôs de treino'] };
    if (!politica) oportunidades.push({ eixo: 'controle', gravidade: 1, texto: 'declarar a política de uso por IA (Content-Signal ou grupos próprios para os robôs de treino), separando busca de treino', fonte: 'A06' });
  } else eixos.controle = { estado: 'sem-leitura', pontos: null, sinais: ['robots.txt não lido'] };

  // 4. Capabilities: named actions and fields the agent can operate; WebMCP when present.
  if (ins.length) {
    const acoes = media(ins.map((i) => fracao(i.acoesNomeadas ?? 0, i.acoes ?? 0)).filter((x) => x != null));
    const campos = media(ins.map((i) => fracao(i.camposNomeados ?? 0, i.campos ?? 0)).filter((x) => x != null));
    const webmcp = ins.some((i) => i.webmcp?.api || i.webmcp?.formulariosAnotados > 0);
    const partes = [acoes, campos].filter((x) => x != null);
    const pontos = (webmcp ? 0.3 : 0) + 0.7 * (media(partes) ?? 0.5);
    eixos.capacidades = { estado: 'medido', pontos: Number(Math.min(1, pontos).toFixed(2)), sinais: [acoes == null ? 'sem botões ou links' : `${Math.round(acoes * 100)}% das ações com nome`, campos == null ? 'sem campos de formulário' : `${Math.round(campos * 100)}% dos campos com nome ou rótulo`, webmcp ? 'WebMCP presente' : 'sem WebMCP (origin trial desde o Chrome 149)'] };
    if (acoes != null && acoes < 0.9) oportunidades.push({ eixo: 'capacidades', gravidade: 2, texto: `nome visível em todo botão e link (hoje ${Math.round(acoes * 100)}%): verbo e objeto, que o agente usa para escolher a ação`, fonte: 'A13' });
    if (campos != null && campos < 0.9) oportunidades.push({ eixo: 'capacidades', gravidade: 2, texto: `name e rótulo em todo campo (hoje ${Math.round(campos * 100)}%): é o que a anotação declarativa do WebMCP aproveita`, fonte: 'A05' });
    if (!webmcp && ins.some((i) => (i.formularios ?? 0) > 0)) oportunidades.push({ eixo: 'capacidades', gravidade: 1, texto: 'expor a tarefa principal (cadastro, busca, agenda) como ferramenta WebMCP, com reserva no formulário comum', fonte: 'A04' });
  } else eixos.capacidades = { estado: 'sem-leitura', pontos: null, sinais: ['nenhuma página inspecionada'] };

  const medidos = Object.values(eixos).filter((e) => e.estado === 'medido');
  const pontos = medidos.length ? Number(media(medidos.map((e) => e.pontos)).toFixed(2)) : null;
  oportunidades.sort((a, b) => b.gravidade - a.gravidade);
  const linhas = [
    `- Site para agentes: ${pontos == null ? 'sem leitura' : `${Math.round(pontos * 100)} de 100`} (${Object.entries(eixos).map(([k, e]) => `${k} ${e.pontos == null ? 'sem leitura' : Math.round(e.pontos * 100)}`).join(', ')}).`,
    ...oportunidades.slice(0, 3).map((o) => `- ${o.texto} [${o.fonte}].`),
  ];
  return { pontos, eixos, oportunidades, robots, linhas };
}

// Surfaces an agent can use, with maturity and source. The goal decides the order.
export const SUPERFICIES_AGENTES = [
  { id: 'html-semantico', nome: 'HTML semântico e dado estruturado', maturidade: 'padrão', fonte: 'A13', como: 'main, nav, header e footer; títulos em ordem; JSON-LD do tipo certo; botões e campos com nome.' },
  { id: 'robots-e-sinais', nome: 'robots.txt com sitemap e política de IA', maturidade: 'padrão', fonte: 'A06', como: 'Robôs de busca das IAs liberados, sitemap declarado, Content-Signal ou grupos próprios para os robôs de treino.' },
  { id: 'markdown-negociado', nome: 'Markdown por negociação de conteúdo', maturidade: 'emergente', fonte: 'A06', como: 'A mesma rota responde text/markdown quando o pedido traz Accept: text/markdown; link rel="alternate" como reserva.' },
  { id: 'webmcp', nome: 'Ferramentas WebMCP da própria página', maturidade: 'origin trial desde o Chrome 149', fonte: 'A04', como: 'navigator.modelContext com name, description, inputSchema e execute, ou formulário anotado; reserva no formulário comum.' },
  { id: 'mcp-apps', nome: 'MCP Apps: a peça dentro da conversa', maturidade: 'adotada pelos clientes de chat', fonte: 'A01', como: 'Ferramenta MCP que devolve a interface em iframe; mesmos tokens e componentes do site.' },
  { id: 'a2ui', nome: 'A2UI: tela descrita pelo agente', maturidade: 'emergente', fonte: 'A03', como: 'O agente manda a tela como dados e o cliente desenha só componentes do catálogo registrado.' },
  { id: 'ag-ui', nome: 'AG-UI: eventos entre agente e interface', maturidade: 'emergente', fonte: 'A03', como: 'Streaming de mensagens, estado e chamadas de ferramenta entre o agente e o frontend.' },
];

const POR_OBJETIVO = {
  'ser-citado': ['html-semantico', 'robots-e-sinais', 'markdown-negociado'],
  'agente-executa-tarefa': ['html-semantico', 'webmcp', 'robots-e-sinais'],
  'interface-na-conversa': ['mcp-apps', 'a2ui', 'html-semantico'],
  'tela-gerada-pelo-agente': ['a2ui', 'ag-ui', 'mcp-apps'],
  'copiloto-no-produto': ['ag-ui', 'a2ui', 'webmcp'],
};
const OBJETIVO_DO_PERFIL = { landing: 'ser-citado', portal: 'ser-citado', aplicativo: 'agente-executa-tarefa', painel: 'copiloto-no-produto' };

// The surfaces to build for a goal (or for the site profile), in order, with the first step. llms.txt
// stays out of the list: the June study found almost no requests to it (A07).
export function agentSurfacePlan({ objetivo = null, perfil = 'landing' } = {}) {
  const alvo = POR_OBJETIVO[objetivo] ? objetivo : OBJETIVO_DO_PERFIL[perfil] ?? 'ser-citado';
  const superficies = POR_OBJETIVO[alvo].map((id) => SUPERFICIES_AGENTES.find((s) => s.id === id));
  return {
    objetivo: alvo,
    superficies,
    primeiroPasso: superficies[0].como,
    nota: 'llms.txt fica opcional: no estudo da Ahrefs, 97% dos arquivos tiveram zero requisições em maio de 2026 (A07).',
    linhas: superficies.map((s, i) => `${i + 1}. ${s.nome} (${s.maturidade}) [${s.fonte}]: ${s.como}`),
  };
}
