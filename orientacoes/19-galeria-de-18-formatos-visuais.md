# Galeria de 18 formatos visuais
Fonte: curso Claude Sheets, Whiteboards e Data, capítulo 12 (11/11/2026).

## Essência

O mesmo conteúdo muda de efeito conforme o formato: um churn em iceberg convence mais que uma lista, uma automação em fluxograma revela o caminho que ninguém desenhou, um roadmap em trilhas mostra quem depende de quem. A galeria tem 18 formatos e cada um recebe um pedido em três degraus: (1) o quadro montado no Whiteboards, (2) a partir de dados no Sheets ou no Data, com o resultado levado ao quadro, e (3) a versão final de alta fidelidade em SVG ou HTML (ou no Claude Design), exportada em PNG com 2.400 px ou mais de largura. Todo prompt visual declara a mesma coisa: a gramática do formato, a paleta em hexadecimal, a tipografia com tamanhos, os ícones por conceito, as regras de composição, o erro comum a evitar e o critério de pronto. Este guia traz a anatomia de cada formato, as regras gerais da galeria, um prompt modelo por formato e o que há de visual na biblioteca de prompts e no projeto de 5 dias. Os 54 prompts literais do curso estão em `receitas/formatos-visuais/prompts-galeria.md` e o índice em `receitas/formatos-visuais/formatos.json`.

## Regras de construção

Regras gerais da galeria, válidas para qualquer um dos 18 formatos.

1. Nomeie o formato com a palavra do ofício e peça a "gramática" dele: "use a gramática de iceberg", "use a gramática de canvas". O nome carrega as convenções (linha d'água, grade 3×3, raias) e poupa descrição.
2. Peça em 3 degraus, sempre na mesma ordem: quadro rápido (Whiteboards, para pensar e revisar), dados primeiro (Sheets com fórmulas revisáveis ou Data com SQL visível, depois o quadro) e versão final (SVG ou HTML em alta fidelidade). O degrau 3 é o que se apresenta; os dois primeiros são o rascunho que o time ainda mexe.
3. Declare o formato do arquivo final: largura mínima de 2.400 px, SVG ou HTML com SVG embutido, exportável em PNG de alta resolução, proporção 16:9 quando for slide (o curso aplica 16:9 a roadmap, camadas, ciclo, diagrama, sketchnote, iceberg, vista explodida, árvore, linha do tempo, funil, mapa mental e raias). Se usar HTML, o CSS completo vai dentro do próprio artefato.
4. Estruture todo pedido em blocos com tags: `<contexto>` (quem, quando, para quê), `<dados>` (números e fatos; tudo fora deles é suposição), `<estilo_visual>` (paleta, tipografia, ícones, hierarquia), `<regras>` (numeradas), "Formato de saída" e "Critério de pronto" (lista verificável).
5. Paleta em hexadecimal, no máximo 6 a 7 cores com papel definido. Base da galeria: roxo #6B2BD9 (estrutura, marca), rosa #FF3D7F (destaque, perda, gargalo, atenção), verde #16A34A ou #12B76A (sucesso, avanço), azul #2563EB (dados), amarelo ou laranja #F59E0B (espera, alerta), grafite #111827 ou #1F2937 (texto), cinza claro #F3F4F6 ou #F7F4FF (fundo). Cor sempre significa algo e a legenda diz o quê.
6. Tipografia sem serifa (Inter, Sora ou Arial; manuscrita legível, como Patrick Hand ou Comic Neue, só em handwritten e sketchnote; fonte monoespaçada para SQL). Tamanhos declarados por nível, em escala decrescente. Quadro: título 28 a 36 px, grupos ou raias 18 a 22 px, itens 15 a 18 px, notas 12 a 14 px. Versão final: título 42 a 56 px, subtítulo 22 a 28 px, itens 18 a 26 px, notas 14 a 18 px, números de destaque 54 a 64 px.
7. Texto curto dentro das formas: no máximo 6 palavras por rótulo (7 em blueprint de onboarding). Detalhe vai em nota lateral, legenda ou cartão anexado, nunca dentro da peça.
8. Ícone de linha por conceito, listado no pedido ("megafone para anúncio, envelope para e-mail, balão para WhatsApp, velocímetro para pontuação"). Nome do ícone junto do conceito evita sorteio de símbolos.
9. Hierarquia por tamanho e por cor: um elemento dominante por tela (título ou número), cartões alinhados em grade, espaço em branco generoso entre grupos, sombra suave e cantos arredondados na versão final.
10. Todo cartão ou peça carrega dono por papel (nunca nome de pessoa) e data. Todo dado ou fato não fornecido leva a marca `[validar]` e as suposições ganham área ou caixa própria.
11. Toda seta liga origem e destino; toda linha que não leva a nada sai. Conectores ortogonais ou curvas limpas, sem cruzamento quando possível; use barramentos horizontais para reduzir cruzamentos.
12. Todo pedido nomeia o erro comum do formato ("evite o erro comum de iceberg: colocar solução como causa") e o critério de pronto o verifica.
13. Revisão localizada: monte o quadro em áreas selecionáveis (bloco do canvas, trilha do roadmap, camada, área Gargalos) e peça "selecione a área X e revise só ela", para não refazer o quadro inteiro.
14. Grupos por tema no quadro (por pilar, por fase, por raia, por ramo), com legenda de cores num canto fixo e rodapé com data, área responsável e a nota "números ilustrativos para treino" quando for o caso.
15. Exportação: no Whiteboards, Share > Export > PNG; em artefato HTML ou SVG, exportar a 2.400 px ou mais; no Claude Design, PNG de alta resolução.
16. Lente exuberante: a versão final aceita profundidade (perspectiva isométrica e 3/4, sombra realista, vidro translúcido, gradiente da raiz para as pontas, glow no caminho crítico) e movimento no HTML (setas que fluem, barra que cresce, camada que sobe) desde que respeite a hierarquia, o texto curto e a legenda das regras acima.

## Formatos visuais

Tabela resumo dos 18 formatos (exemplo da leadlovers entre parênteses).

| Formato | Quando usar | Composição | Elementos obrigatórios |
|---|---|---|---|
| Blueprint | Mostrar como as peças de um sistema se encaixam, com medidas (Máquina de Vendas) | Cianotipo com grade milimetrada, módulos numerados, cotas e carimbo | Grade, cotas, legenda, carimbo, setas de dependência |
| Roadmap | Combinar o que cada área entrega em cada mês e as dependências (Q1 de 2027) | Trilhas por área x colunas de mês, barras por status | Trilhas, barras coloridas, marcos em losango, faixa de agora, legenda |
| Handwritten | Registrar conversa rápida com cara de reunião (retrospectiva Black Friday) | Quadro branco ou caderno, 3 colunas, post-its | Post-its, círculos, sublinhados, até 5 blocos |
| Decision matrix | Escolher entre opções com critérios e pesos (canal para leads frios) | Opções x critérios, pesos no cabeçalho, 2×2 ao lado | Pesos, notas 1 a 5, total ponderado, vencedor |
| Flowchart | Desenhar automação passo a passo (nutrição pós-webinar) | Fluxo vertical ou horizontal com formas padrão | Oval, retângulo, losango Sim/Não, relógio, fim claro |
| Infographic | Explicar um tema com poucos números grandes (entregabilidade) | Coluna vertical em Z, cartões numerados | 3 a 4 números com denominador, ícones, rodapé com fonte |
| Canvas | Pensar um negócio inteiro em blocos fixos (Lean Canvas) | Grade 3×3 de 9 blocos | Título, ícone e 3 a 5 post-its por bloco |
| Layers | Mostrar o que sustenta o quê (pilha da plataforma) | Camadas isométricas empilhadas | Nome, ícone, componentes, setas laterais |
| Cycle | Explicar algo que se realimenta (ciclo de vida) | Anel horário de 5 a 6 etapas, objetivo no centro | Setas, indicador, dono, retorno ao início |
| Diagram | Mostrar quem conversa com quem (mapa de integrações) | Nós ligados por conectores com verbo, clusters | Ícone, verbo, legenda de nós |
| Sketchnotes | Resumir palestra de forma memorável (webinar WhatsApp) | Anotação à mão, 5 containers | Banner, bonecos de palito, setas curvas, poucas cores |
| Iceberg | Separar sintoma de causa (por que cancelam) | Linha d'água, 2 a 3 itens acima, 5 a 8 abaixo | Escala de profundidade, ícones, causas |
| Exploded view | Mostrar as peças de um objeto (anatomia da landing page) | Perspectiva 3/4, eixo de explosão, legenda ao lado | Linhas-guia tracejadas, números, legenda numerada |
| Tree | Quebrar resultado em fatores, decisões ou causas (MRR) | Raiz e ramos, valor por nó | Raiz, funções por nível, folhas, legenda |
| Timeline | Marcos em ordem com datas e donos (14 dias de ativação) | Eixo horizontal, cartões alternados | Faixa Hoje, cor por fase, ícone por marco |
| Funil | Achar a etapa em que mais gente sai (teste grátis ao pagante) | Funil vertical de 7 etapas | Volumes, taxas, maior perda destacada, ações ao lado |
| Mapa mental | Abrir tema em ideias antes de escrever (pauta de blog) | Centro e 7 ramos radiais | Ramos coloridos, ícones, espessura decrescente |
| Swimlane | Passagem de bastão entre áreas (lead ao cliente ativo) | Raias horizontais, passos da esquerda para a direita | SLA por seta, gargalo destacado, legenda |

### 1. Blueprint (planta técnica)

- Definição: planta de engenharia em cianotipo aplicada a um funil ou operação; mostra cada peça, o volume entre elas e quem responde.
- Quando usar: explicar um sistema com dependências a quem decide (pré-vendas, melhoria de ativação, programa de agências).
- Composição: grade milimetrada ao fundo; 8 a 10 módulos numerados em leitura esquerda para direita; setas de fluxo e barramentos horizontais; cotas de tempo nas bordas externas (D+0, D+1, D0-D14); grupos por pilar (captação, relacionamento, vendas, retenção) ou por frente (configuração, primeira campanha, ativação, valor); legenda de símbolos à esquerda; carimbo de folha no canto inferior direito.
- Elementos obrigatórios: peças numeradas com rótulo de até 6 palavras (7 no onboarding), dono por papel e data, cotas, legenda, carimbo (título, versão v1 ou vFinal, data, responsável), caminho crítico em destaque.
- Paleta e tipografia: fundo #0B3D91, linhas #FFFFFF, grade #7FB3FF a 25% de opacidade (variantes #89BFFF, #75AAFF), roxo #6B2BD9 para produto, rosa #FF3D7F para caminho crítico ou risco, verde #00C2A8 para sinal de sucesso, neutros #EAF2FF; sans técnica (Inter, IBM Plex Sans); título 30 a 32, peças 17 a 18, cotas 13 a 14, notas 12; versão final com largura mínima de 2.400 px.
- Erros: excesso de texto dentro da planta; misturar etapa e métrica no mesmo bloco; linhas cruzadas demais.
- Versão potente: cianotipo com brilho fino nas linhas do caminho crítico, módulos com sombra de relevo e o carimbo como elemento gráfico forte.

### 2. Roadmap

- Definição: tempo e responsabilidade numa só tela; trilhas por área, barras por iniciativa, marcos em losango.
- Quando usar: combinar entregas por área e mês, expor dependências e risco (Q1 de 2027, canal de agências).
- Composição: colunas de mês (Jan, Fev, Mar ou Dez/2026 a Mar/2027); uma trilha horizontal por área (produto, marketing de aquisição, conteúdo e SEO/GEO, CS, dados, liderança); barras empilhadas com respiro vertical, sem sobreposição no mesmo trilho; faixa vertical de agora na data atual; setas finas de dependência; legenda de status no topo direito.
- Elementos obrigatórios: barra com status, dono por papel e período; marcos em losango; faixa de agora; legenda fixa.
- Paleta e tipografia: planejado #6B2BD9, em curso #FF3D7F, entregue #00A86B, em risco #E65100; fundo #F8FAFC (ou #FFFFFF), cartões #FFFFFF, texto #111827, linhas #CBD5E1 ou #E5E7EB, faixa de agora #DBEAFE ou #FFF1F2; Inter; título 30, meses 18, áreas 16, barras 14; ícones de linha (chip para IA, bússola para GEO, headset para CS).
- Erros: barra virar lista de tarefas (detalhe vai em nota lateral); esconder dependências; sobrepor barras.
- Versão potente: barras com gradiente de progresso, losangos com halo e dependências centrais (white-label, multiconta) com contorno luminoso.

### 3. Handwritten (escrito à mão)

- Definição: rascunho vivo em quadro branco ou caderno, que o time ainda pode mexer.
- Quando usar: retrospectiva, brainstorm de pauta, ata visual de reunião semanal.
- Composição: 3 colunas (Deu certo, Não funcionou, Próximos passos) ou grupos por pilar; no máximo 5 blocos principais; post-its amarelos para aprendizados, círculos vermelhos para atenção, sublinhados azuis para ações; bloco "Ideias para 2027" separado para seleção.
- Elementos obrigatórios: título grande manuscrito, poucos itens por área, setas, círculos, sublinhados, ícones desenhados, mini legenda.
- Paleta e tipografia: quadro #FFFFFF com textura leve, caderno #FFFDF7 com linhas #E5E7EB, caneta preta #111827, azul #2563EB, vermelha #DC2626, post-it #FFF59D, rosa claro #FFE4EF para dúvidas, verde #DCFCE7 para compromissos; manuscrita legível (Patrick Hand, Comic Neue); título 32 a 36, grupos 20 a 24, post-its 16 a 18, notas 15.
- Erros: excesso de itens pequenos; levar a planilha inteira ao quadro (só as ideias priorizadas); letra pequena demais.
- Versão potente: sombras nos post-its, textura de hidrográfica, leve inclinação aleatória dos papéis.

### 4. Decision matrix (matriz de decisão)

- Definição: tabela em que cada critério tem peso, cada opção tem nota e o total sai de uma conta conferível; variante 2×2 esforço × impacto.
- Quando usar: escolher canal, nicho ou iniciativa sem achismo.
- Composição: opções nas linhas, critérios nas colunas, peso no cabeçalho, nota de 1 a 5 por célula em bolinhas coloridas, total ponderado, linha vencedora destacada (troféu ou medalha); ao lado, 2×2 com eixo X esforço e eixo Y impacto, quatro quadrantes (ganho rápido, aposta estratégica, melhoria leve ou cuidado operacional, baixa prioridade), bolhas numeradas e tabela lateral. Regra do Sheets: prioridade = impacto - esforço; ganho rápido se impacto >= 4 e esforço <= 3; aposta estratégica se impacto >= 4 e esforço > 3; melhoria leve se impacto < 4 e esforço <= 3; senão baixa prioridade.
- Elementos obrigatórios: pesos visíveis, total ponderado, vencedor, escala de cor clara entre nota alta e baixa, bloco de suposições [validar].
- Paleta e tipografia: roxo #6B2BD9, rosa #FF3D7F, verde #17A673, amarelo #F5B700 ou #F59E0B, cinza escuro #1F2937, cinza claro #F3F4F6; Inter ou Sora; título 28 a 44, cabeçalho 18, célula 15 a 20.
- Erros: somar notas sem aplicar pesos; inverter os eixos do 2×2; cores parecidas para notas altas e baixas.
- Versão potente: células com bolhas de tamanho proporcional à nota e quadrante vencedor com brilho.

### 5. Flowchart (fluxograma)

- Definição: formato natural da automação, do gatilho ao fim, com decisões de sim ou não.
- Quando usar: nutrição pós-webinar, triagem de ticket, passagem de lead ao comercial.
- Composição: de cima para baixo ou da esquerda para a direita; conectores ortogonais sem cruzamento; ramos com espaço em branco; versão final com raias por área (marketing de aquisição, dados, comercial).
- Elementos obrigatórios: oval (início e fim), retângulo (ação), losango (decisão escrita como pergunta, saídas Sim e Não), paralelogramo (dado), relógio (espera), legenda, nota de dono por papel; todo ramo termina em resolução ou encaminhamento; todo Não tem destino.
- Paleta e tipografia: ações #6B2BD9, decisões #FF3D7F, dados #2563EB, espera #F59E0B, texto #111827 ou #1F2937, fundo #F9FAFB, #F3F4F6 ou #FFFFFF; Inter ou Sora; título 28 a 42, formas 15 a 18, rótulos de seta 13 a 15. No Sheets, formatação condicional por `tipo_bloco`.
- Erros: ação dentro de losango; caminho sem fim; Não sem destino.
- Versão potente: setas animadas no HTML e raias com fundo em degradê sutil por área.

### 6. Infographic (infográfico)

- Definição: resumo para ler em segundos; título forte, poucos números com rótulo e ícones que contam a ideia.
- Quando usar: entregabilidade, resultado de trimestre, comparação de planos.
- Composição: coluna vertical, leitura em Z; título; 3 a 4 números grandes com rótulo e denominador; 4 seções numeradas em cartões de cantos arredondados; comparação lado a lado (antes/depois, janeiro × março, Starter × Essential); chamada final; rodapé com fonte e data.
- Elementos obrigatórios: números com denominador e base de comparação, ícones de linha com metáfora clara, rodapé, notas [validar].
- Paleta e tipografia: roxo #6B2BD9, rosa #FF3D7F, verde #16A34A, azul #2563EB, amarelo #F59E0B, cinza escuro #111827, cinza claro #F3F4F6, branco; Inter ou Sora; título 34 a 46, números 54 a 64, seções 20 a 26, corpo 15 a 18, rodapé 12 a 14.
- Erros: número grande sem denominador; misturar taxa, volume e custo no mesmo eixo; virar tabela longa.
- Versão potente: números gigantes com gradiente roxo para rosa, anéis de progresso e cartões com vidro.

### 7. Canvas

- Definição: modelo inteiro numa tela, em blocos fixos; cada bloco aceita poucos post-its, o que força a síntese.
- Quando usar: Lean Canvas, Value Proposition Canvas, canvas de campanha.
- Composição: grade 3×3 de 9 blocos (Lean: problema, solução, segmento, canais, receita, custos, métricas, vantagem, proposta; campanha: objetivo, público, promessa, oferta, canais, mensagem, automações, métricas, riscos); Value Proposition Canvas: círculo do cliente à esquerda (tarefas, dores, ganhos) e quadrado da oferta à direita (produtos e serviços, aliviadores, criadores de ganho). Faixa superior com título, data e área; nota lateral de perguntas para validação.
- Elementos obrigatórios: título e ícone por bloco, 3 a 5 post-its curtos, legenda de cores e de prioridade.
- Paleta e tipografia: roxo #6B2BD9 para títulos, rosa #FF3D7F para destaques, verde #18A058 para ganhos, amarelo #FFB020 para dores, fundo #F7F5FF, #F8F7FC ou #FBFAFF, texto #1F1F29; Inter ou Arial; título 28 a 44, bloco 18 a 24, post-its 15 a 16.
- Erros: parágrafos dentro dos blocos; misturar dor do cliente com funcionalidade do produto; cronograma no lugar de estratégia.
- Versão potente: blocos com sombra suave e iluminação sutil, post-its com leve rotação e cor por prioridade.

### 8. Layers (camadas)

- Definição: sistema em que cada nível depende do de baixo, em pilha isométrica.
- Quando usar: apresentar plataforma, entregabilidade ou pilha de dados a quem não vê a parte técnica.
- Composição: 4 a 5 camadas em perspectiva isométrica, experiência do usuário no topo e infraestrutura na base; nome, ícone e 2 a 4 componentes por camada; setas laterais grossas com a entrega à camada de cima; legenda (base, operação, inteligência, experiência); cartões de SQL anexados à lateral quando houver dados.
- Elementos obrigatórios: ordem correta (infraestrutura embaixo), setas de entrega, sombra de profundidade, donos e datas, origem dos dados visível.
- Paleta e tipografia: roxo #6B2BD9, rosa #FF3D7F, azul #2F80ED ou #173B7A, verde #18A058, ciano #28C7FA, laranja #F2994A para alerta, fundo #F7F5FF; Inter ou Arial; título 34 a 46, camada 22 a 26, componente 15 a 17, SQL 13 a 14 monoespaçada.
- Erros: inverter a ordem; tratar conteúdo como base técnica; gráfico sem origem dos dados.
- Versão potente: camadas translúcidas de vidro do rosa ao roxo com reflexo e sombra realista.

### 9. Cycle (ciclo)

- Definição: processo sem fim, em que a última etapa alimenta a primeira.
- Quando usar: retenção, conteúdo GEO, experimentos semanais de CRO.
- Composição: anel largo de 5 a 6 etapas, setas no sentido horário, objetivo ou foco no centro, etapa com ícone, nome, indicador e dono; legenda de risco, ação e indicador; cartões de SQL laterais quando houver dados; caixa lateral de foco na versão final.
- Elementos obrigatórios: retorno à primeira etapa, número grande por etapa (versão final), centro forte, indicador de resultado que gera próximo backlog.
- Paleta e tipografia: roxo #6B2BD9, rosa #FF3D7F, verde #18A058, amarelo #FFB020, azul #2F80ED, fundo #F8F6FF a #FBFAFF; Inter ou Arial; título 36 a 46, etapa 21 a 24, indicador 15 a 16, centro 20 a 22.
- Erros: linha do tempo sem retorno; medir só tráfego e ignorar citação em IA; encerrar no resultado sem backlog.
- Versão potente: anel espesso com gradiente contínuo e seta pulsante.

### 10. Diagram (diagrama de relações)

- Definição: nós ligados por conectores que têm verbo; o verbo transforma o desenho em explicação.
- Quando usar: mapa de integrações, entidade da marca para GEO, RACI.
- Composição: nó central (a plataforma) e satélites agrupados por cor (plataforma, canais, dados, pagamento); clusters com espaço entre eles (Identidade, Controladora, Produtos, Categoria, IA, Mercado); linhas sem cruzamento; legenda de tipos de nó; bloco lateral "Suposições [validar]".
- Elementos obrigatórios: ícone e rótulo por nó, verbo no conector (captura, conversa, atrai, mede, cobra, avisa), origem e destino em toda linha, tipo de nó separando marca, produto e categoria.
- Paleta e tipografia: roxo #6B2BD9 plataforma ou marca, rosa #FF3D7F canais ou produtos, azul #2563EB dados, verde #16A34A pagamento, amarelo #F59E0B evidências, fundo #F3F4F6 ou #F9FAFB; Inter; título 32 a 44, grupos 22, nós 15 a 20, conectores 12 a 14; cartões grandes e linhas curvas na versão final.
- Erros: linha solta sem origem, destino ou verbo; misturar marca, produto e categoria sem tipo; duas áreas aprovadoras na mesma tarefa (RACI).
- Versão potente: fundo escuro com nós luminosos e fluxo animado nos conectores.

### 11. Sketchnotes

- Definição: anotação visual feita à mão, com desenhos simples e frases curtas.
- Quando usar: resumir webinar, treinamento ou kickoff para o time lembrar dias depois.
- Composição: banner de título; 5 containers desenhados; bonecos de palito; setas curvas; linha do tempo ou rotina quando couber; chamada final; caixa de [validar]; donos e datas em letra pequena no rodapé dos blocos.
- Elementos obrigatórios: poucas cores com destaque frio (roxo) e quente (rosa), riscos em rosa e vitórias em roxo, ícones simples, frases curtas.
- Paleta e tipografia: preto #111827, roxo #6B2BD9, rosa #FF3D7F, azul frio #2563EB, fundo #FFF7ED, #F9FAFB ou #FFFFFF, cinza #6B7280 ou #E5E7EB; manuscrita legível e sans para números; título 38 a 56, chamadas 26 a 34, notas 17 a 22; palco 16:9 na versão final.
- Erros: texto longo que parece ata; tabela copiada; encher de números e perder a história.
- Versão potente: traço de caneta com espessura variável e banners em relevo de papel.

### 12. Iceberg

- Definição: o problema visível é só a ponta; as causas vêm do raso ao profundo.
- Quando usar: churn, o que roda por trás de uma página, sinais de entidade em GEO.
- Composição: linha d'água; acima, 2 a 3 itens que todos veem; abaixo, 5 a 8 causas em profundidade crescente; escala lateral de superfície a raiz; ícone por item; caixa de suposições.
- Elementos obrigatórios: escala de profundidade, donos por papel e datas pequenas, causas (nunca soluções) abaixo, sintomas acima.
- Paleta e tipografia: sintomas rosa #FF3D7F, alertas estratégicos roxo #6B2BD9, água azul #2563EB, #0EA5E9 ou #DBEAFE, gelo #E5E7EB ou #E0F2FE, fundo #F8FAFC ou #FFFFFF; Inter; título 34 a 48, itens acima 20 a 26, causas 16 a 21, escala 13; composição 16:9 na versão final.
- Erros: solução como causa; misturar bastidor técnico com benefício visível; tática solta sem ligação com o sinal de entidade.
- Versão potente: degradê de água do claro ao abissal, bolhas e luz descendo.

### 13. Exploded view (vista explodida)

- Definição: objeto desmontado em peças que mantêm a ordem de encaixe.
- Quando usar: anatomia de landing page, e-mail de campanha, Máquina de Vendas.
- Composição: perspectiva 3/4; peças ao longo de um eixo (diagonal esquerda para direita, vertical inclinado ou horizontal); linhas-guia tracejadas até números; legenda numerada ao lado com função, dono e data; profundidade leve com sombra suave.
- Elementos obrigatórios: objeto único desmontado (não lista plana), números, legenda fora das peças, respiro entre módulos.
- Paleta e tipografia: roxo #6B2BD9, rosa #FF3D7F, fundo #F7F4FF ou #15121F, cartões #FFFFFF, linhas #8A8FA3 ou #D8D3EA, texto #1F1F29; Inter ou Arial; título 30 a 56, números 20 a 34, legenda 15 a 24, microtexto 13.
- Erros: empilhar peças como lista plana; misturar legenda com as peças; desenhar fluxo simples.
- Versão potente: painéis de vidro numerados flutuando sobre uma tela de notebook, com reflexo e sombra no chão.

### 14. Tree (árvore)

- Definição: desce de um resultado para o que o compõe (métricas, decisão ou causas).
- Quando usar: árvore de métricas do MRR, recomendação de plano, causas da queda de abertura.
- Composição: raiz grande; ramos principais (Base ativa, Novos clientes, Expansão, Contração, Inadimplência; ou Conteúdo, Base, Infraestrutura); folhas com valor, sinal e dono. Árvore de decisão da esquerda para a direita: cada nó é pergunta com Sim e Não e as folhas são cartões de resultado com o caminho recomendado em destaque.
- Elementos obrigatórios: função clara por nível (sem misturar fórmula, causa e ação), valor mais microdescrição por nó, legenda, todo caminho termina em folha.
- Paleta e tipografia: raiz #6B2BD9, expansão ou caminho recomendado #FF3D7F, novos ou Sim #12B76A, contração #D92D20, atenção #F79009, suporte ou Não #667085, fundo #F7F4FF; Inter ou Arial; raiz 28 a 34, nós 18 a 28, folhas 15 a 22, título 56 na versão final.
- Erros: ramos sem saída; sintomas como causa raiz sem sinal de validação; misturar níveis.
- Versão potente: ramos curvos com espessura proporcional ao valor.

### 15. Timeline (linha do tempo)

- Definição: marcos em ordem com data e dono; o formato que o Whiteboards faz melhor.
- Quando usar: 14 dias de ativação, calendário de campanha, marcos de marca.
- Composição: eixo horizontal, cartões alternados acima e abaixo, faixa vertical Hoje, cor por fase, ícone por marco; datas próximas com respiro e conectores; separar passado, presente e próximos passos.
- Elementos obrigatórios: data, dono por papel, legenda de fases, alternância dos cartões.
- Paleta e tipografia: fases #6B2BD9, #FF3D7F, #12B76A, #F79009, #667085, pico #D92D20, fundo #F7F4FF, cartões #FFFFFF, texto #1F1F29; Inter ou Arial; título 30 a 56, data 17 a 18, cartão 15 a 24.
- Erros: todos os cartões do mesmo lado; comprimir datas até ficarem ilegíveis; escala temporal rígida que afasta demais marcos antigos (use espaçamento editorial).
- Versão potente: eixo luminoso com marcos pulsando e a faixa Hoje com brilho.

### 16. Funil

- Definição: volume por etapa e passagem entre elas; valor em nomear a etapa e destacar o maior estreitamento.
- Quando usar: teste grátis ao pagante, webinar, canal de agências.
- Composição: funil vertical de 7 etapas nomeadas, do topo largo à base estreita (blocos trapezoidais na versão final); volume por etapa, taxa por estreitamento; cartões de ação ao lado de cada estreitamento; grupos Diagnóstico, Perdas, Ações, Próximos passos; legenda à esquerda; rodapé com data e área.
- Elementos obrigatórios: maior perda com borda #FF3D7F, etiqueta "Maior perda" e seta grossa; todas as etapas intermediárias; ordem correta.
- Paleta e tipografia: roxo #6B2BD9, rosa #FF3D7F, alerta #F59E0B, verde #10B981 para avanço, azul #2563EB, cinza #1F2937 a #374151, fundo #F3F4F6 ou #FFFFFF; Inter; título 28 a 44, etapa 18 a 26, volume 22 a 34, taxa 15 a 22.
- Erros: somar taxas como volumes; comparar comparecimento com pagamento pulando etapas; inverter a ordem.
- Versão potente: funil 3D em faixas com a perda crítica em vermelho e fluxo de partículas.

### 17. Mapa mental

- Definição: tema no centro, ramos que se espalham, para gerar pauta, mapear objeções e planejar lançamento.
- Quando usar: antes de escrever; ao mapear frentes de um lançamento.
- Composição: círculo central roxo; 7 ramos coloridos em curvas que afinam da raiz para as pontas; sub-ramos em cápsulas (objeção, resposta, prova, próximo passo); espessura por prioridade (alta grossa, média intermediária, baixa fina); notas laterais para respostas completas; legenda no canto inferior esquerdo.
- Elementos obrigatórios: ramificação radial real, palavras-chave curtas, ícone por ramo, máximo de tema, ramos e sub-ramos.
- Paleta e tipografia: roxo #6B2BD9, rosa #FF3D7F, azul #2563EB, verde #10B981, laranja #F59E0B, ciano #06B6D4, vermelho #DC2626, cinza #374151, fundo #FFFFFF (grade #F3F4F6 na versão final); Inter; centro 26 a 42, ramos 18 a 26, sub-ramos 14 a 18.
- Erros: virar lista; respostas longas dentro do mapa; muitos níveis.
- Versão potente: centro com gradiente de #6B2BD9 a #FF3D7F e ramos orgânicos com curvas suaves.

### 18. Swimlane (raias)

- Definição: quem faz cada passo e onde o trabalho troca de mãos; o prazo na passagem revela o gargalo.
- Quando usar: lead do marketing ao comercial e ao CS, incidente de entregabilidade, onboarding de agência.
- Composição: 3 a 5 raias horizontais por área; passos da esquerda para a direita em datas crescentes; setas entre raias com etiqueta de SLA; raias alternadas em cinza claro; faixa de ações; gargalo com moldura rosa, relógio e etiqueta "Fora do SLA [validar]".
- Elementos obrigatórios: seta com origem e destino, SLA por passagem, gargalo, legenda; análise de dados e ação operacional em cartões separados.
- Paleta e tipografia: roxo #6B2BD9 (marketing), azul #2563EB (comercial), verde #10B981 (CS), rosa #FF3D7F (gargalo), laranja #F59E0B, fundo das raias #F3F4F6 e #F9FAFB, cartões #FFFFFF; Inter; título 28 a 44, raias 18 a 22, passos 15 a 18, SLA 13 a 15.
- Erros: setas sem origem e destino; misturar dado e ação; cartões fora da sequência temporal.
- Versão potente: gargalo com sombra e pulso, setas curvas quando a raia se repete.

### Biblioteca de prompts e projeto de 5 dias (o que há de visual)

A biblioteca é uma planilha com 3 abas e é o manual de execução do time; o projeto da semana de 23/11/2026 a 27/11/2026 liga planilha, quadro e painel.

1. Planilha de biblioteca: aba Biblioteca com colunas Categoria, Nome do prompt, Objetivo, Resultado esperado, Ferramenta, Frequência, Papel dono, Última revisão, Status, Observações; menus suspensos para Categoria, Ferramenta, Frequência e Status; formatação condicional para Status "revisar" e Última revisão com mais de 30 dias; aba Resumo com contagem por categoria e status; aba Validação (Suposição, Impacto, Quem valida, Prazo, Status).
2. Planilha de aquisição: uma aba por canal com Data, Investimento, Impressões, Cliques, Testes grátis, Leads qualificados, Oportunidades, Custo por teste grátis, Taxa clique para teste, Status, Observações; formatação condicional destacando custo acima da meta (R$ 85,00); menu de Status (acompanhar, ajustar, pausar, escalar); aba Resumo com totais por canal e leitura executiva (melhor canal por custo, maior volume, canal com alerta, próxima ação).
3. Planilha de SEO: aba Keywords com Termo, Volume, Dificuldade, Valor comercial, Intenção, Pilar, Prioridade, Status, Página sugerida; Prioridade = Volume x Valor / (Dificuldade + 1); destaque visual das 3 maiores prioridades. Auditoria de snippets com contagem de caracteres e destaque para título acima de 60 e descrição acima de 155 caracteres.
4. Planilha de conteúdo GEO: abas Plano, Lacunas e Resumo; destaque de prazo vencido com status "pesquisar"; menus para Status e Papel dono.
5. Quadro (Whiteboards): grupos visuais por tema (Criativo, Oferta, Canal, Página, Conteúdo, Dados, Próximas ações) com cartões de achado, impacto, evidência, ação e dono; áreas separadas "Decisões sugeridas" e "Fatos observados"; linha do tempo de 30/11/2026 a 04/12/2026; conexões entre ação e achado; mapa GEO com áreas Perguntas, Entidades, Evidências, Páginas existentes, Lacunas, Riscos de grafia, Próximas ações e conexões visuais entre elas.
6. Painel (Claude Data): gráficos de investimento, testes grátis, custo por teste grátis, leads qualificados, oportunidades, ativação em 14 dias e menções por mecanismo; SQL visível por gráfico; filtros separados (data, canal, campanha, mecanismo); cartões executivos (investimento total, testes grátis, custo médio, leads qualificados, oportunidades, share of voice); seção Definições; alertas para divisão por zero, campos nulos e período fora da semana.
7. Resumo de sexta-feira (Whiteboards): áreas Decisões, Evidências, Pendências, Riscos, Próximas ações, Suposições e Estacionamento; pronto para virar documento ou apresentação.
8. Cadência da semana: segunda quadro do briefing, terça planilha, quarta mapa de GEO, quinta painel, sexta apresentação de decisões, riscos e próximos passos. Fallback quando o Whiteboards não está disponível: o mesmo quadro como artefato HTML ou SVG ou no Claude Design, pronto para PNG.

## Prompts prontos

Modelo base, reutilizado em todos os 18 (campos em colchetes). Cada modelo abaixo preenche o mesmo esqueleto com a gramática do formato.

```text
Você monta, no [Claude Whiteboards | Claude Sheets e depois Claude Whiteboards | Claude como artefato visual SVG ou HTML], um [FORMATO] de [ASSUNTO] para [ÁREA].
<contexto>
A área responsável é [PAPEL], com apoio de [PAPEL], em [DATA]. O visual será usado em [REUNIÃO OU APRESENTAÇÃO] para [PÚBLICO]. Use somente os dados abaixo e marque suposições para validação humana.
</contexto>
<dados>
- Números ilustrativos para treino.
- [ITEM 1]; dono: [PAPEL]; data: [DATA].
- [ITEM 2] ... [ITEM N]
</dados>
<estilo_visual>
[GRAMÁTICA DO FORMATO]. Paleta: [COR #HEX para PAPEL] (até 7). Tipografia: [FONTE]; título [N] px, itens [N] px, notas [N] px. Ícones de linha: [ÍCONE para CONCEITO]. Espaço em branco generoso.
</estilo_visual>
<regras>
1. Textos curtos, até [6] palavras por rótulo.
2. Dono sempre por papel, nunca nome de pessoa.
3. Marque com [validar] toda suposição.
4. Não invente dado real da empresa, cliente ou valor financeiro.
5. [REGRA DE COMPOSIÇÃO DO FORMATO]
6. Evite o erro comum de [FORMATO]: [ERRO].
7. Deixe [ÁREA] selecionável para revisão localizada.
</regras>
Formato de saída: [ENTREGA]. Exporte por Share > Export > PNG (versão final: largura mínima de 2.400 px, proporção [16:9]).
Critério de pronto:
- [3 a 5 itens verificáveis: contagem, dono e data, legenda visível, suposições marcadas]
```

### 1. Blueprint

```text
Você monta, no Claude Whiteboards, um blueprint de [SISTEMA OU OPERAÇÃO] para [ÁREA].
<dados>
- Peça 01 a [N]: [NOME]; dono: [PAPEL]; data: [DATA]; volume ou tempo: [D+0].
</dados>
<estilo_visual>
Planta de engenharia em cianotipo: fundo #0B3D91, linhas brancas finas, grade milimetrada #7FB3FF a 25% de opacidade, cotas com setas e medidas de tempo, roxo #6B2BD9 e rosa #FF3D7F só no caminho crítico. Sans técnica, título 32, peças 18, cotas 14, notas 12. Ícone de [ÍCONE] para [PEÇA].
</estilo_visual>
<regras>
1. Grupos visuais por [PILAR OU FRENTE]; peças numeradas de 01 a [N], conectadas por setas.
2. Rótulos de até 6 palavras; detalhe em notas laterais.
3. Legenda de símbolos à esquerda; carimbo no canto inferior direito com título, versão, data e responsável por papel.
4. Evite excesso de texto na planta e linhas cruzadas; use barramentos horizontais e cotas externas.
</regras>
Formato de saída: planta completa com grade, cotas, legenda, carimbo e setas de dependência.
Critério de pronto: todas as peças numeradas, dono e data por peça, caminho principal legível em 10 segundos.
```

### 2. Roadmap

```text
Você monta, no Claude Whiteboards, um roadmap de [PERÍODO] de [TEMA] para [ÁREAS].
<dados>
- [ÁREA]: [INICIATIVA]; status: [planejado|em curso|entregue|em risco]; [INÍCIO] a [FIM]; dono: [PAPEL].
- Marco: [NOME] em [DATA]; dono: [PAPEL].
</dados>
<estilo_visual>
Trilhas horizontais por área, colunas por mês, faixa vertical de agora em [DATA]. Barras: planejado #6B2BD9, em curso #FF3D7F, entregue #00A86B, em risco #E65100. Fundo #F8FAFC, texto #111827, linhas #CBD5E1. Inter; título 30, meses 18, áreas 16, barras 14. Setas finas de dependência, legenda de status no topo direito.
</estilo_visual>
<regras>
1. Uma trilha por área; textos de até 6 palavras nas barras; marcos em losango.
2. Evite barra como lista de tarefas e barras sobrepostas no mesmo trilho.
3. Deixe a trilha [ÁREA] selecionável.
</regras>
Formato de saída: colunas de mês, trilhas, barras coloridas, marcos, setas, faixa de agora e legenda.
Critério de pronto: iniciativas nas datas corretas, faixa de agora visível, dependências claras.
```

### 3. Handwritten

```text
Você monta, no Claude Whiteboards, um quadro handwritten de [REUNIÃO OU RETROSPECTIVA] para [ÁREA].
<dados>
- Deu certo: [ITENS]. Não funcionou: [ITENS]. Próximos passos: [ITENS]. Ideias para [ANO]: [ITENS].
</dados>
<estilo_visual>
Quadro branco #FFFFFF com leve textura, letra escrita à mão, caneta preta #111827, azul #2563EB, vermelha #DC2626, post-its amarelos #FFF59D para aprendizados, círculos vermelhos para atenção, sublinhados azuis para ações. Ícones desenhados à mão: [ÍCONE para CONCEITO]. Título 34, blocos 18, notas 15.
</estilo_visual>
<regras>
1. No máximo 5 blocos principais, poucos itens por bloco.
2. Bloco "Ideias para [ANO]" separado para revisão.
3. Evite excesso de itens pequenos; priorize a legibilidade em tela cheia.
</regras>
Formato de saída: quadro com post-its, setas, círculos, sublinhados e ícones simples.
Critério de pronto: 3 colunas legíveis, ações com dono e data, ideias futuras isoladas.
```

### 4. Decision matrix

```text
Você monta, no Claude Whiteboards, uma matriz de decisão de [ESCOLHA] entre [OPÇÕES] para [ÁREA].
<dados>
- Critérios e pesos: [CRITÉRIO] ([PESO]%). Notas de 1 a 5 por opção: [OPÇÃO]: [NOTAS].
</dados>
<estilo_visual>
Tabela opções × critérios, peso no cabeçalho, notas em bolinhas coloridas com escala clara de baixo (#FF3D7F) a alto (#17A673), total ponderado e linha vencedora com troféu. Ao lado, 2×2 com eixo X esforço e eixo Y impacto: ganho rápido, aposta estratégica, cuidado operacional, baixa prioridade. Paleta #6B2BD9, #FF3D7F, #17A673, #F5B700, #1F2937, #F3F4F6. Inter; título 28, cabeçalho 18, células 15.
</estilo_visual>
<regras>
1. Total = soma de (nota × peso); mostre a conta.
2. Evite somar notas sem pesos e inverter os eixos.
</regras>
Formato de saída: matriz, 2×2, bloco de suposições [validar].
Critério de pronto: pesos somam 100%, vencedor destacado, total conferível.
```

### 5. Flowchart

```text
Você monta, no Claude Whiteboards, um fluxograma de [AUTOMAÇÃO OU PROCESSO] para [ÁREA].
<dados>
- Gatilho: [EVENTO]. Ações: [LISTA]. Decisões: [PERGUNTAS]. Esperas: [TEMPOS]. Fim: [RESULTADO].
</dados>
<estilo_visual>
Formas padrão: oval para início e fim, retângulo para ação, losango para decisão com Sim e Não, paralelogramo para dado, relógio para espera. De cima para baixo, conectores ortogonais sem cruzamento. Ações #6B2BD9, decisões #FF3D7F, dados #2563EB, espera #F59E0B, fundo #F9FAFB. Inter; título 30, formas 16, rótulos de seta 14.
</estilo_visual>
<regras>
1. Decisão é pergunta; ação nunca vai dentro de losango.
2. Todo ramo e todo Não termina em resolução ou encaminhamento.
3. Dono por papel em notas pequenas abaixo das formas.
</regras>
Formato de saída: fluxograma com legenda, conectores e setas Sim e Não.
Critério de pronto: nenhum caminho sem fim, formas corretas, legenda visível.
```

### 6. Infographic

```text
Você monta, no Claude Whiteboards, um infográfico de [TEMA] para [PÚBLICO].
<dados>
- Números: [N1] ([RÓTULO], de [DENOMINADOR]), [N2], [N3]. Seções: [4 PASSOS]. Comparação: [A] × [B]. Fonte e data: [FONTE, DATA].
</dados>
<estilo_visual>
Título forte, 3 números grandes com rótulo e denominador, 4 seções numeradas em cartões arredondados, comparação lado a lado, leitura em Z, rodapé com fonte e data. Roxo #6B2BD9, rosa #FF3D7F, verde #16A34A, amarelo #F59E0B, texto #111827, fundo #F3F4F6. Inter; título 34, números 54, seções 20, corpo 15, rodapé 12. Ícones de linha: [ÍCONE para CONCEITO].
</estilo_visual>
<regras>
1. Todo número grande traz denominador e base de comparação.
2. Taxa, volume e custo nunca no mesmo eixo.
3. Mantenha leitura visual; evite virar tabela longa.
</regras>
Formato de saída: infográfico vertical com título, números, seções, comparação, ícones e rodapé.
Critério de pronto: números com denominador, 4 seções numeradas, rodapé com fonte.
```

### 7. Canvas

```text
Você monta, no Claude Whiteboards, um [Lean Canvas | Value Proposition Canvas | canvas de campanha] de [PROGRAMA OU CAMPANHA] para [ÁREA].
<dados>
- Problema: [..]. Solução: [..]. Segmento: [..]. Canais: [..]. Receita: [..]. Custos: [..]. Métricas: [..]. Vantagem: [..]. Proposta: [..].
</dados>
<estilo_visual>
Tela com 9 blocos fixos em grade 3×3, cada bloco com título, ícone de linha e 3 a 5 post-its curtos. Roxo #6B2BD9 para títulos, rosa #FF3D7F para destaques, fundo #F7F5FF, texto #1F1F29, linhas #D8D3EA, alerta #FFB020. Inter; título 28, subtítulo 18, post-its 15. Ícones: [ÍCONE para BLOCO].
</estilo_visual>
<regras>
1. Faixa superior com título, data e área; nota lateral "Perguntas para validação".
2. Evite parágrafos dentro dos blocos; cada bloco aceita até 5 post-its.
3. Deixe cada bloco selecionável para revisão.
</regras>
Formato de saída: canvas completo com 9 blocos, post-its, ícones e legenda de cores.
Critério de pronto: 9 blocos preenchidos com 3 a 5 itens curtos, sem parágrafos.
```

### 8. Layers

```text
Você monta, no Claude Whiteboards, um diagrama em layers de [SISTEMA] com [CAMADAS DA BASE AO TOPO].
<dados>
- Camada [N] ([NOME]): componentes [2 A 4]; entrega para a camada de cima: [O QUÊ]; dono: [PAPEL]; data: [DATA].
</dados>
<estilo_visual>
Camadas empilhadas em perspectiva isométrica, experiência do usuário no topo e infraestrutura na base, setas laterais grossas de entrega, sombra suave. Roxo #6B2BD9, rosa #FF3D7F, azul #2F80ED, verde #18A058, fundo #F7F5FF. Inter; título 34, camada 22, componentes 15. Ícones: [ÍCONE para CAMADA].
</estilo_visual>
<regras>
1. Cada camada tem nome, ícone e 2 a 4 componentes.
2. Evite inverter a ordem; infraestrutura nunca no topo.
3. Legenda: base, operação, inteligência, experiência.
</regras>
Formato de saída: pilha isométrica com setas laterais, donos e datas.
Critério de pronto: ordem correta, entregas explícitas, origem de dados visível.
```

### 9. Cycle

```text
Você monta, no Claude Whiteboards, um ciclo de [PROCESSO] com [5 OU 6] etapas para [ÁREA].
<dados>
- Etapa [N]: [NOME]; indicador: [MÉTRICA]; dono: [PAPEL]; data: [DATA]. Objetivo central: [FRASE CURTA].
</dados>
<estilo_visual>
Anel largo circular, setas no sentido horário, objetivo no centro, ícone de linha por etapa. Roxo #6B2BD9, rosa #FF3D7F, verde #18A058, amarelo #FFB020, fundo #F8F6FF. Inter; título 36, etapa 22, indicador 15, centro 20.
</estilo_visual>
<regras>
1. A última etapa alimenta a primeira; evite linha do tempo sem retorno.
2. Cada etapa tem ícone, indicador e dono por papel.
3. Legenda para risco, ação e indicador.
</regras>
Formato de saída: ciclo circular com setas, centro e cartões laterais.
Critério de pronto: retorno ao início visível, indicador e dono em cada etapa.
```

### 10. Diagram

```text
Você monta, no Claude Whiteboards, um diagrama de relações de [DOMÍNIO] para [ÁREA].
<dados>
- Nó central: [NOME]. Nós: [NOME] (tipo [TIPO]). Relações: [ORIGEM] [VERBO] [DESTINO].
</dados>
<estilo_visual>
Nós com ícone e rótulo, conectores com verbo no rótulo, agrupamentos por cor, legenda de tipos de nó. Roxo #6B2BD9 plataforma, rosa #FF3D7F canais, azul #2563EB dados, verde #16A34A pagamento, fundo #F3F4F6, texto #111827. Inter; título 34, grupos 22, nós 16, conectores 13.
</estilo_visual>
<regras>
1. Toda linha tem origem, destino e verbo.
2. Linhas sem cruzamento quando possível; espaço amplo entre clusters.
3. Bloco lateral "Suposições [validar]".
</regras>
Formato de saída: diagrama com clusters, legenda e conectores rotulados.
Critério de pronto: nenhuma linha solta, tipos de nó distintos, legenda visível.
```

### 11. Sketchnote

```text
Você monta, no Claude Whiteboards, um sketchnote de [PALESTRA OU TREINAMENTO] para [ÁREA].
<dados>
- 5 ideias principais: [..]. Chamada final: [..].
</dados>
<estilo_visual>
Anotação visual feita à mão: banner de título, 5 containers desenhados, ícones simples, bonecos de palito, setas curvas, poucas cores. Preto #111827, roxo #6B2BD9 frio, rosa #FF3D7F quente, fundo #FFF7ED. Manuscrita legível; título 40, chamadas 26, notas 18.
</estilo_visual>
<regras>
1. Frases curtas; evite texto longo que parece ata e tabela copiada.
2. Donos e datas em letra pequena nos rodapés dos blocos.
3. Caixa de [validar] para suposições.
</regras>
Formato de saída: sketchnote com banner, 5 containers, bonecos, setas, CTA.
Critério de pronto: história legível em segundos, poucas cores, 5 containers.
```

### 12. Iceberg

```text
Você monta, no Claude Whiteboards, um iceberg de [PROBLEMA] para [ÁREA].
<dados>
- Acima da água (2 a 3): [SINTOMAS]. Abaixo (5 a 8, do raso ao fundo): [CAUSAS].
</dados>
<estilo_visual>
Linha d'água, escala lateral de profundidade (Superfície a Raiz), ícone por item. Sintomas rosa #FF3D7F, alertas roxo #6B2BD9, água azul #2563EB, gelo #E5E7EB, fundo #F8FAFC. Inter; título 34, itens acima 20, causas 16, escala 13.
</estilo_visual>
<regras>
1. Causas abaixo, nunca soluções; ordenar do raso ao profundo.
2. Donos por papel e datas pequenas; caixa "suposições [validar]".
</regras>
Formato de saída: iceberg vertical com linha d'água, escala, ícones e caixa de suposições.
Critério de pronto: 2 a 3 itens acima, 5 a 8 abaixo, profundidade crescente.
```

### 13. Exploded view

```text
Você monta, no Claude Whiteboards, uma vista explodida da anatomia de [OBJETO] para [ÁREA].
<dados>
- Peça 1 a [N]: [NOME]; função: [..]; dono: [PAPEL]; data: [DATA].
</dados>
<estilo_visual>
Perspectiva 3/4, peças separadas ao longo de um eixo [diagonal | vertical inclinado | horizontal], linhas-guia tracejadas até os números, legenda numerada à direita com função, dono e data. Roxo #6B2BD9, rosa #FF3D7F, fundo #F7F4FF, cartões #FFFFFF, linhas #8A8FA3. Inter; título 32, números 22, legenda 16, microtexto 13.
</estilo_visual>
<regras>
1. O objeto parece desmontado em 3/4, nunca lista plana.
2. A legenda fica ao lado, nunca misturada às peças.
3. Cada peça selecionável para reescrita.
</regras>
Formato de saída: objeto explodido, legenda numerada, grupos, donos e datas.
Critério de pronto: peças numeradas, linhas-guia, legenda lateral, profundidade visível.
```

### 14. Tree

```text
Você monta, no Claude Whiteboards, uma árvore de [métricas | decisão | causas] de [RESULTADO] para [ÁREA].
<dados>
- Raiz: [NOME]. Ramos: [..]. Folhas: [VALOR, SINAL, DONO].
</dados>
<estilo_visual>
Raiz grande, ramos principais, folhas; cada nó com valor e microdescrição. Na árvore de decisão: da esquerda para a direita, pergunta com Sim e Não, folhas como cartões. Raiz #6B2BD9, positivo #12B76A, contração #D92D20, destaque #FF3D7F, suporte #667085, fundo #F7F4FF. Inter; raiz 30, nós 20, folhas 15.
</estilo_visual>
<regras>
1. Cada nível tem uma função; não misturar fórmula, causa e ação.
2. Todo caminho termina em folha; nenhum ramo sem saída.
</regras>
Formato de saída: árvore com legenda de cores, donos e datas.
Critério de pronto: níveis coerentes, valores em cada nó, folhas conclusivas.
```

### 15. Timeline

```text
Você monta, no Claude Whiteboards, uma timeline de [PERÍODO OU PROJETO] para [ÁREA].
<dados>
- Marco: [NOME]; data: [DATA]; dono: [PAPEL]; fase: [FASE].
</dados>
<estilo_visual>
Eixo horizontal, cartões alternados acima e abaixo, faixa vertical "Hoje" em [DATA], cor por fase (#6B2BD9, #FF3D7F, #12B76A, #F79009, #667085), ícone por marco. Fundo #F7F4FF, cartões #FFFFFF, texto #1F1F29. Inter; título 30, data 18, cartão 15.
</estilo_visual>
<regras>
1. Alterne os cartões; nunca todos do mesmo lado.
2. Datas próximas com respiro e conectores, sem comprimir.
</regras>
Formato de saída: eixo, cartões, faixa de hoje, legenda de fases e donos.
Critério de pronto: marcos em ordem com data e dono, legenda de fases.
```

### 16. Funil

```text
Você monta, no Claude Whiteboards, um funil vertical de [JORNADA] para [ÁREA].
<dados>
- Etapa 1 a 7: [NOME], volume [N]; taxa de passagem: [%].
</dados>
<estilo_visual>
Funil vertical de 7 etapas nomeadas, do topo largo à base estreita. Roxo #6B2BD9, rosa #FF3D7F, alerta #F59E0B, cinza #1F2937, fundo #F3F4F6. Inter; título 28, etapas 18, volumes 22, taxas 15. Ao lado de cada estreitamento, cartão com a ação sugerida. A maior perda recebe borda #FF3D7F, etiqueta "Maior perda" e seta grossa.
</estilo_visual>
<regras>
1. Cada taxa fica no seu estreitamento; nunca somar taxas como volumes.
2. Mostre todas as etapas intermediárias.
</regras>
Formato de saída: funil central, cartões de ação à direita, legenda à esquerda, rodapé com data e área.
Critério de pronto: 7 etapas, taxas corretas, maior perda destacada.
```

### 17. Mapa mental

```text
Você monta, no Claude Whiteboards, um mapa mental de [TEMA] para [ÁREA].
<dados>
- Ramos (7): [NOME] com sub-ramos [..]. Prioridade: [alta|média|baixa].
</dados>
<estilo_visual>
Tema no círculo central roxo #6B2BD9 e 7 ramos coloridos (#FF3D7F, #2563EB, #10B981, #F59E0B, #06B6D4, #DC2626) que afinam da raiz para as pontas; sub-ramos em cápsulas; espessura por prioridade. Inter; centro 26, ramos 18, sub-ramos 14. Ícone por ramo.
</estilo_visual>
<regras>
1. Palavras-chave curtas; respostas longas em notas laterais.
2. Ramificação radial real, sem cruzar linhas; apenas tema, ramos e sub-ramos.
</regras>
Formato de saída: mapa radial com legenda no canto inferior esquerdo e área lateral de ideias.
Critério de pronto: 7 ramos, ícones, espessura decrescente, nenhum nível extra.
```

### 18. Swimlane

```text
Você monta, no Claude Whiteboards, um swimlane de [PROCESSO] entre [ÁREAS] para [ÁREA RESPONSÁVEL].
<dados>
- Raia [ÁREA]: passo [NOME] em [DATA]; passagem para [ÁREA] com SLA [TEMPO].
</dados>
<estilo_visual>
Raias horizontais por área, passos da esquerda para a direita, setas de passagem com SLA. Marketing #6B2BD9, comercial #2563EB, CS #10B981, gargalo #FF3D7F, raias #F3F4F6 e #F9FAFB, cartões #FFFFFF. Inter; título 28, raias 18, passos 16, SLA 13. Gargalo com borda rosa, relógio e etiqueta "Fora do SLA [validar]".
</estilo_visual>
<regras>
1. Toda seta liga dois cartões; datas crescentes da esquerda para a direita.
2. Dado e ação operacional em cartões separados.
</regras>
Formato de saída: 3 a 5 raias, cartões, setas com SLA, gargalo, legenda e faixa de ações.
Critério de pronto: passagens com SLA, gargalo visível, sequência temporal correta.
```

Os 54 prompts completos do curso (3 por formato, com os exemplos da leadlovers) estão em `receitas/formatos-visuais/prompts-galeria.md`.

## Anti-padrões

1. Pedir o formato sem declarar paleta, tipografia, ícones e tamanhos: o resultado vem genérico.
2. Texto longo dentro das peças (blueprint, canvas, mapa mental, sketchnote).
3. Seta sem origem, destino ou verbo; linha solta; ramo sem saída; Não sem destino.
4. Número grande sem denominador; misturar taxa, volume e custo no mesmo eixo; somar taxas como volumes.
5. Inverter a ordem do formato (infraestrutura no topo das camadas, funil de baixo para cima, eixos trocados no 2×2).
6. Solução no lugar de causa (iceberg, árvore de causas); sintoma como causa raiz.
7. Todos os cartões do mesmo lado numa linha do tempo; datas comprimidas até ficarem ilegíveis.
8. Colocar a planilha inteira no quadro; o quadro leva só o priorizado.
9. Cores parecidas para notas altas e baixas; cor sem significado na legenda.
10. Nome de pessoa como dono (use papel) e suposição sem a marca [validar].
11. Pedir a versão final sem largura mínima e proporção: o PNG sai pequeno e fora do slide.

## Referências

- https://claude.com/resources/articles/sheets-whiteboards-data
- https://support.claude.com/en/articles/18324300-get-started-with-claude-sheets
- https://support.claude.com/en/articles/18324319-get-started-with-claude-whiteboards
- https://support.claude.com/en/articles/17454700-get-started-with-claude-data
