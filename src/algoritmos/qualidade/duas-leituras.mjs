// Two readings of one page (owner rule of 03/12/2026): the screen is for people (easy to understand,
// easy to navigate, low friction) and the full depth goes to a Markdown and a JSON file that AI agents
// read. This module reads the HTML the server sends, with no browser, and says on which side each
// excess belongs. The thresholds are local heuristics taken from the product references of guide 43
// and from the case measured on 03/12/2026 (guide 56). Advice only: it never blocks a delivery.

export const FAIXAS_DUAS_LEITURAS = {
  secoes: { de: 5, ate: 15 },
  titulosPorSecao: 6,
  htmlKb: 200,
  linksDoMenu: 7,
  acoesNaPrimeiraTela: 3,
  palavrasDoTitulo: 12,
  textoMinimoNoServidor: 600,
};

const OPACO = /<(script|style|template|svg|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
const COMENTARIO = /<!--[\s\S]*?-->/g;
const semMarcacao = (trecho) => trecho.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const contar = (trecho, re) => (trecho.match(re) ?? []).length;
const kb = (texto) => Math.round((Buffer.byteLength(texto, 'utf8') / 1024) * 10) / 10;

// Content of the first element with this tag, or the whole text when the tag is absent.
function dentroDe(html, tag) {
  const m = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}\\s*>`, 'i').exec(html);
  return m ? m[1] : null;
}

// Top-level <section> blocks of a fragment: a nested section belongs to its parent, so a page that
// groups cards inside sections is not counted as a wall.
function secoesDeTopo(html) {
  const blocos = [];
  let nivel = 0;
  let inicio = 0;
  for (const m of html.matchAll(/<(\/?)section\b[^>]*>/gi)) {
    if (!m[1]) {
      if (nivel === 0) inicio = m.index;
      nivel += 1;
    } else if (nivel > 0) {
      nivel -= 1;
      if (nivel === 0) blocos.push(html.slice(inicio, m.index + m[0].length));
    }
  }
  return blocos;
}

const ACAO = /<(a|button)\b[^>]*class="[^"]*\b(?:[\w-]*btn[\w-]*|[\w-]*button[\w-]*|[\w-]*cta[\w-]*)\b[^"]*"[^>]*>/gi;

/**
 * Measures the served HTML and returns what belongs to the screen and what belongs to the agent file.
 * `html` is the document as the server sends it (Ctrl+U), not the DOM after scripts ran.
 */
export function twoReadingsAudit(html, { url = null } = {}) {
  const bruto = String(html ?? '');
  const limpo = bruto.replace(COMENTARIO, '').replace(OPACO, '');
  const corpo = dentroDe(limpo, 'main') ?? dentroDe(limpo, 'body') ?? limpo;
  const secoes = secoesDeTopo(corpo);
  const titulos = contar(corpo, /<h[1-4]\b/gi);
  const recolhidos = [...corpo.matchAll(/<details\b[^>]*>[\s\S]*?<\/details\s*>/gi)].map((m) => m[0]);
  const titulosEmRecolhidos = recolhidos.reduce((s, d) => s + contar(d, /<h[1-4]\b/gi), 0);
  const cabecalho = dentroDe(limpo, 'header') ?? '';
  const menu = dentroDe(cabecalho, 'nav') ?? '';
  const h1 = semMarcacao(/<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/i.exec(corpo)?.[1] ?? '');
  const primeira = secoes[0] ?? corpo.slice(0, 6000);
  const apoio = semMarcacao(/<p\b[^>]*>([\s\S]*?)<\/p\s*>/i.exec(primeira)?.[1] ?? '');
  const textoVisivel = semMarcacao(corpo);
  const cabeca = /<head\b[^>]*>([\s\S]*?)<\/head\s*>/i.exec(bruto)?.[1] ?? '';
  const alternativos = [...cabeca.matchAll(/<link\b[^>]*rel="alternate"[^>]*>/gi)].map((m) => m[0]);
  const markdown = alternativos.find((l) => /type="text\/markdown"/i.test(l));
  const json = alternativos.find((l) => /type="application\/json"/i.test(l));
  const hrefDe = (link) => /href="([^"]+)"/i.exec(link ?? '')?.[1] ?? null;
  const linkVisivel = /<a\b[^>]*href="[^"]+\.(?:md|json)(?:[?#][^"]*)?"/i.test(corpo);

  const medidas = {
    url,
    secoes: secoes.length,
    titulos,
    titulosPorSecao: secoes.length ? Math.round((titulos / secoes.length) * 10) / 10 : null,
    recolhidos: recolhidos.length,
    titulosEmRecolhidos,
    htmlKb: kb(bruto),
    textoKb: kb(textoVisivel),
    linksDoMenu: contar(menu, /<a\b/gi),
    primeiraTela: {
      titulo: h1,
      palavrasDoTitulo: h1 ? h1.split(/\s+/).length : 0,
      palavrasDoApoio: apoio ? apoio.split(/\s+/).length : 0,
      acoes: contar(primeira, ACAO),
    },
    textoNoServidor: textoVisivel.length >= FAIXAS_DUAS_LEITURAS.textoMinimoNoServidor && Boolean(h1),
    arquivos: { markdown: hrefDe(markdown), json: hrefDe(json), linkVisivel },
  };

  const F = FAIXAS_DUAS_LEITURAS;
  const tela = [];
  const arquivo = [];
  const aviso = (lista, id, medida, limite, sugestao) => lista.push({ id, medida, limite, sugestao });

  if (!h1) aviso(tela, 'sem-titulo', 0, 1, 'um H1 que diga o que é e para quem, em até 12 palavras');
  else if (medidas.primeiraTela.palavrasDoTitulo > F.palavrasDoTitulo) aviso(tela, 'titulo-longo', medidas.primeiraTela.palavrasDoTitulo, F.palavrasDoTitulo, 'título com a promessa em até 12 palavras; o resto desce para a frase de apoio');
  if (medidas.primeiraTela.acoes > F.acoesNaPrimeiraTela) aviso(tela, 'acoes-concorrendo', medidas.primeiraTela.acoes, F.acoesNaPrimeiraTela, 'uma ação cheia, uma em contorno e um link; as outras descem para a seção que as explica');
  if (medidas.secoes > F.secoes.ate) aviso(tela, 'pagina-muro', medidas.secoes, F.secoes.ate, 'uma linha por seção com o que ela acrescenta à anterior; a que não tiver resposta vai para subpágina datada ou para o arquivo de agentes');
  if (medidas.titulosPorSecao !== null && medidas.titulosPorSecao > F.titulosPorSecao) aviso(tela, 'titulos-demais', medidas.titulosPorSecao, F.titulosPorSecao, 'uma ideia por seção; título dentro de bloco recolhido também conta, porque busca e leitor de tela passam por ele');
  if (medidas.htmlKb > F.htmlKb) aviso(tela, 'html-pesado', medidas.htmlKb, F.htmlKb, 'detalhe de consulta sai do HTML: vai para o arquivo de agentes ou chega no primeiro uso');
  if (medidas.linksDoMenu > F.linksDoMenu) aviso(tela, 'menu-longo', medidas.linksDoMenu, F.linksDoMenu, 'de cinco a sete links no topo; no celular, barra inferior com três a cinco atalhos');
  if (!medidas.textoNoServidor) aviso(tela, 'casca-vazia', medidas.textoKb, F.textoMinimoNoServidor / 1024, 'o texto que identifica a oferta precisa estar no HTML servido, mesmo em aba fechada; o script só esconde e filtra');

  if (!medidas.arquivos.markdown && !medidas.arquivos.json) aviso(arquivo, 'sem-arquivo', 0, 2, 'par .md e .json ao lado do index.html, gerado da mesma fonte da tela, declarado com <link rel="alternate"> no head');
  else {
    if (!medidas.arquivos.markdown) aviso(arquivo, 'sem-markdown', 0, 1, 'a versão em Markdown do mesmo conteúdo, com <link rel="alternate" type="text/markdown">');
    if (!medidas.arquivos.json) aviso(arquivo, 'sem-json', 0, 1, 'a versão em JSON do mesmo conteúdo, com <link rel="alternate" type="application/json">');
  }
  if ((medidas.arquivos.markdown || medidas.arquivos.json) && !linkVisivel) aviso(arquivo, 'sem-link-visivel', 0, 1, 'um link visível para o arquivo na própria página: agente acha o que está listado ou citado');

  const linhas = [
    `- Tela: ${medidas.secoes} seções, ${medidas.titulos} títulos (${medidas.titulosEmRecolhidos} em bloco recolhido), ${medidas.htmlKb} KB de HTML, ${medidas.linksDoMenu} links no menu.`,
    `- Primeira tela: "${h1 || 'sem título'}" (${medidas.primeiraTela.palavrasDoTitulo} palavras), ${medidas.primeiraTela.acoes} ações.`,
    `- Arquivo para agentes: ${medidas.arquivos.markdown ?? 'sem Markdown'}, ${medidas.arquivos.json ?? 'sem JSON'}${linkVisivel ? ', com link na página' : ''}.`,
    ...tela.map((a) => `- Tela, ${a.id}: ${a.medida} contra ${a.limite}. ${a.sugestao}.`),
    ...arquivo.map((a) => `- Arquivo, ${a.id}: ${a.sugestao}.`),
  ];
  return { medidas, tela, arquivo, pronto: tela.length === 0 && arquivo.length === 0, linhas };
}

/** Before and after of the same page: what the screen lost in weight and whether the file took the depth. */
export function compareTwoReadings(antes, depois) {
  const a = antes.medidas;
  const d = depois.medidas;
  const delta = (chave) => ({ antes: a[chave], depois: d[chave], variacao: a[chave] ? Math.round(((d[chave] - a[chave]) / a[chave]) * 100) : null });
  const comparacao = { secoes: delta('secoes'), titulos: delta('titulos'), htmlKb: delta('htmlKb'), linksDoMenu: delta('linksDoMenu') };
  // A lighter screen without the file means the depth was deleted, not moved.
  const profundidadeGuardada = Boolean(d.arquivos.markdown || d.arquivos.json);
  const veredito = d.titulos < a.titulos && !profundidadeGuardada ? 'cortou-sem-guardar' : depois.pronto ? 'pronta' : depois.tela.length + depois.arquivo.length < antes.tela.length + antes.arquivo.length ? 'avancou' : 'parada';
  return { comparacao, profundidadeGuardada, veredito };
}
