# Ambiente, skills, direção de arte e escolha de modelo para frontend

Fonte: curso Frontends com Vibecoding, capítulos 26 a 30 (revisão de 26/10/2026).

## Essência

O agente só entrega uma tela com assinatura própria quando recebe, na mesma mensagem e na ordem certa, o assunto, o arquivo de sistema (DESIGN.md), as restrições pelo nome, os componentes do registro, o cenário fixo e a crítica com print. Sem direção, o modelo devolve o centro estatístico da web (a Anthropic chama isso de convergência distribucional). Direção de arte, regra de texto e padrão de código moram em skills do projeto (pasta de instruções que o agente lê quando o pedido combina com a descrição) e são sustentados por uma guarda automática, um gancho que roda verificações antes de cada commit e barra o código que ignora a regra. O ambiente tem cinco peças: agente no terminal, projeto no ar, navegador aberto pelo agente (MCP), histórico git com commit por tela aprovada e o serviço de tipos que devolve erros no mesmo turno. A escolha de modelo segue o tipo de tela: barato nas telas repetidas, caro na vitrine, e todo número de benchmark é lido com teste, versão, arnês e data. Os capítulos 26 a 28 entram resumidos, só no que ajuda a escolher modelo por tarefa e a dirigir o modelo que opera o computador.

## Regras de construção

### Ambiente e contexto (capítulo 29)

1. Monte cinco estações antes do primeiro pedido: (1) agente aberto no terminal dentro da pasta do projeto, (2) `npm run dev` em segundo terminal, (3) navegador que o agente abre para ler console e medir a tela, (4) git com commit por tela aprovada, (5) servidor de linguagem (LSP) que devolve a lista de erros ao agente no mesmo turno.
2. O ciclo de trabalho tem 4 tempos: intenção, geração, revisão, iteração. Só se passa à tela seguinte quando a atual fecha o pedido. Teste de clareza: complete em voz alta "esta tela deu certo se...". Se não completa, o agente também não completa.
3. Um commit pequeno por tela que funciona. Meio dia de mudanças num commit só esconde qual delas quebrou.
4. Antes de pedir código de biblioteca de API extensa (componentes, gráficos, mapas, tabelas, animação), ligue o contexto oficial: uma skill do catálogo ou uma conexão MCP (protocolo que liga o agente a fonte externa) apontando para a documentação oficial. Se não houver nenhum dos dois, o agente avisa e propõe configurar antes de prosseguir.
5. Nunca instale pacote cujo nome não foi lido na documentação oficial ou no registro público. Pesquisas citadas pelo curso: o experimento da Lasso Security (março de 2024) com o nome inventado `huggingface-cli` somou mais de 30 mil downloads em 3 meses; no USENIX Security 2025, as médias de pacote inventado foram de pelo menos 5,2% nos modelos comerciais e 21,7% nos modelos abertos. Toda dependência nova entra em pedido separado, com origem declarada. Página inexistente no registro significa nome inventado.
6. Chaves de acesso ficam em variável de ambiente, fora do arquivo versionado.
7. O CLAUDE.md (memória do projeto, relida a cada pedido) tem de 40 a 60 linhas, porque cada linha é cobrada como contexto. Cada regra descreve um estado conferível no arquivo pronto. "Escreva bom código" não muda nada; "texto secundário usa o tom 600, nunca o 400" muda cada geração seguinte.
8. Custo de skill por turno em 3 níveis: nome e descrição (cerca de 100 palavras) ficam sempre no contexto; o corpo do SKILL.md entra só quando dispara e deve ficar abaixo de 500 linhas; as referências entram só quando o corpo as chama. Dez skills instaladas custam cerca de 1.000 palavras em todo turno. A descrição é específica no que dispara; o corpo é curto no que ensina.
9. Skill é texto, plugin é pacote maior (skills, comandos, conexões, verificações com o privilégio do usuário). Instale por catálogo conhecido, leia frontmatter, corpo e a pasta `scripts/` antes do primeiro uso e escolha o escopo mais restrito: pasta do projeto vale para um site; pasta do usuário vale para toda sessão da máquina. O instalador avisa em inglês que skills rodam com todas as permissões do agente.
10. Quando o fornecedor da API não publicou contexto, construa o servidor MCP próprio (skill `mcp-builder`): prefixo no nome de toda ferramenta (`oficina_listar_ordens`) e mensagem de erro que diz o que fazer.
11. Use subagentes em paralelo só para tarefas independentes (um escreve, outro audita). Dois é útil; meia dúzia é conta alta sem ganho proporcional, porque cada um cobra o próprio contexto.
12. Em migração que atravessa muitos arquivos, entre em plan mode: o agente varre, lista arquivos com contagem, separa o que não tem equivalente (decisão sua) e propõe ordem em que o projeto continua funcionando entre etapas. Só edita depois da aprovação.
13. Comando recorrente vira atalho em `.claude/commands/<nome>.md` (invocado por `/nome`, rota em `$ARGUMENTS`).

### O pedido em forma de contêiner, as 7 camadas na ordem (capítulo 29)

14. O pedido de tela reúne, na mesma mensagem e nesta ordem: (1) assunto, público e tarefa; (2) arquivo de sistema (DESIGN.md); (3) restrições nomeadas; (4) componentes do registro; (5) assinatura de movimento; (6) copy; (7) crítica com print e cenário fixo. Faltando a camada, o agente preenche com o default: assunto genérico, cor e fonte da memória de treino, eixo livre gasto num padrão automático, quarto botão da casa, movimento em toda seção, botão que diz "Enviar", cada rodada partindo de outro lugar.
15. O pedido aponta para o DESIGN.md em vez de repetir valores, cita dois componentes pelo nome e proíbe os padrões genéricos pelo nome. Depois da primeira montagem, o pedido de cada página nova cabe em 10 linhas. Se não cabe, algo que devia morar no arquivo continua solto no prompt.
16. Contexto grande custa dinheiro e atenção. A Vercel proibiu o agente de ler a folha de estilo inteira: ele monta a página só com os nomes de classe documentados. Referencie o que decide (DESIGN.md, 2 componentes, restrição) e resuma o resto em uma linha. Uma referência com arroba na ferramenta Aura acrescenta até 100 mil caracteres (cerca de 2 mil linhas) numa mensagem.
17. Componente do registro (21st.dev, MCP do shadcn, registro próprio) é renomeado com o prefixo do projeto e mapeado aos tokens (cor, raio, fonte) no mesmo passo. Sem isso entra com o azul e o raio do autor.
18. Fontes de contexto que o fornecedor escreve para o agente: arquivo de instruções do Unicorn Studio (cena animada), DESIGN.md exportado pelo Refero a partir de telas reais, pedido pronto de cada componente do 21st.dev, modelos de página da GetLayers. Modelo de pedido continua sendo modelo e devolve a mesma tela a todo comprador.
19. Em cena animada, o pedido-contêiner exige: estado base visível no HTML do servidor; cor só por token; sem rede a terceiro; biblioteca nomeada na ficha; `meta` exportado com biblioteca, pacote, versão, docsUrl, trecho de 10 a 25 linhas e 3 pontos em "observar"; entrega com print nos dois temas em 390 px e 1280 px.
20. Meça o ganho do contexto oficial rodando o mesmo pedido duas vezes (com e sem o contexto carregado) e contando quantos critérios de aceite cada versão cumpre de primeira, por exemplo "4 de 6 sem contexto, 6 de 6 com contexto", mais a lista de métodos que a versão sem contexto inventou.

### Direção de arte em duas passadas (capítulo 30)

21. A skill `frontend-design` trabalha em 4 tempos: plano compacto de tokens, revisão contra o briefing, código, autocrítica. O plano traz cor em 4 a 6 hex nomeados com a origem de cada um, tipografia com papel por família (uma família ou duas claramente distintas), escala definida de propósito, layout em uma frase com wireframe em texto e a decisão de alinhamento, e princípios.
22. A revisão pergunta: um briefing parecido, de outro negócio, daria o mesmo resultado? Para cada item que pareceria default, registra o que mudou e por quê.
23. O briefing vence a skill. Quando ele fixa uma direção (inclusive uma das cinco abaixo), o agente segue ao pé da letra. Quando deixa um eixo livre, a liberdade não pode ser gasta num padrão automático.
24. Os 5 padrões automáticos a evitar quando o eixo está livre: (1) creme com serifa de exibição e acento terracota (a cor da interface do Claude); (2) quase-preto com um único acento verde-ácido ou vermelhão; (3) jornal de folha larga com fios finos e cantos retos; (4) kit de cartões SaaS com um raio e uma sombra para tudo, gradiente como decoração; (5) acabamento de template: etiqueta em caixa alta espaçada, metadados por ponto médio, rótulo "palavra + fragmento", monoespaçada em rótulo de dado, seta no fim do botão. Peça de cartão-de-visita da própria marca pode usar qualquer um deles se o briefing mandar.
25. Tiques de página gerada: uma palavra da manchete em itálico, negrito ou outra cor; rótulos inteiros em caixa alta; etiqueta sobre conteúdo que dispensava etiqueta; numeração 01, 02, 03 fora de sequência real; fade de entrada em toda seção.
26. Versão potente (adaptação desta biblioteca): em vez de tirar o movimento, concentre-o. A ousadia vai num lugar só, o hero, com uma assinatura de movimento orquestrada (abertura da página), e o resto responde à ação da pessoa. O hero abre com a coisa mais característica do assunto (manchete, imagem em escala real ou demonstração ao vivo); número gigante com rótulo pequeno só entra se for a melhor opção do briefing, e a cor saturada e a escala tipográfica grande vêm do assunto, não do tratamento automático.
27. Autocrítica obrigatória: abrir a tela, tirar print, retirar um acessório que não serve ao briefing, devolver a lista de escolhas com o motivo de cada uma e a regra do plano mais difícil de cumprir, e anotar o que já tentou para a passada seguinte começar de outro lugar. Nome vago devolve correção vaga: padrão que apareça volta ao agente citado pelo nome.
28. Caracteres por linha: abaixo de 80 (a skill), com serifa aceitando linha um pouco mais longa e entrelinha maior. O exemplo de skill de marca usa 72 caracteres e entrelinha 1,6 no corpo.

### UX writing e regra de marca em skill com guarda (capítulo 30)

29. A regra de marca só vale quando uma guarda a verifica antes do commit. Escrita só na memória do projeto, ela convive com "Submeter" e "Erro 500" na tela entregue. A guarda formata ao salvar e, antes de registrar a alteração, roda `npm run verify` (tipos, estilo, build) e o script da marca (`node scripts/check-marca.mjs`).
30. Teste a guarda forçando um erro de propósito (botão com seta no fim). Se passar, ela não está amarrada ao evento certo. Teste a skill com pedidos reais e reescreva a descrição quando ela deixar de disparar (skill `skill-creator`).
31. A skill de marca tem frontmatter com `name` e `description` insistente ("Use SEMPRE que criar ou alterar tela, componente, e-mail ou texto de interface..., mesmo que o pedido não cite marca, cor ou tom"), e corpo com tokens, proibições, copy e guarda, tudo conferível.
32. Regras de texto de interface: escrever do ponto de vista de quem usa ("Gerenciar notificações", não "Configurar webhook"); descrever o que a coisa é ou faz, sem vender; voz ativa; botão diz o que acontece ("Salvar alterações", "Enviar documentos"); a ação mantém o mesmo nome no fluxo ("Publicar" gera "Publicado"); erro diz o que houve e como resolver, sem pedir desculpa; tela vazia convida a agir ("Cadastre o primeiro cliente para ver a lista aqui"); tom conversado, só a primeira letra da frase em maiúscula.
33. Política de CSS em 3 níveis na memória do projeto: (a) amplamente disponível entra livre (container queries por tamanho, desde agosto de 2025; `<dialog>` nativo, desde setembro de 2024; `:has()`, desde junho de 2026); (b) recém-disponível entra atrás de verificação de suporte com plano B (`@supports`); (c) fora do Baseline só entra quando pedido pelo nome, como melhoria que some em silêncio onde não existe.

### Padrões de componente e lugar do dado (capítulo 30)

34. Cinco padrões de componente e o que reprovar: props (reprove quando passa de meia dúzia e cresce a cada tela); composição por `children` (reprove se o invólucro recebe props do que carrega); estado local `useState` (reprove DOM alterado na mão); lista com `map` e `key` (reprove `key` por índice e lista vazia sem tratamento); campo controlado (reprove validação só depois do envio).
35. React Compiler (entrou na 19.2) faz a memoização sozinho. `useMemo` e `useCallback` espalhados são sinal de código de dois anos atrás e viram ruído. Ligue `eslint-plugin-react-compiler` para acusar o componente que o compilador abandonou em silêncio.
36. Confira a versão do React antes de revisar componente: a CVE-2025-55182 atingiu `react-server-dom-webpack`, `react-server-dom-parcel` e `react-server-dom-turbopack` (listadas 19.0.0, 19.1.0, 19.1.1 e 19.2.0 no comunicado inicial), só em apps com React Server Components. Compare o lockfile com o aviso e a atualização posterior; "acima de 19.2.0 é seguro" não substitui a conferência.
37. Cinco lugares para o dado: local (`useState`); derivado (cálculo na renderização, nunca guardado); compartilhado leve (Zustand ou Jotai); compartilhado auditável (Redux Toolkit); reativo fino para dezenas de atualizações por segundo (`@preact/signals-react`); fluxo de eventos combinados (RxJS); de servidor (TanStack Query ou SWR); de endereço (nuqs: filtro, aba, ordenação, página, para o link reproduzir a tela). Seis estados locais sincronizados à mão voltam ao agente citando a linha da tabela.
38. Cinco componentes de Agent UX em tela com IA: plano visível antes da execução, uso de ferramentas exposto, memória exibida, acompanhamento multietapa ("passo 3 de 7"), rota de recuperação de erro (tentar de novo, pular, desfazer). Resposta de modelo chega em pedaços: mostrar o texto conforme chega, manter o aviso de geração e o botão de parar; testar com MSW (respostas falsas no lugar da API) simulando lenta, erro e vazia.
39. Trocar de modelo não conserta a segurança do que ele escreve (Veracode, dois anos de comparação): a pior classe foi cross-site scripting. Revise à mão todo trecho que mostra conteúdo vindo de fora.

### Escolha de modelo por tipo de tela (capítulo 26, resumido)

40. Roteamento por tela: cadastro, listagem e formulário repetidos vão para o Sonnet 5; a vitrine em que a aparência decide a compra vai para o Opus 5; classificar, resumir e etiquetar texto em massa, sem gerar tela, vai para o GPT-5.6 Luna. É hipótese a validar: economia só existe se qualidade e tempo de revisão se mantiverem.
41. Preços citados (por milhão de tokens, consulta de 08/09/2026): Opus 5 US$ 5 entrada e US$ 25 saída; Sonnet 5 US$ 2 e US$ 10; GPT-5.6 Sol US$ 5 e US$ 30; GPT-5.6 Luna US$ 0,20 e US$ 1,20 (US$ 0,02 no cache; caiu 80% em três semanas). Preço muda em semanas: abra a tabela oficial no dia em que o projeto grande começar.
42. Compare candidatos na mesma tarefa, com os mesmos pedidos e dados. Registre separadamente custo, tempo de revisão e número de correções. Primeiro descarte entregas abaixo da qualidade exigida; entre as aprovadas, compare custo por entrega.
43. Verificação do agente (print, leitura da estrutura, clique e preenchimento, correção) vem ligada por padrão e desliga pela chave `autoVerify`. O print do agente tem o tamanho e o navegador dele: abra no celular real antes de liberar o lote.
44. Benchmark em três referências antes de acreditar: o mesmo Terminal-Bench 2.1 deu 88,8% (tabela do fornecedor), 83,8% (leaderboard oficial, com Claude Code e Fable 5 no topo) e 89,5% contra 89,1% (Artificial Analysis, outro arnês, três repetições por item). Quatro perguntas por número: qual teste e versão, quem submeteu, qual arnês, quando. Peça o denominador: 57,9% do Terminal-Bench 4.0 são 191 de 330 itens; um ajuste leva a 58,2% (192 de 330).

### Custo por tarefa e plano B (capítulo 27, resumido)

45. Decida por custo por tarefa concluída, nunca pelo preço por token. Opus 5, do esforço alto para o máximo: US$ 10,41 para US$ 17,79 (71% a mais) e 25,7 para 36,2 minutos. Esforço alto como padrão diário; máximo só na tarefa que já resistiu a uma tentativa. Na mesma medição, o Fable 5 sai a US$ 22,30 por tarefa (25% acima do Opus 5 no máximo).
46. Faixas de preço por contexto: Grok 4.6 cobra US$ 2 de entrada e US$ 6 de saída abaixo de 200 mil tokens de contexto e US$ 4 e US$ 12 a partir de 200 mil. Alerte antes da mudança de faixa; o histórico reenviado conta como entrada do pedido atual.
47. Imagem se orça por peça: Nano Banana 2 (`gemini-3.1-flash-image`) cobra US$ 60,00 por milhão de tokens de saída em imagem (20 vezes a saída de texto, US$ 3,00); no lote cai pela metade e o valor por imagem de 1K é US$ 0,0336 (100 imagens de fundo por pouco mais de US$ 3). Ferramentas têm cobrança própria (busca na web e execução de código a US$ 5 por mil chamadas no xAI). Defina teto de gasto e teto de chamadas por tarefa.
48. Mantenha o nome do modelo em configuração central, um ROTEAMENTO.md com uma linha por tipo de trabalho e um modelo substituto testado uma vez por mês.

### Modelo que opera o computador (capítulo 28, resumido)

49. Com uso de computador (o modelo vê a tela, clica e digita), a conferência visual entra na execução. GPT-6 Astra: cerca de 40 minutos por trabalho contra 75 do anterior (47% menos relógio); OSWorld 2.0 de 72,6% contra 65,7%. O relógio decide a conta, mais que o ponto percentual.
50. Astra custa US$ 10 de entrada e US$ 50 de saída por milhão (cache US$ 1; Batch e Flex a metade), mas gasta cerca de um terço dos tokens: serviço de código a cerca de US$ 4,72 contra US$ 9,18 no Claude Fable 5.1. Acima de 272 mil tokens de entrada na tarifa Standard, a requisição inteira paga o dobro na entrada e no cache e 1,5 vez na saída (saída de US$ 50 para US$ 75).
51. Receita econômica de operadores: o modelo caro planeja e revisa, o barato executa. Quem manteve o caro como orquestrador relatou queimar 80% da cota de 5 horas num único trabalho.
52. Para dirigir quem opera o computador: conta separada, 10 registros de teste, limite de tempo, custo medido nos 10 antes de soltar 200; rodar o mesmo trabalho 5 vezes em cada modelo e comparar custo por serviço terminado. Duas falhas medidas: completa o que não viu (detalhes que o original não tinha) e repete o mesmo gosto padrão de paleta entre projetos sem relação, então nomeie a paleta e confira contra a fonte.

## Stack e bibliotecas

| Pacote ou ferramenta | Versão e data citadas | Para que serve | Quando usar |
| --- | --- | --- | --- |
| `@anthropic-ai/claude-code` | instalação global, curso de 25/09/2026 | agente de linha de comando | sessão aberta na raiz do repositório |
| `skills` (npx) com `anthropics/skills` | commit 41bbe19, 03/09/2026 | instala skills do catálogo (`--skill frontend-design`) | uma vez por máquina; no Claude Code, `/plugin marketplace add anthropics/skills` e `/plugin install example-skills@anthropic-agent-skills` |
| skill `frontend-design` | catálogo de 03/09/2026, a mais instalada | direção estética em duas passadas | tela de marca, landing |
| skill `mcp-builder` | catálogo de 03/09/2026 | construir servidor MCP próprio | API sem contexto oficial |
| skill `skill-creator` | catálogo de 03/09/2026 | testar e reescrever descrição de skill | skill que deixou de disparar |
| skill `web-artifacts-builder` | catálogo de 03/09/2026 | protótipo num HTML só (React, Vite, Tailwind, shadcn/ui) | protótipo que viaja num arquivo; stack datada frente a React 19 e Tailwind 4 |
| `shadcn` (MCP do shadcn) | registro de componentes | copiar componente para dentro do projeto | camada 4 do contêiner |
| 21st.dev, Refero, Unicorn Studio, GetLayers, Aura | consulta de 08/09/2026 | componentes com pedido pronto, DESIGN.md de telas reais, cena animada, modelos de página, desenho por pedido | camadas 2, 4 e 5 do contêiner |
| `shiki` | 21/09/2026 | realce de código gerado na preparação do site | blocos de código técnico |
| `react` 19.2 e React Compiler | manual de set/2026 | memoização automática | projeto novo; ligar o plugin de lint |
| `eslint-plugin-react-compiler` | manual de set/2026 | acusa violação que faz o compilador desistir | sempre com React 19 |
| `zustand` / `jotai` | manual de set/2026 | estado compartilhado leve | tema, sessão, carrinho |
| `@reduxjs/toolkit` | manual de set/2026 | estado com trilha auditável | fluxo que exige histórico de cada ação |
| `@preact/signals-react` | manual de set/2026 | estado reativo fino | painel com dezenas de valores por segundo |
| `rxjs` | manual de set/2026 | fluxos de eventos combinados | cotação ao vivo com filtro e retentativa |
| `@tanstack/react-query` / `swr` | manual de set/2026 | dado de servidor com cache | qualquer lista ou perfil de que o sistema é dono |
| `nuqs` | manual de set/2026 | estado na URL | filtro, aba, ordenação, página |
| `react-aria-components` | manual de set/2026 | componentes sem estilo com comportamento pronto | quando a interação pede teclado e foco prontos |
| `msw` | manual de set/2026 | respostas falsas de API em teste | componente assíncrono e de streaming |
| `pinia` | 21/09/2026 | estado em Vue | projeto Vue |

## Receitas

Memória do projeto com política de contexto e dependência (CLAUDE.md, raiz do repositório):

```markdown
## Política de contexto de biblioteca
Antes de gerar código de qualquer biblioteca de API extensa (componentes,
gráficos, mapas, tabelas de dados, animação), verifique se há MCP ou skill
oficial configurado no projeto.
- Se HOUVER: consulte-o antes de escrever o código. Não improvise a API.
- Se NÃO houver: avise e proponha configurá-lo antes de prosseguir.

## Política de dependência nova
- Não instale pacote cujo nome você não leu na documentação oficial ou no
  registro público. Nome plausível não é nome verificado.
- Toda dependência nova entra em pedido separado, com a origem declarada.
```

Molde de CLAUDE.md de 40 a 60 linhas, com regras conferíveis:

```markdown
# CLAUDE.md
## Stack
- Next.js 16 (App Router) + React 19 + TypeScript estrito
- Tailwind v4; tokens em src/styles/tokens.css (cores em OKLCH)
## Regras de frontend
- Cor SEMPRE via token var(--color-*); nunca hex espalhado no JSX
- Toda lista trata o estado vazio; todo fetch trata loading e erro
- Texto secundário: text-slate-600 (NUNCA slate-400 sobre branco)
## Comandos
- Dev: npm run dev (porta 3000)
- Qualidade: npm run verify (tsc + lint + test) antes de cada commit
## Convenções
- Componentes em src/components, um arquivo por componente, export nomeado
```

Atalho de fluxo para auditar a tela aberta pelo MCP de browser (`.claude/commands/auditar-tela.md`):

```markdown
---
description: Audita a tela aberta no browser MCP (console, medidas, teclado) e corrige
---
Abra http://localhost:3000$ARGUMENTS no browser via MCP e:
1. Leia o console; aponte erros e warnings.
2. Meça cada texto contra o fundo e cite o que estiver fraco.
3. Teste a navegação por teclado.
4. Corrija no código, reabra a tela e confirme.
```

Contêiner de pedido com as 7 camadas (troque os nomes pelos do projeto):

```text
1. Assunto, público e tarefa
Página de matrícula da Escola de Música Clave, para pais no celular,
que querem reservar a aula experimental em três toques.
2. Sistema
Leia DESIGN.md antes de qualquer decisão visual. O vermelho do piano
(colors.primary) só no botão de reserva; fundo em colors.paper.
3. Restrições nomeadas
Sem os cinco padrões genéricos da skill frontend-design; lista completa no
DESIGN.md, seção Do's and Don'ts. Sem instalar biblioteca nova.
4. Componentes do registro
Use clave-hero e clave-card-turma, já instalados; mapeie cor, raio e fonte
para os tokens do DESIGN.md no mesmo passo.
5. Assinatura de movimento
Só a cena de onda sonora no herói, já configurada; nada de fade por seção.
6. Copy
Título: "Primeira aula com o professor, sem compromisso". Botão: "Reservar aula".
7. Crítica e aceite
Tire um print, compare com o cenário fixo matricula-01 e liste o que mudou.
Aceite: nenhum padrão da lista, botão de reserva visível sem rolar, uma só cor de ação.
```

Contêiner de cena animada (bloco 1) com crítica por print (bloco 2):

```text
Assunto: construa a cena "<nome>" para <rota>, como componente React de cliente,
dentro do bloco de laboratório do repositório.
Leia antes: DESIGN.md (tokens), a seção de animação à prova de falha do playbook
de frontend e a ficha de cena anexa.
Restrições pelo nome:
- cor só por token do tema (var(--text), var(--bg-white), var(--course-accent))
- estado base visível no HTML do servidor
- sem rede a terceiro, sem CDN, dado de demonstração dentro do módulo
- biblioteca: a do campo biblioteca da ficha; nenhuma outra sem justificativa
Componentes: invólucro CourseLiveLab e `meta` exportado (biblioteca, pacote, versão,
docsUrl, trecho de 10 a 25 linhas, 3 pontos em "observar").
Cenário fixo: roteiro quadro a quadro da ficha, com "cenário ilustrativo" onde não houver fonte.
Dado com fonte: valor, fonte, data e URL; o rótulo "medido" ou "anunciado" ao lado do número.
Entrega: código, parágrafo do que ficou de fora e print nos dois temas em 390 px e 1280 px.
Segunda passada: o tier base (figura estática) conta a mesma história? A assinatura
visual aparece em escala máxima? Qual o pior quadro em ms (houve quadro acima de 50 ms)?
```

Skill de marca com guarda (`.claude/skills/marca-lauda-advocacia/SKILL.md`):

```markdown
---
name: marca-lauda-advocacia
description: Use SEMPRE que criar ou alterar tela, componente, e-mail ou texto de interface do escritório Lauda Advocacia, mesmo que o pedido não cite marca, cor ou tom.
---
# Marca Lauda Advocacia: regras conferíveis
## Tokens (src/styles/tokens.css)
- Cor: papel #FFFFFF, tinta #14213D, lacre #8A1C1C (só na ação principal), grafite #5C5C5C
- Tipo: Source Serif 4 em tudo, uma família só; escala 14, 16, 20, 28 e 40 px
- Linha de texto até 72 caracteres; entrelinha 1,6 no corpo
## Proibições
- Eyebrow em caixa alta, metadados por ponto médio, seta no fim do botão
- Sombra em cartão, um raio único em tudo, gradiente como decoração
- Numeração 01/02/03 fora de sequência real
## Copy
- Nomear pelo que o cliente entende: "acompanhar meu processo"
- Botão diz o que acontece: "Enviar documentos" em vez de "Submeter"
- Mesmo nome no fluxo inteiro: "Agendar" gera "Agendado"
- Erro diz o que houve e como resolver, sem pedir desculpa; tela vazia convida a agir
## Guarda
- Antes de registrar alteração: npm run verify e node scripts/check-marca.mjs
```

Instalação da skill e leitura prévia:

```bash
npx skills add https://github.com/anthropics/skills --skill frontend-design
# grava em ~/.agents/skills/ e cria atalho em ~/.claude/skills/
# abra SKILL.md (frontmatter, corpo) e a pasta scripts/ antes do primeiro uso
```

Política de CSS em 3 níveis com plano B (para a memória do projeto):

```css
/* nível 2: recém-disponível entra atrás de verificação de suporte */
@supports (anchor-name: --a) {
  .dica { position-anchor: --a; }
}
/* nível 3: fora do Baseline, só sob pedido pelo nome; some em silêncio onde não existe */
```

Esqueleto de roteamento de modelo (ROTEAMENTO.md):

```markdown
| Tipo de trabalho | Modelo | Esforço | Plano B testado em |
| Formulário, listagem, cadastro | Sonnet 5 | alto | AAAA-MM-DD |
| Vitrine, hero, tela que vende | Opus 5 | alto (máximo só após uma tentativa falha) | AAAA-MM-DD |
| Etiquetar ou resumir em massa | GPT-5.6 Luna | baixo | AAAA-MM-DD |
```

## Prompts prontos

Plano de tokens em duas passadas antes de qualquer código:

```text
Use a skill frontend-design para <tela>. Briefing: assunto <...>, público <...>,
trabalho principal da tela <...>. Eixos fixos do briefing: <hero, paleta, texto>.
Eixos livres: tipografia, layout, movimento (no máximo um momento orquestrado).
Passada 1, o plano, antes de qualquer código:
- Cor: 4 a 6 hex nomeados, com a origem de cada um; ao menos um saturado de grande área.
- Tipo: famílias e papel de cada uma; escala com contraste dramático de tamanho
  (manchete ao menos 6 vezes o corpo); linha abaixo de 80 caracteres.
- Layout: uma frase, wireframe em texto e a decisão de alinhamento.
- Princípios: o que torna esta página diferente de qualquer outra do mesmo assunto.
Passada 2, a revisão: um briefing parecido, de outro negócio, daria o mesmo resultado?
Para cada item que pareceria default, diga o que mudou e por quê. Nenhum eixo livre
pode ser gasto nos cinco padrões genéricos da skill.
Só depois, o código (React e Tailwind) seguindo o plano revisado e os tokens.
Autocrítica: abra a tela, tire um print, retire um acessório que não serve ao briefing e
devolva a lista das escolhas com o motivo de cada uma.
```

Primeira rodada de um projeto: memória, skill de marca e guarda:

```text
Leia a estrutura deste projeto (package.json, tsconfig, src e estilos) e crie:
1. CLAUDE.md na raiz, com 40 a 60 linhas: stack real e versões, comandos de dev, lint,
   teste e build, convenções inferidas do código (não invente nenhuma) e regras de
   frontend concretas e verificáveis. Liste as 3 regras que eu deveria revisar.
2. Uma skill de marca em .claude/skills/marca-<nome>/SKILL.md, com descrição insistente,
   tokens, proibições (os cinco padrões automáticos, eyebrow, seta no botão), regras de
   copy e a linha de guarda.
3. Um hook que, antes de cada commit, roda npm run verify e scripts/check-marca.mjs, e
   um check-marca.mjs que reprova hex fora dos tokens, "Submeter", seta no fim do botão
   e fade de entrada em seção.
Depois force um erro de propósito (botão com seta) e mostre a guarda barrando o commit.
```

Pedido em contêiner para uma tela nova, a partir de arquivos já existentes:

```text
Monte a tela <rota> com as 7 camadas: assunto, público e tarefa em 3 linhas; leia
DESIGN.md antes de qualquer decisão visual; restrições pelo nome (cinco padrões da
skill, nenhuma biblioteca nova); componentes do registro <a, b> mapeados aos tokens;
uma assinatura de movimento no hero e nada de fade por seção; copy <título, botão>;
crítica com print contra o cenário fixo <nome> listando o que mudou. Se este pedido
não couber em 10 linhas, diga o que deveria estar num arquivo.
```

Migração em plan mode:

```text
Entre em plan mode. Quero migrar todas as cores hardcoded (hex no JSX) para tokens
var(--color-*). NÃO edite nada. Varra src/, liste cada arquivo com cor hardcoded e o
token equivalente, sinalize os hex sem token (preciso decidir) e proponha a ordem de
migração com os pontos de risco. Só edite depois que eu aprovar o plano.
```

## Anti-padrões

- Pedir "uma animação legal" ou "uma página moderna e limpa": o agente converge para a média da web.
- Pedido em texto solto: cores e fontes descritas de memória, diferentes a cada rodada, sem cenário fixo para comparar.
- Regra de marca escrita só no CLAUDE.md, sem guarda: o agente esquece no meio da sessão e o "Submeter" chega ao cliente.
- Regra genérica ("escreva bom código", "seja consistente") em vez de estado conferível no arquivo pronto.
- Memória do projeto longa demais: cada linha é cobrada como contexto em todo turno.
- Instalar pacote sugerido sem abrir a página dele no registro oficial; instalar plugin como se fosse skill; instalar no escopo do usuário o que só vale para um projeto.
- Dez skills com descrição vaga: 1.000 palavras de contexto em todo turno sem disparo útil.
- Gastar o eixo livre num dos 5 padrões automáticos (creme com terracota, quase-preto com verde-ácido, jornal, kit SaaS, acabamento de template).
- Movimento de entrada em toda seção; seta no fim do botão; eyebrow em caixa alta; numeração 01 02 03 sem sequência.
- Componente do registro colado com o azul e o raio do autor.
- `useMemo` e `useCallback` espalhados em React 19; estado derivado guardado em `useState`; filtro e aba em estado local em vez da URL; `key` por índice.
- Fonte de modelo escolhida por percentual isolado de slide; preço de tabela de seis meses atrás; custo por token no lugar de custo por tarefa.
- Esforço máximo como padrão do dia a dia; modelo caro como orquestrador de tudo.
- Tema pronto decidindo a hierarquia do briefing; modelo de pedido comprado devolvendo a mesma tela a todos os compradores.
- Aceitar o print do agente como prova sem abrir no celular real.

## Referências

- https://github.com/anthropics/skills (frontend-design, mcp-builder, skill-creator, web-artifacts-builder, theme-factory, pdf)
- https://aura.build/learn/introduction
- https://vercel.com/blog/how-our-agents-build-on-brand-pages-with-design-md
- https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro
- https://www.usenix.org/conference/usenixsecurity25/presentation/spracklen
- https://www.lasso.security/blog/ai-package-hallucinations
- https://shiki.style/guide/
- https://platform.claude.com/docs/en/about-claude/pricing
- https://ai.google.dev/gemini-api/docs/pricing
- https://docs.x.ai/developers/pricing
- https://docs.x.ai/developers/models/grok-4.6
- https://developers.openai.com/api/docs/models/gpt-6-astra
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules
- https://www.typescriptlang.org/docs/
- https://github.com/pmndrs/zustand
- https://ui.shadcn.com/docs/mcp
- https://styles.refero.design, https://21st.dev, https://unicorn.studio/unicornstudio-llms.txt, https://getlayers.ai
