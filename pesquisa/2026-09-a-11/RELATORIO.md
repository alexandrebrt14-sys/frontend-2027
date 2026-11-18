# Pesquisa aplicada ao diagnóstico do frontend-2027

Recorte: **1º de setembro a 17 de novembro de 2026**, horário de Brasília. Novembro está parcial. Base de código analisada: `c55207c`, com histórico de PRs #1 a #28, missão, taxonomia, nove domínios, skills, receitas, catálogo, captura, planejamento e execução das cinco waves. Fontes: [registro estruturado](fontes.json), com data, tipo, leitura, aplicação e limite por item.

## Conclusão

O ganho principal vem de relacionar **finalidade, código, render e comportamento** antes de escolher o aprimoramento. O repositório já tem repertório visual amplo. Faltava explicitar a confiança das conclusões e impedir que uma amostra incompleta parecesse um site ruim ou que uma rota desaparecida parecesse um problema resolvido.

O diagnóstico agora mantém a nota de direção visual e acrescenta uma camada independente de evidência: cobertura válida, estado não medido, perfil ambíguo, investigações por subcategoria e comparação de amostras equivalentes. A exuberância permanece; a recomendação passa a carregar uma prova mais clara.

## O que o contexto do Git já resolvia

- PRs #1–#10: repertório e taxonomia, fronteiras entre categorias, regras por domínio e execução por waves dentro do contexto.
- #11 e #16: entrada por URL, onze áreas, cinco waves, mapa do código, causas agrupadas, comparação e lições.
- #14: rolagem e estados de interação. Não havia consumo de todos os resultados pelo diagnóstico de alto nível.
- #17–#23: composição por referências, escala para leitura, detecção de assinatura e superfícies, elementos visuais por seção.
- #24–#28: thumb/favicon, navegabilidade, redução de falsos positivos do host e estabilização da medição antes do screenshot.

Essas escolhas foram preservadas. A evolução atua sobre o diagnóstico e o encaminhamento, sem substituir as cinco waves ou converter a missão em uma auditoria de conformidade.

## Achados da pesquisa por período

**Setembro.** React 19.3 estabiliza View Transitions e Fragment Refs; a decisão depende da versão do destino ([V05](https://react.dev/blog/2026/09/09/react-19-3)). Chrome 154 acrescenta recursos de composição de iframes, marcadores e decoração de texto ([V07](https://developer.chrome.com/blog/new-in-chrome-154)). O chamado do WebKit para Interop 2027 é proposta de trabalho, não suporte implementado ([V09](https://webkit.org/blog/18283/submit-your-ideas-for-interop-2027/)). O rascunho de Design Tokens de 8/9 pede explicitamente que não seja implementado como especificação autoritativa ([C05](https://www.designtokens.org/tr/drafts/format/)).

**Outubro.** A plataforma amplia interoperabilidade de animações por rolagem; verificar suporte e manter reserva continua necessário ([V02](https://web.dev/blog/web-platform-10-2026)). JPEG XL merece comparação por qualidade e peso, sem converter todo o acervo por novidade ([V03](https://developer.chrome.com/blog/jpeg-xl-in-chrome)). WebGPU traz capacidades que precisam ser consultadas no adapter e podem ter restrições de implementação ([V04](https://developer.chrome.com/blog/new-in-webgpu-155-156)).

Três papers do período tratam dimensões complementares: diversidade e adequação visual ([P01](https://arxiv.org/abs/2610.11539)); comportamento verificável após ações ([P02](https://arxiv.org/abs/2610.02617)); respeito às exigências de implementação além da semelhança visual ([P03](https://arxiv.org/abs/2610.10374)). Foram lidos resumos e metadados, sem replicar benchmarks. A aplicação ao repositório é uma inferência de engenharia própria, explicitada nas sondas; nenhum resultado desses papers é apresentado como ganho medido do nosso algoritmo.

**Novembro, até dia 17.** Modern Web Guidance passa a versão estável e reforça orientação curta por tarefa e compatibilidade entre motores ([V01](https://developer.chrome.com/blog/modern-web-guidance-recap)). O relato técnico de migração de CSS mostra por que a responsabilidade entre CSS e JavaScript e a cascata precisam ser examinadas no sistema inteiro ([C01](https://www.smashingmagazine.com/2026/11/modern-css-might-make-your-front-end-more-complex/)). React Flow 13 exige conferir a versão antes de repetir receitas antigas de memoização ([V06](https://reactflow.dev/whats-new/2026-11-16)). O boletim DevTools com título “December” foi publicado em 13/11; entra pela data real, sem transformar um título editorial em evento futuro ([V08](https://developer.chrome.com/blog/new-in-devtools-december-2026)).

## Comunidades e canais: como foram usados

O [boletim Smashing 580](https://shop.smashingmagazine.com/the-smashing-newsletter/smashing-newsletter-issue-580/) serviu como descoberta de temas: alinhamento ícone/texto, números em painéis, contêineres e CSS. Uma divergência concreta foi resolvida pela fonte primária: o boletim cita Chrome 156 para iframes responsivos; o anúncio oficial os situa no 154. A newsletter não virou autoridade de versão.

Relatos originais do Codrops ampliaram a investigação de continuidade entre seções e de separação entre cena e conteúdo: [The Drive, 29/9](https://tympanus.net/codrops/2026/09/29/webflow-gsap-codetv-challenge/) e [portfolio de Yichen Xie, 6/10](https://tympanus.net/codrops/2026/10/06/yichen-xie-portfolio/). O hub retornou 403 na abertura; os relatos foram consultados pelos trechos indexados da fonte original. São inspiração e experiência do autor, sem promessa de desempenho ou conversão. Não usamos cópias de redes sociais como prova técnica.

## Matriz de aplicação às subcategorias

| Subcategoria | Pergunta que faltava | Encaminhamento | Wave / fonte |
|---|---|---|---|
| Direção de arte | A ousadia serve à tarefa desta rota? | Comparar adequação e assinatura separadamente | 1 / P01 |
| Tokens e design system | A cor vem do token correto e ganha a cascata? | Cruzar origem, seletor e estilo computado | 1 / C01, C05 |
| Tipografia | O título real cabe após a fonte carregar? | Medir quebra por largura e fallback | 1 / V01; preferência local preservada |
| Ícones e compartilhamento | O asset existe e pertence à página? | Verificar URL, dimensões, rótulo e alinhamento | 1 / C02, R24 |
| Layout responsivo | O componente muda por viewport ou contêiner? | Testar coluna, tablet e regra vencedora | 2 / C01 |
| Navegação | O visitante completa a tarefa e consegue voltar? | Estado inicial, ação, destino e retorno | 2 / P02 |
| Menus e diálogos | O gatilho realmente abriu o componente? | Consumir o resultado observado da captura | 2 / P02 |
| Formulários e conversão | Erro e sucesso são recuperáveis? | Fixture de estados; conversão exige medição própria | 2 / P02; inferência de aplicação |
| Gráficos | A pergunta e o volume justificam este renderer? | Unidade, escala, resize, interação e custo | 3 / B01 |
| Tabelas | Filtro, ordenação e vazio preservam o significado? | Executar resultados esperados com dados conhecidos | 3 / P02; inferência de aplicação |
| Diagramas e grafos | Arraste redesenha nós sem necessidade? | Conferir versão e assinatura de estado | 3 / V06 |
| Mídia e imagem | Está quebrada, superdimensionada ou sem reserva? | Decode, DPR, srcset, poster e comparação de formatos | 3 / V03, B04 |
| Movimento | A transição sobrevive à interrupção? | Início, meio, fim e reversão, com um motor responsável | 4 / V02, V05 |
| 3D e imersão | A GPU do destino suporta e sustenta a cena? | Feature do adapter, DPR, memória e reserva | 4 / V04, C03, C04 |
| CSS e plataforma | Recurso novo resolve qual problema? | Valor exato, suporte, canal e alternativa | 5 / V01, V07, V09 |
| Arquitetura e estado | O código respeita o contrato além do print? | Mapa → componente → render → interação | 5 / P03 |
| Desempenho | São dados de campo ou uma observação de laboratório? | Pior tela, CLS correto, bytes desconhecidos explícitos | 5 / B02, B03, B04 |
| Regressão | Antes e depois observam a mesma experiência? | Comparar cobertura e declarar inconclusivo quando divergir | 5 / P02; implementação própria |

## Correções concretas e limites

1. Captura sem tela válida não inventa nota ou defeito visual. Uma rota não demonstra consistência entre páginas.
2. CSS inacessível não gera falsa certeza de ausência. Adoção de APIs continua sendo medida de repertório, não qualidade funcional.
3. Desempenho passa a considerar cada largura; o celular lento não desaparece na média. CLS usa a maior janela, em vez de soma da visita inteira. As definições são bases anteriores ao período ([B02](https://web.dev/articles/lab-and-field-data-differences), [B03](https://web.dev/articles/cls)).
4. Tamanho zero em Resource Timing é ambíguo; o relatório informa recursos sem tamanho observável ([B04](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming/transferSize)).
5. Falha de menu/modal entra na wave 2 com página e largura; imagem sem decode entra na wave 3; recurso/erro de captura aparece na cobertura.
6. Amostras incompatíveis geram comparação inconclusiva, sem falso delta ou lacuna resolvida. Metas respeitam o teto da escala, 100.
7. Há 18 roteiros de investigação, com prova e aceite, presentes no JSON e encaminhados aos prompts. Roteiro pendente não é anunciado como teste executado.

Não houve auditoria de um site de produção nesta tarefa, nem validação estatística da acurácia do diagnóstico. A validação usa casos sintéticos de regressão e o coletor quando há navegador disponível. Múltiplas execuções, dados reais de usuários, Safari/Firefox, trace de GPU e todos os estados de negócio continuam sendo investigações explícitas no destino.

## Custo e manutenção

Sem dependência nova de runtime, sem API de LLM, sem serviço persistente e sem mídia versionada. O catálogo é texto local. Os limites de páginas, larguras, filas e mensagens impedem crescimento aberto da coleta. Por padrão, continuam dez telas de repouso por diagnóstico; estados usam o orçamento dividido entre larguras. A geração automática de mais variações não faz parte da mudança.

Revalidar fonte e versão quando uma recomendação for executada. Pesquisa com publicação posterior a 17/11 está fora deste recorte. Onde não se confirmou novidade datada — por exemplo, escolha Canvas/SVG — o registro identifica documentação vigente, sem inventar lançamento trimestral.

## Validação desta implementação

O catálogo reúne 22 referências: 17 publicações no período, quatro bases vigentes e uma regra interna. Os cinco arquivos novos somam aproximadamente 51 KiB de texto; nenhuma mídia ou dependência foi acrescentada. Não há cobrança recorrente de API introduzida pela mudança. O custo adicional de CPU do coletor não foi isolado em benchmark; a validação de navegador com fixtures terminou em cerca de 28 segundos nesta máquina.

`node --test --test-reporter=tap "tests/**/*.test.mjs"`: 219 testes passaram, nenhum falhou e três opcionais foram pulados. Os quatro testes de `tests/adaptadores.test.mjs` também passaram com Chromium real, incluindo os dois testes de navegador pulados na suíte padrão. A validação de frontmatter da skill passou nos testes do repositório; o utilitário externo `quick_validate.py` não executou por ausência de PyYAML, sem instalar dependência nova para isso.
