# Assinatura de movimento pelas referências de vanguarda

Fonte: curso Frontends com Vibecoding, capítulos 12 e 14 (movimento e assinatura), com a medição no Chromium em 12/11/2026 dos dez sites da segunda lista do dono (Lusion, Unseen, basement.studio, Rive, Runway, Framer, Arc, Daylight, Dropbox Brand e Linear).

Complementa `07-movimento-assinatura-e-rolagem.md` (escada de custo, utilidade, uma assinatura por página) e o guia 43 de qualidade (composição pelas referências de produto). O código vive em `src/algoritmos/fundamentos/assinatura.mjs`; a medição, no bloco `tecnicas` de `src/adaptadores/navegador.mjs`; o eixo `assinatura` da tela, em `qualidade/tela.mjs`.

## Essência

A primeira família de referências oferece as faixas de composição. A segunda fornece as dezoito técnicas de movimento e profundidade da tabela, cada uma com sinal de tela, custo estimado, perfis, ousadia mínima e reserva. `scoreSignature` reconhece esses sinais na tela. Em `signaturePlan`, o objetivo e o perfil orientam a escolha, e a semente varia os efeitos que servem à mesma tarefa. [Benchmarking de dezembro](../../pesquisa/2026-12-ousadia/RELATORIO.md)

## Regras de construção

1. **Comece pelo gesto e pelo resultado.** Para `demonstrar`, manipule um atributo real. Para `narrar`, sincronize capítulos e cena. Para `explorar`, dê caminhos pelo acervo. Para `investigar`, mantenha a mesma seleção e base entre vistas. Para `operar`, ligue a ação ao resultado, à confirmação e à reversão.
2. **Dê protagonismo a uma interação.** O motor escolhe até uma assinatura do catálogo. Quando a tarefa cabe em controles de página, ela vira a própria assinatura da experiência. A proposta inclui composição, reserva e prova.
3. **Acrescente os apoios que servem à tarefa.** O teto para apoios novos é dois, três ou quatro conforme a ousadia, descontando os apoios já presentes. A rolagem virtual e o encaixe de seções disputam o mesmo gesto, portanto o plano propõe apenas um deles.
4. **Use a medição e some o peso novo.** A wave 4 usa os sinais de pelo menos uma largura válida da rota de entrada. Confira o mecanismo antes de consolidá-lo. A assinatura e os apoios novos dividem o limite padrão de 700 KB pelas estimativas superiores do catálogo. Efeitos já observados ficam fora dessa soma.
5. **Toda técnica nasce com reserva escrita.** Poster no lugar da cena, SVG parado no lugar do Rive, seções soltas no lugar da narrativa fixa, tema fixo, cursor do sistema, faixa parada no lugar do letreiro (hosts que vetam animação sem fim), silêncio. A reserva é a versão sem o recurso, com a mesma informação.
6. **Escuro é a regra da vanguarda, não a lei da página.** Oito dos dez sites são escuros; a família de produto é dividida. O tema sai da direção de arte; a técnica funciona nos dois.
7. **Fonte variável em movimento é o apoio mais barato e mais usado** (8 dos 10): 0 KB quando a fonte já é variável, 150 a 300 ms, só nos eixos que a fonte tem.
8. **Título revelado por linha, nunca letra por letra.** Sete dos dez dividem o texto; nenhum faz máquina de escrever. A linha entra por máscara em 400 a 900 ms, com `opacity: 0` só dentro do `@keyframes`.
9. **Snap em `proximity`, só em seções de uma tela.** Cinco dos dez usam; `mandatory` prende a rolagem em página longa.
10. **Abertura com progresso só em vitrine com cena de peso declarado acima de 2.000 KB.** Passe `--peso-cena-kb` e ajuste o orçamento se for uma cena nova. Confira o teto de 2,5 s no destino.
11. **Cursor próprio só em vitrine**, sob `@media (pointer: fine)`, nunca em pagamento ou formulário (guia 07, regra 23).
12. **Som desligado até a pessoa ligar**, sintetizado pela Web Audio (0 KB), destravado no primeiro gesto, com botão visível.
13. **Meça antes e depois.** `node src/cli.mjs tela <url>` devolve o eixo `assinatura` (0,5 pela assinatura, 0,5 pelos apoios até quatro) e a lista `faltam` ordenada pelo uso nas referências. Lighthouse com a cena ligada e desligada, como no guia 07.

## Especificações

As dez medições (1440 px, 12/11/2026; Linear também está na família de produto):

| Site | Título (h1) | h2 mediana | Altura | Fundo | Fontes | Técnicas vistas |
|---|---|---|---|---|---|---|
| Lusion | 36 px | 22 px | uma tela (rolagem virtual) | escuro | Aeonik | cena WebGL fixa, rolagem virtual, abertura com contador, 298 nós de texto dividido |
| Unseen | 29 px | — | uma tela (rolagem virtual) | escuro | Neue Montreal, Saol Display | cena WebGL fixa, cursor próprio, letreiro, 21 transformações 3D, morph entre páginas |
| basement.studio | 87 px | 24 px | 6.575 px | escuro | Geist, Geist Mono | tipografia brutal, letreiro, Rive, som, 4 blocos fixos, GSAP |
| Rive | 48 px | 34 px | 21.490 px | escuro | Inter, PragmataPro, Orbitron | 31 canvas Rive, 10 vídeos, snap, View Transitions, scroll-timeline, 48 filtros, 25 recortes |
| Runway | 56 px | 56 px | 5.385 px | escuro | ABC Normal | Rive, snap, fonte variável, 107 nós de texto dividido, 15 recortes |
| Framer | 54 px | 44 px | 12.318 px | escuro | Inter Variable, GT Walsheim | fonte variável em 256 elementos, snap, View Transitions, scroll-timeline, Rive, 2 vídeos, 48 recortes, cursor próprio |
| Arc | 76 px | 38 px | 6.171 px | escuro | Exposure, ABC Oracle, ABC Favorit Mono | tipografia brutal, snap, 33 recortes (página de despedida em 12/11/2026) |
| Daylight | 60 px | 60 px | 19.388 px | claro no topo, escuro no fim | ABC Room, ABC Arizona Flare | tema por rolagem (luminância de 0,92 a 0,01), cena WebGL, Lenis, cursor próprio, 183 transformações 3D, 4 blocos fixos |
| Dropbox Brand | — | — | 2.694 px | claro | Sharp Grotesk Variable, Atlas Grotesk | fonte variável, 17 recortes, texto dividido, som |
| Linear | 64 px | 48 px | 10.047 px | escuro | Inter Variable, Berkeley Mono | letreiro, snap, View Transitions, scroll-timeline, fonte variável, atalhos |

As dezoito técnicas, com o uso contado nas dezenove referências medidas (tabela viva: `node src/cli.mjs assinatura --tecnicas`):

| Técnica | Papel | Ousadia | Perfis | Peso (KB) | Referências | Reserva |
|---|---|---|---|---|---|---|
| Cena WebGL fixa atrás do conteúdo | assinatura | 3 | landing, vitrine, portal | 150 a 600 | Lusion, Unseen, Daylight | poster WebP e gradiente animado em CSS |
| Rive com máquina de estados | ambos | 2 | todos | 90 a 400 | Rive, Framer, Runway, basement | SVG parado do primeiro quadro |
| Vídeo cinematográfico em tela cheia | assinatura | 2 | landing, vitrine, portal | 800 a 4.000 | Rive, Framer, Daylight, Apple, Anthropic, Mercury | poster como primeiro quadro |
| Narrativa com visual fixo | assinatura | 2 | landing, vitrine, portal, leitura | 0 a 70 | Daylight, basement, Rive, Framer | seções soltas |
| Rolagem suave com inércia | apoio | 3 | landing, vitrine | 8 a 30 | Daylight, Lusion, Unseen | rolagem nativa |
| Tema que muda com a rolagem | assinatura | 3 | landing, vitrine | 0 a 2 | Daylight | tema fixo |
| Tipografia brutal | assinatura | 3 | landing, vitrine | 0 | basement, Arc | escala de leitura |
| Fonte variável em movimento | apoio | 2 | todos | 0 | 8 referências | peso fixo |
| Título revelado por linha | apoio | 2 | landing, vitrine, portal | 0 a 25 | 7 referências | título parado, sempre visível |
| Transição entre páginas e estados | apoio | 1 | todos | 0 | Rive, Framer, Linear, Unseen | troca seca |
| Seções que encaixam na rolagem | apoio | 1 | landing, vitrine | 0 | Rive, Runway, Framer, Arc, Linear | nenhuma |
| Cursor próprio e magnético | apoio | 3 | vitrine, landing | 1 a 3 | Unseen, Rive, Framer, Daylight | cursor do sistema |
| Abertura com progresso | apoio | 3 | vitrine | 1 a 2 | Lusion, Unseen | a página aparece direto |
| Letreiro contínuo | apoio | 2 | landing, vitrine, portal | 0 | Unseen, basement, Framer, Daylight, Linear | faixa parada |
| Perspectiva 3D em CSS | apoio | 2 | landing, vitrine, portal, aplicativo | 0 a 1 | Daylight, Unseen, Framer | sombra e translação |
| Máscaras, recortes e misturas | apoio | 2 | todos | 0 | 6 referências | opaco |
| Som de interface | apoio | 3 | vitrine, landing | 0 a 2 | basement, Dropbox | silêncio |
| Atalhos de teclado visíveis | apoio | 1 | aplicativo, painel | 1 | Linear | menu |

O eixo `assinatura` da tela: 0,5 quando há uma técnica de assinatura; mais 0,125 por apoio, até quatro. Entra na nota com peso 12 em peça de herói e 6 em página de leitura, só quando a captura mediu o bloco `tecnicas`; sem o bloco, a nota é a de antes. A narrativa fixa conta só blocos `sticky` ou `fixed` dentro de `main`, fora de cabeçalho, menu e sumário, com altura de pelo menos 40% da tela (um basta); o letreiro só vale com animação em curso que desloca o eixo X de um elemento visível, ou com classe de letreiro visível.

## Receitas

O código de cada técnica está em `receitas/fundamentos/assinatura-de-vanguarda.md`. As que já estavam no guia 07 (Lenis com ScrollTrigger, GSAP com pin, View Transitions, Rive, seção cinematográfica com sticky) continuam lá.

Plano por linha de comando:

```text
node src/cli.mjs assinatura --perfil landing --objetivo demonstrar --ousadia 3 --semente 7 --orcamento-kb 100
node src/cli.mjs assinatura --perfil painel --objetivo investigar --json
node src/cli.mjs assinatura --tecnicas
```

Plano por função, com o que a tela já tem:

```js
import { signaturePlan, techniquesOnScreen } from './src/algoritmos/index.mjs';
const presentes = techniquesOnScreen(captura.tecnicas, { maiorFontePx: 64, transform3d: 2, perfil: 'landing' });
const plano = signaturePlan({ perfil: 'landing', objetivo: 'narrar', ousadia: 3, semente: 42, presentes, stack: ['next'] });
console.log(plano.linhas.join('\n'));
```

## Prompts prontos

Assinatura e apoios na wave 4:

```text
Implemente a interação proposta por signaturePlan para o objetivo {objetivo}. Confirme os efeitos já observados e aplique os apoios que servem à tarefa. Preserve o resultado com a versão leve. Execute a prova da interação em duas larguras e registre o resultado. Use node src/cli.mjs tela antes e depois para medir os efeitos do catálogo.
```

Diagnóstico de vanguarda de um site:

```text
Rode node src/cli.mjs tela <url> e leia o bloco assinatura de cada largura: presentes, assinaturas, apoios e faltam. Diga qual assinatura cabe no perfil, quais apoios entram pela ousadia pedida, o peso novo somado e a reserva de cada um. Não replaneje as waves: a wave 4 recebe o plano.
```

## Anti-padrões

- Duas assinaturas na mesma página (cena WebGL e vídeo de fundo, por exemplo).
- Rolagem virtual, cursor próprio ou abertura com progresso em painel, aplicativo, leitura ou página de pagamento.
- Snap `mandatory` em página longa; letreiro sem pausa no hover; som que toca sem gesto.
- Texto letra por letra; título com `opacity: 0` na classe base.
- Tipografia brutal em página de leitura: títulos acima de 64 px derrubam a composição.
- Técnica sem reserva: a página que depende do WebGL para mostrar o título.
- Copiar a referência quadro a quadro: a técnica entra, a identidade é a da marca.

## Referências

- https://lusion.co/
- https://unseen.co/
- https://basement.studio/
- https://rive.app/
- https://runway.com/
- https://www.framer.com/
- https://arc.net/
- https://daylightcomputer.com/
- https://brand.dropbox.com/
- https://linear.app/
- https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-snap-type
- https://developer.mozilla.org/en-US/docs/Web/CSS/font-variation-settings
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API
- https://lenis.darkroom.engineering/
- https://rive.app/docs/runtimes/web/web-js
