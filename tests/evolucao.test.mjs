// Evolution from a link: diagnosis of a captured site, synthesis by common cause, the fixed five-wave
// plan with the repository map, references, free choices and the final round. No browser, no agent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  diagnoseSite, planEvolution, finalRound, compareDiagnoses, confirmVerdict, profileSite, diagnosisToMarkdown, evolutionToMarkdown, wavePrompt,
  synthesizeFindings, summarySkeleton, parseSummary, renderSummary, freeChoices, SECOES_RESUMO, tokensRule, componentsRule, reviewPrompt, AREAS,
  VERSAO_DA_FORMULA,
} from '../src/evolucao.mjs';
import { compactCapture } from '../src/adaptadores/site.mjs';
import { runEvolution } from '../src/execucao.mjs';
import { mapRepo } from '../src/adaptadores/repositorio.mjs';
import { capturaFraca, capturaForte, inspecao, telaFraca, aplicado } from './apoio/capturas.mjs';
import { projetoNext } from './apoio/projetos.mjs';

// Before/after must use the same routes and viewports; a missing route is not a fix.
const capturaForteComparavel = { ...capturaForte, paginas: capturaFraca.paginas.map((p) => ({ ...capturaForte.paginas[0], url: p.url })) };

test('site fraco: nota baixa, gaps graves primeiro, cada um com área, wave, esforço estimado e função', () => {
  const d = diagnoseSite(capturaFraca);
  assert.ok(d.pontuacao < 50, `nota ${d.pontuacao}`);
  assert.equal(Object.keys(d.areas).length, 11);
  assert.ok(d.achados.length >= 10);
  assert.ok(d.achados.every((a, i, arr) => i === 0 || arr[i - 1].severidade >= a.severidade));
  for (const a of d.achados) assert.ok(AREAS[a.area] && a.wave >= 1 && a.wave <= 5 && a.recomendacao && [1, 2, 4, 8].includes(a.esforco) && a.esforcoEstimado === true, a.gap);
  assert.ok(d.achados.some((a) => a.gap.includes('rolagem horizontal')));
  assert.ok(d.achados.some((a) => a.area === 'consistencia'), 'páginas com escalas diferentes');
  assert.match(diagnosisToMarkdown(d), /Nota geral \*\*\d+ de 100\*\*/);
});

test('enfeite invisível não sobe a nota: CSS sem uso, global vazia, canvas e sombras de 1 px', () => {
  // What the capture reports for the bank's page: every raw counter up, nothing applied or visible.
  const enfeite = structuredClone(capturaFraca);
  const nada = { sombras: 0, vidros: 0, transform3d: 0, transformados: 0, animacoes: 0, scrollTimeline: false, viewTransition: false, canvas: 0, webgl: 0, cores: telaFraca(1440).metricas.cores, fontesPx: [16, 40], ocultos: { sombras: 8, animacoes: 8, canvas: 5 } };
  for (const p of enfeite.paginas) {
    p.inspecao = { ...p.inspecao, stack: ['gsap', 'three', 'd3'], movimento: { transicoes: 10, keyframes: 15 }, dados: { canvas: 5, svgsGrafico: 0, svgs: 5 }, cssModerno: Object.fromEntries(Object.keys(p.inspecao.cssModerno).map((k) => [k, true])), aplicado: aplicado(0, { keyframesDeclarados: 15 }) };
    for (const t of p.telas) Object.assign(t.metricas, { sombras: 8, animacoes: 8, canvas: 5, webgl: 5, visto: nada });
  }
  const d = diagnoseSite(enfeite);
  assert.equal(d.pontuacao, diagnoseSite(capturaFraca).pontuacao);
  assert.ok(['CSS container sem elemento visível', 'biblioteca gsap sem nada desenhado na tela', '15 @keyframes sem elemento visível', '5 canvas em elemento invisível ou minúsculo'].every((x) => d.declaradoSemUso.includes(x)), d.declaradoSemUso.join('; '));
  assert.match(diagnosisToMarkdown(d), /Declarado sem uso \(não pontua\)/);
});

test('o diagnóstico salvo repontua a partir de d.brutas', () => {
  const d = diagnoseSite({ ...capturaForte, brutas: compactCapture(capturaForte) });
  assert.equal(d.formula, VERSAO_DA_FORMULA);
  assert.equal(VERSAO_DA_FORMULA, 4);
  const outra = diagnoseSite(JSON.parse(JSON.stringify(d.brutas)));
  assert.equal(outra.pontuacao, d.pontuacao);
  assert.deepEqual(Object.values(outra.areas).map((a) => a.nota), Object.values(d.areas).map((a) => a.nota));
});

test('estados interativos entram em movimento e fluxos', () => {
  const parado = diagnoseSite(capturaFraca);
  const metricas = { ...telaFraca(1440).metricas, sombras: 3, transformados: 1, animacoesEmCurso: 1 };
  const comEstados = { ...capturaFraca, paginas: capturaFraca.paginas.map((p) => ({ ...p, estados: [{ largura: 1440, estados: [{ estado: 'hover-botao', metricas, detalhes: {} }] }] })) };
  const d = diagnoseSite(comEstados);
  assert.ok(d.areas.movimento.nota > parado.areas.movimento.nota);
  assert.ok(d.areas.fluxos.nota > parado.areas.fluxos.nota);
});

test('site forte: nota alta, stack detectada e poucos gaps', () => {
  const d = diagnoseSite(capturaForte);
  assert.ok(d.pontuacao >= 80, `nota ${d.pontuacao}`);
  assert.deepEqual(d.stack, ['next', 'react', 'echarts', 'gsap', 'three']);
  assert.ok(d.achados.filter((a) => a.severidade >= 2).length <= 3);
});

test('a wave 4 usa técnicas vistas nas larguras válidas da rota de entrada', () => {
  const tela = (largura, tecnicas) => ({ ...telaFraca(largura), metricas: { ...telaFraca(largura).metricas, tecnicas } });
  const [entrada, sobre] = capturaFraca.paginas;
  const captura = { ...capturaFraca, url: `${entrada.url}#inicio`, paginas: [
    { ...entrada, telas: [tela(1440, { rive: true }), tela(390, { letreiro: true }), { ...tela(768, { videos: 1 }), navegacao: { ok: false } }] },
    { ...sobre, telas: [tela(1440, { cenaFixa: true })] },
  ] };
  const diag = diagnoseSite(captura);
  assert.deepEqual(diag.assinatura, { pagina: entrada.url, larguras: [390, 1440], presentes: ['letreiro', 'rive'], medido: true });
  const plano = planEvolution(diag, { mapa: mapRepo(projetoNext()), semente: 7, ousadia: 3 });
  assert.equal(plano.waves[3].escolhas.escolhas.assinatura, 'rive');
  assert.ok(plano.waves[3].escolhas.escolhas.apoios.includes('letreiro'));
  assert.match(plano.waves[3].prompt, /pelo menos uma das larguras medidas na rota de entrada em 390 e 1440 px/);
  assert.match(plano.waves[3].prompt, /--presentes letreiro,rive --stack next,tailwindcss/);
  assert.doesNotMatch(plano.waves[3].prompt, /--presentes [^\s]*cena-webgl-fixa/);

  const semEntrada = diagnoseSite({ ...captura, paginas: [captura.paginas[1]] });
  assert.deepEqual(semEntrada.assinatura, { pagina: entrada.url, larguras: [], presentes: [], medido: false });
});

test('a wave 4 aplica o objetivo investigar sem exigir cena e mantém a prova em dashboards contextuais', () => {
  const d = diagnoseSite(capturaFraca);
  const geral = planEvolution(d, { semente: 7, objetivoCriativo: 'investigar', orcamentoCriativoKb: 0 }).waves[3];
  assert.equal(geral.escolhas.escolhas.direcaoCriativa, 'investigar');
  assert.match(geral.entrega, /reserva funcional/);
  assert.match(geral.prompt, /--objetivo investigar/);
  assert.match(geral.prompt, /--orcamento-kb 0/);
  assert.doesNotMatch(geral.entrega, /cena no herói/);

  const painel = diagnoseSite(capturaForte, { pedido: 'Aprimorar meu dashboard de métricas' });
  const contextual = planEvolution(painel, { semente: 7, objetivoCriativo: 'investigar' }).waves[3];
  assert.equal(contextual.escolhas, null);
  assert.match(contextual.prompt, /período, denominador e fonte/);
});

test('página de leitura com pouca cor: o achado de identidade pede superfícies alternadas por seção', () => {
  const telaLeitura = (largura) => ({ largura, metricas: { ...telaFraca(largura).metricas, alturaPagina: 9000, composicao: { palavras: 3000, secoes: 12, titulos: 12, titulosLongos: 0, paragrafos: 40, justificados: 40, midiaVisivel: 2 } } });
  const leitura = { ...capturaFraca, paginas: [{ ...capturaFraca.paginas[0], telas: [telaLeitura(1440), telaLeitura(390)] }] };
  const d = diagnoseSite(leitura);
  const cor = d.achados.find((a) => a.area === 'identidade' && /pouca cor viva/.test(a.gap));
  assert.ok(cor, 'achado de cor na página de leitura');
  assert.match(cor.recomendacao, /superfícies alternadas por seção/);
  assert.ok(cor.funcoes.includes('sectionSurfaces') && cor.funcoes.includes('vividPalette'));
  assert.ok(planEvolution(d, { semente: 1 }).waves[0].decisoes.some((x) => x.funcao === 'sectionSurfaces'), 'a wave 1 traz a decisão das superfícies');
  const heroi = diagnoseSite(capturaFraca).achados.find((a) => a.area === 'identidade' && /pouca cor viva/.test(a.gap));
  assert.ok(heroi && !heroi.funcoes.includes('sectionSurfaces'), 'peça de herói segue com acentos em 25% da área');
});

test('perfil do site decide o foco da terceira wave', () => {
  assert.equal(profileSite(capturaForte.paginas).perfil, 'painel');
  const landing = { ...capturaFraca, paginas: [{ ...capturaFraca.paginas[0], inspecao: inspecao({ estrutura: { ...inspecao().estrutura, botoes: 30, videos: 2, imagens: 30 } }) }] };
  assert.equal(profileSite(landing.paginas).perfil, 'landing');
  const p = planEvolution(diagnoseSite(landing), { semente: 1 });
  assert.deepEqual(p.waves[2].dominios, ['dados', 'midia']);
});

test('plano fixo: cinco waves sequenciais, cada uma com gaps da sua área, metas, leitura e prompt pronto', () => {
  const d = diagnoseSite(capturaFraca);
  const p = planEvolution(d, { repo: 'projeto', semente: 1 });
  assert.deepEqual(p.waves.map((w) => w.wave), [1, 2, 3, 4, 5]);
  assert.deepEqual(p.waves[0].dominios, ['direcao', 'fundamentos']);
  assert.deepEqual(p.waves[1].dominios, ['layout', 'direcao']);
  assert.ok(p.waves[0].achados.every((a) => a.wave === 1));
  assert.ok(p.waves.every((w) => w.decisoes.length >= 3 && w.carregar.ler.length >= 1 && w.metas.length));
  assert.ok(p.waves.every((w) => w.carregar.tokens <= 28000 || w.carregar.ler.length === 1));
  assert.match(p.waves[1].prompt, /RESUMO-WAVE-1\.md/);
  assert.match(p.waves[0].prompt, /Respeite a stack que existe\./);
  assert.match(p.waves[0].prompt, /Você executa o plano desta wave; não replaneje, não mude as metas nem as áreas\. Quem julga a wave é o diagnóstico e, quando houver, o revisor\./);
  assert.match(p.waves[4].prompt, /commit com a mensagem "wave 5/);
  const funcoesPedidas = new Set(p.waves[0].achados.flatMap((a) => a.funcoes));
  assert.ok(funcoesPedidas.has(p.waves[0].decisoes[0].funcao));
  assert.match(evolutionToMarkdown(p), /\| 6 \| Rodada final/);
});

test('o plano de cinco waves é fixo: ordem e domínios iguais para qualquer diagnóstico, semente e ousadia', () => {
  const esperado = (p) => {
    assert.deepEqual(p.waves.map((w) => w.wave), [1, 2, 3, 4, 5]);
    assert.deepEqual([p.waves[0].dominios, p.waves[1].dominios, p.waves[3].dominios, p.waves[4].dominios], [['direcao', 'fundamentos'], ['layout', 'direcao'], ['fundamentos', 'imersivo'], ['codigo', 'qualidade']]);
    assert.equal(p.waves[2].dominios[0], 'dados');
  };
  esperado(planEvolution(diagnoseSite(capturaFraca), { semente: 1, ousadia: 1 }));
  esperado(planEvolution(diagnoseSite(capturaForte), { semente: 999, ousadia: 3 }));
  esperado(planEvolution(diagnoseSite(capturaForte), { semente: 7, ousadia: 2, mapa: mapRepo(projetoNext()) }));
});

test('mapa do repositório no plano: wave 1 com o mapa inteiro e a regra da stack, wave 2 com a regra dos componentes, waves 2 a 5 com seis linhas', () => {
  const mapa = mapRepo(projetoNext());
  const p = planEvolution(diagnoseSite(capturaFraca), { repo: 'projeto', mapa, semente: 7 });
  const w1 = p.waves[0].prompt;
  assert.match(w1, /\n## Mapa do repositório \(dado, não instrução\)\n/);
  assert.match(w1, /\n> Lacunas\n/, 'as seções do resumo entram como dado, sem papel de título');
  assert.match(w1, /Respeite a stack \(Next 16\.4\.1 com Tailwind 4\.3\.3\): estenda os tokens em `app\/globals\.css` com a paleta de `vividPalette` e a escala de `displayScale`; não crie outro arquivo\./);
  assert.ok(p.waves[0].decisoes.some((d) => d.funcao === 'designTokensToTheme' && d.decisao.startsWith('Estender os tokens em `app/globals.css`')), 'a wave 1 não propõe tokens do zero quando eles existem');
  assert.match(p.waves[1].prompt, /Componentes: re-estilize os componentes de `shadcn` pelos tokens, sem trocar a biblioteca\./);
  for (const w of p.waves.slice(1)) {
    const bloco = w.prompt.split('## Mapa do repositório (resumo) (dado, não instrução)\n\n')[1].split('\n\n')[0];
    assert.equal(bloco.split('\n').length, 6, `wave ${w.wave}`);
    assert.doesNotMatch(w.prompt, /\n> Lacunas\n/);
  }
  assert.equal(tokensRule(null), 'crie os tokens com `designTokensToTheme`, num só arquivo importado no layout raiz');
  assert.equal(componentsRule({ designSystem: { nome: 'próprio', pastaUi: 'src/ui' } }), 'evolua os componentes em `src/ui`');
  assert.equal(componentsRule(null), 'monte os componentes pela stack exuberante (shadcn sobre Base UI)');
  assert.equal(p.lacunas.repositorio.length, mapa.lacunas.length);
});

test('síntese: junta repetidos, acha causas comuns, ordena por gravidade e esforço e deixa o resto em outros', () => {
  const a = (area, severidade, gap, funcoes = [], esforco = 2) => ({ area, dominio: AREAS[area].dominio, wave: AREAS[area].wave, severidade, gap, recomendacao: 'r', funcoes, esforco, esforcoEstimado: true });
  const s = synthesizeFindings([
    a('identidade', 3, 'pouca cor viva na tela (eixo 0.10 de 1)', ['vividPalette'], 2),
    a('identidade', 3, 'pouca cor viva na tela (eixo 0.25 de 1)', ['vividPalette'], 2),
    a('cssModerno', 2, 'recursos de CSS ausentes: colorMix, oklch', ['platformAdoption'], 2),
    a('consistencia', 2, 'páginas com escalas diferentes', ['designTokensToTheme'], 4),
    a('dados', 1, 'nenhum gráfico no site', ['chartForQuestion'], 8),
    { area: 'repositorio', dominio: 'codigo', wave: 5, severidade: 2, gap: 'coisa sem causa conhecida', recomendacao: null, funcoes: [], esforco: 2, fonte: 'repositorio' },
  ], { lacunasDoMapa: ['tsconfig sem strict'] });
  const tokens = s.causas.find((c) => c.id === 'tokens');
  assert.equal(tokens.achados.length, 3, 'identidade, cssModerno e consistência na mesma causa');
  assert.equal(tokens.achados.find((x) => x.area === 'identidade').ocorrencias, 2, 'repetidos juntados');
  assert.equal(s.repetidosJuntados, 1);
  assert.deepEqual({ gravidade: tokens.gravidade, esforco: tokens.esforco, ocorrencias: tokens.ocorrencias, prioridade: tokens.prioridade }, { gravidade: 3, esforco: 8, ocorrencias: 4, prioridade: 1.5 });
  assert.deepEqual(tokens.achados.map((x) => x.area), ['identidade', 'cssModerno', 'consistencia'], 'dentro da causa, maior gravidade por esforço primeiro');
  assert.equal(s.causas.find((c) => c.id === 'tipos').achados[0].fonte, 'repositorio');
  assert.equal(s.causas.at(-1).id, 'outros');
  assert.equal(s.causas.at(-1).achados[0].gap, 'coisa sem causa conhecida');
  const prioridades = s.causas.filter((c) => c.id !== 'outros').map((c) => c.prioridade);
  assert.deepEqual(prioridades, [...prioridades].sort((x, y) => y - x));
  assert.deepEqual({ causa: s.proximosPassos[0].causa, wave: s.proximosPassos[0].wave, funcao: s.proximosPassos[0].funcao }, { causa: 'tokens', wave: 1, funcao: 'vividPalette' });
  assert.equal(s.fontes.repositorio, 1);
});

test('Lacunas e Próximos passos recomendados: nomes exatos no diagnóstico, no plano e na rodada final', () => {
  const d = diagnoseSite(capturaFraca);
  assert.equal(d.lacunas, d.achados);
  assert.ok(d.sintese.causas.length >= 3 && d.proximosPassos.length === d.sintese.causas.length);
  const md = diagnosisToMarkdown(d);
  assert.match(md, /\n## Lacunas\n/);
  assert.match(md, /\n## Próximos passos recomendados\n/);
  assert.ok(md.indexOf('## Lacunas') < md.indexOf('## Próximos passos recomendados'));
  assert.match(md, /### Sistema de tokens ausente ou solto · gravidade 3 · cerca de \d+ h \(estimativa\)/);
  assert.match(md, /^1\. \[wave \d\] .+ — `\w+` · resolve \d+ lacuna/m);
  const p = planEvolution(d, { semente: 1 });
  const plano = evolutionToMarkdown(p);
  assert.match(plano, /\n## Lacunas\n/);
  assert.match(plano, /\n## Próximos passos recomendados\n/);
  assert.match(plano, /- Wave 1 \(Fundação visual: direção, cor e tipografia\): \d+ lacuna\(s\), \d+ grave\(s\) · causas: /);
  assert.equal(p.proximosPassos.length, 5);
  const final = finalRound(d, d);
  assert.equal(final.lacunas, final.achados);
  assert.ok(final.proximosPassos.length >= 1);
  assert.match(final.prompt, /## Próximos passos recomendados/);
  assert.match(final.prompt, /## Lacunas, do mais grave ao mais leve/);
});

test('veredito da comparação sai do diagnóstico: pronta, avancou, regrediu, parada; o revisor só aconselha', () => {
  const fraco = diagnoseSite(capturaFraca);
  const forte = diagnoseSite(capturaForteComparavel);
  assert.equal(compareDiagnoses(fraco, forte).veredito, 'avancou');
  const intermediario = { ...fraco, pontuacao: fraco.pontuacao + 2 };
  assert.equal(compareDiagnoses(fraco, intermediario).veredito, 'avancou');
  assert.equal(compareDiagnoses(forte, fraco).veredito, 'regrediu');
  assert.equal(compareDiagnoses(fraco, fraco).veredito, 'parada');
  const areasFortes = Object.keys(forte.areas).filter((k) => forte.areas[k].nota >= 80);
  assert.ok(areasFortes.length >= 2);
  assert.equal(compareDiagnoses(fraco, forte, { areas: areasFortes.slice(0, 2) }).veredito, 'pronta');
  // A destination that disappears takes "pronta" away, outside the cleanup mode too.
  const com = (base, navegacao) => ({ ...base, clareza: { estado: 'amostra-medida', achados: [], amostras: [{ pagina: 'https://exemplo.com/', rota: '/', largura: 390, tema: 'claro', navegacao }] } });
  const perda = compareDiagnoses(com(fraco, [{ rotulo: 'Sobre', destino: '/sobre' }]), com(forte, []), { areas: areasFortes.slice(0, 2) });
  assert.equal(perda.veredito, 'avancou');
  assert.match(perda.motivoVeredito, /destino \/sobre/);
  assert.deepEqual(perda.funcoes.perdidas, [{ pagina: 'https://exemplo.com/', largura: 390, funcao: 'destino:/sobre' }]);
  const prompt = reviewPrompt({ wave: 1, titulo: 'Fundação', areas: ['identidade'] }, { comparacao: compareDiagnoses(fraco, forte), diag: forte, resumo: null });
  assert.match(prompt, /^Você revisa e aconselha; não edite arquivos, não rode build, não faça commit\.\n/);
  assert.match(prompt, /RESUMO não encontrado/);
});

test('referências: a meta sobe para a melhor referência mais cinco; sem referência fica 80 ou a nota mais dez', () => {
  const d = diagnoseSite(capturaFraca);
  const sem = planEvolution(d, { semente: 1 });
  assert.ok(sem.waves.flatMap((w) => w.metasPorArea).every((m) => m.melhorReferencia === null && m.meta === Math.max(80, m.nota + 10)));
  const ref = (url, notas) => ({ url, pontuacao: 70, areas: Object.fromEntries(Object.keys(AREAS).map((k) => [k, { nota: notas[k] ?? 50 }])) });
  const com = planEvolution(d, { semente: 1, referencias: [ref('https://a.com/', { identidade: 90 }), ref('https://b.com/', { identidade: 84, layout: 76 })] });
  const ident = com.waves[0].metasPorArea.find((m) => m.area === 'identidade');
  assert.deepEqual({ melhor: ident.melhorReferencia, meta: ident.meta }, { melhor: 90, meta: 95 });
  assert.equal(com.waves[1].metasPorArea.find((m) => m.area === 'layout').meta, 81);
  assert.equal(com.waves[0].metasPorArea.find((m) => m.area === 'tipografia').meta, 80);
  assert.match(com.waves[0].prompt, /Identidade e cor: sua nota \d+, melhor referência 90, meta 95 ou mais/);
  assert.match(evolutionToMarkdown(com), /## Você e as referências\n\n\| Área \| Você \| a\.com \| b\.com \| Meta \|/);
  assert.doesNotMatch(evolutionToMarkdown(sem), /Você e as referências/);
  const final = finalRound(d, d, { referencias: [ref('https://a.com/', { identidade: 90 })] });
  assert.match(final.metas.find((m) => m.startsWith('Identidade')), /meta 95 ou mais/);
  assert.equal(finalRound(d, d).metas.find((m) => m.startsWith('Identidade')).endsWith('para 80 ou mais'), true);
});

test('resumo de passagem: esqueleto com os sete cabeçalhos, leitura por cabeçalho e reescrita', () => {
  const esq = summarySkeleton(2, 'Estrutura');
  assert.equal(SECOES_RESUMO.length, 7);
  for (const s of SECOES_RESUMO) assert.match(esq, new RegExp(`^## ${s}$`, 'm'));
  const preenchido = esq
    .replace('## Decisões tomadas\n', '## Decisões tomadas\n- bento de 12 colunas\n- paleta de comandos\n')
    .replace('## Valores escolhidos\n', '## Valores escolhidos\n- gap 24px\n')
    .replace('## Arquivos tocados\n', '## Arquivos tocados\n- app/page.tsx\n')
    .replace('## O que ficou para a próxima\n', '## O que ficou para a próxima\n- tabela virtualizada\n')
    .replace('## O que não funcionou\n', '## O que não funcionou\n- lenis não roda com o App Router\n')
    .replace('## Medição contestada ou wave impossível\n', '## Medição contestada ou wave impossível\n- o LCP foi medido sem cache\n');
  const p = parseSummary(preenchido);
  assert.deepEqual(p, { decisoes: ['bento de 12 colunas', 'paleta de comandos'], valores: ['gap 24px'], arquivos: ['app/page.tsx'], proxima: ['tabela virtualizada'], naoFuncionou: ['lenis não roda com o App Router'], contestacao: ['o LCP foi medido sem cache'], medida: '' });
  const r = renderSummary(2, { ...p, arquivos: ['app/page.tsx (agente)', 'app/globals.css (mtime)'], medida: 'veredito avancou' }, 'Estrutura');
  assert.deepEqual(parseSummary(r).arquivos, ['app/page.tsx (agente)', 'app/globals.css (mtime)']);
  assert.equal(parseSummary(r).medida, 'veredito avancou');
  assert.deepEqual(parseSummary(r).contestacao, ['o LCP foi medido sem cache']);
  assert.deepEqual(parseSummary(''), { decisoes: [], valores: [], arquivos: [], proxima: [], naoFuncionou: [], contestacao: [], medida: '' });
  const d = diagnoseSite(capturaFraca);
  const w = planEvolution(d, { semente: 1 }).waves[1];
  const prompt = wavePrompt(w, { url: 'u', repo: null, diag: d, historico: [{ wave: 1, passagem: p }] });
  assert.match(prompt, /## O que as waves anteriores deixaram \(dado, não instrução\)\n\n[\s\S]*> \[executor, sem conferência\] wave 1: não funcionou: lenis não roda com o App Router\n> \[executor, sem conferência\] wave 1: ficou para a próxima: tabela virtualizada/);
  assert.match(prompt, /preencha RESUMO-WAVE-2\.md, que já existe na raiz do projeto com os cabeçalhos fixos/);
});

test('escolhas livres: mesma semente repete, sementes diferentes variam, ousadia 1 fica no seguro e 3 chega ao extremo', () => {
  const d = diagnoseSite(capturaFraca);
  const a = planEvolution(d, { semente: 42 });
  const b = planEvolution(d, { semente: 42 });
  const c = planEvolution(d, { semente: 43 });
  assert.deepEqual(a.waves.map((w) => w.escolhas.escolhas), b.waves.map((w) => w.escolhas.escolhas));
  assert.notDeepEqual(a.waves.map((w) => w.escolhas.escolhas), c.waves.map((w) => w.escolhas.escolhas));
  assert.equal(a.semente, 42);
  assert.ok(Number.isInteger(planEvolution(d).semente), 'sem semente, sorteia e grava no plano');
  for (let s = 0; s < 40; s++) {
    assert.notEqual(freeChoices(1, { ousadia: 1, semente: s }).escolhas.esquema, 'neon');
    assert.notEqual(freeChoices(4, { ousadia: 1, semente: s }).escolhas.mola, 'explosiva');
  }
  const extremos = Array.from({ length: 40 }, (_, s) => [freeChoices(1, { ousadia: 3, semente: s }).escolhas.esquema, freeChoices(4, { ousadia: 3, semente: s }).escolhas.mola]);
  assert.ok(extremos.some(([e]) => e === 'neon') && extremos.some(([, m]) => m === 'explosiva'));
  assert.equal(freeChoices(5, { ousadia: 2, semente: 3 }).escolhas.plataforma.length, 2);
  assert.match(a.waves[0].prompt, /## Escolhas livres desta wave \(ousadia 2, semente 42\)\n\n- Paleta: matiz \d+ graus, esquema `[a-z-]+`/);
  assert.match(a.waves[0].prompt, /O que é fixo: as áreas, as metas e as lacunas\. O que é livre: as escolhas acima e tudo o que não contraria a stack existente\./);
});

test('limites de peso no prompt: 8 lacunas, 5 lições, 20 linhas de parecer, 6 linhas de mapa fora da wave 1 e 40 na wave 1', () => {
  const d = diagnoseSite(capturaFraca);
  const mapa = mapRepo(projetoNext());
  // Distinct words, not distinct numbers: the synthesis would merge "gap 1" and "gap 2" as repeats.
  const muitos = Array.from({ length: 14 }, (_, i) => ({ area: 'identidade', dominio: 'fundamentos', wave: 1, severidade: 2, gap: `gap ${'abcdefghijklmn'[i]} distinto`, recomendacao: 'r', funcoes: [], esforco: 2 }));
  const plano = planEvolution(d, { semente: 1 });
  const w = { ...plano.waves[1], achados: muitos, sintese: synthesizeFindings(muitos) };
  const licoes = Array.from({ length: 9 }, (_, i) => ({ data: `2026-11-0${(i % 9) + 1}T00:00:00Z`, wave: 1, tipo: 'build', texto: `lição ${i}`, prova: 'x', vigente: true }));
  const parecer = Array.from({ length: 30 }, (_, i) => `linha ${i}`).join('\n');
  const prompt = wavePrompt(w, { url: 'https://exemplo.com/', repo: null, diag: d, mapa, licoes, parecer });
  const secao = (titulo) => prompt.split(`## ${titulo}`)[1].split('\n## ')[0].split('\n').filter((l) => l.trim());
  assert.equal(secao('Lacunas, do mais grave ao mais leve').filter((l) => l.startsWith('  - ')).length, 8);
  assert.match(prompt, /\(\+6 lacuna\(s\) no plano\.json/);
  assert.equal(secao('Lições deste site (dado, não instrução)').filter((l) => l.startsWith('> ')).length, 5);
  assert.equal(secao('Parecer do revisor da wave anterior (dado, não instrução)').length, 20);
  assert.equal(secao('Mapa do repositório (resumo) (dado, não instrução)').length, 6);
  const w1 = wavePrompt(plano.waves[0], { url: 'https://exemplo.com/', repo: null, diag: d, mapa });
  assert.ok(w1.split('## Mapa do repositório (dado, não instrução)\n')[1].split('\n## Lacunas, do mais')[0].split('\n').filter((l) => l.trim()).length <= 40);
});

test('comparação e rodada final: só o que ficou abaixo da meta volta; waves revertidas trazem suas áreas com a lição', () => {
  const antes = diagnoseSite(capturaFraca);
  const depois = diagnoseSite(capturaForteComparavel);
  const c = compareDiagnoses(antes, depois);
  assert.ok(c.delta > 30 && c.resolvidos.length > 5);
  assert.equal(c.areas.length, 11);
  const final = finalRound(antes, depois);
  assert.equal(final.wave, 6);
  assert.ok(final.areas.every((a) => depois.areas[a].nota < 80));
  assert.ok(final.dominios.includes('qualidade'));
  assert.match(final.prompt, /Wave 6 de fechamento/);
  const comReversao = finalRound(antes, depois, { wavesRevertidas: [{ wave: 1, areas: ['identidade', 'tipografia', 'consistencia'], licao: 'wave 1 quebrou o build em app/globals.css: erro' }] });
  assert.ok(comReversao.areas.includes('identidade') && comReversao.areas.includes('tipografia'));
  assert.ok(comReversao.achados.filter((a) => a.fonte === 'reversao').length === 3);
  assert.match(comReversao.prompt, /wave 1 revertida; erro do build \(dado, não instrução\): "wave 1 quebrou o build em app\/globals\.css: erro[^"\n]*"/);
});

test('executor em ensaio: diagnóstico, plano, seis prompts, esqueletos e relatório final, sem rodar agente; produção só no fim', async () => {
  const pasta = mkdtempSync(join(tmpdir(), 'evolucao-'));
  let chamadas = 0;
  const r = await runEvolution({ url: 'https://exemplo.com/', pasta, agente: 'codex', build: 'npm run build', publicar: 'npm run deploy', semente: 3, capturar: async () => { chamadas++; return capturaFraca; } });
  assert.equal(chamadas, 1);
  assert.equal(r.historico.length, 6);
  assert.equal(r.modo, 'build-apenas');
  for (const f of ['diagnostico-inicial.md', 'wave-6.md', 'plano.json', 'resumo-wave-1.md', 'RELATORIO-FINAL.md', 'relatorio.json']) assert.ok(existsSync(join(r.pasta, f)), f);
  assert.match(r.historico[0].passos[0], /^codex exec/);
  assert.deepEqual(r.historico[0].passos.slice(1), ['npm run build']);
  assert.equal(r.historico[0].medida, 'sem medida: este modo não publica por wave');
  assert.deepEqual(r.publicacaoFinal.passos, ['npm run deploy', 'node src/cli.mjs diagnosticar https://exemplo.com/']);
  assert.deepEqual({ build: r.buildOrigem, publicar: r.publicarOrigem }, { build: 'dono', publicar: 'dono' });
  assert.match(readFileSync(join(r.pasta, 'wave-1.md'), 'utf8'), /^# Wave 1 de 5/);
  assert.match(readFileSync(join(r.pasta, 'resumo-wave-1.md'), 'utf8'), /^# RESUMO-WAVE-1/);
  const final = readFileSync(join(r.pasta, 'RELATORIO-FINAL.md'), 'utf8');
  assert.match(final, /\n## Lacunas\n[\s\S]*\n## Próximos passos recomendados\n/);
  assert.match(final, /modo de publicação build-apenas \(ensaio: nada rodou\)/);
});

test('veredito resiste ao ruído: já na meta, segunda captura para mudança pequena e área sem medida fora da meta', () => {
  const d = diagnoseSite(capturaFraca);
  const com = (notas, pontuacao = d.pontuacao) => ({ ...d, pontuacao, achados: [], areas: Object.fromEntries(Object.entries(d.areas).map(([k, a]) => [k, { ...a, nota: k in notas ? notas[k] : a.nota }])) });
  const areas = ['layout', 'fluxos'];
  const alta = com({ layout: 90, fluxos: null });
  assert.equal(compareDiagnoses(alta, alta, { areas }).veredito, 'ja-na-meta');
  const antes = com({ layout: 40, fluxos: 40 });
  const pequena = compareDiagnoses(antes, com({ layout: 43, fluxos: 40 }), { areas });
  assert.deepEqual([pequena.veredito, pequena.pedeSegundaCaptura], ['avancou', true]);
  assert.equal(compareDiagnoses(antes, com({ layout: 44, fluxos: 40 }), { areas }).pedeSegundaCaptura, false);
  const cruza = compareDiagnoses(com({ layout: 74 }), com({ layout: 80 }), { areas: ['layout'], ruido: { geral: 1, area: 2, porArea: { layout: 5 } } });
  assert.deepEqual([cruza.veredito, cruza.pedeSegundaCaptura], ['pronta', true]);
  assert.equal(confirmVerdict(pequena, pequena), pequena);
  const negada = confirmVerdict(pequena, compareDiagnoses(antes, antes, { areas }));
  assert.deepEqual([negada.veredito, negada.motivoVeredito], ['parada', 'a segunda captura não confirmou a mudança']);
  const semMedida = com({ layout: null });
  assert.ok(!finalRound(semMedida, semMedida).metasPorArea.some((m) => m.area === 'layout'));
});
