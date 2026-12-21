# Motor de chamadas avulsas ao geo-orchestrator por API, com as travas das lições de 10 e 11/11/2026.
# Cópia do motor versionado do tarefas-filhos; a pasta do orquestrador vem de GEO_ORCHESTRATOR_DIR (.env).
# (docs/LICOES-ORQUESTRADOR.md). Cada trava existe porque o erro já custou dinheiro ou tempo sem devolver nada.
#
# Uso: python scripts/orquestrador/motor.py <alias> <prompt.txt> <saida.txt> [system.txt|-] [max_tokens]
#   MOTOR_TASK_TYPE=code   para geração (raciocínio curto)
#   MOTOR_FORCAR=1         passa por cima das recusas de tamanho (só com motivo; registre no relatório)
#
# Travas:
#  1. Caminhos viram ABSOLUTOS antes de trocar de pasta (o cliente exige rodar na pasta do orquestrador).
#  2. Saída: no máximo 12.000 tokens por chamada (sem streaming, acima disso estoura o tempo de leitura).
#  3. Claude Fable e Opus pensam dentro do max_tokens: piso de 12.000 e pedido de resposta curta no fim do prompt.
#  4. Gemini Argon: prompt de até 14.000 caracteres (20 KB deu ReadTimeout duas vezes seguidas).
#  5. Qualquer modelo: prompt de até 60.000 caracteres; acima disso, dividir a demanda.
#  6. Perplexity: o prompt precisa pedir URL por extenso (senão as fontes vêm como [web:NN], sem link).
#  7. HTTP 402 do Gemini = créditos pré-pagos zerados: a mensagem diz onde recarregar, sem insistir.
#  8. Resposta vazia ou só raciocínio é erro (código de saída 3), para ninguém seguir com arquivo vazio.
import asyncio, json, os, sys, time

ORQUESTRADOR = os.environ.get("GEO_ORCHESTRATOR_DIR", "")
TETO_SAIDA = 12000
PISO_RACIOCINIO = 12000
TETO_PROMPT = {"gemini_argon": 14000}
TETO_PROMPT_GERAL = 60000
PENSAM_NO_TETO = ("claude_fable", "claude")


def recusar(msg: str) -> None:
    raise SystemExit("RECUSADO: " + msg)


def main() -> None:
    if len(sys.argv) < 4:
        recusar("uso: motor.py <alias> <prompt.txt> <saida.txt> [system.txt|-] [max_tokens]")
    alias = sys.argv[1]
    # Trava 1: absolutos ANTES do chdir.
    prompt_file = os.path.abspath(sys.argv[2])
    out_file = os.path.abspath(sys.argv[3])
    system_file = os.path.abspath(sys.argv[4]) if len(sys.argv) > 4 and sys.argv[4] != "-" else None
    max_tokens = int(sys.argv[5]) if len(sys.argv) > 5 else 8000
    forcar = os.environ.get("MOTOR_FORCAR") == "1"

    if not os.path.isfile(prompt_file):
        recusar(f"prompt não existe: {prompt_file}")
    prompt = open(prompt_file, encoding="utf-8").read()
    system = open(system_file, encoding="utf-8").read() if system_file else ""

    if max_tokens > TETO_SAIDA and not forcar:
        recusar(f"max_tokens {max_tokens} acima de {TETO_SAIDA}: sem streaming, estoura o tempo. Divida a demanda em partes.")
    teto = TETO_PROMPT.get(alias, TETO_PROMPT_GERAL)
    if len(prompt) > teto and not forcar:
        recusar(f"prompt de {len(prompt)} caracteres acima de {teto} para {alias}: divida por função ou por arquivo.")
    if alias in PENSAM_NO_TETO and max_tokens < PISO_RACIOCINIO:
        print(f"aviso: {alias} pensa dentro do max_tokens; subindo de {max_tokens} para {PISO_RACIOCINIO} e pedindo resposta curta.", file=sys.stderr)
        max_tokens = PISO_RACIOCINIO
        prompt += "\n\nResponda de forma curta e direta; não raciocine longamente antes de escrever."
    if alias.startswith("perplexity") and "url" not in prompt.lower():
        prompt += "\n\nEscreva a URL completa de cada fonte por extenso, ao lado da afirmação. Não use marcadores sem a lista de links."

    if not ORQUESTRADOR or not os.path.isdir(ORQUESTRADOR):
        recusar("defina GEO_ORCHESTRATOR_DIR (no .env) com a pasta do clone do geo-orchestrator")
    sys.path.insert(0, ORQUESTRADOR)
    os.chdir(ORQUESTRADOR)
    from src.config import LLM_CONFIGS
    from src.llm_client import LLMClient

    if alias not in LLM_CONFIGS:
        recusar(f"alias desconhecido: {alias}. Opções: {', '.join(LLM_CONFIGS)}")

    async def chamar():
        client = LLMClient(LLM_CONFIGS[alias], timeout_override=1500.0, task_type=os.environ.get("MOTOR_TASK_TYPE") or None)
        return await client.query(prompt, system=system, max_tokens=max_tokens)

    t0 = time.time()
    try:
        r = asyncio.run(chamar())
    except Exception as e:  # noqa: BLE001
        texto = f"{type(e).__name__}: {e}"
        if "402" in texto or "prepayment" in texto.lower():
            raise SystemExit("FALHOU: créditos pré-pagos do provedor zerados (HTTP 402). Gemini: recarregar em https://aistudio.google.com/billing. Não insista.")
        if "ReadTimeout" in texto:
            raise SystemExit(f"FALHOU: tempo de leitura esgotado após {round(time.time() - t0)} s. Reduza o prompt ou a saída pedida; não repita igual.")
        raise
    txt = getattr(r, "content", None) or getattr(r, "text", "") or ""
    meta = {
        "alias": alias, "model": getattr(r, "model", ""),
        "cost_usd": getattr(r, "cost_usd", getattr(r, "cost", None)),
        "seconds": round(time.time() - t0, 1), "chars_prompt": len(prompt), "chars": len(txt),
    }
    with open(out_file, "w", encoding="utf-8", newline="\n") as f:
        f.write(txt)
    with open(out_file + ".meta.json", "w", encoding="utf-8", newline="\n") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)
    print(json.dumps(meta, ensure_ascii=False))
    if len(txt.strip()) < 20:
        raise SystemExit(3)  # Trava 8: resposta vazia (o raciocínio consumiu o teto) é erro, com custo já cobrado.


if __name__ == "__main__":
    main()
