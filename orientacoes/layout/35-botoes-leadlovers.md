# Botão como componente no leadlovers2026: elemento, partes, hierarquia, estados, canais, plataforma e catálogo de 60 tipos
Fonte: guia Botões do leadlovers2026, brasilgeo.ai/leadlovers2026/design/botoes/ (2026).

Complementa `04-componentes-e-catalogo.md` (quem é dono do código do componente), `11-formularios-estados-e-comercio.md` (envio, erro, carrinho) e `29-navegacao-leadlovers.md` (menus e abas). Aqui entra o botão visto como peça de engenharia: a pergunta que escolhe o elemento, as sete partes, os oito níveis de hierarquia, os dez estados, os três tamanhos de toque, os seis canais (site, software, aplicativo, e-mail, formulário, IA), o que a plataforma web entregou de 2024 a 2026 e o contrato que atravessa CSS puro, Tailwind 4 e React 19. Cor, tokens de cor, forma e movimento do botão ficam em `orientacoes/fundamentos/` (guia do outro especialista) e aqui só aparecem como ponteiro.

## Essência

Botão é a menor interface e a que mais decide: nele o visitante vira lead, o lead vira cliente e o cliente salva, paga, cancela ou desiste. A pergunta que vem antes de qualquer pixel é o que acontece no clique: se muda o endereço, é link (`<a href>`); se algo acontece na mesma tela, é botão (`<button>`), e a aparência nunca decide o elemento. Todo botão tem sete partes (contêiner, rótulo, ícone inicial, ícone final, anel de foco, área de toque, estado), vive numa escala de oito níveis de hierarquia com um primário por região, atravessa dez estados e se mede em três tamanhos: 24 px de piso, 44 de conforto e 48 dp no Android. Em 2024 a 2026 a plataforma tirou dezenas de linhas de JavaScript do botão (Invoker Commands, popover, anchor positioning, interestfor), e o contrato único de variante, tamanho, estado, ícone e elemento cabe igual em CSS puro, Tailwind 4 e React 19. A versão potente desta leitura marca como extensão onde o guia para: o guia pede sobriedade na superfície e esta coleção pede profundidade, então as extensões dizem onde subir o volume (grupo que se espreme, leque de ações, botão que muda de forma numa transição, barra que reage à rolagem) sem quebrar o que o guia mediu.

## Regras de construção

### Link ou botão

1. Escolha o elemento por quatro perguntas, nesta ordem: leva a outra URL (`<a href>`), executa algo na tela (`<button type="button">`), envia formulário (`<button type="submit">`), abre menu, diálogo ou painel (botão com `popovertarget` ou `commandfor`). A hierarquia visual vem depois, e a classe do botão pode ir em qualquer um dos dois.
2. Link com cara de botão continua `<a href>`; botão com cara de link continua `<button type="button">`. Só a classe muda.
3. Dentro de `<form>`, todo `<button>` sem `type` é de envio. Escreva o `type` em todos, sem exceção. `reset` quase nunca compensa o risco de perda acidental.
4. Mudança de estado no servidor (sair da conta, excluir) é formulário `method="post"` com botão de envio. Link GET pode ser disparado por pré-carregamento e deslogar a pessoa sem pedido.
5. Arquivo pronto é `<a href download>`; arquivo gerado na hora é botão que gera e depois entrega o link. Seção da página é link com fragmento (`href="#fontes"`) para um id que existe.
6. Os quatro erros de elemento que reaparecem em código de agente: `<div onclick>` (sai da ordem do Tab), `role="button"` com ouvinte só de Enter (o Espaço rola a página), `<a href="#">` como botão (o endereço ganha um `#`) e `<button>` com `location.href` (perde clique do meio e cópia do endereço).
7. Prefetch de link: regras de especulação (Speculation Rules, bloco JSON que pré-renderiza a próxima página após cerca de 200 ms de ponteiro parado) valem em "Ver planos". Nunca em sair da conta, registrar conversão ou qualquer ação que mude dado.

### Sete partes

8. Nomeie as sete partes ao pedir ajuste ("aumente a área de toque sem mudar o desenho" é pedido preciso; "deixa o botão maior" não é): contêiner (`min-block-size` e `padding` dão o tamanho), rótulo, ícone inicial, ícone final, anel de foco (`outline` de 2 a 3 px com `outline-offset`), área de toque, estado.
9. SVG decorativo dentro do botão leva `aria-hidden="true"` e `focusable="false"`. Tamanho do ícone acompanha a letra: 16 px no botão de 32, 20 px no de 44, 24 px nos grandes.
10. `overflow: hidden` no pai corta o anel de foco; dê folga ou mova o corte para dentro.
11. A área de toque pode passar do desenho por pseudo-elemento centrado de pelo menos 44 px de lado. Entre botões compactos deixe vão de pelo menos 12 px (conta geral: vão ≥ 44 menos o lado) para as áreas invisíveis não se cruzarem.

### Hierarquia em oito níveis

12. Um primário por região visível (cabeçalho de cartão, rodapé de diálogo, dobra da landing). Alternativas ficam um ou dois degraus abaixo. O Primer repete a regra: nunca mais de um `primary` no mesmo grupo.
13. Os oito níveis, do mais forte ao mais discreto: primário (preenchido), tonal (segunda ação forte), secundário (contorno), elevado (sombra sobre fundo com textura), terciário (texto), fantasma (transparente com borda neutra), destrutivo (rótulo diz a consequência), neutro (cancelar, mesmo tamanho do primário no diálogo).
14. Três primários na dobra viram um primário, um secundário em contorno e um link de texto. Ordem de leitura: o primário fica no fim da linha em formulário e diálogo; escolha a ordem da casa uma vez e escreva no sistema de design.
15. Diálogo: a ordem do DOM é a ordem do Tab. Alinhar à direita com `flex-direction: row-reverse` inverte o Tab em relação ao olho; prefira `justify-content: flex-end` com o DOM já na ordem desejada. Windows põe a ação principal primeiro; macOS e Material, por último à direita.
16. Aceitar e rejeitar cookies têm o mesmo peso visual e o mesmo número de cliques.
17. Extensão (versão potente da hierarquia): o primário pode carregar uma assinatura de superfície própria (gradiente, brilho que corre duas vezes, vidro) desde que continue sendo um só por região; os demais níveis ficam em tinta quieta para o primário ganhar por contraste de energia. Detalhes de cor, vidro e movimento: guias de `fundamentos`.

### Dez estados

18. Entregue os dez estados, que podem se somar (selecionado e com foco, carregando e indisponível): padrão, hover, foco visível, pressionado, carregando, sucesso, erro, indisponível, desabilitado, selecionado. Cada estado precisa de três coisas alinhadas: o que se vê, o atributo no HTML e o que o código deixa ou impede.
19. Hover só dentro de `@media (hover: hover)`; nunca é a única forma de chegar a uma ação. Pressionado é `transform: scale(.97)` ou fundo mais denso, e a ação dispara ao soltar.
20. Carregando: indicador girando, verbo no gerúndio, largura mantida (`min-inline-size` do maior rótulo), `aria-busy="true"` e `aria-disabled="true"`, foco permanecendo no botão.
21. Sucesso dura 2 a 3 s e volta ao padrão ou leva ao próximo passo; a mensagem vai numa região `role="status"`. Erro mostra contorno, ícone e texto, aponta o motivo por `aria-describedby` e preserva o que foi digitado.
22. Indisponível usa `aria-disabled="true"` (continua focável, o script impede a ação); desabilitado usa `disabled` (sai do Tab) e só cabe quando o motivo é óbvio. Botão "Continuar" cinza sem explicação é o estado que mais quebra: o caminho melhor é manter ativo e mostrar o que falta nos campos ao clicar.
23. Selecionado: `aria-pressed` para alternância, `aria-checked` para interruptor, `aria-current` para navegação, `aria-selected` para aba. Mantenha o nome igual nos dois estados (trocar "Silenciar" por "Ativar som" com `aria-pressed` confunde).
24. Extensão: derive todos os estados de uma só variável interna (`--_bg`) por `color-mix()` e deixe o atributo mandar no visual, de modo que uma linha de CSS por estado cubra a matriz inteira (receita 3 do arquivo de receitas).

### Tamanhos

25. Escala de cinco tamanhos: 32 e 36 px (tabelas e barras densas com mouse), 44 (padrão), 52 e 64 (ação principal no celular). O de 32 ganha área de toque invisível de 44.
26. Três números de toque: 24 × 24 px de CSS (piso, ou espaço livre em volta), 44 × 44 (conforto; iPhone usa 44 pt) e 48 × 48 dp (Android; `LocalMinimumInteractiveComponentSize` garante 48 mesmo no botão de 32 dp). Material 3 Expressive tem cinco alturas: 32, 40, 56, 96 e 136 dp.
27. Teste do círculo de 24 px: centralize um círculo de 24 px em cada alvo menor que 24; se ele encosta noutro alvo ou círculo, reprova. Mede-se por `getBoundingClientRect()` a 390 px de largura (receita 6).
28. Abaixo de 390 px, `min-block-size: 44px` em px, não em rem (passa no desktop e falha no celular quando a fonte raiz encolhe). Painel de software com 32 a 36 px ganha 44 por container query quando o painel encolhe a largura de celular.
29. Ação destrutiva fica isolada no fim da barra, longe das frequentes, com desfazer ou confirmação.

### Rótulo e ícone

30. Rótulo é verbo no infinitivo mais objeto ("Salvar endereço", "Baixar o guia"), em caixa de frase, descrevendo o resultado e não o gesto. Fora: "Clique aqui", "Saiba mais", "OK", "Enviar" solto, "Usar IA".
31. Landing em primeira pessoa ("Quero meu desconto", "Começar meu teste"); software em infinitivo curto ("Salvar", "Publicar"). Rótulo longo perde o adjetivo, nunca o verbo nem o objeto. Valor e meio de pagamento entram no rótulo de pagamento ("Pagar R$ 149,90 com Pix"); número entra em exclusão ("Excluir 14 contatos").
32. O nome acessível contém o texto visível, de preferência no começo. `aria-label` diferente do texto quebra o comando de voz.
33. Ícone com rótulo: SVG decorativo. Ícone sozinho: só lupa, X de fechar, casinha e poucos símbolos; os demais levam rótulo visível ou `aria-label` mais dica no foco e no ponteiro. `title` sozinho não aparece no toque nem no teclado. A dica repete o nome e nunca guarda informação exclusiva.
34. `interestfor` mostra `popover="hint"` ao ponteiro parado, foco ou toque longo; só Chromium (142 em diante), então leve a reserva de 350 ms para mostrar e 150 ms para esconder (receita 12).

### Cinco canais

35. Site e landing, as dezesseis peças: chamada principal sobre imagem (contraste medido no ponto mais claro da foto, não na média), WhatsApp (link `wa.me` com número só em dígitos, mensagem em `text`, avisar que abre fora), pagamento (`type="submit"` com guarda de clique duplo), login (chave de acesso primeiro, provedor social depois, senha por último), cookies, cartão inteiro clicável, retorno com View Transitions, curtir com contador, compartilhar e copiar, carregar mais, voltar ao topo, gradiente vivo, barra fixa no celular, botão de download, botão fantasma e vitrine de vidro.
36. Cartão inteiro clicável: o `<a>` mora no título e o `::after` com `inset: 0` estica a área; ações extras (salvar, curtir) ficam por cima com `position: relative; z-index: 1`. Nunca link dentro de link (receita 7).
37. Barra fixa no celular: `position: sticky; bottom: 0`, `padding-bottom: max(12px, env(safe-area-inset-bottom))`, `viewport-fit=cover` e `interactive-widget=resizes-content` na meta viewport; `scroll-padding-block-end: 96px` no `html`. No Safari, o ouvinte de `visualViewport` sobe a barra (receita 8).
38. Compartilhar chama `navigator.share()` com ativação do usuário e cai para copiar o link; "Copiado" só aparece depois que `writeText()` resolve. Carregar mais diz quantos vêm, anuncia quantos chegaram e, no fim, entrega o foco ao último item.
39. Software: barra de ferramentas (`role="toolbar"`, `tabindex` rotativo, setas, Home e End, receita 9), botão dividido (dois alvos irmãos; só o expansor leva `aria-haspopup="menu"` e `aria-expanded`), botão de menu (seta para baixo abre e foca o primeiro item; Esc fecha e devolve o foco), segmentado (rádios nativos com cara de botão), interruptor (`role="switch"`, `aria-checked`), alternância (`aria-pressed`), stepper (dois botões nomeados e `<input type="number">` com `min` e `max`), ação por linha ("Editar Reativação de inativos"), comando com atalho (`<kbd>` mais `aria-keyshortcuts`; o atributo só anuncia, o atalho precisa existir).
40. Popover não é menu ARIA: lista de comandos mantém `role="menu"`, `role="menuitem"` e setas; lista de links de navegação usa popover com links comuns, sem papel de menu.
41. Aplicativo: botão flutuante com speed dial (`aria-expanded`, primeira ação focada, Esc fecha) sobre a barra inferior de links com `aria-current="page"` e alvo de 48 px; segurar para confirmar (1,2 s, com alternativa sem tempo); deslizar para confirmar (Enter e link de baixo também confirmam, arrastar nunca é o único caminho). O retorno tátil (`navigator.vibrate`, `.sensoryFeedback`, `performHapticFeedback`) é enfeite: Safari não tem `vibrate`.
42. Papéis por plataforma: iOS 26 usa `.borderedProminent` ou `.glassProminent`, `.bordered` ou `.glass`, `.borderless`, `role: .destructive`; Compose Material 3 usa `Button`, `FilledTonalButton`, `TextButton`, `SplitButtonLayout`, `FloatingActionButton`; WinUI 3 usa `AccentButtonStyle`, `HyperlinkButton`, `SplitButton`. Na web é o mesmo `<button>` com variante.
43. E-mail: botão à prova de bala é tabela mais `<a>` estilizado para todos e `<v:roundrect>` em comentário condicional `<!--[if mso]>` só para o Outlook clássico (motor do Word, ignora `padding` e `border-radius` no link). Altura 44 a 48 px, texto de 16 px, rótulo em texto HTML (nunca imagem), cor no fundo da célula e no link, `background-image: linear-gradient(cor, cor)` repetindo a cor para o Gmail móvel não inverter, um botão principal por mensagem com link de texto como saída. Modo escuro: `color-scheme` nas metas, `prefers-color-scheme`, `[data-ogsb]` e `[data-ogsc]` (receita 10).
44. Formulário: `form="id"` liga botão a formulário fora do ancestral, `formaction` e `formmethod` trocam destino por botão, `formnovalidate` envia rascunho, `name` mais `value` dizem qual botão foi usado, `formmethod="dialog"` no `<dialog>` guarda o `value` em `returnValue`. Enter num campo aciona o primeiro botão de envio.
45. Clique duplo: guarda no evento `submit` (`pendente`), `aria-busy` e `aria-disabled` no botão (não `disabled`, que tira o foco), largura estável, `Idempotency-Key` por intenção (uma `crypto.randomUUID()` por intenção, renovada só após sucesso) e recusa do duplicado no servidor. No React 19, `useFormStatus` entrega `pending` sem estado manual (receitas 13 e 14). Meta: dez cliques seguidos geram uma requisição.
46. IA: rótulo diz o resultado ("Resumir a conversa", "Sugerir assunto do e-mail"), nunca a tecnologia; o brilho (sparkles) só reforça. Três companheiros: parar no mesmo lugar do botão que começou (`AbortController`), gerar outra versão sem apagar a anterior, copiar ou usar. Início e fim anunciados numa região de status separada da caixa que recebe o texto em pedaços. Custo e saldo ("1 crédito · restam 20") visíveis antes do clique. Aviso de conteúdo gerado e passo de revisão antes de usar. Abortar a conexão nem sempre encerra o processamento e a cobrança no servidor: chame a rota de cancelamento quando existir (receita 15).

### Plataforma 2024 a 2026

47. Invoker Commands: `commandfor` (id do alvo) e `command`. Baseline desde 12/12/2025 (Chrome 135, Firefox 144, Safari 26.2). Comandos nativos: `show-modal`, `close`, `request-close` para diálogo; `toggle-popover`, `show-popover`, `hide-popover` para popover. Comando próprio começa com `--` e dispara o evento `command` no alvo (`e.command`, `e.source`). Reserva: `"commandForElement" in HTMLButtonElement.prototype` (receita 11).
48. Popover (`popover` e `popovertarget`): camada de cima, Esc, clique fora, devolve o foco; Baseline desde 27/01/2025. `popover="hint"` abre dica sem fechar o menu já aberto.
49. Anchor positioning: `anchor-name` no botão; `position-anchor`, `position-area` e `position-try-fallbacks: flip-block` no menu. Propriedades centrais Baseline desde 13/01/2026. Envolva em `@supports (anchor-name: --a)` e deixe o menu legível logo abaixo quando faltar suporte. Sem `position-try-fallbacks` o menu é cortado na borda direita do celular.
50. `<dialog closedby="any">` fecha por clique fora; `requestClose()` fecha com chance de cancelar (Baseline desde 27/05/2025). `@starting-style` mais `transition-behavior: allow-discrete` animam entrada e saída de popover (Baseline desde 06/08/2024).
51. Política de adoção: recurso amplamente disponível entra direto; recurso recém-Baseline entra com `@supports` e reserva; recurso limitado (`interestfor`, `corner-shape`, `if()`, consultas de estado de rolagem, `::scroll-button()`) entra como melhoria que, se faltar, não tira nada de ninguém. Confirme o selo em webstatus.dev no dia da entrega.
52. Extensão: `sibling-index()` (Baseline desde 18/08/2026) escalona o atraso de entrada de um grupo de botões ou de um leque de speed dial sem JavaScript; `container-type: scroll-state` faz a barra fixa ganhar sombra só quando gruda; View Transitions na mesma página (Baseline desde 14/10/2025) deixam o botão virar outro estado com continuidade (adicionar ao carrinho vira "Na sacola").

### Do HTML ao componente

53. O contrato de um componente de botão tem cinco decisões: variante (primário, secundário, destrutivo), tamanho e forma (por tokens), estado (disponível, desabilitado, carregando), ícone (opcional e decorativo quando há texto) e elemento (`<button>` age, `<a href>` navega). Defina variantes por atributo (`data-v`, `data-t`) ou por classe BEM, nunca pelos dois.
54. CSS puro: `@layer components`, `.botao` com `display: inline-flex`, `min-block-size: 2.75rem`, `border: 2px solid transparent`, `:focus-visible` com `outline: 3px` e `outline-offset: 3px`; hover escrito com `:not(:disabled):not([aria-disabled="true"])` (receita 1).
55. Tailwind 4: `@theme` registra `--color-marca` e gera `bg-marca`; `@utility botao` guarda a base; variantes por atributo (`data-[v=secundario]:bg-superficie`, `aria-disabled:cursor-not-allowed`, `aria-busy:cursor-wait`) (receita 2).
56. React 19: união discriminada separa `href` (renderiza `<a>`) de `type` e `onClick` (renderiza `<button>` com `type="button"` por padrão). `carregando` vira `aria-busy` e `aria-disabled` e a ativação é bloqueada no handler. Polimorfismo por `as`, `asChild` (Radix) ou `render` (Base UI); um `Link` separado com os mesmos estilos também serve (receita 3). `useFormStatus` (de `react-dom`) e `useActionState` (de `react`) alimentam `carregando`; React Aria oferece `isPending` e `usePress`; `cva` organiza variantes no shadcn/ui.
57. Teste em Playwright: `getByRole('button', { name: 'Enviar' })`, `getByRole('link', { name: 'Ver coleção' })`, `toBeFocused()`, contagem de requisições no clique duplo.

### Login, pagamento e desfazer

58. Login: chave de acesso (passkey) primeiro, provedor social em seguida, e-mail e senha por último; o elemento é `<a href>` se navega ao endpoint e `<button type="button">` se inicia fluxo por SDK ou popup, nunca escolhido pela marca.
59. Pagamento: `type="submit"` do formulário de checkout com valor e meio no rótulo e guarda de clique duplo. Desfazer em toast (`role="status"`, botão "Desfazer") substitui o diálogo de confirmação em arquivar, remover e mover, com prazo visível; para exclusão em massa mantenha o diálogo com consequência e número ("Excluir 2.340 contatos").

### Como os sistemas desenham

60. Alturas visuais de referência: Fluent 2 de 24 a 40 px; Carbon XS 24, S 32, M 40, L 48, XL 64; Atlassian 32 (compacto 24); Primer 28, 32 e 40; shadcn/ui 24, 32, 36 e 40; Radix Themes 24, 32, 40 e 48. No desktop a altura padrão fica entre 32 e 44 em quase todos. Estado de carregamento nativo existe em Atlassian, Primer, Polaris, Radix Themes, Spectrum 2 e React Aria. Base UI e React Aria entregam comportamento sem visual e servem quando a identidade já existe.
61. Seis regras dos sistemas: Material (1 a 3 palavras, caixa de frase), Carbon (verbo mais substantivo, quebra em vez de cortar), GOV.UK ("Continue" quando nada é salvo, "Save and continue" quando há), Atlassian (dividido só com ação padrão clara), Primer (um `primary` por grupo), Base UI (estilize o próprio `<a>`).

## Especificações

### Os dez estados, atributo por atributo

| Estado | Visual | Atributo ou seletor | Comportamento |
|---|---|---|---|
| Padrão | texto legível sobre o fundo | nenhum | clicável, na ordem do Tab |
| Hover | fundo 10 a 15% mais escuro (mais claro no tema escuro) | `:hover` dentro de `@media (hover: hover)` | nunca é o único caminho |
| Foco visível | anel de 2 a 3 px | `:focus-visible` | não muda a função; não fica atrás de barra fixa |
| Pressionado | `scale(.97)` ou fundo mais denso | `:active` | dispara ao soltar |
| Carregando | indicador, gerúndio, largura mantida | `aria-busy="true"` e `aria-disabled="true"` | ignora o segundo clique, mantém o foco |
| Sucesso | ícone de confirmação, 2 a 3 s | `data-estado="ok"`, mensagem em `role="status"` | volta ao padrão ou avança |
| Erro | contorno, ícone e texto | `aria-describedby` no motivo | volta a funcionar, não apaga o digitado |
| Indisponível | esmaecido e legível | `aria-disabled="true"` | focável, explica o motivo, script impede a ação |
| Desabilitado | esmaecido | `disabled` | sai do Tab |
| Selecionado | preenchido ou com marca | `aria-pressed`, `aria-checked`, `aria-current` ou `aria-selected` | persiste até mudar |

### Tamanhos de botão e de toque

| Referência | Mínimo | Unidade | Observação |
|---|---|---|---|
| Piso de alvo | 24 × 24 | px de CSS | ou espaço: círculo de 24 px centrado sem tocar outro alvo; exceção para link dentro de frase |
| Conforto (nível AAA) | 44 × 44 | px de CSS | padrão para botão de toque |
| Apple HIG | 44 × 44 | pt | iPhone e iPad |
| Android e Material 3 | 48 × 48 | dp | piso mesmo no botão visual de 32 dp |
| Material 3 Expressive | 32, 40, 56, 96, 136 | dp | de XS a XL; a área de toque mantém piso de 48 |
| Escala do guia | 32, 36, 44, 52, 64 | px | 32 e 36 com mouse; 44 padrão; 52 e 64 no celular |
| Ícone dentro do botão | 16, 20, 24 | px | botão de 32, 44 e grandes |
| Vão entre compactos | 12 | px | para as áreas ampliadas de 44 não se cruzarem |

### Hierarquia em oito níveis

| Nível | Uso | Observação |
|---|---|---|
| Primário (preenchido) | ação que a tela existe para provocar | um por região |
| Tonal | segunda ação forte | popular no Material 3 |
| Secundário (contorno) | alternativa relevante | a borda é o que mostra o botão |
| Elevado | fundo com textura | a sombra separa da superfície |
| Terciário (texto) | ação auxiliar | sublinhado ou cor de link |
| Fantasma | transparente com borda neutra | some sobre foto; pesquisa do CXL relata cerca de 1 s a mais e mais erros |
| Destrutivo | exclui, revoga | rótulo com a consequência; raramente é o primário da tela |
| Neutro | cancelar | mesmo tamanho do primário ao lado |

### Elemento por situação (quinze regras)

| Situação | Elemento |
|---|---|
| Leva a outra URL | `<a href>`, mesmo com cara de botão |
| Executa algo na tela atual | `<button type="button">` |
| Envia o formulário | `<button type="submit">` |
| Vai a seção da página | link com fragmento e destino existente |
| Entrega arquivo pronto | link com `download`; arquivo gerado, botão que gera |
| Abre menu, diálogo ou painel | botão com `aria-expanded`, `popovertarget` ou `commandfor` |
| Parece botão mas navega | continua link |
| Parece link mas executa | continua botão |
| Ação principal da região | primário, um por região |
| Alternativa relevante | secundário ou tonal |
| Auxiliar ou pouco usada | terciário |
| Destrutiva | rótulo que diz a consequência |
| Aceitar e rejeitar cookies | mesmo peso visual e mesmo acesso |
| Várias ações relacionadas | grupo; dividido só com ação padrão clara |
| Canal mudou (app, e-mail) | mantém intenção e prioridade; semântica da plataforma |

### E-mail por cliente

| Cliente | Padding e raio no link | Lê VML | Modo escuro |
|---|---|---|---|
| Outlook clássico (Windows) | não | sim | inverte parte das cores |
| Novo Outlook e Outlook.com | sim | não | inversão parcial; marca com `[data-ogsc]` e `[data-ogsb]` |
| Gmail (web e app) | sim | não | o app inverte por conta própria; ignora `prefers-color-scheme` |
| Apple Mail | sim | não | respeita `prefers-color-scheme` |

### Atributos de botão de formulário

| Atributo | O que faz | Uso típico |
|---|---|---|
| `type="submit \| button \| reset"` | envia, nada, restaura | sempre escrito |
| `form="id"` | liga a formulário fora do ancestral | salvar em barra fixa |
| `formaction`, `formmethod` | destino e método por botão | "Exportar" e "Salvar" juntos |
| `formnovalidate` | envia sem validação nativa | salvar rascunho |
| `name` e `value` | diz qual botão foi usado | "Aprovar" e "Recusar" |
| `formmethod="dialog"` | fecha o `<dialog>` e guarda `returnValue` | confirmar sem script |

### Recursos de plataforma e selo (consulta de 12/11/2026)

| Recurso | Serve para | Situação |
|---|---|---|
| `:focus-visible`, `:has()` | anel só no teclado; estilo do grupo pelo filho | amplamente disponível |
| Popover | menu e painel na camada de cima | Baseline desde 27/01/2025 |
| Invoker Commands | diálogo e popover por atributo | Baseline desde 12/12/2025 |
| `requestClose()` | fechar com chance de cancelar | Baseline desde 27/05/2025 |
| `closedby` | diálogo fecha por clique fora | limitado: sem Safari estável |
| Anchor positioning | menu e dica presos ao botão | propriedades centrais Baseline desde 13/01/2026 |
| `interestfor` | dica no ponteiro e no foco | limitado: só Chromium |
| `light-dark()` | cor por tema | Baseline desde 13/05/2024 |
| View Transitions (mesma página) | botão vira outro estado | Baseline desde 14/10/2025 |
| `@starting-style` | entrada de menu e popover | Baseline desde 06/08/2024 |
| `sibling-index()` | atraso em cascata num grupo | Baseline desde 18/08/2026 |
| Select personalizável | `<button>` dentro do `<select>` | limitado: Chromium e Safari 27 |
| Consultas de estado de rolagem, `::scroll-button()`, `if()` | barra que reage, botões de carrossel, valor condicional | limitado: só Chromium |

### Catálogo de 60 tipos e o elemento certo

| Tipo | Elemento | Armadilha | Rótulo de exemplo |
|---|---|---|---|
| 1. Primário | `button` (ação), `submit` (envio), `a href` (navegação) | vários primários na região | Criar minha conta |
| 2. Secundário | `button` ou `a href` | contraste fraco por ser menos importante | Ver demonstração |
| 3. Terciário (texto) | `button` ou `a href` | parecer texto estático | Agora não |
| 4. Fantasma | `button` ou `a href` | perder contraste sobre imagem | Conhecer o projeto |
| 5. Destrutivo | `button`; `submit` na confirmação | só vermelho como aviso | Excluir projeto |
| 6. Somente ícone | `button` com `aria-label` | confiar só no desenho ou no `title` | Fechar |
| 7. Ícone com rótulo | `button`, SVG `aria-hidden` | anúncio duplicado | Adicionar integrante |
| 8. Alternância | `button` com `aria-pressed` | trocar o nome a cada estado | Silenciar |
| 9. Interruptor | `button role="switch"` com `aria-checked` | usar `aria-pressed`; estado intermediário | Receber notificações |
| 10. Segmentado | `fieldset` com rádios; ou `tablist` se troca painel | `aria-selected` em botão comum | Mensal / Anual |
| 11. Grupo de botões | `role="group"` nomeado | `toolbar` só por alinhamento | Exportar CSV / PDF |
| 12. Chip de filtro | `button` com `aria-pressed` ou checkbox | misturar filtrar e remover | Somente disponíveis |
| 13. Curtir com contador | `button` com `aria-pressed`, nome estável | número como único nome | Curtir · 128 |
| 14. Seguir | comando que alterna, ou toggle estável | misturar os dois modelos | Seguir |
| 15. Stepper | dois `button` e `input type="number"` | só "+" e "−" como nomes | Aumentar quantidade |
| 16. Split button | dois botões irmãos; expansor com `aria-haspopup` e `aria-expanded` | alvo único imprevisível | Publicar / Outras opções |
| 17. Menu button | `aria-haspopup="menu"`, `role="menu"`, `menuitem` | sem setas e Esc | Mais ações |
| 18. Barra de ferramentas | `role="toolbar"`, `tabindex` rotativo | declarar sem o modelo de teclado | Alinhar à esquerda |
| 19. Ribbon | abas, painéis, grupos e toolbars (não há `role="ribbon"`) | inventar papel | Inserir tabela |
| 20. Comando com atalho | `button` com `aria-keyshortcuts` | achar que o atributo implementa o atalho | Enviar, Ctrl+Enter |
| 21. Ação por linha | `button` ou `a href` com nome contextual | dezenas de "Editar" iguais | Editar campanha de novembro |
| 22. Carregando | `aria-busy`, `aria-disabled`, status separado | spinner sem nome; envio repetido | Salvando… |
| 23. Com progresso | `button` mais `<progress>` separado | widget dentro do botão | Enviando arquivo… |
| 24. Segurar para confirmar | `button` com duração por script | disparar no `pointerdown` | Segure para encerrar |
| 25. Deslizar para confirmar | componente próprio com alternativa por botão | arrastar como único caminho | Deslize para confirmar |
| 26. Copiar | `button`, `clipboard.writeText()`, status | avisar sucesso antes da promessa | Copiar código |
| 27. Compartilhar (Web Share) | `button`, `navigator.share()`, `canShare()` | supor suporte universal | Compartilhar |
| 28. Download | `a href download` | usar botão para destino direto | Baixar relatório em PDF |
| 29. Upload | `input type="file"` com `label` | esconder o único controle operável | Selecionar arquivo |
| 30. Pagamento | `submit`; `a href` ao checkout | valor ausente; duplicação | Pagar R$ 149,90 |
| 31. Login social | `a href` ao endpoint ou `button` com SDK | escolher o elemento pela marca | Continuar com Google |
| 32. WhatsApp | `a href="https://wa.me/55..."` | telefone formatado na URL | Conversar no WhatsApp |
| 33. Voltar ao topo | `a href="#topo"` | mover só a tela | Voltar ao topo |
| 34. Fechar | `button` com `aria-label`, foco ao acionador | "×" sem nome | Fechar |
| 35. Link que parece botão | `a href` com classe | `role="button"` no link | Conhecer os planos |
| 36. Botão que parece link | `button` com classe `link-like` | `a href="#"` para comando | Limpar filtros |
| 37. Paginação | `nav` com links reais e `aria-current="page"` | `disabled` em âncora | Próxima página |
| 38. Carregar mais | `button`, status de quantos chegaram | remover o botão focado | Carregar mais resultados |
| 39. Aceitar cookies | `button` | carregar rastreador antes da decisão | Aceitar todos |
| 40. Rejeitar cookies | `button` | esconder a recusa | Rejeitar opcionais |
| 41. Desfazer em toast | `button` junto da mensagem `role="status"` | prazo curto como único meio | Desfazer |
| 42. Fixo no celular | `button` ou `a href`, `sticky` ou `fixed`, `env(safe-area-inset-bottom)` | cobrir erro ou campo focado | Continuar compra |
| 43. Cartão inteiro clicável | `a href` no título com `::after` | link dentro de link; `div onclick` | Ver curso de fotografia |
| 44. Alça de arrastar | `button` com `aria-label` e teclado | arrastar obrigatório; atributos obsoletos | Mover etapa |
| 45. Gerar com IA | `button` ou `submit`; status separado | não informar crédito nem revisão | Gerar descrição |
| 46. Regenerar com IA | `button` | apagar a versão anterior | Gerar outra versão |
| 47. Parar IA | `button`, `AbortController` mais cancelamento no servidor | supor que abortar encerra a cobrança | Parar geração |
| 48. FAB | `button` nomeado ou `a href`; `FloatingActionButton` | vários FABs concorrentes | Criar tarefa |
| 49. FAB estendido | botão ou link; `ExtendedFloatingActionButton` | reduzir a ícone e perder o nome | Nova mensagem |
| 50. Speed dial | `aria-expanded` e `aria-controls` | ações só em hover | Criar |
| 51. Botão nativo iOS | SwiftUI `Button`, UIKit `UIButton` | gesto sem semântica | Continuar |
| 52. Botão nativo Android | Compose `Button`, `MaterialButton` | clicável sem papel | Salvar alterações |
| 53. CTA de e-mail em tabela | `table role="presentation"`, `td`, `a href`, CSS inline | só o fundo da célula clicável | Confirmar meu e-mail |
| 54. CTA de e-mail com VML | `v:roundrect` em bloco MSO mais `a href` | URLs divergentes; duplicação visível | Acessar minha oferta |
| 55. Enviar formulário | `button type="submit"`; `form="id"` | `type` omitido | Enviar solicitação |
| 56. Redefinir formulário | `button type="reset"` | perda acidental ao lado de enviar | Restaurar valores iniciais |
| 57. Expandir e recolher | `aria-expanded` e `aria-controls`, ou `details`/`summary` | trocar só o ícone | Mostrar detalhes |
| 58. Abrir diálogo | `aria-haspopup="dialog"`, `<dialog>` com `showModal()` ou `commandfor` | sem foco inicial e retorno | Editar endereço |
| 59. Avançar e voltar em etapas | `button`, `submit` ou `a href` conforme a ação | "Voltar" que envia o formulário | Próxima etapa |
| 60. Buscar | `submit` em `form` com campo rotulado, `role="search"` | lupa sem nome; filtros perdidos | Buscar cursos |

### Rótulos fracos e fortes

| Onde | Fraco | Forte |
|---|---|---|
| Landing de curso | Saiba mais | Ver o conteúdo das 12 aulas |
| Orçamento | Enviar | Receber o orçamento em 24 h |
| Teste grátis | Cadastre-se | Começar o teste de 14 dias |
| Exclusão | OK | Excluir 14 contatos |
| Checkout | Continuar | Pagar R$ 149,90 com Pix |
| E-mail de confirmação | Clique aqui | Confirmar meu e-mail |
| Painel | Processar | Importar 2.340 leads |
| IA | Usar IA | Resumir a conversa |

### Oficinas: critérios de aceite

| Oficina | Critérios |
|---|---|
| Quatro clones do "Ver relatório" (`<a href>`, `<button>`, `<div>`, `role="button"`) | todo controle que muda a URL é `<a href>` com destino real; todo que age é `<button type="button">`; nenhum `href="#"`, `href="javascript:"` ou `<div>` com clique; todo `<button>` em formulário com `type`; clique do meio e menu de contexto funcionam em link-botão; sair da conta por formulário POST |
| Alvo de toque | nenhum alvo menor que 24 × 24 sem exceção nomeada; alvos menores passam no círculo de 24; ação principal de toque com 44 × 44 ou mais; áreas ampliadas não se sobrepõem; medida a 390 px; destrutivo separado das frequentes, com desfazer |
| Envio seguro | dois cliques em menos de 1 s geram uma requisição; foco permanece no botão; `aria-busy` enquanto pendente e removido no fim; largura igual entre "Enviar" e "Enviando…"; erro devolve o botão, mantém os dados e explica o motivo; servidor recusa o duplicado |
| Botão de IA | rótulo descreve o resultado; "Parar" no mesmo lugar e cancela a requisição; início e fim em região de status; custo e saldo antes do clique; aviso de conteúdo gerado e revisão; gerar outra versão sem perder a anterior |

Falhas reais de elemento (sintoma, causa, correção): Tab pula o botão (`<div>` com clique) vira `<button type="button">`; Enter funciona e Espaço não (`role="button"` só com Enter) vira elemento nativo; sem "abrir em nova aba" (`location.href`) vira `<a href>`; página pula ao topo (`<a href="#">`) vira `<button>`; formulário envia ao adicionar campo (`<button>` sem `type`) recebe `type="button"`; inscrição em dobro (sem guarda) recebe guarda no `submit` mais chave de idempotência; leitor de tela mudo (`disabled` tira o foco) recebe `aria-disabled` mais guarda; layout pula ao enviar (rótulo cresce) recebe `min-inline-size`.

### Distribuição de responsabilidades

| Responsabilidade | CSS puro | Tailwind 4 | React 19 |
|---|---|---|---|
| Estilo | tokens e seletores | tema, utilitários e variantes | seleciona classes ou atributos |
| Semântica | HTML | HTML | escolhe link ou botão |
| Estado | representa atributos | variantes condicionais | coordena dados e bloqueia ações |
| Teclado | exibe o foco | estiliza o foco | preserva o nativo ou usa biblioteca |
| Teste | apresentação | combinações de classes | nome, papel, foco e interação |

## Receitas

Os blocos completos (contrato CSS, Tailwind e React, e-mail com VML, Invoker Commands, popover e anchor, formulário, IA) estão em `receitas/layout/botoes-leadlovers.md`. Aqui o essencial.

Os seis casos de elemento:

```html
<a class="botao" href="/relatorios/outubro/">Ver relatório</a>
<button class="botao" type="button">Aplicar filtro</button>
<button class="botao" type="submit">Enviar inscrição</button>
<button class="botao" type="button" aria-haspopup="menu" aria-expanded="false"
        aria-controls="menu-campanha">Opções da campanha</button>
<button class="botao" type="button" aria-pressed="false">Silenciar notificações</button>
<form method="post" action="/sair"><button class="botao" type="submit">Sair da conta</button></form>
```

Diálogo e contador sem script (Invoker Commands):

```html
<button type="button" commandfor="excluir" command="show-modal">Excluir lista de contatos</button>
<dialog id="excluir" closedby="any" aria-labelledby="excluir-titulo">
  <h2 id="excluir-titulo">Excluir a lista “Leads de outubro”?</h2>
  <button type="button" commandfor="excluir" command="request-close" value="manter">Manter a lista</button>
  <button type="button" commandfor="excluir" command="close" value="excluir">Excluir 2.340 contatos</button>
</dialog>
```

Área de toque de 44 px num desenho de 32:

```css
.botao-compacto { position: relative; min-block-size: 32px; }
.botao-compacto::after {
  content: ""; position: absolute; inset: 50% auto auto 50%;
  inline-size: max(100%, 44px); block-size: max(100%, 44px);
  transform: translate(-50%, -50%);
}
```

Menu ancorado ao botão, com reserva:

```css
@supports (anchor-name: --a) {
  .dividido .seta { anchor-name: --seta-publicar; }
  #menu-publicar {
    position-anchor: --seta-publicar;
    position-area: block-end span-inline-start;
    position-try-fallbacks: flip-block, flip-inline;
    margin: 6px 0; inset: auto;
  }
}
```

Extensão: leque de speed dial escalonado por `sibling-index()`, sem JavaScript:

```css
.leque > [role="menuitem"] {
  transition: transform .35s cubic-bezier(.2, .9, .3, 1.2), opacity .2s;
  transition-delay: calc(sibling-index() * 40ms);
  transform: translateY(0) scale(.6); opacity: 0;
}
.leque:popover-open > [role="menuitem"] {
  transform: translateY(calc(sibling-index() * -56px)) scale(1); opacity: 1;
}
```

Extensão: sombra da barra fixa só quando ela gruda (consulta de estado de rolagem, Chromium; sem suporte, a barra fica sem sombra):

```css
.barra-acao { container-type: scroll-state; position: sticky; bottom: 0; }
@container scroll-state(stuck: bottom) {
  .barra-acao > * { box-shadow: 0 -8px 24px -12px rgb(0 0 0 / .35); }
}
```

## Prompts prontos

Molde de seis partes (cole no começo de cada tarefa, um elemento por vez, estrutura antes do visual): pessoa, tarefa, arquivos a reutilizar, aceite numerado com medidas, linha "Proibido" e uma armadilha nomeada.

1. Componente de botão a partir dos tokens:
```
Você é dev front-end sênior de componentes.
Tarefa: criar o componente Botao do site da Clínica Aurora.
Reutilize: tokens.css (cor, raio, espaço, foco) e base.css. Nenhum token novo sem avisar.
Variantes: primario, secundario, terciario, perigo. Tamanhos: p (32 px), m (44 px), g (48 px).
Estados: repouso, hover, focus-visible, active, disabled, aria-disabled, carregando.
Aceite:
1. getBoundingClientRect() a 390 px de largura: p >= 24, m >= 44, g >= 48 de altura.
2. Tab alcança todos; Enter e Espaço disparam; aria-disabled continua na ordem de foco.
3. Página de vitrine mostra as 4 variantes x 3 tamanhos x 7 estados.
Proibido: div clicável, href="#", outline: none sem substituto, hexadecimal solto.
Armadilha: hover recebe estilo e :focus-visible fica sem par.
Entregue o diff e uma tabela com as medidas.
```
2. Revisão de landing: `Você é revisor de interface com olho para semântica. Revise landing.html da Moda Alba e corrija só botões e links. Aceite: tudo que muda de endereço é <a href> com destino real; tudo que age é <button type>; cada rótulo começa por verbo e diz o objeto; um único primário por região (topo, vitrine, rodapé). Armadilha: seis "Saiba mais" com o mesmo nome. Entregue tabela antes e depois de cada elemento alterado.`
3. Envio com guarda de clique duplo: `Botão "Enviar matrícula" da Escola Ritmo. Aceite: teste Playwright com 10 cliques seguidos registra 1 requisição; durante o envio aria-busy="true" e rótulo "Enviando matrícula…"; erro mostra o motivo ("CPF já cadastrado") e leva o foco ao resumo de erros; sucesso anunciado na região de status e botão volta ao repouso; rede lenta mostra os três estados. Armadilha: disabled tira o foco; use aria-disabled e ignore o clique.`
4. Botão dividido com popover: `Botão dividido "Salvar | ▾" no painel. Use popover, commandfor/command e anchor positioning, com reserva. Aceite: a seta abre o menu via popover; Esc fecha e devolve o foco à seta; no Chrome o menu se ancora com position-anchor; sem suporte (@supports) o menu aparece logo abaixo; setas percorrem os itens; a 390 px o menu fica inteiro dentro da tela. Armadilha: sem position-try-fallbacks o menu é cortado na borda direita do celular.`
5. Botão de e-mail para Outlook: `Botão "Agendar consulta" na newsletter. Aceite: Outlook para Windows recebe v:roundrect em comentário condicional, os demais <a> com padding; área clicável inteira e altura >= 44 px; rótulo em texto HTML, legível com imagens bloqueadas; modo escuro por prefers-color-scheme e [data-ogsc]; prévia em Outlook 365, Gmail no celular e Apple Mail. Proibido: botão feito de imagem. Armadilha: só o texto fica clicável no Outlook quando o link envolve o rótulo e esquece a célula.`
6. Extensão (botão com profundidade): `Você é dev front-end de componentes expressivos. Tarefa: grupo de ações da tela de campanhas com um primário de assinatura própria (gradiente que corre duas vezes e para), secundário em contorno, terciário em texto e um botão dividido com menu ancorado. Use commandfor, popover, anchor positioning e sibling-index() para o escalonamento de entrada, tudo com reserva em @supports. Aceite: um primário por região; 44 px de toque; menu vira para cima quando falta espaço; troca de estado do primário (Gerar vira Gerado) por View Transition com reserva imediata. Entregue o diff e uma captura a 1280 e 390 px.`

Auditoria rápida na página existente (inventário):

```js
const sel = 'a, button, [role=button], [onclick]';
const contagem = {};
document.querySelectorAll(sel).forEach((el) => {
  let chave = el.tagName.toLowerCase();
  if (el.getAttribute('href') === '#') chave += '[href=#]';
  if (el.hasAttribute('onclick')) chave += '[onclick]';
  contagem[chave] = (contagem[chave] || 0) + 1;
});
console.table(contagem);
```

Roteiro de uma semana: inventariar, trocar `div` clicável por `<button>` e `href="#"` por destino real, reescrever rótulos fracos, deixar um primário por região, medir alvo na primeira tela, tratar o envio (carregando, erro com motivo, guarda). Depois, as oficinas em ordem: link ou botão, alvo de toque, cor e estados, envio seguro, botão de IA.

## Anti-padrões

1. `<div onclick>`, `<span role="button">` e `<a href="#">` como botão.
2. `<button>` sem `type` dentro de formulário.
3. Três botões primários na mesma dobra, cada um com a mesma cor.
4. Rótulo "Clique aqui", "Saiba mais", "OK", "Enviar", "Usar IA", "Continuar" solto.
5. Botão cinza "Continuar" sem explicação do que falta.
6. `disabled` durante o envio, que tira o foco e deixa o clique duplo para o servidor.
7. Pseudo-elementos de toque de 44 px sobrepostos entre ícones de 20 px com vão de 2 px.
8. Link dentro de link no cartão clicável.
9. Botão que é imagem no e-mail, ou botão só com `padding` no `<td>` que deixa clicável apenas o texto.
10. Esquecer `v:roundrect` no Outlook clássico, ou deixar o bloco condicional vazar para os demais clientes.
11. Menu ancorado sem `position-try-fallbacks` nem `@supports`.
12. `popover` chamado de menu ARIA sem setas, Esc e foco de itens.
13. Sair da conta por link GET que o pré-carregamento dispara.
14. Dois modelos de variante (classe e atributo) no mesmo componente.
15. `aria-keyshortcuts` sem o atalho implementado; `aria-label` que contradiz o texto visível.
16. IA sem parar, sem custo visível, sem aviso de conteúdo gerado e apagando a versão anterior.
17. Ordem do DOM invertida por `row-reverse` em diálogo.
18. Prefetch (Speculation Rules) em ação com efeito colateral.

## Referências

- https://brasilgeo.ai/leadlovers2026/design/botoes/
- https://brasilgeo.ai/leadlovers2026/design/icones/ (ícones do botão)
- https://brasilgeo.ai/leadlovers2026/design/tailwind/ (utilitários e variantes)
- https://brasilgeo.ai/leadlovers2026/design/react/ (componentes e estado)
- https://brasilgeo.ai/leadlovers2026/design/navegacao/ (menus e abas)
- MDN: Invoker Commands API, interest invokers, dialog, `closedby` e `requestClose()`, `corner-shape`, `text-box-trim`; WHATWG: popover.
- Web Features Explorer (webstatus.dev): invoker commands, anchor positioning, `contrast-color`, View Transitions, Speculation Rules.
- W3C APG: Button Pattern, Menu Button, Toolbar, Switch (mecânica dos componentes).
- Apple: Human Interface Guidelines, Buttons; WWDC 2025, sessão 323 (Liquid Glass). Material 3: botões, botão dividido, grupos de botões. Microsoft Fluent 2.
- Sistemas: IBM Carbon, Shopify Polaris, Atlassian, GitHub Primer, GOV.UK, Adobe Spectrum 2, Salesforce Lightning, shadcn/ui, Radix Themes, Base UI, React Aria Components.
- Estudos: Parhi, Karlson e Bederson (MobileHCI 2006); Baymard (compra como visitante, botões Aplicar); CXL (botões fantasma); NN/g (rótulos de link, botões desabilitados).
