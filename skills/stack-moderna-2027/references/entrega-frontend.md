# Preparar e verificar a entrega do frontend

Escolha como a pessoa recebe a interface antes de definir o build. Em um produto existente, confira a stack, a política de conteúdo e os navegadores alvo.

## Arquivo HTML por duplo clique

- Coloque leitura, sumário, dados e figuras essenciais no HTML. Incorpore CSS, SVG e os dados necessários. Gere diagramas estáticos no build ou guarde as posições e conexões dos cenários conhecidos. A pessoa ainda pode alternar entre layouts pré-calculados.
- Empacote o JavaScript necessário em IIFE com esbuild e incorpore o script clássico. Evite importações externas, `fetch` de arquivos vizinhos e dependências de CDN. Um arquivo local pode ter origem opaca. Inicie busca pelo texto e pelas âncoras. Para busca aproximada que ajude a tarefa, avalie MiniSearch com índice incorporado. Se a preferência de tema falhar ao gravar, mantenha a escolha em memória. [esbuild](https://esbuild.github.io/api/#format) · [Origem de arquivos locais](https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy)
- Reserve o Web Worker para grafos que precisam recalcular posições a partir das entradas da pessoa ou de dados novos. No caso do ELK, incorpore o código de `elk-worker.min.js` e inicialize o Worker por `Blob` com a API do pacote. Se o Worker falhar, ofereça a lista navegável de etapas e os detalhes correspondentes. Em páginas servidas, prefira um Worker com URL da mesma origem, sob a política `worker-src` do projeto. [Construtor Worker](https://developer.mozilla.org/en-US/docs/Web/API/Worker/Worker) · [Política worker-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/worker-src)
- Mova ou renomeie o HTML final e abra por `file://` em contexto novo com a rede bloqueada. Percorra sumário, busca, filtros e tema conforme existirem. Confira a leitura principal com JavaScript desativado e os avisos do console. Em uma entrega que promete portabilidade, teste em Chromium e Firefox, ou nos motores acordados com o projeto, e registre as versões que de fato passaram.
- Para material imprimível, use CSS de impressão e confira a saída A4 no motor que vai produzir o PDF. Verifique títulos, legendas, fontes dos dados, quebras, cabeçalhos de tabelas longas e conteúdo relevante de seções recolhidas. Use Paged.js quando a paginação editorial exigir controle adicional. [Impressão em CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Printing)

## Portal estático e aplicação conectada

- No portal, confira uma URL profunda, os links antes da hidratação, busca e retorno a partir de uma página ausente. Sirva os assets do próprio domínio quando esse for o padrão do projeto. Pagefind gera um índice e arquivos de busca para a origem que serve o portal. [Pagefind](https://pagefind.app/docs/)
- Na aplicação, siga uma tarefa completa e exercite os estados de carregamento, vazio, erro e sucesso conforme a mudança. Quando o produto oferecer modo offline após o primeiro acesso, teste o preparo do cache em origem confiável, a reabertura offline e a reconexão. Trate a instalação da PWA e o preparo do cache como verificações distintas. [Service Worker](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register)

## Peso e procedência

- Registre bytes brutos para o HTML distribuído, bytes transferidos em páginas servidas e, quando houver cálculo pesado, tempo da interação em uma amostra representativa. Quando o ganho do runtime for incerto, compare com as figuras pré-renderizadas ou com os layouts calculados no build.
- Para um projeto npm, use `npm sbom --sbom-format cyclonedx` como inventário das dependências. Cruze o inventário com o que entrou no bundle e nos assets publicados. Arquive a licença aplicável e os avisos efetivamente exigidos para a distribuição. [npm SBOM](https://docs.npmjs.com/cli/v11/commands/npm-sbom/)
- Registre por ativo distribuído o arquivo, URL de origem, autor ou crédito, versão ou hash, licença e alterações. Inclua fontes, imagens, ícones, animações e dados de mapas. Para uma fonte incorporada que pese no arquivo, avalie `fonttools subset` no build. Confirme os termos de incorporação, o ganho em bytes, os pesos e a cobertura de acentos e símbolos usados na interface. [FontTools](https://fonttools.readthedocs.io/en/latest/subset/index.html)
