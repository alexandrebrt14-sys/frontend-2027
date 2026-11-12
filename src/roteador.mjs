// Picks the model chain per task, skips providers without key, falls back on error,
// and enforces a cost ceiling across the whole run.
import { readFileSync } from 'node:fs';
import { PROVEDORES, keyFor } from './provedores/index.mjs';

const CONFIG_PADRAO = new URL('../config/modelos.json', import.meta.url);

export function loadModels(caminho = CONFIG_PADRAO) {
  return JSON.parse(readFileSync(caminho, 'utf8'));
}

export function estimateCost(modelo, tokensEntrada, tokensSaida) {
  return (tokensEntrada / 1000) * modelo.entrada + (tokensSaida / 1000) * modelo.saida;
}

export const estimateTokens = (texto) => Math.ceil(String(texto).length / 4);

export class Roteador {
  constructor({ config = loadModels(), env = process.env, fetchImpl = fetch, teto = 1, evitar = [] } = {}) {
    this.config = config;
    this.env = env;
    this.fetchImpl = fetchImpl;
    this.teto = teto;
    this.gasto = 0;
    this.registro = [];
    this.evitar = evitar;
  }

  // Chain for a task, optionally excluding a provider (cross-review uses a different one).
  chain(tarefa, { excluirProvedor } = {}) {
    const nomes = this.config.cadeias[tarefa];
    if (!nomes) throw new Error(`Tarefa sem cadeia de modelos: ${tarefa}`);
    return nomes
      .map((nome) => ({ nome, ...this.config.modelos[nome] }))
      .filter((m) => m.provedor !== excluirProvedor && !this.evitar.includes(m.provedor));
  }

  available(tarefa, opcoes) {
    return this.chain(tarefa, opcoes).filter((m) => keyFor(m.provedor, this.env));
  }

  async call(tarefa, { sistema, mensagens, maxTokens = 4096, excluirProvedor } = {}) {
    const candidatos = this.available(tarefa, { excluirProvedor });
    if (candidatos.length === 0) {
      throw new Error(`Nenhum modelo com chave disponível para a tarefa "${tarefa}"`);
    }
    const erros = [];
    for (const modelo of candidatos) {
      const entradaEstimada = estimateTokens((sistema || '') + mensagens.map((m) => m.conteudo).join(''));
      const previsto = estimateCost(modelo, entradaEstimada, maxTokens);
      if (this.gasto + previsto > this.teto) {
        erros.push(`${modelo.nome}: custo previsto ultrapassa o teto de US$ ${this.teto}`);
        continue;
      }
      try {
        const inicio = Date.now();
        const r = await PROVEDORES[modelo.provedor].gerar({
          modelo: modelo.id,
          sistema,
          mensagens,
          maxTokens,
          chave: keyFor(modelo.provedor, this.env),
          fetchImpl: this.fetchImpl,
        });
        const custo = estimateCost(modelo, r.tokensEntrada, r.tokensSaida);
        this.gasto += custo;
        this.registro.push({ tarefa, modelo: modelo.nome, provedor: modelo.provedor, custo, ms: Date.now() - inicio });
        return { ...r, modelo: modelo.nome, provedor: modelo.provedor, custo };
      } catch (e) {
        erros.push(`${modelo.nome}: ${e.message}`);
      }
    }
    throw new Error(`Todos os modelos falharam em "${tarefa}":\n- ${erros.join('\n- ')}`);
  }
}
