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

// The motor gives up at 1,500 s; this deadline sits a little above it.
export const PRAZO_MOTOR_MS = 1_620_000;

// The motor writes the meta file even when it exits with an error (empty answer, already charged).
function lerMeta(arquivo) {
  try {
    return JSON.parse(readFileSync(arquivo, 'utf8'));
  } catch {
    return {};
  }
}

// Runs the motor as a child process and returns { texto, custo, modelo, segundos }.
// A rejected error carries `custo` when the motor reported what the failed call cost.
export function runMotor({ alias, prompt, sistema = '', maxTokens, taskType, env = process.env, motor = MOTOR_PADRAO, timeoutMs = PRAZO_MOTOR_MS }) {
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
    let estourou = false;
    // Kills only this child, by its PID. The pipes are dropped so "close" fires even if a
    // grandchild still holds them.
    const prazo = setTimeout(() => {
      estourou = true;
      filho.kill('SIGKILL');
      filho.stdout.destroy();
      filho.stderr.destroy();
    }, timeoutMs);
    const limpar = () => {
      clearTimeout(prazo);
      try {
        rmSync(pasta, { recursive: true, force: true });
      } catch {
        // A leftover temporary folder must not discard a paid answer.
      }
    };
    filho.stderr.on('data', (d) => { erro += d; });
    filho.on('error', (e) => {
      limpar();
      reject(e);
    });
    filho.on('close', (codigo) => {
      try {
        const meta = lerMeta(arqSaida + '.meta.json');
        if (estourou || codigo !== 0 || !existsSync(arqSaida)) {
          const falha = new Error(estourou
            ? `motor ${alias} passou do prazo de ${Math.round(timeoutMs / 1000)} s e foi encerrado (PID ${filho.pid})`
            : `motor ${alias} saiu com código ${codigo}: ${erro.trim().slice(-400)}`);
          if (meta.cost_usd != null) falha.custo = Number(meta.cost_usd);
          return reject(falha);
        }
        resolve({ texto: readFileSync(arqSaida, 'utf8'), custo: Number(meta.cost_usd ?? 0), modelo: meta.model ?? alias, segundos: meta.seconds });
      } catch (e) {
        reject(e);
      } finally {
        limpar();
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

  // Alias for a task: the first candidate (alias, reserva, reservas) that has not failed, fits the
  // prompt and is not from the excluded provider (cross review). With no other provider left, the
  // first that fits; with none that fits, the first not failed (the motor refuses by size). Null when
  // every candidate has failed.
  aliasFor(tarefa, { prompt = '', excluirProvedor, falhos = [] } = {}) {
    const t = this.config.tarefas[tarefa];
    if (!t) throw new Error(`Tarefa sem alias no orquestrador: ${tarefa}`);
    const vivos = [t.alias, t.reserva, ...(t.reservas ?? [])].filter((a) => a && !falhos.includes(a));
    const cabem = vivos.filter((a) => {
      const limite = a === t.alias ? t.limitePrompt : t.limites?.[a];
      return !limite || prompt.length <= limite;
    });
    const deOutroProvedor = cabem.find((a) => !excluirProvedor || providerOf(a, this.config) !== excluirProvedor);
    return deOutroProvedor ?? cabem[0] ?? vivos[0] ?? null;
  }

  async call(tarefa, { sistema = '', mensagens, maxTokens, excluirProvedor } = {}) {
    if (this.gasto >= this.teto) throw new Error(`Teto de US$ ${this.teto} atingido antes de "${tarefa}" (gasto US$ ${this.gasto.toFixed(4)})`);
    const t = this.config.tarefas[tarefa];
    const prompt = conversationToPrompt(mensagens);
    const falhos = [];
    let alias = this.aliasFor(tarefa, { prompt, excluirProvedor });
    // One attempt and, on error, a single retry on the next candidate.
    for (;;) {
      const provedor = providerOf(alias, this.config);
      const cruzamento = excluirProvedor && provedor === excluirProvedor ? { mesmoProvedor: true } : {};
      const inicio = Date.now();
      try {
        const r = await this.executar({ alias, prompt, sistema, maxTokens: Math.min(maxTokens ?? t.maxTokens, t.maxTokens), taskType: t.taskType, env: this.env });
        this.gasto += r.custo ?? 0;
        this.registro.push({ tarefa, alias, modelo: r.modelo, provedor, custo: r.custo ?? 0, ms: Date.now() - inicio, ...cruzamento });
        return { ...r, alias, provedor, ...cruzamento };
      } catch (erro) {
        this.gasto += erro.custo ?? 0;
        this.registro.push({ tarefa, alias, modelo: null, provedor, custo: erro.custo ?? null, ms: Date.now() - inicio, ...cruzamento, erro: erro.message });
        falhos.push(alias);
        alias = this.aliasFor(tarefa, { prompt, excluirProvedor, falhos });
        if (falhos.length > 1 || !alias || this.gasto >= this.teto) throw erro;
      }
    }
  }
}
