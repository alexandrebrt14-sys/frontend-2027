import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  COLECAO,
  DECISOES_DIRECAO,
  ELEMENTOS_FOTO,
  ETAPAS_FLUXO,
  FUNCOES_TIPO_COR,
  NOTA_CONTINUIDADE,
  PARTES_BRIEFING,
  PASSOS_EDICAO,
  RUBRICA_INTERFACE,
  SITUACOES_TESTE,
  buildBriefingPrompt,
  collectionCheck,
  compareVersions,
  cropProof,
  iterationRound,
  referenceRoles,
  reviewWidths,
  validateBriefing,
} from '../../src/algoritmos/index.mjs';
test('briefing em sete partes troca acessibilidade por ousadia e monta o contêiner', () => {
  assert.ok(PARTES_BRIEFING.includes('ousadia'));
  assert.ok(!PARTES_BRIEFING.includes('acessibilidade'));
  const v = validateBriefing({ objetivo: 'Comparar planos', estados: ['vazio'], referencias: ['revista'] });
  assert.equal(v.completo, false);
  assert.ok(v.sugestoes.some((s) => s.includes('carregando')));
  assert.ok(v.sugestoes.some((s) => s.includes('3 a 5')));
  const prompt = buildBriefingPrompt({ objetivo: 'Comparar planos', publico: 'diretoria' });
  assert.match(prompt, /^## Assunto e tarefa/);
  assert.match(prompt, /## Crítica antes de devolver/);
});

test('briefing com papel por referência e rodada de uma variável', () => {
  assert.equal(referenceRoles([{ dimensao: 'luz', proprio: 'paleta' }, { dimensao: 'escala do título', proprio: 'texto' }]).ok, true);
  const r = referenceRoles([{ dimensao: 'luz', proprio: 'x' }, { dimensao: 'luz' }]);
  assert.ok(r.sugestoes.some((s) => s.includes('disputam')));
  assert.ok(r.sugestoes.some((s) => s.includes('permanece próprio')));
  assert.equal(iterationRound({ variaveis: ['luz'], hipotese: { observacao: 'a', efeito: 'b', mudanca: 'c' }, preservar: ['título'] }).ok, true);
  assert.equal(iterationRound({ variaveis: ['luz', 'cor'], hipotese: {} }).sugestoes.length, 5);
  assert.equal(NOTA_CONTINUIDADE.length, 5);
});

test('funções de tipografia e cor, estados do fluxo e rubrica comparável', () => {
  assert.equal(FUNCOES_TIPO_COR.length, 6);
  assert.equal(ETAPAS_FLUXO.length, 7);
  assert.equal(ETAPAS_FLUXO.find((e) => e.estado === 'preenchimento').botao, 'Confirmar reserva');
  assert.equal(RUBRICA_INTERFACE.length, 5);
  const c = compareVersions({ A: { clareza: 4, escolha: 3, coerencia: 5, conclusao: 3, adaptacao: 4 }, B: { clareza: 5, escolha: 5, coerencia: 3, conclusao: 4, adaptacao: 4 } });
  assert.equal(c.vencedora, 'B');
  assert.equal(c.porCriterio.coerencia, 'A');
  assert.deepEqual(c.total, { A: 19, B: 21 });
  assert.equal(reviewWidths().estreita, 390);
});

test('direção de arte, foto com prova de recorte e coleção coerente', () => {
  assert.equal(DECISOES_DIRECAO.length, 3);
  assert.equal(SITUACOES_TESTE.length, 4);
  assert.equal(ELEMENTOS_FOTO.length, 5);
  const crops = cropProof(3000, 2000, 2200);
  assert.equal(crops.length, 3);
  assert.ok(crops.every((c) => c.contemSujeito && c.x + c.largura <= 3000));
  assert.deepEqual([crops[2].largura, crops[2].altura], [1125, 2000]);
  assert.equal(COLECAO.constantes.length + COLECAO.variaveis.length, 8);
  assert.deepEqual(collectionCheck({ luz: 'lateral', paleta: 'âmbar' }, { luz: 'lateral', paleta: 'azul' }).divergencias, ['paleta']);
  assert.equal(PASSOS_EDICAO.length, 4);
});

// Visual trends 2026 (imported from the module file until the index is wired).
import { TENDENCIAS_2026, trendMenu } from '../../src/algoritmos/direcao/tendencias.mjs';

test('tendências: 12 itens completos', () => {
  assert.equal(TENDENCIAS_2026.length, 12);
  for (const t of TENDENCIAS_2026) {
    for (const k of ['id', 'nome', 'visual', 'tecnica']) assert.ok(t[k], `${t.id}.${k}`);
    assert.ok(t.exemplos.length && t.exemplos.every((e) => e.nome && e.url.startsWith('https://')));
    assert.ok(t.dominios.length);
  }
});

test('trendMenu sugere 2 a 3 tendências do domínio, perto da ousadia pedida', () => {
  const alta = trendMenu({ dominio: 'imersivo', ousadia: 'alta' });
  assert.ok(alta.length >= 2 && alta.length <= 3);
  assert.equal(alta[0].id, 'rolagem-narrativa-3d');
  const calma = trendMenu({ dominio: 'dados', ousadia: 'baixa' });
  assert.ok(['paineis-contexto-operacional', 'interfaces-calmas-densas'].includes(calma[0].id));
  assert.equal(trendMenu({ dominio: 'inexistente' }).length, 2);
});

// Screen writing (imported from the module file until the index is wired).
import {
  ENCHIMENTO,
  FORMULAS_HEADLINE,
  GENEROS,
  LIMITE_FRASE,
  PASSADAS,
  PEDIR_AO_LLM,
  REGRA_BOTAO,
  RUBRICA_ESCRITA,
  VICIOS_DE_MAQUINA,
  auditCopy,
  ctaLabel,
  headlineVariants,
  microcopySet,
  promptForWriter,
  revisionPasses,
  writingBrief,
} from '../../src/algoritmos/direcao/escrita.mjs';

test('escrita: 12 gêneros com esqueleto e listas do curso', () => {
  assert.equal(Object.keys(GENEROS).length, 12);
  for (const g of Object.values(GENEROS)) assert.ok(g.nome && g.esqueleto.length >= 3 && g.palavras[0] < g.palavras[1]);
  assert.ok(ENCHIMENTO.length >= 20 && VICIOS_DE_MAQUINA.length >= 6 && RUBRICA_ESCRITA.length === 8);
  assert.equal(LIMITE_FRASE, 28);
  assert.equal(PASSADAS.length, 3);
  assert.ok(PEDIR_AO_LLM.length >= 5 && FORMULAS_HEADLINE.length >= 5);
});

test('writingBrief monta o pedido com provas, esqueleto e princípios; recusa gênero desconhecido', () => {
  const b = writingBrief({ genero: 'heroi', leitor: 'dona de clínica', promessa: 'Repor estoque por consumo', conclusao: 'Reponha por consumo, não por calendário', provas: ['18 de 20 pedidos no prazo em abril'] });
  assert.match(b, /^## Papel e objetivo/);
  assert.match(b, /headline de herói/);
  assert.match(b, /18 de 20 pedidos/);
  assert.match(b, /Conclusão na frente/);
  assert.match(b, /3 a 12 palavras/);
  assert.throws(() => writingBrief({ genero: 'xyz', leitor: 'a', promessa: 'b' }));
  const p = promptForWriter({ genero: 'email', leitor: 'diretoria', promessa: 'Aprovar o piloto', exemplos: ['Exemplo A'] });
  assert.match(p, /^<material>/);
  assert.match(p, /liste em cinco linhas/);
  assert.match(p, /Autocrítica/);
});

test('auditCopy acha enchimento, antítese, número solto, preâmbulo e vícios de máquina', () => {
  const ruim = 'Em um mundo cada vez mais digital, oferecemos soluções incríveis e robustas. Não é só uma ferramenta, é uma revolução. Vale lembrar que 40% dos clientes aprovam. Em resumo, garantimos resultados.';
  const r = auditCopy(ruim, { genero: 'secao' });
  const ids = new Set(r.problemas.map((p) => p.id));
  for (const id of ['enchimento', 'antitese', 'numero-solto', 'conclusao-atrasada', 'vale-lembrar', 'fecho-resumo']) assert.ok(ids.has(id), id);
  assert.ok(auditCopy('Garantimos resultados.').problemas.some((p) => p.id === 'promessa-sem-prova'));
  assert.ok(!auditCopy('Garantimos 18 de 20 pedidos no prazo em abril.').problemas.some((p) => p.id === 'promessa-sem-prova'));
  assert.ok(r.pontuacao < 50);
  const bom = auditCopy('Reponha por consumo. Na clínica piloto, 18 de 20 pedidos chegaram no prazo em abril, contra 11 de 20 em março.', { genero: 'subtitulo' });
  assert.ok(bom.pontuacao >= 85, JSON.stringify(bom.problemas));
});

test('auditCopy: frase acima de 28 palavras é alerta com divisão só sem condição; locução vira reescrita', () => {
  const longa = 'A equipe confere o estoque todos os dias úteis pela manhã com a lista atualizada pelo sistema da loja e envia o resumo para a gerência regional antes do almoço de cada unidade da rede.';
  const r = auditCopy(longa);
  assert.equal(r.problemas.find((p) => p.id === 'frase-longa').nivel, 'alerta');
  assert.ok(r.reescritas.some((x) => x.para.includes('. ')));
  const cond = 'O despacho na sexta depende da confirmação do pagamento, da disponibilidade de todos os produtos e da conclusão da conferência até quinta, e o cliente recebe o rastreamento se o despacho ocorrer.';
  assert.equal(auditCopy(cond).reescritas.filter((x) => x.motivo.includes('longa')).length, 0);
  assert.ok(auditCopy('Devido ao fato de que houve atraso, avisamos.').reescritas.some((x) => x.para === 'Porque'));
});

test('auditCopy: botão passivo, vago ou com substantivo; aberturas repetidas; tamanho por gênero', () => {
  assert.ok(auditCopy('Sua solicitação será enviada', { genero: 'botao' }).problemas.some((p) => p.id === 'voz-passiva'));
  assert.ok(auditCopy('Saiba mais', { genero: 'botao' }).problemas.some((p) => p.id === 'rotulo-vago'));
  assert.ok(auditCopy('Solicitação de orçamento', { genero: 'botao' }).problemas.some((p) => p.id === 'substantivo-no-lugar-do-verbo'));
  assert.equal(auditCopy('Reservar aula', { genero: 'botao' }).pontuacao, 100);
  const rep = auditCopy('Nosso time confere o estoque. Nosso time envia o aviso. Nosso time fecha o pedido.');
  assert.ok(rep.problemas.some((p) => p.id === 'abertura-repetida'));
  assert.ok(auditCopy('Reservar a aula experimental agora mesmo', { genero: 'botao' }).problemas.some((p) => p.id === 'tamanho'));
  assert.throws(() => auditCopy(''));
});

test('headlineVariants devolve 5 a 8 variantes rotuladas por fórmula', () => {
  const v = headlineVariants({ promessa: 'reservar a aula em 3 toques', prova: '18 de 20 famílias reservaram em abril', leitor: 'pais de crianças de 6 a 12 anos' });
  assert.ok(v.length >= 5 && v.length <= 8);
  const ids = FORMULAS_HEADLINE.map((f) => f.id);
  assert.ok(v.every((x) => ids.includes(x.formula) && x.rotulo && x.texto && typeof x.pontuacao === 'number'));
  for (const f of ['conclusao-na-frente', 'numero-amarrado', 'pergunta-com-tensao', 'promessa-e-prova', 'callback']) assert.ok(v.some((x) => x.formula === f), f);
  assert.ok(v.find((x) => x.formula === 'callback').fecho);
  assert.ok(headlineVariants({ promessa: 'comparar planos' }).length >= 5);
});

test('ctaLabel: verbo + objeto, variantes e regra de 2 a 4 palavras', () => {
  const c = ctaLabel({ acao: 'Reservar', objeto: 'aula', beneficio: 'sem custo algum hoje' });
  assert.equal(c.principal, 'Reservar aula');
  assert.deepEqual(REGRA_BOTAO.palavras, [2, 4]);
  assert.ok(c.variantes.some((x) => x.tipo === 'primeira-pessoa' && x.texto === 'Quero reservar aula'));
  assert.ok(c.variantes.find((x) => x.tipo === 'objeto-e-beneficio' && !x.ok).nota);
  assert.ok(ctaLabel({ acao: 'reservar' }).notas.length);
  assert.ok(ctaLabel({ acao: 'conversão' }).notas.some((n) => n.includes('infinitivo')));
});

test('microcopySet: vazio, erro, carregando e sucesso com o que aconteceu + o que fazer, sem culpa', () => {
  const m = microcopySet({ objeto: 'pedido', plural: 'pedidos', acao: 'crie o primeiro pedido' });
  assert.deepEqual(Object.keys(m), ['vazio', 'erro', 'carregando', 'sucesso']);
  assert.equal(m.vazio.titulo, 'Nenhum pedido ainda');
  assert.match(m.erro.texto, /Tente de novo/);
  assert.doesNotMatch(JSON.stringify(m), /você (errou|não)|erro seu|culpa/i);
  assert.equal(microcopySet({ objeto: 'reserva', genero: 'f' }).sucesso.titulo, 'Reserva criada');
  assert.ok(Object.values(m).every((x) => x.pontuacao >= 80));
});

test('revisionPasses: substância, estrutura e frase, nessa ordem, com achados', () => {
  const p = revisionPasses('Em resumo, entregamos em 10 dias com frete grátis. Vale lembrar que 40% aprovam.\n\nNosso time confere. Nosso time envia.');
  assert.deepEqual(p.map((x) => x.id), ['substancia', 'estrutura', 'frase']);
  assert.ok(p.every((x) => x.checklist.length >= 5));
  assert.ok(p[0].achados.inventario.length >= 2);
  assert.equal(p[1].achados.mapa.length, 2);
  assert.ok(p[2].achados.problemas.length >= 1);
});

// Dated trend radar (19/11/2026).
import { RADAR_2026_11, RADAR_REVISAO, trendFreshness, trendRadar } from '../../src/algoritmos/direcao/radar.mjs';

test('radar: cada direção tem fase, data, fonte e técnica; as que saturam apontam a troca', () => {
  const ids = new Set();
  const conhecidas = new Set([...RADAR_2026_11.map((t) => t.id), ...TENDENCIAS_2026.map((t) => t.id)]);
  for (const t of RADAR_2026_11) {
    assert.ok(!ids.has(t.id), `id repetido: ${t.id}`);
    ids.add(t.id);
    assert.ok(['emergente', 'em-alta', 'saturando'].includes(t.fase), t.id);
    assert.match(t.desde, /^\d{4}-\d{2}-\d{2}$/, t.id);
    assert.ok(t.fonte && t.dominios.length && [1, 2, 3].includes(t.ousadia), t.id);
    if (t.fase === 'saturando') assert.ok(t.motivo && conhecidas.has(t.troca), `${t.id}: troca ${t.troca}`);
    else assert.ok(t.tecnica && t.reserva && t.exemplo.url.startsWith('https://') && ['baixo', 'medio', 'alto'].includes(t.custo), t.id);
  }
});

test('trendFreshness cai pela meia-vida, respeita a vigência e marca a vencida', () => {
  const t = { desde: '2026-01-01', fase: 'em-alta' };
  assert.equal(trendFreshness(t, { hoje: '2026-01-01' }).frescor, 1);
  assert.equal(trendFreshness(t, { hoje: '2026-06-30' }).frescor, 0.5);
  assert.equal(trendFreshness({ ...t, fase: 'saturando' }, { hoje: '2026-01-01' }).frescor, 0.15);
  assert.equal(trendFreshness({ ...t, ate: '2027-12-31' }, { hoje: '2027-06-01' }).frescor, 1);
  assert.equal(trendFreshness(t, { hoje: '2027-03-01' }).vencida, true);
});

test('trendRadar adota pelo domínio e pela ousadia, troca o que satura e avisa quando envelhece', () => {
  const r = trendRadar({ dominio: 'imersivo', ousadia: 3, hoje: RADAR_REVISAO });
  assert.equal(r.revisao, RADAR_REVISAO);
  assert.equal(r.adotar.length, 3);
  assert.ok(r.adotar.every((a) => a.fase !== 'saturando'));
  assert.ok(r.adotar.every((a) => RADAR_2026_11.find((t) => t.id === a.id).dominios.includes('imersivo')));
  assert.ok(r.evitar.some((e) => e.id === 'cena-3d-sem-conteudo' && e.troca.id === 'narrativa-3d-pagina-unica'));
  assert.equal(r.aviso, null);
  assert.equal(r.revisarAte, '2027-02-17');
  const tarde = trendRadar({ dominio: 'imersivo', hoje: '2027-06-01' });
  assert.ok(tarde.aviso);
  assert.ok(tarde.linhas.some((l) => l.includes(tarde.aviso)));
  const calma = trendRadar({ dominio: 'fundamentos', ousadia: 1, limite: 2, hoje: RADAR_REVISAO });
  assert.ok(calma.adotar.some((a) => a.id === 'revelacao-nativa-por-rolagem'));
  assert.ok(calma.evitar.some((e) => e.id === 'gradiente-azul-violeta' && e.troca.id === 'azul-luminoso-2027'));
});

test('trendRadar sem data usa a de hoje e avisa quando a revisão fica velha', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-06-01') });
  const r = trendRadar();
  assert.equal(r.hoje, '2027-06-01');
  assert.match(r.aviso, /Radar com 194 dias/);
});
