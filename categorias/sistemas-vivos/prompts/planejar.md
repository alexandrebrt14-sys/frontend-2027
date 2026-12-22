# Planejar: Sistemas vivos em escala

Pedido:

{{brief}}

O formato encomendado é {{formato}}. Para a cronologia de execução em JSON, liste a pergunta que inicia o trabalho, o agente e a entrega de cada etapa, as dependências e os intervalos de cada tentativa. Indique quais frentes podem começar juntas e o que a junção espera. Use os horários da fonte quando houver registro e identifique cenários ilustrativos. Esse plano já alimenta o reprodutor `fluxo-agentico`.

Escolha o circuito quando a pergunta for sobre a sequência de entregas, a órbita quando uma etapa concentrar as conexões e a cronologia quando o leitor precisar comparar durações. Use `auto` se a composição puder ser decidida pela estrutura do fluxo.

Para a demonstração da frota, siga os itens abaixo.

Antes de qualquer código, escreva um plano curto em tópicos com:

1. A pergunta que a demonstração responde em dez segundos e quem vai assistir.
2. O plano de `node src/cli.mjs sistema-vivo "<pedido>"`: padrões, contagem de elementos e camada de cada grupo, com a carga somada.
3. As peças do sistema: entradas, núcleo, ferramentas, integrações com logo e marcos do roadmap, no formato de src/sistema-vivo/demo.json.
4. Os cinco atos com a narração de cada um e o número que fecha o último.
5. Os critérios abaixo, um por linha, dizendo como cada um será cumprido:
   - uma simulação determinística move tudo: frota, pacotes, UML, números e roadmap
   - camada de desenho escolhida pela contagem medida (liveSceneRenderer), com a carga somada abaixo de 1
   - zoom semântico troca robô por ícone, glifo e ponto pelo tamanho na tela
   - a reprovação aparece e volta ao agente antes da entrega
   - número na tela com rótulo medido ou cenário ilustrativo
   - logos com tamanho óptico igual e monocromáticos a partir de seis
   - 55 quadros por segundo ou mais com a frota no tamanho mostrado, no medidor da própria cena

Formato de saída esperado: Página HTML única e offline gerada por `node src/cli.mjs sistema-vivo --espec <json> --html <arquivo>`, ou componente React com Canvas 2D, WebGL2 e, acima de 3.000 sprites com interação, PixiJS 8.
