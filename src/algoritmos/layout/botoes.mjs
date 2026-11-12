// Buttons as components (leadlovers2026 buttons guide): element by situation, size scale and icon by
// height, 24 px circle test, enlarged touch area, one primary per region, state scan of the markup,
// submit state machine against double clicks, label check, e-mail button with VML and tooltip delays.

// Element by situation: a button does, a link takes you somewhere.
export function buttonElement({ navega = false, alteraDados = false, emFormulario = false, abreDialogo = false, baixaArquivo = false } = {}) {
  if (baixaArquivo) return { elemento: 'a', atributos: 'href download' };
  if (navega && !alteraDados) return { elemento: 'a', atributos: 'href' };
  if (alteraDados && !emFormulario) return { elemento: 'form', atributos: 'method="post" com <button type="submit">' };
  if (emFormulario) return { elemento: 'button', atributos: 'type="submit" (ou type="button" para ação secundária)' };
  if (abreDialogo) return { elemento: 'button', atributos: 'type="button" commandfor command="show-modal"' };
  return { elemento: 'button', atributos: 'type="button"' };
}

// Size scale (px) and icon size by height; touch floors 24 (minimum), 44 (comfort) and 48 dp (Android).
export const TAMANHOS_BOTAO = { compacto: 32, pequeno: 36, padrao: 44, grande: 52, heroi: 64 };
export const PISOS_TOQUE = { minimo: 24, conforto: 44, android: 48 };

export function iconForHeight(alturaPx) {
  if (alturaPx <= 36) return 16;
  if (alturaPx <= 48) return 20;
  return 24;
}

// 24 px circle test: a target smaller than 24 px fails when its 24 px circle, centered on it,
// touches another target (two small targets: centers closer than 24 px). Inline text links are exempt.
export function target24Check(alvos) {
  const problemas = [];
  const centro = (a) => [a.x + a.largura / 2, a.y + a.altura / 2];
  const distanciaAteCaixa = ([cx, cy], b) => Math.hypot(Math.max(b.x - cx, 0, cx - (b.x + b.largura)), Math.max(b.y - cy, 0, cy - (b.y + b.altura)));
  alvos.forEach((a, i) => {
    if (a.emTexto || (a.largura >= 24 && a.altura >= 24)) return;
    alvos.forEach((b, j) => {
      if (i === j) return;
      const pequenoB = b.largura < 24 || b.altura < 24;
      const d = pequenoB ? Math.hypot(...centro(a).map((v, k) => v - centro(b)[k])) : distanciaAteCaixa(centro(a), b);
      if (d < (pequenoB ? 24 : 12)) problemas.push(`${a.id ?? i} encosta em ${b.id ?? j}`);
    });
  });
  return { ok: !problemas.length, problemas: [...new Set(problemas)] };
}

// Enlarged touch area with a pseudo-element of max(100%, 44px); neighbors need a gap of 44 - side.
export function touchArea(ladoPx, conforto = PISOS_TOQUE.conforto) {
  return {
    css: `.botao { position: relative; } .botao::after { content: ""; position: absolute; inset: 50% auto auto 50%; translate: -50% -50%; inline-size: max(100%, ${conforto}px); block-size: max(100%, ${conforto}px); }`,
    vaoMinimoPx: Math.max(0, conforto - ladoPx),
  };
}

// Hierarchy: at most one primary per region; levels follow a fixed order.
export const HIERARQUIA_BOTAO = ['primario', 'secundario', 'terciario', 'perigo', 'fantasma', 'link', 'icone', 'flutuante'];

export function hierarchyCheck(regioes) {
  const sugestoes = [];
  for (const [regiao, botoes] of Object.entries(regioes)) {
    const primarios = botoes.filter((b) => b === 'primario').length;
    if (primarios > 1) sugestoes.push(`${regiao}: ${primarios} primários; deixe um e rebaixe os outros`);
    const desconhecidos = botoes.filter((b) => !HIERARQUIA_BOTAO.includes(b));
    if (desconhecidos.length) sugestoes.push(`${regiao}: nível desconhecido ${desconhecidos.join(', ')}`);
  }
  return { ok: !sugestoes.length, sugestoes };
}

// Ten states every button needs before going live.
export const ESTADOS_BOTAO = ['repouso', 'hover', 'foco', 'pressionado', 'carregando', 'sucesso', 'erro', 'desabilitado', 'selecionado', 'expandido'];

// Markup scan of the common state mistakes.
export function auditButtonMarkup(html) {
  const sugestoes = [];
  for (const m of html.matchAll(/<form\b[\s\S]*?<\/form>/gi)) {
    if (/<button(?![^>]*\btype=)[^>]*>/i.test(m[0])) sugestoes.push('<button> sem type dentro de <form>: declare type="submit" ou type="button"');
  }
  if (/<a\b[^>]*href=["']#["']/i.test(html)) sugestoes.push('href="#": use <button> para ação ou um endereço real para navegação');
  if (/<button\b[^>]*\bdisabled\b[^>]*>\s*(enviando|salvando|processando)/i.test(html)) sugestoes.push('disabled durante o envio: use aria-disabled e estado pendente, mantendo o rótulo');
  if (/<div\b[^>]*onclick=/i.test(html)) sugestoes.push('<div onclick>: troque por <button> ou <a>');
  return { ok: !sugestoes.length, sugestoes };
}

// Submit state machine against double clicks: one Idempotency-Key per intent; while pending the
// button keeps its width (min-width of the longest label) and ignores new clicks.
export function submitMachine(estado, evento) {
  const transicoes = {
    repouso: { clicar: 'enviando' },
    enviando: { clicar: 'enviando', ok: 'sucesso', falha: 'erro' },
    sucesso: { reiniciar: 'repouso' },
    erro: { clicar: 'enviando', reiniciar: 'repouso' },
  };
  const proximo = transicoes[estado]?.[evento] ?? estado;
  return { estado: proximo, novaChave: estado !== 'enviando' && proximo === 'enviando', ignorado: estado === 'enviando' && evento === 'clicar', atributos: proximo === 'enviando' ? { 'aria-busy': 'true', 'aria-disabled': 'true' } : {} };
}

// Label check: verb first, an object, sentence case, 1 to 3 words for compact buttons, no generic
// labels; destructive and payment actions carry the number or value.
const GENERICOS = /^(clique aqui|saiba mais|ok|enviar|submit|clique|aqui)$/i;
export function labelCheck(rotulo, { destrutivo = false, pagamento = false } = {}) {
  const sugestoes = [];
  const palavras = rotulo.trim().split(/\s+/);
  if (GENERICOS.test(rotulo.trim())) sugestoes.push('rótulo genérico: diga o verbo e o objeto (Baixar o relatório)');
  if (!/(ar|er|ir|or)$/i.test(palavras[0])) sugestoes.push('comece por um verbo no infinitivo');
  if (palavras.length < 2 && !GENERICOS.test(rotulo.trim())) sugestoes.push('acrescente o objeto da ação');
  if (palavras.slice(1).some((p) => /^[A-ZÀ-Ú][a-zà-ú]/.test(p) && p.length > 3) && !/["“]/.test(rotulo)) sugestoes.push('use caixa de frase');
  if ((destrutivo || pagamento) && !/\d/.test(rotulo)) sugestoes.push(destrutivo ? 'diga quanto será excluído (Excluir 3 contatos)' : 'mostre o valor (Pagar R$ 97)');
  return { ok: !sugestoes.length, sugestoes };
}

// E-mail button: table plus VML roundrect for Outlook, <a> for the other clients; up to 240 x 48 px,
// text 16 px, arcsize = radius / height, color repeated in background-image for dark mode.
export function emailButtonHtml({ texto, href, cor = '#6B2BD9', corTexto = '#ffffff', largura = 240, altura = 48, raio = 10 }) {
  const w = Math.min(240, largura);
  const h = Math.min(48, altura);
  const arc = `${Math.round((raio / h) * 100)}%`;
  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td>
<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${href}" style="height:${h}px;v-text-anchor:middle;width:${w}px;" arcsize="${arc}" stroke="f" fillcolor="${cor}"><center style="color:${corTexto};font-family:sans-serif;font-size:16px;font-weight:bold;">${texto}</center></v:roundrect><![endif]-->
<!--[if !mso]><!--><a href="${href}" style="background-color:${cor};background-image:linear-gradient(${cor},${cor});border-radius:${raio}px;color:${corTexto};display:inline-block;font-family:sans-serif;font-size:16px;font-weight:bold;line-height:${h}px;text-align:center;text-decoration:none;width:${w}px;">${texto}</a><!--<![endif]-->
</td></tr></table>`;
}

// Tooltip and hover intent: show after 350 ms, hide after 150 ms; speculate after about 200 ms of
// a still pointer. The mega menu delay lives in layout/navegacao.mjs (MEGA_MENU_ATRASO_MS).
export const ATRASOS_DICA_MS = { mostrar: 350, esconder: 150, especular: 200 };
