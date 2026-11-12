# Elemento visual em toda seção

Fonte: guia de gráficos do leadlovers2026, guia de diagramas do leadlovers2026 e guia de ícones do leadlovers2026, com a vistoria de 12/11/2026 da página frontend2027.

Complementa `09-graficos-e-paineis-densos.md` (forma pelo dado) e o guia 30 de diagramas. O código vive em `src/algoritmos/dados/visuais.mjs`; a medição, no bloco `composicao` de `src/adaptadores/navegador.mjs` (`secoesComVisual`, `icones`, `graficos`).

## Essência

Regra do dono (12/11/2026): toda página aprimorada tem um elemento visual em cada seção. Texto sozinho numa seção é lacuna de severidade 3. O tipo sai do que a seção diz: número vira gráfico ou painel denso, sequência vira fluxo, camadas e módulos viram diagrama, datas viram linha do tempo, versão contra versão vira comparação, lista vira grade de ícones. `visualPlan` monta o plano da página inteira e cada linha já traz a função que desenha o elemento.

## Regras de construção

1. Uma seção, um elemento visual no mínimo: gráfico, diagrama, cena ou imagem de pelo menos 160 por 100 px, ou um grupo de três ou mais ícones.
2. O tipo vem do conteúdo, não do gosto: seis números ou mais pedem painel denso; três a cinco, um gráfico pela pergunta (`chartForQuestion`); passos pedem fluxo (`chooseVisualFormat`); camadas pedem diagrama; datas pedem linha do tempo; antes e depois pedem barras pareadas.
3. Vizinhas nunca repetem o tipo: quando o melhor tipo repete a seção anterior, entra o segundo colocado.
4. Página de portal, leitura, painel ou aplicativo com quatro seções ou mais leva ao menos um painel denso: KPI com denominador, sparkline e duas comparações (guia de dashboards).
5. Ícone em todo título de seção, cartão e item de lista, num sprite único (`iconDelivery`), traço pelo tamanho (`strokeForSize`).
6. Ao menos dois gráficos ou diagramas desenhados por página.
7. Todo visual em SVG inline com o tema da paleta e reserva de cor em `oklch`; legível em 390 px (rótulos de 12 px ou mais, nada cortado; fluxo empilha no vertical).

## Especificações

| Tipo | Quando | Funções | Técnica | Peso |
|---|---|---|---|---|
| Painel denso | seis números ou mais, perfil de dados | `bentoLayout`, `bentoHtml`, `chartForQuestion`, `echartsTheme` | SVG ou canvas; ECharts acima de 1.000 pontos | até 8 KB em SVG |
| Gráfico | três a cinco números, evolução, distribuição | `chartForQuestion`, `renderTechnique`, `categoricalSeries` | SVG inline | 2 a 20 KB |
| Fluxo | passos, etapas, sequência, ciclo | `chooseVisualFormat`, `buildVisualPrompt` | SVG ou grid com setas | 2 a 15 KB |
| Diagrama | camadas, arquitetura, módulos | `chooseVisualFormat` | SVG; React Flow interativo | 3 a 20 KB |
| Linha do tempo | datas e versões | `chooseVisualFormat` | SVG horizontal, vertical no celular | 2 a 10 KB |
| Comparação | antes e depois, versão contra versão | `chartForQuestion`, `compareWithReferences` | barras pareadas ou slope chart | 2 a 12 KB |
| Grade de ícones | listas de três itens ou mais | `iconDelivery`, `strokeForSize`, `iconLabel` | sprite SVG com `<use>` | menos de 1 KB por ícone |
| Cena | herói com assinatura | `signaturePlan`, `canvasTier` | canvas 2D ou WebGL | 3 a 600 KB |

Na auditoria da tela, `scoreVisualCoverage` dá a cobertura (seções com visual sobre seções) e três problemas possíveis: seções sem visual (penalidade 0,12 na composição), menos ícones que o dobro das seções (0,04) e menos de dois gráficos ou diagramas (0,04). No diagnóstico do `evoluir`, a cobertura abaixo de 80% vira lacuna de severidade 3 da área de dados e entra na wave 3.

## Receitas

```js
import { visualPlan } from './src/algoritmos/index.mjs';
const plano = visualPlan({
  perfil: 'portal',
  ousadia: 2,
  secoes: [
    { id: 'heroi', titulo: 'Produto', texto: '93 decisões, 356 funções, 9 skills e 44 guias' },
    { id: 'como', titulo: 'Como funciona', texto: 'primeiro o diagnóstico, em seguida cinco waves' },
    { id: 'recursos', titulo: 'Recursos', itens: 6 },
  ],
});
console.log(plano.linhas.join('\n'));
```

## Prompts prontos

```text
Dê a cada seção desta página um elemento visual pelo plano abaixo (visualPlan). Desenhe cada um em SVG inline com o tema da paleta, legível em 390 px, e ponha ícone em todo título de seção, cartão e item de lista num sprite único. Nenhuma seção fica só com texto. Meça com node src/cli.mjs tela e cole a cobertura.
```

## Anti-padrões

- Seção só com parágrafos.
- O mesmo cartão com ícone repetido em todas as seções.
- Gráfico decorativo sem número de verdade; ícone que não explica o item.
- Visual em PNG pesado onde um SVG de 5 KB resolve.
- Tabela onde um gráfico responde à pergunta do leitor.
