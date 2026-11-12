# Instruções para agentes neste repositório

- Código, identificadores e mensagens de commit em inglês ou ASCII; texto visível, prompts e documentação em português do Brasil com acentuação completa. Zero emoji.
- `src/algoritmos/` só aceita funções puras e sem dependência externa. Toda função nova ganha teste em `tests/`.
- Provedores recebem `fetchImpl` por parâmetro; teste nunca faz chamada de rede.
- Modelos e preços ficam em `config/modelos.json`. Antes de trocar um ID, conferir com `bash C:/Sandyboxclaude/scripts/bin/geo-bridge.sh models`.
- Chave de API nunca entra no repositório, em log ou em resposta. O `.env` está no `.gitignore`.
- Categoria nova segue o contrato descrito no README (pasta, `categoria.json`, três prompts) e o teste de registro precisa passar.
- Antes de concluir uma entrega visual: contraste AA nos dois temas, `fill` explícito em todo `<text>` SVG e verificação no navegador.
- Repositório da conta pessoal: CI leve, só `node --test`. Não acrescentar job pesado sem motivo.
