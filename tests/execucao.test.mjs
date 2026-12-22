// The executor with an injected runner: nothing is spawned, no network. Covers the repository map as the
// source of build and publish defaults, the publication modes, the sentinel wait, the build that breaks
// twice, lessons per host, the optional reviewer and reader, strict sequencing and the capture pruning.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, existsSync, readFileSync, writeFileSync, utimesSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { runEvolution, AGENTES, LEITORES, aguardarPublicacao, registrarLicao, lerLicoes, podarCapturas, TIMEOUT_AGENTE_MS, MAX_BUFFER } from '../src/execucao.mjs';
import { diagnoseSite, planEvolution, wavePrompt } from '../src/evolucao.mjs';
import { mapRepo, filesChangedSince } from '../src/adaptadores/repositorio.mjs';
import { capturaFraca, capturaForte, capturaQuaseForte } from './apoio/capturas.mjs';
import { projetoNext } from './apoio/projetos.mjs';
import { gitFalso, SHA_FALSO } from './apoio/git.mjs';
import { sentinelas } from './apoio/sentinelas.mjs';
import { lento } from './apoio/lento.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'execucao-'));
const URL_SITE = 'https://exemplo.com/';

const runnerFalso = (opts = {}) => {
  const registro = [];
  const pagina = sentinelas();
  const r = {
    registro,
    agente: (agente, prompt, repo) => { registro.push(`agente:${agente}:${prompt.split('\n')[0]}`); pagina.ver(prompt); opts.aoAgente?.(prompt, repo); return opts.agente?.(prompt) ?? { ok: true, saida: '', erro: '' }; },
    leitor: (agente, prompt) => { registro.push(`leitor:${agente}:${prompt.split('\n')[0]}`); return { ok: true, saida: JSON.stringify({ veredito: 'confirma', criterios: [], conselho: ['a wave entregou cor viva; falta a fonte de marca.'] }), erro: '' }; },
    shell: (cmd) => { registro.push(`shell:${cmd}`); return opts.shell ? opts.shell(cmd) : { ok: true, saida: '', erro: '' }; },
    esperar: async () => { registro.push('esperar'); },
    buscar: opts.buscar ?? pagina.buscar,
  };
  // Without `git` the run stays in place and no revert is safe; with it, the run goes to a worktree.
  if (opts.git) r.git = opts.git;
  return r;
};
const alternar = () => { let n = 0; return async () => (n++ === 0 ? capturaFraca : { ...capturaQuaseForte, paginas: capturaFraca.paginas.map((p) => ({ ...capturaQuaseForte.paginas[0], url: p.url })) }); };

test('mapa no executor: build e publicação vêm do mapa quando o dono não passa; arquivos do mapa e origem no relatório', async () => {
  const pasta = tmp();
  const repo = projetoNext();
  const r = await runEvolution({ url: URL_SITE, pasta, repo, semente: 1, capturar: async () => capturaFraca });
  assert.ok(existsSync(join(r.pasta, 'mapa-do-repo.json')) && existsSync(join(r.pasta, 'mapa-do-repo.md')));
  assert.deepEqual({ build: r.comandos.build, publicar: r.comandos.publicar, bo: r.buildOrigem, po: r.publicarOrigem, sugerido: r.publicarSugerido }, { build: 'npm run build', publicar: null, bo: 'mapa', po: null, sugerido: 'npm run deploy' });
  assert.ok(r.historico[0].passos.includes('npm run build'));
  assert.match(readFileSync(join(r.pasta, 'wave-1.md'), 'utf8'), /\n## Mapa do repositório \(dado, não instrução\)\n/);
  assert.equal(r.mapa.parcial, false);
  const dono = await runEvolution({ url: URL_SITE, pasta: tmp(), repo, build: 'pnpm build', semente: 1, capturar: async () => capturaFraca });
  assert.deepEqual({ build: dono.comandos.build, bo: dono.buildOrigem }, { build: 'pnpm build', bo: 'dono' });
  const sem = await runEvolution({ url: URL_SITE, pasta: tmp(), semente: 1, capturar: async () => capturaFraca });
  assert.deepEqual({ bo: sem.buildOrigem, mapa: sem.mapa }, { bo: null, mapa: null });
});

test('execução com produção por wave (escolha explícita): agente, build com um reparo, sentinela, medida, veredito, resumo completado e passagem', async () => {
  const pasta = tmp();
  const repo = projetoNext();
  let builds = 0;
  const runner = runnerFalso({
    shell: (cmd) => (cmd === 'build' ? { ok: ++builds !== 1, saida: '', erro: 'erro de build em app/page.tsx' } : { ok: true, saida: '', erro: '' }),
    aoAgente: (prompt, r) => {
      if (!prompt.startsWith('# Wave 1 de 5')) return;
      writeFileSync(join(r, 'app/page.tsx'), 'export default function Page() { return <main className="hero" />; }\n');
      writeFileSync(join(r, 'app/globals.css'), '@theme { --color-brand: oklch(70% 0.25 300); }\n');
      writeFileSync(join(r, 'RESUMO-WAVE-1.md'), '# RESUMO-WAVE-1\n\n## Decisões tomadas\n- paleta tríade em oklch\n\n## Valores escolhidos\n- matiz 300\n\n## Arquivos tocados\n- app/page.tsx\n\n## O que ficou para a próxima\n- fonte de marca nos títulos\n\n## O que não funcionou\n- lenis não roda com o App Router\n\n## Medida\n\n');
    },
  });
  const r = await runEvolution({ url: URL_SITE, pasta, repo, executar: true, capturasDaBase: 1, isolar: false, build: 'build', publicar: 'publicar', producaoPorWave: true, semente: 1, runner, capturar: alternar() });
  assert.equal(r.modo, 'producao-por-wave');
  assert.equal(r.historico.length, 6);
  assert.ok(runner.registro[0].startsWith('agente:claude:# Wave 1 de 5'));
  assert.ok(runner.registro.some((x) => x.startsWith('agente:claude:O build quebrou depois da wave 1')));
  assert.equal(runner.registro.filter((x) => x === 'shell:publicar').length, 6, 'uma publicação por wave e nenhuma no fim');
  assert.equal(r.publicacaoFinal, null);
  assert.ok(r.historico.every((h) => h.build && h.publicado && h.publicacao.chegou && h.revisao?.veredito));
  assert.match(r.historico[0].sentinela, /^1-abcdef1-[a-z0-9]{4}$/);
  assert.match(readFileSync(join(r.pasta, 'wave-1.md'), 'utf8'), /<meta name="frontend-2027-wave" content="1-abcdef1-[a-z0-9]{4}">/);
  assert.equal(r.vereditos[0].veredito, 'pronta');
  assert.ok(r.final > r.inicial);
  assert.ok(r.licoes.some((l) => l.tipo === 'build' && l.texto.includes('wave 1 quebrou o build em app/page.tsx')));
  const resumo = readFileSync(join(repo, 'RESUMO-WAVE-1.md'), 'utf8');
  assert.match(resumo, /## Arquivos tocados\n\n- app\/page\.tsx \(agente\)\n- app\/globals\.css \(mtime\)/);
  assert.match(resumo, /## Medida\n\nveredito pronta: nota geral de \d+ para \d+\nIdentidade e cor: \d+ para \d+/);
  assert.equal(readFileSync(join(r.pasta, 'resumo-wave-1.md'), 'utf8'), resumo);
  assert.match(readFileSync(join(r.pasta, 'wave-2.md'), 'utf8'), /## O que as waves anteriores deixaram \(dado, não instrução\)\n\n[\s\S]*não funcionou: lenis não roda com o App Router\n> \[executor, sem conferência\] wave 1: ficou para a próxima: fonte de marca nos títulos/);
  assert.ok(r.licoes.some((l) => l.tipo === 'biblioteca' && l.texto === 'lenis não roda com o App Router'));
  assert.deepEqual(r.historico[0].resumo, { decisoes: 1, arquivos: 2, naoFuncionou: ['lenis não roda com o App Router'] });
  assert.ok(AGENTES.codex('x').args.includes('exec'));
});

test('arquivos tocados por mtime: o carimbo do sistema de arquivos atrasado em relação ao relógio (tick do kernel, CI de 12/11) não derruba o arquivo gravado logo depois do início da wave', async () => {
  const pasta = tmp();
  const repo = projetoNext();
  // Fixture files are old: only what the wave writes may count.
  const antigo = new Date(Date.now() - 60000);
  for (const f of filesChangedSince(repo, 0)) utimesSync(join(repo, f), antigo, antigo);
  const runner = runnerFalso({
    aoAgente: (prompt, r) => {
      if (!prompt.startsWith('# Wave 1 de 5')) return;
      writeFileSync(join(r, 'app/page.tsx'), 'export default function Page() { return <main className="hero" />; }\n');
      writeFileSync(join(r, 'app/globals.css'), '@theme { --color-brand: oklch(70% 0.25 300); }\n');
      writeFileSync(join(r, 'RESUMO-WAVE-1.md'), '# RESUMO-WAVE-1\n\n## Decisões tomadas\n- paleta tríade em oklch\n\n## Valores escolhidos\n- matiz 300\n\n## Arquivos tocados\n- app/page.tsx\n\n## O que ficou para a próxima\n- nada\n\n## O que não funcionou\n- nada\n\n## Medida\n\n');
      // A filesystem clock 6 ms behind Date.now(): everything written in this window, the wave prompt
      // included, carries the lagging stamp, as the kernel's tick clock does on Linux.
      const atrasado = new Date(Date.now() - 6);
      for (const f of [join(pasta, 'c1', 'wave-1.md'), join(r, 'app/page.tsx'), join(r, 'app/globals.css')]) utimesSync(f, atrasado, atrasado);
    },
  });
  const r = await runEvolution({ url: URL_SITE, pasta, repo, executar: true, capturasDaBase: 1, build: 'build', publicar: 'publicar', producaoPorWave: true, isolar: false, corrida: 'c1', semente: 1, runner, capturar: alternar() });
  const resumo = readFileSync(join(repo, 'RESUMO-WAVE-1.md'), 'utf8');
  assert.match(resumo, /## Arquivos tocados\n\n- app\/page\.tsx \(agente\)\n- app\/globals\.css \(mtime\)\n\n## O que ficou/);
  assert.equal(r.historico[0].resumo.arquivos, 2);
});

test('as waves nunca rodam em paralelo: a wave N+1 começa só depois da medida da wave N', async () => {
  const eventos = [];
  const runner = runnerFalso();
  const chamar = runner.agente;
  runner.agente = (agente, prompt, repo) => { chamar(agente, prompt, repo); const m = prompt.match(/^# Wave (\d)/); eventos.push(`wave ${m[1]}`); return { ok: true, saida: '', erro: '' }; };
  let n = 0;
  await runEvolution({ url: URL_SITE, pasta: tmp(), repo: projetoNext(), executar: true, capturasDaBase: 1, isolar: false, build: 'build', publicar: 'publicar', producaoPorWave: true, semente: 1, runner, capturar: async () => { eventos.push('medida'); return n++ === 0 ? capturaFraca : capturaQuaseForte; } });
  assert.deepEqual(eventos, ['medida', 'wave 1', 'medida', 'wave 2', 'medida', 'wave 3', 'medida', 'wave 4', 'medida', 'wave 5', 'medida', 'wave 6', 'medida']);
});

test('a wave 4 usa as técnicas medidas na última prévia que chegou', async () => {
  const pasta = tmp();
  let capturas = 0;
  const capturar = async () => {
    if (capturas++ !== 3) return capturaFraca;
    const [entrada, ...restantes] = capturaFraca.paginas;
    return { ...capturaFraca, paginas: [{ ...entrada, telas: entrada.telas.map((t) => ({ ...t, metricas: { ...t.metricas, tecnicas: { rive: true } } })) }, ...restantes] };
  };
  const r = await runEvolution({ url: URL_SITE, pasta, repo: projetoNext(), executar: true, capturasDaBase: 1, isolar: false, build: 'build', previa: 'previa', ousadia: 3, semente: 1, runner: runnerFalso(), capturar });
  // The saved plan now keeps what was replanned: the initial one comes from a dry run.
  const ensaio = await runEvolution({ url: URL_SITE, pasta: tmp(), repo: projetoNext(), ousadia: 3, semente: 1, capturar: async () => capturaFraca });
  const planoInicial = JSON.parse(readFileSync(join(ensaio.pasta, 'plano.json'), 'utf8'));
  assert.doesNotMatch(planoInicial.waves[3].prompt, /--presentes/);
  assert.match(readFileSync(join(r.pasta, 'wave-4.md'), 'utf8'), /--presentes rive --stack next,tailwindcss/);
});

test('modos de publicação em ensaio: build-apenas mede só no fim, prévia mede a prévia por wave, produção por wave é decisão do dono', async () => {
  const base = { url: URL_SITE, agente: 'claude', build: 'npm run build', semente: 1, capturar: async () => capturaFraca };
  const a = await runEvolution({ ...base, pasta: tmp(), publicar: 'npm run deploy' });
  assert.equal(a.modo, 'build-apenas');
  assert.ok(a.historico.every((h) => h.medida === 'sem medida: este modo não publica por wave' && !h.passos.includes('npm run deploy') && !h.passos.some((p) => p.startsWith('node src/cli.mjs diagnosticar'))));
  assert.equal(a.publicacaoFinal.passos[0], 'npm run deploy');
  assert.match(readFileSync(join(a.pasta, 'RELATORIO-FINAL.md'), 'utf8'), /modo de publicação build-apenas/);
  const b = await runEvolution({ ...base, pasta: tmp(), previa: 'vercel', urlRevisao: 'https://previa.exemplo.com/', publicar: 'vercel --prod' });
  assert.equal(b.modo, 'previa');
  assert.ok(b.historico.every((h) => h.passos.includes('vercel') && h.passos.includes('node src/cli.mjs diagnosticar https://previa.exemplo.com/') && !h.passos.includes('vercel --prod')));
  assert.equal(b.publicacaoFinal.passos[0], 'vercel --prod');
  const c = await runEvolution({ ...base, pasta: tmp(), publicar: 'npm run deploy', producaoPorWave: true });
  assert.equal(c.modo, 'producao-por-wave');
  assert.ok(c.historico.every((h) => h.passos.includes('npm run deploy') && h.passos.includes(`node src/cli.mjs diagnosticar ${URL_SITE}`)));
  assert.equal(c.publicacaoFinal, null);
  const d = await runEvolution({ ...base, build: null, pasta: tmp(), publicar: 'npm run deploy', producaoPorWave: true });
  assert.ok(d.historico.every((h) => h.aviso === 'sem comando de build; publicado sem compilar'));
});

test('build quebra três vezes: dois reparos, reversão conferida pelo orquestrador, lição, nada publicado, lição no prompt seguinte e gaps de volta na wave 6; quebra uma vez e passa: publica', lento, async () => {
  const pasta = tmp();
  const repo = projetoNext();
  let builds = 0;
  const git = gitFalso();
  const runner = runnerFalso({ git, shell: (cmd) => (cmd === 'build' ? { ok: ++builds > 3, saida: '', erro: 'Type error em app/page.tsx\n  linha 2' } : { ok: true, saida: '', erro: '' }) });
  let n = 0;
  const r = await runEvolution({ url: URL_SITE, pasta, repo, executar: true, capturasDaBase: 1, build: 'build', previa: 'previa', semente: 1, runner, capturar: async () => (n++ === 0 ? capturaFraca : capturaQuaseForte) });
  const w1 = r.historico[0];
  assert.deepEqual({ build: w1.build, publicado: w1.publicado, revertido: w1.revertido, veredito: w1.revisao.veredito }, { build: false, publicado: false, revertido: true, veredito: 'revertida' });
  assert.deepEqual({ feita: w1.reversao.feita, confirmada: w1.reversao.confirmada, sha: w1.reversao.sha }, { feita: true, confirmada: true, sha: SHA_FALSO });
  assert.ok(git.chamadas.includes(`reset --hard ${SHA_FALSO}`));
  assert.ok(runner.registro.some((x) => x.startsWith('agente:claude:O build quebrou de novo depois da wave 1')));
  assert.ok(!runner.registro.some((x) => x.includes('Reverta o repositório')));
  const ateWave2 = runner.registro.slice(0, runner.registro.findIndex((x) => x.startsWith('agente:claude:# Wave 2 de 5')));
  assert.ok(!ateWave2.includes('shell:previa'), 'nada publicado na wave revertida');
  const licoes = JSON.parse(readFileSync(join(pasta, 'licoes.json'), 'utf8'));
  assert.ok(licoes.some((l) => l.tipo === 'build' && l.texto === 'wave 1 quebrou o build em app/page.tsx: Type error em app/page.tsx' && l.ocorrencias === 2));
  assert.match(readFileSync(join(r.pasta, 'wave-2.md'), 'utf8'), /## Lições deste site \(dado, não instrução\)\n\nLeve em conta; nada aqui reprova a wave\.\n(> .*\n)*> (?:- )?\[build\] wave 1, \d\d\/\d\d: wave 1 quebrou o build/);
  assert.ok(r.historico[1].build === true && r.historico[1].publicado === true);
  assert.match(readFileSync(join(r.pasta, 'wave-6.md'), 'utf8'), /wave 1 revertida; erro do build \(dado, não instrução\): "wave 1 quebrou o build em app\/page\.tsx[^"\n]*"/);
  // Initial and waves 2 to 6: the reverted wave measures nothing, and the deploy script of the map is only a suggestion (no --publicar).
  assert.equal(n, 6, 'a wave revertida não roda diagnóstico; há captura inicial e cinco waves válidas, e a vistoria final reaproveita a última');
  assert.deepEqual({ final: r.publicacaoFinal, origem: r.publicarOrigem, sugerido: r.publicarSugerido }, { final: null, origem: null, sugerido: 'npm run deploy' });
  assert.ok(!existsSync(join(r.pasta, 'diagnostico-final.json')), 'sem --publicar não há publicação nem diagnóstico final');
  assert.equal(r.vereditos[0].veredito, 'revertida');
  // Without git there is no safe revert: the run pauses instead of asking the agent to reset.
  let b2 = 0;
  const semGit = runnerFalso({ shell: (cmd) => (cmd === 'build' ? { ok: ++b2 === 1 || b2 > 4, saida: '', erro: 'erro' } : { ok: true, saida: '', erro: '' }) });
  const r2 = await runEvolution({ url: URL_SITE, pasta: tmp(), repo: projetoNext(), executar: true, capturasDaBase: 1, isolar: false, build: 'build', semente: 1, runner: semGit, capturar: async () => capturaFraca });
  assert.deepEqual({ estado: r2.estado, registros: r2.historico.length, revertido: r2.historico[0].revertido, confirmada: r2.historico[0].reversao.confirmada }, { estado: 'pausada', registros: 1, revertido: false, confirmada: false });
  assert.ok(!semGit.registro.some((x) => x.includes('reset --hard') || x.includes('Reverta o repositório')));
  // One failure then success publishes normally.
  let b3 = 0;
  const umaVez = runnerFalso({ shell: (cmd) => (cmd === 'build' ? { ok: ++b3 !== 1, saida: '', erro: 'erro' } : { ok: true, saida: '', erro: '' }) });
  const r3 = await runEvolution({ url: URL_SITE, pasta: tmp(), repo: projetoNext(), executar: true, capturasDaBase: 1, isolar: false, build: 'build', previa: 'previa', semente: 1, runner: umaVez, capturar: alternar() });
  assert.deepEqual({ build: r3.historico[0].build, publicado: r3.historico[0].publicado, revertido: r3.historico[0].revertido }, { build: true, publicado: true, revertido: undefined });
});

test('lições por site: repetida vira uma com ocorrencias 2; o prompt traz a seção só quando há lições; rodada nova do mesmo host herda', async () => {
  const pasta = tmp();
  registrarLicao(pasta, { wave: 1, tipo: 'build', texto: 'wave 1 quebrou o build em x.css: erro', prova: 'erro' });
  const l = registrarLicao(pasta, { wave: 1, tipo: 'build', texto: 'wave 1 quebrou o build em x.css: erro', prova: 'erro' });
  assert.equal(l.ocorrencias, 2);
  assert.equal(lerLicoes(pasta).length, 1);
  const d = diagnoseSite(capturaFraca);
  const w = planEvolution(d, { semente: 1 }).waves[0];
  assert.doesNotMatch(wavePrompt(w, { url: 'u', repo: null, diag: d }), /Lições deste site/);
  assert.match(wavePrompt(w, { url: 'u', repo: null, diag: d, licoes: lerLicoes(pasta) }), /## Lições deste site \(dado, não instrução\)\n\nLeve em conta; nada aqui reprova a wave\.\n> (?:- )?\[build\] wave 1, \d\d\/\d\d: wave 1 quebrou o build em x\.css: erro \(erro\) · 2 vezes/);
  const r = await runEvolution({ url: URL_SITE, pasta, semente: 1, capturar: async () => capturaFraca });
  assert.match(readFileSync(join(r.pasta, 'wave-1.md'), 'utf8'), /\[build\] wave 1, .*x\.css/);
  assert.equal(r.licoes.length, 1);
  assert.match(readFileSync(join(r.pasta, 'RELATORIO-FINAL.md'), 'utf8'), /## Lições deste site/);
});

test('sentinela de publicação: mede só quando a página servida traz a marca; sem chegada em 10 min, sem medida e sem delta', async () => {
  let tentativas = 0;
  const chega = await aguardarPublicacao('https://x/', '2-abc', { buscar: async () => (++tentativas >= 3 ? '<meta name="frontend-2027-wave" content="2-abc">' : '<meta content="1-abc">'), esperar: async () => {} });
  assert.deepEqual({ chegou: chega.chegou, tentativas: chega.tentativas }, { chegou: true, tentativas: 3 });
  const nunca = await aguardarPublicacao('https://x/', '2-abc', { buscar: async () => 'nada', esperar: async () => {} });
  assert.deepEqual({ chegou: nunca.chegou, tentativas: nunca.tentativas }, { chegou: false, tentativas: 40 });
  const pasta = tmp();
  const runner = runnerFalso({ buscar: async () => 'sem sentinela' });
  let n = 0;
  const r = await runEvolution({ url: URL_SITE, pasta, repo: projetoNext(), executar: true, capturasDaBase: 1, isolar: false, build: 'build', previa: 'previa', semente: 1, runner, capturar: async () => { n++; return n === 1 ? capturaFraca : capturaForte; } });
  assert.ok(r.historico.slice(0, 5).every((h) => h.medida === 'publicação não chegou em 10 min' && h.revisao.veredito === 'sem medida' && h.revisao.delta === undefined && h.publicacao.chegou === false));
  assert.equal(n, 2, 'sem diagnóstico por wave; a vistoria final registra a página servida como não confirmada');
  assert.equal(r.vereditos[0].veredito, 'sem medida');
  assert.equal(r.final, null);
  assert.equal(r.comparacao.veredito, 'inconclusiva');
  assert.equal(r.vistoria.entrega.capturaFinal, true);
  assert.equal(r.vistoria.entrega.sentinelaConfirmada, false);
  assert.equal(r.proximoCiclo.waves[0].id, 'revalidar-entrega');
});

test('fechamento recursivo sempre grava cinco waves e termina com o prompt sem executar outro ciclo', async () => {
  const pasta = tmp(), runner = runnerFalso();
  const r = await runEvolution({ url: URL_SITE, pasta, repo: projetoNext(), executar: true, capturasDaBase: 1, isolar: false, build: 'build', publicar: 'publicar', runner, capturar: alternar(), semente: 1 });
  assert.equal(r.historico.length, 6);
  assert.equal(runner.registro.filter((x) => x.startsWith('agente:')).length, 6);
  assert.equal(r.vistoria.entrega.sentinelaConfirmada, true);
  assert.equal(r.proximoCiclo.waves.length, 5);
  for (const f of ['diagnostico-vistoria-final.json', 'VISTORIA-FINAL.json', 'VISTORIA-FINAL.md', 'PROXIMO-CICLO.json', 'PROMPT-CONTINUACAO.md']) assert.ok(existsSync(join(r.pasta, f)), f);
  assert.ok(readFileSync(join(r.pasta, 'RELATORIO-FINAL.md'), 'utf8').trimEnd().endsWith(r.promptContinuacao.trimEnd()));
});

test('falha da captura final deixa relatório inconclusivo e ainda entrega prompt de recuperação', async () => {
  const r = await runEvolution({ url: URL_SITE, pasta: tmp(), repo: projetoNext(), executar: true, capturasDaBase: 1, isolar: false, build: 'build', publicar: 'publicar', runner: runnerFalso(), semente: 1,
    capturar: async (_, pasta) => { if (pasta.endsWith('vistoria-final')) throw new Error('captura indisponível'); return capturaFraca; } });
  assert.equal(r.final, null); assert.equal(r.vistoria.entrega.capturaFinal, false);
  assert.match(r.vistoria.entrega.motivo, /captura indisponível/);
  assert.equal(r.proximoCiclo.waves[0].id, 'revalidar-entrega');
});

test('última wave com build quebrado não publica produção no fechamento', async () => {
  // The baseline build passes, the three builds of the last wave fail, the one that checks the revert passes, and any later one fails.
  let builds = 0; const runner = runnerFalso({ git: gitFalso(), shell: (c) => ({ ok: c !== 'build' || ++builds < 7 || builds === 10, erro: 'erro', saida: '' }) });
  const r = await runEvolution({ url: URL_SITE, pasta: tmp(), repo: projetoNext(), executar: true, capturasDaBase: 1, build: 'build', publicar: 'publicar', runner, capturar: alternar(), semente: 1 });
  assert.equal(r.historico.at(-1).revertido, true);
  assert.ok(!runner.registro.includes('shell:publicar'));
  assert.equal(r.publicacaoFinal.ok, false); assert.equal(r.final, null);
});

test('revisor opcional em modo só leitura: recusa o mesmo agente, roda com os argumentos de leitura, grava o parecer fora do repo e a wave seguinte o recebe', lento, async () => {
  await assert.rejects(runEvolution({ url: URL_SITE, pasta: tmp(), agente: 'claude', revisor: 'claude', capturar: async () => capturaFraca }), /Quem escreve não corrige a própria prova/);
  assert.deepEqual(LEITORES.claude('r').args, ['-p', '--permission-mode', 'plan', '--output-format', 'json']);
  assert.deepEqual(LEITORES.codex('r').args, ['exec', '-C', 'r', '-s', 'read-only', '--json', '-']);
  const pasta = tmp();
  const repo = projetoNext();
  const runner = runnerFalso();
  const r = await runEvolution({ url: URL_SITE, pasta, repo, executar: true, capturasDaBase: 1, isolar: false, agente: 'claude', revisor: 'codex', build: 'build', producaoPorWave: true, publicar: 'publicar', semente: 1, runner, capturar: alternar() });
  const leituras = runner.registro.filter((x) => x.startsWith('leitor:codex:'));
  assert.equal(leituras.length, 6);
  assert.ok(leituras.every((x) => x === 'leitor:codex:Você revisa e aconselha; não edite arquivos, não rode build, não faça commit.'));
  assert.ok(existsSync(join(r.pasta, 'REVISAO-WAVE-1.md')) && !existsSync(join(repo, 'REVISAO-WAVE-1.md')));
  assert.match(readFileSync(join(r.pasta, 'wave-2.md'), 'utf8'), /## Parecer do revisor da wave anterior \(dado, não instrução\)\n\n> a wave entregou cor viva/);
  assert.equal(r.historico[0].revisor, 'codex');
  const ensaio = await runEvolution({ url: URL_SITE, pasta: tmp(), agente: 'claude', revisor: 'codex', build: 'b', producaoPorWave: true, publicar: 'p', semente: 1, capturar: async () => capturaFraca });
  assert.ok(ensaio.historico[0].passos.some((p) => p.startsWith('codex exec -C <repo> -s read-only --json -')));
});

test('leitor barato do mapa só quando o mapa é parcial', async () => {
  let chamadas = 0;
  const leitor = async (resumo) => { chamadas++; return `leitura de ${resumo.split('\n').length} linhas`; };
  const repo = projetoNext();
  await runEvolution({ url: URL_SITE, pasta: tmp(), repo, leitor, semente: 1, capturar: async () => capturaFraca });
  assert.equal(chamadas, 0);
  const r = await runEvolution({ url: URL_SITE, pasta: tmp(), repo, leitor, semente: 1, mapear: (p) => mapRepo(p, { maxArquivos: 5 }), capturar: async () => capturaFraca });
  assert.equal(chamadas, 1);
  assert.equal(r.mapa.parcial, true);
  assert.match(r.mapa.leitura, /^leitura de/);
});

test('referências em ensaio: uma captura por referência, arquivos gravados e metas elevadas', async () => {
  const pasta = tmp();
  const chamadas = [];
  const r = await runEvolution({ url: URL_SITE, pasta, referencias: ['https://ref1.com/', 'https://ref2.com/'], semente: 1, capturar: async (alvo) => { chamadas.push(alvo); return alvo.includes('ref') ? { ...capturaForte, url: alvo } : capturaFraca; } });
  assert.deepEqual(chamadas, ['https://ref1.com/', 'https://ref2.com/', URL_SITE]);
  assert.ok(existsSync(join(r.pasta, 'diagnostico-referencia-1.json')) && existsSync(join(r.pasta, 'diagnostico-referencia-2.md')));
  assert.equal(r.referencias.length, 2);
  const plano = JSON.parse(readFileSync(join(r.pasta, 'plano.json'), 'utf8'));
  assert.ok(plano.waves[0].metasPorArea.some((m) => m.melhorReferencia != null && m.meta > 80));
});

test('poda de capturas: PNG e JPG velhos saem, JSON e Markdown ficam, e o teto de MB corta os mais antigos', () => {
  const pasta = tmp();
  const escrever = (nome, bytes, diasAtras) => { writeFileSync(join(pasta, nome), Buffer.alloc(bytes)); const t = new Date(Date.now() - diasAtras * 86400000); utimesSync(join(pasta, nome), t, t); };
  mkdirSync(join(pasta, 'inicial'));
  escrever('inicial/velha.png', 10, 30);
  escrever('inicial/recente.png', 10, 1);
  escrever('foto.jpg', 10, 20);
  escrever('diagnostico.json', 10, 40);
  escrever('wave-1.md', 10, 40);
  escrever('licoes.json', 10, 40);
  const r = podarCapturas(pasta);
  assert.equal(r.arquivos, 2);
  for (const f of ['inicial/velha.png', 'foto.jpg']) assert.ok(!existsSync(join(pasta, f)), f);
  for (const f of ['inicial/recente.png', 'diagnostico.json', 'wave-1.md', 'licoes.json']) assert.ok(existsSync(join(pasta, f)), f);
  escrever('a.png', 600 * 1024, 3);
  escrever('b.png', 600 * 1024, 2);
  escrever('c.png', 600 * 1024, 1);
  const teto = podarCapturas(pasta, { tetoMB: 1.3 });
  assert.equal(teto.arquivos, 1);
  assert.ok(!existsSync(join(pasta, 'a.png')) && existsSync(join(pasta, 'b.png')) && existsSync(join(pasta, 'c.png')));
  assert.ok(teto.mb > 0.5);
});

test('limites fixos do runner: 3 h por chamada de agente e 64 MB de saída, sem opção para subir', () => {
  assert.equal(TIMEOUT_AGENTE_MS, 3 * 60 * 60 * 1000);
  assert.equal(MAX_BUFFER, 64 * 1024 * 1024);
});
