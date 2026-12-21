# Cenário de referência

Um site estático pequeno, sempre o mesmo, para medir custo, tokens e tempo do fluxo `evoluir --executar` antes e depois de cada mudança no laço. A comparação só vale quando site, tarefa, configuração e modelos são os mesmos.

## O que está congelado

| Item | Valor |
| --- | --- |
| Site | `site/`: duas páginas HTML (`index.html` e `sobre.html`) e uma folha de estilo, sem biblioteca |
| Build | `node build.mjs`, que copia para `dist/` e falha se um HTML não fecha `</html>` |
| Publicação de prévia | `publicar-local.mjs`, que copia `dist/` para a pasta servida |
| Página medida | `http://127.0.0.1:4173/`, servida por `servir.mjs` |
| Tarefa | wave 1 do plano fixo (fundação visual), com `--semente 7 --ousadia 2` |
| Executor | `--agente claude --modelo sonnet --teto-usd 2` |
| Parada | `--ate-wave 1` |

Mudar qualquer linha desta tabela cria outro cenário: registre com outro nome em vez de comparar com a linha de base antiga.

## Como rodar

```bash
node pesquisa/2026-12-agentes/cenario/preparar.mjs <pasta vazia fora do repositório>
```

O comando copia o site, cria o repositório git com um commit, faz o primeiro build, publica na pasta servida e imprime os dois comandos seguintes: o do servidor e o da corrida. O rastro da corrida sai em `eventos.jsonl`, na pasta da corrida.

## O que registrar

Em `../ESTADO.md`, na linha de base: commit do frontend-2027, data, modelo que o CLI informou, tokens de entrada nova, de cache lido, de cache gravado e de saída, custo, duração, código de saída e veredito da wave. Campo que o CLI não informar fica `null`.

## Limites

- É um site de duas páginas: mede o laço, e pouco diz sobre um portal grande.
- O diagnóstico usa o Chromium do Playwright, que é opcional e precisa estar instalado na máquina.
- Uma corrida só não dá a dispersão. Para comparar duas versões do laço, repita o cenário e mostre as repetições lado a lado.
