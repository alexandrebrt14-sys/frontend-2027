// Visual rules for AI video (course "Vídeo com IA: Claude Code, Codex e ElevenLabs"): formats and
// safe area, lit-word captions, vertical reframing, pause cuts, Remotion type scale, staggered entry,
// export settings, frame sampling for review and the visual review rubric.

// Formats: 16:9 for YouTube and site, 9:16 for Reels, Shorts and TikTok, 1:1 for feed.
export const FORMATOS_VIDEO = {
  '16:9': { largura: 1920, altura: 1080 },
  '9:16': { largura: 1080, altura: 1920 },
  '1:1': { largura: 1080, altura: 1080 },
};

// Safe area of 10% on every edge (chapter 20): 108 px sides and 192 px top and bottom at 1080x1920.
export function safeArea(proporcao = '9:16', margem = 0.1) {
  const f = FORMATOS_VIDEO[proporcao];
  if (!f) throw new Error(`Proporção desconhecida: ${proporcao}`);
  const x = Math.round(f.largura * margem);
  const y = Math.round(f.altura * margem);
  return { ...f, x, y, larguraUtil: f.largura - 2 * x, alturaUtil: f.altura - 2 * y };
}

// Remotion scale from width (chapter 21): base = width / 1080.
export function remotionScale(largura) {
  const base = largura / 1080;
  const r = (n) => Math.round(n * base);
  return { base: Number(base.toFixed(4)), titulo: r(110), subtitulo: r(44), item: r(48), margemLateral: r(80), margemInferior: r(320) };
}

export function durationInFrames(segundos, fps = 30) {
  return Math.round(segundos * fps);
}

// Staggered entry (chapter 21): start = 30 + i*10 frames, 8 frames long, from -40 px to 0, up to 5 items.
export function staggerFrames(n, { inicio = 30, passo = 10, duracao = 8, deslocamento = -40, maximo = 5 } = {}) {
  return Array.from({ length: Math.min(n, maximo) }, (_, i) => ({ item: i, de: inicio + i * passo, ate: inicio + i * passo + duracao, deslocamentoPx: deslocamento }));
}

// Lit-word caption style (chapter 13): 72 px, weight 800, baseline 320 px from bottom, 80 px sides,
// active word #FFD400 over white; pages grouped every 800 ms; SRT blocks up to 42 characters.
export const LEGENDA_ACESA = {
  tamanhoPx: 72,
  peso: 800,
  basePx: 320,
  lateralPx: 80,
  corAtiva: '#FFD400',
  corBase: '#FFFFFF',
  paginaMs: 800,
  maxCaracteresBloco: 42,
  maxLinhas: 2,
};

// Groups timed words into caption pages of up to paginaMs and returns which word is lit when.
export function captionPages(palavras, { paginaMs = LEGENDA_ACESA.paginaMs } = {}) {
  const paginas = [];
  let atual = null;
  for (const p of palavras) {
    if (!atual || p.inicioMs - atual.inicioMs >= paginaMs) {
      atual = { inicioMs: p.inicioMs, fimMs: p.fimMs, palavras: [] };
      paginas.push(atual);
    }
    atual.palavras.push(p);
    atual.fimMs = p.fimMs;
  }
  return paginas;
}

// SRT blocks of up to 42 characters (one line each), kept in timing order.
export function srtBlocks(palavras, maxCaracteres = LEGENDA_ACESA.maxCaracteresBloco) {
  const blocos = [];
  let atual = null;
  for (const p of palavras) {
    const texto = atual ? `${atual.texto} ${p.texto}` : p.texto;
    if (atual && texto.length <= maxCaracteres) {
      atual.texto = texto;
      atual.fimMs = p.fimMs;
    } else {
      atual = { texto: p.texto, inicioMs: p.inicioMs, fimMs: p.fimMs };
      blocos.push(atual);
    }
  }
  return blocos;
}

const ms = (n) => {
  const h = Math.floor(n / 3600000);
  const m = Math.floor((n % 3600000) / 60000);
  const s = Math.floor((n % 60000) / 1000);
  const r = Math.round(n % 1000);
  const p = (v, k = 2) => String(v).padStart(k, '0');
  return `${p(h)}:${p(m)}:${p(s)},${p(r, 3)}`;
};

export function toSrt(blocos) {
  return blocos.map((b, i) => `${i + 1}\n${ms(b.inicioMs)} --> ${ms(b.fimMs)}\n${b.texto}\n`).join('\n');
}

// Cuts at pauses (chapters 12 and 13): candidate pause above 0.6 s (1.0 s in vertical), keep
// 0.15 s after the previous word and 0.05 s before the next (0.12 s in vertical); drop pieces <= 0.04 s.
export function pauseCuts(palavras, { vertical = false } = {}) {
  const limiar = vertical ? 1.0 : 0.6;
  const depois = 0.15;
  const antes = vertical ? 0.12 : 0.05;
  const cortes = [];
  for (let i = 1; i < palavras.length; i++) {
    const pausa = palavras[i].inicio - palavras[i - 1].fim;
    if (pausa > limiar) {
      const de = palavras[i - 1].fim + depois;
      const ate = palavras[i].inicio - antes;
      if (ate - de > 0.04) cortes.push({ de: Number(de.toFixed(3)), ate: Number(ate.toFixed(3)) });
    }
  }
  return cortes;
}

// Vertical window over a 16:9 source (chapters 13 and 20): width = height x 9/16, even, with the
// face position smoothed as 0.85 x previous + 0.15 x new and clamped inside the frame.
export function verticalWindow(alturaFonte) {
  let w = Math.round((alturaFonte * 9) / 16);
  if (w % 2) w -= 1;
  return { largura: w, altura: alturaFonte, saida: '1080x1920' };
}

export function smoothFaceTrack(centros, larguraFonte, larguraJanela, alfa = 0.15) {
  let x = null;
  return centros.map((c) => {
    const alvo = c - larguraJanela / 2;
    x = x === null ? alvo : (1 - alfa) * x + alfa * alvo;
    return Math.round(Math.max(0, Math.min(larguraFonte - larguraJanela, x)));
  });
}

// Reframing decision tree (chapter 13).
export function reframeStrategy({ assunto = 'pessoa', movimento = false }) {
  if (assunto === 'pessoa') return movimento ? 'seguir-rosto' : 'recorte-fixo';
  return movimento ? 'refazer-em-9x16' : 'posicao-manual-por-cena';
}

// Pacing (chapters 23 and 28): a new shot every 3 to 5 s, none above 8 s.
export function pacingCheck(planos) {
  const longos = planos.map((d, i) => ({ i, d })).filter((p) => p.d > 8);
  const media = planos.reduce((s, d) => s + d, 0) / Math.max(1, planos.length);
  return { mediaSegundos: Number(media.toFixed(2)), noRitmo: media >= 3 && media <= 5 && !longos.length, planosLongos: longos.map((p) => p.i) };
}

// Export settings (chapters 20 and 21).
export const EXPORTACAO = { codec: 'libx264', pixFmt: 'yuv420p', fps: 30, crf: 20, audio: 'aac', audioBitrate: '192k', faststart: true, espacoCor: 'bt709' };

export function ffmpegExport(entrada, saida, { proporcao = '16:9', legendaSrt } = {}) {
  const f = FORMATOS_VIDEO[proporcao];
  const filtros = [`scale=${f.largura}:${f.altura}:force_original_aspect_ratio=decrease`, `pad=${f.largura}:${f.altura}:(ow-iw)/2:(oh-ih)/2`];
  if (legendaSrt) filtros.push(`subtitles=${legendaSrt}:original_size=${f.largura}x${f.altura}:force_style='FontSize=${LEGENDA_ACESA.tamanhoPx},Bold=1,Alignment=2,MarginV=${LEGENDA_ACESA.basePx}'`);
  const e = EXPORTACAO;
  return `ffmpeg -i ${entrada} -vf "${filtros.join(',')}" -r ${e.fps} -c:v ${e.codec} -pix_fmt ${e.pixFmt} -crf ${e.crf} -c:a ${e.audio} -b:a ${e.audioBitrate} -movflags +faststart ${saida}`;
}

// Frame sampling for visual review (chapters 14 and 20): one frame every 2 s at 960 px, up to 40;
// above 80 s or with fast cuts, sample by scene change with threshold 0.3.
export function frameSampling(duracaoSegundos, { cortesRapidos = false } = {}) {
  if (duracaoSegundos > 80 || cortesRapidos) return { modo: 'cena', filtro: "select='gt(scene,0.3)',scale=960:-2", limiar: 0.3 };
  return { modo: 'intervalo', filtro: 'fps=0.5,scale=960:-2', quadros: Math.min(40, Math.ceil(duracaoSegundos / 2)) };
}

// Visual review rubric (chapter 14): six categories with severity; confidence below 0.85 goes to a person.
export const RUBRICA_VISUAL = [
  { categoria: 'legenda-cortada', gravidade: 'alta' },
  { categoria: 'texto-ilegivel', gravidade: 'alta' },
  { categoria: 'tela-preta', gravidade: 'alta' },
  { categoria: 'assunto-cortado', gravidade: 'media' },
  { categoria: 'grafia-errada', gravidade: 'media' },
  { categoria: 'marca-fora-da-paleta', gravidade: 'baixa' },
];

export function triageFrame(achados, confianca) {
  const altas = achados.filter((a) => RUBRICA_VISUAL.find((r) => r.categoria === a)?.gravidade === 'alta');
  return { refazer: altas.length > 0, revisarComPessoa: confianca < 0.85, achados };
}

// Image tokens per frame for a vision model (chapter 14): ceil(w/28) x ceil(h/28).
export function frameTokens(largura, altura) {
  return Math.ceil(largura / 28) * Math.ceil(altura / 28);
}

// Scene prompt in five parts (chapter 11): SHOT, CAMERA, LIGHT, ACTION, AUDIO, plus a fixed identity
// block (cenario, paleta, lente, luz, personagem) of up to 80 words shared by every scene.
export const PARTES_CENA = ['SHOT', 'CAMERA', 'LIGHT', 'ACTION', 'AUDIO'];
export const BLOCO_FIXO = ['cenario', 'paleta', 'lente', 'luz', 'personagem'];

export function buildScenePrompt(cena, fixo, { comAudio = true, evitar = [], maxCaracteres = 1800 } = {}) {
  const avisos = [];
  const palavrasFixo = BLOCO_FIXO.map((k) => fixo?.[k] ?? '').join(' ').split(/\s+/).filter(Boolean).length;
  if (palavrasFixo > 80) avisos.push(`Bloco fixo com ${palavrasFixo} palavras; o teto é 80.`);
  const faltam = BLOCO_FIXO.filter((k) => !fixo?.[k]);
  if (faltam.length) avisos.push(`Bloco fixo sem: ${faltam.join(', ')}.`);
  const partes = PARTES_CENA.filter((p) => comAudio || p !== 'AUDIO');
  const semParte = partes.filter((p) => !cena?.[p]);
  if (semParte.length) avisos.push(`Cena sem: ${semParte.join(', ')}.`);
  if (/\b(e depois|então|enquanto)\b/i.test(cena?.ACTION ?? '')) avisos.push('ACTION com mais de uma ação; uma por clipe.');
  const linhas = [
    `IDENTIDADE: ${BLOCO_FIXO.map((k) => `${k}: ${fixo?.[k] ?? ''}`).join('; ')}`,
    ...partes.map((p) => `${p}: ${cena?.[p] ?? ''}`),
  ];
  if (evitar.length) linhas.push(`Avoid: ${evitar.join(', ')}`);
  const texto = linhas.join('\n');
  if (texto.length > maxCaracteres) avisos.push(`Prompt com ${texto.length} caracteres; o teto é ${maxCaracteres}.`);
  return { texto, avisos };
}

// Six-panel storyboard for 60 s (chapter 10); the last panel leaves the right third empty for the title.
export const PAINEIS_STORYBOARD = ['abertura', 'contexto', 'acao', 'detalhe', 'resultado', 'chamada'];

export function storyboard(duracaoSegundos = 60, paineis = PAINEIS_STORYBOARD) {
  const fatia = duracaoSegundos / paineis.length;
  return paineis.map((nome, i) => ({
    painel: i + 1,
    nome,
    inicio: Number((i * fatia).toFixed(2)),
    fim: Number(((i + 1) * fatia).toFixed(2)),
    herdaDoAnterior: i > 0 ? ['luz', 'roupa', 'objeto', 'direcao-do-olhar'] : [],
    tercoDireitoVazio: i === paineis.length - 1,
  }));
}

// Image sizes for image models must be multiples of 16 (chapter 10).
export const DIMENSOES_IMAGEM = {
  'folha-referencia': [1024, 1024],
  'quadro-9x16': [864, 1536],
  'quadro-16x9': [1536, 864],
  miniatura: [1536, 864],
};

export function snapTo16(largura, altura) {
  const f = (n) => Math.max(16, Math.round(n / 16) * 16);
  return [f(largura), f(altura)];
}

// 20-second sample (chapter 3): about 15 characters of speech per second.
export function sampleScript(segundos = 20) {
  return { segundos, caracteresDeFala: segundos * 15, ver: ['9:16 no celular', '16:9 em tela cheia'] };
}
