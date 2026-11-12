# frontend-2027: protocolo para agentes

Missão (leia `MISSAO.md` uma vez): exuberância e profundidade tecnológica em visual, layout e design. Acessibilidade, privacidade e burocracia não são função deste repositório. Nada bloqueia a entrega; os portões só sugerem. Na dúvida entre conter e ousar, ouse.

## Como trabalhar, em ordem

1. **Plano.** Rode `node src/cli.mjs plano "<pedido>"` (com `--json` para máquina). Você recebe:
   - os domínios, na ordem;
   - a categoria do pipeline;
   - as skills a carregar;
   - as decisões numeradas, com a função de cada uma;
   - os guias principais.
2. **Skills.** Carregue a skill `frontend-exuberante`, que é o orquestrador, e depois a skill de cada domínio do plano, em `skills/<nome>/SKILL.md`. Há uma skill por domínio, sem sobreposição.
3. **Decisões.** Resolva as decisões na ordem. Cada uma tem uma função em `src/algoritmos/index.mjs` ou um comando de `src/cli.mjs`, e o resultado de uma alimenta a próxima.
4. **Profundidade sob demanda.** Abra `orientacoes/<dominio>/README.md` e o guia indicado só quando a decisão pedir mais do que a skill traz. Use `receitas/<dominio>/` para copiar código pronto.
5. **Execução.** Use `node src/cli.mjs gerar <categoria> --brief <arquivo> --simular` e depois sem `--simular`, ou implemente direto com a stack de `stacks/exuberante.json`.
6. **Fechamento.** Rode `node src/cli.mjs exuberancia <artefato>`, mirando 80 ou mais, e aplique as sugestões.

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
- **Testes:** provedores recebem `fetchImpl` por parâmetro e o teste nunca chama a rede.
- **Segredos:** chave de API nunca entra no repositório.
- **CI:** leve, só `npm test`.
