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

const FAMILIAS_DE_MODELO = { claude: 'anthropic', gpt: 'openai', gemini: 'google', sonar: 'perplexity', grok: 'xai' };

// Provider of the model that actually answered; the requested one when the name says nothing.
function providerOfModel(modelo, pedido) {
  const nome = String(modelo ?? '').toLowerCase();
  const familia = Object.keys(FAMILIAS_DE_MODELO).find((f) => nome.startsWith(f));
  return familia ? FAMILIAS_DE_MODELO[familia] : pedido;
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

// Cost in US$, or null when nobody informed it: unknown is not the same as free.
function custoInformado(valor) {
  return valor != null && Number.isFinite(Number(valor)) ? Number(valor) : null;
}

// Runs the motor as a child process and returns { texto, custo, modelo, segundos }.
// `custo` is null when the meta file does not say it. A rejected error carries `custo` when it is known.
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
      // The answer comes from the output file: an unread stdout pipe could stall the motor.
      stdio: ['ignore', 'ignore', 'pipe'],
      env: { ...process.env, ...env, ...(taskType ? { MOTOR_TASK_TYPE: taskType } : {}) },
    });
    let erro = '';
    let estourou = false;
    // Kills only this child, by its PID. The pipe is dropped so "close" fires even if a
    // grandchild still holds it.
    const prazo = setTimeout(() => {
      estourou = true;
      filho.kill('SIGKILL');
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
    filho.stderr.setEncoding('utf8');
    filho.stderr.on('data', (d) => { erro = (erro + d).slice(-4000); });
    filho.on('error', (e) => {
      if (!filho.pid) e.custo = 0; // never started, nothing charged
      limpar();
      reject(e);
    });
    filho.on('close', (codigo) => {
      try {
        const meta = lerMeta(arqSaida + '.meta.json') ?? {};
        const custo = custoInformado(meta.cost_usd);
        if (estourou || codigo !== 0 || !existsSync(arqSaida)) {
          const falha = new Error(estourou
            ? `motor ${alias} passou do prazo de ${Math.round(timeoutMs / 1000)} s e foi encerrado (PID ${filho.pid})`
            : `motor ${alias} saiu com código ${codigo}: ${erro.trim().slice(-400)}`);
          if (custo !== null) falha.custo = custo;
          return reject(falha);
        }
        resolve({ texto: readFileSync(arqSaida, 'utf8'), custo, modelo: meta.model ?? alias, segundos: meta.seconds });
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
      const provedorPedido = providerOf(alias, this.config);
      const cruzamento = (provedor) => (excluirProvedor && provedor === excluirProvedor ? { mesmoProvedor: true } : {});
      const inicio = Date.now();
      try {
        const r = await this.executar({ alias, prompt, sistema, maxTokens: Math.min(maxTokens ?? t.maxTokens, t.maxTokens), taskType: t.taskType, env: this.env });
        const custo = custoInformado(r.custo);
        this.gasto += custo ?? 0;
        const provedor = providerOfModel(r.modelo, provedorPedido);
        this.registro.push({ tarefa, alias, modelo: r.modelo, provedor, provedorPedido, custo, ms: Date.now() - inicio, ...cruzamento(provedor) });
        return { ...r, custo, alias, provedor, provedorPedido, ...cruzamento(provedor), ...(custo === null ? { custoDesconhecido: true } : {}) };
      } catch (erro) {
        this.gasto += custoInformado(erro.custo) ?? 0;
        this.registro.push({ tarefa, alias, modelo: null, provedor: provedorPedido, provedorPedido, custo: custoInformado(erro.custo), ms: Date.now() - inicio, ...cruzamento(provedorPedido), erro: erro.message });
        falhos.push(alias);
        alias = this.aliasFor(tarefa, { prompt, excluirProvedor, falhos });
        if (falhos.length > 1 || !alias || this.gasto >= this.teto) throw erro;
      }
    }
  }
}
