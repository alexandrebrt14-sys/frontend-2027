---
name: diagramas-e-formatos
description: Domínio diagramas do frontend-2027. Separa diagrama técnico mantido como código (Mermaid, D2, Graphviz, editor de fluxo) de peça de comunicação nos 18 formatos da galeria (blueprint, roadmap, matriz, fluxograma, infográfico, canvas, camadas, ciclo, iceberg, árvore, linha do tempo, funil, mapa mental, raias e outros) e de rede de nós (React Flow com layout em camadas pelo ELK, Sigma, cosmos.gl), com quadros, matrizes 2x2 e SVG legível. Inclui os 14 tipos da UML 2.5 escolhidos pela pergunta, com o jeito de cada um se mover, linha do tempo de sequência com ativações e checagem de máquina de estados. Use quando o pedido for diagrama, fluxograma, arquitetura, C4, UML, diagrama de sequência, máquina de estados, infográfico, roadmap, funil, matriz, canvas, linha do tempo, mapa mental, quadro, whiteboard, grafo, rede, editor de fluxo, simulador de processo ou layout automático de nós.
---

# Diagramas e formatos

> **Gosto do dono primeiro.** Antes de desenhar, leia `estilo-aprovado.md`, da skill `direcao-de-arte` (instalado em `~/.claude/skills/direcao-de-arte/estilo-aprovado.md`). Ele guarda o que o Alexandre aprovou e recusou, com imagens de referência: elegância de consultoria, um acento laranja queimado, uma ideia por imagem, pouca coisa na tela e movimento contínuo e fluido. Onde esta skill e o guia divergirem nas peças dele, vale o guia.

Domínio `diagramas`. Módulos em `src/algoritmos/diagramas/`: `diagramas`, `formatos`, `quadros`, `grafos`, `svg-legivel` e `uml`.

## Sequência

0. **Toda seção ganha um visual** (`visualPlan` do domínio dados, guia 45): quando o plano pede fluxo, diagrama ou linha do tempo, esta skill desenha, em SVG inline com o tema da paleta e empilhado no celular.
1. **Separar a peça.** Há três caminhos:
   - diagrama técnico mantido como código: `diagramTool`. Se alguém salva ou volta a editar, vai para um editor; até uma dúzia de elementos, Mermaid; acima disso, D2 ou Graphviz;
   - peça de comunicação: `chooseVisualFormat`;
   - rede com mais de 300 nós: `graphEngine`.
2. **Formato visual** (`chooseVisualFormat`; `node src/cli.mjs formato --intencao "..."`). A intenção escolhe um dos 18 formatos de `FORMATOS_VISUAIS`, por exemplo:

   | Intenção | Formato |
   |---|---|
   | causa escondida | iceberg |
   | entregas por mês | roadmap |
   | perda por etapa | funil |
   | passagem entre áreas | raias |
3. **Tetos** (`diagramLimitCheck`):
   - fluxograma: 15 caixas;
   - sequência: 8 mensagens;
   - raias: 5;
   - organograma: 4 níveis;
   - ER: 15 tabelas;
   - Venn: 3 conjuntos;
   - grafo de força: pelo menos 20 nós.
4. **Prompt visual** (`buildVisualPrompt`; `formato --id <formato>`). São seis blocos: contexto, dados, estilo visual, regras, formato de saída e critério de pronto.
   - Escala da galeria (`ESCALA_GALERIA`): título de 42 a 56 px, números de 54 a 64 px e notas de 14 a 18 px.
   - Rótulos dentro de forma têm até 6 palavras.
   - A peça tem 2.400 px ou mais.
   - A paleta da galeria é `PALETA_GALERIA`.
5. **Quadros e matrizes:**
   - `boardLayout` monta o calendário editorial em 5 raias, a retrospectiva em 6 grupos de 3 colunas e o quadro de GEO em 6 colunas;
   - `CAMPOS_CARTAO` dá os campos de cada cartão;
   - `matrix2x2` põe esforço no eixo X e impacto no eixo Y, de 1 a 5 (ganho rápido quando o impacto é 4 ou mais e o esforço até 3);
   - `weightedMatrix` soma nota vezes peso;
   - `validateTimeline` confere de 5 a 9 marcos.
6. **Grafo** (`graphEngine`, `sigmaSettings`, `nodeSize`):
   - React Flow até 300 nós;
   - d3-force em Canvas até 3 mil;
   - Cytoscape até 8 mil;
   - Sigma em WebGL até 100 mil;
   - cosmos.gl na GPU acima disso.

   O layout de força roda em Web Worker.

   **Layout do editor de fluxo** (`flowLayout`). Para fluxos em camadas, o ELK (`elkjs` 0.12.2) calcula posições e arestas ortogonais (`elk.algorithm: layered`, `INCLUDE_CHILDREN` para grupos aninhados). O React Flow pode desenhar e editar o resultado. Árvore sem grupos vai para o dagre, e posição arrumada pela pessoa vence o automático. O ELK levou 30 ms com 60 nós e 56 ms com 120 num desktop em 01/12/2026.

   - **Cenários conhecidos de antemão.** Calcule posições e arestas no build e incorpore o SVG ou as coordenadas ao HTML. O seletor troca entre resultados já calculados.
   - **Grafo alterado por entradas novas.** Use `elkjs/lib/elk-api.js` com `elk-worker.min.js` em um Web Worker. Se o portal precisar calcular mais de 60 nós no navegador, use o Worker também. Hospede o script do Worker na mesma origem quando a política de segurança permitir. No piloto de HTML único, o script do Worker fica no próprio arquivo e vira uma URL de `Blob`. O bundle da página entra como script clássico. Se o Worker estiver indisponível, mostre uma lista interativa das etapas.

   Registre no PR a versão, a origem e a licença do ELK (`EPL-2.0 OR GPL-3.0-or-later`). Inclua os avisos de licença do pacote no arquivo distribuído.
7. **SVG legível** (`effectiveFontPx`, `fontFixFactor`, `wrapLabel`): letra efetiva de pelo menos 12 px na tela. O fator de correção é o teto de 12 dividido pela menor letra.

Editor de fluxo: `refuseConnection` recusa ciclo, duplicata e par proibido, e `incompletePath` aponta os nós soltos.

8. **UML pela pergunta** (`umlForQuestion`, `UML_DIAGRAMAS`): os 14 tipos da UML 2.5 em três famílias, cada um com a pergunta que responde, o jeito de se mover com o sistema rodando, a ferramenta estática (Mermaid, D2, PlantUML) e a viva.
   - sequência: quem chama quem e em que ordem; a mensagem percorre a seta e a barra de ativação cresce até o retorno (`sequenceTimeline` calcula ativações aninhadas, assíncronas e retornos, e acusa retorno sem chamada);
   - máquina de estados: em que etapa algo está; com frota, conta quantos estão em cada estado (`stateMachineCheck` acusa estado inalcançável, sem saída e evento ambíguo);
   - atividade, componentes e implantação: fichas e pacotes correm pelos passos e conectores.

   UML que se mexe com os eventos de uma simulação ao vivo é da categoria `sistemas-vivos` (skill `cenas-da-maquina`, guia 55 de imersivo); UML mantido como código e visto parado fica aqui.

9. **Fluxo de agentes animado:** quando o fluxograma ou a sequência mostra agentes trabalhando (cartão que sai do orquestrador, chamada de ferramenta, reprovação que volta, entrega), siga o catálogo de momentos do guia 57 de imersivo, `orientacoes/imersivo/57-animacoes-de-agentes-em-execucao.md`: só a etapa ativa no acento, pacotes apenas pelas ligações reais e o erro como marca de revisão laranja.

## Executar

- `diagramas`: técnico.
- `formatos-visuais`: peça.
- `grafos-rede`: rede.

## Boa escrita

O formato nasce da dificuldade do leitor: parágrafo para causa, lista para itens, tabela para comparar, passos para sequência. A legenda do diagrama abre pela conclusão e cada rótulo de nó é substantivo ou verbo concreto.

## Profundidade

`orientacoes/diagramas/README.md`. Os principais são o 19 (galeria de 18 formatos) e o 30 (diagramas). Receitas: `receitas/diagramas/`, com os 54 prompts da galeria, `formatos.json`, os diagramas do leadlovers e os mapas.
