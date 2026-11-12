// Landing pages, persuasion and conversion (five geo-orchestrator researches, 12/11/2026).
// Pure functions, no dependencies. They decide structure, position, proof, offer, trigger and form;
// the TEXT is written by direcao/escrita.mjs (writingBrief, headlineVariants, ctaLabel, microcopySet,
// auditCopy) and the type scale / palette come from fundamentos (displayScale, vividPalette).
// Every number carries its source; "estimativa" marks a design starting point, not a proven rule.

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const arr = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]);
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

export const OFERTAS = ['lead-magnet', 'trial-saas', 'curso', 'servico', 'ecommerce'];
export const VIEWPORTS = { celular: { largura: 390, altura: 844 }, desktop: { largura: 1440, altura: 900 } };

// Eugene Schwartz five awareness levels (r3 #18): what the hero opens with and the next step.
export const CONSCIENCIA = {
  inconsciente: { abertura: 'Situação ou história que o leitor reconhece, sem nomear o produto.', proximoPasso: 'Entenda o problema', secao: 'problema' },
  problema: { abertura: 'Nomear a dificuldade e a consequência real (PAS).', proximoPasso: 'Veja como resolver', secao: 'problema' },
  solucao: { abertura: 'Explicar o mecanismo e o que diferencia esta solução.', proximoPasso: 'Ver demonstração', secao: 'mecanismo' },
  produto: { abertura: 'Prova, comparação e condições logo abaixo do herói.', proximoPasso: 'Ver planos', secao: null },
  'mais-consciente': { abertura: 'Oferta, preço e condição na primeira tela.', proximoPasso: 'Começar agora', secao: null },
};

// Section catalog. alt = estimated height in px (390 / 1440 wide). peso = share of the word budget.
const SECOES = {
  heroi: { titulo: 'Herói', alt: [844, 900], peso: 0.12, cta: true, precisa: ['H1 com a promessa e para quem é (headlineVariants)', 'subheadline de 1 a 2 frases', 'CTA primário preenchido e secundário subordinado', 'prova rápida: 3 a 5 logotipos ou 1 número com contexto', 'mídia real do produto (captura, demo ou vídeo com capa estática)'] },
  problema: { titulo: 'Problema e consequência', alt: [700, 640], peso: 0.1, precisa: ['o problema nomeado como o leitor o diz', '2 consequências concretas (PAS), sem medo inventado'] },
  mecanismo: { titulo: 'Mecanismo', alt: [760, 700], peso: 0.1, precisa: ['como a solução funciona em 3 passos', 'o que diferencia de alternativas'] },
  amostra: { titulo: 'Amostra do material', alt: [640, 600], peso: 0.12, precisa: ['capa ou trecho real do que será entregue', '3 a 5 itens do que vem dentro'] },
  prova: { titulo: 'Prova', alt: [680, 620], peso: 0.1, cta: true, precisa: ['faixa de 3 a 5 logotipos ou 2 a 3 números com unidade, fonte e período', 'depoimento identificado (nome, função, resultado) junto da objeção que responde'] },
  demonstracao: { titulo: 'Demonstração e benefícios', alt: [1100, 900], peso: 0.16, precisa: ['uma demonstração principal (captura real, tour ou vídeo de 60 a 90 s)', 'até 3 benefícios ligados à imagem'] },
  curriculo: { titulo: 'Currículo', alt: [1300, 1000], peso: 0.14, precisa: ['módulos ou aulas com resultado por módulo', 'duração e formato', 'prévia estática de vídeo'] },
  instrutor: { titulo: 'Instrutor', alt: [600, 520], peso: 0.06, precisa: ['foto real, credencial verificável e resultado de alunos'] },
  processo: { titulo: 'Processo', alt: [700, 600], peso: 0.08, precisa: ['3 a 5 etapas com prazo', 'o que o cliente faz e o que a equipe faz'] },
  escopo: { titulo: 'Escopo', alt: [760, 640], peso: 0.1, precisa: ['3 a 6 itens incluídos', 'como o orçamento é calculado quando não há preço fechado'] },
  produto: { titulo: 'Produto e variantes', alt: [1000, 900], peso: 0.14, cta: true, precisa: ['galeria, variantes e preço juntos no primeiro bloco', 'botão de compra de 48 a 56 px ao lado do preço'] },
  preco: { titulo: 'Preço e condições', alt: [640, 560], peso: 0.1, cta: true, precisa: ['preço, renovação e total cobrado visíveis', 'comparação de planos com 1 destaque (pricingTable)'] },
  oferta: { titulo: 'Oferta', alt: [760, 640], peso: 0.12, cta: true, precisa: ['nome, 3 a 6 entregáveis, preço ou condição, CTA, detalhe de cobrança, nessa hierarquia'] },
  'condicoes-trial': { titulo: 'Condições do teste', alt: [420, 360], peso: 0.04, precisa: ['duração, exigência de cartão e cobrança posterior'] },
  'preco-garantia': { titulo: 'Preço e garantia', alt: [700, 600], peso: 0.1, cta: true, precisa: ['preço total e parcelas', 'garantia ou política de devolução com prazo'] },
  entrega: { titulo: 'Entrega e devolução', alt: [420, 360], peso: 0.05, precisa: ['frete estimado por CEP, prazo e devolução junto do botão de compra'] },
  avaliacoes: { titulo: 'Avaliações', alt: [800, 700], peso: 0.1, precisa: ['nota, quantidade e origem das avaliações', 'um depoimento específico com link para o conjunto completo'] },
  objecoes: { titulo: 'Objeções', alt: [600, 520], peso: 0.08, precisa: ['uma resposta por objeção, no ponto que a desperta', 'condições essenciais também junto do CTA'] },
  faq: { titulo: 'FAQ', alt: [760, 640], peso: 0.1, precisa: ['4 a 6 perguntas reais (suporte, vendas, busca interna)', 'resposta curta com link para o detalhe', 'preço, prazo e cancelamento primeiro'] },
  formulario: { titulo: 'Formulário', alt: [640, 560], peso: 0.08, cta: true, precisa: ['1 a 2 campos (formPlan)', 'coluna única, rótulo sempre visível', 'o que será entregue e quando'] },
  'cta-final': { titulo: 'CTA final', alt: [520, 480], peso: 0.05, cta: true, precisa: ['título que retoma a promessa', 'uma frase de reforço', 'o mesmo CTA primário do herói'] },
};

// Base sequence per offer (r1 table "Comprimento inicial por tipo de oferta" and techniques 1, 9, 10, 13, 14).
const ANATOMIA = {
  'lead-magnet': { ctaEm: ['heroi', 'formulario'], secoes: ['heroi', 'amostra', 'prova', 'formulario', 'condicoes-trial'], palavras: [150, 400], ctas: 2, fonte: 'Stacked Marketer (Nelio, 2025): página simplificada +32% em conversão; amostra e duração não informadas', nota: 'Estimativa: 150 a 400 palavras e 3 a 5 blocos; sem faixa universal publicada.' },
  'trial-saas': { ctaEm: ['heroi', 'prova', 'cta-final'], secoes: ['heroi', 'demonstracao', 'prova', 'condicoes-trial', 'faq', 'cta-final'], palavras: [250, 725], ctas: 3, fonte: 'Unbounce Conversion Benchmark Report, SaaS (faixa de melhor desempenho, observada, não causal)', nota: 'Herói, produto, prova, condições do teste, FAQ, CTA.' },
  curso: { ctaEm: ['heroi', 'prova', 'preco-garantia', 'cta-final'], secoes: ['heroi', 'curriculo', 'instrutor', 'prova', 'preco-garantia', 'faq', 'cta-final'], palavras: [363, 1500], ctas: 4, fonte: 'Unbounce, educação (alvo de 363 palavras); Data36 (2019): 4.000 palavras e 4 vídeos 88 inscrições contra 45', nota: 'Curso caro: testar a versão longa (até cerca de 4.000 palavras) contra a compacta, por origem de tráfego.' },
  servico: { ctaEm: ['heroi', 'prova', 'cta-final'], secoes: ['heroi', 'problema', 'prova', 'processo', 'escopo', 'objecoes', 'cta-final'], palavras: [275, 745], ctas: 3, fonte: 'Unbounce, serviços profissionais (faixa de melhor desempenho, observada)', nota: 'Problema, prova, processo, escopo, objeções e consulta.' },
  ecommerce: { ctaEm: ['heroi', 'cta-final'], secoes: ['heroi', 'produto', 'preco', 'entrega', 'avaliacoes', 'faq', 'cta-final'], palavras: [100, 300], ctas: 2, fonte: 'Unbounce, análise de cópia de e-commerce (menos de 300 palavras, associação, não limite)', nota: 'Especificações necessárias podem passar de 300 palavras; conte palavras úteis, não pixels.' },
};

const CANAIS = {
  anuncio: { regra: 'H1 repete a promessa do anúncio; um H1 e subtítulo por grupo de anúncios (utm_campaign). Campaign Monitor, 2017-2018: +31,4% em inscrições de trial com verbos alinhados à busca.', cta: null },
  organico: { regra: 'Resposta direta no topo e H2 em forma de pergunta (geoReadiness); a página entra em busca generativa se for indexável e citável.', cta: null },
  social: { regra: 'Prova em vídeo curto (UGC 9:16) acima de depoimento em texto; o herói repete o gancho do post.', cta: null },
  email: { regra: 'Título, imagem e CTA do e-mail repetidos no herói; sem menu de navegação concorrente.', cta: null },
  whatsapp: { regra: 'CTA secundário "Tirar dúvidas no WhatsApp" com mensagem inicial do produto; nunca sobreposto à barra fixa.', cta: 'whatsapp' },
};

// Section sequence, CTA positions and length target for an offer, awareness level and channel.
export function landingAnatomy({ oferta = 'trial-saas', consciencia = 'produto', canal = 'anuncio' } = {}) {
  const base = ANATOMIA[oferta];
  if (!base) throw new Error(`Oferta desconhecida: ${oferta}. Use ${OFERTAS.join(', ')}.`);
  const nivel = CONSCIENCIA[consciencia];
  if (!nivel) throw new Error(`Nível de consciência desconhecido: ${consciencia}.`);
  const ids = [...base.secoes];
  // Low awareness opens with the problem; high awareness pulls price and offer up next to the hero.
  if (nivel.secao && !ids.includes(nivel.secao)) ids.splice(1, 0, nivel.secao);
  if (consciencia === 'mais-consciente') {
    const k = ids.findIndex((x) => ['preco', 'preco-garantia', 'condicoes-trial', 'oferta', 'formulario'].includes(x));
    if (k > 1) ids.splice(1, 0, ids.splice(k, 1)[0]);
  }
  const canalInfo = CANAIS[canal] ?? CANAIS.anuncio;
  const totalPeso = ids.reduce((t, id) => t + SECOES[id].peso, 0);
  const secoes = ids.map((id, i) => {
    const s = SECOES[id];
    const cta = base.ctaEm.includes(id);
    return {
      posicao: i + 1,
      id,
      titulo: s.titulo,
      precisa: id === 'heroi' && consciencia !== 'produto' ? [`abertura: ${nivel.abertura}`, ...s.precisa] : [...s.precisa],
      cta,
      alturaPx: { 390: s.alt[0], 1440: s.alt[1] },
      palavrasAlvo: Math.round(((base.palavras[0] + base.palavras[1]) / 2) * (s.peso / totalPeso)),
    };
  });
  const alt390 = secoes.reduce((t, s) => t + s.alturaPx[390], 0);
  const alt1440 = secoes.reduce((t, s) => t + s.alturaPx[1440], 0);
  const repetir = { 390: 3, 1440: 2 }; // estimate: r1 denies a universal "every N screens"; start here and test
  const lacunas = (larg, viewport) => {
    let y = 0; let ultimo = 0; const saida = [];
    for (const s of secoes) {
      if (s.cta) ultimo = y;
      y += s.alturaPx[larg];
      if (y - ultimo > repetir[larg] * viewport) { saida.push(s.id); ultimo = y; }
    }
    return saida;
  };
  return {
    oferta, consciencia, canal,
    secoes,
    palavras: { min: base.palavras[0], max: base.palavras[1] },
    telasEstimadas: { 390: Number((alt390 / VIEWPORTS.celular.altura).toFixed(1)), 1440: Number((alt1440 / VIEWPORTS.desktop.altura).toFixed(1)) },
    ctas: {
      quantidade: base.ctas,
      posicoes: secoes.filter((s) => s.cta).map((s) => s.id),
      repetirACadaTelas: repetir,
      repetirDepoisDe: { 390: lacunas(390, VIEWPORTS.celular.altura), 1440: lacunas(1440, VIEWPORTS.desktop.altura) },
      mesmoDestinoCorRotulo: true,
      botaoFixoNoCelular: oferta !== 'lead-magnet',
      cta2: canalInfo.cta ?? null,
    },
    consciente: { abertura: nivel.abertura, proximoPasso: nivel.proximoPasso },
    canalRegra: canalInfo.regra,
    fonte: base.fonte,
    nota: base.nota,
    redacao: 'O texto vem de writingBrief, headlineVariants, ctaLabel e microcopySet (direcao/escrita.mjs).',
  };
}

const HEROI_OFERTA = {
  'lead-magnet': { cta: 'Baixar o material', secundario: null, midia: 'captura da capa ou de uma página real do material', prova: 'numero' },
  'trial-saas': { cta: 'Iniciar teste grátis', secundario: 'Ver demonstração (tour sem formulário)', midia: 'demo-interativa', prova: 'logos' },
  curso: { cta: 'Quero entrar no curso', secundario: 'Ver o currículo', midia: 'video de 60 a 90 s do instrutor ou da aula', prova: 'depoimento' },
  servico: { cta: 'Agendar consulta', secundario: 'Falar no WhatsApp', midia: 'captura de um entregável real', prova: 'logos' },
  ecommerce: { cta: 'Adicionar ao carrinho', secundario: 'Tirar dúvidas no WhatsApp', midia: 'galeria do produto com preço e CEP', prova: 'avaliacoes' },
};

// What the hero carries, in order, with relative sizes and what must be visible at 390x844 and 1440x900.
export function heroSpec({ oferta = 'trial-saas', prova, midia } = {}) {
  const h = HEROI_OFERTA[oferta];
  if (!h) throw new Error(`Oferta desconhecida: ${oferta}.`);
  const tipoProva = prova ?? h.prova;
  const tipoMidia = midia ?? h.midia;
  const ordem = [
    { id: 'headline', funcao: 'a promessa e para quem é, em 1 a 2 linhas', tamanho: { 390: '32 a 40 px (estimativa r1); no perfil exuberante, mínimo 5x o corpo', 1440: '48 a 64 px (estimativa r1); no perfil exuberante, até 168 px', escala: 'displayScale({ heroMaxPx })' }, texto: 'headlineVariants({ promessa, prova, leitor })' },
    { id: 'subheadline', funcao: 'o mecanismo ou o complemento da promessa, 1 a 2 frases', tamanho: { 390: '16 a 18 px', 1440: '18 a 22 px' }, texto: 'writingBrief' },
    { id: 'cta-primario', funcao: h.cta, tamanho: { 390: 'largura total, 48 a 56 px de altura', 1440: '48 a 56 px de altura, largura do rótulo' }, texto: 'ctaLabel({ acao, objeto, beneficio })' },
    { id: 'microcopy', funcao: 'condição que remove a dúvida (cartão, prazo, cobrança)', tamanho: { 390: '14 a 16 px', 1440: '14 a 16 px' }, texto: 'microcopySet' },
    { id: 'cta-secundario', funcao: h.secundario ?? 'omitir; testar a versão sem secundário', tamanho: { 390: 'link ou contorno, abaixo do primário', 1440: 'contorno ao lado do primário' }, texto: 'ctaLabel' },
    { id: 'prova-rapida', funcao: tipoProva === 'logos' ? '3 a 5 logotipos reais em cor discreta' : tipoProva === 'numero' ? '1 número com unidade, fonte e período' : tipoProva === 'avaliacoes' ? 'nota, quantidade e link das avaliações' : 'um depoimento curto identificado', tamanho: { 390: 'faixa de 1 linha logo abaixo do CTA', 1440: 'faixa de 1 linha logo abaixo do CTA' }, texto: 'writingBrief({ provas })' },
    { id: 'midia', funcao: tipoMidia, tamanho: { 390: 'depois do CTA, proporção fixa, capa estática', 1440: 'coluna da direita, altura do bloco de texto' }, texto: 'imagem principal sem loading lazy; fetchpriority alto só nela' },
  ];
  return {
    oferta, ordem,
    layout: { 390: 'empilhado: promessa, complemento e CTA antes da mídia', 1440: 'duas colunas: texto e CTA à esquerda, mídia à direita' },
    dobra: {
      390: 'H1, benefício e CTA primário dentro de 390 x 844, sem cabeçalho cobrindo',
      1440: 'H1, subheadline, CTA e prova rápida dentro de 1440 x 900',
      altura: 'min-height 100svh só se não empurrar o CTA; testar também uma janela baixa',
    },
    desempenho: 'LCP até 2,5 s no percentil 75 (web.dev): a mídia do herói é o provável LCP',
    fonte: 'r1 técnicas 2 e 3; r3 técnica 7; r4 técnica 2',
  };
}

// Relative luminance helpers: used only to pick the accent with the strongest contrast.
const lum = (hex) => {
  const h = String(hex ?? '').replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const razao = (a, b) => { const x = lum(a); const y = lum(b); if (x == null || y == null) return null; const [p, q] = x > y ? [x, y] : [y, x]; return (p + 0.05) / (q + 0.05); };

const CTA2 = { 'lead-magnet': null, 'trial-saas': 'Falar com vendas (contorno); testar a remoção em campanha de intenção única', curso: 'Ver o currículo (link)', servico: 'Falar no WhatsApp', ecommerce: 'Tirar dúvidas no WhatsApp, longe da barra fixa' };

// CTA count, position, sticky bar, secondary, accent color and micro-interaction (r4).
// paleta = vividPalette() output (acentos[] and superficie), optional.
export function ctaPlan({ paginaAltura = 5000, telas, oferta = 'trial-saas', paleta } = {}) {
  const alturaTela = VIEWPORTS.celular.altura;
  const nTelas = num(telas) ?? Math.max(1, Math.round(paginaAltura / alturaTela));
  const altura = Math.max(paginaAltura, nTelas * alturaTela);
  const base = ANATOMIA[oferta]?.ctas ?? 3;
  const quantidade = clamp(Math.max(base, Math.round(nTelas / 3) + 1), 2, 7);
  const posicoes = [];
  for (let i = 0; i < quantidade; i++) {
    const y = i === 0 ? 160 : i === quantidade - 1 ? Math.max(altura - 700, 160) : Math.round(160 + ((altura - 860) * i) / (quantidade - 1));
    posicoes.push({ ordem: i + 1, yPx: y, tela: Number((y / alturaTela).toFixed(1)), onde: i === 0 ? 'herói, acima da dobra' : i === quantidade - 1 ? 'fechamento, seção própria' : 'depois de um bloco decisivo (prova, oferta, objeções)' });
  }
  let cor = { origem: 'sem paleta: reservar uma cor saturada só para o CTA e testar duas, mantendo texto, posição e oferta iguais' };
  const surf = paleta?.superficie?.hex;
  if (surf && arr(paleta.acentos).length) {
    const melhor = arr(paleta.acentos).map((a) => ({ hex: a.hex, css: a.css, razao: razao(a.hex, surf) })).filter((a) => a.razao != null).sort((a, b) => b.razao - a.razao)[0];
    if (melhor) {
      const rotulo = (razao('#ffffff', melhor.hex) ?? 0) >= (razao('#111111', melhor.hex) ?? 0) ? '#ffffff' : '#111111';
      cor = { origem: 'vividPalette: o acento de maior contraste com a superfície', fundo: melhor.hex, css: melhor.css, razaoComSuperficie: Number(melhor.razao.toFixed(2)), rotulo, regra: 'a cor do CTA não aparece em nenhum outro elemento da tela' };
    }
  }
  return {
    oferta, telas: nTelas, paginaAltura: altura,
    quantidade, posicoes,
    repetirACadaTelas: { 390: 3, 1440: 2 },
    altura: { botao: '48 a 56 px', barraFixa: '64 a 80 px', rotulo: '16 a 18 px' },
    larguraCelular: 'total',
    botaoFixoCelular: oferta === 'lead-magnet' ? { ativo: false, motivo: 'o formulário já está no herói' } : { ativo: true, conteudo: 'preço e CTA primário', aparece: 'quando o CTA do herói sai da tela', some: 'quando o CTA final entra', evitar: 'sobrepor o botão de WhatsApp', medir: 'compra e receita por visitante, não só cliques' },
    secundario: { sugestao: CTA2[oferta] ?? null, peso: 'contorno ou link, nunca preenchido', medir: 'as duas conversões ao testar a remoção' },
    cor,
    microinteracao: { pressionar: 'scale(.98) por 120 a 180 ms', processando: 'trocar o rótulo por "Processando…" sem mudar a largura', sucesso: 'confirmação só depois do retorno real', evitar: 'pulsação ou oscilação contínua' },
    microcopy: 'Uma linha de 14 a 16 px sob o botão com duração do teste, cartão e cobrança posterior.',
    evidencias: [
      { efeito: 'CTA acima da dobra: +80% em adições ao carrinho (3 dias, adição não é compra)', fonte: 'Clear Within, Shogun, 2025' },
      { efeito: 'Barra fixa no celular: +27% de cliques, +8% de adições, +7% de conversão; receita por visitante no celular -18%, sem significância', fonte: 'Little Bible Stories, Blend Commerce, 2026' },
      { efeito: 'Sem oscilação contínua: passagem à página seguinte de 50,66% para 54,91% (1.974 participantes)', fonte: '99Ways, A/B de CTA' },
      { efeito: 'Rótulo que descreve o passo: +104% mês contra mês no início de trial (oferta diferente nas duas pontas)', fonte: 'Going, Marketing Tech News, 2025' },
      { efeito: 'Contraste de fundo e CTA: +25% de cliques; verde-claro no lugar do azul-escuro, de 0,43% para 0,81% em 30 dias', fonte: 'Expoze.io (HubSpot, 2025) e Directive, 2025' },
      { efeito: 'Sem CTA secundário: +18% em ligações, -7% em agendamentos por formulário', fonte: 'GetUplift, 2025' },
    ],
  };
}

const TODAS = OFERTAS;
// 20 triggers (r2 #1 to #17 plus real-time proof, UGC and risk reversal from r4 and r5).
// limite = the one sentence on what becomes a dark pattern and wears the brand down.
export const TRIGGERS = [
  { id: 'escassez', nome: 'Escassez', componente: 'Aviso junto do seletor de variante e do preço', texto: 'Restam 3 unidades deste tamanho', posicao: 'abaixo do seletor, antes do CTA', cor: 'âmbar discreto sobre fundo neutro', animacao: 'nenhuma, texto estático', ofertas: ['ecommerce', 'curso'], evidencia: { efeito: 'efeito padronizado 0,39 sobre intenção de compra (131 estudos, 416 tamanhos de efeito); não é +39% em vendas', fonte: 'metanálise, Monash' }, limite: 'Contador inventado ou estoque que não é da variante vira prática enganosa (FTC, DSA, CDC) e queima a marca no primeiro print que circula.' },
  { id: 'urgencia', nome: 'Urgência', componente: 'Faixa de prazo acima do CTA', texto: 'Oferta termina em 26/06, às 23h59', posicao: 'acima do CTA, uma faixa por tela (estimativa)', cor: 'vermelho-tijolo só no prazo, nunca no botão', animacao: 'contagem que atualiza sem piscar', ofertas: TODAS, evidencia: { efeito: 'efeito padronizado 0,34 para escassez temporal, varia por produto', fonte: 'metanálise, Monash; Amazon Lightning Deals com reserva de 15 min' }, limite: 'Relógio que reinicia sem a oferta acabar é prática enganosa pela FTC e pelo CDC, e o cliente que percebe nunca mais acredita em prazo seu.' },
  { id: 'prova-social', nome: 'Prova social', componente: 'Linha de nota, quantidade e link das avaliações junto do título', texto: '4,8 de 5 · 1.240 avaliações', posicao: 'junto do título e do CTA; lista completa mais abaixo', cor: 'estrela em âmbar, texto neutro', animacao: 'nenhuma', ofertas: TODAS, evidencia: { efeito: 'produto com 5 avaliações teve probabilidade de compra 270% maior que sem avaliações (observacional)', fonte: 'análise de varejista, Donnuab; TurboDebt +14% (Trustpilot, 2026)' }, limite: 'Avaliação comprada ou filtrada só para as favoráveis é infração (regra de avaliações da FTC) e o primeiro comentário real desmonta a vitrine.' },
  { id: 'autoridade', nome: 'Autoridade', componente: 'Citação curta com nome, credencial e link da fonte', texto: 'Dra. Ana Lima, dermatologista: "Indicado para pele sensível"', posicao: 'ao lado da afirmação que sustenta', cor: 'neutra, selo no tom da marca', animacao: 'nenhuma', ofertas: TODAS, evidencia: { efeito: 'efeito pequeno da expertise em alegações de saúde, g = 0,20 (16 estimativas, 10 artigos)', fonte: 'revisão sistemática, 2026' }, limite: 'Credencial genérica usada para provar tudo, ou especialista pago apresentado como independente, é endosso enganoso e custa mais confiança do que dá.' },
  { id: 'reciprocidade', nome: 'Reciprocidade', componente: 'Ferramenta ou amostra que entrega o resultado antes do convite', texto: 'Cole a URL e receba o diagnóstico', posicao: 'herói ou seção logo após a promessa', cor: 'a cor de ação da marca', animacao: 'resultado aparecendo em 300 a 600 ms', ofertas: ['lead-magnet', 'trial-saas', 'servico'], evidencia: { efeito: 'reciprocidade percebida associa-se à nota do produto (beta 0,222), não à intenção de compra (beta -0,032)', fonte: 'JECR, 2023; HubSpot Website Grader (2025)' }, limite: 'Presente chamado de grátis que cobra depois, ou que exige avaliação positiva, é isca e vira reclamação pública.' },
  { id: 'ancoragem', nome: 'Ancoragem de preço', componente: 'Preço anterior riscado, preço atual e economia no mesmo card', texto: 'De R$ 497 por R$ 297 · economia de R$ 200', posicao: 'card de oferta, com prazo e condições ao lado', cor: 'riscado em cinza, atual na cor de destaque', animacao: 'nenhuma', ofertas: ['curso', 'ecommerce', 'trial-saas'], evidencia: { efeito: 'âncora de US$ 0,25 rendeu US$ 0,39 em média; âncora de US$ 1,75 rendeu US$ 1,09 (pagamento voluntário)', fonte: 'Jung et al., Berkeley Haas, 2016' }, limite: 'Preço "de" que nunca foi praticado é desconto fictício (Senacon alertou em 2025, CDC) e cada Black Friday gasta a credibilidade que a tabela comprou.' },
  { id: 'aversao-perda', nome: 'Aversão à perda', componente: 'Mensagem factual junto da ação com saída visível', texto: 'Crie um perfil para salvar seu progresso · Depois', posicao: 'depois de um primeiro resultado útil', cor: 'neutra, sem alarme', animacao: 'nenhuma ameaça animada', ofertas: ['trial-saas', 'curso'], evidencia: { efeito: 'mensagem de perda levou mais que o dobro de clientes a voltar a usar o cartão', fonte: 'Gneezy e coautores, experimento de campo (TAU)' }, limite: 'Apagar progresso ou esconder o "depois" para forçar cadastro é manipulação e entrega usuário irritado, não cliente.' },
  { id: 'chamariz', nome: 'Efeito chamariz', componente: 'Três planos alinhados com uma opção claramente inferior ao alvo', texto: 'Básico · Pro (alvo) · Pro Plus', posicao: 'tabela de planos', cor: 'alvo em destaque, os outros neutros', animacao: 'nenhuma', ofertas: ['trial-saas', 'curso'], evidencia: { efeito: '+9,2 pontos percentuais na opção-alvo em 24 comparações; só 11 de 91 tentativas posteriores tiveram efeito confiável', fonte: 'estudo clássico e replicação (Cornell eCommons)' }, limite: 'Plano fictício ou indisponível só para empurrar a escolha é manobra de tabela, e a retenção cai quando o cliente entende o jogo.' },
  { id: 'compromisso', nome: 'Compromisso gradual', componente: 'Primeira escolha ou exercício antes do cadastro', texto: 'Escolha seu objetivo · 1 de 3', posicao: 'primeira tela do fluxo', cor: 'a cor de ação', animacao: 'transição entre passos em 180 a 240 ms', ofertas: ['trial-saas', 'curso', 'lead-magnet'], evidencia: { efeito: '52,8% aceitaram o pedido maior depois de uma pesquisa curta, contra 22,2% no pedido direto', fonte: 'Freedman e Fraser; generalização para formulário web incerta' }, limite: 'Fragmentar a contratação para esconder preço ou renovação até o último passo é armadilha e gera estorno.' },
  { id: 'curiosidade', nome: 'Curiosidade', componente: 'Título específico com consequência ainda não revelada', texto: 'O que mudou quando 8.977 manchetes foram testadas', posicao: 'título de 1 a 2 linhas com resumo de apoio', cor: 'tipografia de destaque, sem cor extra', animacao: 'revelação do resumo em 200 ms', ofertas: ['lead-magnet', 'curso'], evidencia: { efeito: 'resposta dependente do contexto: 1,17% de cliques na manchete menos concreta contra 1,06% na mais concreta', fonte: 'análise de 8.977 experimentos, PMC, 2025' }, limite: 'Prometer uma descoberta que não existe ("você não vai acreditar") é isca e treina o leitor a ignorar seus títulos.' },
  { id: 'enquadramento', nome: 'Enquadramento', componente: 'Total em destaque com a diferença incremental logo abaixo', texto: 'R$ 59/mês · + R$ 10/mês em relação ao plano anterior', posicao: 'card de cada plano', cor: 'diferença em texto secundário', animacao: 'nenhuma', ofertas: ['trial-saas', 'ecommerce', 'curso'], evidencia: { efeito: 'participação dos conjuntos médio e grande de 14,5% para 16,9% (30.426 compras); mede a escolha entre opções, não a conversão total', fonte: 'Quantitative Marketing and Economics, econstor' }, limite: 'Mostrar só a parcela ou só a diferença no lugar do preço total é omissão (CDC e decreto do comércio eletrônico) e vira estorno.' },
  { id: 'von-restorff', nome: 'Destaque único (Von Restorff)', componente: 'Um card de plano com borda, fundo e faixa distintos', texto: 'Mais escolhido', posicao: 'um card por grupo, o do meio ou o recomendado', cor: 'borda e faixa na cor de ação, os outros neutros', animacao: 'elevação de 4 a 8 px no hover', ofertas: ['trial-saas', 'curso', 'ecommerce'], evidencia: { efeito: 'palavras em tamanho duplo lembradas por 60% contra 45,7%; mede memória, não escolha de plano', fonte: 'resumo do estudo, Psychology.com' }, limite: '"Mais popular" que não bate com os dados, ou destaque que esconde o plano certo para o cliente, é rótulo falso e troca recompra por churn.' },
  { id: 'hick', nome: 'Menos opções (Hick-Hyman)', componente: 'Três ou quatro cards agrupados por necessidade, comparação detalhada abaixo', texto: 'Starter · Professional · Organization · Enterprise', posicao: 'tabela de planos', cor: 'neutra', animacao: 'expansão da comparação em 200 ms', ofertas: ['trial-saas', 'ecommerce', 'curso'], evidencia: { efeito: 'de 4 para 8 alternativas equiprováveis a informação sobe de 2 para 3 bits; o tempo depende do b da tarefa', fonte: 'Proctor e Schneider, 2018' }, limite: 'Cortar opções importantes ou esconder a comparação para simplificar vira empurrar o cliente ao plano mais caro.' },
  { id: 'fitts', nome: 'Alvo grande e próximo (Fitts)', componente: 'Botão largo perto dos campos que o antecedem', texto: 'Finalizar compra', posicao: 'fim do bloco de campos, em posição previsível no celular', cor: 'a cor de ação', animacao: 'escala .98 ao pressionar', ofertas: ['ecommerce', 'trial-saas', 'servico'], evidencia: { efeito: 'tempos de movimento de 180 a 731 ms conforme as condições da tarefa; não é ganho previsto para um botão', fonte: 'MacKenzie, 1992' }, limite: 'Aumentar "comprar" e encolher "cancelar" de propósito é obstáculo ao cancelamento (FTC, ROSCA) e fabrica reclamação.' },
  { id: 'zeigarnik', nome: 'Progresso real (Zeigarnik)', componente: 'Barra e texto de etapa no topo do formulário', texto: 'Etapa 2 de 4', posicao: 'topo de formulário de várias etapas', cor: 'barra na cor de ação', animacao: 'preenchimento em 240 ms', ofertas: ['lead-magnet', 'trial-saas', 'servico', 'ecommerce'], evidencia: { efeito: 'razão de recordação de 0,99 entre tarefas interrompidas e concluídas em 38 publicações: sem vantagem geral de memória', fonte: 'metanálise, Nature Humanities and Social Sciences Communications, 2025' }, limite: 'Barra que anda sem trabalho concluído, ou "seu cadastro está incompleto" sem necessidade, é pressão falsa e some do e-mail do cliente.' },
  { id: 'pico-fim', nome: 'Final marcante (pico-fim)', componente: 'Confirmação com número do pedido, entrega, próximo passo e contato', texto: 'Pedido 48213 confirmado · chega até 14/11', posicao: 'página de agradecimento, primeiro bloco', cor: 'verde de sucesso e neutros', animacao: 'sucesso breve de 600 a 900 ms', ofertas: TODAS, evidencia: { efeito: 'final menos doloroso baixou o desconforto global de 4,9 para 4,4 (682 pacientes); contexto médico, não checkout', fonte: 'revisão de resultados, Conyso' }, limite: 'Celebrar o pagamento antes da confirmação real, ou enterrar problema de entrega sob animação, gera chargeback.' },
  { id: 'recencia', nome: 'Resumo antes do clique final (recência)', componente: 'Linha com total, periodicidade e próxima cobrança junto do CTA final', texto: 'R$ 59/mês, renova em 12/12 · Cancele quando quiser', posicao: 'imediatamente acima do botão de pagar', cor: 'texto secundário legível', animacao: 'nenhuma', ofertas: ['trial-saas', 'curso', 'ecommerce'], evidencia: { efeito: 'a vantagem dos itens finais caiu após 10 s de tarefa e sumiu aos 30 s (46 participantes, memória imediata)', fonte: 'resumo, Psychology.com' }, limite: 'Repetir só os benefícios e empurrar renovação e taxas para longe do botão é apresentação desequilibrada e vira cobrança contestada.' },
  { id: 'tempo-real', nome: 'Prova em tempo real', componente: 'Linha discreta com atividade recente perto do preço', texto: '12 compras nas últimas 24 horas', posicao: 'junto do preço ou da disponibilidade, com espaço reservado', cor: 'neutra com ponto verde', animacao: 'fade de 200 ms, sem rotação automática', ofertas: ['ecommerce', 'curso', 'trial-saas'], evidencia: { efeito: '+4,09% na conversão geral e +5,7% no celular (A/B de 15 dias)', fonte: 'The Scout Store, Flockr, 2025' }, limite: 'Notificação sintetizada ou sem janela de tempo é atividade falsa (FTC) e o visitante que reconhece o padrão desconfia do resto da página.' },
  { id: 'ugc', nome: 'Depoimento em vídeo de cliente (UGC)', componente: 'Cartões verticais 9:16 com capa estática e botão de reprodução', texto: 'Maria usa há 3 meses · 0:42', posicao: 'junto da demonstração ou da objeção que o vídeo responde', cor: 'capa real, sem filtro de marca', animacao: 'o player só carrega após o toque', ofertas: ['ecommerce', 'curso', 'servico'], evidencia: { efeito: 'quem interagiu com o vídeo converteu 3,4 vezes mais (observacional: quem assiste já queria comprar)', fonte: 'Hyland’s, Firework' }, limite: 'Vídeo roteirizado ou pago sem identificação apresentado como cliente comum é endosso oculto (FTC) e cai no primeiro comentário.' },
  { id: 'reversao-de-risco', nome: 'Reversão de risco', componente: 'Linha de condições ao lado do CTA e bloco de garantia ou devolução', texto: 'Teste de 14 dias, sem cartão · devolução em 7 dias', posicao: 'sob o CTA e ao lado do preço', cor: 'neutra, ícone de escudo na cor da marca', animacao: 'nenhuma', ofertas: TODAS, evidencia: { efeito: '67% dos sites de produto não mostravam o custo total perto da compra; custos extras foram motivo de abandono para 40% dos compradores que abandonaram por outras razões que não navegar', fonte: 'Baymard, página de produto e pesquisa de checkout' }, limite: 'Garantia cheia de letra miúda, ou "sem cartão" quando cobra depois, é promessa quebrada (CDC art. 30 e 37) e atrai o pedido de reembolso em massa.' },
];

// Picks triggers for an offer (or the ones named) and orders them by screen position. Suggestions only.
export function persuasionLayer({ oferta = 'trial-saas', gatilhos } = {}) {
  const ids = arr(gatilhos);
  const escolhidos = ids.length ? TRIGGERS.filter((t) => ids.includes(t.id)) : TRIGGERS.filter((t) => t.ofertas.includes(oferta));
  const desconhecidos = ids.filter((id) => !TRIGGERS.some((t) => t.id === id));
  const ordemPos = ['herói', 'título', 'junto do título', 'seletor', 'preço', 'card', 'tabela', 'cta', 'botão', 'formulário', 'final', 'agradecimento'];
  const peso = (t) => { const p = t.posicao.toLowerCase(); const i = ordemPos.findIndex((k) => p.includes(k)); return i < 0 ? 99 : i; };
  const ordenados = [...escolhidos].sort((a, b) => peso(a) - peso(b));
  const sugestoes = [];
  const tem = (id) => escolhidos.some((t) => t.id === id);
  if (tem('escassez') && tem('urgencia')) sugestoes.push('Escassez e urgência no mesmo bloco competem: ponha uma por tela e a outra em outra seção.');
  if (escolhidos.length > 5) sugestoes.push(`${escolhidos.length} gatilhos ativos juntos diluem cada um; comece com 3 a 4 e meça (estimativa).`);
  if (tem('von-restorff') && tem('chamariz')) sugestoes.push('Destaque único e chamariz atuam no mesmo card: teste um de cada vez.');
  if (desconhecidos.length) sugestoes.push(`Gatilho desconhecido: ${desconhecidos.join(', ')}. Veja TRIGGERS.`);
  return {
    oferta,
    gatilhos: ordenados.map((t) => ({ id: t.id, nome: t.nome, componente: t.componente, texto: t.texto, posicao: t.posicao, cor: t.cor, animacao: t.animacao, evidencia: t.evidencia, limite: t.limite })),
    porTela: { max: 2, regra: 'No máximo 2 gatilhos visíveis ao mesmo tempo em 390 px (estimativa)' },
    validacao: 'Teste uma mudança por vez e acompanhe cancelamento, devolução e permanência, além do clique.',
    sugestoes,
  };
}

const PROVAS = {
  logos: { componente: 'faixa de 3 a 5 logotipos reais, cor discreta', posicao: 'logo abaixo do CTA do herói', densidade: '1 faixa por página', evidencia: 'Stacked Marketer (2025): prova social abaixo da dobra no lugar de um logotipo, mais de 53% relativo, sem amostra informada' },
  numeros: { componente: 'faixa de 2 a 3 números com unidade, fonte e período', posicao: 'abaixo do herói', densidade: '1 faixa por página', evidencia: 'Notion (2026): usuários, empresas e nota G2 como alegações da marca' },
  depoimento: { componente: 'cartão com citação fiel, nome, função, empresa e resultado', posicao: 'junto da demonstração ou da objeção que responde', densidade: '1 a cada 2 a 3 telas (estimativa)', evidencia: 'RoomPriceGenie na Notion (2026): mais de 30 horas por mês, resultado do cliente' },
  avaliacoes: { componente: 'nota, quantidade e origem verificável, com link para o conjunto', posicao: 'junto do título e do CTA', densidade: 'resumo no topo e lista completa abaixo', evidencia: 'TurboDebt (Trustpilot, 2026): +14% na página Apply Now' },
  ugc: { componente: 'cartões 9:16 com capa estática; player sob demanda', posicao: 'depois da demonstração', densidade: '3 a 5 cartões numa fileira', evidencia: 'Hyland’s (Firework): 3,4 vezes mais conversão em quem interagiu, observacional' },
  'tempo-real': { componente: 'linha discreta com janela de tempo explícita', posicao: 'perto do preço ou da disponibilidade, espaço reservado', densidade: '1 linha por tela', evidencia: 'The Scout Store (Flockr, 2025): +4,09% na conversão, A/B de 15 dias' },
  caso: { componente: 'cartão de caso com número do cliente e link', posicao: 'depois da oferta, antes das objeções', densidade: '1 a 3 casos', evidencia: 'Zapier (Arcade, 2025): demo embutida +70% em contatos comerciais' },
};

// Where each proof goes and how dense; reports what is missing near the hero.
export function socialProofPlan({ provas = [] } = {}) {
  const tipos = arr(provas).map((p) => (typeof p === 'string' ? p : p?.tipo)).filter(Boolean);
  const desconhecidas = tipos.filter((t) => !PROVAS[t]);
  const itens = tipos.filter((t) => PROVAS[t]).map((t) => ({ tipo: t, ...PROVAS[t] }));
  const faltam = [];
  if (!tipos.some((t) => ['logos', 'numeros', 'avaliacoes', 'depoimento'].includes(t))) faltam.push('Sem prova perto do herói: ponha logotipos, um número ou a nota das avaliações logo abaixo do CTA.');
  if (!tipos.includes('depoimento') && !tipos.includes('caso')) faltam.push('Sem depoimento identificado: um por objeção principal, com nome, função e resultado.');
  if (tipos.length < 2) faltam.push('Uma única prova: combine duas famílias (agregada e individual).');
  return {
    itens, desconhecidas, faltam,
    densidade: 'Uma prova a cada 2 a 3 telas em 390 px; nunca duas do mesmo tipo coladas (estimativa).',
    regras: ['Só dado real, com janela de tempo e fonte.', 'Número sempre com unidade, fonte e período.', 'Reserve espaço para a prova não deslocar a página.'],
  };
}

// Form: inline, modal or steps; fields per conversion, WhatsApp and quiz/calculator as lead generators (r1 #15 #16, r4 #7 #8 #9 #10).
export function formPlan({ campos = 3, oferta = 'lead-magnet' } = {}) {
  const lista = Array.isArray(campos) ? campos : null;
  const n = lista ? lista.length : num(campos) ?? 3;
  const alvo = { 'lead-magnet': [1, 2], 'trial-saas': [2, 3], curso: [2, 4], servico: [3, 5], ecommerce: [8, 8] }[oferta];
  if (!alvo) throw new Error(`Oferta desconhecida: ${oferta}.`);
  const sugestoes = [];
  if (n > alvo[1]) sugestoes.push(oferta === 'ecommerce' ? 'Checkout acima de 8 campos: remova o que não se aplica, ofereça compra como visitante (Baymard: média de 11,3 campos e 5,1 etapas em 2024).' : `${n} campos para ${oferta}: o alvo é ${alvo[0]} a ${alvo[1]}. HubSpot (40 mil páginas): mais campos associa-se a menos conversão, sobretudo caixas de texto longas e seletores.`);
  if (lista?.some((c) => /telefone|phone|whats/i.test(c)) && oferta === 'lead-magnet') sugestoes.push('Telefone só se a entrega precisar; sem ele o formulário fica mais curto.');
  const passos = n <= 4 ? 1 : clamp(Math.ceil(n / 4), 2, 3);
  const modo = passos > 1 ? 'passos' : oferta === 'lead-magnet' || oferta === 'trial-saas' ? 'inline' : n <= 3 ? 'inline' : 'inline-ou-modal';
  return {
    oferta, campos: n, camposAlvo: alvo, modo, passos,
    camposPorPasso: passos > 1 ? Math.ceil(n / passos) : n,
    inlineOuModal: { inline: '45,53% de envios por interação em formulário estático contra 25,96% em modal (observacional, o denominador não é o total de visitantes)', fonte: 'Factors.ai, 2025', medir: 'leads qualificados por visitante da página' },
    layout: { 390: 'coluna única, campo e botão empilhados, rótulo sempre visível', 1440: 'campo de e-mail e CTA lado a lado quando a oferta é curta' },
    etapas: passos > 1 ? { indicador: `Etapa 1 de ${passos}`, regra: 'preserve as respostas ao voltar e meça início e abandono de cada etapa', contraponto: 'Vancouver 2010: página única +21,8% em conclusão contra várias etapas (checkout, não lead)' } : null,
    whatsapp: { cta: 'Tirar dúvidas no WhatsApp', onde: 'CTA secundário junto de preço e entrega', mensagem: 'preenchida com nome e URL do produto', fonte: 'Hering: R$ 1,5 milhão via WhatsApp em janeiro de 2025 e 20% de conversão na operação conversacional (OmniChat, 2026)', medir: 'conversas iniciadas, atendidas e vendas' },
    geradorDeLead: {
      quiz: 'Começar direto pela primeira pergunta, 3 a 5 perguntas, uma por tela, progresso "1 de 3". Lavender World: 4,4% de cadastros com "iniciar ou pular" contra 21,3% direto nas opções (sequencial, Claspo, 2026).',
      calculadora: 'Entradas à esquerda, resultado à direita, CTA "Receber cálculo detalhado"; comece com 3 entradas. BEMO: 4.000 visitantes e US$ 4 milhões em pipeline (Outgrow; pipeline não é receita).',
    },
    sugestoes,
    redacao: 'Rótulos e erros: microcopySet. Botão: ctaLabel.',
  };
}

// Pricing: highlight, anchor, order, toggle and incremental framing (r2 #6 #8 #11 #12 #13, r4 #15 #16 #17).
export function pricingTable({ planos = [] } = {}) {
  const lista = arr(planos).map((p, i) => ({ nome: p.nome ?? `Plano ${i + 1}`, preco: num(p.preco) ?? 0, destaque: !!p.destaque, recursos: arr(p.recursos), anual: num(p.anual) }));
  const sugestoes = [];
  if (lista.length < 2) sugestoes.push('Uma tabela precisa de 2 ou mais planos reais para comparar.');
  if (lista.length > 4) sugestoes.push(`${lista.length} planos: comece com 3 ou 4 e leve o resto à comparação detalhada (Hick-Hyman).`);
  const ordenados = [...lista].sort((a, b) => a.preco - b.preco);
  const marcados = ordenados.filter((p) => p.destaque);
  if (marcados.length > 1) sugestoes.push('Mais de um plano destacado dilui o efeito; mantenha só um por grupo.');
  const alvo = marcados[0] ?? ordenados[Math.min(1, ordenados.length - 1)];
  const cartoes = ordenados.map((p, i) => ({
    nome: p.nome,
    preco: p.preco,
    destaque: p === alvo,
    selo: p === alvo ? 'Mais escolhido (só se os dados disserem)' : null,
    incremental: i > 0 ? `+ R$ ${(p.preco - ordenados[i - 1].preco).toFixed(2).replace('.', ',')} por mês em relação ao ${ordenados[i - 1].nome}` : null,
    equivalenteMensal: p.anual != null ? Number((p.anual / 12).toFixed(2)) : null,
    totalAnual: p.anual,
    economiaAnualPct: p.anual != null && p.preco > 0 ? Math.round((1 - p.anual / (p.preco * 12)) * 100) : null,
  }));
  return {
    cartoes,
    ordem: { padrao: 'crescente, o destacado no meio ou à direita', teste: 'premium primeiro contra crescente, sem mudar preço nem selo no mesmo teste', medir: 'receita por visitante, distribuição entre planos e conversão total' },
    ancora: 'O plano mais completo visível, com diferenciais reais; ele ancora o valor dos demais (HubSpot, Schematic 2026; sem resultado público que isole o efeito).',
    toggle: { posicao: 'acima dos cartões, atualiza todos os preços juntos', mostrar: 'equivalente mensal e total cobrado por ano', padrao: 'testar mensal contra anual; Masterly: +24% em início de testes com plano principal e anual pré-selecionados (não isola o toggle); Notion: "Economize até 20% no anual"' },
    destaque: 'Um card com borda, fundo e faixa; botões alinhados na base de todos os cartões.',
    estudos: [
      { tema: 'Enquadramento', dado: 'preço adicional explícito subiu a participação de conjuntos médio e grande de 14,5% para 16,9% (30.426 compras)', fonte: 'Quantitative Marketing and Economics' },
      { tema: 'Chamariz', dado: '+9,2 pontos no clássico; 11 de 91 tentativas posteriores com efeito confiável', fonte: 'Cornell eCommons' },
      { tema: 'Destaque', dado: 'Notion destaca o plano Business; sem ganho divulgado', fonte: 'Storylane, 2026' },
    ],
    sugestoes,
  };
}

// Popup, announcement bar, timing and frequency (r4 #11 #12). Suggestions, never rules.
export function exitAndTiming() {
  return {
    popupSaida: {
      desktop: 'testar atraso de 6 a 10 s contra sinal de saída; 2,4% de cadastro por exibição com 6 a 10 s, 1,9% imediato, 1,8% em saída (1,24 bilhão de exibições, 2025)',
      celular: 'sinal comportamental próprio, como rolagem rápida para cima; sem saída de cursor',
      frequencia: 'uma exibição por sessão; sem popup no pagamento',
      medir: 'receita por visitante elegível, não só cadastros',
      fonte: 'Omnisend, 2026; Phoria Jewellery, 3.500 inscrições de janeiro a maio de 2025 (Dazze)',
      oferta: 'o conteúdo do popup é a oferta da página, em 1 campo e 1 botão',
    },
    barraDeAnuncio: {
      altura: '36 a 44 px no desktop, até 2 linhas no celular',
      conteudo: 'uma mensagem e um link, como "Frete grátis acima de R$ X · Ver condições"',
      movimento: 'sem rotação automática; testar mensagem e cor separadamente',
      evidencia: 'Salty Captain: +234,54% de cliques e +13,39% na conversão ao testar a cor (Convert, 2025)',
    },
    timing: ['6 a 10 s de permanência antes de qualquer camada', 'nunca sobre formulário em preenchimento', 'a barra fica; o popup aparece uma vez', 'camada nova só depois de fechar a anterior'],
    personalizacao: 'utm_campaign mapeia variantes aprovadas de H1 e CTA, com padrão para origem desconhecida (Wantable, Landingi, 2026); "Continue explorando" para quem volta com carrinho (Empria: 16% dos pedidos com recomendados, Aqurate, 2025).',
    nota: 'Tudo é sugestão a testar com controle; nenhum número é regra.',
  };
}

const GEO_ITENS = [
  { chave: 'respostaDiretaNoTopo', peso: 20, texto: 'Resposta direta de 1 parágrafo no topo da página, antes do detalhe.' },
  { chave: 'h2Perguntas', peso: 12, texto: 'Seções em torno de uma pergunta real: H2 em forma de pergunta e resposta logo abaixo.' },
  { chave: 'faq', peso: 12, texto: 'FAQ com 4 a 6 perguntas reais, respostas curtas e link para o detalhe.' },
  { chave: 'schema', peso: 14, texto: 'JSON-LD (Product, Offer, Article, FAQPage ou Organization) gerado dos mesmos dados da tela.' },
  { chave: 'dadosEmHtml', peso: 14, texto: 'Título, preço, especificações e disponibilidade em HTML, não em imagem nem atrás de clique.' },
  { chave: 'tabelaComparativa', peso: 6, texto: 'Tabela HTML para comparações (planos, modelos, antes e depois).' },
  { chave: 'dataEFonte', peso: 8, texto: 'Data de atualização e fonte junto de cada número.' },
  { chave: 'botsPermitidos', peso: 8, texto: 'Googlebot, OAI-SearchBot e PerplexityBot permitidos no robots, se a meta é aparecer nessas buscas.' },
  { chave: 'linksInternos', peso: 6, texto: 'Links internos apontando para a página, com texto descritivo.' },
];

// What a page needs to be quoted by generative engines (r5 #3 to #6). Returns the score and what is missing.
export function geoReadiness(pagina = {}) {
  const p = pagina ?? {};
  const verdade = (k) => {
    const v = p[k];
    if (k === 'schema') return arr(v).length > 0;
    if (k === 'h2Perguntas' || k === 'faq') return (num(v) ?? (v ? 1 : 0)) >= (k === 'faq' ? 3 : 2);
    if (k === 'botsPermitidos') return v === true || (arr(v).length >= 2);
    return !!v;
  };
  const ok = []; const faltando = []; let pontos = 0;
  for (const it of GEO_ITENS) {
    if (verdade(it.chave)) { ok.push(it.chave); pontos += it.peso; } else faltando.push({ item: it.chave, sugestao: it.texto });
  }
  const notas = [
    'Permitir o bot não garante citação; a página precisa ser indexável e elegível a trecho.',
    'FAQPage continua vocabulário válido, mas o Google não exibe mais rich result de FAQ desde 07/05/2026; use o FAQ para resolver objeções.',
    'Ahrefs (2026, 1.885 páginas com JSON-LD novo): sem aumento relevante de citações no ChatGPT ou AI Mode; schema descreve, não garante.',
  ];
  return { pontuacao: Math.min(100, pontos), ok, faltando, notas, fonte: 'r5 técnicas 3 a 6: Google Search Central, OpenAI, Perplexity, Rctrl (out/2026), Ahrefs (2026)' };
}

const POS = {
  'lead-magnet': { confirmacao: 'Material liberado: botão de download e cópia enviada ao e-mail', proximos: ['abrir o material', 'conferir o e-mail em 2 minutos', 'ver o próximo conteúdo da série'], oferta: 'convite para a demonstração ou o curso, em card identificado' },
  'trial-saas': { confirmacao: 'Conta criada com o que fazer primeiro', proximos: ['concluir a primeira tarefa em até 5 minutos', 'convidar a equipe', 'agendar uma conversa de 15 minutos'], oferta: 'tour interativo da primeira tarefa, sem formulário' },
  curso: { confirmacao: 'Matrícula confirmada com o acesso à aula 1', proximos: ['assistir à aula 1', 'entrar na comunidade', 'baixar o material de apoio'], oferta: 'trilha seguinte ou materiais complementares, em card identificado' },
  servico: { confirmacao: 'Pedido recebido com data e hora do retorno', proximos: ['preparar 3 informações para a conversa', 'ver 1 caso parecido', 'falar no WhatsApp se for urgente'], oferta: 'caso de cliente parecido, sem novo formulário' },
  ecommerce: { confirmacao: 'Pedido com número, status, entrega prevista e contato', proximos: ['acompanhar o pedido', 'ver como usar o produto', 'salvar o recibo'], oferta: 'recomendação complementar em card identificado (Posh Peanut: +39% de receita pós-compra em 3 meses, Rebuy, 2025)' },
};

// Thank-you page, next steps, e-mail/WhatsApp continuation and interactive demo (r5 #13 to #20).
export function postConversion({ oferta = 'trial-saas' } = {}) {
  const base = POS[oferta];
  if (!base) throw new Error(`Oferta desconhecida: ${oferta}.`);
  return {
    oferta,
    pagina: { primeiroBloco: base.confirmacao, proximosPassos: base.proximos, ordem: 'confirmação primeiro, ação útil abaixo, oferta complementar por último', oferta: base.oferta },
    email: 'O primeiro e-mail repete título, imagem e CTA prometidos na página e explica o que vem depois; fluxos de boas-vindas separados por origem (Bird & Blend: receita dos fluxos +42% em 2025, Klaviyo).',
    whatsapp: 'CTA "Continuar no WhatsApp" com mensagem inicial do contexto; mensagem de campanha só para quem pediu receber (Gain City: custo por clique 13% menor em campanha de Black Friday, 2025).',
    demoInterativa: 'Tour clicável sem formulário inicial, logo após o benefício, com pontos sobre a interface e CTA final; meça embed, início, conclusão e conversão separados. Zapier: +70% em contatos comerciais (Arcade, 2025); PDQ: 3,19% para 6,14% antes e depois (Storylane, 2026).',
    comunidade: 'Seção com benefícios, exemplos de membros e próximos eventos; atividade como conteúdo real (Celsius UK: cerca de 2.000 membros, 972 posts, Club).',
    reativacao: 'Recentes, recorrentes e inativos recebem páginas de retorno diferentes; "terceira compra" vira segmento VIP (Valentte, Klaviyo).',
    medir: 'recompra incremental contra grupo sem campanha, não só abertura ou clique',
  };
}

// Conversion rates by sector and type, with source (r1).
export const BENCHMARKS_2026 = {
  landingPages: {
    fonte: 'Unbounce Conversion Benchmark Report (23/07/2023 a 23/07/2024; mais de 41 mil páginas, 464 milhões de visitantes, 57 milhões de conversões)',
    leitura: 'medianas de páginas da plataforma, evento configurado (lead, cadastro ou outro); não é taxa de compra',
    setores: { entretenimento: 12.3, educacao: 8.4, 'servicos-financeiros': 8.3, juridico: 6.3, 'servicos-profissionais': 6.1, 'saude-bem-estar': 5.1, viagens: 4.8, ecommerce: 4.2, saas: 3.8, todos: 6.6 },
  },
  googleAdsBusca: {
    fonte: 'WordStream 2025 (16.446 campanhas EUA, abr/2024 a mar/2025) e 2026 (13.474 campanhas EUA, abr/2025 a mar/2026); medianas de campanhas de busca',
    setores: {
      educacao: { 2025: 11.38, 2026: 13.14 }, juridico: { 2025: 5.09, 2026: 5.55 }, 'servicos-profissionais': { 2025: 5.14, 2026: 4.85 },
      'financas-seguros': { 2025: 2.55, 2026: 2.64 }, 'moda-joias': { 2025: 3.99, 2026: 4.5 }, 'saude-fitness': { 2025: 6.8, 2026: 6.94 },
      viagens: { 2025: 5.75, 2026: 5.83 }, todos: { 2025: 7.52, 2026: 8.18 },
    },
  },
  porTipoDeOferta: {
    'lead-magnet': { palavras: [150, 400], fonte: 'estimativa; Stacked Marketer +32% com página simplificada' },
    'trial-saas': { palavras: [250, 725], fonte: 'Unbounce, SaaS' },
    curso: { palavras: [363, 1500], fonte: 'Unbounce, educação; Data36 (2019) versão longa 88 contra 45 inscrições' },
    servico: { palavras: [275, 745], fonte: 'Unbounce, serviços profissionais' },
    ecommerce: { palavras: [100, 300], fonte: 'Unbounce, análise de cópia de e-commerce' },
  },
  leitura: { nivelEscolar5a7: 11.1, nivelProfissional: 5.3, fonte: 'Unbounce 2024, páginas em inglês; não transferir sem teste para o português' },
  velocidade: { lcpMs: 2500, inpMs: 200, cls: 0.1, fonte: 'web.dev Core Web Vitals, percentil 75; Shopify: cada 100 ms a mais associa-se a cerca de 3,5% menos conversão (2026, associação)' },
  formularios: { checkoutCampos: 11.3, checkoutEtapas: 5.1, camposRecomendados: 8, fonte: 'Baymard, 2024' },
};

export function benchmarkSetor(setor) {
  const lp = BENCHMARKS_2026.landingPages.setores[setor];
  const ads = BENCHMARKS_2026.googleAdsBusca.setores[setor];
  if (lp == null && ads == null) return null;
  return { setor, landingPagePct: lp ?? null, googleAdsBuscaPct: ads ?? null, fonte: 'BENCHMARKS_2026', aviso: 'Compare o mesmo evento, canal, dispositivo e denominador.' };
}

const ROTULOS_FRACOS = /^(clique aqui|saiba mais|enviar|ok|continuar|submit|click here|learn more)$/i;
const ESSENCIAIS = ['heroi', 'prova', 'oferta', 'objecoes', 'faq', 'cta-final'];
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Accepts either a page description or the object returned by adaptadores/site.mjs INSPECIONAR.
function normalizar(pagina = {}) {
  if (pagina.estrutura) {
    const e = pagina.estrutura; const d = pagina.desempenho ?? {};
    return {
      origem: 'inspecionar',
      secoes: num(e.secoes) ?? 0, ctas: num(e.botoes) ?? 0, formulario: { campos: num(e.campos) ?? 0, quantidade: num(e.formularios) ?? 0 },
      videos: num(e.videos) ?? 0, imagens: num(e.imagens) ?? 0, imagensModernas: num(e.imagensModernas) ?? 0, cartoes: num(e.cartoes) ?? 0,
      velocidade: { lcpMs: d.lcpMs ?? null, cls: d.cls ?? null, carregamentoMs: d.carregamentoMs ?? null, bytes: d.bytes ?? null, bytesJs: d.bytesJs ?? null },
      h1Px: pagina.tipografia?.h1Px ?? null, oferta: pagina.oferta ?? null,
    };
  }
  return { origem: 'descricao', ...pagina, secoes: pagina.secoes ?? [], ctas: pagina.ctas ?? [], formulario: pagina.formulario ?? {}, velocidade: pagina.velocidade ?? {} };
}

// Scores a page 0 to 100 per axis and returns suggestions; never blocks. Axes without data score 50 and say so.
export function conversionAudit(pagina = {}) {
  const p = normalizar(pagina);
  const tipo = typeof pagina.oferta === 'string' ? pagina.oferta : pagina.tipoOferta;
  const oferta = tipo && ANATOMIA[tipo] ? tipo : 'trial-saas';
  const alvo = ANATOMIA[oferta];
  const sugestoes = []; const eixos = {};
  const dar = (eixo, pontos, semDados = false) => { eixos[eixo] = { pontos: clamp(Math.round(pontos), 0, 100), semDados }; };
  const sug = (eixo, texto, prioridade = 'media') => sugestoes.push({ eixo, texto, prioridade });

  // Structure
  const nomes = Array.isArray(p.secoes) ? p.secoes.map(norm) : null;
  if (nomes && nomes.length) {
    const presentes = ESSENCIAIS.filter((id) => nomes.includes(id) || nomes.some((n) => n.includes(id)));
    dar('estrutura', (presentes.length / ESSENCIAIS.length) * 100);
    for (const id of ESSENCIAIS.filter((x) => !presentes.includes(x))) sug('estrutura', `Falta a seção ${SECOES[id]?.titulo ?? id}; veja landingAnatomy({ oferta: '${oferta}' }).`, id === 'heroi' ? 'alta' : 'media');
    const pal = num(pagina.palavras);
    if (pal != null && (pal < alvo.palavras[0] * 0.5 || pal > alvo.palavras[1] * 2)) { eixos.estrutura.pontos = Math.max(0, eixos.estrutura.pontos - 15); sug('estrutura', `${pal} palavras para ${oferta}; a faixa de partida é ${alvo.palavras[0]} a ${alvo.palavras[1]} (teste a versão oposta).`, 'baixa'); }
  } else if (num(p.secoes) != null && p.secoes > 0) {
    dar('estrutura', Math.min(p.secoes / 6, 1) * 80);
    sug('estrutura', 'Só a contagem de seções é conhecida; nomeie as seções para checar a ordem herói, prova, oferta, objeções, FAQ e CTA final.', 'baixa');
  } else { dar('estrutura', 50, true); sug('estrutura', 'Descreva as seções da página para pontuar a estrutura.', 'baixa'); }

  // CTA
  const lista = Array.isArray(p.ctas) ? p.ctas : null;
  const nCtas = lista ? lista.length : num(p.ctas) ?? 0;
  if (nCtas === 0) { dar('cta', lista || p.origem === 'inspecionar' ? 0 : 50, !(lista || p.origem === 'inspecionar')); sug('cta', 'Nenhum CTA encontrado: ponha um no herói e repita no fechamento.', 'alta'); }
  else {
    let s = nCtas >= alvo.ctas ? 100 : nCtas === alvo.ctas - 1 ? 82 : 60;
    if (nCtas > 9) { s -= 15; sug('cta', `${nCtas} botões: muitos caminhos concorrem; um primário por região.`, 'media'); }
    if (nCtas < alvo.ctas) sug('cta', `${nCtas} CTA para ${oferta}; comece com ${alvo.ctas} (herói, depois da prova, fechamento).`, 'media');
    if (lista) {
      if (!lista.some((c) => c?.acimaDaDobra || c?.posicao === 'heroi')) { s -= 20; sug('cta', 'Sem CTA acima da dobra em 390 x 844 e 1440 x 900.', 'alta'); }
      const fracos = lista.filter((c) => ROTULOS_FRACOS.test(String(c?.rotulo ?? '').trim()));
      if (fracos.length) { s -= 10; sug('cta', `Rótulo fraco: ${fracos.map((c) => c.rotulo).join(', ')}. Use verbo mais objeto (ctaLabel).`, 'media'); }
      const prim = lista.filter((c) => c?.primario).length;
      if (prim > 3) { s -= 10; sug('cta', 'Mais de 3 primários: reduza a um por região.', 'media'); }
      if (alvo && oferta !== 'lead-magnet' && pagina.botaoFixoCelular === false) { s -= 8; sug('cta', 'Sem botão fixo no celular: teste uma barra de 64 a 80 px que aparece quando o CTA do herói sai da tela.', 'media'); }
    }
    dar('cta', s);
  }

  // Proof
  const provas = Array.isArray(p.provas) ? p.provas.map((x) => (typeof x === 'string' ? x : x?.tipo)) : null;
  if (provas) {
    const tipos = new Set(provas);
    dar('prova', tipos.size === 0 ? 10 : tipos.size === 1 ? 60 : tipos.size === 2 ? 80 : 100);
    if (tipos.size < 2) sug('prova', 'Combine prova agregada (logotipos, números, nota) e individual (depoimento com nome e resultado); veja socialProofPlan.', tipos.size ? 'media' : 'alta');
    if (!tipos.has('depoimento') && !tipos.has('caso')) { eixos.prova.pontos = Math.max(0, eixos.prova.pontos - 10); sug('prova', 'Sem depoimento identificado junto de uma objeção.', 'media'); }
  } else if (p.origem === 'inspecionar') { dar('prova', 50, true); sug('prova', 'A inspeção não enxerga prova; informe provas: ["logos", "depoimento", ...].', 'baixa'); }
  else { dar('prova', 50, true); sug('prova', 'Informe as provas da página para pontuar.', 'baixa'); }

  // Offer
  const of = pagina.oferta && typeof pagina.oferta === 'object' ? pagina.oferta : pagina.ofertaDetalhe ?? null;
  const camposN = num(p.formulario?.campos);
  if (of || camposN != null) {
    let s = 55; let fatores = 0;
    if (of) {
      if (of.preco) { s += 15; fatores++; } else sug('oferta', 'Preço ou condição fora da vista: aproxime do CTA.', 'media');
      if (of.condicoes) s += 10; else sug('oferta', 'Mostre duração, cobrança e renovação junto do CTA (reversao-de-risco).', 'media');
      if (of.garantia) s += 10;
      const esc = num(of.itens); if (esc != null) { if (esc >= 3 && esc <= 6) s += 10; else sug('oferta', `${esc} itens de escopo; apresente de 3 a 6.`, 'baixa'); }
    }
    if (camposN != null && camposN > 0) {
      const limite = ({ 'lead-magnet': 2, 'trial-saas': 3, curso: 4, servico: 5, ecommerce: 8 })[oferta];
      if (camposN > limite) { s -= Math.min(25, (camposN - limite) * 5); sug('oferta', `${camposN} campos para ${oferta}; o alvo é até ${limite} (formPlan).`, 'media'); }
    }
    dar('oferta', s, !of);
  } else { dar('oferta', 50, true); sug('oferta', 'Descreva a oferta (preço, condições, garantia, itens) e o formulário para pontuar.', 'baixa'); }

  // Objections
  const faq = num(p.faq) ?? num(p.objecoes?.faq);
  const micro = p.microcopySobCta ?? p.objecoes?.microcopy;
  if (faq != null || micro != null) {
    let s = 20;
    if (faq != null) s += faq >= 4 && faq <= 6 ? 50 : faq > 0 ? 30 : 0;
    if (micro) s += 30;
    dar('objecoes', s);
    if (!faq) sug('objecoes', 'Sem FAQ: 4 a 6 perguntas reais depois da oferta e antes do CTA final.', 'media');
    if (!micro) sug('objecoes', 'Sem microcopy sob o CTA com a condição que remove a dúvida (cartão, prazo, cobrança).', 'media');
  } else { dar('objecoes', 50, true); sug('objecoes', 'Informe faq (quantidade) e microcopySobCta para pontuar as objeções.', 'baixa'); }

  // Speed (r1 #18, r5 #7 #8): LCP 2,5 s, INP 200 ms, CLS 0,1 at p75
  const v = p.velocidade ?? {};
  const lcp = num(v.lcpMs) ?? num(v.lcp); const inp = num(v.inpMs); const cls = num(v.cls);
  const medidos = [lcp, inp, cls].filter((x) => x != null);
  if (medidos.length) {
    const pontua = (x, bom, ruim) => (x <= bom ? 100 : x >= ruim ? 0 : Math.round(100 - ((x - bom) / (ruim - bom)) * 100));
    const partes = [];
    if (lcp != null) { partes.push(pontua(lcp, 2500, 4000)); if (lcp > 2500) sug('velocidade', `LCP de ${lcp} ms: o alvo é 2.500 ms no percentil 75; priorize a mídia do herói (fetchpriority alto, sem lazy).`, 'alta'); }
    if (inp != null) { partes.push(pontua(inp, 200, 500)); if (inp > 200) sug('velocidade', `INP de ${inp} ms: o alvo é 200 ms; divida tarefas longas e dê retorno visual imediato no botão.`, 'media'); }
    if (cls != null) { partes.push(pontua(cls, 0.1, 0.25)); if (cls > 0.1) sug('velocidade', `CLS de ${cls}: reserve dimensões de imagem, vídeo e anúncio.`, 'media'); }
    dar('velocidade', partes.reduce((t, x) => t + x, 0) / partes.length);
    const mb = num(v.bytes) != null ? v.bytes / 1048576 : null;
    if (mb != null && mb > 3) sug('velocidade', `${mb.toFixed(1)} MB transferidos: imagens em WebP ou AVIF no tamanho exibido e vídeo sob demanda (estimativa de teto: 3 MB).`, 'media');
  } else if (num(v.carregamentoMs) != null) {
    dar('velocidade', v.carregamentoMs <= 2500 ? 90 : v.carregamentoMs <= 4000 ? 60 : 30);
    sug('velocidade', 'Só o tempo de carregamento é conhecido; meça LCP, INP e CLS no campo.', 'baixa');
  } else { dar('velocidade', 50, true); sug('velocidade', 'Informe lcpMs, inpMs e cls para pontuar a velocidade.', 'baixa'); }

  // GEO
  const geoEntrada = pagina.geo ?? null;
  if (geoEntrada) {
    const g = geoReadiness(geoEntrada);
    dar('geo', g.pontuacao);
    for (const f of g.faltando.slice(0, 4)) sug('geo', f.sugestao, 'baixa');
  } else { dar('geo', 50, true); sug('geo', 'Descreva a página em geo ({ respostaDiretaNoTopo, faq, schema, ... }) para pontuar; veja geoReadiness.', 'baixa'); }

  const PESOS = { estrutura: 15, cta: 20, prova: 15, oferta: 15, objecoes: 10, velocidade: 15, geo: 10 };
  const total = Object.entries(PESOS).reduce((t, [k, w]) => t + eixos[k].pontos * w, 0) / 100;
  const ordem = { alta: 0, media: 1, baixa: 2 };
  return {
    origem: p.origem, oferta,
    pontuacao: Math.round(total),
    eixos,
    pesos: PESOS,
    sugestoes: sugestoes.sort((a, b) => ordem[a.prioridade] - ordem[b.prioridade]),
    nota: 'Pontuação de orientação: eixo sem dados vale 50 e aparece com semDados. Só sugere, nunca barra.',
  };
}
