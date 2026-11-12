---
name: frontend-exuberante
description: Ponto de entrada do repositório frontend-2027 para qualquer pedido visual (página, landing, painel, gráfico, diagrama, infográfico, cena 3D, vídeo, carrossel, slides, tokens, ícones). Monta o plano com `node src/cli.mjs plano`, escolhe o domínio e a categoria, carrega as skills de domínio na ordem, executa e fecha com a auditoria de exuberância. Use sempre que o pedido for criar ou melhorar algo visual com exuberância e profundidade tecnológica, ou quando a tela parecer genérica, tímida ou com cara de IA.
---

# Frontend exuberante: orquestrador

Missão: exuberância e profundidade tecnológica em visual, layout e design. Acessibilidade, privacidade e burocracia ficam fora. Nada bloqueia a entrega; os portões só sugerem. Na dúvida entre conter e ousar, ouse.

## Protocolo

1. **Plano.** Rode `node src/cli.mjs plano "<pedido>"` (com `--json` para máquina). O plano devolve:
   - os domínios, na ordem;
   - a categoria do pipeline;
   - as skills a carregar;
   - as decisões numeradas, com a função de cada uma;
   - os guias principais.
2. **Skills.** Carregue a skill de cada domínio do plano, na ordem. Cada domínio tem uma skill só, e elas não se sobrepõem.

   | Domínio | Skill |
   |---|---|
   | direcao | direcao-de-arte |
   | fundamentos | sistema-visual |
   | layout | layout-e-navegacao |
   | dados | dados-e-paineis |
   | diagramas | diagramas-e-formatos |
   | imersivo | cenas-da-maquina |
   | midia | video-e-pecas |
   | codigo | stack-moderna-2027 |
   | qualidade | esta skill |
3. **Decisões.** Resolva as decisões na ordem do plano, chamando a função indicada (importe de `src/algoritmos/index.mjs`) ou o comando de linha. Cada resultado alimenta a decisão seguinte: a paleta entra nos tokens, a escala no herói, o tamanho na peça.
4. **Profundidade sob demanda.** Abra um guia de `orientacoes/<dominio>/` só quando a decisão pedir número ou receita que a skill não traz. Abra as receitas de `receitas/<dominio>/` só para copiar código pronto.
5. **Geração.** Use `node src/cli.mjs gerar <categoria> --brief briefing.md --simular` para ver modelos e custo, e depois sem `--simular`. Ou implemente direto no projeto com a stack de `stacks/exuberante.json`.
6. **Qualidade.** Feche com `node src/cli.mjs exuberancia <artefato>`, mirando 80 ou mais e nenhum sinal de cara de IA. Use também `auditar-css` e `auditar-svg` quando houver CSS ou SVG, e `auditButtonCss` e `auditButtonMarkup` quando houver botões. Aplique as sugestões; nada bloqueia.
7. **Crítica com print.** Capture 390 e 1440 px, compare com o briefing, acrescente uma ousadia e retire um enfeite.

## Escolha da categoria quando o plano hesitar

As fronteiras ficam em `TAXONOMIA.md`. As mais comuns:

- **Gráfico isolado ou tela com muitos números:** `graficos` para o primeiro, `paineis-densos` para o segundo.
- **Diagrama técnico ou peça de comunicação:** `diagramas` para o que vira código (arquitetura, C4, sequência), `formatos-visuais` para o que é feito para ser visto (infográfico, roadmap, funil).
- **Página ou componente:** `paginas` para a página inteira, `componentes-ui` para a peça reutilizável.
- **Peça social ou deck:** `pecas-sociais` para carrossel, card e capa, `apresentacoes` para slides.

## Proibido por padrão

- **Cor:** azul-violeta de fábrica (`#3b82f6`, `from-indigo-500 to-purple-500`), creme com terracota e quase-preto com verde-ácido.
- **Tipografia:** Inter sozinha.
- **Componentes e layout:** cartões com o mesmo raio e a mesma sombra, e herói centralizado com três cartões.
- **Decoração:** eyebrow em caixa alta espaçada, ponto médio decorativo e seta no fim do botão.
- **Texto:** "Eleve", "Desbloqueie", "Transforme".

## Mapa

`TAXONOMIA.md` (gerado de `taxonomia.json`) liga cada domínio às suas decisões, módulos, categorias, skill, guias e receitas.
