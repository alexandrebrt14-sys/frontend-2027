# Os 54 prompts da galeria de 18 formatos visuais
Fonte: curso Claude Sheets, Whiteboards e Data, capítulo 12 (11/11/2026). Texto literal dos prompts, agrupados por formato. Cada formato tem 3 blocos: quadro no Whiteboards, dados no Sheets ou no Data e depois quadro, e versão final em SVG ou HTML pronta para PNG com 2.400 px ou mais. Números dos exemplos são ilustrativos, para treino.

## 1. Blueprint (planta técnica)

### Blueprint (planta técnica), Bloco 1 de 3, no Claude Whiteboards: Máquina de Vendas de um infoprodutor

```text
Você monta, no Claude Whiteboards, um blueprint da Máquina de Vendas da leadlovers para um infoprodutor que vende um curso de R$ 497.
<contexto>
A área responsável é marketing de aquisição, com apoio de produto e customer success (CS), em 18/11/2026.
A leadlovers quer mostrar como um funil pronto transforma captação, relacionamento e venda em processo replicável.
O visual deve servir para explicar a Máquina de Instagram em uma reunião de pré-vendas com infoprodutores.
Use somente os dados abaixo e marque qualquer suposição para validação humana.
</contexto>
<dados>
- Números ilustrativos para treino.
- Peça 01: anúncio ou post orgânico leva para landing page; dono: marketing de aquisição; data: 18/11/2026.
- Peça 02: landing page com promessa do curso, prova social e formulário; conversão estimada: 28%; dono: produto; data: 19/11/2026.
- Peça 03: formulário com nome, e-mail, WhatsApp e interesse; tag: curso-497; dono: produto; data: 19/11/2026.
- Peça 04: e-mail 1 de boas-vindas em até 5 min; taxa de abertura ilustrativa: 42%; dono: conteúdo e SEO/GEO; data: 20/11/2026.
- Peça 05: automação de WhatsApp via Zaplovers com lembrete e prova; resposta ilustrativa: 18%; dono: customer success (CS); data: 20/11/2026.
- Peça 06: lead scoring (pontuação do lead) soma 10 pontos por clique e 20 por resposta; dono: dados; data: 21/11/2026.
- Peça 07: checkout LLpay do curso de R$ 497; abandono ilustrativo: 36%; dono: produto; data: 22/11/2026.
- Peça 08: área de membros/EAD com certificado; ativação até D+2; dono: customer success (CS); data: 23/11/2026.
- Peça 09: sequência de retenção por e-mail e WhatsApp; dono: customer success (CS); data: 24/11/2026.
</dados>
<estilo_visual>
Use gramática de planta de engenharia em cianotipo: fundo azul profundo #0B3D91, linhas brancas finas #FFFFFF, grade milimetrada em #7FB3FF com 25% de opacidade, cotas com setas e medidas de tempo. Use roxo #6B2BD9 e rosa #FF3D7F só para destaque de caminho crítico. Tipografia técnica sem serifa, texto branco. Ícone de megafone para anúncio, página para landing page, formulário para captura, envelope para e-mail, balão para WhatsApp, velocímetro para lead scoring, carrinho para checkout, capelo para área de membros. Hierarquia: título 32, peças 18, cotas 14, notas 12. Deixe espaço em branco entre módulos.
</estilo_visual>
<regras>
1. Crie grupos visuais por pilar: captação, relacionamento, vendas e retenção.
2. Use textos curtos dentro das formas, com até 6 palavras por rótulo.
3. Numere todas as peças de 01 a 09 e conecte por setas de fluxo.
4. Inclua dono por papel em cada peça, nunca nome de pessoa.
5. Marque com [validar] toda suposição de canal, taxa, ordem ou dependência.
6. Não inventar dado real da empresa, cliente, contrato, comissão ou fechamento financeiro.
7. Mostre cotas de tempo, como D+0, D+1 e D+2, sem alongar os rótulos.
8. Evite o erro comum de blueprint: excesso de texto dentro da planta; use notas laterais.
9. Inclua carimbo de folha no canto inferior direito com título, versão v1, data 18/11/2026 e responsável por papel.
10. Depois de montar, permita que eu selecione a área checkout LLpay e peça revisão só nela.
</regras>
Formato de saída:
Entregue uma tela em Whiteboard com o blueprint completo, legenda de símbolos à esquerda, carimbo no canto inferior direito, setas de dependência e grupos por pilar. Inclua uma nota dizendo: selecione qualquer área para revisão localizada. Para exportar, usar Share > Export > PNG.
Critério de pronto:
- Todas as 9 peças aparecem numeradas.
- Cada peça tem dono por papel e data.
- A grade, as cotas, a legenda e o carimbo estão visíveis.
- O caminho landing page até área de membros fica claro em até 10 segundos.
- Toda suposição aparece com [validar].
```

### Blueprint (planta técnica), Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Onboarding de 14 dias

```text
Você monta, no Claude Sheets e depois no Claude Whiteboards, um blueprint da operação de onboarding de 14 dias da leadlovers para cliente novo.
<contexto>
A área responsável é customer success (CS), com apoio de suporte e produto, em 23/11/2026.
O objetivo é transformar os 14 primeiros dias em uma planta operacional clara, com etapas, donos e datas.
Comece em uma planilha revisável e depois transforme o resumo em uma planta técnica no Whiteboards.
O visual será usado em uma reunião interna de melhoria da ativação.
</contexto>
<dados>
- Números ilustrativos para treino.
- Aba Base_Onboarding: colunas Dia, Etapa, Dono por papel, Sinal de sucesso, Risco, Data, Status, Observação.
- Dia 0: boas-vindas e checklist inicial; dono: customer success (CS); data: 23/11/2026; status: em curso.
- Dia 1: conexão de domínio e remetente; dono: suporte; data: 24/11/2026; risco: DNS pendente.
- Dia 2: importar leads e aplicar tags; dono: produto; data: 25/11/2026; sinal: 500 leads importados.
- Dia 3: criar landing page; dono: customer success (CS); data: 26/11/2026; sinal: página publicada.
- Dia 5: ativar e-mail marketing e primeira automação; dono: suporte; data: 28/11/2026; sinal: envio teste OK.
- Dia 7: configurar WhatsApp via Zaplovers; dono: suporte; data: 30/11/2026; risco: conta sem aprovação [validar].
- Dia 10: revisar lead scoring (pontuação do lead) e segmentação; dono: dados; data: 03/12/2026; sinal: regra ativa.
- Dia 14: reunião de valor e próximos passos; dono: customer success (CS); data: 07/12/2026; sinal: primeira campanha lançada.
- Fórmula revisável na aba Resumo: =CONT.SES(G:G;B2) para contar status e =SEERRO(PROCV(A2;Base_Onboarding!A:H;4;FALSO);pendente) para buscar sinal.
</dados>
<estilo_visual>
No Whiteboards, aplique blueprint em cianotipo: fundo #0B3D91, linhas finas #FFFFFF, grade milimetrada #89BFFF, cotas com setas por dia, legenda de símbolos e carimbo no canto inferior direito. Use #6B2BD9 para etapas de produto, #FF3D7F para riscos, #00C2A8 para sinais de sucesso e neutros #EAF2FF. Tipografia técnica sem serifa. Ícone de aperto de mão para boas-vindas, globo para domínio, banco de dados para importação, página para landing page, envelope para e-mail, balão para WhatsApp, medalha para reunião de valor. Hierarquia: título 30, etapa 17, cota 13, legenda 12.
</estilo_visual>
<regras>
1. Primeiro crie a planilha com as abas Base_Onboarding e Resumo.
2. Mostre as fórmulas de resumo de forma revisável, sem esconder lógica.
3. Depois gere no Whiteboards a planta com linha de tempo D0 a D14.
4. Use textos curtos dentro das formas, com no máximo 7 palavras.
5. Marque com [validar] toda suposição de risco, status ou dependência.
6. Não inventar dado real da empresa, cliente, contrato, comissão ou fechamento financeiro.
7. Dono sempre por papel, nunca nome de pessoa.
8. Evite o erro comum de blueprint: misturar etapa e métrica no mesmo bloco; deixe métrica em nota técnica.
9. Agrupe por frente: configuração, primeira campanha, ativação e valor.
10. Inclua uma área selecionável chamada Gargalos para eu pedir revisão só nela.
</regras>
Formato de saída:
Entregue a planilha inicial com abas e fórmulas. Em seguida, entregue o Whiteboard em estilo blueprint, com grade, cotas D0-D14, setas de dependência, legenda, carimbo com título, versão v1, data 23/11/2026 e responsável customer success (CS). Exporte por Share > Export > PNG.
Critério de pronto:
- As 8 etapas aparecem na planilha e no quadro.
- As fórmulas estão visíveis para revisão.
- Cada etapa tem data, dono por papel, status ou sinal.
- A área Gargalos pode ser selecionada para revisão.
- O visual parece uma planta técnica, com grade, cotas e carimbo.
```

### Blueprint (planta técnica), Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Programa de agências parceiras com white-label e multiconta

```text
Você monta, no Claude como artefato visual SVG ou no Claude Design, um blueprint final de alta fidelidade do programa de agências parceiras da leadlovers com white-label e multiconta.
<contexto>
A área responsável é parcerias/agências, com apoio de comercial, em 02/12/2026.
O programa precisa explicar como uma agência entra, ativa clientes e opera várias contas com marca própria.
O blueprint será apresentado para liderança e para o time comercial em uma versão pronta para PNG.
Use uma planta técnica clara, com dependências e pontos de controle.
</contexto>
<dados>
- Números ilustrativos para treino.
- Peça 01: candidatura da agência; dono: parcerias/agências; data: 02/12/2026; meta ilustrativa: 40 candidaturas.
- Peça 02: qualificação comercial; dono: comercial; data: 05/12/2026; critério: nicho, carteira e capacidade de suporte.
- Peça 03: aceite do termo operacional sem valor financeiro; dono: parcerias/agências; data: 08/12/2026.
- Peça 04: provisionamento multiconta; dono: produto; data: 10/12/2026; limite ilustrativo inicial: 10 contas.
- Peça 05: configuração white-label; dono: produto; data: 12/12/2026; itens: domínio, logo e e-mails.
- Peça 06: treinamento de implantação; dono: customer success (CS); data: 15/12/2026; duração ilustrativa: 2 encontros.
- Peça 07: kit de vendas com tese Mais vendas. Menos esforço; dono: marketing de aquisição; data: 18/12/2026.
- Peça 08: playbook de suporte nível 1; dono: suporte; data: 22/12/2026; SLA ilustrativo: 1 dia útil.
- Peça 09: painel de contas ativas e uso; dono: dados; data: 05/01/2027; métrica: contas com campanha publicada.
- Peça 10: rotina mensal de expansão; dono: parcerias/agências; data: 31/01/2027.
</dados>
<estilo_visual>
Crie um SVG ou HTML em alta fidelidade com largura mínima de 2.400 px. Use blueprint/cianotipo: fundo #0B3D91, grade técnica #75AAFF com opacidade baixa, linhas #FFFFFF, cotas com setas, numeração de peças e carimbo de folha no canto inferior direito. Paleta de apoio: roxo #6B2BD9 para módulos de produto, rosa #FF3D7F para pontos comerciais, verde #00C2A8 para operação ativa, cinza claro #EAF2FF para notas. Tipografia: Inter, IBM Plex Sans ou similar técnica. Ícone de prédio para agência, funil para qualificação, chaves para acesso, camadas para multiconta, etiqueta para white-label, livro para treinamento, headset para suporte, gráfico para painel. Use amplo espaço em branco.
</estilo_visual>
<regras>
1. Gere um visual final, polido, pronto para apresentação.
2. Use textos curtos dentro das formas, até 6 palavras.
3. Numere todas as peças de 01 a 10 e liste a legenda de símbolos.
4. Marque com [validar] qualquer suposição de limite, SLA, data ou métrica.
5. Não inventar dado real da empresa, cliente, contrato, comissão ou fechamento financeiro.
6. Dono sempre por papel, nunca nome de pessoa.
7. Mostre dependências: qualificação antes de multiconta, white-label antes de kit de venda público, treinamento antes da operação ativa.
8. Evite o erro comum de blueprint: linhas cruzadas demais; use barramentos horizontais e cotas externas.
9. Inclua carimbo com título, versão vFinal, data 02/12/2026 e responsável parcerias/agências.
10. Se usar HTML, mantenha o SVG embutido e exportável em PNG.
</regras>
Formato de saída:
Entregue um artefato visual SVG ou HTML com o blueprint completo em 2.400 px ou mais de largura, pronto para exportação em PNG de alta resolução. A tela deve exibir fundo azul, grade, cotas, legenda, carimbo, peças numeradas e setas de dependência.
Critério de pronto:
- O programa cabe em uma leitura de esquerda para direita.
- As 10 peças têm dono por papel e data.
- White-label e multiconta aparecem como módulos centrais.
- O arquivo exporta em PNG nítido com 2.400 px ou mais.
- Toda suposição está marcada com [validar].
```

## 2. Roadmap

### Roadmap, Bloco 1 de 3, no Claude Whiteboards: Roadmap AI-first do 1º trimestre de 2027

```text
Você monta, no Claude Whiteboards, um roadmap AI-first do 1º trimestre de 2027 da leadlovers para produto, marketing, customer success (CS) e dados.
<contexto>
A área responsável é produto, com liderança compartilhada entre marketing de aquisição, customer success (CS) e dados, em 16/01/2027.
A leadlovers quer organizar iniciativas de IA que ajudem captação, relacionamento, vendas e retenção.
O foco é mostrar prioridades, dependências e marcos entre janeiro e março de 2027.
O quadro deve permitir revisão por área selecionada, sem mexer no restante.
</contexto>
<dados>
- Números ilustrativos para treino.
- Produto: melhorias da LeadIA para Newsletter com IA; status: em curso; 16/01/2027 a 20/02/2027; dono: produto.
- Produto: sugestões de automação para Máquina de Instagram; status: planejado; 03/02/2027 a 15/03/2027; dono: produto.
- Marketing de aquisição: campanha Mais vendas. Menos esforço com casos genéricos; status: planejado; 23/01/2027 a 28/02/2027; dono: marketing de aquisição.
- Conteúdo e SEO/GEO: páginas explicativas sobre IA na leadlovers; status: em curso; 18/01/2027 a 10/03/2027; dono: conteúdo e SEO/GEO.
- Customer success (CS): playbook de ativação com prompts para 14 dias; status: planejado; 01/02/2027 a 24/02/2027; dono: customer success (CS).
- Dados: painel de uso da Newsletter com IA; status: em risco; 20/01/2027 a 17/02/2027; dono: dados.
- Marco: piloto interno da LeadIA em 31/01/2027; dono: produto.
- Marco: primeira análise de adoção em 24/02/2027; dono: dados.
- Marco: revisão executiva do trimestre em 27/03/2027; dono: liderança.
</dados>
<estilo_visual>
Use gramática de roadmap: trilhas horizontais por área e colunas por mês, com faixa vertical de agora em 16/01/2027. Barras por iniciativa com cor por status: planejado #6B2BD9, em curso #FF3D7F, entregue #00A86B, em risco #E65100. Fundo #F8FAFC, texto #111827, linhas #CBD5E1. Ícones de linha: chip para IA, envelope para Newsletter com IA, Instagram para Máquina de Instagram, gráfico para dados, bússola para GEO, headset para CS. Hierarquia: título 30, meses 18, áreas 16, barras 14. Use espaço em branco generoso e setas de dependência finas.
</estilo_visual>
<regras>
1. Crie trilhas horizontais para produto, marketing de aquisição, conteúdo e SEO/GEO, customer success (CS), dados e liderança.
2. Use textos curtos dentro das barras, até 6 palavras.
3. Inclua marcos em losango e dependências com setas.
4. Marque com [validar] toda suposição de prazo, status, dependência ou escopo.
5. Não inventar dado real da empresa, cliente, contrato, comissão ou fechamento financeiro.
6. Dono sempre por papel, nunca nome de pessoa.
7. Agrupe iniciativas de IA sem misturar campanha, produto e métrica na mesma barra.
8. Evite o erro comum de roadmap: transformar barra em lista de tarefas; detalhe fica em nota lateral.
9. Depois de montar, deixe eu selecionar a trilha de dados e pedir revisão só nela.
10. Inclua legenda de status no topo direito.
</regras>
Formato de saída:
Entregue um Whiteboard com roadmap em colunas Janeiro, Fevereiro e Março de 2027, trilhas por área, barras coloridas, marcos em losango, setas de dependência, faixa de agora e legenda de status. Exporte por Share > Export > PNG.
Critério de pronto:
- Todas as áreas têm uma trilha própria.
- As iniciativas aparecem nas datas corretas.
- A faixa de agora em 16/01/2027 está visível.
- Marcos e dependências ficam claros.
- Toda suposição está marcada com [validar].
```

### Roadmap, Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Roadmap de GEO (grafia e fatos da marca)

```text
Você monta, no Claude Sheets e depois no Claude Whiteboards, um roadmap de GEO da leadlovers para corrigir grafia e fatos da marca nas respostas de IA.
<contexto>
A área responsável é conteúdo e SEO/GEO, com apoio de dados e marketing de aquisição, em 19/01/2027.
GEO significa otimização para mecanismos generativos, ou seja, melhorar como assistentes de IA citam a marca.
A prioridade é reforçar a grafia leadlovers, a tese Mais vendas. Menos esforço e os pilares do produto.
Comece pelos dados no Claude Sheets e transforme o resumo em um roadmap visual no Whiteboards.
</contexto>
<dados>
- Números ilustrativos para treino.
- Aba GEO_Iniciativas: colunas Área, Iniciativa, Fato-alvo, Status, Início, Fim, Dono por papel, Dependência, Evidência para revisar.
- Conteúdo e SEO/GEO: página sobre grafia leadlovers; fato-alvo: grafia em minúsculo; status: em curso; 19/01/2027 a 06/02/2027; dono: conteúdo e SEO/GEO.
- Conteúdo e SEO/GEO: atualizar página sobre pilares; fato-alvo: captação, relacionamento, vendas e retenção; status: planejado; 01/02/2027 a 20/02/2027; dono: conteúdo e SEO/GEO.
- Marketing de aquisição: campanha de mensagens da marca; fato-alvo: Mais vendas. Menos esforço; status: planejado; 07/02/2027 a 28/02/2027; dono: marketing de aquisição.
- Dados: amostra manual de respostas de IA; fato-alvo: menções corretas; status: em risco; 23/01/2027 a 17/02/2027; dono: dados.
- Produto: atualizar descrições da LeadIA e Newsletter com IA; fato-alvo: função correta; status: planejado; 13/02/2027 a 03/03/2027; dono: produto.
- Marco: revisão de 30 prompts de teste em 20/02/2027; dono: dados.
- Marco: pacote de correções publicado em 10/03/2027; dono: conteúdo e SEO/GEO.
- Fórmula revisável na aba Resumo: =CONT.SES(GEO_Iniciativas!D:D;A2) para contar status e =NÚM.CARACT(C2) para medir tamanho do fato-alvo.
</dados>
<estilo_visual>
No Whiteboards, use roadmap com trilhas horizontais por área e colunas por mês, de janeiro a março de 2027. Barras por status: planejado #6B2BD9, em curso #FF3D7F, entregue #00A86B, em risco #E65100. Fundo #FFFFFF, linhas #E5E7EB, texto #111827, faixa de agora em #FFF1F2 na data 19/01/2027. Ícones de linha: lupa para GEO, letra a para grafia, livro para fatos da marca, megafone para campanha, banco de dados para amostra, chip para IA. Tipografia Inter ou similar. Pouco texto nas barras, notas laterais para detalhes.
</estilo_visual>
<regras>
1. Primeiro crie a planilha com abas GEO_Iniciativas e Resumo.
2. Mostre as fórmulas de contagem e tamanho de texto de forma revisável.
3. Depois gere o roadmap no Whiteboards com trilhas por área.
4. Use textos curtos dentro das barras, até 6 palavras.
5. Marque com [validar] toda suposição de status, evidência, prazo ou dependência.
6. Não inventar dado real da empresa, cliente, contrato, comissão ou fechamento financeiro.
7. Dono sempre por papel, nunca nome de pessoa.
8. Evite o erro comum de roadmap: esconder dependências; desenhe setas entre amostra, correção e publicação.
9. Inclua uma nota: grafia desejada no corpo do texto é leadlovers.
10. Deixe a trilha conteúdo e SEO/GEO selecionável para revisão localizada.
</regras>
Formato de saída:
Entregue a planilha com dados e fórmulas. Em seguida, entregue o Whiteboard com roadmap Jan-Mar 2027, trilhas por área, barras coloridas, marcos em losango, faixa de agora, dependências e legenda. Exporte por Share > Export > PNG.
Critério de pronto:
- A planilha contém todas as iniciativas e fórmulas.
- O roadmap mostra janeiro, fevereiro e março de 2027.
- A grafia leadlovers aparece em uma nota visível.
- Marcos e dependências aparecem com setas.
- Toda suposição está marcada com [validar].
```

### Roadmap, Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Roadmap final do canal de agências

```text
Você monta, no Claude como artefato visual HTML ou no Claude Design, um roadmap final de alta fidelidade do canal de agências da leadlovers de dezembro/2026 a março/2027.
<contexto>
A área responsável é parcerias/agências, com apoio de comercial, produto e customer success (CS), em 01/12/2026.
O objetivo é apresentar a evolução do canal de agências com white-label, multiconta e operação assistida.
O material será mostrado para liderança em uma reunião de priorização.
A saída precisa ser visualmente pronta para exportação em PNG de alta resolução.
</contexto>
<dados>
- Números ilustrativos para treino.
- Parcerias/agências: definir oferta do programa; status: entregue; 01/12/2026 a 12/12/2026; dono: parcerias/agências.
- Comercial: qualificação e pitch para agências; status: em curso; 08/12/2026 a 20/01/2027; dono: comercial.
- Produto: pacote multiconta v1; status: em curso; 15/12/2026 a 31/01/2027; dono: produto.
- Produto: ajustes white-label; status: planejado; 10/01/2027 a 21/02/2027; dono: produto.
- Customer success (CS): onboarding de agência em 14 dias; status: planejado; 16/01/2027 a 17/02/2027; dono: customer success (CS).
- Suporte: base de ajuda para agência; status: planejado; 23/01/2027 a 10/03/2027; dono: suporte.
- Dados: painel de contas por agência; status: em risco; 01/02/2027 a 17/03/2027; dono: dados.
- Marco: piloto com 5 agências em 31/01/2027; dono: parcerias/agências.
- Marco: primeira revisão do canal em 28/02/2027; dono: liderança.
- Marco: plano de escala em 31/03/2027; dono: liderança.
</dados>
<estilo_visual>
Crie HTML ou SVG com largura mínima de 2.400 px, proporção 16:9 ou panorâmica. Use roadmap executivo com trilhas horizontais por área e colunas Dez/2026, Jan/2027, Fev/2027, Mar/2027. Barras com cor por status: entregue #00A86B, em curso #FF3D7F, planejado #6B2BD9, em risco #E65100. Fundo #F8FAFC, cartões #FFFFFF, texto #111827, linhas #CBD5E1. Faixa de agora vertical em 01/12/2026 com #DBEAFE. Ícones de linha: aperto de mãos para parcerias, funil para comercial, camadas para produto, headset para CS, livro para suporte, gráfico para dados. Espaço em branco amplo, cantos levemente arredondados.
</estilo_visual>
<regras>
1. Gere uma versão final polida, pronta para apresentar.
2. Use textos curtos dentro das barras, até 6 palavras.
3. Mostre marcos em losango e setas de dependência.
4. Marque com [validar] toda suposição de prazo, status, piloto, escala ou dependência.
5. Não inventar dado real da empresa, cliente, contrato, comissão ou fechamento financeiro.
6. Dono sempre por papel, nunca nome de pessoa.
7. Inclua legenda de status fixa no topo.
8. Evite o erro comum de roadmap: sobrepor barras no mesmo trilho; empilhe barras com respiro vertical.
9. Destaque white-label e multiconta como dependências centrais do canal.
10. Se usar HTML, inclua CSS completo no próprio artefato para exportação limpa.
</regras>
Formato de saída:
Entregue um artefato visual HTML ou SVG em alta fidelidade, com largura mínima de 2.400 px, pronto para exportar como PNG em alta resolução. A tela deve conter título, período, trilhas, meses, barras, marcos, setas, legenda e faixa de agora.
Critério de pronto:
- Todas as iniciativas aparecem entre dez/2026 e mar/2027.
- Cada barra tem status, dono por papel e período.
- Os marcos 31/01/2027, 28/02/2027 e 31/03/2027 estão visíveis.
- White-label e multiconta têm destaque visual.
- O PNG exportado fica nítido com 2.400 px ou mais.
```

## 3. Handwritten (escrito à mão)

### Handwritten (escrito à mão), Bloco 1 de 3, no Claude Whiteboards: Retrospectiva da Black Friday 2026

```text
Você monta, no Claude Whiteboards, um quadro handwritten da retrospectiva da campanha de Black Friday 2026 da leadlovers.
<contexto>
A área responsável é marketing de aquisição, com apoio de conteúdo e SEO/GEO, comercial e dados, em 30/11/2026.
A leadlovers quer revisar a campanha de Black Friday sem perder aprendizados para o calendário de 2027.
O quadro deve parecer uma conversa de time em quadro branco, com poucos itens por área.
Após montar, quero selecionar um bloco e pedir ajuda só nele.
</contexto>
<dados>
- Números ilustrativos para treino.
- Tema da campanha: Mais vendas. Menos esforço; dono: marketing de aquisição; data: 16/11/2026.
- Oferta pública usada: Starter R$ 197/mês e Essential R$ 297/mês; dono: comercial; data: 20/11/2026.
- Público principal: infoprodutores e criadores de cursos; dono: marketing de aquisição; data: 20/11/2026.
- Canal 1: e-mail marketing para base; taxa de abertura ilustrativa: 39%; dono: conteúdo e SEO/GEO; data: 24/11/2026.
- Canal 2: mídia paga para landing page; CPL ilustrativo: R$ 18,90; dono: marketing de aquisição; data: 25/11/2026.
- Canal 3: webinar de demonstração da Máquina de Instagram; inscritos ilustrativos: 620; dono: marketing de aquisição; data: 26/11/2026.
- Aprendizado: WhatsApp respondeu melhor em leads com tag curso; dono: dados; data: 27/11/2026.
- Ponto de atenção: dúvidas sobre LLpay e área de membros; dono: suporte; data: 28/11/2026.
- Próxima ação: reaproveitar criativos com prova de processo; dono: marketing de aquisição; data: 30/11/2026.
</dados>
<estilo_visual>
Use gramática handwritten: quadro branco #FFFFFF com leve textura, letra de forma escrita à mão, canetas hidrográficas preta #111827, azul #2563EB e vermelha #DC2626. Use post-its amarelos #FFF59D para aprendizados, círculos vermelhos para atenção e sublinhados azuis para ações. Ícones simples desenhados à mão: megafone para campanha, envelope para e-mail, gráfico para mídia, câmera para webinar, balão para WhatsApp, cartão para LLpay. Poucos itens por área, no máximo 5 blocos principais. Título grande 34, blocos 18, notas 15. Deixe bastante espaço em branco.
</estilo_visual>
<regras>
1. Organize o quadro em 5 áreas: objetivo, canais, sinais, aprendizados e próximas ações.
2. Use textos curtos dentro dos post-its, até 8 palavras.
3. Inclua dono por papel e data em cada item importante.
4. Marque com [validar] toda suposição sobre motivo, causa, público ou desempenho.
5. Não inventar dado real da empresa, cliente, contrato, comissão ou fechamento financeiro.
6. Dono sempre por papel, nunca nome de pessoa.
7. Use setas desenhadas para ligar canal a aprendizado.
8. Evite o erro comum de handwritten: excesso de itens pequenos; priorize legibilidade.
9. Coloque uma área selecionável chamada Ideias para 2027 para revisão localizada.
10. Inclua nota no canto inferior: revisar números antes de uso externo.
</regras>
Formato de saída:
Entregue um Whiteboard em estilo quadro branco escrito à mão, com post-its, setas, círculos, sublinhados e ícones simples. O bloco Ideias para 2027 deve ficar separado para seleção e revisão. Para exportar, usar Share > Export > PNG.
Critério de pronto:
- O quadro tem no máximo 5 áreas principais.
- Cada item importante traz dono por papel e data.
- Os aprendizados ficam visualmente separados dos números.
- O bloco Ideias para 2027 está selecionável.
- Toda suposição aparece com [validar].
```

### Handwritten (escrito à mão), Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Brainstorm de pautas do blog

```text
Você monta, no Claude Sheets e depois no Claude Whiteboards, um quadro handwritten de brainstorm de pautas do blog da leadlovers para infoprodutores.
<contexto>
A área responsável é conteúdo e SEO/GEO, com apoio de marketing de aquisição e produto, em 09/02/2027.
O objetivo é gerar pautas úteis para criadores de cursos que precisam captar, relacionar e vender com processo.
Comece no Claude Sheets com uma lista priorizada e fórmulas simples.
Depois transforme a priorização em um quadro branco escrito à mão no Whiteboards.
</contexto>
<dados>
- Números ilustrativos para treino.
- Aba Pautas_Blog: colunas Tema, Pilar, Palavra-chave, Intenção, Esforço 1-5, Impacto 1-5, Prioridade, Dono por papel, Data.
- Tema: como montar landing page de curso; pilar: captação; palavra-chave: landing page para curso; esforço 2; impacto 5; dono: conteúdo e SEO/GEO; data: 09/02/2027.
- Tema: sequência de e-mails para lançamento; pilar: relacionamento; palavra-chave: e-mail marketing para infoprodutor; esforço 3; impacto 5; dono: conteúdo e SEO/GEO; data: 10/02/2027.
- Tema: automação de Instagram pelo direct; pilar: captação; palavra-chave: automação de Instagram; esforço 3; impacto 4; dono: marketing de aquisição; data: 12/02/2027.
- Tema: WhatsApp no follow-up de vendas; pilar: relacionamento; palavra-chave: automação de WhatsApp; esforço 2; impacto 5; dono: marketing de aquisição; data: 14/02/2027.
- Tema: área de membros com certificado; pilar: vendas e retenção; palavra-chave: área de membros EAD; esforço 4; impacto 4; dono: produto; data: 17/02/2027.
- Tema: lead scoring (pontuação do lead) para cursos; pilar: relacionamento; palavra-chave: pontuação de leads; esforço 3; impacto 4; dono: dados; data: 20/02/2027.
- Fórmula revisável na coluna Prioridade: =SEERRO(F2/E2;0). Formatação condicional: prioridade acima de 2 em verde e abaixo de 1,5 em vermelho.
</dados>
<estilo_visual>
No Whiteboards, aplique visual handwritten: página de caderno #FFFDF7 com linhas leves #E5E7EB, letra de forma escrita à mão, caneta preta #111827 para texto, azul #2563EB para setas e vermelha #DC2626 para alertas. Post-its amarelos #FFF59D para pautas prioritárias e rosa claro #FFE4EF para dúvidas. Ícones desenhados: página para landing page, envelope para e-mail, Instagram para direct, balão para WhatsApp, capelo para área de membros, velocímetro para lead scoring. Hierarquia: título 32, grupos 20, post-its 16. Poucos itens por grupo.
</estilo_visual>
<regras>
1. Primeiro crie a planilha Pautas_Blog com a fórmula de prioridade visível.
2. Aplique formatação condicional revisável na coluna Prioridade.
3. Depois gere o Whiteboard em 3 grupos: captação, relacionamento, vendas e retenção.
4. Use textos curtos nos post-its, até 8 palavras.
5. Marque com [validar] toda suposição de palavra-chave, intenção, esforço ou impacto.
6. Não inventar dado real da empresa, cliente, contrato, comissão ou fechamento financeiro.
7. Dono sempre por papel, nunca nome de pessoa.
8. Evite o erro comum de handwritten: colocar a planilha inteira no quadro; leve só as ideias priorizadas.
9. Inclua uma área selecionável chamada Pautas campeãs para revisão localizada.
10. Mostre no canto direito uma mini legenda da fórmula prioridade = impacto / esforço.
</regras>
Formato de saída:
Entregue primeiro a planilha com colunas, fórmula e formatação condicional. Depois entregue o Whiteboard handwritten em página de caderno, com post-its agrupados por pilar, setas, círculos e mini legenda. Exporte por Share > Export > PNG.
Critério de pronto:
- A planilha mostra a fórmula de prioridade.
- O quadro tem 3 grupos de pilar bem separados.
- Cada pauta tem dono por papel e data.
- A área Pautas campeãs está selecionável.
- Toda suposição aparece com [validar].
```

### Handwritten (escrito à mão), Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Reunião semanal de churn do CS

```text
Você monta, no Claude como artefato visual SVG ou no Claude Design, um quadro handwritten final de alta fidelidade das anotações da reunião semanal de churn do customer success (CS) da leadlovers.
<contexto>
A área responsável é customer success (CS), com apoio de suporte, produto e dados, em 17/03/2027.
A reunião semanal revisa sinais de risco, causas prováveis e ações de retenção para clientes em crescimento.
O quadro deve parecer uma foto limpa de um quadro branco bem organizado, pronto para apresentação interna.
Use somente dados de treino e destaque suposições para validação humana.
</contexto>
<dados>
- Números ilustrativos para treino.
- Sinal 1: queda de uso do e-mail marketing por 14 dias; volume ilustrativo: 38 contas; dono: dados; data: 17/03/2027.
- Sinal 2: WhatsApp não configurado após D+7; volume ilustrativo: 24 contas; dono: customer success (CS); data: 17/03/2027.
- Sinal 3: landing page sem publicação após D+5; volume ilustrativo: 31 contas; dono: suporte; data: 17/03/2027.
- Causa provável: dúvida de domínio e remetente; dono: suporte; data: 18/03/2027.
- Causa provável: falta de primeira campanha pronta; dono: customer success (CS); data: 18/03/2027.
- Ação 1: checklist de ativação no D+1; dono: customer success (CS); data: 20/03/2027.
- Ação 2: vídeo curto sobre Zaplovers; dono: suporte; data: 22/03/2027.
- Ação 3: modelo de Newsletter com IA para primeira campanha; dono: produto; data: 24/03/2027.
- Ação 4: alerta de risco no painel; dono: dados; data: 27/03/2027.
- Marco: revisão do impacto na reunião de 31/03/2027; dono: liderança.
</dados>
<estilo_visual>
Crie um SVG ou HTML com largura mínima de 2.400 px, estilo handwritten de quadro branco. Fundo #FFFFFF com textura sutil, sombras leves nos post-its e aparência de caneta hidrográfica. Use preto #111827 para anotações, azul #2563EB para ações, vermelho #DC2626 para riscos, amarelo #FFF59D para post-its e verde #DCFCE7 para compromissos concluíveis. Tipografia manuscrita legível, como Patrick Hand, Comic Neue ou fallback cursivo simples. Ícones de linha desenhados: gráfico caindo para churn, envelope para e-mail, balão para WhatsApp, página para landing page, chave para domínio, chip para LeadIA. Hierarquia: título 36, seções 24, post-its 18, notas 15.
</estilo_visual>
<regras>
1. Gere uma versão final polida, pronta para apresentação interna.
2. Organize em 4 áreas: sinais, causas prováveis, ações da semana e pendências para liderança.
3. Use textos curtos nos post-its, até 8 palavras.
4. Marque com [validar] toda suposição de causa, impacto, volume ou prioridade.
5. Não inventar dado real da empresa, cliente, contrato, comissão ou fechamento financeiro.
6. Dono sempre por papel, nunca nome de pessoa.
7. Ligue sinais a causas e ações com setas desenhadas.
8. Evite o erro comum de handwritten: letra pequena demais; preserve legibilidade em tela cheia.
9. Inclua uma caixa no canto inferior chamada Próxima reunião: 31/03/2027.
10. Se usar HTML, deixe o CSS embutido e o layout exportável em PNG.
</regras>
Formato de saída:
Entregue um artefato visual SVG ou HTML em alta fidelidade, largura mínima de 2.400 px, pronto para exportar em PNG de alta resolução. A tela deve parecer um quadro branco escrito à mão, com post-its, setas, círculos, sublinhados e áreas bem separadas.
Critério de pronto:
- As 4 áreas principais estão claras e legíveis.
- Cada ação tem dono por papel e data.
- Sinais, causas e ações estão conectados por setas.
- A próxima reunião em 31/03/2027 aparece no canto inferior.
- O PNG exportado fica nítido com 2.400 px ou mais.
```

## 4. Decision matrix (matriz de decisão)

### Decision matrix (matriz de decisão), Bloco 1 de 3, no Claude Whiteboards: Canal para reativar leads frios

```text
Você monta, no Claude Whiteboards, uma matriz de decisão da leadlovers para escolher o canal de reativação de leads frios.
<contexto>
A área responsável é marketing de aquisição, com revisão de customer success (CS).
A decisão será usada em 23/11/2026 para planejar uma campanha de reativação de leads que pararam de interagir.
A leadlovers quer comparar e-mail, WhatsApp e SMS sem usar dados reais da operação.
A tese do quadro é simples: resposta rápida e cadência clara aumentam a chance de retomada do relacionamento.
</contexto>
<dados>
- números ilustrativos para treino.
- Opção 1: E-mail; dono: marketing de aquisição; data de teste: 30/11/2026; custo estimado: R$ 1.200,00.
- Opção 2: WhatsApp; dono: customer success (CS); data de teste: 01/12/2026; custo estimado: R$ 2.400,00.
- Opção 3: SMS; dono: suporte; data de teste: 02/12/2026; custo estimado: R$ 1.800,00.
- Critério A: alcance da base; peso 25%; notas sugeridas: e-mail 5, WhatsApp 4, SMS 3.
- Critério B: velocidade de resposta; peso 25%; notas sugeridas: e-mail 2, WhatsApp 5, SMS 4.
- Critério C: custo operacional; peso 20%; notas sugeridas: e-mail 5, WhatsApp 3, SMS 3.
- Critério D: personalização da cadência; peso 15%; notas sugeridas: e-mail 4, WhatsApp 5, SMS 2.
- Critério E: risco de incômodo; peso 15%; notas sugeridas: e-mail 4, WhatsApp 3, SMS 2.
- Fórmula do total: soma de nota vezes peso; maior total vence.
</dados>
<estilo_visual>
Use a gramática de decision matrix: tabela de opções × critérios, peso no cabeçalho, nota de 1 a 5 por célula, total ponderado calculado e linha vencedora destacada.
Ao lado, crie uma variante 2×2 esforço × impacto com quadrantes: ganho rápido, aposta estratégica, cuidado operacional e baixa prioridade.
Paleta: roxo #6B2BD9, rosa #FF3D7F, verde #17A673, amarelo #F5B700, cinza escuro #1F2937, cinza claro #F3F4F6 e branco #FFFFFF.
Tipografia: Inter ou similar; títulos em 28 px, cabeçalhos em 18 px, células em 15 px.
Ícones de linha: envelope para e-mail, balão de conversa para WhatsApp, celular com raio para SMS, troféu para vencedor.
Use bastante espaço em branco, bordas suaves no texto.
</estilo_visual>
<regras>
1. Comece criando um quadro com três grupos: matriz principal, mapa 2×2 e plano de validação.
2. Use textos curtos dentro das células e cartões.
3. Marque com [validar] toda suposição, inclusive notas, pesos e custos estimados.
4. Não invente dado real da empresa; use apenas os dados deste pedido.
5. Use dono por papel e nunca nome de pessoa.
6. Calcule o total ponderado de forma visível, com uma pequena legenda da fórmula.
7. Destaque uma única opção vencedora, mas mantenha as outras comparáveis.
8. Evite o erro comum de somar notas sem aplicar os pesos.
9. Inclua uma linha do tempo curta: preparar em 24/11/2026, disparar em 30/11/2026, revisar em 07/12/2026.
10. Depois de montar, permita que eu selecione só a área do mapa 2×2 e peça melhoria dos quadrantes.
</regras>
Formato de saída:
Mostre na tela um quadro visual no Claude Whiteboards com a matriz, o 2×2 e a linha do tempo. Agrupe por tema. Inclua um bloco de notas com suposições [validar]. Para exportar, use Share > Export e gere PNG.
Critério de pronto:
- A matriz tem 3 opções, 5 critérios, pesos e totais.
- A soma dos pesos é 100%.
- A opção vencedora está destacada.
- O 2×2 tem os quatro quadrantes nomeados.
- Donos aparecem apenas por papel.
```

### Decision matrix (matriz de decisão), Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: 2×2 esforço × impacto para 8 iniciativas de retenção

```text
Você monta, no Claude Sheets e depois no Claude Whiteboards, uma matriz de decisão 2×2 da leadlovers para priorizar 8 iniciativas de retenção.
<contexto>
A área responsável é customer success (CS), com apoio de dados.
A análise será preparada em 08/12/2026 e apresentada em 11/12/2026 para liderança.
A leadlovers quer ordenar iniciativas que ajudem clientes a chegar aos primeiros resultados nos 14 dias iniciais.
O visual final precisa deixar claro o que entra primeiro no plano de retenção.
</contexto>
<dados>
- números ilustrativos para treino.
- Crie no Claude Sheets a aba Retencao_2x2 com colunas: iniciativa, impacto_1a5, esforco_1a5, dono_papel, data_inicio, observacao.
- Onboarding guiado em 14 dias; impacto 5; esforço 3; dono customer success (CS); data 16/12/2026.
- Checklist de ativação no produto; impacto 4; esforço 2; dono produto; data 19/12/2026.
- Alerta de queda de uso; impacto 5; esforço 4; dono dados; data 05/01/2027.
- Webinar de boas práticas; impacto 3; esforço 2; dono conteúdo e SEO/GEO; data 12/01/2027.
- Diagnóstico de entregabilidade; impacto 4; esforço 3; dono suporte; data 16/01/2027.
- Playbook de upsell Starter para Essential; impacto 4; esforço 4; dono comercial; data 23/01/2027.
- Comunidade para clientes ativos; impacto 3; esforço 5; dono parcerias/agências; data 30/01/2027.
- Relatório mensal de valor percebido; impacto 5; esforço 3; dono customer success (CS); data 06/02/2027.
</dados>
<estilo_visual>
No Claude Sheets, aplique fórmula revisável: prioridade = impacto_1a5 - esforço_1a5; e uma coluna quadrante com SE: impacto >=4 e esforço <=3 vira ganho rápido; impacto >=4 e esforço >3 vira aposta estratégica; impacto <4 e esforço <=3 vira melhoria leve; caso contrário vira baixa prioridade.
Depois transforme o resultado no Claude Whiteboards em um gráfico 2×2 esforço × impacto, com bolhas numeradas e uma tabela lateral de apoio.
Paleta: #6B2BD9 para impacto alto, #FF3D7F para atenção, #17A673 para ganho rápido, #F59E0B para aposta, #1F2937 para texto e #F9FAFB para fundo.
Tipografia: Inter; título 30 px, eixos 18 px, bolhas 16 px, notas 14 px.
Ícones de linha: escudo para retenção, relógio para ativação em 14 dias, gráfico ascendente para impacto e ferramenta para esforço.
Use hierarquia clara, bastante espaço em branco no texto.
</estilo_visual>
<regras>
1. Comece pelos dados no Claude Sheets antes de desenhar o quadro.
2. Mostre as fórmulas em células visíveis ou em nota lateral revisável.
3. Marque com [validar] toda suposição, inclusive impacto, esforço e quadrante.
4. Não invente dado real da empresa; use apenas os dados fornecidos.
5. Use dono por papel e nunca nome de pessoa.
6. Textos dentro das bolhas devem ter no máximo 3 palavras; detalhes ficam na tabela lateral.
7. Nomeie os quadrantes: ganho rápido, aposta estratégica, melhoria leve e baixa prioridade.
8. Evite o erro comum de inverter os eixos: eixo X é esforço, eixo Y é impacto.
9. Ordene a tabela por quadrante e depois por prioridade.
10. Inclua um pedido de revisão de área selecionada: se eu selecionar o quadrante aposta estratégica, sugira divisão em etapas menores.
</regras>
Formato de saída:
Crie a aba Retencao_2x2 no Claude Sheets, com colunas, fórmulas e formatação condicional. Em seguida, gere no Claude Whiteboards o mapa 2×2 com bolhas, legenda, tabela lateral e donos por papel. Exporte o quadro em PNG via Share > Export.
Critério de pronto:
- As 8 iniciativas aparecem no Sheets e no Whiteboards.
- O eixo X é esforço e o eixo Y é impacto.
- Cada iniciativa tem quadrante, dono e data.
- As fórmulas estão revisáveis.
- As suposições estão marcadas com [validar].
```

### Decision matrix (matriz de decisão), Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Próximo nicho de expansão

```text
Você monta, no Claude como artefato visual SVG ou no Claude Design, uma matriz de decisão final da leadlovers para escolher o próximo nicho de expansão.
<contexto>
A área responsável é liderança, com apoio de comercial e conteúdo e SEO/GEO.
A apresentação será usada em 20/02/2027 em uma reunião de planejamento de go-to-market, ou seja, plano de entrada no mercado.
A leadlovers quer comparar clínicas de saúde, escritórios de advocacia e contabilidades.
A decisão considera aderência ao produto, facilidade de aquisição e potencial de processo replicável.
</contexto>
<dados>
- números ilustrativos para treino.
- Opção 1: clínicas de saúde; dono: comercial; data de validação: 27/02/2027.
- Opção 2: escritórios de advocacia; dono: conteúdo e SEO/GEO; data de validação: 06/03/2027.
- Opção 3: contabilidades; dono: parcerias/agências; data de validação: 13/03/2027.
- Critério A: dor de follow-up; peso 25%; notas: saúde 5, advocacia 4, contabilidade 4.
- Critério B: aderência a landing page + WhatsApp; peso 25%; notas: saúde 5, advocacia 4, contabilidade 3.
- Critério C: ciclo de venda estimado; peso 15%; notas: saúde 3, advocacia 3, contabilidade 4.
- Critério D: facilidade de conteúdo educativo; peso 15%; notas: saúde 4, advocacia 5, contabilidade 3.
- Critério E: potencial de parceria com agências; peso 20%; notas: saúde 4, advocacia 3, contabilidade 5.
- Fórmula do total: nota vezes peso, somando todos os critérios.
</dados>
<estilo_visual>
Faça uma versão final de alta fidelidade, em SVG ou HTML responsivo, com largura mínima de 2.400 px para exportação em PNG em alta resolução.
Use a gramática de decision matrix: tabela opções × critérios, pesos no cabeçalho, notas de 1 a 5, total ponderado, medalha visual na linha vencedora e uma mini variação 2×2 esforço × impacto no rodapé.
Paleta: roxo #6B2BD9, rosa #FF3D7F, azul petróleo #0F766E, verde #16A34A, cinza #111827, cinza claro #E5E7EB e fundo #FFFFFF.
Tipografia: Inter, Sora ou similar; título 44 px, subtítulo 24 px, tabela 20 px, notas de rodapé 16 px.
Ícones de linha: estetoscópio para saúde, balança para advocacia, calculadora para contabilidade, alvo para nicho escolhido.
Use sombra leve, cantos arredondados, alinhamento preciso, espaço em branco generoso no texto.
</estilo_visual>
<regras>
1. Primeira dobra do visual deve mostrar a pergunta de decisão e a recomendação.
2. Marque com [validar] toda suposição, inclusive notas, pesos e leitura de mercado.
3. Não invente dado real da empresa; use apenas os dados deste prompt.
4. Use dono por papel e nunca nome de pessoa.
5. Textos em células devem ser curtos; explicações ficam em legenda lateral.
6. Calcule o total ponderado e mostre a fórmula em nota discreta.
7. Destaque uma opção vencedora e mostre segundo lugar sem confundir a leitura.
8. Evite o erro comum de usar cores parecidas para notas altas e baixas; crie escala clara.
9. Inclua rodapé com fonte: exercício interno, dados ilustrativos, 20/02/2027.
10. Se algo depender de validação externa, sinalize [validar] em vez de completar com dado novo.
</regras>
Formato de saída:
Entregue um artefato visual SVG ou HTML pronto para apresentar, com título, matriz, recomendação, mini 2×2, legenda e rodapé. Inclua instrução de exportação em PNG com largura mínima de 2.400 px no Claude Design ou pelo artefato visual.
Critério de pronto:
- A recomendação aparece acima da dobra.
- A tabela tem pesos, notas e total ponderado.
- O rodapé tem fonte e data.
- O PNG pode ser exportado com 2.400 px ou mais.
- Nenhum dado real foi inventado.
```

## 5. Flowchart (fluxograma)

### Flowchart (fluxograma), Bloco 1 de 3, no Claude Whiteboards: Nutrição depois de um webinar

```text
Você monta, no Claude Whiteboards, um fluxograma da leadlovers para a automação de nutrição depois de um webinar.
<contexto>
A área responsável é conteúdo e SEO/GEO, com apoio de marketing de aquisição.
O webinar será em 18/11/2026 e o fluxo deve cobrir os 7 dias seguintes.
A leadlovers quer mostrar como e-mail, WhatsApp, tags e lead scoring (pontuação do lead) funcionam juntos.
O objetivo é transformar interesse inicial em próxima ação clara, sem usar dados reais da operação.
</contexto>
<dados>
- números ilustrativos para treino.
- Início: pessoa se inscreveu no webinar; dono: marketing de aquisição; data: 18/11/2026.
- Dado: presença confirmada, faltou ou assistiu replay; dono: dados; data: 19/11/2026.
- Ação: aplicar tag webinar_2026_nov; dono: conteúdo e SEO/GEO; data: 19/11/2026.
- Decisão: assistiu 50% ou mais? Sim soma 15 pontos; Não envia replay.
- Espera: aguardar 24 horas após envio do replay; dono: marketing de aquisição; data: 20/11/2026.
- Ação: enviar e-mail com resumo e CTA para Máquina de Instagram; dono: conteúdo e SEO/GEO; data: 21/11/2026.
- Decisão: clicou no CTA? Sim envia WhatsApp; Não entra em sequência de 3 e-mails.
- Ação: WhatsApp com convite para diagnóstico; dono: comercial; data: 22/11/2026.
- Decisão: pontuação >= 40? Sim criar oportunidade no CRM; Não manter nutrição.
- Fim: oportunidade criada ou nutrição leve por 14 dias.
</dados>
<estilo_visual>
Use a gramática de flowchart com formas padrão: oval para início e fim, retângulo para ação, losango para decisão com saídas Sim e Não, paralelogramo para dado e ícone de relógio para espera.
Fluxo de cima para baixo, com conectores sem cruzamento e setas claras.
Paleta: roxo #6B2BD9 para ações, rosa #FF3D7F para decisões, azul #2563EB para dados, amarelo #F59E0B para espera, cinza #1F2937 para texto e fundo #F9FAFB.
Tipografia: Inter; título 30 px, formas 16 px, rótulos das setas 14 px.
Ícones de linha: calendário para webinar, envelope para e-mail, balão para WhatsApp, etiqueta para tag, velocímetro para pontuação.
Mantenha espaço em branco entre ramificações no texto.
</estilo_visual>
<regras>
1. Comece criando grupos no quadro: entrada, qualificação, nutrição, passagem para CRM e fim.
2. Use textos curtos dentro das formas, com no máximo 7 palavras.
3. Marque com [validar] toda suposição, inclusive pontos, esperas e critérios de clique.
4. Não invente dado real da empresa; use apenas os dados deste pedido.
5. Use dono por papel e nunca nome de pessoa.
6. Toda decisão em losango deve ter exatamente duas saídas: Sim e Não.
7. Não cruze conectores; reposicione blocos para manter leitura limpa.
8. Evite o erro comum de colocar ação dentro de losango; decisão deve ser pergunta.
9. Inclua uma legenda das formas no canto inferior direito.
10. Depois de montar, permita que eu selecione só a área WhatsApp + CRM e peça ajuste do handoff.
</regras>
Formato de saída:
Mostre no Claude Whiteboards um fluxograma completo, com grupos, formas padrão, conectores, setas Sim e Não, legenda e donos por papel em notas pequenas abaixo das formas. Exporte em PNG por Share > Export.
Critério de pronto:
- O fluxo tem início e fim claros.
- Todo losango tem Sim e Não.
- Os conectores não se cruzam.
- Tags, pontuação e espera aparecem no desenho.
- Donos aparecem apenas por papel.
```

### Flowchart (fluxograma), Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Triagem de ticket de suporte por gravidade

```text
Você monta, no Claude Sheets e depois no Claude Whiteboards, um fluxograma da leadlovers para triagem de ticket de suporte por gravidade.
<contexto>
A área responsável é suporte, com apoio de produto.
O fluxo será revisado em 09/12/2026 para organizar atendimento de casos técnicos.
A leadlovers precisa separar incidentes críticos, dúvidas de uso e pedidos de melhoria.
O resultado deve começar como tabela revisável e virar fluxograma visual para treinamento interno.
</contexto>
<dados>
- números ilustrativos para treino.
- Crie no Claude Sheets a aba Triagem_Suporte com colunas: ordem, tipo_bloco, texto_curto, saida_sim, saida_nao, dono_papel, prazo, observacao.
- 1; início; ticket recebido; vazio; vazio; suporte; 09/12/2026; entrada.
- 2; dado; coletar canal, plano e módulo; vazio; vazio; suporte; 09/12/2026; [validar].
- 3; decisão; afeta login, envio ou checkout?; crítico; seguir triagem; suporte; 09/12/2026; gravidade alta.
- 4; ação; abrir incidente P1; vazio; vazio; suporte; 09/12/2026; avisar produto.
- 5; espera; resposta inicial em 30 min; vazio; vazio; suporte; 09/12/2026; [validar].
- 6; decisão; é dúvida de uso?; enviar guia; avaliar melhoria; suporte; 10/12/2026; base de ajuda.
- 7; ação; enviar passo a passo; vazio; vazio; suporte; 10/12/2026; incluir link interno [validar].
- 8; decisão; pede recurso novo?; registrar melhoria; escalar análise; produto; 10/12/2026; backlog [validar].
- 9; fim; ticket resolvido ou encaminhado; vazio; vazio; suporte; 11/12/2026; encerramento.
</dados>
<estilo_visual>
No Claude Sheets, mantenha a tabela como fonte do fluxo e use formatação condicional por tipo_bloco: início/fim, ação, decisão, dado e espera.
Depois crie no Claude Whiteboards um flowchart da esquerda para a direita, com oval de início e fim, retângulo de ação, losango de decisão com saídas Sim e Não, paralelogramo de dado e ícone de relógio para espera.
Paleta: #6B2BD9 para ações, #FF3D7F para decisões, #2563EB para dados, #F59E0B para espera, #111827 para texto, #F3F4F6 para fundo.
Tipografia: Inter; título 28 px, blocos 15 px, rótulos de setas 13 px.
Ícones de linha: headset para suporte, alerta para crítico, livro aberto para guia, caixa de entrada para ticket.
Use espaçamento regular, grade invisível, linhas ortogonais.
</estilo_visual>
<regras>
1. Comece no Claude Sheets com a aba Triagem_Suporte antes de desenhar.
2. Use a coluna tipo_bloco para escolher a forma correta no Whiteboards.
3. Marque com [validar] toda suposição, inclusive prazos e links internos.
4. Não invente dado real da empresa; use apenas os dados fornecidos.
5. Use dono por papel e nunca nome de pessoa.
6. Textos dentro das formas devem ser curtos e orientados à ação.
7. Todo losango deve terminar com ponto de interrogação e ter saídas Sim e Não.
8. Evite o erro comum de criar caminho sem fim; todo ramo precisa chegar a resolução ou encaminhamento.
9. Não deixe conectores cruzados; use curvas ou reposicione blocos.
10. Se eu selecionar a área de incidente P1, sugira melhorias só para essa área.
</regras>
Formato de saída:
Entregue a aba Triagem_Suporte no Claude Sheets com dados e cores. Depois gere no Claude Whiteboards o fluxograma com formas padrão, conectores, legenda e notas de dono/prazo. Exporte em PNG por Share > Export.
Critério de pronto:
- A tabela fonte existe e está revisável.
- O fluxograma usa as formas corretas.
- Todo caminho chega a fim ou encaminhamento.
- Decisões têm Sim e Não.
- Prazos e donos aparecem por papel.
```

### Flowchart (fluxograma), Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Passagem do lead com pontuação alta para o comercial

```text
Você monta, no Claude como artefato visual SVG ou no Claude Design, um fluxograma final da leadlovers para passagem do lead com pontuação alta do marketing para o comercial.
<contexto>
A área responsável é comercial, com apoio de marketing de aquisição.
O material será apresentado em 15/01/2027 para alinhar o handoff, ou seja, a passagem de responsabilidade entre áreas.
A leadlovers quer mostrar quando um lead vira oportunidade no CRM e quem age em cada etapa.
O fluxo usa lead scoring (pontuação do lead), tags e resposta rápida como critérios.
</contexto>
<dados>
- números ilustrativos para treino.
- Início: lead captado por landing page; dono: marketing de aquisição; data: 15/01/2027.
- Dado: origem, nicho, plano de interesse e consentimento; dono: dados; data: 15/01/2027.
- Ação: aplicar tag origem_lp_jan; dono: marketing de aquisição; data: 15/01/2027.
- Decisão: pontuação >= 60? Sim enviar para comercial; Não continuar nutrição.
- Espera: se pontuação entre 40 e 59, aguardar 48 horas e reavaliar; dono: marketing de aquisição; data: 17/01/2027.
- Ação: criar oportunidade no CRM; dono: comercial; data: 15/01/2027.
- Decisão: respondeu em até 2 horas? Sim agendar diagnóstico; Não acionar follow-up.
- Ação: follow-up por WhatsApp e e-mail; dono: comercial; data: 16/01/2027.
- Fim: diagnóstico agendado ou volta para nutrição por 14 dias; dono: comercial; data: 29/01/2027.
</dados>
<estilo_visual>
Crie uma versão final de alta fidelidade em SVG ou HTML, com largura mínima de 2.400 px para exportação em PNG em alta resolução.
Use flowchart horizontal com raias por área: marketing de aquisição, dados e comercial.
Use oval para início/fim, paralelogramo para dado, retângulo para ação, losango para decisão com saídas Sim e Não, e ícone de relógio para espera.
Paleta: roxo #6B2BD9 para marketing, rosa #FF3D7F para comercial, azul #2563EB para dados, amarelo #F59E0B para espera, cinza #111827 para texto e #FFFFFF para fundo.
Tipografia: Inter ou Sora; título 42 px, raias 22 px, blocos 18 px, rótulos de setas 15 px.
Ícones de linha: alvo para lead qualificado, etiqueta para tag, aperto de mãos para comercial, relógio para resposta rápida.
Use bastante espaço em branco, setas ortogonais, alinhamento por grade.
</estilo_visual>
<regras>
1. Primeira área do visual deve explicar a condição de entrada do lead.
2. Marque com [validar] toda suposição, inclusive pontuação, prazo de 2 horas e prazo de 14 dias.
3. Não invente dado real da empresa; use apenas os dados deste prompt.
4. Use dono por papel e nunca nome de pessoa.
5. Textos dentro das formas devem ter até 8 palavras.
6. Todo losango precisa ter pergunta e saídas Sim e Não.
7. Use raias para evitar confusão de responsabilidade entre áreas.
8. Evite o erro comum de deixar o Não sem destino; todo Não precisa de próxima ação.
9. Inclua legenda pequena com significado das formas.
10. Inclua rodapé com fonte: exercício interno, dados ilustrativos, 15/01/2027.
</regras>
Formato de saída:
Entregue um artefato visual SVG ou HTML pronto para apresentação, com título, raias, fluxograma, legenda e rodapé. Inclua instrução para exportar PNG em alta resolução, largura mínima de 2.400 px, pelo Claude Design ou pelo artefato visual.
Critério de pronto:
- O fluxo tem raias por área.
- Início, decisões, espera e fim usam formas corretas.
- Todo Sim e Não tem destino.
- O rodapé tem fonte e data.
- O visual exporta em PNG com 2.400 px ou mais.
```

## 6. Infographic (infográfico)

### Infographic (infográfico), Bloco 1 de 3, no Claude Whiteboards: Entregabilidade de e-mail

```text
Você monta, no Claude Whiteboards, um infográfico da leadlovers sobre boas práticas de entregabilidade de e-mail.
<contexto>
A área responsável é suporte, com apoio de produto.
O quadro será usado em 25/11/2026 para orientar clientes sobre configuração e higiene de base.
A leadlovers quer explicar SPF, DKIM, DMARC e lista limpa em linguagem simples.
O foco é reduzir erro de configuração antes de campanhas de e-mail marketing.
</contexto>
<dados>
- números ilustrativos para treino.
- Seção 1: SPF, ou autorização do servidor que pode enviar; dono: suporte; data: 25/11/2026.
- Seção 2: DKIM, ou assinatura digital do e-mail; dono: suporte; data: 25/11/2026.
- Seção 3: DMARC, ou regra de proteção do domínio; dono: produto; data: 26/11/2026.
- Seção 4: lista limpa, ou remoção de contatos inválidos e inativos; dono: customer success (CS); data: 27/11/2026.
- Número grande 1: 4 itens de configuração para revisar antes do disparo; denominador: checklist.
- Número grande 2: 7 dias de aquecimento sugerido para nova base [validar]; denominador: janela inicial.
- Número grande 3: 3 sinais de alerta: bounce, spam e queda de abertura; denominador: monitoramento.
- Comparação lado a lado: antes, campanha sem domínio configurado; depois, campanha com autenticação e lista limpa.
- Rodapé: fonte exercício interno, dados ilustrativos, 25/11/2026.
</dados>
<estilo_visual>
Use a gramática de infographic: título forte, 3 números grandes com rótulo e denominador, ícones de linha com metáfora clara, seções numeradas, comparação lado a lado e rodapé com fonte e data.
Paleta: roxo #6B2BD9, rosa #FF3D7F, verde #16A34A, amarelo #F59E0B, cinza escuro #111827, cinza claro #F3F4F6 e branco #FFFFFF.
Tipografia: Inter; título 34 px, números 54 px, seções 20 px, corpo 15 px, rodapé 12 px.
Ícones de linha: escudo para autenticação, chave para DKIM, placa de trânsito para DMARC, vassoura para lista limpa, envelope para e-mail.
Use cartões com cantos arredondados, espaço em branco amplo, leitura em Z.
</estilo_visual>
<regras>
1. Monte o quadro em blocos: topo, números grandes, checklist, comparação e rodapé.
2. Use textos curtos dentro dos cartões, com frases de até 10 palavras.
3. Marque com [validar] toda suposição, inclusive prazo de aquecimento e sinais de alerta.
4. Não invente dado real da empresa; use apenas os dados deste pedido.
5. Use dono por papel e nunca nome de pessoa.
6. Explique siglas na primeira aparição: SPF, DKIM e DMARC.
7. Cada número grande deve ter rótulo e denominador visível.
8. Evite o erro comum de mostrar número grande sem base de comparação ou denominador.
9. Inclua uma área selecionável chamada revisar checklist técnico.
10. Se eu selecionar essa área, sugira melhorias apenas nela.
</regras>
Formato de saída:
Mostre no Claude Whiteboards um infográfico vertical com título, 3 números grandes, 4 seções numeradas, comparação antes/depois, ícones, rodapé e notas [validar]. Exporte em PNG por Share > Export.
Critério de pronto:
- O título explica o tema em uma frase forte.
- Os 3 números têm rótulo e denominador.
- As siglas têm glosa breve.
- O rodapé tem fonte e data.
- O checklist técnico está agrupado para revisão selecionável.
```

### Infographic (infográfico), Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Resultado do trimestre do marketing

```text
Você monta, no Claude Data e depois no Claude Whiteboards, um infográfico da leadlovers com resultado ilustrativo do trimestre do marketing.
<contexto>
A área responsável é marketing de aquisição, com apoio de dados.
O painel será preparado em 31/03/2027 para contar a história do trimestre de janeiro a março.
A leadlovers quer mostrar aquisição, conteúdo, webinar e mídia paga em um visual executivo.
Os dados devem começar no Claude Data com SQL visível para revisão humana antes de virar infográfico.
</contexto>
<dados>
- números ilustrativos para treino.
- Fonte preparada no Claude Data: dataset_treino.marketing_trimestre.
- Campos: mes, canal, leads, mqls, cpl, webinars_inscritos, taxa_conversao_pct, dono_papel.
- Janeiro de 2027: 4.800 leads, 960 MQLs, CPL R$ 18,40, 1.200 inscritos em webinars, conversão 20,0%, dono marketing de aquisição.
- Fevereiro de 2027: 5.300 leads, 1.113 MQLs, CPL R$ 17,90, 1.450 inscritos em webinars, conversão 21,0%, dono marketing de aquisição.
- Março de 2027: 6.100 leads, 1.403 MQLs, CPL R$ 16,70, 1.800 inscritos em webinars, conversão 23,0%, dono marketing de aquisição.
- Canal destaque: conteúdo e SEO/GEO; 2.400 leads no trimestre; dono conteúdo e SEO/GEO.
- Canal de atenção: mídia paga; CPL médio R$ 19,20; dono marketing de aquisição.
- Data de corte: 31/03/2027; status: exercício interno.
</dados>
<estilo_visual>
No Claude Data, crie gráficos com SQL visível: total de leads por mês, MQLs por mês, CPL médio por mês e inscritos em webinars por mês.
Use uma consulta com SELECT mes, SUM(leads), SUM(mqls), AVG(cpl), SUM(webinars_inscritos), AVG(taxa_conversao_pct) FROM dataset_treino.marketing_trimestre GROUP BY mes ORDER BY mes.
Depois transforme o resultado no Claude Whiteboards em infográfico executivo.
Gramática: título forte, 4 números grandes com rótulo e denominador, ícones de linha, seções numeradas, comparação lado a lado janeiro × março, rodapé com fonte e data.
Paleta: #6B2BD9, #FF3D7F, #16A34A, #2563EB, #111827, #F3F4F6 e #FFFFFF.
Tipografia: Inter; título 34 px, números 56 px, subtítulos 20 px, corpo 15 px.
Ícones: megafone para aquisição, funil para MQL, moeda para CPL, câmera para webinar.
Use espaço em branco, cartões alinhados e visual limpo.
</estilo_visual>
<regras>
1. Comece no Claude Data e mostre a SQL de cada gráfico para revisão humana.
2. Marque com [validar] toda suposição, inclusive interpretação de destaque e atenção.
3. Não invente dado real da empresa; use apenas os dados fornecidos.
4. Use dono por papel e nunca nome de pessoa.
5. Cada número grande deve ter rótulo, denominador e período.
6. Textos devem ser curtos e executivos.
7. A comparação lado a lado deve usar janeiro e março, com mesma escala visual.
8. Evite o erro comum de misturar taxa, volume e custo no mesmo eixo.
9. Inclua nota clara de que os números são ilustrativos para treino.
10. Se eu selecionar o bloco mídia paga, sugira leitura só daquele bloco.
</regras>
Formato de saída:
Entregue no Claude Data os gráficos com SQL visível. Depois gere no Claude Whiteboards um infográfico vertical com título, 4 números grandes, comparação janeiro × março, seção de aprendizados, ícones e rodapé. Exporte em PNG por Share > Export.
Critério de pronto:
- A SQL aparece para cada gráfico.
- O infográfico tem 4 números com denominador.
- Janeiro e março são comparados lado a lado.
- O rodapé tem fonte e data.
- Nenhum número novo foi criado.
```

### Infographic (infográfico), Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Escolha entre Starter e Essential

```text
Você monta, no Claude como artefato visual HTML ou no Claude Design, um infográfico final da leadlovers para ajudar a escolher entre os planos Starter e Essential.
<contexto>
A área responsável é comercial, com apoio de customer success (CS).
O material será usado em 06/02/2027 em conversas consultivas com infoprodutores e educadores digitais.
A leadlovers quer explicar quando o Starter atende e quando o Essential faz mais sentido.
O foco é clareza de escolha, sem citar cliente, contrato, comissão ou fechamento financeiro.
</contexto>
<dados>
- números ilustrativos para treino.
- Starter: R$ 197,00/mês no mensal; até 5.000 leads; dono: comercial; data de revisão: 06/02/2027.
- Essential: R$ 297,00/mês no mensal; 5.000 a 50.000 leads; inclui automação de WhatsApp; dono: comercial; data de revisão: 06/02/2027.
- Número grande 1: 5.000 leads como ponto de atenção entre Starter e Essential; denominador: base de contatos.
- Número grande 2: R$ 100,00 de diferença mensal entre os planos públicos citados; denominador: preço mensal.
- Número grande 3: 3 pilares da plataforma: captação, relacionamento, vendas e retenção; denominador: cobertura de processo.
- Número grande 4: 14 dias iniciais para ativação guiada sugerida [validar]; denominador: onboarding.
- Comparação lado a lado: Starter para começar processo; Essential para escalar com WhatsApp e segmentação.
- Rodapé: fonte exercício interno com planos públicos informados no briefing, 06/02/2027.
</dados>
<estilo_visual>
Crie uma versão final em HTML ou SVG com largura mínima de 2.400 px para exportação em PNG em alta resolução.
Use gramática de infographic: título forte, 4 números grandes com rótulo e denominador, ícones de linha, seções numeradas, comparação lado a lado, chamada final e rodapé com fonte e data.
Paleta: roxo #6B2BD9, rosa #FF3D7F, verde #16A34A, azul #2563EB, cinza #111827, cinza claro #F3F4F6 e branco #FFFFFF.
Tipografia: Inter ou Sora; título 46 px, números 64 px, cabeçalhos 26 px, corpo 18 px, rodapé 14 px.
Ícones de linha: foguete para Starter, raio para Essential, usuários para leads, balão para WhatsApp, engrenagem para processo.
Us, cartões amplos, hierarquia forte e espaço em branco generoso.
</estilo_visual>
<regras>
1. Abra com a pergunta: Qual plano combina com seu momento?
2. Marque com [validar] toda suposição, inclusive onboarding de 14 dias e critérios de escolha.
3. Não invente dado real da empresa; use apenas os dados deste prompt.
4. Use dono por papel e nunca nome de pessoa.
5. Não cite cliente identificável, contrato, comissão ou fechamento financeiro.
6. Cada número grande deve ter rótulo e denominador.
7. A comparação lado a lado deve ter mesma altura, mesma escala visual e linguagem neutra.
8. Evite o erro comum de transformar o infográfico em tabela longa; mantenha leitura visual.
9. Inclua chamada final: Mais vendas. Menos esforço.
10. Inclua rodapé com fonte e data.
</regras>
Formato de saída:
Entregue um artefato visual HTML ou SVG pronto para apresentação, com título, 4 números grandes, comparação Starter × Essential, seções numeradas, ícones, chamada final e rodapé. Inclua instrução para exportar PNG em alta resolução, largura mínima de 2.400 px, no Claude Design ou pelo artefato.
Critério de pronto:
- O visual diferencia Starter e Essential em até 10 segundos.
- Os 4 números têm denominador.
- A comparação é lado a lado e equilibrada.
- O rodapé tem fonte e data.
- O PNG exporta com 2.400 px ou mais.
```

## 7. Canvas

### Canvas, Bloco 1 de 3, no Claude Whiteboards: Lean Canvas do programa de agências

```text
Você monta, no Claude Whiteboards, um Lean Canvas do programa de agências parceiras da leadlovers para decisão de go-to-market.
<contexto>
A área responsável é parcerias/agências, com apoio de marketing de aquisição e produto.
Data da primeira versão: 18/11/2026. Data de revisão executiva: 25/11/2026.
A tese é que uma agência traz vários clientes e precisa de operação multiconta, white-label e suporte consultivo.
O quadro deve transformar a ideia em blocos claros para priorização de 90 dias.
</contexto>
<dados>
- números ilustrativos para treino.
- Problema: agências gastam tempo copiando funis entre clientes; dono parcerias/agências; data 18/11/2026.
- Segmento: agências com 5 a 30 clientes ativos; dono marketing de aquisição; data 19/11/2026.
- Proposta única: Mais vendas. Menos esforço para cada carteira; dono liderança; data 20/11/2026.
- Solução: Máquina de Instagram, templates de landing page e automação de WhatsApp; dono produto; data 21/11/2026.
- Canais: webinar, conteúdo GEO e indicação por parceiros; dono conteúdo e SEO/GEO; data 23/11/2026.
- Receita: plano Essential a partir de R$ 297,00/mês e Plus sob consulta; dono financeiro; data 24/11/2026.
- Custos: onboarding, suporte VIP e materiais de enablement; dono customer success; data 24/11/2026.
- Métricas-chave: 40 agências cadastradas, 12 ativações, churn mensal de 3,5%; dono dados; data 31/12/2026.
- Vantagem: funis prontos, CRM nativo, LeadIA e integrações oficiais; dono produto; data 15/01/2027.
</dados>
<estilo_visual>
Use a gramática de canvas: tela com 9 blocos fixos em grade 3x3, cada bloco com título, ícone de linha e 3 a 5 post-its curtos.
Paleta: roxo #6B2BD9 para títulos, rosa #FF3D7F para destaques, fundo #F7F5FF, texto #1F1F29, linhas #D8D3EA, alerta #FFB020.
Tipografia: Inter ou Arial, títulos 28 px, subtítulos 18 px, post-its 15 px.
Ícones: alvo para segmento, sirene para problema, lâmpada para solução, megafone para canais, moeda para receita, ferramenta para custos, gráfico para métricas, medalha para vantagem, coração para proposta.
Garanta espaço em branco generoso, alinhamento por grade no texto.
</estilo_visual>
<regras>
1. Comece criando o quadro em Whiteboards na aba Artifacts, bloco Whiteboard.
2. Use textos curtos dentro das formas, com até 9 palavras por post-it.
3. Marque com [validar] toda suposição sobre volume, taxa, prioridade ou esforço.
4. Não invente dado real da empresa; use apenas os dados deste prompt.
5. Use dono por papel e nunca nome de pessoa.
6. Agrupe os blocos por cor: mercado, oferta, operação e finanças.
7. Inclua dono e data no rodapé de cada bloco, em texto pequeno.
8. Evite o erro comum de canvas: escrever parágrafos longos dentro dos blocos.
9. Depois de montar, peça que eu selecione uma área do quadro para revisão localizada.
</regras>
Formato de saída:
Mostre um Lean Canvas completo no Claude Whiteboards, com 9 blocos, post-its, ícones e legenda de cores. Inclua uma faixa superior com título, data e área responsável. Adicione uma nota lateral chamada Perguntas para validação. Ao final, informe que posso selecionar qualquer bloco para você revisar só aquela área. Para exportar, use Share > Export > PNG.
Critério de pronto:
- Há 9 blocos visíveis e alinhados.
- Cada bloco tem ícone, título, 3 a 5 post-its, dono e data.
- Toda suposição aparece com [validar].
- Nenhum nome de pessoa aparece no quadro.
- O PNG exportado preserva leitura dos post-its.
```

### Canvas, Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Value Proposition Canvas do infoprodutor

```text
Você monta, no Claude Sheets e depois no Claude Whiteboards, um Value Proposition Canvas da leadlovers para o infoprodutor que lança curso.
<contexto>
A área responsável é customer success, com apoio de produto e conteúdo e SEO/GEO.
Data da coleta: 24/11/2026. Data da oficina visual: 26/11/2026.
O público é o infoprodutor em crescimento que precisa captar leads, nutrir audiência e vender sem depender de improviso.
O resultado deve sair de uma aba em Claude Sheets e virar um canvas visual no Claude Whiteboards.
</contexto>
<dados>
- números ilustrativos para treino.
- Aba: VPC_infoprodutor; colunas: Tipo, Item, Evidência, Impacto, Dono, Data, Prioridade, Validar.
- Job do cliente: lançar curso em 21 dias; impacto 5; dono customer success; data 26/11/2026.
- Dor: leads chegam pelo Instagram e se perdem no direct; impacto 5; dono suporte; data 27/11/2026.
- Dor: follow-up manual atrasa mais de 24 horas; impacto 4; dono comercial; data 28/11/2026.
- Ganho esperado: primeira venda com funil replicável; impacto 5; dono produto; data 05/12/2026.
- Produto: landing page, formulário, pop-up e link de WhatsApp; impacto 4; dono produto; data 08/12/2026.
- Aliviador de dor: automação de WhatsApp via Zaplovers; impacto 5; dono produto; data 10/12/2026.
- Criador de ganho: Newsletter com IA da LeadIA para e-mail inicial; impacto 3; dono conteúdo e SEO/GEO; data 12/12/2026.
- Fórmula revisável na coluna Prioridade: =SE(D2>=5;"Alta";SE(D2>=4;"Média";"Baixa")).
</dados>
<estilo_visual>
Use a gramática do Value Proposition Canvas: círculo do cliente à esquerda e quadrado da oferta à direita.
No círculo, crie 3 fatias: tarefas do cliente, dores e ganhos. No quadrado, crie 3 blocos: produtos e serviços, aliviadores de dores e criadores de ganhos.
Cada bloco deve ter título, ícone de linha e 3 a 5 post-its curtos.
Paleta: roxo #6B2BD9, rosa #FF3D7F, verde #18A058 para ganhos, amarelo #FFB020 para dores, neutros #F8F7FC, #E6E1F2 e #22222A.
Tipografia: Inter ou Arial, título 30 px, rótulos 18 px, post-its 15 px.
Ícones: pessoa para cliente, mochila para tarefa, raio para dor, estrela para ganho, caixa para produto, curativo para alívio, foguete para ganho criado.
Bastante espaço entre círculo e quadrado.
</estilo_visual>
<regras>
1. Primeiro crie a aba no Claude Sheets com as colunas e linhas descritas.
2. Aplique a fórmula de Prioridade e deixe a fórmula visível para revisão.
3. Use menus suspensos em Tipo com: Job, Dor, Ganho, Produto, Aliviador, Criador.
4. Marque com [validar] toda suposição sobre impacto ou prioridade.
5. Não invente dado real da empresa; use apenas os itens deste prompt.
6. Use dono por papel e nunca nome de pessoa.
7. Leve para o Whiteboards apenas os itens de prioridade Alta e Média.
8. Use textos curtos dentro das formas, com até 8 palavras por post-it.
9. Evite o erro comum do VPC: misturar dor do cliente com funcionalidade do produto.
</regras>
Formato de saída:
Entregue primeiro a estrutura da aba VPC_infoprodutor no Claude Sheets, com fórmula revisável. Depois gere no Claude Whiteboards o Value Proposition Canvas com círculo do cliente, quadrado da oferta, post-its, ícones e legenda de prioridade. Inclua nota lateral com itens Baixa prioridade. Exporte em PNG por Share > Export.
Critério de pronto:
- A planilha tem aba, colunas, menu suspenso e fórmula revisável.
- O canvas separa claramente cliente e oferta.
- Cada área tem 3 a 5 post-its curtos.
- Todo impacto assumido aparece com [validar].
- O visual pode ser lido sem abrir a planilha.
```

### Canvas, Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Canvas da campanha de Natal e virada de ano

```text
Você monta, no Claude como artefato visual SVG, um canvas final de alta fidelidade da campanha de Natal e virada de ano da leadlovers para apresentação.
<contexto>
A área responsável é marketing de aquisição, com apoio de conteúdo e SEO/GEO, comercial e dados.
Data de início da campanha: 01/12/2026. Data de encerramento: 10/01/2027.
A campanha deve conectar o slogan Mais vendas. Menos esforço com funis prontos, WhatsApp e Newsletter com IA.
O material será usado em reunião de alinhamento e exportado em PNG de alta resolução.
</contexto>
<dados>
- números ilustrativos para treino.
- Tema: Venda antes das férias e comece 2027 com processo; dono marketing de aquisição; data 01/12/2026.
- Oferta principal: Essential por R$ 297,00/mês no mensal; dono comercial; data 02/12/2026.
- Público 1: infoprodutores com lançamento em janeiro; meta 1.200 leads; dono marketing de aquisição; data 15/12/2026.
- Público 2: agências com carteira ativa; meta 80 demos; dono parcerias/agências; data 20/12/2026.
- Gancho: Máquina de Instagram pronta para captação pelo direct; dono produto; data 05/12/2026.
- Canal: mídia paga com CPL de R$ 18,50; dono marketing de aquisição; data 31/12/2026.
- Canal: blog e páginas GEO sobre automação de WhatsApp; dono conteúdo e SEO/GEO; data 05/01/2027.
- Nutrição: 4 e-mails com LeadIA como ponto de partida; dono conteúdo e SEO/GEO; data 08/01/2027.
- Indicador: taxa de ativação em 14 dias de 42%; dono dados; data 10/01/2027.
</dados>
<estilo_visual>
Use a gramática de canvas de campanha: tela com blocos fixos em grade 3x3, cada bloco com título, ícone de linha e 3 a 5 post-its curtos.
Blocos: objetivo, público, promessa, oferta, canais, mensagem, automações, métricas e riscos.
Paleta: roxo #6B2BD9, rosa #FF3D7F, verde escuro #0E7A4F, dourado #D89B00, fundo #FBFAFF, texto #1E1E28, bordas #D9D2F0.
Tipografia: Inter ou Arial, título principal 44 px, títulos de bloco 24 px, post-its 16 px.
Ícones: presente para campanha, alvo para público, etiqueta para oferta, envelope para e-mail, celular para WhatsApp, gráfico para métricas, escudo para riscos.
Use hierarquia forte, margens amplas, sombras suaves no texto.
</estilo_visual>
<regras>
1. Crie um SVG de alta fidelidade com largura mínima de 2.400 px.
2. Use textos curtos dentro das formas, com até 9 palavras por post-it.
3. Marque com [validar] toda suposição sobre meta, CPL, taxa ou data.
4. Não invente dado real da empresa; use apenas os dados deste prompt.
5. Use dono por papel e nunca nome de pessoa.
6. Inclua rodapé com números ilustrativos para treino.
7. Use no máximo 5 post-its por bloco para manter leitura em apresentação.
8. Evite o erro comum de canvas de campanha: colocar cronograma no lugar de estratégia.
9. Se fizer no Claude Design, mantenha a mesma estrutura e exporte em PNG.
</regras>
Formato de saída:
Entregue um artefato visual SVG pronto para apresentação, com título, subtítulo, 9 blocos, ícones, post-its, legenda de cores e rodapé. A versão deve ser exportável em PNG em alta resolução, com largura mínima de 2.400 px. Inclua uma alternativa de exportação pelo Claude Design em PNG.
Critério de pronto:
- O canvas tem 9 blocos fixos e equilibrados.
- A campanha aparece como estratégia visual, com métricas e riscos.
- Todas as suposições estão marcadas com [validar].
- Nenhum dado financeiro sensível aparece.
- O PNG final fica legível em tela de reunião.
```

## 8. Layers (camadas)

### Layers (camadas), Bloco 1 de 3, no Claude Whiteboards: A pilha da plataforma leadlovers

```text
Você monta, no Claude Whiteboards, um diagrama em layers da plataforma leadlovers com captação, relacionamento, vendas, dados e LeadIA.
<contexto>
A área responsável é produto, com apoio de dados, suporte e customer success.
Data da primeira versão: 30/11/2026. Data da revisão com liderança: 07/12/2026.
O objetivo é explicar a pilha da plataforma de baixo para cima, da infraestrutura até a experiência do usuário.
O quadro deve ajudar times internos a contar a mesma história de produto em demos, onboarding e materiais.
</contexto>
<dados>
- números ilustrativos para treino.
- Base: integrações e webhooks; entrega dados para automações; dono produto; data 30/11/2026.
- Dados: tags, segmentação e lead scoring (pontuação do lead); entrega critérios para mensagens; dono dados; data 01/12/2026.
- Relacionamento: e-mail, WhatsApp via Zaplovers, SMS e Telegram; entrega cadência; dono produto; data 02/12/2026.
- Captação: landing pages, formulários, pop-ups, direct do Instagram e chatbot; entrega novos leads; dono marketing de aquisição; data 03/12/2026.
- Vendas: páginas de vendas, checkout, LLpay e área de membros; entrega conversão e retenção; dono produto; data 04/12/2026.
- LeadIA: Newsletter com IA para estrutura e texto inicial de e-mail; entrega ponto de partida editável; dono conteúdo e SEO/GEO; data 05/12/2026.
- Experiência: Mais vendas. Menos esforço; entrega processo replicável; dono customer success; data 07/12/2026.
</dados>
<estilo_visual>
Use a gramática de layers: camadas empilhadas em perspectiva isométrica, com a experiência do usuário no topo e a infraestrutura na base.
Cada camada deve ter nome, ícone de linha e 2 a 4 componentes.
Setas laterais devem indicar o que cada camada entrega à camada de cima.
Paleta: roxo #6B2BD9, rosa #FF3D7F, azul #2F80ED, verde #18A058, fundo #F7F5FF, texto #20202A, linhas #D8D3EA.
Tipografia: Inter ou Arial, título 34 px, nome da camada 22 px, componentes 15 px.
Ícones: servidor para base, banco para dados, envelope para e-mail, celular para WhatsApp, carrinho para vendas, brilho para LeadIA, usuário sorrindo para experiência.
Use sombra suave para profundidade, espaço em branco lateral no texto.
</estilo_visual>
<regras>
1. Monte o quadro no Whiteboards com 6 a 7 camadas em perspectiva isométrica.
2. Use textos curtos dentro das formas, com até 7 palavras por componente.
3. Marque com [validar] toda suposição sobre entrega, prioridade ou dependência.
4. Não invente dado real da empresa; use apenas os dados deste prompt.
5. Use dono por papel e nunca nome de pessoa.
6. Agrupe componentes relacionados dentro da mesma camada, sem criar subcamadas invisíveis.
7. Inclua dono e data no canto direito de cada camada.
8. Evite o erro comum de layers: inverter a ordem e colocar infraestrutura no topo.
9. Depois de montar, peça que eu selecione uma camada para revisão localizada.
</regras>
Formato de saída:
Mostre um diagrama em layers no Claude Whiteboards, com camadas empilhadas, ícones, componentes, setas laterais de entrega, donos e datas. Inclua uma legenda: base, operação, inteligência e experiência. Ao final, informe que posso selecionar uma camada ou seta para você revisar só aquela área. Para exportar, use Share > Export > PNG.
Critério de pronto:
- A experiência do usuário está no topo.
- A base técnica está na camada inferior.
- Cada camada tem 2 a 4 componentes, dono e data.
- As setas explicam a entrega para a camada de cima.
- O PNG exportado mantém leitura dos componentes.
```

### Layers (camadas), Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Camadas da entregabilidade

```text
Você monta, no Claude Sheets e depois no Claude Whiteboards, layers da entregabilidade da leadlovers com conteúdo, lista, reputação, autenticação e infraestrutura.
<contexto>
A área responsável é suporte, com apoio de produto, dados e conteúdo e SEO/GEO.
Data da planilha: 09/12/2026. Data do quadro: 11/12/2026.
A entregabilidade de e-mail precisa ser explicada como sistema de camadas, da base técnica até a mensagem recebida.
O objetivo é criar um visual para orientação interna e material educativo para clientes.
</contexto>
<dados>
- números ilustrativos para treino.
- Aba: Layers_entregabilidade; colunas: Camada, Componente, Entrega, Indicador, Valor, Dono, Data, Status.
- Infraestrutura: IP compartilhado, filas de envio, monitoramento; entrega envio estável; status [validar]; dono produto; data 09/12/2026.
- Autenticação: SPF, DKIM e DMARC; entrega identidade do remetente; valor 92% configurado; dono suporte; data 10/12/2026.
- Reputação: reclamações, bounces e engajamento; entrega permissão para chegar; valor 0,18% reclamações; dono dados; data 11/12/2026.
- Lista: origem do lead, segmentação e higiene; entrega público certo; valor 8.500 leads ativos; dono customer success; data 12/12/2026.
- Conteúdo: assunto, corpo, links e frequência; entrega mensagem relevante; valor 31% abertura; dono conteúdo e SEO/GEO; data 13/12/2026.
- Fórmula revisável de alerta: =SE(E2="";"[validar]";SE(E2>0;"ok";"revisar")).
</dados>
<estilo_visual>
Use a gramática de layers: pilha isométrica em 5 camadas, com infraestrutura na base e conteúdo no topo.
Cada camada deve ter nome, ícone de linha, 2 a 4 componentes e uma seta lateral com a entrega para a camada acima.
Paleta: roxo #6B2BD9, rosa #FF3D7F, laranja #F2994A para alerta, verde #18A058 para ok, fundo #FAF9FF, texto #1F1F29, linhas #D7D0EC.
Tipografia: Inter ou Arial, título 34 px, camadas 22 px, componentes 15 px.
Ícones: servidor para infraestrutura, chave para autenticação, escudo para reputação, lista para lista, envelope aberto para conteúdo.
Use hierarquia vertical clara, setas laterais grossas, sombras leves no texto.
</estilo_visual>
<regras>
1. Primeiro crie a aba Layers_entregabilidade no Claude Sheets com as colunas descritas.
2. Aplique a fórmula de alerta e deixe a fórmula visível para revisão.
3. Use formatação condicional: ok em verde, revisar em laranja e [validar] em roxo.
4. Marque com [validar] toda suposição sobre valor, status ou indicador.
5. Não invente dado real da empresa; use apenas os dados deste prompt.
6. Use dono por papel e nunca nome de pessoa.
7. Leve para o Whiteboards todas as camadas, mesmo quando houver alerta.
8. Use textos curtos dentro das formas, com até 7 palavras por componente.
9. Evite o erro comum de layers: tratar conteúdo como base técnica.
</regras>
Formato de saída:
Entregue primeiro a aba em Claude Sheets com fórmula revisável, status e formatação condicional. Depois gere no Claude Whiteboards a pilha isométrica de entregabilidade, com 5 camadas, ícones, componentes, indicadores, donos, datas e setas de entrega. Exporte em PNG por Share > Export.
Critério de pronto:
- A planilha mostra dados, fórmula e alertas.
- A pilha tem 5 camadas na ordem correta.
- Cada seta lateral explica a entrega à camada acima.
- Todos os valores assumidos aparecem com [validar].
- O visual funciona como material educativo.
```

### Layers (camadas), Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Camadas do painel de dados

```text
Você monta, no Claude como artefato visual HTML, um diagrama final em layers do painel de dados da leadlovers para apresentar a fonte, a modelagem, as métricas e o visual.
<contexto>
A área responsável é dados, com apoio de liderança, financeiro e marketing de aquisição.
Data do desenho final: 16/12/2026. Data da apresentação: 19/12/2026.
O painel será ligado a uma fonte preparada, como BigQuery, e cada gráfico deve ter SQL visível para revisão humana.
O objetivo é mostrar a arquitetura do painel antes da construção no Claude Data.
</contexto>
<dados>
- números ilustrativos para treino.
- Fonte: BigQuery preparado com eventos de leads e contas; entrega tabelas limpas; dono dados; data 16/12/2026.
- Modelagem: contas, planos, canais, ativações e churn; entrega entidades de negócio; dono dados; data 17/12/2026.
- Métricas: MRR de R$ 285.000,00, churn de 3,2%, ativação de 44%; dono financeiro; data 18/12/2026.
- Visual: cards, linhas de tendência e funil de ativação; entrega leitura executiva; dono liderança; data 19/12/2026.
- SQL visível 1: SELECT canal, COUNT(*) AS leads FROM eventos WHERE data >= '2026-12-01' GROUP BY canal.
- SQL visível 2: SELECT plano, SUM(mrr) AS mrr FROM contas WHERE status = 'ativa' GROUP BY plano.
- SQL visível 3: SELECT semana, AVG(ativado_14d) AS ativacao FROM contas GROUP BY semana.
- Risco: definição de ativação precisa de validação; dono customer success; data 20/12/2026.
</dados>
<estilo_visual>
Use a gramática de layers em alta fidelidade: 4 camadas isométricas largas, da experiência visual no topo até a fonte na base.
Cada camada deve ter nome, ícone de linha, 2 a 4 componentes e seta lateral com a entrega para a camada acima.
Paleta: roxo #6B2BD9, rosa #FF3D7F, azul escuro #173B7A, ciano #28C7FA, fundo #F8FAFF, texto #171720, linhas #CDD6EA.
Tipografia: Inter ou Arial, título 46 px, camada 26 px, componente 17 px, SQL 14 px em fonte monoespaçada.
Ícones: banco de dados para fonte, cubos para modelagem, velocímetro para métricas, dashboard para visual.
Use sombras realistas, cartões de SQL anexados à lateral no texto.
</estilo_visual>
<regras>
1. Crie um artefato HTML responsivo com largura mínima de 2.400 px para exportação em PNG.
2. Mostre o SQL (consulta em linguagem SQL) em cartões laterais, com texto monoespaçado.
3. Marque com [validar] toda suposição sobre métrica, fonte, definição ou valor.
4. Não invente dado real da empresa; use apenas os dados deste prompt.
5. Use dono por papel e nunca nome de pessoa.
6. Use textos curtos dentro das camadas, com até 8 palavras por componente.
7. Indique que o painel real no Claude Data deve exibir a SQL de cada gráfico.
8. Evite o erro comum de layers: desenhar gráfico sem mostrar a origem dos dados.
9. Se fizer no Claude Design, preserve a largura mínima e exporte PNG em alta resolução.
</regras>
Formato de saída:
Entregue um artefato visual HTML pronto para apresentação, com título, subtítulo, 4 camadas isométricas, ícones, componentes, setas laterais, cartões de SQL, donos e datas. Inclua rodapé com números ilustrativos para treino e nota de validação humana. Exporte em PNG com largura mínima de 2.400 px.
Critério de pronto:
- As 4 camadas aparecem em ordem: visual, métricas, modelagem, fonte.
- Cada gráfico conceitual tem SQL visível ao lado.
- Métricas assumidas aparecem com [validar].
- O visual cabe em slide 16:9.
- O PNG final fica legível em apresentação.
```

## 9. Cycle (ciclo)

### Cycle (ciclo), Bloco 1 de 3, no Claude Whiteboards: Ciclo de vida do cliente

```text
Você monta, no Claude Whiteboards, um ciclo de vida do cliente da leadlovers com adoção, valor, expansão e renovação.
<contexto>
A área responsável é customer success, com apoio de suporte, comercial, produto e dados.
Data da versão inicial: 05/01/2027. Data da revisão operacional: 12/01/2027.
A tese é que o cliente retém quando transforma captação, relacionamento e vendas em processo repetível.
O ciclo deve orientar ações dos primeiros 90 dias e criar clareza sobre donos por papel.
</contexto>
<dados>
- números ilustrativos para treino.
- Etapa 1: Onboarding; indicador checklist completo 78%; dono customer success; data 05/01/2027.
- Etapa 2: Adoção; indicador primeira landing page publicada 64%; dono suporte; data 12/01/2027.
- Etapa 3: Valor; indicador primeira automação ativa 52%; dono customer success; data 19/01/2027.
- Etapa 4: Expansão; indicador upgrade Starter para Essential 18%; dono comercial; data 02/02/2027.
- Etapa 5: Renovação; indicador risco de churn 3,8%; dono customer success; data 16/02/2027.
- Objetivo central: cliente ativado em 14 dias e processo rodando; dono liderança; data 16/02/2027.
- Sinal de risco: sem envio de e-mail em 7 dias; dono dados; data 23/02/2027.
- Ação de apoio: playbook de WhatsApp e Máquina de Instagram; dono produto; data 28/02/2027.
</dados>
<estilo_visual>
Use a gramática de cycle: anel circular com 5 etapas, setas no sentido horário, objetivo no centro.
Cada etapa deve ter ícone de linha, nome, indicador e dono por papel.
Paleta: roxo #6B2BD9, rosa #FF3D7F, verde #18A058, amarelo #FFB020, fundo #F8F6FF, texto #20202A, linhas #D8D1EF.
Tipografia: Inter ou Arial, título 36 px, etapa 22 px, indicador 15 px, centro 20 px.
Ícones: bússola para onboarding, foguete para adoção, estrela para valor, seta para cima para expansão, escudo para renovação, sino para risco.
Use anel largo, setas claras, centro com destaque no texto.
</estilo_visual>
<regras>
1. Monte o ciclo no Whiteboards com 5 etapas em anel circular.
2. Use textos curtos dentro das formas, com até 8 palavras por linha.
3. Marque com [validar] toda suposição sobre indicador, taxa, risco ou prazo.
4. Não invente dado real da empresa; use apenas os dados deste prompt.
5. Use dono por papel e nunca nome de pessoa.
6. Inclua uma faixa lateral com sinais de risco e ações de apoio.
7. Conecte renovação de volta ao onboarding com seta de aprendizado.
8. Evite o erro comum de cycle: criar linha do tempo sem retorno ao início.
9. Depois de montar, peça que eu selecione uma etapa para revisão localizada.
</regras>
Formato de saída:
Mostre um ciclo circular no Claude Whiteboards, com 5 etapas, setas no sentido horário, objetivo central, ícones, indicadores, donos e datas. Inclua uma legenda para risco, ação e indicador. Ao final, informe que posso selecionar uma etapa, seta ou faixa lateral para você revisar só aquela área. Para exportar, use Share > Export > PNG.
Critério de pronto:
- O ciclo fecha em anel e retorna ao início.
- Cada etapa tem ícone, indicador, dono e data.
- O objetivo central está claro e legível.
- Todas as taxas assumidas aparecem com [validar].
- O PNG exportado preserva leitura em reunião.
```

### Cycle (ciclo), Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Ciclo de conteúdo GEO

```text
Você monta, no Claude Data e depois no Claude Whiteboards, um ciclo de conteúdo GEO da leadlovers com pergunta, página, citação na IA e medição.
<contexto>
A área responsável é conteúdo e SEO/GEO, com apoio de dados, produto e marketing de aquisição.
Data da consulta: 14/01/2027. Data do quadro: 18/01/2027.
GEO (otimização para aparecer em respostas de assistentes de IA) exige perguntas claras, páginas úteis e medição contínua.
O objetivo é visualizar o ciclo semanal para reforçar a grafia leadlovers e temas como automação de WhatsApp.
</contexto>
<dados>
- números ilustrativos para treino.
- Fonte no Claude Data: tabela geo_perguntas_preparada; SQL visível em cada gráfico para revisão humana.
- SQL 1: SELECT pergunta, volume_estimado FROM geo_perguntas_preparada WHERE tema = 'automacao_whatsapp' ORDER BY volume_estimado DESC LIMIT 10.
- Etapa 1: Pergunta do público; indicador 120 buscas estimadas; dono conteúdo e SEO/GEO; data 18/01/2027.
- Etapa 2: Página resposta; indicador 6 páginas atualizadas; dono conteúdo e SEO/GEO; data 22/01/2027.
- Etapa 3: Entidade e grafia; indicador 100% uso de leadlovers; dono conteúdo e SEO/GEO; data 25/01/2027.
- Etapa 4: Citação na IA; indicador 14 menções observadas; dono dados; data 01/02/2027.
- Etapa 5: Medição e ajuste; indicador 9 melhorias priorizadas; dono dados; data 08/02/2027.
- Ação: incluir RD Station, ActiveCampaign e HubSpot em comparativos [validar]; dono marketing de aquisição; data 15/02/2027.
</dados>
<estilo_visual>
Use a gramática de cycle: anel circular com 5 etapas, setas no sentido horário, objetivo no centro e cartões de SQL ao lado.
Cada etapa deve ter ícone de linha, indicador e dono por papel.
Paleta: roxo #6B2BD9, rosa #FF3D7F, azul #2F80ED, verde #18A058, fundo #F9F7FF, texto #1F1F29, linhas #D8D2EC.
Tipografia: Inter ou Arial, título 36 px, etapa 21 px, indicador 15 px, SQL 13 px monoespaçada.
Ícones: lupa para pergunta, página para conteúdo, etiqueta para grafia, robô para IA, gráfico para medição.
Use espaço lateral para SQL visível, centro com objetivo no texto.
</estilo_visual>
<regras>
1. Comece no Claude Data com a fonte preparada e mostre a SQL de cada gráfico.
2. Gere um resumo visual e transforme o resultado em ciclo no Claude Whiteboards.
3. Use textos curtos dentro das formas, com até 8 palavras por linha.
4. Marque com [validar] toda suposição sobre volume, menção, concorrente ou prioridade.
5. Não invente dado real da empresa; use apenas os dados deste prompt.
6. Use dono por papel e nunca nome de pessoa.
7. Preserve a grafia leadlovers em minúsculo no corpo do quadro.
8. Evite o erro comum de cycle: medir só tráfego e ignorar citação em IA.
9. Inclua retorno de medição para nova pergunta no fechamento do anel.
</regras>
Formato de saída:
Entregue primeiro o painel no Claude Data com SQL visível para revisão. Depois gere no Claude Whiteboards um ciclo circular com 5 etapas, objetivo central, indicadores, donos, datas, ícones e cartões laterais de SQL. Exporte em PNG por Share > Export.
Critério de pronto:
- O Claude Data mostra SQL visível antes do visual.
- O ciclo fecha com medição voltando para pergunta.
- A grafia leadlovers aparece correta.
- Toda suposição aparece com [validar].
- O quadro explica GEO sem depender de texto longo.
```

### Cycle (ciclo), Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Ciclo semanal de experimentação CRO

```text
Você monta, no Claude como artefato visual SVG, um ciclo semanal de experimentação de conversão CRO da leadlovers para apresentação.
<contexto>
A área responsável é marketing de aquisição, com apoio de produto, comercial e dados.
Data de início do ciclo: 02/03/2027. Data de apresentação: 09/03/2027.
CRO (otimização da taxa de conversão) será usado para melhorar landing pages, formulários e ofertas do plano Essential.
O visual deve servir como slide final para reunião semanal de crescimento.
</contexto>
<dados>
- números ilustrativos para treino.
- Objetivo central: aumentar conversão de lead para demo em 15%; dono marketing de aquisição; data 09/03/2027.
- Etapa 1: Diagnóstico; indicador conversão atual 4,8%; dono dados; data 02/03/2027.
- Etapa 2: Hipótese; indicador 5 hipóteses priorizadas; dono marketing de aquisição; data 03/03/2027.
- Etapa 3: Experimento; indicador 2 testes A/B ativos; dono produto; data 04/03/2027.
- Etapa 4: Aprendizado; indicador ganho de 0,7 p.p.; dono dados; data 06/03/2027.
- Etapa 5: Escala; indicador CPL de R$ 21,90; dono marketing de aquisição; data 08/03/2027.
- Etapa 6: Próximo backlog; indicador 8 ideias novas; dono comercial; data 09/03/2027.
- Foco da semana: página de automação de WhatsApp e CTA para demo; dono comercial; data 09/03/2027.
</dados>
<estilo_visual>
Use a gramática de cycle em alta fidelidade: anel circular com 6 etapas, setas no sentido horário e objetivo no centro.
Cada etapa deve ter ícone de linha, indicador e dono por papel.
Paleta: roxo #6B2BD9, rosa #FF3D7F, verde #18A058, azul #2F80ED, fundo #FBFAFF, texto #1D1D26, linhas #DCD5F0, alerta #FFB020.
Tipografia: Inter ou Arial, título 46 px, etapa 24 px, indicador 16 px, centro 22 px.
Ícones: lupa para diagnóstico, lâmpada para hipótese, tubo de ensaio para experimento, livro para aprendizado, foguete para escala, lista para backlog.
Use anel espesso, número grande em cada etapa, sombras suaves, centro forte no texto.
</estilo_visual>
<regras>
1. Crie um SVG de alta fidelidade com largura mínima de 2.400 px.
2. Use textos curtos dentro das formas, com até 8 palavras por linha.
3. Marque com [validar] toda suposição sobre conversão, CPL, ganho ou volume.
4. Não invente dado real da empresa; use apenas os dados deste prompt.
5. Use dono por papel e nunca nome de pessoa.
6. Mostre o ciclo como rotina semanal, com datas em cada etapa.
7. Inclua uma caixa lateral com foco da semana e decisão esperada.
8. Evite o erro comum de cycle: encerrar no resultado sem gerar próximo backlog.
9. Se fizer no Claude Design, preserve a estrutura e exporte em PNG de alta resolução.
</regras>
Formato de saída:
Entregue um artefato visual SVG pronto para apresentação, com título, subtítulo, ciclo de 6 etapas, setas, objetivo central, ícones, indicadores, donos, datas e caixa lateral de foco. Inclua rodapé com números ilustrativos para treino. Exporte em PNG com largura mínima de 2.400 px.
Critério de pronto:
- O ciclo tem 6 etapas e setas no sentido horário.
- O objetivo central aparece no meio do anel.
- Cada etapa tem indicador, dono e data.
- O ciclo retorna para o próximo backlog.
- O PNG final fica legível em slide 16:9.
```

## 10. Diagram (diagrama de relações)

### Diagram (diagrama de relações), Bloco 1 de 3, no Claude Whiteboards: Mapa de integrações para marketing de aquisição

```text
Você monta, no Claude Whiteboards, um diagrama de relações das integrações da leadlovers para marketing de aquisição.
<contexto>
A leadlovers quer explicar como capta, relaciona e converte leads usando canais conectados.
Área responsável: marketing de aquisição, com consulta de produto e dados.
Data de revisão do quadro: 24/11/2026.
Use o quadro para alinhar o fluxo antes de virar material de onboarding.
</contexto>
<dados>
- Hub central: leadlovers, dono: produto, data: 24/11/2026.
- Instagram Direct captura interessados pela Máquina de Instagram, dono: marketing de aquisição, leads: 1.200.
- WhatsApp recebe links e mensagens pela automação Zaplovers, dono: produto, respostas: 860.
- Google Ads envia campanhas e UTMs, dono: marketing de aquisição, investimento: R$ 18.500,00.
- GA4 recebe eventos de visita, formulário e compra, dono: dados, eventos: 9.400.
- LLpay recebe checkout e pagamento próprio, dono: financeiro, pedidos: 210.
- Webhooks acionam sistemas externos e CRM nativo, dono: produto, chamadas: 3.100.
- CRM nativo guarda tags, lead scoring (pontuação do lead) e estágio comercial, dono: comercial.
- Suporte valida dúvidas de integração em 48 horas, dono: suporte, início: 25/11/2026.
- números ilustrativos para treino.
</dados>
<estilo_visual>
Use gramática de diagrama: nós com ícone e rótulo, conectores com verbo no rótulo, agrupamentos por cor e legenda de tipos de nó.
Paleta: roxo #6B2BD9 para plataforma, rosa #FF3D7F para canais, azul #2563EB para dados, verde #16A34A para pagamento, cinza #F3F4F6 e texto #111827.
Tipografia: Inter ou similar, título 34, grupos 22, nós 16, conectores 13.
Ícones: câmera para Instagram, balão para WhatsApp, alvo para Google Ads, gráfico para GA4, cartão para LLpay, plugue para webhooks, banco de dados para CRM.
Use espaço em branco amplo, linhas sem cruzamento quando possível no texto.
</estilo_visual>
<regras>
1. Coloque a leadlovers no centro como nó maior.
2. Agrupe por cor: captação, relacionamento, vendas/pagamento, dados e automação.
3. Todo conector precisa ter verbo: envia, recebe, aciona, mede, pontua, converte.
4. Textos dentro das formas devem ter até 6 palavras.
5. Marque com [validar] toda suposição sobre direção do fluxo ou evento.
6. Não inventar dado real da empresa; use somente os dados acima.
7. Dono sempre por papel, nunca nome de pessoa.
8. Evite o erro comum de diagrama: linha solta sem origem, destino ou verbo.
9. Inclua uma legenda com tipos de nó: canal, plataforma, dado, pagamento, sistema externo.
10. Deixe uma área chamada Revisar seleção para a pessoa selecionar WhatsApp + CRM e pedir melhoria só nessa parte.
</regras>
Formato de saída:
Na tela, mostre o Whiteboard com título, legenda, grupos coloridos, nós, conectores rotulados, donos e datas em cartões pequenos. Inclua um bloco lateral com “Suposições [validar]”. Depois, oriente exportar em Share > Export > PNG.
Critério de pronto:
- Existem 8 ou mais nós com ícone e rótulo.
- Todos os conectores têm verbo legível.
- Cada grupo tem cor, dono por papel e data.
- A área WhatsApp + CRM pode ser selecionada e revisada separadamente.
- Nenhum número aparece como dado real.
```

### Diagram (diagrama de relações), Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Entidade leadlovers para GEO

```text
Você monta, no Claude Sheets + Claude Whiteboards, um diagrama de relações da entidade leadlovers para GEO (otimização para aparecer certo em respostas de assistentes de IA).
<contexto>
A área de conteúdo e SEO/GEO quer revisar como a marca leadlovers se conecta a empresa, controladora, produtos e categoria.
O trabalho começa em uma planilha para organizar sinais e vira diagrama no Whiteboards.
Área responsável: conteúdo e SEO/GEO, com consulta de liderança.
Data de revisão: 03/12/2026.
</contexto>
<dados>
- Aba no Claude Sheets: Entidade_GEO.
- Colunas: Nó, Tipo, Relação, Nó relacionado, Evidência, Prioridade, Dono, Data, Status.
- leadlovers | empresa | pertence a | Grupo Nuvini | controlada desde 2021 | alta | liderança | 03/12/2026 | validar.
- leadlovers | marca | atua em | automação de marketing e vendas | tese de processo replicável | alta | conteúdo e SEO/GEO | 03/12/2026 | validar.
- leadlovers | produto | oferece | captação | landing pages, formulários, pop-ups, Instagram, chatbot | alta | produto | 07/12/2026 | validar.
- leadlovers | produto | oferece | relacionamento | e-mail, WhatsApp, SMS, Telegram, CRM, lead scoring | alta | produto | 07/12/2026 | validar.
- leadlovers | produto | oferece | vendas e retenção | checkout, EAD, LLpay, recorrência | alta | produto | 07/12/2026 | validar.
- LeadIA | IA | gera | Newsletter com IA | estrutura e texto inicial de e-mail | média | produto | 10/12/2026 | validar.
- Concorrentes citados | mercado | compara com | RD Station, ActiveCampaign, HubSpot | percepção do público | média | comercial | 14/12/2026 | validar.
- Fórmula revisável: =SEERRO(PROCV(A2;Base_Evidencias!A:E;5;FALSO);"[validar]").
- números ilustrativos para treino.
</dados>
<estilo_visual>
No Whiteboards, transforme a planilha em diagrama de relações.
Use nós com ícone e rótulo, conectores com verbo no rótulo, agrupamentos por cor e legenda de tipos de nó.
Paleta: roxo #6B2BD9 para marca, rosa #FF3D7F para produtos, azul #2563EB para categoria, amarelo #F59E0B para evidências, cinza #F9FAFB e texto #111827.
Tipografia: Inter, título 32, nós principais 20, nós secundários 15, conectores 12.
Ícones: prédio para empresa, constelação para entidade, caixa para produto, bússola para categoria, documento para evidência.
 Bastante espaço entre clusters.
</estilo_visual>
<regras>
1. Primeiro crie a aba Entidade_GEO no Claude Sheets com as colunas indicadas.
2. Mostre a fórmula revisável em uma célula de exemplo e explique no comentário da célula.
3. Depois gere o Whiteboard a partir da tabela.
4. Textos dentro dos nós devem ser curtos, com até 5 palavras.
5. Marque com [validar] toda suposição de evidência, prioridade ou relação.
6. Não inventar dado real da empresa; use apenas os itens informados.
7. Dono sempre por papel, nunca nome de pessoa.
8. Evite o erro comum de GEO: misturar marca, produto e categoria sem tipo de nó.
9. Todo conector deve ter verbo: pertence a, oferece, atua em, gera, compara com.
</regras>
Formato de saída:
Mostre primeiro a estrutura da aba no Claude Sheets. Em seguida, monte o diagrama no Claude Whiteboards com clusters: Identidade, Controladora, Produtos, Categoria, IA, Mercado. Inclua legenda e cartão de suposições. Exporte em Share > Export > PNG.
Critério de pronto:
- A planilha tem colunas, dados e fórmula visíveis.
- O diagrama separa tipos de nó por cor.
- Todos os conectores têm verbo.
- Há pelo menos 1 evidência por relação.
- Tudo marcado como suposição aparece com [validar].
```

### Diagram (diagrama de relações), Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: RACI da jornada

```text
Você monta, no Claude como artefato visual SVG ou no Claude Design, um diagrama RACI da leadlovers para apresentar em alta fidelidade.
<contexto>
RACI (responsável, aprovador, consultado e informado) será usado para alinhar marketing, comercial, customer success e produto.
O foco é a ativação e expansão de clientes Starter para Essential.
Área responsável: liderança, com participação de marketing de aquisição, comercial, CS e produto.
Data da apresentação: 19/01/2027.
</contexto>
<dados>
- Jornada: campanha de mídia paga para Starter, dono: marketing de aquisição, início: 19/01/2027.
- Qualificação: lead scoring (pontuação do lead) no CRM, dono: comercial, meta: 680 leads qualificados.
- Oferta: upgrade para Essential com automação de WhatsApp, dono: comercial, valor público: R$ 297,00/mês.
- Ativação: primeiros 14 dias com landing page, tag e primeira campanha, dono: CS, início: 26/01/2027.
- Feedback: objeções sobre WhatsApp e entregabilidade, dono: suporte, data: 02/02/2027.
- Priorização: ajustes de onboarding no produto, dono: produto, data: 09/02/2027.
- Reporte: resumo semanal para liderança, dono: dados, toda sexta-feira.
- RACI: marketing executa campanha, comercial aprova oferta, CS consulta ativação, produto é informado em mídia.
- RACI: produto executa ajustes, CS aprova critérios, suporte é consultado, liderança informada.
- números ilustrativos para treino.
</dados>
<estilo_visual>
Crie versão final em SVG ou HTML com largura mínima de 2.400 px e exportação PNG em alta resolução.
Use gramática de diagrama: nós com ícone e rótulo, conectores com verbo, agrupamentos por cor e legenda RACI.
Paleta: roxo #6B2BD9 para liderança, rosa #FF3D7F para marketing, azul #2563EB para comercial, verde #16A34A para CS, laranja #F97316 para produto, cinza #F3F4F6 e texto #111827.
Tipografia: Inter, título 44, subtítulo 24, nós 18, conectores 14.
Ícones: megafone para marketing, aperto de mãos para comercial, coração para CS, engrenagem para produto, coroa simples para liderança.
Use cartões grandes, bordas arredondadas e linhas curvas limpas.
</estilo_visual>
<regras>
1. Coloque a jornada no topo em 5 etapas: Atrair, Qualificar, Ofertar, Ativar, Melhorar.
2. Em cada etapa, mostre quatro chips R, A, C, I com área por papel.
3. Textos dentro das formas devem ser curtos, com até 7 palavras.
4. Marque com [validar] toda suposição de responsabilidade.
5. Não inventar dado real da empresa; use somente os dados acima.
6. Dono sempre por papel, nunca nome de pessoa.
7. Evite o erro comum de RACI: duas áreas como aprovadoras na mesma tarefa.
8. Use conectores com verbos: executa, aprova, consulta, informa, ajusta.
9. Inclua rodapé com “números ilustrativos para treino”.
</regras>
Formato de saída:
Entregue um artefato visual SVG ou HTML pronto para apresentação, com título, jornada, matriz RACI em formato de diagrama, legenda de cores e notas [validar]. Inclua instrução para exportar em PNG com largura mínima de 2.400 px.
Critério de pronto:
- Cada etapa tem R, A, C e I visíveis.
- Existe só um A por etapa.
- Todas as áreas aparecem por papel.
- O visual cabe em slide 16:9.
- O PNG final fica legível em tela cheia.
```

## 11. Sketchnotes

### Sketchnotes, Bloco 1 de 3, no Claude Whiteboards: Webinar WhatsApp que vende sem spam

```text
Você monta, no Claude Whiteboards, um sketchnote do webinar “WhatsApp que vende sem spam” da leadlovers para marketing de aquisição.
<contexto>
A leadlovers fará um webinar para mostrar como vender pelo WhatsApp com processo, cadência e resposta rápida.
O público principal são infoprodutores, criadores de cursos e educadores digitais em crescimento.
Área responsável: marketing de aquisição, com consulta de produto.
Data do webinar: 30/11/2026.
</contexto>
<dados>
- Tema central: WhatsApp que vende sem spam, dono: marketing de aquisição, data: 30/11/2026.
- Promessa: Mais vendas. Menos esforço, com cadência de follow-up, dono: marketing de aquisição.
- Bloco 1: captura via landing page, Instagram Direct e link de WhatsApp, leads: 1.500.
- Bloco 2: segmentação com tags e lead scoring (pontuação do lead), dono: produto.
- Bloco 3: automação Zaplovers com integração oficial de WhatsApp, mensagens: 4.200.
- Bloco 4: follow-up humano quando o lead responde, dono: comercial, tempo alvo: 10 minutos.
- Bloco 5: cuidado com opt-in, descadastro e tom de conversa, dono: suporte.
- CTA: testar plano Essential, preço público R$ 297,00/mês, dono: comercial.
- Revisão do material: 28/11/2026, dono: liderança.
- números ilustrativos para treino.
</dados>
<estilo_visual>
Use gramática de sketchnote: anotação visual de palestra feita à mão, banners de título, containers desenhados, ícones simples, bonecos de palito, setas curvas, poucas cores e frases curtas.
Paleta: preto #111827, roxo #6B2BD9 como destaque frio, rosa #FF3D7F como destaque quente, fundo #FFF7ED, cinza #6B7280.
Tipografia: estilo manuscrito legível, título 40, chamadas 26, notas 18.
Ícones de linha: balão para WhatsApp, envelope para e-mail, funil para captação, relógio para resposta rápida, escudo para permissão.
Use hierarquia clara, respiros entre blocos no texto.
</estilo_visual>
<regras>
1. Organize o quadro como uma página única de anotações, não como slide lotado.
2. Use frases com até 8 palavras dentro dos containers.
3. Marque com [validar] toda suposição sobre promessa, CTA ou métrica.
4. Não inventar dado real da empresa; use somente os dados acima.
5. Dono sempre por papel, nunca nome de pessoa.
6. Use setas curvas para mostrar sequência: captar, segmentar, conversar, vender, cuidar.
7. Evite o erro comum de sketchnote: texto longo demais que parece ata.
8. Inclua um canto “Perguntas do público” com 3 post-its vazios.
9. Deixe uma área selecionável chamada “Fluxo WhatsApp” para pedir revisão só nela.
</regras>
Formato de saída:
Mostre o Whiteboard como sketchnote completo, com banner de título, 5 containers, ícones, bonecos de palito, setas curvas, CTA e caixa de [validar]. Inclua donos e datas em letras pequenas nos rodapés dos blocos. Exporte em Share > Export > PNG.
Critério de pronto:
- O sketchnote cabe em uma tela ampla.
- Há só 3 cores principais além do fundo.
- Cada bloco tem ícone e frase curta.
- A área “Fluxo WhatsApp” pode ser selecionada.
- As métricas aparecem como treino, sem parecer dado real.
```

### Sketchnotes, Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Treinamento interno de CS sobre ativação

```text
Você monta, no Claude Sheets + Claude Whiteboards, um sketchnote do treinamento interno de CS sobre ativação da leadlovers.
<contexto>
Customer success (CS) vai treinar o time para acelerar a ativação nos primeiros 14 dias.
O objetivo é levar o cliente a publicar uma landing page, capturar leads e disparar a primeira campanha.
O trabalho começa em Claude Sheets para organizar etapas e vira sketchnote no Whiteboards.
Data do treinamento: 12/01/2027.
</contexto>
<dados>
- Aba no Claude Sheets: Ativacao_14_dias.
- Colunas: Dia, Marco, Sinal de sucesso, Dono, Canal, Leads, Status, Observação.
- Dia 1 | boas-vindas e checklist | acesso criado | CS | e-mail | 0 | feito | [validar].
- Dia 3 | landing page publicada | URL no ar | CS | reunião | 120 | em andamento | [validar].
- Dia 5 | formulário e tag | lead com tag | produto | chat | 80 | em andamento | [validar].
- Dia 7 | WhatsApp conectado | Zaplovers ativo | suporte | WhatsApp | 65 | atenção | [validar].
- Dia 10 | primeira campanha | e-mail enviado | CS | e-mail | 300 | planejado | [validar].
- Dia 14 | revisão de resultados | próximos passos | CS | reunião | 450 | planejado | [validar].
- Fórmula revisável: =CONT.SES(G:G;"feito") para contar marcos concluídos.
- Fórmula revisável: =SEERRO(F2/F$8;0) para participação de leads por etapa.
- números ilustrativos para treino.
</dados>
<estilo_visual>
Transforme a planilha em sketchnote de treinamento: anotação visual feita à mão, containers desenhados, ícones simples, bonecos de palito, setas curvas e poucas cores.
Paleta: preto #111827, roxo #6B2BD9, rosa #FF3D7F, azul frio #2563EB, fundo #F9FAFB.
Tipografia: manuscrita legível ou Comic Neue, título 38, containers 24, notas 17.
Ícones de linha: foguete para ativação, bandeira para marco, etiqueta para tag, balão para WhatsApp, envelope para campanha, gráfico para revisão.
Use espaço em branco generoso e destaque quente para riscos.
</estilo_visual>
<regras>
1. Primeiro crie a aba Ativacao_14_dias no Claude Sheets com as colunas indicadas.
2. Mostre as duas fórmulas revisáveis em células separadas de resumo.
3. Depois gere o sketchnote no Claude Whiteboards com linha do tempo de 14 dias.
4. Textos dentro dos desenhos devem ter até 7 palavras.
5. Marque com [validar] toda suposição sobre status, canal ou volume.
6. Não inventar dado real da empresa; use apenas os dados acima.
7. Dono sempre por papel, nunca nome de pessoa.
8. Evite o erro comum de sketchnote: transformar a página em tabela copiada.
9. Use ícones e frases para resumir a planilha, mantendo números pequenos em selos.
</regras>
Formato de saída:
Mostre a aba do Claude Sheets com dados e fórmulas. Em seguida, crie o Whiteboard em formato sketchnote com banner “Ativação em 14 dias”, linha do tempo, riscos em rosa, vitórias em roxo e caixa “perguntas para o CS”. Exporte em PNG pelo Share > Export.
Critério de pronto:
- A planilha tem fórmulas visíveis e revisáveis.
- O sketchnote mostra os dias 1, 3, 5, 7, 10 e 14.
- Cada marco tem ícone, dono por papel e status.
- Os riscos estão destacados sem exagero.
- Nenhum número aparece como dado real.
```

### Sketchnotes, Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Kickoff comercial 2027

```text
Você monta, no Claude como artefato visual HTML ou no Claude Design, um sketchnote final de alta fidelidade do kickoff comercial 2027 da leadlovers.
<contexto>
O comercial vai abrir 2027 com foco em processo, resposta rápida e upselling de Starter para Essential.
O sketchnote será exibido em apresentação interna e depois exportado como PNG.
Área responsável: comercial, com consulta de marketing de aquisição, CS e parcerias/agências.
Data do kickoff: 20/01/2027.
</contexto>
<dados>
- Tema: Mais vendas. Menos esforço, dono: comercial, data: 20/01/2027.
- Meta de pipeline: R$ 480.000,00 em oportunidades ilustrativas, dono: comercial.
- Foco 1: resposta ao lead em até 10 minutos, dono: comercial.
- Foco 2: upselling de Starter para Essential, preço público R$ 297,00/mês, dono: comercial.
- Foco 3: agências como canal multiplicador, dono: parcerias/agências, 35 contas alvo.
- Foco 4: prova de valor com WhatsApp, landing page e CRM nativo, dono: produto.
- Foco 5: ativação com CS nos primeiros 14 dias, dono: customer success.
- Objeções esperadas: entregabilidade, migração, WhatsApp, curva de aprendizado, dono: suporte.
- Rotina: revisão semanal de funil toda sexta-feira até 27/03/2027, dono: liderança.
- números ilustrativos para treino.
</dados>
<estilo_visual>
Crie sketchnote de palco em alta fidelidade, com aparência de anotação feita à mão e acabamento limpo.
Use banners de título, containers desenhados, ícones simples, bonecos de palito, setas curvas e poucas cores.
Paleta: preto #111827, roxo #6B2BD9 como frio, rosa #FF3D7F como quente, fundo #FFFFFF, cinza #E5E7EB.
Tipografia: manuscrita legível para notas e sans para números, título 56, chamadas 34, notas 22.
Ícones: troféu para meta, cronômetro para resposta, seta para upsell, prédios pequenos para agências, coração para CS, chave inglesa para suporte.
Largura mínima 2.400 px, proporção 16:9.
</estilo_visual>
<regras>
1. Entregue um visual final pronto para apresentação, sem depender de edição posterior.
2. Use frases curtas, com até 8 palavras por balão ou container.
3. Marque com [validar] toda suposição sobre meta, rotina ou objeção.
4. Não inventar dado real da empresa; use somente os dados acima.
5. Dono sempre por papel, nunca nome de pessoa.
6. Evite o erro comum de sketchnote: encher a tela com números e perder a história.
7. Crie uma leitura em Z: tema, metas, focos, rotina, próximos passos.
8. Inclua rodapé com “números ilustrativos para treino”.
9. Use no máximo 2 destaques grandes em rosa para manter equilíbrio visual.
</regras>
Formato de saída:
Gere um artefato HTML ou SVG, ou monte no Claude Design, com largura mínima de 2.400 px. A tela deve mostrar o sketchnote completo do kickoff, com título, 5 focos, objeções, rotina semanal, donos por papel e notas [validar]. Exporte em PNG em alta resolução.
Critério de pronto:
- O visual fica legível em projetor 16:9.
- Há banner, containers, ícones e setas curvas.
- O caminho de leitura é claro.
- Todas as áreas aparecem por papel.
- O PNG final tem 2.400 px ou mais de largura.
```

## 12. Iceberg

### Iceberg, Bloco 1 de 3, no Claude Whiteboards: Por que o cliente cancela

```text
Você monta, no Claude Whiteboards, um iceberg de churn da leadlovers para customer success.
<contexto>
Customer success quer explicar por que o cancelamento aparece no fim, mas nasce em sinais anteriores.
O recorte usa clientes em ativação, entregabilidade, suporte e aderência de plano.
Área responsável: customer success, com consulta de suporte, produto e dados.
Data de revisão do quadro: 16/12/2026.
</contexto>
<dados>
- Acima da água: cancelamento solicitado, dono: CS, data: 16/12/2026, casos: 42.
- Acima da água: reclamação de pouco resultado, dono: suporte, tickets: 78.
- Acima da água: cliente sem campanha ativa, dono: CS, contas: 95.
- Profundidade 1: ativação incompleta nos 14 dias, dono: CS, contas: 120.
- Profundidade 2: landing page sem tráfego, dono: marketing de aquisição, visitas: 2.400.
- Profundidade 3: entregabilidade de e-mail baixa, dono: suporte, taxa: 82%.
- Profundidade 4: WhatsApp sem cadência de follow-up, dono: comercial, leads parados: 310.
- Profundidade 5: plano Starter usado quando Essential faria sentido, dono: comercial, contas: 55.
- Profundidade 6: falta de processo do cliente, dono: CS, reuniões: 18.
- Profundidade 7: valor percebido menor que esforço inicial, dono: liderança, data: 23/12/2026.
- números ilustrativos para treino.
</dados>
<estilo_visual>
Use gramática de iceberg: linha d’água, acima o que todos veem com 2 a 3 itens, abaixo causas em profundidade crescente com 5 a 8 itens, ícones e escala lateral.
Paleta: roxo #6B2BD9 para alertas estratégicos, rosa #FF3D7F para sintomas, azul #2563EB para água, cinza #E5E7EB para gelo, texto #111827 e fundo #F8FAFC.
Tipografia: Inter, título 34, itens acima 20, causas 16, escala 13.
Ícones: porta de saída para churn, megafone para reclamação, foguete para ativação, envelope para entregabilidade, balão para WhatsApp, etiqueta para plano.
Use alto contraste, espaço entre níveis.
</estilo_visual>
<regras>
1. Desenhe a linha d’água bem visível e nomeie “o que aparece”.
2. Coloque só 3 itens acima da água.
3. Ordene as causas do raso ao profundo, sem repetir a mesma causa com outras palavras.
4. Textos dentro do iceberg devem ter até 7 palavras.
5. Marque com [validar] toda suposição sobre causa ou métrica.
6. Não inventar dado real da empresa; use somente os dados acima.
7. Dono sempre por papel, nunca nome de pessoa.
8. Evite o erro comum de iceberg: colocar solução como causa.
9. Deixe uma área selecionável chamada “Entregabilidade” para pedir revisão só nela.
10. Inclua escala lateral: superfície, raso, médio, profundo, raiz.
</regras>
Formato de saída:
Mostre o Whiteboard com iceberg vertical, linha d’água, 3 sintomas acima, 7 causas abaixo, escala de profundidade, ícones, donos por papel e datas pequenas. Inclua caixa “suposições [validar]”. Exporte em Share > Export > PNG.
Critério de pronto:
- Há 2 a 3 itens acima da água.
- Há 5 a 8 causas abaixo em profundidade crescente.
- Cada causa tem ícone, dono e métrica ilustrativa.
- A área “Entregabilidade” pode ser selecionada.
- Nenhuma solução aparece como causa.
```

### Iceberg, Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: O que o lead vê na landing page e o que roda por trás

```text
Você monta, no Claude Data + Claude Whiteboards, um iceberg sobre o que o lead vê na landing page da leadlovers e o que roda por trás.
<contexto>
Marketing de aquisição quer mostrar que uma página de captura parece simples para o lead, mas depende de eventos, tags, CRM e automações.
O trabalho começa em Claude Data com SQL visível para revisão humana.
Depois, o resultado vira iceberg no Claude Whiteboards.
Data de revisão: 11/02/2027.
</contexto>
<dados>
- Fonte preparada: BigQuery dataset treino_marketing, tabela landing_events.
- SQL visível: SELECT etapa, COUNT(*) AS eventos, SUM(valor) AS valor_total FROM treino_marketing.landing_events WHERE data BETWEEN '2027-02-01' AND '2027-02-10' GROUP BY etapa ORDER BY eventos DESC;
- Acima da água: promessa da oferta, dono: marketing de aquisição, cliques: 3.800.
- Acima da água: formulário curto, dono: produto, envios: 920.
- Acima da água: botão para WhatsApp, dono: comercial, cliques: 640.
- Abaixo raso: UTM de Google Ads, dono: marketing de aquisição, custo: R$ 12.400,00.
- Abaixo raso: evento GA4 de conversão, dono: dados, eventos: 910.
- Abaixo médio: tag no CRM nativo, dono: produto, leads: 880.
- Abaixo médio: lead scoring (pontuação do lead), dono: comercial, leads quentes: 260.
- Abaixo profundo: automação de e-mail e WhatsApp, dono: produto, mensagens: 1.700.
- Abaixo raiz: follow-up rápido e processo comercial, dono: comercial, meta: 10 minutos.
- números ilustrativos para treino.
</dados>
<estilo_visual>
Use gramática de iceberg com linha d’água: acima, o que todos veem; abaixo, causas e mecanismos em profundidade crescente.
Paleta: roxo #6B2BD9, rosa #FF3D7F, azul água #0EA5E9, gelo #E0F2FE, cinza #F3F4F6, texto #111827.
Tipografia: Inter, título 34, itens 18, SQL 12 monoespaçada, escala 13.
Ícones: vitrine para oferta, formulário para cadastro, balão para WhatsApp, etiqueta para UTM, gráfico para GA4, banco de dados para CRM, engrenagem para automação.
 Bastante espaço ao redor do SQL.
</estilo_visual>
<regras>
1. Primeiro mostre o painel no Claude Data com a SQL de cada gráfico visível.
2. Use o resultado agregado para montar o iceberg no Whiteboards.
3. Acima da água, coloque apenas itens percebidos pelo lead.
4. Abaixo da água, coloque mecanismos internos em profundidade crescente.
5. Textos nas formas devem ter até 7 palavras.
6. Marque com [validar] toda suposição sobre evento, métrica ou fonte.
7. Não inventar dado real da empresa; use somente os dados acima.
8. Dono sempre por papel, nunca nome de pessoa.
9. Evite o erro comum de iceberg: misturar bastidor técnico com benefício visível.
</regras>
Formato de saída:
Exiba o painel do Claude Data com SQL visível e gráfico simples por etapa. Depois crie o iceberg no Claude Whiteboards com linha d’água, escala lateral, ícones, donos, datas e cartão de suposições. Exporte em PNG via Share > Export.
Critério de pronto:
- A SQL aparece inteira e revisável.
- O iceberg separa o que o lead vê dos bastidores.
- Há 3 itens acima e 5 ou mais abaixo.
- Todos os números estão marcados como treino.
- Cada item tem dono por papel.
```

### Iceberg, Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Iceberg de GEO

```text
Você monta, no Claude como artefato visual SVG ou no Claude Design, um iceberg de GEO da leadlovers em alta fidelidade para apresentação.
<contexto>
Conteúdo e SEO/GEO quer explicar que a resposta de uma IA sobre a marca depende de sinais de entidade consistentes.
GEO significa otimização para aparecer certo em respostas de assistentes de IA.
O material será apresentado para liderança, produto e marketing.
Data da apresentação: 05/03/2027.
</contexto>
<dados>
- Acima da água: IA responde “leadlovers é plataforma brasileira de automação”, dono: conteúdo e SEO/GEO, data: 05/03/2027.
- Acima da água: IA usa grafia leadlovers, dono: conteúdo e SEO/GEO, acertos: 92%.
- Acima da água: IA cita “Mais vendas. Menos esforço”, dono: marketing de aquisição, menções: 34.
- Profundidade 1: nome consistente em páginas e blog, dono: conteúdo e SEO/GEO, URLs: 180.
- Profundidade 2: descrição clara da categoria, dono: conteúdo e SEO/GEO, páginas: 24.
- Profundidade 3: vínculo com Grupo Nuvini desde 2021, dono: liderança, fontes: 6.
- Profundidade 4: produtos descritos por pilares, dono: produto, pilares: 3.
- Profundidade 5: integrações nomeadas, dono: produto, integrações: 8.
- Profundidade 6: comparações de mercado bem contextualizadas, dono: comercial, concorrentes: 3.
- Profundidade 7: provas editoriais atualizadas, dono: conteúdo e SEO/GEO, revisão: 31/03/2027.
- números ilustrativos para treino.
</dados>
<estilo_visual>
Crie artefato visual final em SVG ou HTML, ou no Claude Design, com largura mínima de 2.400 px e exportação PNG.
Use gramática de iceberg: linha d’água, 2 a 3 itens acima, 5 a 8 causas abaixo, ícones e escala de profundidade lateral.
Paleta: roxo #6B2BD9 para entidade, rosa #FF3D7F para resposta visível, azul #2563EB para água, gelo #DBEAFE, texto #111827, fundo #FFFFFF.
Tipografia: Inter, título 48, itens acima 26, causas 21, notas 16.
Ícones: robô para resposta da IA, assinatura para grafia, megafone para slogan, documento para conteúdo, prédio para Grupo Nuvini, caixa para produtos, plugue para integrações.
Use composição 16:9 e respiros amplos.
</estilo_visual>
<regras>
1. O topo deve mostrar a resposta da IA como resultado visível.
2. Abaixo da água, organize sinais de entidade do raso ao profundo.
3. Textos dentro do iceberg devem ter até 8 palavras.
4. Marque com [validar] toda suposição sobre fonte, acerto ou menção.
5. Não inventar dado real da empresa; use apenas os dados acima.
6. Dono sempre por papel, nunca nome de pessoa.
7. Evite o erro comum de iceberg: colocar tática solta sem ligação com o sinal de entidade.
8. Inclua a grafia “leadlovers” em minúsculo como nota visual.
9. Inclua rodapé com “números ilustrativos para treino”.
</regras>
Formato de saída:
Entregue um SVG ou HTML de alta fidelidade, ou uma tela no Claude Design, com iceberg 16:9, título, linha d’água, escala de profundidade, ícones, donos por papel, datas, notas [validar] e legenda. Exporte em PNG com largura mínima de 2.400 px.
Critério de pronto:
- Há 3 itens acima da água e 7 sinais abaixo.
- A escala lateral mostra profundidade crescente.
- A grafia leadlovers aparece correta.
- O visual fica legível em slide.
- Nenhum dado parece número real da empresa.
```

## 13. Exploded view (vista explodida)

### Exploded view (vista explodida), Bloco 1 de 3, no Claude Whiteboards: Anatomia de uma landing page de captação

```text
Você monta, no Claude Whiteboards, uma vista explodida da anatomia de uma landing page de captação da leadlovers para o time de marketing de aquisição.
<contexto>
A leadlovers quer padronizar páginas de captação para infoprodutores em crescimento.
A área responsável é marketing de aquisição, com revisão de conteúdo e SEO/GEO em 18/11/2026.
O objetivo é mostrar quais peças da página ajudam a transformar tráfego pago em lead qualificado.
Use a tese “Mais vendas. Menos esforço” como fio narrativo da página.
</contexto>
<dados>
1. Peça 01: dobra inicial com promessa “Transforme leads em vendas com processo”, dono marketing de aquisição, data 18/11/2026.
2. Peça 02: subtítulo com dor “follow-up lento derruba conversões”, dono conteúdo e SEO/GEO, data 18/11/2026.
3. Peça 03: formulário com nome, e-mail, WhatsApp e segmento, dono produto, data 19/11/2026.
4. Peça 04: prova de valor com 3 pilares: captação, relacionamento, vendas e retenção, dono marketing de aquisição, data 19/11/2026.
5. Peça 05: bloco de automação de Instagram e WhatsApp, dono produto, data 20/11/2026.
6. Peça 06: CTA “Quero criar meu processo de vendas”, dono comercial, data 20/11/2026.
7. Peça 07: aviso LGPD e consentimento de comunicação, dono jurídico [validar], data 21/11/2026.
8. Peça 08: tag de origem para CRM nativo e lead scoring (pontuação do lead), dono dados, data 21/11/2026.
9. Meta ilustrativa: 1.200 visitas, 180 leads e taxa de conversão de 15,0%; números ilustrativos para treino.
</dados>
<estilo_visual>
Crie uma vista explodida em perspectiva 3/4. Mostre a landing page como um objeto vertical separado em peças ao longo de um eixo diagonal da esquerda para a direita. Use linhas-guia tracejadas ligando cada peça ao número. Coloque uma legenda numerada à direita com função, dono por papel e data. Paleta: roxo #6B2BD9, rosa #FF3D7F, fundo #F7F4FF, texto #1F1F29, linhas #8A8FA3, cartões #FFFFFF. Tipografia: Inter ou Arial. Título 32 px, números 22 px, legenda 16 px, microtexto 13 px. Use ícone de alvo para promessa, ícone de formulário para campos, ícone de WhatsApp para conversa, ícone de gráfico para lead scoring. Mantenha espaço em branco generoso no texto.
</estilo_visual>
<regras>
1. Comece pelo bloco Whiteboard na aba Artifacts ou crie o quadro pelo chat.
2. Textos dentro das formas devem ter no máximo 7 palavras.
3. Marque com “[validar]” toda suposição, principalmente jurídico, LGPD e metas.
4. Não inventar dado real da empresa; use apenas os dados deste prompt.
5. Todo dono deve ser papel de área, nunca nome de pessoa.
6. Agrupe as peças em 3 temas: captação, qualificação e conversão.
7. Inclua uma área vazia chamada “Selecione para revisar” com instrução: “selecione qualquer peça e peça melhoria só nela”.
8. Erro comum desta categoria: não empilhar peças como lista plana; precisa parecer objeto desmontado em 3/4.
9. Use setas discretas para indicar a ordem de leitura da página.
</regras>
Formato de saída: entregue o quadro visual com título, objeto explodido, legenda numerada, grupos por tema, donos e datas. Inclua no canto inferior uma nota curta: “Exportar em Share > Export > PNG”. Também deixe um botão textual “Virar documento de briefing” e outro “Virar apresentação”.
Critério de pronto: 1) há 8 peças numeradas ligadas por linhas tracejadas; 2) cada peça tem função, dono e data; 3) a anatomia cabe em uma tela sem zoom extremo; 4) suposições aparecem com “[validar]”; 5) o quadro pode ser exportado em PNG.
```

### Exploded view (vista explodida), Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Anatomia de um e-mail de campanha

```text
Você monta, no Claude Sheets e depois no Claude Whiteboards, uma vista explodida da anatomia de um e-mail de campanha feito com a Newsletter com IA da leadlovers para conteúdo e SEO/GEO.
<contexto>
A leadlovers quer mostrar como a Newsletter com IA gera um ponto de partida para edição humana.
A área responsável é conteúdo e SEO/GEO, com apoio de marketing de aquisição em 24/11/2026.
O e-mail promove um webinar sobre automação de follow-up para infoprodutores.
O resultado deve sair de uma aba de planilha revisável e virar um quadro visual no Claude Whiteboards.
</contexto>
<dados>
Crie no Claude Sheets a aba “Email_Webinar_24112026”.
Colunas: Nº, Peça, Texto curto, Função, Dono, Data, Métrica esperada, Observação.
01 | Assunto | “Seu lead respondeu. E agora?” | abrir curiosidade | conteúdo e SEO/GEO | 24/11/2026 | abertura 28,0% | números ilustrativos para treino.
02 | Pré-header | “Veja a cadência pronta em 30 min” | completar promessa | conteúdo e SEO/GEO | 24/11/2026 | leitura inicial 18,0% | [validar].
03 | Saudação | “Olá, criador” | humanizar | marketing de aquisição | 24/11/2026 | clique 3,8% | [validar].
04 | Dor | “o lead esfria sem resposta rápida” | ativar problema | conteúdo e SEO/GEO | 24/11/2026 | clique 3,8% | [validar].
05 | Solução | “cadência com WhatsApp e e-mail” | apresentar processo | produto | 25/11/2026 | clique 4,2% | [validar].
06 | CTA | “Reservar minha vaga” | levar ao webinar | marketing de aquisição | 25/11/2026 | conversão 9,0% | [validar].
07 | Rodapé | preferências e descadastro | boas práticas | suporte | 25/11/2026 | reclamação 0,2% | [validar].
Fórmula revisável: na coluna “Tamanho”, use =NÚM.CARACT(C2) para checar assunto e pré-header.
</dados>
<estilo_visual>
Depois da planilha, gere no Claude Whiteboards uma vista explodida em perspectiva 3/4 de um e-mail. Separe as peças ao longo de um eixo vertical inclinado: envelope, assunto, pré-header, cabeçalho, corpo, bloco de solução, CTA e rodapé. Use linhas-guia tracejadas até uma legenda numerada lateral. Paleta: #6B2BD9 para cabeçalho, #FF3D7F para CTA, #F7F4FF para fundo, #FFFFFF para cartões, #1F1F29 para texto, #6B7280 para linhas. Tipografia Inter ou Arial. Título 30 px, números 20 px, legenda 15 px. Use ícone de envelope para e-mail, ícone de varinha para IA, ícone de botão para CTA, ícone de escudo para rodapé.
</estilo_visual>
<regras>
1. Mostre primeiro a tabela no Claude Sheets com as colunas pedidas.
2. Deixe a fórmula =NÚM.CARACT(C2) visível e copiável.
3. Textos curtos dentro das formas, com até 6 palavras.
4. Marque com “[validar]” toda suposição de métrica ou texto.
5. Não inventar dado real da empresa; use os dados do prompt.
6. Todo dono deve ser papel de área, nunca nome de pessoa.
7. Explique no quadro que a Newsletter com IA entrega rascunho editável.
8. Erro comum desta categoria: não misturar a legenda com as peças; legenda fica ao lado.
9. Agrupe as peças em abertura, persuasão e ação.
</regras>
Formato de saída: apresente a aba do Claude Sheets e, em seguida, o Whiteboard com o e-mail explodido, legenda numerada, grupos, donos e datas. Inclua nota: “Selecione uma peça do e-mail e peça reescrita só dela”. Exporte pelo Whiteboard em Share > Export > PNG.
Critério de pronto: 1) a planilha tem 7 linhas de peças e fórmula revisável; 2) o quadro tem perspectiva 3/4; 3) cada peça tem número e função; 4) suposições estão marcadas; 5) o CTA fica visualmente mais forte que os demais blocos.
```

### Exploded view (vista explodida), Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Anatomia de uma Máquina de Vendas pronta

```text
Você monta, no Claude como artefato visual SVG ou no Claude Design, uma vista explodida final de alta fidelidade da anatomia de uma Máquina de Vendas pronta da leadlovers para produto.
<contexto>
A leadlovers usa Máquinas de Vendas como funis pré-configurados para acelerar a implantação.
A área responsável é produto, com apoio de customer success (CS) em 02/12/2026.
O exemplo é a Máquina de Instagram para infoprodutor que captura pelo direct e conduz ao WhatsApp.
A peça será usada em apresentação executiva e precisa exportar PNG em alta resolução.
</contexto>
<dados>
1. Peça 01: gatilho no Instagram Direct, dono produto, data 02/12/2026.
2. Peça 02: captura de contato e consentimento, dono produto, data 02/12/2026.
3. Peça 03: tag “Origem Instagram”, dono dados, data 03/12/2026.
4. Peça 04: lead scoring (pontuação do lead) por clique e resposta, dono dados, data 03/12/2026.
5. Peça 05: sequência de WhatsApp via Zaplovers, dono produto, data 04/12/2026.
6. Peça 06: e-mail de reforço com Newsletter com IA, dono conteúdo e SEO/GEO, data 04/12/2026.
7. Peça 07: página de vendas e checkout, dono comercial, data 05/12/2026.
8. Peça 08: área de membros/EAD com certificado, dono produto, data 05/12/2026.
9. Peça 09: painel de ativação no CS, dono customer success (CS), data 06/12/2026.
10. Simulação: 800 leads, 160 conversas, 32 vendas e conversão final de 4,0%; números ilustrativos para treino.
</dados>
<estilo_visual>
Crie um SVG ou HTML com SVG de largura mínima 2.400 px e altura proporcional. Use perspectiva 3/4 com a Máquina de Vendas como um “motor” desmontado em módulos, separados ao longo de um eixo horizontal. Cada módulo deve ter profundidade visual leve, sombra suave e linha-guia tracejada até um número. À direita, legenda numerada com função, dono e data. Paleta: #6B2BD9, #FF3D7F, #15121F, #F7F4FF, #FFFFFF, #D8D3EA. Tipografia: Inter, Arial ou sans-serif. Título 56 px, subtítulo 28 px, números 34 px, legenda 24 px. Use ícone de balão para direct, ícone de etiqueta para tag, ícone de WhatsApp para conversa, ícone de carrinho para checkout, ícone de diploma para EAD. Bastante respiro entre módulos.
</estilo_visual>
<regras>
1. Gere uma versão final polida, pronta para slide.
2. Textos dentro dos módulos devem ter até 5 palavras.
3. Marque com “[validar]” toda suposição de volume, taxa ou nome de etiqueta.
4. Não inventar dado real da empresa; use apenas os dados informados.
5. Todo dono deve ser papel de área, nunca nome de pessoa.
6. Inclua no rodapé “números ilustrativos para treino” apenas uma vez, se couber melhor que nos módulos.
7. Erro comum desta categoria: não desenhar fluxo simples; a composição precisa mostrar peças separadas de um objeto único.
8. Use camadas: base do motor, módulos explodidos, linhas-guia, números e legenda.
9. Garanta leitura em tela 16:9.
</regras>
Formato de saída: entregue um artefato visual SVG ou HTML com SVG, largura mínima de 2.400 px, pronto para exportar em PNG de alta resolução. Mostre título, subtítulo, módulos explodidos, legenda numerada e nota de validação humana.
Critério de pronto: 1) há 9 módulos numerados; 2) a composição parece uma máquina desmontada em perspectiva; 3) donos e datas aparecem na legenda; 4) o PNG exportado mantém texto legível; 5) todos os números operacionais são marcados como treino.
```

## 14. Tree (árvore)

### Tree (árvore), Bloco 1 de 3, no Claude Whiteboards: Árvore de métricas do MRR

```text
Você monta, no Claude Whiteboards, uma árvore de métricas da receita recorrente mensal (MRR) da leadlovers para dados e financeiro.
<contexto>
A liderança quer entender quais fatores explicam a variação do MRR em dezembro.
A área responsável é dados, com apoio de financeiro em 16/12/2026.
MRR significa receita recorrente mensal, valor mensalizado de assinaturas ativas.
A árvore deve mostrar resultado, fatores e alavancas operacionais sem usar dados reais.
</contexto>
<dados>
Raiz: MRR estimado em 16/12/2026: R$ 1.250.000,00; números ilustrativos para treino.
Nó 1: base ativa: 5.400 contas, dono dados, data 16/12/2026.
Nó 1.1: Starter: 2.700 contas x R$ 197,00 = R$ 531.900,00, dono financeiro, data 16/12/2026.
Nó 1.2: Essential: 2.200 contas x R$ 297,00 = R$ 653.400,00, dono financeiro, data 16/12/2026.
Nó 1.3: Plus: valor médio assumido R$ 1.800,00 [validar], 36 contas = R$ 64.800,00, dono comercial, data 16/12/2026.
Nó 2: expansão: upsell Starter para Essential: 120 contas, impacto R$ 12.000,00, dono customer success (CS), data 20/12/2026.
Nó 3: contração: churn (cancelamento) de 3,2%, impacto R$ 40.000,00, dono customer success (CS), data 20/12/2026.
Nó 4: novos clientes: 310 ativações, ticket médio R$ 247,00, impacto R$ 76.570,00, dono comercial, data 22/12/2026.
Nó 5: inadimplência: 1,8%, impacto R$ 22.500,00, dono financeiro, data 22/12/2026.
</dados>
<estilo_visual>
Crie árvore hierárquica de cima para baixo. Raiz grande no topo: “MRR”. Abaixo, ramos principais: Base ativa, Novos clientes, Expansão, Contração, Inadimplência. Em cada nó, exiba valor principal e microdescrição. Paleta: roxo #6B2BD9 para raiz, rosa #FF3D7F para expansão, vermelho suave #D92D20 para contração, verde #12B76A para novos, cinza #667085 para suporte, fundo #F7F4FF. Tipografia Inter ou Arial. Raiz 30 px, nós principais 20 px, folhas 15 px. Use ícone de árvore para MRR, ícone de cartão para plano, ícone de seta para upsell, ícone de porta para churn, ícone de boleto para inadimplência. Espaço em branco entre níveis.
</estilo_visual>
<regras>
1. Use o Whiteboard como árvore de métricas, com resultado = fatores.
2. Textos dentro das formas devem ter no máximo 8 palavras.
3. Marque com “[validar]” toda suposição de ticket, churn ou impacto.
4. Não inventar dado real da empresa; todos os números vêm do prompt.
5. Todo dono deve ser papel de área, nunca nome de pessoa.
6. Inclua donos e datas em chips pequenos abaixo de cada nó.
7. Agrupe folhas por tipo: plano, aquisição, retenção e cobrança.
8. Erro comum desta categoria: não misturar fórmula, causa e ação no mesmo nível; cada nível precisa ter função clara.
9. Deixe uma área “Selecione um ramo para análise” para pedir ajuda só naquele ramo.
</regras>
Formato de saída: entregue um Whiteboard com a árvore de MRR, legenda de cores, donos por papel, datas e uma nota “números ilustrativos para treino”. Inclua instrução de exportação: Share > Export > PNG.
Critério de pronto: 1) a raiz mostra MRR em R$; 2) há pelo menos 5 ramos principais; 3) cada folha tem valor ou fórmula simples; 4) suposições estão marcadas; 5) a hierarquia fica clara sem cruzamento de linhas.
```

### Tree (árvore), Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Árvore de decisão para recomendar o plano

```text
Você monta, no Claude Sheets e depois no Claude Whiteboards, uma árvore de decisão para recomendar o plano certo da leadlovers ao lead para comercial.
<contexto>
O comercial quer orientar leads entre Starter, Essential e Plus com perguntas simples.
A área responsável é comercial, com apoio de parcerias/agências em 12/01/2027.
A decisão deve considerar volume de leads, WhatsApp, agência, suporte e escala.
O resultado começa em planilha revisável e vira árvore visual no Claude Whiteboards.
</contexto>
<dados>
Crie no Claude Sheets a aba “Decisao_Plano_12012027”.
Colunas: Nó, Pergunta, Sim leva para, Não leva para, Recomendação, Dono, Data.
N1 | Tem mais de 50.000 leads? | Plus | N2 | | comercial | 12/01/2027.
N2 | Precisa de automação de WhatsApp? | Essential | N3 | | comercial | 12/01/2027.
N3 | É agência com vários clientes? | Plus [validar] | N4 | | parcerias/agências | 13/01/2027.
N4 | Quer começar com até 5.000 leads? | Starter | N5 | | comercial | 13/01/2027.
N5 | Precisa de suporte VIP ou IP dedicado? | Plus | Essential | | comercial | 14/01/2027.
Folhas: Starter = R$ 197,00/mês no mensal; Essential = R$ 297,00/mês no mensal; Plus = sob consulta; números ilustrativos para treino quando houver simulação de volume.
Fórmula revisável sugerida: =SE(B2="Tem mais de 50.000 leads?";"avaliar Plus";"seguir pergunta") para testar lógica.
</dados>
<estilo_visual>
No Claude Whiteboards, crie árvore de decisão da esquerda para a direita. Cada nó é uma pergunta com botões “Sim” e “Não”. As folhas são cartões de plano com destaque. Use raiz “Escolha do plano”. Paleta: #6B2BD9 para raiz, #FF3D7F para caminho recomendado, #12B76A para Sim, #667085 para Não, #FFFFFF para cartões, #F7F4FF para fundo, #1F1F29 para texto. Tipografia Inter ou Arial. Raiz 28 px, perguntas 18 px, folhas 22 px. Use ícone de bússola para decisão, ícone de WhatsApp para automação, ícone de prédio para agência, ícone de estrela para suporte VIP. Mantenha espaçamento amplo entre ramos.
</estilo_visual>
<regras>
1. Mostre primeiro a aba no Claude Sheets com a lógica revisável.
2. A árvore deve ter perguntas Sim/Não em cada nó interno.
3. Textos dentro das formas devem ter no máximo 9 palavras.
4. Marque com “[validar]” toda suposição de recomendação para agência ou Plus.
5. Não inventar dado real da empresa; use apenas planos e valores informados aqui.
6. Todo dono deve ser papel de área, nunca nome de pessoa.
7. Inclua nota de que Plus é sob consulta, sem valor de contrato.
8. Erro comum desta categoria: não criar ramos sem saída; todo caminho termina em Starter, Essential ou Plus.
9. Use cores consistentes para Sim e Não em todos os nós.
</regras>
Formato de saída: entregue a planilha e depois o Whiteboard com a árvore de decisão, folhas de plano, legenda de cores e instrução “selecione um ramo e peça ajuste só nele”. Exporte em Share > Export > PNG.
Critério de pronto: 1) todos os caminhos chegam a um plano; 2) há 5 perguntas; 3) valores públicos aparecem só em Starter e Essential; 4) Plus aparece como sob consulta; 5) suposições estão marcadas com “[validar]”.
```

### Tree (árvore), Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Árvore de causas da queda na taxa de abertura

```text
Você monta, no Claude como artefato visual SVG ou no Claude Design, uma árvore de causas final de alta fidelidade da queda na taxa de abertura de e-mail da leadlovers para suporte.
<contexto>
A leadlovers quer explicar uma queda hipotética de abertura em campanhas de clientes.
A área responsável é suporte, com apoio de conteúdo e SEO/GEO em 26/01/2027.
A peça será usada em treinamento interno sobre entregabilidade de e-mail, que é a capacidade de chegar à caixa de entrada.
O visual deve separar causas prováveis, sinais e ações de validação humana.
</contexto>
<dados>
Raiz: abertura caiu de 31,0% para 22,0% em 7 dias; números ilustrativos para treino.
Causa 01: assunto longo, média 78 caracteres, dono conteúdo e SEO/GEO, data 26/01/2027.
Causa 02: base sem segmentação, 42% sem tag, dono customer success (CS), data 27/01/2027.
Causa 03: frequência alta, 5 envios em 6 dias, dono marketing de aquisição [validar], data 27/01/2027.
Causa 04: reputação de domínio em atenção, sinal amarelo [validar], dono suporte, data 28/01/2027.
Causa 05: lista antiga, 18% sem interação em 180 dias, dono dados, data 28/01/2027.
Causa 06: pré-header ausente em 3 campanhas, dono conteúdo e SEO/GEO, data 29/01/2027.
Causa 07: horário de envio concentrado às 08:00, dono marketing de aquisição, data 29/01/2027.
Ação de validação: comparar por segmento, domínio, assunto e horário, dono dados, data 30/01/2027.
</dados>
<estilo_visual>
Crie SVG ou HTML com SVG em largura mínima de 2.400 px. Use árvore de causas de cima para baixo: raiz no topo, três ramos intermediários “Conteúdo”, “Base” e “Infraestrutura”, com folhas de causas. Cada folha deve ter valor, sinal e dono. Paleta: #6B2BD9 para raiz, #FF3D7F para causas críticas, #F79009 para atenção, #12B76A para ação, #F7F4FF para fundo, #FFFFFF para cartões, #1F1F29 para texto. Tipografia Inter ou Arial. Título 56 px, raiz 34 px, ramos 28 px, folhas 22 px. Use ícone de envelope para abertura, ícone de texto para assunto, ícone de etiqueta para segmentação, ícone de escudo para reputação, ícone de relógio para horário.
</estilo_visual>
<regras>
1. Faça uma versão final de apresentação, limpa e legível em 16:9.
2. Textos dentro das formas devem ter até 8 palavras.
3. Marque com “[validar]” toda suposição de causa, sinal ou área dona.
4. Não inventar dado real da empresa; use somente os dados do prompt.
5. Todo dono deve ser papel de área, nunca nome de pessoa.
6. Separe causa, evidência e ação em linhas visuais diferentes.
7. Erro comum desta categoria: não colocar sintomas como causas raiz sem sinal de validação.
8. Mostre a raiz como problema, ramos como categorias e folhas como hipóteses.
9. Inclua nota “validar com dados de campanhas antes de agir”.
</regras>
Formato de saída: entregue artefato visual SVG ou HTML com SVG, largura mínima 2.400 px, com título, árvore de causas, legenda de cores, donos, datas e nota de validação. Exporte em PNG de alta resolução.
Critério de pronto: 1) há raiz, 3 ramos e 7 folhas; 2) cada folha tem valor ou sinal; 3) hipóteses aparecem com “[validar]”; 4) a leitura segue de cima para baixo; 5) o PNG fica legível em slide.
```

## 15. Timeline (linha do tempo)

### Timeline (linha do tempo), Bloco 1 de 3, no Claude Whiteboards: Os 14 dias de ativação

```text
Você monta, no Claude Whiteboards, uma timeline dos 14 primeiros dias de ativação do cliente novo da leadlovers para customer success (CS).
<contexto>
A leadlovers quer acelerar o tempo até o primeiro funil publicado.
A área responsável é customer success (CS), com apoio de suporte em 18/01/2027.
O foco é cliente infoprodutor que contratou o Essential e precisa ativar captação, relacionamento e venda.
A timeline deve mostrar donos, datas, fase e pontos de revisão por área selecionada.
</contexto>
<dados>
Dia 0, 18/01/2027: boas-vindas e checklist inicial, dono customer success (CS), meta 100% dos acessos enviados; números ilustrativos para treino.
Dia 1, 19/01/2027: importar base e criar tags, dono dados, meta 1.000 leads importados [validar].
Dia 2, 20/01/2027: publicar landing page, dono marketing de aquisição, meta 1 página ativa.
Dia 3, 21/01/2027: configurar domínio e e-mail, dono suporte, meta entrega técnica concluída.
Dia 5, 23/01/2027: criar cadência de e-mail e WhatsApp, dono produto, meta 4 mensagens.
Dia 7, 25/01/2027: ativar lead scoring (pontuação do lead), dono dados, meta 3 critérios.
Dia 9, 27/01/2027: revisar página de vendas e checkout, dono comercial, meta 1 oferta ativa.
Dia 11, 29/01/2027: primeiro disparo de campanha, dono conteúdo e SEO/GEO, meta abertura 25,0% [validar].
Dia 14, 01/02/2027: reunião de ativação e próximos passos, dono customer success (CS), meta cliente ativado.
</dados>
<estilo_visual>
Crie eixo horizontal com marcos datados. Use cartões alternados acima e abaixo do eixo. Inclua faixa vertical “Hoje” em 18/01/2027. Cores por fase: onboarding #6B2BD9, configuração #FF3D7F, publicação #12B76A, otimização #F79009, revisão #667085. Fundo #F7F4FF, cartões #FFFFFF, texto #1F1F29. Tipografia Inter ou Arial. Título 30 px, data 18 px, cartão 15 px. Use ícone de bandeira para início, ícone de banco de dados para importação, ícone de página para landing page, ícone de envelope para campanha, ícone de troféu para ativação. Mantenha bastante espaço em branco.
</estilo_visual>
<regras>
1. Monte a linha do tempo no Claude Whiteboards.
2. Textos dentro dos cartões devem ter no máximo 8 palavras.
3. Marque com “[validar]” toda suposição de meta ou volume.
4. Não inventar dado real da empresa; use apenas os dados do prompt.
5. Todo dono deve ser papel de área, nunca nome de pessoa.
6. Cada marco precisa ter data, dono e fase.
7. Agrupe visualmente os 14 dias em preparação, lançamento e otimização.
8. Erro comum desta categoria: não distribuir todos os cartões do mesmo lado; alterne acima e abaixo.
9. Deixe uma área “Selecione uma fase para revisar” com instrução para pedir ajuda só nela.
</regras>
Formato de saída: entregue Whiteboard com eixo horizontal, cartões alternados, faixa de hoje, cores por fase, legenda e donos por papel. Inclua nota “Exportar em Share > Export > PNG”.
Critério de pronto: 1) há 9 marcos com datas; 2) cartões alternam acima e abaixo; 3) a faixa “Hoje” aparece; 4) donos por papel estão visíveis; 5) suposições aparecem com “[validar]”.
```

### Timeline (linha do tempo), Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Calendário da Black Friday ao Natal de 2026

```text
Você monta, no Claude Sheets e depois no Claude Whiteboards, uma timeline do calendário de campanhas da Black Friday ao Natal de 2026 da leadlovers para marketing de aquisição.
<contexto>
A leadlovers quer organizar campanhas de fim de ano para geração de demanda.
A área responsável é marketing de aquisição, com apoio de conteúdo e SEO/GEO em 16/11/2026.
O calendário cobre preparação, Black Friday, Cyber Monday, recuperação e Natal.
O resultado começa no Claude Sheets e vira linha do tempo no Claude Whiteboards.
</contexto>
<dados>
Crie no Claude Sheets a aba “Campanhas_BF_Natal_2026”.
Colunas: Data, Marco, Fase, Canal, Dono, Meta ilustrativa, Status.
16/11/2026 | briefing de oferta | preparação | interno | marketing de aquisição | 1 oferta aprovada | planejado.
18/11/2026 | landing page no ar | preparação | site | produto | 1 página publicada | planejado.
20/11/2026 | sequência de e-mails | preparação | e-mail | conteúdo e SEO/GEO | 5 e-mails | planejado.
24/11/2026 | webinar pré-Black Friday | aquecimento | webinar | marketing de aquisição | 600 inscritos | planejado.
27/11/2026 | campanha Black Friday | pico | mídia paga | marketing de aquisição | CPL R$ 28,00 | planejado.
30/11/2026 | Cyber Monday | pico | e-mail e WhatsApp | comercial | 180 oportunidades | planejado.
04/12/2026 | recuperação de carrinho | recuperação | WhatsApp | comercial | 22,0% resposta | planejado.
10/12/2026 | campanha Máquina de Instagram | expansão | Instagram | parcerias/agências | 40 agências | planejado.
18/12/2026 | oferta de Natal | fechamento | e-mail | conteúdo e SEO/GEO | abertura 29,0% | planejado.
25/12/2026 | relatório final | análise | interno | dados | 1 dashboard | planejado.
números ilustrativos para treino. Fórmula revisável: =CONT.SES(C:C;"pico") para contar marcos da fase pico.
</dados>
<estilo_visual>
No Claude Whiteboards, crie timeline horizontal com cartões alternados acima e abaixo, ícone por marco, dono por papel e data. Inclua faixa “Hoje” em 16/11/2026. Cores por fase: preparação #6B2BD9, aquecimento #FF3D7F, pico #D92D20, recuperação #F79009, fechamento #12B76A, análise #667085. Fundo #F7F4FF, cartões #FFFFFF, texto #1F1F29. Tipografia Inter ou Arial. Título 30 px, datas 17 px, cartões 15 px. Use ícone de prancheta para briefing, ícone de página para landing page, ícone de envelope para e-mail, ícone de raio para Black Friday, ícone de presente para Natal.
</estilo_visual>
<regras>
1. Mostre primeiro a aba no Claude Sheets com a fórmula visível.
2. Depois transforme os marcos em timeline no Whiteboards.
3. Textos dentro dos cartões devem ter até 7 palavras.
4. Marque com “[validar]” toda suposição de meta, CPL ou volume.
5. Não inventar dado real da empresa; use apenas os dados do prompt.
6. Todo dono deve ser papel de área, nunca nome de pessoa.
7. Cada marco deve mostrar data, fase, canal e dono.
8. Erro comum desta categoria: não comprimir datas próximas até ficarem ilegíveis; use respiro e conectores.
9. Inclua legenda de cores por fase.
</regras>
Formato de saída: entregue a planilha e a timeline no Whiteboards, com faixa de hoje, cartões alternados, ícones, donos e legenda. Exporte em Share > Export > PNG.
Critério de pronto: 1) a planilha tem 10 marcos; 2) a fórmula CONT.SES aparece; 3) a timeline vai de 16/11/2026 a 25/12/2026; 4) cartões alternam acima e abaixo; 5) metas assumidas estão marcadas para validação quando necessário.
```

### Timeline (linha do tempo), Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Marcos públicos da marca

```text
Você monta, no Claude como artefato visual SVG ou no Claude Design, uma timeline final de alta fidelidade dos marcos públicos da marca leadlovers para liderança.
<contexto>
A liderança quer uma peça institucional para explicar a evolução da leadlovers.
A área responsável é liderança, com apoio de conteúdo e SEO/GEO em 05/02/2027.
A narrativa deve reforçar a grafia “leadlovers” e a virada AI-first em 2026.
Inclua próximos passos públicos planejados para 2027 como suposições para validação humana.
</contexto>
<dados>
2015: fundação em São José dos Pinhais (PR), dono liderança, marco público.
2021: leadlovers passa a ser controlada pelo Grupo Nuvini, dono liderança, marco público.
2026: virada AI-first com LeadIA e Newsletter com IA, dono produto, marco público [validar].
16/11/2026: reforço GEO para grafia “leadlovers”, dono conteúdo e SEO/GEO, meta 20 páginas revisadas; números ilustrativos para treino.
12/01/2027: pacote de ativos para agências, dono parcerias/agências, meta 15 materiais [validar].
05/02/2027: playbook de ativação em 14 dias, dono customer success (CS), meta 1 playbook [validar].
10/03/2027: vitrine de Máquinas de Vendas por nicho, dono produto, meta 6 funis [validar].
31/03/2027: relatório de aprendizados AI-first, dono liderança, meta 1 apresentação [validar].
Mensagem central: “Mais vendas. Menos esforço”.
Tese visual: marketing improvisado vira processo replicável.
</dados>
<estilo_visual>
Crie SVG ou HTML com SVG de largura mínima 2.400 px em proporção 16:9. Use eixo horizontal com marcos datados. Cartões alternados acima e abaixo. Ícone por marco, dono por papel, cor por fase e faixa “Hoje” em 05/02/2027. Separe passado, presente e próximos passos. Paleta: #6B2BD9 para origem, #FF3D7F para AI-first, #12B76A para próximos passos, #667085 para institucional, #F7F4FF para fundo, #FFFFFF para cartões, #1F1F29 para texto. Tipografia Inter ou Arial. Título 56 px, ano 34 px, cartão 24 px, nota 18 px. Use ícone de pin para fundação, ícone de grupo para Nuvini, ícone de brilho para IA, ícone de busca para GEO, ícone de foguete para próximos passos.
</estilo_visual>
<regras>
1. Gere peça final polida para apresentação e exportação em PNG.
2. Textos dentro dos cartões devem ter até 9 palavras.
3. Marque com “[validar]” toda suposição sobre 2026 e próximos passos.
4. Não inventar dado real da empresa; use somente os marcos deste prompt.
5. Todo dono deve ser papel de área, nunca nome de pessoa.
6. Preserve a grafia “leadlovers” em minúsculo no corpo do texto.
7. Mostre anos públicos como marcos históricos e datas completas nos próximos passos.
8. Erro comum desta categoria: não usar escala temporal rígida que deixe 2015 distante demais; use espaçamento editorial equilibrado.
9. Inclua rodapé com “números ilustrativos para treino” para metas futuras.
</regras>
Formato de saída: entregue artefato visual SVG ou HTML com SVG, largura mínima 2.400 px, com timeline, cartões alternados, ícones, faixa de hoje, legenda de fases e rodapé. Exporte em PNG de alta resolução.
Critério de pronto: 1) aparecem 2015, 2021, 2026 e próximos passos; 2) a grafia “leadlovers” está correta; 3) cartões alternam acima e abaixo; 4) suposições estão com “[validar]”; 5) o PNG fica pronto para slide institucional.
```

## 16. Funil

### Funil, Bloco 1 de 3, no Claude Whiteboards: Do teste grátis ao cliente pagante

```text
Você monta, no Claude Whiteboards, um funil vertical do teste grátis ao cliente pagante da leadlovers para marketing de aquisição.
<contexto>
A leadlovers quer melhorar a ativação dos primeiros 14 dias do teste grátis.
Área responsável: marketing de aquisição, com apoio de produto e customer success (CS).
Data de revisão executiva: 30/11/2026.
O visual será usado para decidir ações de resposta rápida, follow-up e upgrade para Essential.
</contexto>

<dados>
- números ilustrativos para treino.
- Etapa 1: Visita à landing page do teste grátis; volume 12.000; dono: marketing de aquisição; data 16/11/2026.
- Etapa 2: Cadastro iniciado; volume 1.680; passagem 14%; dono: marketing de aquisição; data 17/11/2026.
- Etapa 3: Conta criada e e-mail confirmado; volume 1.260; passagem 75%; dono: produto; data 18/11/2026.
- Etapa 4: Primeira automação criada; volume 756; passagem 60%; dono: produto; data 21/11/2026.
- Etapa 5: Primeiro canal conectado, WhatsApp ou Instagram; volume 454; passagem 60%; dono: CS; data 24/11/2026.
- Etapa 6: Uso ativo por 3 dias; volume 181; passagem 40%; dono: CS; data 27/11/2026.
- Etapa 7: Cliente pagante; volume 72; passagem 40%; dono: comercial; data 30/11/2026.
- Maior perda percentual: canal conectado para uso ativo, perda de 60% [validar].
- Ações sugeridas: tutorial guiado, lembrete por WhatsApp, call curta, modelo pronto de Máquina de Instagram.
</dados>

<estilo_visual>
Use funil vertical com 7 etapas nomeadas, do topo largo para a base estreita. Paleta: roxo #6B2BD9, rosa #FF3D7F, cinza escuro #1F2937, cinza claro #F3F4F6, branco #FFFFFF, alerta #F59E0B. Tipografia: Inter ou similar sem serifa. Título em 28 px, etapas em 18 px, volumes em 22 px, taxas em 15 px. Ícone de funil para o título; ícone de página para visita; ícone de formulário para cadastro; ícone de envelope para confirmação; ícone de engrenagem para automação; ícone de balão para WhatsApp; ícone de calendário para uso ativo; ícone de cartão para cliente pagante. Ao lado de cada estreitamento, coloque a ação sugerida em cartão pequeno. Destaque a maior perda com borda #FF3D7F, etiqueta Maior perda e seta grossa. Mantenha bastante espaço em branco no texto.
</estilo_visual>

<regras>
1. Use textos curtos dentro das formas, com no máximo 6 palavras por linha.
2. Marque com [validar] toda suposição, inclusive o motivo da perda e a prioridade da ação.
3. Não inventar dado real da empresa.
4. Use dono por papel e nunca nome de pessoa.
5. Mostre volume absoluto e taxa de passagem em cada etapa a partir da segunda.
6. A taxa pertence ao intervalo entre a etapa anterior e a etapa atual.
7. Evite o erro comum de somar taxas como se fossem volumes; mantenha cada taxa no seu estreitamento.
8. Agrupe visualmente ações em três temas: mensagem, produto e atendimento.
9. Inclua uma pequena nota: dados ilustrativos, revisar antes de decisão.
10. Depois de montar o quadro, permita selecionar a área da maior perda e pedir revisão só daquele trecho.
</regras>

Formato de saída:
No Claude Whiteboards, entregue um quadro com título, funil central, cartões de ação à direita, legenda de cores à esquerda e rodapé com data e área responsável. Inclua donos e datas em etiquetas pequenas. Organize em grupos: Diagnóstico, Perdas, Ações e Próximos passos. Para exportar, usar Share > Export > PNG.

Critério de pronto:
- Há 7 etapas, 7 volumes e 6 taxas de passagem.
- A maior perda está destacada em rosa.
- Cada estreitamento tem uma ação sugerida ao lado.
- Donos aparecem por papel, sem nome de pessoa.
- A área destacada pode ser selecionada para pedir melhoria específica.
```

### Funil, Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Funil do webinar de lançamento

```text
Você monta, no Claude Sheets e depois no Claude Whiteboards, um funil vertical do webinar de lançamento de um infoprodutor na leadlovers para conteúdo e SEO/GEO.
<contexto>
A leadlovers vai simular um webinar de lançamento para educadores digitais em crescimento.
Área responsável: conteúdo e SEO/GEO, com apoio de marketing de aquisição e comercial.
Data de análise: 15/12/2026.
O objetivo é enxergar onde a audiência perde força antes da compra e quais mensagens precisam de ajuste.
</contexto>

<dados>
- números ilustrativos para treino.
- Aba no Claude Sheets: Webinar_Lancamento.
- Colunas: Etapa, Volume, Etapa anterior, Taxa de passagem, Perda absoluta, Dono por papel, Data, Ação sugerida.
- Inscritos na página: 4.200; dono: marketing de aquisição; data 01/12/2026; ação: promessa mais específica.
- Confirmaram presença por e-mail: 3.150; dono: conteúdo e SEO/GEO; data 03/12/2026; ação: sequência de confirmação.
- Compareceram ao vivo: 1.260; dono: conteúdo e SEO/GEO; data 08/12/2026; ação: lembrete por WhatsApp.
- Ficaram até a oferta: 756; dono: conteúdo e SEO/GEO; data 08/12/2026; ação: encurtar abertura.
- Clicaram no checkout: 302; dono: comercial; data 08/12/2026; ação: prova e bônus claros.
- Pagaram: 91; dono: financeiro; data 09/12/2026; ação: recuperar boleto e pix [validar].
- Ativaram a área de membros: 73; dono: CS; data 15/12/2026; ação: onboarding em 24 h.
- Fórmula revisável em D3: =SEERRO(B3/C3;0), com C3 recebendo o Volume da etapa anterior.
- Fórmula revisável em E3: =SEERRO(C3-B3;0).
</dados>

<estilo_visual>
No Claude Sheets, calcule as taxas e destaque a maior perda com formatação condicional em rosa #FF3D7F. Depois transforme o resumo em um funil vertical no Claude Whiteboards. Paleta: #6B2BD9 para etapas principais, #FF3D7F para perda crítica, #111827 para texto, #E5E7EB para divisórias, #FFFFFF para fundo, #10B981 para ações concluídas [validar]. Tipografia: Inter ou Arial. Título em 30 px, volumes em 22 px, taxas em 16 px. Ícone de tela para webinar; ícone de envelope para confirmação; ícone de play para comparecimento; ícone de alvo para oferta; ícone de carrinho para checkout; ícone de moeda para pagamento; ícone de certificado para ativação da área de membros. Use cartões laterais com ação sugerida em uma frase curta. Mantenha o funil centralizado, com espaço em branco generoso.
</estilo_visual>

<regras>
1. Comece pelo Claude Sheets, preencha a aba e deixe as fórmulas visíveis para revisão.
2. Use textos curtos dentro das formas, com no máximo 7 palavras.
3. Marque com [validar] toda suposição, principalmente causas de ausência e pagamento.
4. Não inventar dado real da empresa.
5. Use dono por papel e nunca nome de pessoa.
6. A maior perda deve vir da coluna Perda absoluta e também da taxa de passagem.
7. Evite o erro comum de comparar comparecimento com pagamento direto; mostre todas as etapas intermediárias.
8. Arredonde percentuais para 1 casa decimal.
9. Preserve o nome leadlovers em minúsculo no corpo do quadro.
</regras>

Formato de saída:
Entregue primeiro a estrutura da aba Webinar_Lancamento no Claude Sheets, com fórmulas revisáveis. Em seguida, gere no Claude Whiteboards um funil vertical de 7 etapas com volumes, taxas, perda destacada e ações ao lado. Inclua legenda de cores e nota de dados ilustrativos. Exportar em Share > Export > PNG.

Critério de pronto:
- A planilha tem colunas completas e fórmulas em D e E.
- O Whiteboard usa os dados calculados, sem alterar volumes.
- A maior perda aparece destacada no funil.
- Cada ação está ligada ao estreitamento correto.
- Há donos por papel e datas no formato dd/mm/aaaa.
```

### Funil, Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Funil do canal de agências

```text
Você monta, no Claude como artefato visual SVG ou no Claude Design, uma versão final de alta fidelidade do funil do canal de agências da leadlovers para parcerias/agências.
<contexto>
A leadlovers quer apresentar o funil do canal de agências em uma reunião de liderança.
Área responsável: parcerias/agências, com apoio de comercial, CS e produto.
Data da apresentação: 20/01/2027.
O canal é estratégico porque uma agência pode trazer vários clientes e ampliar uso multiconta [validar].
</contexto>

<dados>
- números ilustrativos para treino.
- Etapa 1: Contatos qualificados de agências; volume 260; dono: parcerias/agências; data 05/01/2027; ação: segmentar por nicho.
- Etapa 2: Responderam ao convite; volume 104; taxa 40,0%; dono: parcerias/agências; data 08/01/2027; ação: mensagem com prova de canal.
- Etapa 3: Reunião realizada; volume 62; taxa 59,6%; dono: comercial; data 12/01/2027; ação: agenda com diagnóstico.
- Etapa 4: Piloto iniciado; volume 25; taxa 40,3%; dono: produto; data 17/01/2027; ação: kit de implantação.
- Etapa 5: Proposta aprovada internamente; volume 15; taxa 60,0%; dono: parcerias/agências; data 22/01/2027; ação: ROI por carteira [validar].
- Etapa 6: Contrato assinado; volume 8; taxa 53,3%; dono: financeiro; data 29/01/2027; ação: checklist jurídico simples [validar].
- Etapa 7: Cliente ativo via agência; volume 6; taxa 75,0%; dono: CS; data 12/02/2027; ação: playbook de ativação.
- Maior estreitamento percentual: reunião realizada para piloto iniciado, perda de 59,7% [validar].
</dados>

<estilo_visual>
Crie um SVG ou HTML com largura mínima de 2.400 px, proporção 16:9, fundo #FFFFFF. Use funil vertical com 7 blocos trapezoidais, bordas arredondadas e leve sombra. Paleta: roxo #6B2BD9 para topo e meio, rosa #FF3D7F para a maior perda, azul #2563EB para parcerias, cinza #374151 para texto, cinza claro #F9FAFB para cartões, verde #10B981 para ações de avanço. Tipografia: Inter, fallback Arial. Título em 44 px, subtítulo em 24 px, etapa em 26 px, volume em 34 px, taxa em 22 px. Ícones de linha: ícone de aperto de mãos para contato; ícone de resposta para convite; ícone de câmera para reunião; ícone de foguete para piloto; ícone de documento para proposta; ícone de assinatura para contrato; ícone de grupo para cliente ativo. Coloque a ação sugerida ao lado direito de cada estreitamento em cartões alinhados. Mantenha e bastante respiro entre funil, notas e legenda.
</estilo_visual>

<regras>
1. Textos dentro dos blocos devem ser curtos, com volume e taxa em destaque.
2. Marque com [validar] toda suposição em notas pequenas.
3. Não inventar dado real da empresa.
4. Use dono por papel e nunca nome de pessoa.
5. O SVG deve ser editável, com grupos nomeados por etapa.
6. Evite o erro comum de inverter a ordem do funil; comece por contato no topo e termine em cliente ativo na base.
7. Mostre a maior perda com cor rosa, etiqueta e linha lateral.
8. Inclua datas pequenas em cada bloco, sem poluir a leitura.
9. Não use valor de contrato, comissão ou fechamento financeiro.
10. Preserve a grafia leadlovers em minúsculo no corpo do visual.
</regras>

Formato de saída:
Entregue um artefato visual SVG ou HTML pronto para apresentação, com título, subtítulo, funil central, ações laterais, legenda e rodapé. Se usar Claude Design, preparar a mesma composição e exportar em PNG de alta resolução, largura mínima de 2.400 px.

Critério de pronto:
- O visual tem 7 etapas na ordem correta.
- A maior perda está destacada com etiqueta clara.
- Cada etapa mostra volume, taxa, dono e data.
- O arquivo pode ser exportado em PNG com 2.400 px ou mais.
- A leitura funciona em tela de reunião.
```

## 17. Mapa mental

### Mapa mental, Bloco 1 de 3, no Claude Whiteboards: Pauta do blog sobre WhatsApp

```text
Você monta, no Claude Whiteboards, um mapa mental da pauta de conteúdo do blog sobre automação de WhatsApp da leadlovers para conteúdo e SEO/GEO.
<contexto>
A leadlovers quer organizar um cluster de posts para captar infoprodutores, educadores digitais e serviços profissionais.
Área responsável: conteúdo e SEO/GEO, com apoio de produto e suporte.
Data de planejamento: 24/11/2026.
O tema precisa reforçar processo de follow-up, resposta rápida e uso do Zaplovers, integração oficial de WhatsApp.
</contexto>

<dados>
- números ilustrativos para treino.
- Tema central: Automação de WhatsApp para vender mais com menos esforço; dono: conteúdo e SEO/GEO; data 24/11/2026.
- Ramo 1: Captação; sub-ramos: landing page, pop-up, Instagram direct, link de WhatsApp; dono: marketing de aquisição; data 25/11/2026.
- Ramo 2: Cadência; sub-ramos: primeiro contato, lembrete, follow-up, reativação; dono: comercial; data 26/11/2026.
- Ramo 3: Segmentação; sub-ramos: tags, lead scoring (pontuação do lead), origem, interesse; dono: produto; data 27/11/2026.
- Ramo 4: Conteúdos de apoio; sub-ramos: checklist, roteiro, templates, exemplos; dono: conteúdo e SEO/GEO; data 28/11/2026.
- Ramo 5: Métricas; sub-ramos: resposta, clique, reunião, conversão; dono: dados; data 29/11/2026.
- Ramo 6: Boas práticas; sub-ramos: permissão, frequência, linguagem, opt-out; dono: suporte; data 30/11/2026.
- Ramo 7: Casos de uso; sub-ramos: curso online, consultoria, saúde, agência; dono: CS; data 01/12/2026.
</dados>

<estilo_visual>
Use mapa mental com tema no centro e 7 ramos coloridos. Os ramos saem de um círculo central roxo #6B2BD9 e afinam da raiz para as pontas. Paleta: roxo #6B2BD9, rosa #FF3D7F, azul #2563EB, verde #10B981, laranja #F59E0B, ciano #06B6D4, cinza #374151, fundo #FFFFFF. Tipografia: Inter ou similar. Centro em 26 px, ramos em 18 px, sub-ramos em 14 px. Ícone de balão para tema central; ícone de imã para captação; ícone de relógio para cadência; ícone de etiqueta para segmentação; ícone de documento para conteúdos; ícone de gráfico para métricas; ícone de escudo para boas práticas; ícone de mapa para casos de uso. Use palavras-chave curtas. Mantenha espaço em branco entre ramos, sem cruzar linhas.
</estilo_visual>

<regras>
1. Use textos curtos dentro dos nós, com até 4 palavras por nó.
2. Marque com [validar] toda suposição, como prioridade editorial ou intenção de busca.
3. Não inventar dado real da empresa.
4. Use dono por papel e nunca nome de pessoa.
5. Cada ramo principal deve ter 4 sub-ramos.
6. Evite o erro comum de transformar o mapa mental em lista; use ramificação radial real.
7. A espessura do ramo deve diminuir da raiz para as pontas.
8. Agrupe visualmente oportunidades de conteúdo transacional perto de Cadência e Captação.
9. Inclua uma área lateral chamada Ideias para revisar, com 5 cards pequenos [validar].
10. Depois de montar, permita selecionar apenas o ramo Métricas e pedir melhorias só nele.
</regras>

Formato de saída:
No Claude Whiteboards, entregue um quadro com o mapa mental no centro, legenda de cores no canto inferior esquerdo, donos e datas em etiquetas discretas e área lateral Ideias para revisar. Agrupe por ramo. Para exportar, usar Share > Export > PNG.

Critério de pronto:
- Há 1 tema central e 7 ramos coloridos.
- Cada ramo tem ícone, dono, data e 4 sub-ramos.
- As linhas afinam da raiz para as pontas.
- Nenhum ramo cruza outro ramo.
- O ramo Métricas pode ser selecionado separadamente para revisão.
```

### Mapa mental, Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Objeções de venda e respostas

```text
Você monta, no Claude Sheets e depois no Claude Whiteboards, um mapa mental de objeções de venda e respostas do comercial da leadlovers para comercial.
<contexto>
A leadlovers quer organizar objeções recorrentes citadas por leads em conversas de venda.
Área responsável: comercial, com apoio de suporte, produto e CS.
Data de consolidação: 18/12/2026.
O mapa será usado em treinamento de abordagem consultiva para planos Starter, Essential e Plus.
</contexto>

<dados>
- números ilustrativos para treino.
- Aba no Claude Sheets: Objecoes_Comercial.
- Colunas: Objeção, Categoria, Ocorrências, Resposta curta, Prova de apoio, Dono por papel, Data, Prioridade.
- Preço; categoria: investimento; ocorrências 42; resposta: comparar com horas economizadas; dono: comercial; data 10/12/2026.
- Já uso RD Station; categoria: troca; ocorrências 31; resposta: mapear processo atual; dono: comercial; data 11/12/2026.
- Tenho medo do WhatsApp incomodar; categoria: permissão; ocorrências 27; resposta: falar de cadência e opt-out; dono: suporte; data 12/12/2026.
- Minha lista é pequena; categoria: maturidade; ocorrências 24; resposta: começar com captação simples; dono: marketing de aquisição; data 13/12/2026.
- Parece difícil configurar; categoria: implantação; ocorrências 22; resposta: usar Máquinas de Vendas; dono: CS; data 14/12/2026.
- Entregabilidade de e-mail; categoria: risco; ocorrências 18; resposta: boas práticas e aquecimento [validar]; dono: suporte; data 15/12/2026.
- Preciso de área de membros; categoria: recurso; ocorrências 15; resposta: mostrar EAD e certificados; dono: produto; data 16/12/2026.
- Fórmula revisável para contar categoria em J2: =CONT.SES(B:B;I2).
- Fórmula revisável para prioridade em H2: =SE(C2>=30;"Alta";SE(C2>=20;"Média";"Baixa")).
</dados>

<estilo_visual>
No Claude Sheets, organize as objeções e calcule prioridade. Depois transforme em mapa mental no Claude Whiteboards. Tema central: Objeções e respostas comerciais. Use 7 ramos coloridos, cada um com ícone e sub-ramos: objeção, resposta, prova, próximo passo. Paleta: roxo #6B2BD9, rosa #FF3D7F, azul #2563EB, verde #10B981, amarelo #F59E0B, vermelho #DC2626, cinza #374151, fundo #FFFFFF. Tipografia: Inter. Centro em 28 px, ramos em 18 px, sub-ramos em 14 px. Ícone de etiqueta para preço; ícone de troca para concorrente; ícone de balão para WhatsApp; ícone de semente para lista pequena; ícone de chave inglesa para configuração; ícone de envelope para entregabilidade; ícone de diploma para área de membros. Espessura do ramo: alta prioridade grossa, média intermediária, baixa fina.
</estilo_visual>

<regras>
1. Comece no Claude Sheets, com fórmulas visíveis para revisão.
2. Use textos curtos dentro dos nós, com até 5 palavras.
3. Marque com [validar] toda suposição, principalmente provas de apoio.
4. Não inventar dado real da empresa.
5. Use dono por papel e nunca nome de pessoa.
6. Evite o erro comum de colocar respostas longas dentro do mapa; use palavras-chave e deixe detalhes em notas.
7. Cada objeção deve virar um ramo principal.
8. A espessura do ramo deve refletir a prioridade calculada.
9. Concorrentes podem aparecer como citados pelo público, sem comparação agressiva.
10. Preserve leadlovers em minúsculo no corpo do quadro.
</regras>

Formato de saída:
Entregue a aba Objecoes_Comercial com colunas, fórmulas e formatação condicional por prioridade. Depois gere no Claude Whiteboards um mapa mental radial com tema central, 7 ramos, ícones, sub-ramos e notas laterais para respostas completas. Exportar em Share > Export > PNG.

Critério de pronto:
- A planilha calcula prioridade e contagem por categoria.
- O mapa tem 7 ramos e 4 sub-ramos por ramo.
- Ramos de maior prioridade aparecem mais grossos.
- Respostas ficam curtas e úteis para treinamento.
- Donos aparecem por papel, sem nomes.
```

### Mapa mental, Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Lançamento de recurso da LeadIA

```text
Você monta, no Claude como artefato visual SVG ou no Claude Design, uma versão final de alta fidelidade do mapa mental do lançamento de um novo recurso da LeadIA da leadlovers para produto.
<contexto>
A leadlovers vai planejar o lançamento de um novo recurso da LeadIA ligado à Newsletter com IA.
Área responsável: produto, com apoio de conteúdo e SEO/GEO, marketing de aquisição, CS e suporte.
Data da versão final: 06/02/2027.
O recurso gera estrutura e texto inicial de e-mail de campanha como ponto de partida para edição humana.
</contexto>

<dados>
- números ilustrativos para treino.
- Tema central: Lançamento LeadIA Newsletter; dono: produto; data 06/02/2027.
- Ramo 1: Proposta de valor; sub-ramos: economia de tempo, ponto de partida, edição humana, campanha rápida; dono: produto; data 08/02/2027.
- Ramo 2: Público; sub-ramos: infoprodutor, agência, educador, consultor; dono: marketing de aquisição; data 09/02/2027.
- Ramo 3: Experiência; sub-ramos: briefing, tom, assunto, CTA; dono: produto; data 10/02/2027.
- Ramo 4: Conteúdo; sub-ramos: post, webinar, tutorial, e-mail; dono: conteúdo e SEO/GEO; data 11/02/2027.
- Ramo 5: Ativação; sub-ramos: checklist, modelo, demo, mensagem; dono: CS; data 12/02/2027.
- Ramo 6: Suporte; sub-ramos: dúvidas, limites, revisão, boas práticas; dono: suporte; data 13/02/2027.
- Ramo 7: Métricas; sub-ramos: adoção, edição, envio, resposta; dono: dados; data 16/02/2027.
- Suposição estratégica: recurso aumenta ativação no Essential [validar].
</dados>

<estilo_visual>
Crie SVG ou HTML com largura mínima de 2.400 px e proporção 16:9. Fundo #FFFFFF com grade muito suave #F3F4F6. Tema central em círculo grande com gradiente #6B2BD9 para #FF3D7F. Use 7 ramos coloridos com curvas suaves, ícone de linha em cada ramo e sub-ramos curtos em cápsulas. Paleta: roxo #6B2BD9, rosa #FF3D7F, azul #2563EB, verde #10B981, laranja #F59E0B, ciano #06B6D4, grafite #111827, cinza #6B7280. Tipografia: Inter, fallback Arial. Centro em 42 px, ramos em 26 px, sub-ramos em 18 px, notas em 15 px. Ícones: lâmpada para proposta; grupo para público; cursor para experiência; documento para conteúdo; foguete para ativação; headset para suporte; gráfico para métricas. A espessura dos ramos deve diminuir da raiz para as pontas. Garanta no texto e espaço em branco amplo.
</estilo_visual>

<regras>
1. Textos dentro dos nós devem ser curtos, com até 4 palavras.
2. Marque com [validar] toda suposição estratégica ou de impacto.
3. Não inventar dado real da empresa.
4. Use dono por papel e nunca nome de pessoa.
5. O visual deve ter aparência de apresentação final, sem notas de bastidor espalhadas.
6. Evite o erro comum de criar muitos níveis; use tema, ramos e sub-ramos apenas.
7. Agrupe datas e donos em microetiquetas junto ao ramo principal.
8. O SVG deve ter grupos nomeados para editar cada ramo.
9. Inclua uma legenda curta de cores e uma nota de revisão humana.
10. Preserve leadlovers em minúsculo no corpo do visual.
</regras>

Formato de saída:
Entregue um artefato SVG ou HTML pronto para apresentação, com mapa mental radial, legenda, rodapé com data e nota de números ilustrativos. Se usar Claude Design, monte a mesma composição e exporte PNG em alta resolução com largura mínima de 2.400 px.

Critério de pronto:
- Há 1 tema central e 7 ramos com ícones.
- Cada ramo tem 4 sub-ramos curtos.
- A espessura diminui da raiz para as pontas.
- Donos por papel e datas aparecem de forma discreta.
- O PNG final tem 2.400 px ou mais de largura.
```

## 18. Swimlane (raias)

### Swimlane (raias), Bloco 1 de 3, no Claude Whiteboards: Do lead ao cliente ativo

```text
Você monta, no Claude Whiteboards, um swimlane de passagem do lead do marketing para o comercial e depois para o CS da leadlovers para customer success (CS).
<contexto>
A leadlovers quer melhorar a passagem de leads qualificados até a ativação inicial.
Área responsável: customer success (CS), com apoio de marketing de aquisição e comercial.
Data de revisão do fluxo: 02/12/2026.
O foco é reduzir espera entre interesse, conversa comercial e início do uso da plataforma.
</contexto>

<dados>
- números ilustrativos para treino.
- Raia Marketing de aquisição: lead converte em landing page; volume 850; dono: marketing de aquisição; data 18/11/2026; SLA (tempo combinado de resposta): 2 h para qualificação.
- Raia Marketing de aquisição: aplica tag de origem e interesse; volume 780; dono: marketing de aquisição; data 18/11/2026; SLA: 4 h.
- Raia Comercial: recebe lead qualificado; volume 620; dono: comercial; data 19/11/2026; SLA: 1 h para primeiro contato.
- Raia Comercial: faz diagnóstico e registra necessidade; volume 410; dono: comercial; data 21/11/2026; SLA: 24 h.
- Raia Comercial: indica plano Starter ou Essential; volume 230; dono: comercial; data 24/11/2026; SLA: 24 h.
- Raia CS: recebe cliente novo; volume 96; dono: CS; data 28/11/2026; SLA: 4 h para boas-vindas.
- Raia CS: conduz checklist de ativação; volume 72; dono: CS; data 02/12/2026; SLA: 48 h.
- Gargalo destacado: comercial para CS demora 36 h em média [validar], acima do SLA de 4 h.
</dados>

<estilo_visual>
Use swimlane com raias horizontais por área: Marketing de aquisição, Comercial e CS. Passos em sequência da esquerda para a direita, com setas de passagem entre raias. Paleta: roxo #6B2BD9 para marketing, rosa #FF3D7F para gargalo, azul #2563EB para comercial, verde #10B981 para CS, cinza #374151 para texto, cinza claro #F3F4F6 para fundo das raias, branco #FFFFFF para cartões. Tipografia: Inter. Título em 28 px, nomes das raias em 18 px, passos em 16 px, SLA em 13 px. Ícones de linha: ícone de página para conversão; ícone de etiqueta para tag; ícone de telefone para contato; ícone de lupa para diagnóstico; ícone de plano para indicação; ícone de mão acenando para boas-vindas; ícone de checklist para ativação. Destaque o gargalo com borda rosa, relógio e etiqueta Fora do SLA [validar]. Mantenha e espaço claro entre raias.
</estilo_visual>

<regras>
1. Use textos curtos dentro dos cartões, com até 6 palavras.
2. Marque com [validar] toda suposição, inclusive causa do gargalo.
3. Não inventar dado real da empresa.
4. Use dono por papel e nunca nome de pessoa.
5. Cada passagem entre raias deve mostrar SLA (tempo combinado de resposta).
6. Evite o erro comum de desenhar setas sem origem e destino; toda seta deve conectar dois cartões.
7. A sequência deve seguir da esquerda para a direita.
8. O gargalo deve ficar visível sem esconder outros passos.
9. Inclua uma faixa inferior com ações de melhoria e responsáveis por papel.
10. Depois de montar, permita selecionar a passagem Comercial para CS e pedir revisão só nela.
</regras>

Formato de saída:
No Claude Whiteboards, entregue quadro com título, 3 raias horizontais, cartões de passos, setas com SLA, gargalo destacado, legenda de cores e faixa de ações. Exportar em Share > Export > PNG.

Critério de pronto:
- Há 3 raias e 7 passos.
- Todas as passagens entre áreas exibem SLA.
- O gargalo Comercial para CS está destacado.
- Donos aparecem por papel, sem nomes.
- A passagem com gargalo pode ser selecionada para revisão específica.
```

### Swimlane (raias), Bloco 2 de 3, a partir de dados no Claude Sheets ou no Claude Data: Resposta a incidente de entregabilidade

```text
Você monta, no Claude Data e depois no Claude Whiteboards, um swimlane de resposta a incidente de entregabilidade de e-mail da leadlovers para suporte.
<contexto>
A leadlovers quer simular a resposta a uma queda de entregabilidade em campanhas de e-mail.
Área responsável: suporte, com apoio de dados, produto, CS e conteúdo e SEO/GEO.
Data do incidente simulado: 19/01/2027.
O objetivo é alinhar quem detecta, quem investiga, quem comunica e quem orienta boas práticas.
</contexto>

<dados>
- números ilustrativos para treino.
- Fonte preparada no Claude Data: dataset treino_entregabilidade, tabela eventos_email_2027.
- SQL visível para gráfico de abertura por dia: SELECT data_envio, AVG(taxa_abertura) AS abertura_media FROM eventos_email_2027 WHERE data_envio BETWEEN '2027-01-10' AND '2027-01-19' GROUP BY data_envio ORDER BY data_envio;
- SQL visível para bounce (e-mail devolvido) por domínio: SELECT dominio, AVG(taxa_bounce) AS bounce_medio FROM eventos_email_2027 WHERE data_envio BETWEEN '2027-01-10' AND '2027-01-19' GROUP BY dominio ORDER BY bounce_medio DESC;
- Raia Dados: alerta de queda de abertura; volume 120 campanhas; dono: dados; data 19/01/2027; SLA: 30 min.
- Raia Suporte: triagem de tickets; volume 38 tickets; dono: suporte; data 19/01/2027; SLA: 1 h.
- Raia Produto: checa filas e logs; volume 12 filas; dono: produto; data 19/01/2027; SLA: 2 h.
- Raia CS: prioriza contas impactadas; volume 24 contas; dono: CS; data 20/01/2027; SLA: 4 h.
- Raia Conteúdo e SEO/GEO: publica orientação de boas práticas; volume 1 comunicado; dono: conteúdo e SEO/GEO; data 20/01/2027; SLA: 6 h.
- Gargalo: passagem de suporte para produto levou 5 h [validar], acima do SLA de 2 h.
</dados>

<estilo_visual>
No Claude Data, mostre os gráficos com SQL visível para revisão humana. Depois gere no Claude Whiteboards um swimlane horizontal com 5 raias: Dados, Suporte, Produto, CS, Conteúdo e SEO/GEO. Paleta: roxo #6B2BD9, rosa #FF3D7F para gargalo, azul #2563EB, verde #10B981, laranja #F59E0B, cinza #374151, fundo #F9FAFB, cartões #FFFFFF. Tipografia: Inter. Título em 30 px, raias em 18 px, passos em 15 px, SLA em 13 px. Ícones de linha: gráfico para alerta; headset para tickets; servidor para logs; estrela para prioridade; megafone para comunicado. Use setas entre raias com etiquetas de SLA. Destaque o gargalo com fundo rosa claro, borda #FF3D7F e marcador de relógio.
</estilo_visual>

<regras>
1. Comece no Claude Data e mantenha a SQL de cada gráfico visível.
2. Use textos curtos dentro dos cartões, com até 6 palavras.
3. Marque com [validar] toda suposição, inclusive causa da queda.
4. Não inventar dado real da empresa.
5. Use dono por papel e nunca nome de pessoa.
6. Cada passagem entre raias deve mostrar SLA (tempo combinado de resposta).
7. Evite o erro comum de misturar análise de dados e ação operacional no mesmo cartão.
8. Não use cliente identificável, domínio real sensível ou valor financeiro.
9. A raia de comunicação deve vir depois da investigação inicial.
10. Inclua nota: incidentes reais exigem validação técnica.
</regras>

Formato de saída:
Entregue no Claude Data dois gráficos com SQL visível: abertura por dia e bounce por domínio. Em seguida, entregue no Claude Whiteboards um swimlane com raias, passos, setas, SLAs, gargalo e ações corretivas. Exportar em Share > Export > PNG.

Critério de pronto:
- As duas consultas SQL aparecem legíveis.
- O swimlane tem 5 raias e fluxo da esquerda para a direita.
- Todas as passagens exibem SLA.
- O gargalo suporte para produto está destacado.
- Nenhum dado sensível ou nome de pessoa aparece.
```

### Swimlane (raias), Bloco 3 de 3, versão final de alta fidelidade em artefato visual ou Claude Design: Onboarding de agência parceira

```text
Você monta, no Claude como artefato visual HTML ou no Claude Design, uma versão final de alta fidelidade do swimlane de onboarding de uma agência parceira da leadlovers para parcerias/agências.
<contexto>
A leadlovers quer apresentar um fluxo claro de onboarding para novas agências parceiras.
Área responsável: parcerias/agências, com apoio de comercial, produto, suporte e CS.
Data da apresentação final: 03/03/2027.
O fluxo cobre habilitação, implantação multiconta [validar], treinamento e primeira ativação de clientes da agência.
</contexto>

<dados>
- números ilustrativos para treino.
- Raia Parcerias/agências: convite aceito; volume 18 agências; dono: parcerias/agências; data 16/02/2027; SLA: 24 h.
- Raia Comercial: alinhamento de perfil e carteira; volume 16 agências; dono: comercial; data 18/02/2027; SLA: 48 h.
- Raia Produto: habilita recursos de agência; volume 14 agências; dono: produto; data 22/02/2027; SLA: 72 h.
- Raia Suporte: orienta acesso, usuários e permissões; volume 14 agências; dono: suporte; data 24/02/2027; SLA: 24 h.
- Raia CS: treinamento de Máquina de Vendas; volume 12 agências; dono: CS; data 27/02/2027; SLA: 48 h.
- Raia Parcerias/agências: plano dos 3 primeiros clientes; volume 10 agências; dono: parcerias/agências; data 01/03/2027; SLA: 48 h.
- Raia CS: primeira conta de cliente ativa; volume 8 agências; dono: CS; data 03/03/2027; SLA: 72 h.
- Gargalo destacado: produto para suporte levou 96 h [validar], acima do SLA de 24 h.
- Ação sugerida: checklist único de recursos, acessos e permissões antes do handoff.
</dados>

<estilo_visual>
Crie HTML ou SVG com largura mínima de 2.400 px, proporção 16:9, pronto para PNG. Use swimlane horizontal com 5 raias: Parcerias/agências, Comercial, Produto, Suporte e CS. Fundo #FFFFFF, raias alternadas #F9FAFB e #F3F4F6. Paleta: roxo #6B2BD9, rosa #FF3D7F para gargalo, azul #2563EB, verde #10B981, laranja #F59E0B, grafite #111827, cinza #6B7280. Tipografia: Inter, fallback Arial. Título em 44 px, subtítulo em 22 px, raias em 22 px, cartões em 18 px, SLA em 15 px. Ícones de linha: aperto de mãos para convite; pasta para carteira; engrenagem para recursos; chave para acessos; quadro para treinamento; alvo para plano; foguete para primeira conta ativa. Use setas sólidas entre passos e setas curvas quando a raia se repetir. Destaque o gargalo com moldura rosa, sombra leve e etiqueta Acima do SLA [validar].
</estilo_visual>

<regras>
1. Textos dentro dos cartões devem ser curtos, com até 6 palavras.
2. Marque com [validar] toda suposição sobre multiconta, recursos e prazos.
3. Não inventar dado real da empresa.
4. Use dono por papel e nunca nome de pessoa.
5. Cada passagem entre raias deve mostrar SLA (tempo combinado de resposta).
6. Evite o erro comum de alinhar cartões fora da sequência temporal; use datas crescentes da esquerda para a direita.
7. Não use valor de contrato, comissão ou fechamento financeiro.
8. Inclua legenda de cores, nota de números ilustrativos e rodapé com data.
9. O HTML ou SVG deve manter grupos editáveis por raia.
10. Preserve leadlovers em minúsculo no corpo do visual.
</regras>

Formato de saída:
Entregue um artefato HTML ou SVG de alta fidelidade com swimlane, título, subtítulo, raias, cartões, setas, SLAs, gargalo, legenda e rodapé. Se usar Claude Design, exporte PNG em alta resolução com largura mínima de 2.400 px.

Critério de pronto:
- O visual tem 5 raias e 7 passos.
- Datas crescem da esquerda para a direita.
- Todas as passagens exibem SLA.
- O gargalo produto para suporte está destacado.
- O PNG final tem largura mínima de 2.400 px.
```
