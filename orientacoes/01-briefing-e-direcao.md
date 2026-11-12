# Briefing e direção do agente: do pedido de tela ao critério de aceite

Fonte: curso Frontends com Vibecoding, capítulos 1 a 4 (revisão de 26/10/2026).

## Essência

Toda tela publicada tem três camadas: a tela pronta que o visitante vê, o que se mantém depois de publicar e o que a empresa assume ao publicar. Um agente de IA (o programa que escreve o código do pedido) devolve a média de tudo o que já viu quando o pedido não nomeia assunto, público e tarefa. O antídoto é um briefing em sete partes, enriquecido com repertório da marca: referências de fora do algoritmo, eixos visuais fixos e uma frase de assinatura. O teste do sósia confere de quem é a tela: sem logotipo, a pessoa de fora precisa acertar o ramo. A direção do agente usa âncora (captura de referência), lista de escolhas antes do código, print na entrega e um critério de aceite de sim ou não que o próprio agente executa abrindo a página num navegador.

Para esta biblioteca, a meta visual é exuberante: cor saturada, escala tipográfica grande, contraste dramático de tamanho, profundidade, movimento com assinatura e painéis densos. O briefing existe para fixar essa ambição por escrito, de modo que o agente não a dilua na média.

## Regras de construção

### Três camadas e custo de manter (cap. 1)

1. Leia toda tela em três camadas: tela pronta (o que aparece), o que se mantém (componentes, bibliotecas, atualizações) e o que a empresa assume (dados, licenças, números exibidos). Cada peça instalada resolve a camada 1 e entra nas camadas 2 e 3 no mesmo minuto.
2. Decomponha a página em poucas partes repetidas e peça cada uma uma vez só. Uma loja tem cinco: cabeçalho (logo, busca, carrinho), faixa de destaque, grade de produtos feita do cartão repetido, rodapé. Desenhe o componente uma vez e repita dezenas de vezes com dados diferentes.
3. Cor, tipografia e espaçamento da marca vivem como token (valor guardado com nome, como a etiqueta na lata de tinta). Cor copiada em 30 arquivos vira 30 edições na troca; esse número é o custo da próxima troca de identidade. Meta: cada valor visual em um único arquivo de tokens.
4. Crie o projeto com TypeScript ligado e o arquivo de tokens antes da primeira tela.
5. Rode uma checagem de dependências por mês. Peça a lista de bibliotecas atrasadas há mais de seis meses, com data marcada para revisá-la.
6. Todo número exibido passa pela regra dos dois cliques: quem lê descobre a origem em dois cliques. Ela pede quatro coisas: fonte, definição, frescor (data de atualização) e responsável. Contador escrito direto no código reprova em três dos quatro. Quando não há ligação viva com a fonte, escreva embaixo do número a data e a origem.
7. Painel exuberante e denso continua obedecendo à regra: muitos números por tela, cada um com fonte, meta e baseline (valor de partida de comparação). Painel de 40 indicadores sem decisão é o anti-padrão; painel de 40 indicadores com origem, comparação e ação é o alvo.
8. Cinco atalhos que cobram depois, com o sinal visível de cada um:
   - Cor da marca escrita em cada tela: azul diferente em cada página.
   - Pular os estados vazio, carregando e erro: tela branca no primeiro erro.
   - Instalar biblioteca sem olhar peso e licença: primeiro texto demora a aparecer.
   - Deixar o acabamento de interação e movimento para o fim: refazer todas as telas prontas.
   - Número de vitrine escrito direto no código: número velho anunciado como atual.

### Briefing em sete partes (cap. 2)

9. O briefing tem exatamente 7 partes, nesta ordem: (1) objetivo, (2) público, (3) tokens, (4) layout, (5) estados, (6) ousadia, (7) dados de exemplo. Cada parte fecha um buraco onde o agente inventaria sozinho. A parte 6 nomeia o movimento ousado que a tela assume.
10. O objetivo nomeia três coisas: assunto da tela, público que a usa e tarefa principal. Se o pedido não traz as três, o agente propõe e confirma antes de desenhar.
11. A parte 5, estados, é a mais esquecida. São 4 estados: vazio, carregando, erro e sucesso. Escreva o texto exato de cada um. Teste: diga em voz alta o que a tela mostra quando não há horário livre; se a frase não sai, o estado não existe no briefing.
12. Divida os eixos visuais em dois grupos. Fixos (cor da marca, fonte do logotipo, fundo): o agente segue à risca, e as palavras do briefing vencem a opinião dele. Livres (tipo de letra do corpo, ritmo das seções, ilustração): cada um vem com uma restrição escrita, porque sem ela o agente escolhe o padrão genérico.
13. Proíba os cinco padrões genéricos pelo nome (pedir "não pareça feito por IA" não dá critério de recusa):
    - Fundo creme, título em serifa e detalhe cor de argila.
    - Fundo quase preto com um único verde ácido ou vermelho.
    - Colunas densas de jornal, linhas finas e canto reto.
    - Tudo em cartões iguais, mesmo raio e mesma sombra cinza.
    - Rótulo em caixa alta sobre cada título, ponto no meio e seta no botão.
14. Adaptação exuberante: a proibição vale para o genérico, e a ambição fica explícita. Escreva no eixo livre o que se quer: paleta saturada de 2 a 3 cores fortes, título em escala grande (por exemplo clamp(3rem, 9vw, 8rem)), camadas com sombra e profundidade, uma animação de assinatura por página.
15. Origem do visual: nomeie os materiais do assunto (caderno pautado, giz, mapa-múndi na parede; maca, faixa elástica, toalha branca) e mande cor, textura e ilustração saírem deles em vez de ícones de catálogo.
16. O texto do briefing cabe em 10 linhas antes de colar na conversa. Confira esse tamanho.
17. Critério de sucesso com número: por exemplo, reserva em 3 toques, 4 estados existem, título principal com no mínimo 8 vezes o tamanho do texto de apoio. Critério de aceite é a frase que diz antes de começar o que conta como entrega boa; "bonito e moderno" é gosto, não critério.

### Repertório da marca e teste do sósia (cap. 3)

18. Acrescente 3 linhas ao briefing: (a) de 3 a 5 referências de fora do algoritmo (livro, filme, prédio da esquina, embalagem antiga, letreiro, balcão); (b) os eixos fixos da marca; (c) a frase de assinatura, "o que só poderia ser nosso".
19. A ferramenta amplia o que recebe. Sem repertório volta a média; com repertório volta uma versão maior da marca. O prompt carrega o repertório.
20. Referência que serve é a que nenhum concorrente consegue copiar: foto do balcão, xícara esmaltada, letreiro pintado à mão. A cor do objeto vira o destaque; a letra do letreiro vira o título.
21. Teste do sósia: esconda logotipo e nome, mostre a página a alguém de fora do ramo, pergunte de quem é e anote a resposta literal. Versão textual: 3 parágrafos do site, sem nome. Resposta "alguma empresa de tecnologia" significa peça da ferramenta; acertar o ramo e chegar perto do nome significa peça da marca. Só aprove quando a resposta acertar o ramo; do contrário, gere de novo e repita.
22. Origem da média, para entender por que o teste existe: o índigo comum em botão gerado vem do Tailwind (kit de estilos), e o shadcn/ui (coleção de componentes sobre o Tailwind) é a biblioteca padrão de vários geradores. A preferência chega pela cadeia de ferramentas, ninguém a declarou. Um estudo da Universidade de Washington testou 6 plataformas de vibe coding (construir telas por conversa com o agente) e todas reproduziram as convenções do treino.
23. Ciclo de saturação visual, e a ação por estágio:
    - Surpresa: aplique o teste do sósia antes de aprovar.
    - Comum: leve ao briefing 3 referências de fora do algoritmo e os eixos fixos.
    - Previsível: troque a foto genérica pela foto do lugar e reescreva a frase de assinatura.
    - Repulsa: refaça a partir do repertório, com a IA só na geração.
    Quanto mais cedo o teste entra, menos estágios o site percorre.
24. Divisão de trabalho: referências de fora do algoritmo (humano), geração (IA), acabamento (mão humana).
25. Meta final de identidade: alguém olha a peça sem logotipo e pensa "isso só poderia ser dessa marca".

### Dirigir o prompt e avaliar a entrega (cap. 4)

26. Anexe uma âncora: captura de referência com 4 linhas ao lado: o dado que muda, o estado que falta, a cor certa e o que ignorar (barra do navegador, cursor, sombra de janela). A captura mostra arranjo e nunca as regras. Sem a linha "ignore", o agente copia sombra, cursor e barra.
27. Estado que a captura não mostra (sem estoque, vazio, erro) é nomeado à parte no pedido.
28. Antes do código, peça a lista de escolhas: paleta, tipo de letra, arranjo e o motivo de cada uma. O agente compara com o briefing, troca toda escolha que faria para qualquer página parecida e diz o que trocou. É o ponto de veto barato: cor errada custa 1 linha de resposta, a mesma cor em 20 arquivos custa uma tarde.
29. Exija print da aplicação renderizada. Matriz de captura: 2 larguras (celular e computador) x 2 temas (claro e escuro) = 4 combinações, com a largura e a versão avaliada registradas. Se o agente não abre a aplicação, a revisão visual fica pendente.
30. Um ajuste por vez, em ordem: tela estreita, depois estado, depois densidade. Pedidos juntos voltam em bloco difícil de conferir. Cada resposta negativa vira um pedido de 1 linha sobre o ponto exato.
31. Lista de conferência na ordem: os 4 estados (mensagem própria em cada um, sem tela branca), fidelidade à âncora e ao briefing (nenhum eixo fixo trocado, nenhum padrão genérico nos livres), teclado e leitura mínima, print nos dois temas e um motivo por escolha. Falta de print ou de lista de motivos devolve a entrega. Libere a publicação só com todas as respostas positivas.
32. Com ferramenta de navegador (permissão para o modelo abrir a própria página), o pedido descreve resultado observável, não implementação: "o horário aparece em 3 toques no celular", não "use useState".
33. Três instruções movem mais o resultado: (a) viés para a ação (executar até o objetivo sem pedir confirmação em passo reversível); (b) definição de pronto numa frase de sim ou não; (c) fronteira de autonomia (o que o agente faz sozinho, o que pede aprovação, o que nunca faz sem você).
34. Arquivo de instrução longo vira peso. Receita rígida passo a passo e lembretes do tipo "seja cuidadoso e teste tudo de novo" geram trabalho redundante (relato de 04/09/2026 de quem trabalha na ferramenta de desenvolvimento da OpenAI). Sinal de briefing envelhecido: o agente pede permissão para corrigir erro de digitação. Conserto: apague a linha.
35. Fica com o humano o que não tem medição pública: leitura da paleta nos dois temas, tela estreita e fidelidade ao que existe de verdade (imóvel, produto, equipamento). O modelo preenche lacuna com o plausível, e plausível às vezes é falso. Cada item vira pergunta de sim ou não.
36. Segurança em tela: um levantamento mostrou código com falha conhecida em 45% dos casos; a falha mais comum é texto do visitante exibido sem limpeza. Linha fixa em todo pedido: todo texto que vem do visitante entra na página como texto, nunca como código.
37. Esforço de raciocínio (o ajuste que manda o modelo pensar mais): em formulário, acesso e listagem comece em baixo ou médio, porque o máximo gerou rótulos repetidos e comandos duplicados. Guarde o esforço alto para a tela em que a aparência decide a venda, e compare as duas saídas antes de aprovar.
38. Teste de aceite de exemplo, 4 linhas: horário aparece em 3 toques no celular; formulário envia só com o teclado; a paleta se lê bem nos dois temas; telefone exibido confere com o cadastro.

## Stack e bibliotecas

Os capítulos 1 a 4 tratam de método. As ferramentas citadas servem ao briefing e à revisão.

| Pacote ou ferramenta | Versão e data citadas | Para que serve | Quando usar |
|---|---|---|---|
| skill `frontend-design` (anthropics/skills) | commit 41bbe19, 03/09/2026 | Roteiro de projeto visual que o agente lê: propõe assunto, público e tarefa, compara o plano com o briefing, recomenda inspecionar a tela renderizada | Em todo pedido de tela nova no Claude Code |
| Tailwind CSS | linha 4 (blog da v4.0 de 22/01/2025) | Kit de estilos de onde vem o índigo padrão; tokens em CSS | Como alvo dos tokens, com paleta própria no lugar da padrão |
| shadcn/ui | citado como biblioteca padrão dos geradores | Coleção de componentes sobre o Tailwind | Reaproveitar, trocando tokens e repertório para sair da média |
| npm ls --all, npm audit | comandos | Árvore completa de dependências e falhas conhecidas | Mensalmente e antes de aceitar pacote sugerido |
| Ferramenta de navegador (MCP de browser) | n/a | Agente abre a página, percorre caminhos, compara com a referência | Em todo ciclo de aceite |
| Ferramenta de inspeção do navegador (F12) | n/a | Conferir estados, paleta nos dois temas, teclado | Revisão humana dos 4 itens |
| TypeScript | ligado desde a criação do projeto | Pega o erro antes do site subir | Sempre |

## Receitas

Briefing completo em sete partes mais repertório (exemplo do curso, adaptado para o alvo exuberante). Contexto: cole no início da conversa com o agente.

```text
BRIEFING DE INTERFACE: página de matrícula da Escola de Idiomas Aurora

1. Objetivo: a família reserva uma aula experimental em até 3 toques, no celular.
2. Assunto, público e tarefa: escola de idiomas de bairro; pais de crianças de [6 a 12] anos, lendo à noite no celular; tarefa única: escolher idioma, turma e horário e confirmar.
3. Eixos fixos (siga à risca): verde da marca [#1f6f4a], fundo claro, fonte do logotipo [nome da fonte].
4. Eixos livres, com restrição: tipo de letra do corpo, ritmo das seções e ilustração. Proibido: fundo creme com título em serifa e detalhe terracota; fundo quase preto com verde ácido; cartões iguais com a mesma sombra; rótulo em caixa alta acima dos títulos; seta no texto do botão.
5. De onde vem o visual: [caderno pautado, giz, mapa-múndi na parede]; cor, textura e ilustração saem desses materiais, em vez de ícones genéricos.
6. Layout: uma coluna no celular; seletor de idioma, lista de turmas e botão de confirmar fixo no rodapé, acima da barra de gestos.
7. Estados: sem turma aberta ("Nenhuma turma aberta para [idioma]. Deixe seu telefone e avisamos."), carregando, erro de conexão e reserva confirmada.
8. Ousadia: botão de confirmar com mola e brilho que acompanha o dedo, lista de turmas entrando em sequência.
9. Dados de exemplo: idiomas [Inglês, Espanhol, Francês]; turmas às terças, 18h, e aos sábados, 9h; responsável "Marina Costa".
10. Critério de sucesso: a reserva sai em 3 toques e os 4 estados existem.

Antes de escrever código, liste as escolhas de cor, tipo de letra e arranjo com o motivo de cada uma. Se alguma for a que você faria para qualquer escola, troque e diga o que trocou.
```

Âncora com captura (exemplo do curso). Contexto: reconstruir tela a partir de print; troque a lista de cores pela do projeto.

```text
[imagem anexada: screenshot da tela de listagem de pedidos]

OBJETIVO: Reconstrua FIELMENTE a tabela de pedidos da imagem anexa como um componente React 19 + TypeScript + Tailwind v4. Reproduza layout, espaçamento, hierarquia tipográfica e o selo de status colorido.

O QUE É DADO (vira prop, não hardcode): número do pedido, cliente, valor, data e status. Os textos da imagem são exemplo.

TOKENS (NÃO INVENTE CORES): use exatamente estes:
-- superfície #ffffff, texto principal #0f172a, texto secundário #475569
-- status: pago = oklch(0.65 0.15 150), pendente = oklch(0.75 0.15 80), cancelado #64748b
Se alguma cor da imagem não casar com a lista, use a mais próxima e me avise; não crie hex novo.

ESTADOS (a imagem não mostra): hover com leve realce; foco de teclado visível na linha; vazio ("Nenhum pedido ainda") e carregando (skeleton de 5 linhas).

IGNORE na captura: a barra do navegador, o cursor e qualquer sombra de janela do sistema.
```

Correção de defeito por largura. Contexto: a frase "SÓ isso" limita o alcance.

```text
[imagem anexada: print do card de produto no mobile (390px), com o preço vazando para fora da borda direita]

O bug está na imagem: no mobile (390px) o preço vaza para fora da borda direita do card.
Corrija SÓ isso, sem mexer no layout do desktop. Provável causa: falta de min-w-0 / truncamento
no container do texto, ou largura fixa onde deveria ser flexível.
Depois, AUDITE no browser via MCP em 390px e me confirme que o conteúdo cabe nos dois temas.
```

Implementação a partir do Figma. Contexto: ponte Figma Dev Mode conectada, quadro selecionado.

```text
Implemente o frame selecionado como componente React + Tailwind v4.
USE OS METADADOS DO MCP, NÃO ESTIME:
-- Cores: gere a partir das VARIÁVEIS do Figma (--color-surface, --color-brand-600). Sem hex chutado.
-- Espaçamento e tamanhos: medidas exatas do Auto Layout (gap, padding).
-- Tipografia: estilos de texto nomeados (família, peso, tamanho, altura de linha).
-- Se houver mapeamento Code Connect para um componente nosso, REUTILIZE-O.
O QUE O FIGMA NÃO DEFINE, eu defino: hover, foco, carregando, responsivo abaixo de 640px e os textos (props).
```

Linha fixa de segurança para todo pedido.

```text
Todo texto que vem do visitante entra na página como texto, nunca como código (sem innerHTML, sem HTML sem limpeza).
```

Aceite que o agente executa sozinho.

```text
PRONTO quando, abrindo a página no navegador, todas estas respostas forem sim:
1. O resultado principal aparece em 3 toques no celular (390 px)?
2. Os 4 estados (vazio, carregando, erro, sucesso) têm texto próprio?
3. Print entregue em 390 px e 1440 px, tema claro e escuro (4 capturas)?
4. Cada escolha de cor, fonte e arranjo tem um motivo em uma linha?
Autonomia: faça sozinho tudo que é reversível; peça aprovação antes de instalar pacote novo; nunca publique sem mim.
```

## Prompts prontos

Prompt 1, briefing a partir de repertório. Contexto: transforma ideia vaga em briefing de 7 partes com ambição visual.

```text
Você é diretor de arte e engenheiro de frontend. Quero uma tela exuberante: paleta saturada de 2 a 3 cores fortes, título em escala gigante com contraste dramático contra o texto de apoio, camadas com profundidade (sombra e sobreposição), uma animação de assinatura e, quando for painel, muitos números por tela.
Antes de qualquer código, escreva o briefing em 7 partes (objetivo, público, tokens, layout, estados, ousadia (o movimento ousado que a tela assume), dados de exemplo) para: [ASSUNTO].
Regras: nomeie assunto, público e tarefa; separe eixos fixos dos livres; proíba pelo nome os 5 padrões genéricos (fundo creme com serifa e terracota; quase preto com verde ácido; colunas de jornal; cartões idênticos com mesma sombra; rótulo em caixa alta com seta no botão); escreva o texto exato dos 4 estados; derive cor, textura e ilustração destes materiais de referência: [3 a 5 REFERÊNCIAS DO RAMO]; feche com a frase "o que só poderia ser nosso": [FRASE]. Máximo de 10 linhas por parte.
Devolva também a lista de escolhas (paleta, fonte, arranjo, motivo de cada) e troque toda escolha que serviria para qualquer marca.
```

Prompt 2, entrega com ciclo de aceite. Contexto: agente com navegador e Playwright.

```text
Construa a tela do briefing abaixo e só devolva depois de abrir a aplicação no navegador e testar 390 px e 1440 px, tema claro e escuro.
Entregue: (1) a lista de escolhas com motivo antes do código; (2) 4 prints; (3) a autocrítica em uma frase sobre o que ainda parece genérico e o que você trocou.
Tom visual: ousado, saturado, escala tipográfica grande, profundidade, movimento de assinatura em transform e opacity, sem enfeite sem função.
Limites: texto do visitante entra como texto; sem pacote novo sem pedir; um ajuste por vez nas correções.
BRIEFING: [COLE]
```

Prompt 3, teste do sósia automatizado. Contexto: julgamento cego antes de aprovar.

```text
Receba 3 parágrafos do site sem nome e a captura sem logotipo. Responda como alguém de fora do ramo: de qual tipo de empresa é? Qual o nome provável? Que ferramenta parece ter feito? Em seguida liste o que na tela denuncia a ferramenta (cor, fonte, cartão, rótulo) e proponha 5 trocas extraídas do repertório da marca: [REFERÊNCIAS]. Aprove só se o ramo for acertado.
```

## Anti-padrões

- Pedir "bonito e moderno": o agente devolve a média.
- Briefing sem estados: a tela só existe no caso feliz, e erro vira tela branca.
- Cor da marca copiada em dezenas de arquivos em vez de token.
- Cinco padrões genéricos: fundo creme com serifa e terracota; quase preto com verde ácido; colunas de jornal; cartões idênticos; rótulo em caixa alta com seta.
- Pedir "não pareça feito por IA" sem nomear o padrão.
- Captura de referência sem a linha do que ignorar (copia barra do navegador, sombra e cursor).
- Vários ajustes num pedido só.
- Receita passo a passo rígida e lembrete de cuidado no arquivo de instrução; agente que pede permissão para corrigir erro de digitação.
- Esforço máximo em formulário simples (mais raciocínio vira mais elemento).
- Foto de banco de imagem e azul qualquer no lugar do material do ramo.
- Número exibido sem fonte, definição, frescor e responsável; painel com 40 indicadores sem decisão.
- Texto do visitante renderizado como HTML.
- Aprovar sem print nos dois temas.

## Referências

- https://github.com/anthropics/skills/blob/41bbe19/skills/frontend-design/SKILL.md
- Caio Camargo, "A IA está democratizando o design. Especialmente o design ruim", LinkedIn, 7 de setembro de 2026
- Creative Bloq, "Everything looks the same. Now what?", 6 de junho de 2026
- Universidade de Washington, "Interrogating Design Homogenization in Web Vibe Coding", março de 2026
- Tailwind Labs, blog da v4.0 (22 de janeiro de 2025) e documentação de cores
- Doshi e Hauser, Science Advances, julho de 2024
- Padmakumar e He, "Does Writing With Language Models Reduce Content Diversity?", ICLR, 2024
- Shumailov e coautores, "AI models collapse when trained on recursively generated data", Nature, julho de 2024
- Veracode, GenAI Code Security Report, julho de 2025
- HTTP Archive, crawl mensal e tabelas públicas no BigQuery
