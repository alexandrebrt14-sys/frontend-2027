# Movimento e microinterações

**Quando usar:** Feedback de clique, abertura de menu e diálogo, troca de página, lista que entra em cascata e rolagem.

**Formato de saída:** CSS de transição e animação, ou componente com motion.

## Método

Movimento explica uma mudança de estado; se não explica nada, sai. A escada é CSS primeiro, motion quando há gesto ou layout animado, GSAP só para sequência longa.

A duração vem de durationMs (150 a 300 ms em componente, até 400 ms em tela inteira) e a curva, de CURVAS. Saída é 20% mais curta que entrada.

Anime transform e opacity. Toda peça respeita prefers-reduced-motion com REDUCED_MOTION_CSS ou equivalente.

## Critérios de aceite

- cada animação ligada a uma mudança de estado
- duração dentro dos limites e saída mais curta que entrada
- apenas transform e opacity em animação contínua
- alternativa para prefers-reduced-motion

## Ferramentas

- CSS transitions e View Transitions
- motion (motion/react)
- GSAP para sequência longa

## Verificação local

- `design navegacao curva`
- `design react revisar`

Os portões automáticos desta categoria (css) rodam dentro do pipeline. Os comandos acima pertencem aos kits instalados na máquina e completam a checagem antes da publicação.

## Como rodar

```bash
node src/cli.mjs gerar movimento --brief "descrição do pedido" --simular
node src/cli.mjs gerar movimento --brief brief.md --teto 0.50
```
