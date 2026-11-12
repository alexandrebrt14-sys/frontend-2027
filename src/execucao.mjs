// Runs the evolution of a site: diagnosis, five waves and the final round. Each wave goes to a coding
// agent (Claude Code or Codex) in the target repository, then build and publish (the command the owner
// passes), then a new diagnosis of the live URL and the before/after comparison. Without `executar`
// it only writes the prompts and prints the commands. The runner is injected so tests never spawn.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { diagnoseSite, planEvolution, compareDiagnoses, finalRound, diagnosisToMarkdown } from './evolucao.mjs';

export const AGENTES = {
  claude: (repo) => ({ comando: 'claude', args: ['-p', '--permission-mode', 'acceptEdits'], cwd: repo }),
  codex: (repo) => ({ comando: 'codex', args: ['exec', '-C', repo, '-s', 'workspace-write', '-'], cwd: repo }),
};

// Default runner: the prompt goes through stdin, so long prompts never hit the argument limit.
export const runnerPadrao = {
  agente(agente, prompt, repo) {
    const c = AGENTES[agente](repo);
    const r = spawnSync(c.comando, c.args, { cwd: c.cwd, input: prompt, encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 64 * 1024 * 1024, timeout: 3 * 60 * 60 * 1000 });
    return { ok: r.status === 0, saida: (r.stdout ?? '').slice(-4000), erro: (r.stderr ?? '').slice(-2000) };
  },
  shell(comando, repo) {
    const r = spawnSync(comando, { cwd: repo, shell: true, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 60 * 60 * 1000 });
    return { ok: r.status === 0, saida: (r.stdout ?? '').slice(-3000), erro: (r.stderr ?? '').slice(-2000) };
  },
  esperar: (s) => new Promise((ok) => setTimeout(ok, s * 1000)),
};

export async function runEvolution({
  url,
  urlRevisao = url,
  repo = null,
  agente = 'claude',
  build = null,
  publicar = null,
  aguardar = 60,
  executar = false,
  pasta = join('saida', 'evolucao', new URL(url).hostname),
  capturar,
  runner = runnerPadrao,
  log = () => {},
}) {
  if (!AGENTES[agente]) throw new Error(`Agente desconhecido: ${agente} (use claude ou codex)`);
  if (executar && !repo) throw new Error('Para executar, informe --repo com a pasta do código do site.');
  mkdirSync(pasta, { recursive: true });
  const diagnosticar = async (alvo, rotulo) => {
    log(`Diagnosticando ${alvo} (${rotulo})`);
    const d = diagnoseSite(await capturar(alvo, join(pasta, rotulo)));
    writeFileSync(join(pasta, `diagnostico-${rotulo}.json`), JSON.stringify(d, null, 2));
    writeFileSync(join(pasta, `diagnostico-${rotulo}.md`), diagnosisToMarkdown(d));
    return d;
  };

  const inicial = await diagnosticar(url, 'inicial');
  const plano = planEvolution(inicial, { repo });
  writeFileSync(join(pasta, 'plano.json'), JSON.stringify(plano, null, 2));
  const historico = [];
  let atual = inicial;

  const rodar = async (w) => {
    const arquivo = join(pasta, `wave-${w.wave}.md`);
    writeFileSync(arquivo, w.prompt);
    const registro = { wave: w.wave, titulo: w.titulo, prompt: arquivo, passos: [] };
    if (!executar) {
      registro.passos.push(`${AGENTES[agente](repo ?? '<repo>').comando} ${AGENTES[agente](repo ?? '<repo>').args.join(' ')} < ${arquivo}`);
      if (build) registro.passos.push(build);
      if (publicar) registro.passos.push(publicar);
      registro.passos.push(`node src/cli.mjs diagnosticar ${urlRevisao}`);
      historico.push(registro);
      return;
    }
    log(`Wave ${w.wave}: ${w.titulo}`);
    const feito = runner.agente(agente, w.prompt, repo);
    registro.agente = feito;
    if (build) {
      let b = runner.shell(build, repo);
      // One repair turn: the agent reads the build error and fixes it before publishing.
      if (!b.ok) {
        runner.agente(agente, `O build quebrou depois da wave ${w.wave}. Corrija a causa, sem desfazer a wave, e faça commit.\n\n${b.erro || b.saida}`, repo);
        b = runner.shell(build, repo);
      }
      registro.build = b.ok;
    }
    if (publicar) {
      registro.publicado = runner.shell(publicar, repo).ok;
      if (aguardar) await runner.esperar(aguardar);
    }
    const depois = await diagnosticar(urlRevisao, `wave-${w.wave}`);
    registro.revisao = compareDiagnoses(atual, depois);
    atual = depois;
    historico.push(registro);
    writeFileSync(join(pasta, 'historico.json'), JSON.stringify(historico, null, 2));
  };

  for (const w of plano.waves) await rodar(w);
  const fechamento = finalRound(inicial, atual, { repo });
  await rodar(fechamento);

  const relatorio = {
    url,
    executado: executar,
    agente,
    inicial: inicial.pontuacao,
    final: atual.pontuacao,
    comparacao: compareDiagnoses(inicial, atual),
    historico,
    gapsRestantes: executar ? atual.achados.filter((a) => a.severidade >= 2).map((a) => a.gap) : fechamento.achados.map((a) => a.gap),
    pasta,
  };
  writeFileSync(join(pasta, 'relatorio.json'), JSON.stringify(relatorio, null, 2));
  return relatorio;
}
