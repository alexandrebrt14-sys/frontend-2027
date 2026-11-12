# Componentes de interface

**Quando usar:** Botão, formulário, diálogo, menu, abas, tabela, cartão, paleta Ctrl+K e estados vazios.

**Formato de saída:** componente React 19 com Tailwind 4 e Base UI.

## Método

Comece pelo primitivo acessível do Base UI e personalize pelo tema; componente caseiro só entra quando a biblioteca não cobre o caso.

Server Component por padrão. 'use client' só onde há interação, e useEffect apenas para sincronizar com sistema externo. Estado que alguém pode querer compartilhar vai para a URL.

Todo componente entrega os estados vazio, carregando, erro e sucesso, além de foco visível e operação por teclado.

## Critérios de aceite

- primitivo acessível como base e foco visível
- cores apenas por token, sem hex solto
- estados vazio, carregando, erro e sucesso
- alvo de toque de 24 px no mínimo e 44 px em ação principal

## Ferramentas

- React 19
- Tailwind 4
- shadcn/ui sobre Base UI
- motion
- cmdk
- lucide-react

## Verificação local

- `design react revisar`
- `design react lint`
- `design tailwind cascata`

Os portões desta categoria (css) rodam dentro do pipeline e devolvem sugestões para deixar a peça mais forte; nenhum deles bloqueia a entrega. Os comandos acima pertencem aos kits instalados na máquina e completam a checagem antes da publicação.

## Como rodar

```bash
node src/cli.mjs gerar componentes-ui --brief "descrição do pedido" --simular
node src/cli.mjs gerar componentes-ui --brief brief.md --teto 0.50
```
