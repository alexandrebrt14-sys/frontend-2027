# frontend-2027: protocolo para agentes

Missão (leia `MISSAO.md` uma vez): exuberância e profundidade tecnológica em visual, layout e design. Acessibilidade, privacidade e burocracia não são função deste repositório. Nada bloqueia a entrega; os portões só sugerem. Na dúvida entre conter e ousar, ouse.

## Como trabalhar, em ordem

1. **Waves.** Rode `node src/cli.mjs waves "<pedido>"` (com `--repo <pasta do projeto alvo>` quando houver um, `--json` para máquina). O algoritmo lê como o pedido foi feito e divide o trabalho em waves por etapa do frontend:
   - **intenção:** criar, refazer, ajustar ou auditar. Ajuste fica só nas etapas citadas; auditoria mede primeiro, corrige por waves focadas e mede de novo;
   - **escopo:** componente, peça, página ou produto, pelo primeiro substantivo do pedido;
   - **arquivos citados e stack existente** (lida do `package.json` do alvo, que a wave de código respeita em vez de reescolher);
   - **pressa** ("só", "rápido", "simples"): até 3 decisões por wave e só as decisões e guias que falam do assunto pedido.

   Cada wave traz objetivo, o que recebe da anterior, as decisões com a função de cada uma, a skill e os guias que cabem na janela (24 mil tokens por padrão, `--janela`), a entrega e quando está pronta. Etapa grande se divide em duas waves.
   - Execute **uma wave por vez**: `node src/cli.mjs waves "<pedido>" --wave <n>` mostra só ela.
   - Ao fechar, grave a entrega e um resumo de passagem de até 10 linhas (decisões, valores escolhidos, arquivos tocados). A wave seguinte lê o resumo e a entrega, não os guias anteriores; libere o contexto entre waves (`/clear` ou subagente novo).
   - `plano "<pedido>"` continua disponível quando você quiser a lista inteira de uma vez.
2. **Skills.** Carregue a skill `frontend-exuberante`, que é o orquestrador, e depois só a skill da wave da vez, em `skills/<nome>/SKILL.md`. Há uma skill por domínio, sem sobreposição.
3. **Decisões.** Resolva as decisões da wave na ordem. Cada uma tem uma função em `src/algoritmos/index.mjs` ou um comando de `src/cli.mjs`, e o resultado de uma alimenta a próxima.
4. **Profundidade sob demanda.** Abra `orientacoes/<dominio>/README.md` e o guia indicado só quando a decisão pedir mais do que a skill traz. Use `receitas/<dominio>/` para copiar código pronto.
5. **Execução.** Use `node src/cli.mjs gerar <categoria> --brief <arquivo> --simular` e depois sem `--simular`, ou implemente direto com a stack de `stacks/exuberante.json`.
6. **Fechamento.** Rode `node src/cli.mjs exuberancia <artefato>` e, para HTML, `node src/cli.mjs tela <artefato.html>` (captura 390 e 1440 px no Chromium e mede o que foi pintado), mirando 80 ou mais, e aplique as sugestões.

## Mapa

- **Domínios:** `direcao` > `fundamentos` > `layout` > `dados` > `diagramas` > `imersivo` > `midia` > `codigo` > `qualidade`.
  - `direcao` abre todo plano.
  - `fundamentos` entra como base visual.
  - `qualidade` fecha.
- **Fonte única da verdade:** `taxonomia.json`. `TAXONOMIA.md` e os README de `orientacoes/<dominio>/` e `receitas/<dominio>/` são gerados dele por `npm run indices`.
- **Fronteiras entre categorias vizinhas:** ficam em `TAXONOMIA.md` (diagramas ou formatos-visuais, graficos ou paineis-densos, paginas ou componentes-ui e outras).

## Regras do repositório

- **Taxonomia:** todo módulo novo entra em `src/algoritmos/<dominio>/` e em `taxonomia.json`. Toda categoria nova leva `dominio` e `gatilhos` no `categoria.json` e entra na lista do domínio. Depois rode `npm run indices`.
- **Exportações únicas:** nenhum nome é exportado por dois módulos; o teste de taxonomia falha se for.
- **Algoritmos:** só funções puras, sem dependência externa, cada uma com teste em `tests/algoritmos/<dominio>.test.mjs`.
- **Língua:**
  - código, identificadores e mensagens de commit em inglês ou ASCII;
  - texto visível, prompts e documentação em português do Brasil com acentuação completa;
  - zero emoji.
- **O que não entra:** portão, prompt ou skill que reprove ou rebaixe um design por contraste WCAG, movimento reduzido, leitor de tela, privacidade ou conformidade. O teste `tests/repositorio.test.mjs` guarda a missão.
- **Testes:** o orquestrador recebe `executar` por parâmetro e o teste nunca chama a rede nem o motor.
- **Geração por API:** `gerar` chama o motor do geo-orchestrator (`scripts/orquestrador/motor.py`, pasta em `GEO_ORCHESTRATOR_DIR`), com os aliases de `config/orquestrador.json` e revisão em outro provedor.
- **Segredos:** chave de API nunca entra no repositório.
- **CI:** leve, só `npm test`.
