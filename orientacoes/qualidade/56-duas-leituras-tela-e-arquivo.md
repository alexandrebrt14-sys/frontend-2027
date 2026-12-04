# Duas leituras por página: a tela para gente, o arquivo para agentes

Fonte: pesquisa documental do próprio repositório (guias 43 e 49), regra do proprietário de 03/12/2026 e o caso medido no mesmo dia em brasilgeo.ai/cmoservice/ (PR 1248 do brasilgeo-worker). Os limites abaixo são heurísticas locais, tiradas das referências de produto do guia 43 e desse caso; servem para investigar e nunca para reprovar uma entrega.

A regra, nas palavras de quem pediu: "Queremos facilitar ao máximo a vida do usuário. Backend e arquivos json markdown para robôs e agentes IA lerem podem ser amplos, longos, robustos e sofisticados. Mas os acessos aos visitantes, alunos e gestores deve mostrar telas fáceis de entender, boas de navegar, com baixo atrito em UX."

## O que muda no trabalho

Toda página, portal ou painel passa a ter duas leituras, feitas da mesma fonte.

| Leitura | Para quem | Forma | Tamanho |
|---|---|---|---|
| Tela | visitante, aluno, gestor | HTML, com uma ideia por seção | curta: de 5 a 15 seções |
| Arquivo | agente de IA e quem integra | um par `.md` e `.json` ao lado da página | o que o conteúdo pedir |

A tela responde a quem chega. O arquivo guarda tudo o que a tela resumiu. Quando a página cresce por acréscimo, o detalhe novo vai primeiro para o arquivo, e a tela só ganha seção quando ela diz algo que a anterior não disse.

## A tela, em cinco conferências

1. **A primeira tela diz o que é, para quem e o que fazer.** Título com a promessa em até 12 palavras, uma frase de apoio que conta como funciona, uma ação cheia, uma em contorno e um link. Três botões com o mesmo peso disputam entre si.
2. **Cada seção acrescenta uma coisa.** Escreva uma linha por seção com o que ela traz de novo em relação à anterior. A seção sem resposta sai da tela.
3. **O detalhe de parte do público fica atrás de um clique.** Aba, dobra ou lista com "mostrar todas". O texto continua no HTML servido, mesmo fechado: o script só esconde e filtra.
4. **A navegação cabe no polegar.** De cinco a sete links no topo; no celular, barra inferior com três a cinco atalhos, e a ação principal na faixa de baixo.
5. **O que saiu continua alcançável.** O retrato antigo vai inteiro para uma subpágina com a data no título, e a âncora antiga redireciona para lá. Nada único se apaga: muda de lugar.

Página que empilha uma seção datada a cada rodada obriga o leitor a atravessar os retratos antigos para achar o de hoje. A rodada nova troca o retrato da tela e leva o anterior para a subpágina ou para o arquivo.

## O arquivo, em quatro conferências

1. **Um par na pasta da página.** `<pasta>/<nome>.md` e `<pasta>/<nome>.json`, com o nome pelo assunto (`motor`, `agentes`). O Markdown segue a ordem em que um agente precisa ler; o JSON traz os mesmos dados em campos.
2. **A mesma fonte da tela.** O gerador que escreve as regiões da página escreve os dois arquivos, e o modo de conferência do CI reprova divergência. Texto escrito à mão que cita número fica fora desse alcance: confira à parte.
3. **Revisão, data e caminho de volta.** Os dois arquivos carregam a mesma revisão por conteúdo (um `sha256` curto basta), a data da leitura da fonte e o endereço da página. O agente compara a revisão e sabe se precisa reler.
4. **O agente acha o que está listado ou citado.** `<link rel="alternate" type="text/markdown">` e `type="application/json"` no `<head>`, mais um link visível na própria página. Descoberta automática de arquivo ainda depende do cliente; ter o arquivo não faz um assistente citar a página.

O fato que identifica a oferta (o que é, para quem, como começar) fica nos dois lugares: no texto visível do HTML e no arquivo. O arquivo recebe o detalhe de consulta, nunca o único exemplar do essencial.

## Cuidados que apareceram no caso

- **Exemplo com número fictício.** Camada automática que extrai "números da página" para agentes pode publicar o número do exemplo como dado. Marque o exemplo sem negrito e sem classe de indicador, e leia o bloco gerado antes de publicar.
- **Conteúdo de repositório privado.** O arquivo só publica o que as rotas públicas servem e o resumo que a tela já mostrava.
- **Legenda em região gerada.** Camada que põe atributo num elemento que o gerador reescreve faz as duas brigarem na conferência. Legenda vai em elemento escrito à mão.
- **Altura que pula.** Conversa de demonstração, lista que cresce e botão que aparece depois do script deslocam o layout. Reserve a altura antes.

## Medir

`node src/cli.mjs duas-leituras <arquivo.html|url>` lê o HTML servido, sem navegador, e devolve as medidas e os avisos de cada lado (`twoReadingsAudit`). Com `--antes <arquivo.html>`, compara as duas versões (`compareTwoReadings`) e diz se a profundidade foi guardada ou só cortada.

| Medida | Aviso acima de | No caso de 03/12, antes e depois |
|---|---|---|
| Seções de topo | 15 | 18 e 9 |
| Títulos por seção | 6 | 6 e 3,3 |
| HTML servido | 200 KB | 236 KB e 83 KB |
| Links do menu | 7 | 6 e 5 |
| Ações na primeira tela | 3 | 3 e 2 |
| Palavras do título | 12 | 6 e 8 |

O mesmo caso, medido no Chromium com `diagnosticar`: altura de 28.412 para 8.355 px em 1440 px e de 48.434 para 13.287 px em 390 px; títulos de 108 para 30; folhas de estilo de 3 para 1.

Conte o título dentro de bloco recolhido: busca interna e leitor de tela passam por ele. Um número baixo de seções com centenas de títulos recolhidos continua sendo uma página longa.

## Quando não aplicar

Painel denso de operação, tabela de consulta e documento de referência têm a densidade como função (guia 49). Neles a regra vale para a entrada: a primeira tela diz o que fechou, o que falta e a próxima data, e o histórico fica recolhido.
