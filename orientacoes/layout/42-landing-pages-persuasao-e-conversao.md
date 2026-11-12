# Landing pages, persuasão e conversão: anatomia, herói, CTAs, gatilhos, prova, formulário, preço, GEO e pós-conversão
Fonte: pesquisa do geo-orchestrator (Perplexity, 12/11/2026), cinco levantamentos sobre anatomia e benchmarks, gatilhos mentais, copy e comunicação visual, CTAs, formulários e preços, e tendências de 2026 (GEO, demos, UGC, pós-conversão).

Complementa `35-botoes-leadlovers.md` (o botão como peça), `11-formularios-estados-e-comercio.md` (envio, erro, carrinho) e `06-navegacao-overlays-e-layout.md` (estrutura da página). Aqui entra a página inteira vista como argumento: a ordem das seções, onde cada CTA mora, que prova vai onde, que gatilho entra em que tela e como medir se funcionou. Quem escreve o texto é `src/algoritmos/direcao/escrita.mjs` (`writingBrief`, `headlineVariants`, `ctaLabel`, `microcopySet`, `auditCopy`); a escala tipográfica do herói vem de `displayScale` e a cor do CTA de `vividPalette`. O código desta página de decisões está em `src/algoritmos/layout/conversao.mjs`.

## Essência

Uma landing é uma sequência de respostas na ordem em que a dúvida aparece: o que é, para quem, por que acreditar, quanto custa, o que acontece depois e o que fazer agora. A ordem inicial que a pesquisa sustenta é herói com CTA, prova curta, benefícios e demonstração, oferta, objeções, FAQ e CTA final (Clarity, Deep Forestry, 2025: três CTAs concorrentes no rodapé trocados por um formulário contextualizado, de zero conversões na página antiga de demo a 40 agendamentos em quatro meses, com outras mudanças juntas). Não há ordem universal: preço e prova sobem quando decidem a compra.

O comprimento é consequência das perguntas a responder. Lead magnet cabe em 150 a 400 palavras, trial de SaaS em 250 a 725, serviço em 275 a 745, e-commerce abaixo de 300 e curso caro pede a versão longa (Data36, 2019: 88 inscrições contra 45 com 4.000 palavras e quatro vídeos). A correlação entre menos palavras e mais conversão (Unbounce, 2024) é observacional.

A dobra tem dois cenários de teste fixos, 390 x 844 e 1440 x 900: H1, benefício e CTA primário visíveis nos dois, sem cabeçalho cobrindo. Em página média, comece com três CTAs do mesmo destino, cor e rótulo (herói, depois da prova, fechamento), mais a barra fixa no celular. A pesquisa nega uma frequência universal; a repetição a cada 3 telas em 390 px e a cada 2 em 1440 px é ponto de partida a testar.

Persuasão em interface é composição, não truque. Dos 20 gatilhos catalogados, o que tem efeito medido (escassez 0,39 e urgência 0,34 de efeito padronizado, prova social, ancoragem) só rende quando o dado é real; o que vira manobra gasta a marca mais rápido do que a tabela de preços compra. Cada gatilho do catálogo traz o componente de tela, o texto, a posição, a cor, a animação, a evidência com a fonte e uma frase sobre o que o desgasta.

A página também precisa ser lida por máquina: resposta direta no topo, perguntas como H2, FAQ, JSON-LD gerado dos mesmos dados da tela, preço e especificações em HTML. Isso é elegibilidade, não garantia de citação (Ahrefs, 2026, 1.885 páginas com JSON-LD novo: sem aumento relevante). E a conversão não termina no clique: a página de agradecimento, o primeiro e-mail e o WhatsApp continuam a promessa.

## Regras de construção

### Estrutura e herói

1. Escolha a sequência pela oferta (`landingAnatomy({ oferta, consciencia, canal })`) e trate-a como hipótese; teste mover preço ou prova para cima quando forem o que decide.
2. Herói na ordem: headline, subheadline, CTA primário, microcopy de condição, CTA secundário subordinado, prova rápida, mídia (`heroSpec`). Em 1440 px duas colunas (texto e CTA à esquerda, mídia à direita); em 390 px empilhado e a mídia depois do CTA.
3. Tamanhos de partida: H1 de 32 a 40 px no celular e 48 a 64 px no desktop (estimativa da pesquisa); no perfil exuberante use `displayScale` com o herói até 168 px e no mínimo 5x o corpo no celular. Subheadline de 18 a 22 px no desktop; microcopy de 14 a 16 px.
4. A mídia do herói é o provável LCP: sem `loading="lazy"`, `fetchpriority="high"` só nela, dimensões reservadas, vídeo com capa estática e player sob demanda.
5. Mensagem coerente com o anúncio: um H1 e subtítulo por grupo de anúncios via `utm_campaign`, com texto padrão quando o parâmetro não existir; preço e condições nunca vêm de texto dinâmico não validado (Campaign Monitor, 2017-2018: +31,4% em inscrições de trial).
6. Nível de consciência (Schwartz) decide a abertura: inconsciente abre com a situação, consciente do problema com problema e consequência (PAS), da solução com o mecanismo, do produto com prova e comparação, o mais consciente com oferta e preço na primeira tela. Mantenha preço e condições disponíveis mesmo nas páginas educativas.

### CTAs

7. Um objetivo dominante e três ocorrências em página média; botão de 48 a 56 px, largura total no celular, rótulo de 16 a 18 px com verbo mais objeto (`ctaLabel`). Cor reservada só ao CTA, escolhida pelo contraste com a superfície (`ctaPlan({ paleta })`).
8. Barra fixa no celular de 64 a 80 px com preço e CTA, que aparece quando o CTA do herói sai da tela e some quando o final entra; nunca por cima do botão de WhatsApp. Meça compra e receita por visitante, não só cliques.
9. Microinteração: `scale(.98)` por 120 a 180 ms ao pressionar, "Processando…" sem mudar a largura e sucesso só depois do retorno real. Sem pulsação contínua (99Ways: 50,66% para 54,91% ao remover a oscilação).
10. Secundário em contorno ou link, nunca preenchido; em campanha de intenção única teste a versão sem secundário e acompanhe as duas conversões.

### Prova, oferta e objeções

11. Prova agregada (3 a 5 logotipos, 2 a 3 números com unidade, fonte e período, ou nota com contagem) logo abaixo do herói; prova individual (depoimento com nome, função e resultado) junto da objeção que responde (`socialProofPlan`).
12. Oferta em card com hierarquia nome, entregáveis (3 a 6), preço ou condição, CTA e detalhe de cobrança. Preço, renovação, prazo e devolução ficam perto do CTA; em e-commerce, frete por CEP e prazo na página de produto (Baymard: 67% dos sites sem estimativa de custo total perto da compra).
13. FAQ depois da oferta e antes do CTA final, 4 a 6 perguntas reais, preço e cancelamento primeiro; as condições essenciais também ficam ao lado do CTA.
14. Fechamento com título que retoma a promessa, uma frase de reforço e o mesmo CTA do herói.

### Formulário, preço e tempo

15. Campos proporcionais: 1 a 2 para lead magnet, 3 a 5 para demo ou serviço, cerca de 8 no checkout; acima de 4 campos, 2 a 3 etapas de até 4 campos com "Etapa 1 de 3" (`formPlan`). Coluna única, rótulo visível, medir início e abandono por etapa.
16. No Brasil, WhatsApp é CTA secundário junto de preço e entrega, com mensagem inicial do produto; quiz e calculadora geram lead quando entregam o resultado antes do contato.
17. Tabela de 3 a 4 planos, um destaque, o plano premium visível como âncora, toggle mensal e anual acima dos cartões com equivalente mensal e total anual, diferença incremental sob o total (`pricingTable`).
18. Popup, barra de anúncio e personalização entram como sugestão a testar, uma exibição por sessão e nunca sobre formulário em preenchimento (`exitAndTiming`).
19. Antes de publicar, rode `conversionAudit` na descrição da página ou na saída de `INSPECIONAR` do adaptador de site: 0 a 100 por eixo e sugestões ordenadas.

## Especificações

### Anatomia por tipo de oferta (`landingAnatomy`)

| Oferta | Sequência de seções | Palavras de partida | CTAs e onde | Telas (390 / 1440) | Fonte |
|---|---|---:|---|---:|---|
| lead-magnet | heroi > amostra > prova > formulario > condicoes-trial | 150 a 400 | 2: heroi, formulario | 3.8 / 3.4 | Stacked Marketer (Nelio, 2025): página simplificada +32% em conversão; amostra e duração não informadas |
| trial-saas | heroi > demonstracao > prova > condicoes-trial > faq > cta-final | 250 a 725 | 3: heroi, prova, cta-final + barra fixa | 5.1 / 4.3 | Unbounce Conversion Benchmark Report, SaaS (faixa de melhor desempenho, observada, não causal) |
| curso | heroi > curriculo > instrutor > prova > preco-garantia > faq > cta-final | 363 a 1500 | 4: heroi, prova, preco-garantia, cta-final + barra fixa | 6.4 / 5.3 | Unbounce, educação (alvo de 363 palavras); Data36 (2019): 4.000 palavras e 4 vídeos 88 inscrições contra 45 |
| servico | heroi > problema > prova > processo > escopo > objecoes > cta-final | 275 a 745 | 3: heroi, prova, cta-final + barra fixa | 5.7 / 4.9 | Unbounce, serviços profissionais (faixa de melhor desempenho, observada) |
| ecommerce | heroi > produto > preco > entrega > avaliacoes > faq > cta-final | 100 a 300 | 2: heroi, cta-final + barra fixa | 5.9 / 5 | Unbounce, análise de cópia de e-commerce (menos de 300 palavras, associação, não limite) |

O que cada seção precisa ter:

| Seção | Precisa ter | Altura estimada 390 / 1440 px |
|---|---|---:|
| heroi | abertura: Nomear a dificuldade e a consequência real (PAS).; H1 com a promessa e para quem é (headlineVariants); subheadline de 1 a 2 frases; CTA primário preenchido e secundário subordinado; prova rápida: 3 a 5 logotipos ou 1 número com contexto; mídia real do produto (captura, demo ou vídeo com capa estática) | 844 / 900 |
| problema | o problema nomeado como o leitor o diz; 2 consequências concretas (PAS), sem medo inventado | 700 / 640 |
| amostra | capa ou trecho real do que será entregue; 3 a 5 itens do que vem dentro | 640 / 600 |
| prova | faixa de 3 a 5 logotipos ou 2 a 3 números com unidade, fonte e período; depoimento identificado (nome, função, resultado) junto da objeção que responde | 680 / 620 |
| formulario | 1 a 2 campos (formPlan); coluna única, rótulo sempre visível; o que será entregue e quando | 640 / 560 |
| condicoes-trial | duração, exigência de cartão e cobrança posterior | 420 / 360 |
| demonstracao | uma demonstração principal (captura real, tour ou vídeo de 60 a 90 s); até 3 benefícios ligados à imagem | 1100 / 900 |
| faq | 4 a 6 perguntas reais (suporte, vendas, busca interna); resposta curta com link para o detalhe; preço, prazo e cancelamento primeiro | 760 / 640 |
| cta-final | título que retoma a promessa; uma frase de reforço; o mesmo CTA primário do herói | 520 / 480 |
| curriculo | módulos ou aulas com resultado por módulo; duração e formato; prévia estática de vídeo | 1300 / 1000 |
| instrutor | foto real, credencial verificável e resultado de alunos | 600 / 520 |
| preco-garantia | preço total e parcelas; garantia ou política de devolução com prazo | 700 / 600 |
| processo | 3 a 5 etapas com prazo; o que o cliente faz e o que a equipe faz | 700 / 600 |
| escopo | 3 a 6 itens incluídos; como o orçamento é calculado quando não há preço fechado | 760 / 640 |
| objecoes | uma resposta por objeção, no ponto que a desperta; condições essenciais também junto do CTA | 600 / 520 |
| produto | galeria, variantes e preço juntos no primeiro bloco; botão de compra de 48 a 56 px ao lado do preço | 1000 / 900 |
| preco | preço, renovação e total cobrado visíveis; comparação de planos com 1 destaque (pricingTable) | 640 / 560 |
| entrega | frete estimado por CEP, prazo e devolução junto do botão de compra | 420 / 360 |
| avaliacoes | nota, quantidade e origem das avaliações; um depoimento específico com link para o conjunto completo | 800 / 700 |

Níveis de consciência (Schwartz, r3 técnica 18):

| Nível | Abertura do herói | Próximo passo |
|---|---|---|
| inconsciente | Situação ou história que o leitor reconhece, sem nomear o produto. | Entenda o problema |
| problema | Nomear a dificuldade e a consequência real (PAS). | Veja como resolver |
| solucao | Explicar o mecanismo e o que diferencia esta solução. | Ver demonstração |
| produto | Prova, comparação e condições logo abaixo do herói. | Ver planos |
| mais-consciente | Oferta, preço e condição na primeira tela. | Começar agora |

### Benchmarks de conversão (`BENCHMARKS_2026`)

Landing pages: Unbounce Conversion Benchmark Report (23/07/2023 a 23/07/2024; mais de 41 mil páginas, 464 milhões de visitantes, 57 milhões de conversões). medianas de páginas da plataforma, evento configurado (lead, cadastro ou outro); não é taxa de compra.

| Setor | Landing page (mediana %) | Google Ads busca 2025 | Google Ads busca 2026 |
|---|---:|---:|---:|
| Entretenimento | 12,3 | - | - |
| Educação | 8,4 | 11,38 | 13,14 |
| Serviços financeiros | 8,3 | - | - |
| Jurídico | 6,3 | 5,09 | 5,55 |
| Serviços profissionais | 6,1 | 5,14 | 4,85 |
| Saúde e bem-estar | 5,1 | - | - |
| Viagens | 4,8 | 5,75 | 5,83 |
| E-commerce | 4,2 | - | - |
| SaaS | 3,8 | - | - |
| Todos os setores | 6,6 | 7,52 | 8,18 |

Google Ads: WordStream 2025 (16.446 campanhas EUA, abr/2024 a mar/2025) e 2026 (13.474 campanhas EUA, abr/2025 a mar/2026); medianas de campanhas de busca. Setores do Ads sem par nas landing pages: finanças e seguros (2,55 e 2,64), moda e joias (3,99 e 4,50), saúde e fitness (6,80 e 6,94). Compare o mesmo evento, canal, dispositivo e denominador; a mediana de 4,2% de e-commerce não é taxa de compra de loja.

Leitura simples: páginas em inglês no nível escolar do 5º ao 7º ano tiveram mediana de 11,1% contra 5,3% da redação profissional (Unbounce, 2024); não transfira para o português sem teste. Velocidade: LCP até 2,5 s, INP até 200 ms e CLS até 0,1 no percentil 75 (web.dev); a Shopify associa cada 100 ms a mais a cerca de 3,5% menos conversão (2026, associação).

### Gatilhos: componente, evidência e o que desgasta (`TRIGGERS`)

| Gatilho | Componente e texto de exemplo | Posição, cor e animação | Evidência (efeito e fonte) | O que desgasta a marca |
|---|---|---|---|---|
| Escassez | Aviso junto do seletor de variante e do preço: "Restam 3 unidades deste tamanho" | abaixo do seletor, antes do CTA; âmbar discreto sobre fundo neutro; nenhuma, texto estático | efeito padronizado 0,39 sobre intenção de compra (131 estudos, 416 tamanhos de efeito); não é +39% em vendas (metanálise, Monash) | Contador inventado ou estoque que não é da variante vira prática enganosa (FTC, DSA, CDC) e queima a marca no primeiro print que circula. |
| Urgência | Faixa de prazo acima do CTA: "Oferta termina em 26/06, às 23h59" | acima do CTA, uma faixa por tela (estimativa); vermelho-tijolo só no prazo, nunca no botão; contagem que atualiza sem piscar | efeito padronizado 0,34 para escassez temporal, varia por produto (metanálise, Monash; Amazon Lightning Deals com reserva de 15 min) | Relógio que reinicia sem a oferta acabar é prática enganosa pela FTC e pelo CDC, e o cliente que percebe nunca mais acredita em prazo seu. |
| Prova social | Linha de nota, quantidade e link das avaliações junto do título: "4,8 de 5 · 1.240 avaliações" | junto do título e do CTA; lista completa mais abaixo; estrela em âmbar, texto neutro; nenhuma | produto com 5 avaliações teve probabilidade de compra 270% maior que sem avaliações (observacional) (análise de varejista, Donnuab; TurboDebt +14% (Trustpilot, 2026)) | Avaliação comprada ou filtrada só para as favoráveis é infração (regra de avaliações da FTC) e o primeiro comentário real desmonta a vitrine. |
| Autoridade | Citação curta com nome, credencial e link da fonte: "Dra. Ana Lima, dermatologista: "Indicado para pele sensível"" | ao lado da afirmação que sustenta; neutra, selo no tom da marca; nenhuma | efeito pequeno da expertise em alegações de saúde, g = 0,20 (16 estimativas, 10 artigos) (revisão sistemática, 2026) | Credencial genérica usada para provar tudo, ou especialista pago apresentado como independente, é endosso enganoso e custa mais confiança do que dá. |
| Reciprocidade | Ferramenta ou amostra que entrega o resultado antes do convite: "Cole a URL e receba o diagnóstico" | herói ou seção logo após a promessa; a cor de ação da marca; resultado aparecendo em 300 a 600 ms | reciprocidade percebida associa-se à nota do produto (beta 0,222), não à intenção de compra (beta -0,032) (JECR, 2023; HubSpot Website Grader (2025)) | Presente chamado de grátis que cobra depois, ou que exige avaliação positiva, é isca e vira reclamação pública. |
| Ancoragem de preço | Preço anterior riscado, preço atual e economia no mesmo card: "De R$ 497 por R$ 297 · economia de R$ 200" | card de oferta, com prazo e condições ao lado; riscado em cinza, atual na cor de destaque; nenhuma | âncora de US$ 0,25 rendeu US$ 0,39 em média; âncora de US$ 1,75 rendeu US$ 1,09 (pagamento voluntário) (Jung et al., Berkeley Haas, 2016) | Preço "de" que nunca foi praticado é desconto fictício (Senacon alertou em 2025, CDC) e cada Black Friday gasta a credibilidade que a tabela comprou. |
| Aversão à perda | Mensagem factual junto da ação com saída visível: "Crie um perfil para salvar seu progresso · Depois" | depois de um primeiro resultado útil; neutra, sem alarme; nenhuma ameaça animada | mensagem de perda levou mais que o dobro de clientes a voltar a usar o cartão (Gneezy e coautores, experimento de campo (TAU)) | Apagar progresso ou esconder o "depois" para forçar cadastro é manipulação e entrega usuário irritado, não cliente. |
| Efeito chamariz | Três planos alinhados com uma opção claramente inferior ao alvo: "Básico · Pro (alvo) · Pro Plus" | tabela de planos; alvo em destaque, os outros neutros; nenhuma | +9,2 pontos percentuais na opção-alvo em 24 comparações; só 11 de 91 tentativas posteriores tiveram efeito confiável (estudo clássico e replicação (Cornell eCommons)) | Plano fictício ou indisponível só para empurrar a escolha é manobra de tabela, e a retenção cai quando o cliente entende o jogo. |
| Compromisso gradual | Primeira escolha ou exercício antes do cadastro: "Escolha seu objetivo · 1 de 3" | primeira tela do fluxo; a cor de ação; transição entre passos em 180 a 240 ms | 52,8% aceitaram o pedido maior depois de uma pesquisa curta, contra 22,2% no pedido direto (Freedman e Fraser; generalização para formulário web incerta) | Fragmentar a contratação para esconder preço ou renovação até o último passo é armadilha e gera estorno. |
| Curiosidade | Título específico com consequência ainda não revelada: "O que mudou quando 8.977 manchetes foram testadas" | título de 1 a 2 linhas com resumo de apoio; tipografia de destaque, sem cor extra; revelação do resumo em 200 ms | resposta dependente do contexto: 1,17% de cliques na manchete menos concreta contra 1,06% na mais concreta (análise de 8.977 experimentos, PMC, 2025) | Prometer uma descoberta que não existe ("você não vai acreditar") é isca e treina o leitor a ignorar seus títulos. |
| Enquadramento | Total em destaque com a diferença incremental logo abaixo: "R$ 59/mês · + R$ 10/mês em relação ao plano anterior" | card de cada plano; diferença em texto secundário; nenhuma | participação dos conjuntos médio e grande de 14,5% para 16,9% (30.426 compras); mede a escolha entre opções, não a conversão total (Quantitative Marketing and Economics, econstor) | Mostrar só a parcela ou só a diferença no lugar do preço total é omissão (CDC e decreto do comércio eletrônico) e vira estorno. |
| Destaque único (Von Restorff) | Um card de plano com borda, fundo e faixa distintos: "Mais escolhido" | um card por grupo, o do meio ou o recomendado; borda e faixa na cor de ação, os outros neutros; elevação de 4 a 8 px no hover | palavras em tamanho duplo lembradas por 60% contra 45,7%; mede memória, não escolha de plano (resumo do estudo, Psychology.com) | "Mais popular" que não bate com os dados, ou destaque que esconde o plano certo para o cliente, é rótulo falso e troca recompra por churn. |
| Menos opções (Hick-Hyman) | Três ou quatro cards agrupados por necessidade, comparação detalhada abaixo: "Starter · Professional · Organization · Enterprise" | tabela de planos; neutra; expansão da comparação em 200 ms | de 4 para 8 alternativas equiprováveis a informação sobe de 2 para 3 bits; o tempo depende do b da tarefa (Proctor e Schneider, 2018) | Cortar opções importantes ou esconder a comparação para simplificar vira empurrar o cliente ao plano mais caro. |
| Alvo grande e próximo (Fitts) | Botão largo perto dos campos que o antecedem: "Finalizar compra" | fim do bloco de campos, em posição previsível no celular; a cor de ação; escala .98 ao pressionar | tempos de movimento de 180 a 731 ms conforme as condições da tarefa; não é ganho previsto para um botão (MacKenzie, 1992) | Aumentar "comprar" e encolher "cancelar" de propósito é obstáculo ao cancelamento (FTC, ROSCA) e fabrica reclamação. |
| Progresso real (Zeigarnik) | Barra e texto de etapa no topo do formulário: "Etapa 2 de 4" | topo de formulário de várias etapas; barra na cor de ação; preenchimento em 240 ms | razão de recordação de 0,99 entre tarefas interrompidas e concluídas em 38 publicações: sem vantagem geral de memória (metanálise, Nature Humanities and Social Sciences Communications, 2025) | Barra que anda sem trabalho concluído, ou "seu cadastro está incompleto" sem necessidade, é pressão falsa e some do e-mail do cliente. |
| Final marcante (pico-fim) | Confirmação com número do pedido, entrega, próximo passo e contato: "Pedido 48213 confirmado · chega até 14/11" | página de agradecimento, primeiro bloco; verde de sucesso e neutros; sucesso breve de 600 a 900 ms | final menos doloroso baixou o desconforto global de 4,9 para 4,4 (682 pacientes); contexto médico, não checkout (revisão de resultados, Conyso) | Celebrar o pagamento antes da confirmação real, ou enterrar problema de entrega sob animação, gera chargeback. |
| Resumo antes do clique final (recência) | Linha com total, periodicidade e próxima cobrança junto do CTA final: "R$ 59/mês, renova em 12/12 · Cancele quando quiser" | imediatamente acima do botão de pagar; texto secundário legível; nenhuma | a vantagem dos itens finais caiu após 10 s de tarefa e sumiu aos 30 s (46 participantes, memória imediata) (resumo, Psychology.com) | Repetir só os benefícios e empurrar renovação e taxas para longe do botão é apresentação desequilibrada e vira cobrança contestada. |
| Prova em tempo real | Linha discreta com atividade recente perto do preço: "12 compras nas últimas 24 horas" | junto do preço ou da disponibilidade, com espaço reservado; neutra com ponto verde; fade de 200 ms, sem rotação automática | +4,09% na conversão geral e +5,7% no celular (A/B de 15 dias) (The Scout Store, Flockr, 2025) | Notificação sintetizada ou sem janela de tempo é atividade falsa (FTC) e o visitante que reconhece o padrão desconfia do resto da página. |
| Depoimento em vídeo de cliente (UGC) | Cartões verticais 9:16 com capa estática e botão de reprodução: "Maria usa há 3 meses · 0:42" | junto da demonstração ou da objeção que o vídeo responde; capa real, sem filtro de marca; o player só carrega após o toque | quem interagiu com o vídeo converteu 3,4 vezes mais (observacional: quem assiste já queria comprar) (Hyland’s, Firework) | Vídeo roteirizado ou pago sem identificação apresentado como cliente comum é endosso oculto (FTC) e cai no primeiro comentário. |
| Reversão de risco | Linha de condições ao lado do CTA e bloco de garantia ou devolução: "Teste de 14 dias, sem cartão · devolução em 7 dias" | sob o CTA e ao lado do preço; neutra, ícone de escudo na cor da marca; nenhuma | 67% dos sites de produto não mostravam o custo total perto da compra; custos extras foram motivo de abandono para 40% dos compradores que abandonaram por outras razões que não navegar (Baymard, página de produto e pesquisa de checkout) | Garantia cheia de letra miúda, ou "sem cartão" quando cobra depois, é promessa quebrada (CDC art. 30 e 37) e atrai o pedido de reembolso em massa. |

### CTAs com números (`ctaPlan`)

| Item | Valor de partida | Evidência |
|---|---|---|
| Quantidade | 3 em página média; sobe 1 a cada 3 telas além de 6 (estimativa) | r1 técnica 5: sem frequência universal |
| Posição | herói, depois do bloco decisivo, fechamento; em 6.000 px: 160, 2730, 5300 px | Clear Within: acima da dobra +80% em adições (3 dias) |
| Repetição | a cada 3 telas em 390 px e a cada 2 em 1440 px (estimativa) | r1 e r3: testar, não aplicar |
| Botão | 48 a 56 px de altura; largura total no celular; rótulo de 16 a 18 px | r1 técnica 6; r4 técnica 2 |
| Barra fixa no celular | 64 a 80 px, preço e CTA, aparece quando o do herói sai | Little Bible Stories: +27% cliques, +8% adições, +7% conversão (Blend Commerce, 2026) |
| Secundário | contorno ou link; WhatsApp em e-commerce e serviço | GetUplift: sem secundário +18% ligações, -7% agendamentos |
| Cor | acento de maior contraste com a superfície (vividPalette); só no CTA | Directive: 0,43% para 0,81%; Expoze.io: +25% cliques |
| Microinteração | scale(.98), 120 a 180 ms; "Processando…" sem mudar a largura | 99Ways: 50,66% para 54,91% (1.974 participantes) |
| Microcopy | linha de 14 a 16 px sob o botão com cartão, prazo e cobrança | Cal.com, Buildium (2026) |
| Rótulo | verbo mais objeto, 2 a 5 palavras; primeira pessoa como hipótese | Going: +104% mês contra mês (ofertas diferentes) |

### Prova social (`socialProofPlan`)

| Prova | Componente | Posição | Densidade | Evidência |
|---|---|---|---|---|
| logos | faixa de 3 a 5 logotipos reais, cor discreta | logo abaixo do CTA do herói | 1 faixa por página | Stacked Marketer (2025): prova social abaixo da dobra no lugar de um logotipo, mais de 53% relativo, sem amostra informada |
| numeros | faixa de 2 a 3 números com unidade, fonte e período | abaixo do herói | 1 faixa por página | Notion (2026): usuários, empresas e nota G2 como alegações da marca |
| depoimento | cartão com citação fiel, nome, função, empresa e resultado | junto da demonstração ou da objeção que responde | 1 a cada 2 a 3 telas (estimativa) | RoomPriceGenie na Notion (2026): mais de 30 horas por mês, resultado do cliente |
| avaliacoes | nota, quantidade e origem verificável, com link para o conjunto | junto do título e do CTA | resumo no topo e lista completa abaixo | TurboDebt (Trustpilot, 2026): +14% na página Apply Now |
| ugc | cartões 9:16 com capa estática; player sob demanda | depois da demonstração | 3 a 5 cartões numa fileira | Hyland’s (Firework): 3,4 vezes mais conversão em quem interagiu, observacional |
| tempo-real | linha discreta com janela de tempo explícita | perto do preço ou da disponibilidade, espaço reservado | 1 linha por tela | The Scout Store (Flockr, 2025): +4,09% na conversão, A/B de 15 dias |
| caso | cartão de caso com número do cliente e link | depois da oferta, antes das objeções | 1 a 3 casos | Zapier (Arcade, 2025): demo embutida +70% em contatos comerciais |

### Formulários (`formPlan`)

| Oferta | Campos | Modo | Observação |
|---|---:|---|---|
| lead-magnet | 1 a 2 | inline | HubSpot (40 mil páginas): mais campos, menos conversão; telefone só se a entrega precisar |
| trial-saas | 2 a 3 | inline | Scrape.do: +28% em inscrições após simplificar (sem controle) |
| curso | 2 a 4 | inline ou 2 etapas | pedir contato perto do resultado |
| serviço, demo | 3 a 5 | inline ou 2 a 3 etapas | etapa de contato separada da qualificação (Lytx, Samsara, KlientBoost) |
| checkout | cerca de 8 | uma página, compra como visitante | Baymard 2024: média de 11,3 campos e 5,1 etapas |
| inline contra modal | - | inline | 45,53% de envios por interação contra 25,96% em modal (Factors.ai, 2025, observacional) |
| quiz | 3 a 5 perguntas | uma por tela | 4,4% com "iniciar ou pular" contra 21,3% direto (Lavender World, Claspo, 2026) |
| calculadora | 3 entradas | painel entradas e resultado | BEMO: 4.000 visitantes e US$ 4 milhões em pipeline (Outgrow) |
| WhatsApp | mensagem inicial com nome e URL | CTA secundário | Hering: R$ 1,5 milhão em jan/2025, 20% de conversão conversacional (OmniChat, 2026) |

### Preços (`pricingTable`)

| Decisão | Regra | O que o estudo diz |
|---|---|---|
| Número de planos | 3 a 4 cartões; o resto na comparação | Hick-Hyman: de 4 a 8 alternativas a informação sobe de 2 para 3 bits |
| Destaque | um card com borda, fundo e faixa | Von Restorff mede memória (60% contra 45,7%), não escolha |
| Âncora | plano premium visível com diferenciais reais | sem resultado público que isole o efeito (HubSpot, Schematic) |
| Ordem | crescente contra premium primeiro, um teste de cada vez | medir receita por visitante e distribuição entre planos |
| Toggle | acima dos cartões; equivalente mensal e total anual | Masterly: +24% em início de testes com anual pré-selecionado (não isola o toggle); Notion: "Economize até 20% no anual" |
| Enquadramento | total em destaque, "+ R$ X por mês" sob ele | 14,5% para 16,9% nos conjuntos médio e grande (30.426 compras) |
| Chamariz | só com planos reais | +9,2 pontos no clássico; 11 de 91 replicações com efeito confiável |

### GEO: o que a página precisa (`geoReadiness`)

| Item | Peso | O que fazer |
|---|---:|---|
| respostaDiretaNoTopo | 20 | Resposta direta de 1 parágrafo no topo da página, antes do detalhe. |
| h2Perguntas | 12 | Seções em torno de uma pergunta real: H2 em forma de pergunta e resposta logo abaixo. |
| faq | 12 | FAQ com 4 a 6 perguntas reais, respostas curtas e link para o detalhe. |
| schema | 14 | JSON-LD (Product, Offer, Article, FAQPage ou Organization) gerado dos mesmos dados da tela. |
| dadosEmHtml | 14 | Título, preço, especificações e disponibilidade em HTML, não em imagem nem atrás de clique. |
| tabelaComparativa | 6 | Tabela HTML para comparações (planos, modelos, antes e depois). |
| dataEFonte | 8 | Data de atualização e fonte junto de cada número. |
| botsPermitidos | 8 | Googlebot, OAI-SearchBot e PerplexityBot permitidos no robots, se a meta é aparecer nessas buscas. |
| linksInternos | 6 | Links internos apontando para a página, com texto descritivo. |

- Permitir o bot não garante citação; a página precisa ser indexável e elegível a trecho.
- FAQPage continua vocabulário válido, mas o Google não exibe mais rich result de FAQ desde 07/05/2026; use o FAQ para resolver objeções.
- Ahrefs (2026, 1.885 páginas com JSON-LD novo): sem aumento relevante de citações no ChatGPT ou AI Mode; schema descreve, não garante.

### Pós-conversão (`postConversion`)

| Oferta | Primeiro bloco | Próximos passos | Oferta complementar |
|---|---|---|---|
| lead-magnet | Material liberado: botão de download e cópia enviada ao e-mail | abrir o material; conferir o e-mail em 2 minutos; ver o próximo conteúdo da série | convite para a demonstração ou o curso, em card identificado |
| trial-saas | Conta criada com o que fazer primeiro | concluir a primeira tarefa em até 5 minutos; convidar a equipe; agendar uma conversa de 15 minutos | tour interativo da primeira tarefa, sem formulário |
| curso | Matrícula confirmada com o acesso à aula 1 | assistir à aula 1; entrar na comunidade; baixar o material de apoio | trilha seguinte ou materiais complementares, em card identificado |
| servico | Pedido recebido com data e hora do retorno | preparar 3 informações para a conversa; ver 1 caso parecido; falar no WhatsApp se for urgente | caso de cliente parecido, sem novo formulário |
| ecommerce | Pedido com número, status, entrega prevista e contato | acompanhar o pedido; ver como usar o produto; salvar o recibo | recomendação complementar em card identificado (Posh Peanut: +39% de receita pós-compra em 3 meses, Rebuy, 2025) |

- E-mail: O primeiro e-mail repete título, imagem e CTA prometidos na página e explica o que vem depois; fluxos de boas-vindas separados por origem (Bird & Blend: receita dos fluxos +42% em 2025, Klaviyo).
- WhatsApp: CTA "Continuar no WhatsApp" com mensagem inicial do contexto; mensagem de campanha só para quem pediu receber (Gain City: custo por clique 13% menor em campanha de Black Friday, 2025).
- Demo interativa: Tour clicável sem formulário inicial, logo após o benefício, com pontos sobre a interface e CTA final; meça embed, início, conclusão e conversão separados. Zapier: +70% em contatos comerciais (Arcade, 2025); PDQ: 3,19% para 6,14% antes e depois (Storylane, 2026).
- Comunidade: Seção com benefícios, exemplos de membros e próximos eventos; atividade como conteúdo real (Celsius UK: cerca de 2.000 membros, 972 posts, Club).
- Reativação: Recentes, recorrentes e inativos recebem páginas de retorno diferentes; "terceira compra" vira segmento VIP (Valentte, Klaviyo).

### Popup, barra de anúncio e tempo (`exitAndTiming`)

| Peça | Sugestão | Evidência |
|---|---|---|
| Popup de saída, desktop | testar atraso de 6 a 10 s contra sinal de saída; 2,4% de cadastro por exibição com 6 a 10 s, 1,9% imediato, 1,8% em saída (1,24 bilhão de exibições, 2025) | Omnisend, 2026; Phoria Jewellery, 3.500 inscrições de janeiro a maio de 2025 (Dazze) |
| Popup, celular | sinal comportamental próprio, como rolagem rápida para cima; sem saída de cursor | sinal próprio |
| Frequência | uma exibição por sessão; sem popup no pagamento | r4 técnica 11 |
| Barra de anúncio | 36 a 44 px no desktop, até 2 linhas no celular; uma mensagem e um link, como "Frete grátis acima de R$ X · Ver condições"; sem rotação automática; testar mensagem e cor separadamente | Salty Captain: +234,54% de cliques e +13,39% na conversão ao testar a cor (Convert, 2025) |
| Personalização | utm_campaign mapeia variantes aprovadas de H1 e CTA, com padrão para origem desconhecida (Wantable, Landingi, 2026); "Continue explorando" para quem volta com carrinho (Empria: 16% dos pedidos com recomendados, Aqurate, 2025). | r4 técnicas 13 e 14 |

## Receitas

Receita completa, com o esqueleto HTML e Tailwind 4 e o prompt do agente, em `receitas/layout/landing-page-exuberante.md`. Os cinco passos que valem para qualquer landing:

1. Decida a oferta, o nível de consciência e o canal; chame `landingAnatomy` e guarde a sequência e os pontos de CTA.
2. Peça o texto ao `writingBrief` (conclusão na frente, provas com número, base e período) e as variantes de H1 a `headlineVariants`; rótulos por `ctaLabel` e condições por `microcopySet`.
3. Monte o herói pela ordem de `heroSpec`, com a escala de `displayScale` e a cor do CTA de `ctaPlan({ paleta })`.
4. Distribua prova (`socialProofPlan`), 3 a 4 gatilhos (`persuasionLayer`), formulário (`formPlan`) e, se houver planos, a tabela (`pricingTable`).
5. Rode `conversionAudit` na descrição da página; com o site no ar, alimente-o com a saída de `INSPECIONAR` do adaptador e atue nas sugestões de prioridade alta.

Descrição mínima para a auditoria (todos os campos são opcionais; o que falta vale 50 e aparece como `semDados`):

```js
import { conversionAudit } from '../src/algoritmos/layout/conversao.mjs';

const relatorio = conversionAudit({
  oferta: 'trial-saas',
  secoes: ['heroi', 'prova', 'oferta', 'objecoes', 'faq', 'cta-final'],
  palavras: 520,
  ctas: [
    { posicao: 'heroi', rotulo: 'Iniciar teste grátis', primario: true },
    { rotulo: 'Ver planos' },
    { rotulo: 'Começar agora', primario: true },
  ],
  provas: ['logos', 'depoimento'],
  formulario: { campos: 2 },
  faq: 5,
  microcopySobCta: true,
  velocidade: { lcpMs: 2100, inpMs: 160, cls: 0.04 },
  geo: { respostaDiretaNoTopo: true, faq: 5, schema: ['FAQPage'], dadosEmHtml: true },
});
// relatorio.pontuacao, relatorio.eixos.cta.pontos, relatorio.sugestoes
```

Com a página inspecionada, o mesmo objeto aceita o retorno de `INSPECIONAR` (campos `estrutura.botoes`, `formularios`, `campos`, `secoes`, `videos` e `desempenho.lcpMs`, `cls`, `bytes`):

```js
const inspecao = await pagina.evaluate(INSPECIONAR);
const relatorio = conversionAudit({ ...inspecao, oferta: 'curso', provas: ['depoimento'], geo: { faq: 4 } });
```

## Prompts prontos

1. Sequência e briefing: `Você é diretor de conversão. Para a oferta [oferta] com público no nível [consciência] vindo de [canal], rode landingAnatomy e entregue a sequência de seções, o alvo de palavras, os pontos de CTA e, por seção, o que ela precisa ter. Em seguida chame writingBrief com promessa, leitor e 3 provas com número, base e período. Aceite: herói, prova, oferta, objeções, FAQ e CTA final na ordem da anatomia; um CTA no herói visível em 390 x 844 e 1440 x 900. Armadilha: copiar a ordem de outra oferta.`
2. Herói exuberante: `Você é dev front-end de peças expressivas. Monte o herói conforme heroSpec: H1 com displayScale até 168 px no desktop e no mínimo 5x o corpo no celular, subheadline, CTA primário de 48 a 56 px na cor de maior contraste da vividPalette, microcopy de condição, CTA secundário em contorno, prova rápida e mídia real. Aceite: a 390 e a 1440 px H1, benefício e CTA dentro da dobra; mídia sem loading lazy e com dimensões reservadas. Proibido: três botões preenchidos, carrossel de depoimentos no herói. Armadilha: animação de entrada que atrasa o LCP.`
3. Camada de persuasão: `Aplique persuasionLayer para [oferta] com no máximo 4 gatilhos e 2 visíveis por tela. Para cada um entregue o componente, o texto com dado real, a posição, a cor e a animação, e o dado que o alimenta. Aceite: escassez e urgência em telas diferentes; um único card destacado por grupo de planos; nenhum contador sem fonte de dado. Armadilha: contador estático que nunca zera.`
4. Prova social: `Distribua socialProofPlan para [provas]: faixa de 3 a 5 logotipos abaixo do herói, números com unidade e período, depoimento com nome e resultado junto da objeção, cartões UGC 9:16 com capa estática e player sob demanda. Aceite: espaço reservado, CLS até 0,1, uma prova a cada 2 a 3 telas. Armadilha: carrossel automático que esconde o melhor depoimento.`
5. Formulário e WhatsApp: `Implemente formPlan para [oferta] com [N] campos: inline em coluna única, rótulo visível, ou 2 a 3 etapas com "Etapa 1 de 3" e respostas preservadas ao voltar; CTA "Tirar dúvidas no WhatsApp" com mensagem inicial do produto, longe da barra fixa. Aceite: início e abandono por etapa medidos; envio com estado carregando e erro com motivo. Armadilha: telefone obrigatório sem necessidade.`
6. Preços: `Monte pricingTable com [planos]: 3 a 4 cartões, um destaque, premium visível, toggle mensal e anual com equivalente mensal e total anual, diferença incremental sob cada total, botões alinhados na base. Aceite: atualização conjunta de todos os preços no toggle; um teste de ordem por vez. Armadilha: plano fictício como chamariz.`
7. GEO e pós-conversão: `Rode geoReadiness na página e corrija o que faltar: resposta direta no topo, H2 em forma de pergunta, FAQ de 4 a 6 itens com JSON-LD FAQPage gerado do mesmo dado, preço e especificações em HTML, data e fonte nos números. Depois descreva a página de agradecimento com postConversion: confirmação, 3 próximos passos, continuação por e-mail e WhatsApp e demo interativa. Armadilha: schema que descreve o que não está na tela.`
8. Auditoria: `Rode conversionAudit com a descrição da página (ou a saída de INSPECIONAR) e entregue a pontuação por eixo, as 5 sugestões de maior prioridade e a ordem de implementação. Aceite: cada sugestão aponta a função que a resolve. Armadilha: otimizar o eixo que já está em 100.`

## Anti-padrões

1. Três ou mais CTAs preenchidos competindo no fechamento, no lugar de um destino só (Deep Forestry: 9,5% de cliques sem resultado, depois 0,5%).
2. Herói sem CTA ou com CTA que só aparece depois da primeira rolagem em 390 x 844.
3. Rótulos "Clique aqui", "Saiba mais", "Enviar", "OK" e "Continuar" soltos.
4. Carrossel automático de depoimentos, logotipos sem contexto e números sem unidade, fonte e período.
5. Contador regressivo que reinicia, estoque que não é da variante e atividade recente sintetizada.
6. Preço "de" que nunca foi praticado; preço total fora da vista; parcela no lugar do total.
7. Vários planos destacados, plano fictício só para empurrar a escolha, tabela com 6 ou mais cartões.
8. Formulário de 8 campos para um lead magnet; telefone obrigatório sem uso na entrega.
9. Popup imediato, a cada página, ou sobre um formulário em preenchimento.
10. Barra fixa que cobre o botão de WhatsApp ou aparece com o CTA do herói ainda na tela.
11. Vídeo de 4 minutos carregado antes da primeira interação; imagem do herói com `loading="lazy"`.
12. Animação de CTA em laço infinito (99Ways: a passagem à página seguinte subiu ao removê-la).
13. Schema que declara avaliação, preço ou autoria que a tela não mostra; FAQ escrito para rich result e não para objeção.
14. Texto dinâmico que muda preço ou condição por parâmetro de URL sem validação.
15. Medir só clique: conversão final, lead qualificado, cancelamento e devolução fecham a conta.

## Referências

- https://unbounce.com/conversion-benchmark-report/ e https://unbounce.com/conversion-benchmark-report/methodology/ (benchmarks por setor)
- https://unbounce.com/conversion-benchmark-report/saas-conversion-rate/, /education-conversion-rate/, /professional-services-conversion-rate/ e https://unbounce.com/copy-analyzer-report/ecommerce/ (comprimento por oferta)
- https://www.wordstream.com/blog/2025-google-ads-benchmarks e https://www.wordstream.com/blog/2026-google-ads-benchmarks
- https://www.nngroup.com/articles/scrolling-and-attention/ (atenção acima da dobra)
- https://clarity.microsoft.com/case-studies/2025/12/ e https://clarity.microsoft.com/case-studies/scrape-do/ (casos com mapas de clique)
- https://data36.com/landing-page-ab-test-case-study/ (página longa contra curta)
- https://baymard.com/blog/checkout-flow-average-form-fields e https://baymard.com/research-articles/current-state-ecommerce-product-page-ux
- https://web.dev/articles/vitals, https://web.dev/case-studies/nuvemshop e https://web.dev/case-studies/quintoandar-inp
- https://researchmgt.monash.edu/ws/portalfiles/portal/423908416/392343368_oa.pdf (escassez e urgência, metanálise)
- https://haas.berkeley.edu/wp-content/uploads/Jung2016.pdf (ancoragem)
- https://www.nature.com/articles/s41599-025-05000-w (Zeigarnik) e https://www.yorku.ca/mack/hci1992.html (Fitts)
- https://www.ftc.gov/reports/bringing-dark-patterns-light, https://www.gov.br/mj/pt-br/assuntos/arquivos-imprensa/senacon/cartilha-black-friday-senacon-2025/@@download/file e https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm (limites por gatilho)
- https://unbounce.com/landing-page-copywriting/ e https://www.getlandra.com/blog/5-stages-of-awareness (4U e níveis de consciência)
- https://wistia.com/blog/optimal-video-length (vídeo e VSL)
- https://blendcommerce.com/blogs/ab-tests-shopify/better-placed-sticky-add-to-cart-product-page-conversion e https://99ways.io/cta-button-a-b-test-animation-vs-no-animation/ (barra fixa e microinteração)
- https://www.factors.ai/labs/whats-the-right-number-of-demo-form-fields e https://claspo.io/cases/from-1.6-to-21-cr-how-lavender-world-found-the-right-popup-mechanic/ (formulário e quiz)
- https://www.omnisend.com/blog/email-popup-statistics/ e https://www.convert.com/blog/shopify-ab-testing/ab-testing-on-shopify-guide/ (popup e barra de anúncio)
- https://omni.chat/blog/chat-commerce-brasil-varejo/ (WhatsApp no Brasil)
- https://developers.google.com/search/docs/appearance/ai-features, https://platform.openai.com/docs/bots/ e https://ahrefs.com/blog/schema-ai-citations/ (GEO)
- https://www.navattic.com/report/state-of-the-interactive-product-demo-2025 e https://www.arcade.software/post/zapier (demos interativas)
- https://firework.com/customer-stories/hylands e https://www.rebuyengine.com/case-studies/posh-peanut (UGC e pós-compra)
- `src/algoritmos/layout/conversao.mjs`, `src/algoritmos/direcao/escrita.mjs`, `src/algoritmos/fundamentos/tipografia.mjs` (displayScale), `src/algoritmos/fundamentos/paleta.mjs` (vividPalette), `src/adaptadores/site.mjs` (INSPECIONAR)
