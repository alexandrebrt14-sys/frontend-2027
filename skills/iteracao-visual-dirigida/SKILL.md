---
name: iteracao-visual-dirigida
description: Dirige um projeto visual inteiro por rodadas, do briefing com referências à coleção de imagens, ao 3D e ao portfólio, com o método do curso Astra Profundo e a lente exuberante do repositório frontend-2027. Cobre composição pela tarefa do visitante, amostra de tipografia e cor, fluxo visual em sete estados, celular, rubrica comparável, direção de arte, fotografia com prova de recorte, edição que preserva o aprovado, coleção reconhecível, entrega em Figma ou Canva, profundidade na rolagem, exploração 3D, jogo curto, filme e painel. Use quando o pedido for "melhorar o visual em rodadas", "direção de arte", "comparar duas versões", "fotografia para a página", "coleção de imagens", "parallax", "cena 3D", "portfólio" ou quando o agente ficar mudando tudo de uma vez.
---

# Iteração visual dirigida

## Briefing e rodadas

1. **Ordem do briefing** (`ORDEM_BRIEFING_ASTRA`): tarefa, conteúdo aprovado, formato, referências e critério de conclusão. As fontes de conteúdo e as de estilo são nomeadas em separado.
2. **Papel de cada referência** (`referenceRoles`):
   - cada referência empresta uma dimensão, como as margens de uma página de museu, a luz de uma fotografia ou a escala do título de um cartaz;
   - cada referência diz o que permanece próprio do projeto;
   - quando duas referências disputam a mesma dimensão, o conflito se resolve por dimensão.
3. **Rodada de uma variável** (`iterationRound`):
   - o ciclo é observar, propor, preservar e comparar;
   - a hipótese tem três partes: observação, efeito e mudança;
   - a rodada traz a lista do que fica preservado;
   - a comparação usa a mesma tela e o mesmo conteúdo;
   - a ideia nova vira a próxima rodada.
4. **Nota de continuidade** (`NOTA_CONTINUIDADE`): resultado atual, decisão e motivo, materiais de referência, evidência e próxima entrega. Cada item recebe um rótulo: aprovado, referência ou exploração.

## Interface

- **Composição:** a página segue compreender, imaginar, comparar e escolher, e cada região acrescenta uma informação nova. A distância entre título e descrição é menor que a distância até a agenda.
- **Tipografia e cor** (`FUNCOES_TIPO_COR`, `AMOSTRA_TIPOGRAFIA`):
  - seis funções: título, corpo, apoio, ação, superfície e estado;
  - a amostra mostra título curto e longo, corpo com acentos, rótulos, horários, botão e confirmação;
  - a cor de ação fica só nos controles principais.
- **Fluxo em sete estados** (`ESTADOS_FLUXO`): início, seleção, preenchimento, envio, correção, sem horários e conclusão. O rótulo do botão muda por etapa, e a confirmação repete os dados escolhidos.
- **Celular** (`reviewWidths`):
  - três larguras, com quebras escolhidas pelo conteúdo;
  - nome, horário e ação formam uma unidade que não se separa;
  - o teste usa o título mais longo e o texto ampliado.
- **Rubrica** (`compareVersions`): clareza, escolha, coerência, conclusão e adaptação. Os critérios são definidos antes da preferência, e as duas versões são comparadas com o mesmo briefing e o mesmo conteúdo.

## Imagem

- **Direção de arte** (`DECISOES_DIRECAO`, `SITUACOES_TESTE`): três decisões (atmosfera e materialidade, sequência de conteúdo e papel da interação). A direção é testada em abertura, texto longo, agenda e confirmação, e não só na capa.
- **Fotografia** (`ELEMENTOS_FOTO`, `cropProof`):
  - cinco elementos: sujeito, ambiente, luz, material e enquadramento;
  - o assunto fica de um lado e uma área calma do outro;
  - o título entra depois, como camada editável;
  - o original é horizontal, com recortes provados em pelo menos 3 proporções.
- **Edição** (`PASSOS_EDICAO`): base, mudança, preservação e comparação, com uma mudança por vez.
- **Coleção** (`COLECAO`, `collectionCheck`):
  - quatro constantes: luz, material, paleta e composição;
  - quatro variáveis: posição da luz, objeto, proporção de cor, e distância e corte;
  - a divergência é corrigida só na dimensão que divergiu.
- **Entrega em Figma ou Canva:** título, data, ação e imagem em camadas separadas e nomeadas, com auto layout, estilos e componentes. O teste é trocar uma data, substituir a imagem e comparar a exportação com o arquivo.

## Movimento, 3D e painel

- **Painel de ação** (`actionPanelMotion`): os estados são abrir, escolher e confirmar. Na versão exuberante, 280 a 420 ms com mola e cascata de 40 a 60 ms, animando só `transform` e `opacity`.
- **Profundidade na rolagem** (`CAMADAS_PROFUNDIDADE`, `parallaxCss`): cinco camadas, com velocidades de 0,2, 0,5, 1,0, 1,3 e 1,6 da rolagem. A folha de contato registra 0%, 25%, 50%, 75% e 100% da rolagem.
- **3D pela pergunta** (`explore3d`):
  - aparência vira imagem;
  - frente e verso vira sequência de vistas;
  - "como o espaço muda" vira cena interativa, com câmera a 1,6 m de altura;
  - "como alterar" vira modelo editável.

  A capa renderizada usa a mesma câmera e a mesma luz da versão interativa.
- **Jogo curto:** câmera fixa e 3 pontos de luz. Os quatro momentos são explorar, ativar, completar e continuar.
- **Filme de 30 s:** plano aberto, médio e detalhe, com uma regra de continuidade (cor e tipografia).
- **Painel** (`occupancy`): a ocupação é reservados sobre capacidade, com os valores de origem visíveis (30/40). Barras para comparar e estado vazio no filtro.
- **Esteira:** cada original gera 6 derivados. A revisão faz três passadas: substância, estrutura e linguagem.

## Lente exuberante

- **Referências:** fortes, emprestando a escala do título de um cartaz e a luz de uma fotografia autoral.
- **Imagem e interface:** coleção com paleta saturada constante, profundidade em cinco camadas e painel de ação com mola.
- **3D e portfólio:** a capa renderizada vem com a mesma luz da cena interativa. As 5 entregas formam um percurso único: vídeo, landing, galeria, agenda e proposta.

## Apoio

- `orientacoes/23-astra-composicao-tipografia-e-interface.md`
- `orientacoes/24-astra-direcao-de-arte-imagem-e-colecao.md`
- `orientacoes/25-astra-movimento-3d-jogo-video-e-painel.md`
