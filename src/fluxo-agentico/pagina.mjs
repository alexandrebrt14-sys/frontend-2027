import { readFileSync } from 'node:fs';
import { agentFlowFrame } from '../algoritmos/imersivo/fluxo-agentico.mjs';
import { agentFlowMap, agentFlowRoute, agentFlowStoryboard } from '../algoritmos/imersivo/direcao-de-fluxo.mjs';
import { criarIcones, escaparHtml } from '../sistema-vivo/marcacao.mjs';
import atlas from '../sistema-vivo/icones-lucide.json' with { type: 'json' };

const ler = (p, formato = 'utf8') => readFileSync(new URL(p, import.meta.url), formato);
const icone = criarIcones(atlas.icones);
const segundos = (ms) => (ms / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 3 });

function grafico(plano) {
  const escala = (ms) => 100 * ms / (plano.duracaoMs || 1);
  const linhas = new Map(plano.etapas.map((e, i) => [e.id, i]));
  const nomes = [], trilhas = [], conexoes = [];
  for (const [i, e] of plano.etapas.entries()) {
    nomes.push(`<button type="button" class="nome" data-linha="${i}" aria-pressed="false"><b>${escaparHtml(e.nome)}</b><small>${escaparHtml(e.agente)}</small></button>`);
    const trechos = e.tentativas.map((t, n) => {
      const titulo = `Tentativa ${n + 1} de ${e.nome}, de ${segundos(t.inicioMs)} a ${segundos(t.fimMs)} s`;
      return `<button type="button" class="trecho" data-tentativa="${n}" title="${escaparHtml(titulo)}" aria-label="${escaparHtml(titulo)}" style="left:${escala(t.inicioMs)}%;width:${escala(t.fimMs - t.inicioMs)}%"><i></i></button>`;
    });
    if (e.bloqueadaPor) trechos.push(`<span class="impedimento" style="left:${escala(e.fimMs)}%" hidden>×</span>`);
    trilhas.push(`<div class="trilha" data-linha="${i}">${trechos.join('')}</div>`);
    const inicio = e.tentativas[0]?.inicioMs ?? e.fimMs;
    for (const id of e.bloqueadaPor ? [e.bloqueadaPor] : e.dependeDe) {
      const pai = linhas.get(id);
      const x1 = escala(plano.etapas[pai].fimMs) * 10, x2 = escala(inicio) * 10;
      const y1 = pai * 100 + 50, y2 = i * 100 + 50;
      conexoes.push(`<g data-destino="${i}"><path d="M${x1} ${y1} C${x1} ${y2},${x2} ${y1},${x2} ${y2 - 15}" /><circle cx="${x2}" cy="${y2 - 15}" r="4"/></g>`);
    }
  }
  const marcas = plano.duracaoMs ? [0, 1, 2, 3, 4] : [0];
  return `<div class="grafico">
    <div class="coluna">Etapa e agente</div>
    <div class="eixo">${marcas.map((n) => `<span style="left:${n * 25}%">${segundos(plano.duracaoMs * n / 4)} s</span>`).join('')}</div>
    <div class="nomes">${nomes.join('')}</div>
    <div class="trilhas"><svg class="conexoes" viewBox="0 0 1000 ${plano.etapas.length * 100}" preserveAspectRatio="none" aria-hidden="true">${conexoes.join('')}</svg>
    ${trilhas.join('')}<div class="cursor" aria-hidden="true"></div></div>
  </div>`;
}

const modos = [['circuito', 'Circuito', 'git-branch'], ['orbita', 'Órbita', 'radar'], ['cronologia', 'Cronologia', 'chart-line']];
const dadosInline = (dados) => JSON.stringify(dados).replace(/</g, '\\u003c');

function perfilDeAtividade(plano, roteiro) {
  const x = (ms) => (ms * 1000 / (plano.duracaoMs || 1)).toFixed(2);
  const y = (ativas) => (27 - 24 * ativas / (plano.picoParalelo || 1)).toFixed(2);
  const d = roteiro.atividade.map((p) => `H${x(p.ms)}V${y(p.ativas)}`).join('');
  return `<svg viewBox="0 0 1000 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 27${d}H1000V29H0Z"/></svg>`;
}

function paradasDoRoteiro(plano, roteiro) {
  const porId = new Map(plano.etapas.map((e) => [e.id, e]));
  return roteiro.capitulos.map((c, i) => {
    const rotulo = c.fatos.map((f) => f.titulo).join(' / ');
    const nomes = [...new Set(c.fatos.flatMap((f) => (f.etapas ?? [f.etapa]).map((id) => porId.get(id).agente)))];
    const agentes = nomes.length > 3 ? `${nomes.slice(0, 2).join(', ')} e mais ${nomes.length - 2}` : nomes.join(', ');
    return `<li><button type="button" data-capitulo="${i}"><time>${segundos(c.ms)} s</time><span><b>${escaparHtml(rotulo)}</b><small>${escaparHtml(agentes)}</small></span></button></li>`;
  }).join('');
}

export function agentFlowHtml(plano, direcao) {
  const roteiro = agentFlowStoryboard(plano, direcao);
  const papeis = [...new Set(roteiro.rede.map((no) => no.icone))];
  const origem = plano.origem === 'registrado' ? 'Execução registrada' : 'Cenário ilustrativo';
  const caminho = new Map(plano.etapas.map((e) => [e.id, e.nome]));
  const { acento, tinta, superficie } = roteiro.paleta;
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escaparHtml(plano.titulo)}</title>
<style>@font-face{font-family:Geist;src:url(data:font/woff2;base64,${ler('../sistema-vivo/geist-latin.woff2', 'base64')}) format("woff2");font-weight:100 900;font-display:swap}
${ler('./estilo.css')}
:root{--acento-cena:${acento};--tinta-cena:${tinta};--superficie-cena:${superficie}}</style></head><body>
<main>
  <header class="abertura">
    <div class="origem">${icone('workflow')} ${origem}${plano.fonte ? `<span>${escaparHtml(plano.fonte)}</span>` : ''}</div>
    <div class="chamada"><h1>${escaparHtml(plano.titulo)}</h1>${plano.descricao ? `<p>${escaparHtml(plano.descricao)}</p>` : ''}</div>
  </header>
  <section class="mesa" aria-labelledby="titulo-fluxo">
    <header class="cabecalho-mesa"><div><h2 id="titulo-fluxo">Execução dos agentes</h2><p id="contagem">Acompanhe a passagem entre as etapas.</p></div>
      <div class="relogio"><b id="tempo">0,0</b><span> / ${segundos(plano.duracaoMs)} s</span></div></header>
    <div class="controles">
      <button type="button" id="reproduzir" class="primario">${icone('play')}${icone('pause')}<span>Reproduzir</span></button>
      <div class="passos"><button type="button" id="anterior" title="Evento anterior" aria-label="Evento anterior">${icone('skip-forward')}</button>
      <button type="button" id="proximo" title="Próximo evento" aria-label="Próximo evento">${icone('skip-forward')}</button></div>
      <label class="atividade"><span>Etapas simultâneas <b>· pico de ${plano.picoParalelo}</b></span><span class="perfil-atividade">${perfilDeAtividade(plano, roteiro)}<input id="posicao" aria-label="Posição da reprodução" aria-valuetext="0,0 segundos" type="range" min="0" max="${plano.duracaoMs}" step="1" value="0"></span></label>
      <label class="ritmo">Ritmo <select id="velocidade"><option value="0.5">0,5×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option></select></label>
    </div>
    <div class="agora"><p id="acontecimento"></p><button type="button" id="seguir" hidden>Voltar a acompanhar</button></div>
    <div class="direcao">
      <div class="vistas" role="group" aria-label="Composição da cena" hidden>${modos.map(([id, nome, desenho]) => `<button type="button" data-cena="${id}" aria-pressed="false">${icone(desenho)}${nome}</button>`).join('')}</div>
      <nav class="capitulos" aria-label="Momentos da execução"><h3>Momentos da execução</h3><ol>${paradasDoRoteiro(plano, roteiro)}</ol></nav>
      <div class="visual">
        <div id="palco" class="palco" hidden><canvas aria-hidden="true"></canvas><div class="estacoes" role="group" aria-label="Etapas no mapa de entregas"></div><small class="recorte" hidden></small></div>
        <div id="vista-tempo">${grafico(plano)}<div class="legenda"><span>Em execução</span><span>Concluída</span><span>Falha</span></div></div>
      </div>
    </div>
  </section>
  <div class="leitura">
    <section class="detalhe" aria-labelledby="etapa">
      <h2>Etapa em foco</h2>
      <h3 id="etapa">${escaparHtml(plano.etapas[0].nome)}</h3><p id="situacao"></p><p id="observacao"></p><p id="recebe"></p>
    </section>
    <section class="resumo" aria-labelledby="titulo-resumo"><h2 id="titulo-resumo">Resumo da execução</h2>
      <dl><div><dt>Etapas</dt><dd>${plano.etapas.length}</dd></div><div><dt>Pico em paralelo</dt><dd>${plano.picoParalelo}</dd></div><div><dt>Novas tentativas</dt><dd>${plano.repeticoes}</dd></div></dl>
      ${plano.caminhoCritico.length ? `<p><b>Caminho crítico</b> ${plano.caminhoCritico.map((id) => escaparHtml(caminho.get(id))).join(' → ')}</p>` : ''}
    </section>
  </div>
  <noscript>Ative o JavaScript para reproduzir a execução. As barras mostram os intervalos de cada etapa.</noscript>
  <footer><details><summary>Créditos da fonte e dos ícones</summary><pre>${escaparHtml(ler('../sistema-vivo/LICENCAS.txt'))}</pre></details></footer>
</main>
${papeis.map((id) => `<template id="icone-${id}">${icone(id)}</template>`).join('')}
<script type="application/json" id="dados-fluxo">${dadosInline(plano)}</script>
<script type="application/json" id="roteiro-fluxo">${dadosInline(roteiro)}</script>
<script>(() => {
'use strict';
${agentFlowFrame.toString()}
${agentFlowMap.toString()}
${agentFlowRoute.toString()}
${ler('./palco.js')}
${ler('./reprodutor.js')}
})();</script>
</body></html>`;
}
