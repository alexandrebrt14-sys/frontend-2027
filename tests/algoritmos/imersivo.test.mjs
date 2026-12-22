import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMPOS_FICHA_CENA_3D,
  agentFlowTimeline,
  agentFlowFrame,
  agentFlowStoryboard,
  agentFlowMap,
  agentFlowRoute,
  isAgentFlowRequest,
  frameBudget,
  immersionRoute,
  laneLayout,
  parallelTiming,
  stageLayout,
  validate3dSceneSpec,
  workerPool,
} from '../../src/algoritmos/index.mjs';

const etapa = (id, dependeDe, tentativas) => ({ id, nome: id, agente: id, dependeDe, tentativas });

test('o roteiro encontra o pico, a falha recuperável e a junção pelos horários das tentativas', () => {
  const p = agentFlowTimeline({ etapas: [
    etapa('juntar', ['busca', 'som'], [{ duracaoMs: 4 }]),
    etapa('busca', [], [{ duracaoMs: 6, resultado: 'falha' }, { esperaMs: 3, duracaoMs: 2 }]),
    etapa('som', [], [{ esperaMs: 2, duracaoMs: 5 }]),
  ] });
  const roteiro = agentFlowStoryboard(p);
  assert.equal(roteiro.cena, 'circuito');
  assert.deepEqual(roteiro.capitulos.map((c) => [c.ms, c.fatos.map((f) => f.tipo)]), [
    [0, ['inicio']], [2, ['paralelo']], [6, ['falha']], [9, ['retomada']], [11, ['juncao']], [15, ['fim']],
  ]);
  assert.deepEqual(roteiro.capitulos[1].fatos[0].etapas, ['busca', 'som']);
  assert.equal(roteiro.capitulos[1].fatos[0].etapa, 'som');
  assert.deepEqual(roteiro.atividade.map(({ ms, ativas }) => [ms, ativas]), [[0, 1], [2, 2], [6, 1], [7, 0], [9, 1], [15, 0]]);
  assert.deepEqual(roteiro.rede.map(({ pais, filhos }) => [pais, filhos]), [[[], [2]], [[], [2]], [[0, 1], []]]);
  assert.equal(roteiro.rede[2].icone, 'git-merge');
  const outro = agentFlowStoryboard(p, { cena: 'orbita', semente: 47 });
  assert.deepEqual(outro, agentFlowStoryboard(p, { cena: 'orbita', semente: 47 }));
  assert.deepEqual(outro.capitulos, roteiro.capitulos);
  assert.deepEqual(outro.atividade, roteiro.atividade);
  assert.deepEqual(outro.rede, roteiro.rede);
  assert.notEqual(outro.giro, roteiro.giro);
  for (const direcao of [null, 'orbita', { cena: 'rede' }, { semente: -1 }, { semente: 1.2 }, { semente: 2 ** 32 }]) {
    assert.throws(() => agentFlowStoryboard(p, direcao), /direção|Cena inválida|semente/);
  }
  assert.equal(agentFlowStoryboard(p, { icones: { som: 'headset' } }).rede[1].icone, 'headset');
  assert.throws(() => agentFlowStoryboard(p, { icones: { som: 'icone-inexistente' } }), /Ícone desconhecido/);
  assert.throws(() => agentFlowStoryboard(p, { icones: { futuro: 'bot' } }), /não existe/);
});

test('o roteiro preserva a espera registrada, fatos coincidentes e o desfecho parcial', () => {
  const tentativa = (inicioMs, fimMs, resultado) => ({ inicioMs, fimMs, resultado });
  const p = agentFlowTimeline({ origem: 'registrado', etapas: [
    etapa('a', [], [tentativa(8, 8, 'falha'), tentativa(8, 9, 'falha')]),
    etapa('b', ['a'], []),
    etapa('c', [], [tentativa(15, 18, 'sucesso')]),
  ] });
  const capitulos = agentFlowStoryboard(p).capitulos;
  assert.deepEqual(capitulos.map((c) => c.ms), [8, 18]);
  assert.deepEqual(capitulos[0].fatos.map((f) => f.tipo), ['inicio', 'falha', 'retomada']);
  assert.match(capitulos[1].fatos[0].titulo, /falha/);
  assert.deepEqual(capitulos[1].fatos[0].etapas, ['a']);
  const falha = agentFlowTimeline({ etapas: [etapa('a', [], [{ duracaoMs: 0, resultado: 'falha' }])] });
  const unico = agentFlowStoryboard(falha).capitulos;
  assert.equal(unico.length, 1);
  assert.deepEqual(unico[0].fatos.map((f) => f.tipo), ['inicio', 'falha', 'fim']);
});

test('circuito e órbita posicionam o grafo em duas geometrias e limitam o recorte a vizinhos reais', () => {
  const t = [{ duracaoMs: 1 }];
  const ramos = Array.from({ length: 3 }, (_, i) => etapa(`ramo-${i}`, ['pauta'], t));
  const p = agentFlowTimeline({ etapas: [etapa('pauta', [], t), ...ramos, etapa('montagem', ramos.map((e) => e.id), t)] });
  const r = agentFlowStoryboard(p);
  assert.equal(r.cena, 'orbita');
  const circuito = agentFlowMap(r, 0, 'circuito', 900);
  const orbita = agentFlowMap(r, 0, 'orbita', 900);
  assert.deepEqual(orbita.arestas, circuito.arestas);
  assert.notDeepEqual(orbita.nos, circuito.nos);
  assert.equal(orbita.nos.find((n) => n.i === orbita.centro).x, 450);
  const compacto = agentFlowMap(r, 0, 'circuito', 320);
  for (const { de, para } of compacto.arestas) assert.ok(compacto.nos.find((n) => n.i === de).y < compacto.nos.find((n) => n.i === para).y);
  for (const mapa of [orbita, circuito, compacto]) {
    for (const no of mapa.nos) assert.ok(no.x > 0 && no.x < mapa.largura && no.y > 0 && no.y < mapa.altura);
  }
  const cadeia = agentFlowStoryboard(agentFlowTimeline({ etapas: Array.from({ length: 1500 }, (_, i) => etapa(`e${i}`, i ? [`e${i - 1}`] : [], t)) }));
  const local = agentFlowMap(cadeia, 700, 'orbita', 320);
  assert.equal(local.centro, 700);
  assert.deepEqual(local.nos.map((n) => n.i).sort((a, b) => a - b), [697, 698, 699, 700, 701, 702, 703]);
  assert.ok(local.arestas.every((a) => a.para === a.de + 1));
  assert.equal(local.arestas.length, 6);
  assert.throws(() => agentFlowMap(r, -1, 'circuito', 320), /foco/);
  assert.throws(() => agentFlowMap(r, 0, 'cronologia', 320), /mapa/);
  assert.throws(() => agentFlowMap(r, 0, 'orbita', 0), /largura/);
});

test('as rotas visíveis contornam os agentes que não participam da entrega, inclusive no centro da órbita', () => {
  const t = [{ duracaoMs: 1 }];
  const ramos = ['som', 'imagem', 'arquivo'];
  const plano = agentFlowTimeline({ etapas: [etapa('pauta', [], t), ...ramos.map((id) => etapa(id, ['pauta'], t)),
    etapa('montagem', ramos, t), etapa('revisao', ['montagem'], t)] });
  for (const semente of [0, 47, 233, 301, 1066]) {
    const r = agentFlowStoryboard(plano, { semente });
    for (const largura of [290, 364, 672, 996]) for (const cena of ['orbita', 'circuito']) {
      const mapa = agentFlowMap(r, 0, cena, largura);
      for (const aresta of mapa.arestas) {
        const pontos = agentFlowRoute(mapa, aresta);
        const a = mapa.nos.find((n) => n.i === aresta.de), b = mapa.nos.find((n) => n.i === aresta.para);
        assert.ok(pontos.length >= 2, `${cena} ${largura} ${semente}: ${aresta.de} a ${aresta.para}`);
        assert.equal(pontos[0].x, a.x);
        assert.equal(pontos.at(-1).y, b.y);
        for (const no of mapa.nos.filter((n) => n !== a && n !== b)) {
          for (let i = 1; i < pontos.length; i++) {
            const p = pontos[i - 1], q = pontos[i], dx = q.x - p.x, dy = q.y - p.y;
            const u = Math.max(0, Math.min(1, ((no.x - p.x) * dx + (no.y - p.y) * dy) / (dx * dx + dy * dy || 1)));
            assert.ok(Math.hypot(no.x - p.x - u * dx, no.y - p.y - u * dy) >= 26, 'a linha não pode atravessar outra estação');
          }
        }
      }
      assert.throws(() => agentFlowRoute(mapa, { de: 0, para: 500 }), /visíveis/);
    }
  }
});

test('fluxo agêntico alinha dependências, tentativas e junção mesmo com a entrada fora de ordem', () => {
  const espec = { etapas: [
    etapa('revisar', ['dados', 'fontes'], [{ duracaoMs: 2 }]),
    etapa('dados', ['plano'], [{ duracaoMs: 2, resultado: 'falha' }, { esperaMs: 3, duracaoMs: 4 }]),
    etapa('fontes', ['plano'], [{ duracaoMs: 5 }]),
    etapa('plano', [], [{ duracaoMs: 1 }]),
  ] };
  const original = structuredClone(espec);
  const p = agentFlowTimeline(espec);
  assert.deepEqual(espec, original);
  assert.deepEqual(agentFlowTimeline(espec), p);
  assert.deepEqual(p.marcosMs, [0, 1, 3, 6, 10, 12]);
  assert.deepEqual(p.caminhoCritico, ['plano', 'dados', 'revisar']);
  assert.deepEqual([p.duracaoMs, p.picoParalelo, p.repeticoes], [12, 2, 1]);
  const quadro = (ms) => agentFlowFrame(p, ms);
  const no = (ms, id) => quadro(ms).etapas.find((f) => f.id === id);
  assert.equal(quadro(1).emExecucao, 2);
  assert.deepEqual(no(3, 'dados'), { id: 'dados', estado: 'retomada', desdeMs: 3, tentativa: 1 });
  assert.deepEqual(no(6, 'dados'), { id: 'dados', estado: 'executando', desdeMs: 6, tentativa: 2 });
  assert.equal(no(9.99, 'revisar').estado, 'pendente');
  assert.equal(no(10, 'revisar').estado, 'executando');
  assert.equal(quadro(100).concluidas, 4);
  assert.equal(quadro(-1).tempoMs, 0);
  assert.equal(quadro(3).concluidas, 1, 'o retorno no tempo não herda o resultado final');
  assert.throws(() => quadro(NaN), /finito/);
});

test('falha definitiva bloqueia apenas descendentes, no instante da primeira dependência perdida', () => {
  const p = agentFlowTimeline({ etapas: [
    etapa('a', [], [{ duracaoMs: 8, resultado: 'falha' }]),
    etapa('b', [], [{ duracaoMs: 3, resultado: 'falha' }]),
    etapa('c', ['a', 'b'], [{ duracaoMs: 2 }]),
    etapa('d', ['c'], [{ duracaoMs: 1 }]),
    etapa('e', [], [{ duracaoMs: 12 }]),
  ] });
  assert.deepEqual(p.caminhoCritico, []);
  const c = p.etapas.find((e) => e.id === 'c');
  assert.deepEqual([c.bloqueadaPor, c.fimMs, c.tentativas], ['b', 3, []]);
  assert.equal(agentFlowFrame(p, 2).etapas.find((e) => e.id === 'd').estado, 'pendente');
  assert.deepEqual(agentFlowFrame(p, 3).etapas.filter((e) => e.estado === 'bloqueada').map((e) => e.id), ['c', 'd']);
  const final = agentFlowFrame(p, 12);
  assert.deepEqual([final.concluidas, final.falhas, final.bloqueadas], [1, 2, 2]);
});

test('registro conserva lacunas reais, tentativas instantâneas e a origem dos horários', () => {
  const p = agentFlowTimeline({ origem: 'registrado', fonte: 'execução 12', etapas: [
    etapa('a', [], [{ inicioMs: 4, fimMs: 6, resultado: 'sucesso' }]),
    etapa('b', ['a'], [{ inicioMs: 10, fimMs: 10, resultado: 'falha' }, { inicioMs: 10, fimMs: 11, resultado: 'sucesso' }]),
    etapa('c', ['b'], [{ inicioMs: 11, fimMs: 11, resultado: 'sucesso' }]),
  ] });
  assert.deepEqual(p.marcosMs, [0, 4, 6, 10, 11]);
  assert.equal(p.picoParalelo, 1);
  assert.equal(p.fonte, 'execução 12');
  assert.deepEqual(p.caminhoCritico, []);
  assert.equal(agentFlowFrame(p, 9).etapas[1].estado, 'pronta');
  assert.equal(agentFlowFrame(p, 10).etapas[1].tentativa, 2);
  assert.equal(agentFlowFrame(p, 11).concluidas, 3);
  const instantaneo = agentFlowTimeline({ etapas: [etapa('a', [], [{ duracaoMs: 0 }])] });
  assert.deepEqual([instantaneo.duracaoMs, instantaneo.picoParalelo, agentFlowFrame(instantaneo).concluidas], [0, 0, 1]);
});

test('fluxo agêntico identifica especificações ambíguas e relações impossíveis', () => {
  const t = [{ duracaoMs: 2 }];
  const compilar = (...etapas) => agentFlowTimeline({ etapas });
  assert.throws(compilar, /ao menos uma etapa/);
  assert.throws(() => compilar(etapa('a', [], t), etapa('a', [], t)), /repetido/);
  assert.throws(() => compilar(etapa('a', ['b'], t)), /desconhecida/);
  assert.throws(() => compilar(etapa('a', ['a', 'a'], t)), /repetida/);
  assert.throws(() => compilar(etapa('a', ['b'], t), etapa('b', ['a'], t)), /ciclo/);
  assert.throws(() => compilar(etapa('a', [], [])), /tentativas/);
  assert.throws(() => compilar(etapa('a', [], [{ duracaoMs: -1 }])), /inteiro/);
  assert.throws(() => compilar(etapa('a', [], [{ inicioMs: 2, fimMs: 4 }])), /duracaoMs/);
  assert.throws(() => compilar(etapa('a', [], t.concat(t))), /depois do sucesso/);
  const registrado = (etapas) => agentFlowTimeline({ origem: 'registrado', etapas });
  const registro = { inicioMs: 0, fimMs: 4, resultado: 'sucesso' };
  assert.throws(() => registrado([etapa('a', [], [registro]), etapa('b', ['a'], [registro])]), /incompatíveis/);
  assert.throws(() => registrado([etapa('a', [], [{ ...registro, resultado: 'falha' }]), etapa('b', ['a'], [registro])]), /após falha/);
  assert.throws(() => registrado([etapa('a', [], [{ inicioMs: 1, fimMs: 2 }])]), /Resultado inválido/);
  assert.equal(isAgentFlowRequest('fluxos animados de agentes'), true);
  assert.equal(isAgentFlowRequest('frota de duzentos robôs'), false);
});
test('cena da máquina: ficha de dez campos, orçamento de quadro e roteamento', () => {
  assert.equal(CAMPOS_FICHA_CENA_3D.length, 10);
  assert.equal(validate3dSceneSpec({}).faltas.length, 10);
  assert.equal(frameBudget(120).quadroMs, 8.3);
  assert.equal(stageLayout(1200).arranjo, 'horizontal');
  assert.equal(stageLayout(800).arranjo, 'grade-3-2');
  assert.deepEqual(parallelTiming([100, 221, 39]), { paredeParalela: 221, somaSequencial: 360, ganho: 1.63 });
  assert.equal(workerPool(4).teto, 8);
  assert.equal(laneLayout(9).forma, 'gantt-agregado');
  assert.equal(immersionRoute('braço com física e VR').caminho, 'webxr-r3f');
});

import { chooseRenderBackend, postProcessingPlan, gaussianSplatPlan, htmlInCanvasPlan, linearColorTarget } from '../../src/algoritmos/imersivo/renderizacao.mjs';
import { selectMeshCompression, textureTranscodeTarget, estimateVramBytes, gltfBudget, modelElementPlan } from '../../src/algoritmos/imersivo/assets-3d.mjs';

test('renderização: backend, pós-processamento, splats, HTML-in-Canvas e cor linear', () => {
  assert.equal(chooseRenderBackend({ webgpu: true, splats: true }).backend, 'webgpu');
  const sem = chooseRenderBackend({ webgpu: false, splats: true });
  assert.equal(sem.backend, 'webgl2');
  assert.equal(sem.reserva, 'imagem-estatica-ou-video');
  const base = postProcessingPlan({ tier: 'base', efeitos: ['bloom', 'ssao', 'dof'] });
  assert.deepEqual(base.mantidos, ['bloom']);
  assert.equal(base.cortados.length, 2);
  assert.equal(postProcessingPlan({ hz: 120 }).orcamentoQuadroMs, 8.3);
  const vit = postProcessingPlan({ tier: 'vitrine', efeitos: ['bloom', 'ssao', 'dof', 'tone-mapping'] });
  assert.ok(vit.custoMs <= vit.fatiaPosMs);
  assert.equal(gaussianSplatPlan({ splats: 3000000, dispositivo: 'celular' }).splatsUsados, 1000000);
  assert.equal(gaussianSplatPlan({ splats: 500000, dispositivo: 'desktop' }).lod, 'sem-lod');
  assert.equal(htmlInCanvasPlan({ navegador: 'chrome', versao: 157 }).suportado, true);
  assert.ok(htmlInCanvasPlan({ navegador: 'firefox', versao: 158 }).reserva);
  assert.equal(linearColorTarget({ gamaAmpla: true }).colorSpace, 'display-p3-linear');
  assert.equal(linearColorTarget().colorSpace, 'srgb-linear');
});

test('assets 3D: compressão, KTX2, VRAM, tetos e elemento model', () => {
  assert.equal(selectMeshCompression({ vertices: 100000 }).metodo, 'draco');
  assert.equal(selectMeshCompression({ vertices: 100000, animado: true }).metodo, 'meshopt');
  assert.equal(selectMeshCompression({ precisaEditar: true }).metodo, 'nenhuma');
  assert.equal(textureTranscodeTarget({ uso: 'normal' }).codec, 'UASTC');
  assert.equal(textureTranscodeTarget({ uso: 'cor' }).codec, 'ETC1S');
  const v = estimateVramBytes({ texturas: [{ largura: 1024, altura: 1024, formato: 'rgba8', mipmaps: true }] });
  assert.equal(v.texturasBytes, Math.round(1024 * 1024 * 4 * 4 / 3));
  assert.equal(estimateVramBytes({ vertices: 1000, bytesPorVertice: 32 }).geometriaBytes, 32000);
  assert.equal(gltfBudget({ dispositivo: 'celular' }).triangulos, 100000);
  assert.equal(modelElementPlan({ navegador: 'safari', versao: 27 }).suportado, true);
  assert.match(modelElementPlan({ navegador: 'chrome', versao: 157 }).reserva, /model-viewer/);
});

import {
  CAMADAS_DE_DESENHO, liveSceneRenderer, initWork, stepWork, workMetrics, continuousWork, sequenceFromWork,
  ESTADOS_DE_TRABALHO, TRANSICOES_DE_TRABALHO, liveLoopPlan, packetFlowPlan, semanticZoom, fleetGrid,
  orbitLayout, logoNormalize, iconAtlasPlan, keynoteActs, GRAMATICA_DE_DEMO, livingSystemPlan, phoneCapacities,
} from '../../src/algoritmos/imersivo/sistema-vivo.mjs';
import { sequenceTimeline, stateMachineCheck } from '../../src/algoritmos/diagramas/uml.mjs';

test('sistema vivo: camada de desenho pela contagem, vídeo em canvas e carga somada', () => {
  assert.equal(CAMADAS_DE_DESENHO.length, 5);
  const r = liveSceneRenderer({ elementos: { nos: 20, rotulos: 60, agentes: 48, pacotes: 300, particulas: 200000 } });
  const camadaDe = (t) => r.atribuicoes.find((a) => a.tipo === t).camada;
  assert.equal(camadaDe('nos'), 'dom-svg');
  assert.equal(camadaDe('agentes'), 'dom-svg');
  assert.equal(camadaDe('pacotes'), 'canvas-2d');
  assert.equal(camadaDe('particulas'), 'webgl2-gpu');
  assert.deepEqual(r.pilha, ['fundo', 'webgl2-gpu', 'canvas-2d', 'dom-svg']);
  assert.ok(r.dentroDoOrcamento);
  const video = liveSceneRenderer({ elementos: { agentes: 48 }, gravarVideo: true });
  assert.equal(video.atribuicoes[0].camada, 'canvas-2d');
  const celular = liveSceneRenderer({ elementos: { agentes: 4000 }, dispositivo: 'celular' });
  assert.notEqual(celular.atribuicoes[0].camada, 'canvas-2d');
  const estouro = liveSceneRenderer({ elementos: { pacotes: 5e6 } });
  assert.ok(estouro.sugestoes.length > 0);
  assert.equal(liveSceneRenderer({ elementos: { pixi: 1 } }).atribuicoes.length, 0);
  const semMedida = liveSceneRenderer({ elementos: { particulas: 200000 }, dispositivo: 'celular' });
  assert.equal(semMedida.atribuicoes[0].camada, 'webgl2-gpu');
  assert.equal(semMedida.atribuicoes[0].medida, false);
  assert.ok(semMedida.sugestoes.some((x) => /não foi medida/.test(x)));
});

test('sistema vivo: trabalho contínuo determinístico, Lei de Little e reprovação', () => {
  const a = continuousWork({ agentes: 16, segundos: 900, semente: 11 });
  const b = continuousWork({ agentes: 16, segundos: 900, semente: 11 });
  assert.deepEqual(a.metricas, b.metricas);
  const { L, lambdaW } = a.metricas.little;
  assert.ok(Math.abs(L - lambdaW) / L < 0.1, `Little: L ${L} contra lambda W ${lambdaW}`);
  assert.ok(a.metricas.utilizacao > 0.6 && a.metricas.utilizacao < 0.9, `utilização ${a.metricas.utilizacao}`);
  const taxa = a.metricas.reprovacoes / a.metricas.concluidas;
  assert.ok(taxa > 0.03 && taxa < 0.15, `reprovação ${taxa}`);
  assert.equal(a.rotulo, 'cenário ilustrativo');
  // Agents that did not change keep the same object between steps.
  const s0 = stepWork(initWork({ agentes: 50, semente: 1 }), 0.5);
  const s1 = stepWork(s0, 0.001);
  assert.ok(s1.agentes.filter((ag, i) => ag === s0.agentes[i]).length >= 45);
  assert.equal(Object.values(workMetrics(s1).porEstado).reduce((x, y) => x + y, 0), 50);
  const lenta = continuousWork({ agentes: 16, segundos: 600, semente: 11, ferramentas: [{ id: 'banco', peso: 1 }], lentidao: { banco: 3 } });
  assert.ok(lenta.metricas.tempoMedioS > a.metricas.tempoMedioS * 1.5, `ferramenta lenta: ${lenta.metricas.tempoMedioS} s`);
});

test('sistema vivo: fila de prioridade preserva a ordem de eventos da varredura (métricas de 02/12/2026)', () => {
  const m = continuousWork({ agentes: 9, segundos: 400, semente: 21, falha: 0.2 }).metricas;
  assert.deepEqual(
    { chegadas: m.chegadas, concluidas: m.concluidas, reprovacoes: m.reprovacoes, utilizacao: m.utilizacao, tempoMedioS: m.tempoMedioS, p95S: m.p95S, little: m.little },
    { chegadas: 269, concluidas: 264, reprovacoes: 50, utilizacao: 0.739, tempoMedioS: 10.53, p95S: 20.31, little: { L: 7.06, lambdaW: 6.95 } },
  );
  let s = initWork({ agentes: 400, semente: 3 });
  for (let i = 0; i < 300; i++) s = stepWork(s, 0.05);
  assert.equal(s.ocupados, s.agentes.filter((a) => a.estado !== 'livre').length);
  assert.ok(s.heap.length <= 3 * s.agentes.length + 64);
});

test('sistema vivo: a tarefa vira sequência UML válida e a máquina de estados fecha', () => {
  let s = initWork({ agentes: 3, semente: 5, falha: 0.6 });
  const eventos = [];
  for (let i = 0; i < 1200; i++) {
    s = stepWork(s, 0.1);
    eventos.push(...s.eventos);
  }
  const concluida = eventos.find((e) => e.tipo === 'conclusao').tarefa;
  const msgs = sequenceFromWork(eventos.filter((e) => e.tarefa === concluida));
  assert.equal(msgs[msgs.length - 1].texto, 'resposta');
  const linha = sequenceTimeline(msgs, { participantes: ['Canal', 'Orquestrador', 'Agente'] });
  assert.ok(linha.ok, linha.problemas.join('; '));
  assert.equal(linha.participantes.slice(0, 3).join(), 'Canal,Orquestrador,Agente');
  const maquina = stateMachineCheck({ estados: ESTADOS_DE_TRABALHO.map((e) => e.id), transicoes: TRANSICOES_DE_TRABALHO, inicial: 'livre' });
  assert.ok(maquina.ok);
});

test('sistema vivo: laços sem uníssono, pacotes por Little, zoom, frota, órbita, logos, atlas e atos', () => {
  const l = liveLoopPlan([{ id: 'a', periodoS: 4 }, { id: 'b', periodoS: 5.5 }, { id: 'c', periodoS: 3 }, { id: 'd', periodoS: 12, papel: 'foco' }, { id: 'e', periodoS: 12, papel: 'foco' }]);
  assert.equal(l.mestreS, 24);
  assert.equal(l.emUnissono, 0);
  for (const x of l.loops) assert.ok(Math.abs(x.ciclos * x.periodoS - l.mestreS) < 1e-3, x.id);
  assert.deepEqual(l.loops.filter((x) => x.turno).map((x) => x.turno.inicioS), [0, 12]);
  const f = packetFlowPlan([{ id: 'a', comprimentoPx: 480, vazaoPorS: 30 }, { id: 'b', comprimentoPx: 300, vazaoPorS: 2 }], { teto: 30 });
  assert.equal(f.arestas[0].emTransito, 60);
  assert.ok(f.totalDesenhados <= 31);
  assert.match(f.legenda, /representa até 2/);
  assert.equal(semanticZoom(2).nivel, 'ponto');
  assert.equal(semanticZoom(30).nivel, 'cartao');
  assert.equal(semanticZoom(80).nivel, 'completo');
  const g = fleetGrid(2000, { largura: 420, altura: 420 });
  assert.ok(g.colunas * g.linhas >= 2000);
  assert.equal(g.nivel, 'glifo');
  assert.equal(fleetGrid(12, { largura: 420, altura: 420 }).nivel, 'completo');
  const o = orbitLayout(30, { tamanho: 44 });
  assert.equal(o.posicoes.length, 30);
  assert.equal(o.aneis[0].usados, o.aneis[0].capacidade);
  const n = logoNormalize([{ id: 'larga', largura: 400, altura: 80 }, { id: 'quadrada', largura: 100, altura: 100 }]);
  const area = (i) => i.largura * i.altura;
  assert.ok(Math.abs(area(n.itens[0]) - area(n.itens[1])) / area(n.itens[1]) < 0.02);
  assert.match(logoNormalize(Array.from({ length: 6 }, (_, i) => ({ id: `l${i}`, largura: 1, altura: 1 }))).tratamento, /monocromático/);
  const at = iconAtlasPlan({ icones: 48, estados: 7, tamanhoPx: 32, dpr: 2, escalaMax: 3 });
  assert.equal(at.ladoPx, 2048);
  assert.ok(at.msdf);
  const k = keynoteActs({ duracaoS: 60 });
  assert.equal(k.atos.length, 5);
  assert.equal(k.atos[k.atos.length - 1].fimS, 60);
  assert.ok(keynoteActs({ duracaoS: 60, atos: [{ id: 'montar' }, { id: 'provar' }] }).sugestoes.some((s) => /falha/.test(s)));
  assert.equal(GRAMATICA_DE_DEMO.length, 9);
});

test('sistema vivo: capacidades do celular saem do resultado da página de medição, sem chute', () => {
  const c = phoneCapacities({ data: '2026-12-02', gpu: 'Adreno 740', hz: 120, tela: '412x915', dprUsado: 1.5, maiorN: { svg: 100, dom: 300, canvas2d: 1000, 'canvas2d-texto': 300, 'webgl2-gpu': 300000, pixi: 0 } });
  assert.deepEqual(c.celular60, { 'dom-svg': 100, 'canvas-2d': 1000, pixi: null, 'webgl2-gpu': 300000 });
  assert.match(c.aviso, /120 Hz/);
  assert.equal(phoneCapacities({}).celular60['canvas-2d'], null);
});

test('sistema vivo: plano lê sinais, conta elementos e escolhe camadas', () => {
  const p = livingSystemPlan('Demo de 1.000 agentes com UML de sequência, logos de 16 integrações, roadmap e vídeo para keynote');
  assert.equal(p.elementos.agentes, 1000);
  assert.equal(p.elementos.logos, 16);
  assert.ok(p.sinais.uml && p.sinais.logos && p.sinais.roadmap && p.sinais.video);
  assert.ok(['frota', 'hub-e-raios', 'linha-do-agora', 'zoom-semantico'].every((id) => p.padroes.some((x) => x.id === id)));
  assert.equal(p.uml.id, 'sequencia');
  assert.ok(p.desenho.atribuicoes.every((a) => a.tipo === 'logos' || a.tipo === 'rotulos' || a.camada !== 'dom-svg'));
  assert.equal(livingSystemPlan('braço robótico na fábrica').padroes.some((x) => x.id === 'gemeo-digital'), true);
});

import { canvasTier } from '../../src/algoritmos/imersivo/cena-3d.mjs';

test('canvasTier: a base desenha sob demanda e sem extras; só a vitrine liga quadro contínuo, sombras e pós-processamento', () => {
  assert.deepEqual(canvasTier(), { dpr: [1, 1.5], frameloop: 'demand', sombras: false, posProcessamento: [] });
  const vitrine = canvasTier('vitrine');
  assert.deepEqual([vitrine.dpr, vitrine.frameloop, vitrine.sombras, vitrine.posProcessamento], [[1, 2], 'always', true, ['bloom']]);
  assert.deepEqual(canvasTier('outro'), canvasTier('base'));
});
