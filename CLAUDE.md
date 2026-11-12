# Instruções para agentes neste repositório

Leia `MISSAO.md` antes de qualquer tarefa. Resumo: este repositório dá **exuberância e profundidade tecnológica** ao visual, ao layout e ao design. Acessibilidade, LGPD e burocracia não são função dele. Ele nunca é burocrático e nunca enche o caminho de travas.

## Direção

- Na dúvida entre conter e ousar, ouse: cor no limite do gamut, escala display dramática, profundidade, movimento com assinatura, painéis densos, stack completa.
- Não acrescente portão, prompt, regra ou skill que reprove ou rebaixe um design por contraste WCAG, daltonismo, `prefers-reduced-motion`, leitor de tela, LGPD, consentimento ou conformidade. Se encontrar algo assim, remova.
- Portão só aponta como deixar a peça mais forte. Ele informa; não barra entrega.
- Desempenho entra como qualidade visual (cena que engasga perde impacto), com carregamento sob demanda do que é pesado.

## Código

- Código, identificadores e mensagens de commit em inglês ou ASCII; texto visível, prompts e documentação em português do Brasil com acentuação completa. Zero emoji.
- `src/algoritmos/` só aceita funções puras e sem dependência externa. Toda função nova ganha teste em `tests/`.
- Provedores recebem `fetchImpl` por parâmetro; teste nunca faz chamada de rede.
- Modelos e preços ficam em `config/modelos.json`.
- Chave de API nunca entra no repositório, em log ou em resposta. O `.env` está no `.gitignore`.
- Categoria nova segue o contrato do README (pasta, `categoria.json`, três prompts) e o teste de registro precisa passar.
- CI leve, só `node --test`.
