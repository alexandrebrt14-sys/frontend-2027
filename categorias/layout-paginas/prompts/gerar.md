# Gerar: Páginas e layouts

Pedido:

{{brief}}

Plano aprovado:

{{plano}}

Produza o artefato completo no formato HTML semântico com CSS em camadas, ou página Next.js 16, dentro de um único bloco de código. Siga o método:

Estrutura antes de estilo: header, nav, main, sections com heading em ordem e footer. Um só h1 por página.

Layout fluido de 390 px a 1440 px sem rolagem horizontal, com gutter de 16 px no celular. Componente que muda de forma conforme o espaço usa container query, não media query da página.

A tipografia sai de src/algoritmos/tipografia.mjs (fluidScale) e a paleta, de paleta.mjs. O LCP fica abaixo de 2,5 s e o INP, abaixo de 200 ms.

Ferramentas preferidas: Next.js 16, Tailwind 4, container queries, Playwright e axe.

Não explique o código fora do bloco. Texto visível em português do Brasil com acentuação completa e sem emoji.
