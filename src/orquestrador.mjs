// Bridge to the owner's geo-orchestrator. Every pipeline task goes to the model alias that fits it
// (config/orquestrador.json) through the versioned motor (scripts/orquestrador/motor.py), which
// carries the size and timeout guards learned in production. Routing, model catalog and FinOps live
// in the orchestrator; this module only maps tasks, keeps the cross review and enforces the ceiling.
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CONFIG_PADRAO = new URL('../config/orquestrador.json', import.meta.url);
export const MOTOR_PADRAO = fileURLToPath(new URL('../scripts/orquestrador/motor.py', import.meta.url));

export function loadOrchestratorConfig(caminho = CONFIG_PADRAO) {
  return JSON.parse(readFileSync(caminho, 'utf8'));
}

export function providerOf(alias, config = loadOrchestratorConfig()) {
  const familia = alias.split('_')[0];
  return config.provedores[familia] ?? familia;
}

// Flattens the conversation into one prompt for the motor (one call per task).
export function conversationToPrompt(mensagens) {
  if (mensagens.length === 1) return mensagens[0].conteudo;
  return mensagens.map((m) => `## ${m.papel === 'assistant' ? 'Sua resposta anterior' : 'Pedido'}\n\n${m.conteudo}`).join('\n\n');
}

// Runs the motor as a child process and returns { texto, custo, modelo, segundos }.
export function runMotor({ alias, prompt, sistema = '', maxTokens, taskType, env = process.env, motor = MOTOR_PADRAO }) {
  const pasta = mkdtempSync(join(tmpdir(), 'frontend2027-'));
  const arqPrompt = join(pasta, 'prompt.txt');
  const arqSistema = join(pasta, 'sistema.txt');
  const arqSaida = join(pasta, 'saida.txt');
  writeFileSync(arqPrompt, prompt);
  writeFileSync(arqSistema, sistema);
  const python = env.PYTHON || 'python';
  return new Promise((resolve, reject) => {
    const filho = spawn(python, [motor, alias, arqPrompt, arqSaida, arqSistema, String(maxTokens)], {
      env: { ...process.env, ...env, ...(taskType ? { MOTOR_TASK_TYPE: taskType } : {}) },
    });
    let erro = '';
    filho.stderr.on('data', (d) => { erro += d; });
    filho.on('error', reject);
    filho.on('close', (codigo) => {
      try {
        if (codigo !== 0 || !existsSync(arqSaida)) return reject(new Error(`motor ${alias} saiu com código ${codigo}: ${erro.trim().slice(-400)}`));
        const meta = existsSync(arqSaida + '.meta.json') ? JSON.parse(readFileSync(arqSaida + '.meta.json', 'utf8')) : {};
        resolve({ texto: readFileSync(arqSaida, 'utf8'), custo: Number(meta.cost_usd ?? 0), modelo: meta.model ?? alias, segundos: meta.seconds });
      } finally {
        rmSync(pasta, { recursive: true, force: true });
      }
    });
  });
}

export class Orquestrador {
  constructor({ config = loadOrchestratorConfig(), executar = runMotor, env = process.env, teto = 1 } = {}) {
    this.config = config;
    this.executar = executar;
    this.env = env;
    this.teto = teto;
    this.gasto = 0;
    this.registro = [];
  }

  // Alias for a task: the reserve when the main alias belongs to an excluded provider (cross review)
  // or when the prompt passes the main alias size limit.
  aliasFor(tarefa, { prompt = '', excluirProvedor } = {}) {
    const t = this.config.tarefas[tarefa];
    if (!t) throw new Error(`Tarefa sem alias no orquestrador: ${tarefa}`);
    const usarReserva = (excluirProvedor && providerOf(t.alias, this.config) === excluirProvedor) || (t.limitePrompt && prompt.length > t.limitePrompt);
    return usarReserva && t.reserva ? t.reserva : t.alias;
  }

  async call(tarefa, { sistema = '', mensagens, maxTokens, excluirProvedor } = {}) {
    if (this.gasto >= this.teto) throw new Error(`Teto de US$ ${this.teto} atingido antes de "${tarefa}" (gasto US$ ${this.gasto.toFixed(4)})`);
    const t = this.config.tarefas[tarefa];
    const prompt = conversationToPrompt(mensagens);
    const alias = this.aliasFor(tarefa, { prompt, excluirProvedor });
    const inicio = Date.now();
    const r = await this.executar({ alias, prompt, sistema, maxTokens: Math.min(maxTokens ?? t.maxTokens, t.maxTokens), taskType: t.taskType, env: this.env });
    this.gasto += r.custo ?? 0;
    const provedor = providerOf(alias, this.config);
    this.registro.push({ tarefa, alias, modelo: r.modelo, provedor, custo: r.custo ?? 0, ms: Date.now() - inicio });
    return { ...r, alias, provedor };
  }
}
