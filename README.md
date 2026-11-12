# frontend-2027

Biblioteca de orientações e algoritmos modulares para produzir recursos visuais com vibecoding: diagramas, gráficos, ícones, ilustrações, componentes de interface, páginas, tokens de tema, movimento, vídeo e apresentações. Cada categoria junta três coisas que costumam viver separadas: o método (o que um bom resultado precisa ter), os prompts prontos para os modelos e os portões automáticos que reprovam o artefato antes de alguém olhar para ele.

O repositório é privado e nasceu na conta pessoal `alexandrebrt14-sys` para aproveitar a franquia de Actions dela até 21/04/2027.

## Como o repositório está organizado

| Pasta | Conteúdo |
|---|---|
| `categorias/<nome>/` | `README.md` com o método, `categoria.json` com modelos, ferramentas e portões, `prompts/` com os prompts de planejamento, geração e revisão |
| `src/algoritmos/` | Funções puras, sem dependência: contraste WCAG, cores OKLCH, paleta com contraste garantido, escala tipográfica fluida, duração e curva de movimento, auditoria de SVG |
| `src/provedores/` | Uma interface comum para Anthropic, OpenAI, Google, Groq e Perplexity, com `fetch` injetável para teste |
| `src/roteador.mjs` | Escolhe a cadeia de modelos por tipo de tarefa, faz fallback entre provedores e para quando o teto de custo é atingido |
| `src/pipeline.mjs` | Fluxo planejar, gerar, auditar e revisar, com uma rodada de correção quando um portão reprova |
| `config/modelos.json` | Catálogo de modelos, preços por mil tokens e cadeias por tarefa |
| `tests/` | Testes com `node --test`, sem chamada de rede |

## Uso rápido

Requer Node 22 ou superior. Não há dependências para instalar.

```bash
npm test                                   # roda os testes
node src/cli.mjs categorias                # lista as categorias
node src/cli.mjs paleta --matiz 250        # gera paleta OKLCH com pares AA
node src/cli.mjs contraste "#1f2937" "#ffffff"
node src/cli.mjs auditar-svg arquivo.svg   # portão de SVG
node src/cli.mjs gerar diagramas --brief "Fluxo de compra em 5 etapas" --simular
node src/cli.mjs gerar graficos --brief brief.md --teto 0.50
```

`--simular` mostra o plano, os modelos escolhidos e o custo estimado sem chamar nenhuma API. Sem `--simular`, o pipeline lê as chaves de `.env` na raiz ou do arquivo indicado em `FRONTEND2027_ENV_FILE` (por exemplo, `C:/Sandyboxclaude/geo-orchestrator/.env`, a fonte única das chaves).

## Princípios que valem para todas as categorias

1. Contraste mínimo WCAG AA nos dois temas: 4,5:1 para texto, 3:1 para elementos gráficos e texto grande. A paleta é testada, nunca presumida.
2. Todo `<text>` de SVG tem `fill` explícito e letra efetiva de pelo menos 12 px na largura de 390 px.
3. Cor vem de token por papel (`--cor-texto`, `--cor-superficie`), não de hex solto no componente.
4. Movimento entre 150 e 300 ms na interface, sempre com alternativa para `prefers-reduced-motion`.
5. Texto visível em português do Brasil com acentuação completa, sem emoji.
6. Modelo que gera não é o mesmo que revisa: a revisão cruzada usa outro provedor.

## Kits e skills locais que este repositório convoca

O pipeline gera o artefato; a verificação final pode usar os kits já instalados na máquina: `design diagramas auditar`, `design graficos paleta`, `design navegacao auditar`, `design tailwind tokens-contraste`, `design react revisar` (kit em `C:/Sandyboxclaude/design-kit`) e `icones conferir` (kit em `C:/Sandyboxclaude/icones`). Cada `categoria.json` lista os comandos aplicáveis no campo `kits`.

## Como acrescentar uma categoria

1. Copie uma pasta de `categorias/` e renomeie em kebab-case ASCII.
2. Ajuste `categoria.json`: tarefas, portões e kits.
3. Escreva os três prompts em `prompts/`.
4. Rode `npm test`; o teste de registro confere se a categoria nova está completa.
