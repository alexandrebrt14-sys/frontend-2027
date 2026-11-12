# Formulários, estados de interação e comércio

Fonte: curso Frontends com Vibecoding, capítulos 15, 21 e trecho do 16 (revisão de 26/10/2026).

## Essência

Todo campo de formulário tem uma regra de formato, e essa regra mora num arquivo só (o schema, a ficha que descreve tamanho, formato e obrigatoriedade), importado pelo navegador e pelo servidor. A barreira do navegador dá conforto e eleva a taxa de conclusão; a do servidor dá controle e é a única que vale quando o pedido chega por fora da tela. Toda tela que busca dado tem quatro estados, vazio, carregando, erro e cheio, e o agente sozinho desenha só o cheio. Por isso a tela é construída e provada com a API simulada (MSW) antes de a API existir, com atraso forçado, erro forçado e lista vazia.

No comércio, a tela que vende é uma sequência de decisões: busca que pergunta a intenção primeiro (Booking), calendário de preços e matriz de tarifas à vista (LATAM), cor como token com cargo e card ordenado pela dúvida do comprador (Mercado Livre). Urgência, escassez e prova social só entram com número vindo de um campo do sistema; o que sobrevive a um F5 vende, o que reinicia vira passivo (Temu). Estado de busca (filtro, aba, página) mora no endereço da página, e o link filtrado abre igual em outra aba. Com a lente exuberante, tudo isso roda sobre uma superfície densa, saturada e em movimento: o rigor de dado e de estado é o que permite ousar no visual sem quebrar a conversão.

## Regras de construção

### Formulário e validação

1. Escreva o schema uma vez, em arquivo separado (ex.: `cadastro.schema.ts`), e importe nas duas pontas. O tipo do formulário sai do próprio schema (`z.infer`), nunca de uma interface paralela.
2. Se só puder escrever uma das duas barreiras, escreva a do servidor. A do navegador existe para conforto; a do servidor existe para controle e roda onde quem preenche não alcança.
3. Teste de aceitação do formulário: repita o envio por fora da tela com um telefone de dois dígitos. Se o servidor aceitar, só existe a barreira do navegador e o cadastro está aberto.
4. Escolha do validador: Zod por padrão (ecossistema inteiro o entende e o agente devolve código com ele sem pedir); Valibot (1,37 kB; Zod Mini 3,94 kB) quando o formulário abre em rede lenta e cada kB pesa; ArkType só quando a validação estiver medida como gargalo.
5. Biblioteca de formulário: react-hook-form com Zod v4 no React (campos não controlados, o valor fica no navegador e só é conferido no envio, sem piscar a cada tecla). TanStack Form para formulário em etapas com campos dependentes. Signal Forms no Angular.
6. Modo de validação `onTouched`: o erro aparece depois que a pessoa saiu do campo, nunca antes da primeira letra.
7. Botão de envio muda de rótulo e fica ocupado enquanto `isSubmitting` ("Enviando…"). Botão mudo faz a pessoa clicar três vezes e gerar três cadastros.
8. Após erro do servidor, o que a pessoa digitou continua no campo para a segunda tentativa.
9. Valor de `FormData` chega como texto: converta para número antes do schema. Texto vazio convertido sem cuidado vira zero e passa; decida e anote o tratamento.
10. Formato válido não prova existência. E-mail bem formado pode não existir; objeto válido pode apontar para recurso que o cliente não pode comprar. A checagem de negócio vive no serviço, depois da checagem de formato.
11. Telefone, e-mail e senha: telefone só dígitos de 10 a 11; senha com mínimo de 8 e colagem sempre permitida (campo que bloqueia colar empurra quem usa cofre de senhas para senha fraca e derruba a conclusão no cadastro).
12. CSS nativo antes de JavaScript: `:user-invalid` e `:user-valid` pintam o campo só depois da interação (o `:invalid` puro já nasce vermelho); `field-sizing: content` faz o textarea crescer; `accent-color` pinta checkbox e radio com a cor da marca em uma linha. As três peças não pesam no carregamento e funcionam sem script.

### Quatro estados da tela

13. Toda tela que busca dado trata vazio, carregando, erro e cheio. O prompt exige os quatro nomeados; sem isso o agente entrega só o caminho de sucesso.
14. Carregando: esqueleto com a forma do conteúdo (3 linhas para lista; 5 linhas para tabela), nunca roda girando sem fim. Pulso do esqueleto com `motion-safe:animate-pulse`.
15. Erro: mensagem específica do que falhou mais botão "Tentar de novo" que refaz a busca. Trate erro de rede e status diferente de 2xx. Timeout de 8 s e até 2 tentativas automáticas em erro de rede.
16. Vazio: texto que explica e oferece o primeiro passo ("Nenhum pedido ainda. Criar o primeiro pedido"), nunca página em branco.
17. Cheio: `key` vem do id do dado, nunca do índice (reordenar move o destaque para outro item).
18. Busque no servidor por padrão (HTML pronto para buscador e assistente, chave secreta fora do navegador); suba a busca para o navegador só quando o dado muda com o clique (carrinho).
19. No navegador, TanStack Query v5 ou SWR guardam o cache e mostram o dado antigo na hora enquanto conferem o novo. Histórico consultado sempre cabe em IndexedDB com a mesma regra: mostrar o antigo, conferir depois. Valide a resposta com o schema Zod antes de usar.
20. Prove os estados antes de a API existir com MSW, o interceptador de rede ligado só em desenvolvimento e testes: força 10 s de atraso (a tela mostra esqueleto), um erro do servidor (a tela mostra o que fazer) e uma lista vazia (a tela oferece o primeiro passo). Os três caminhos cabem numa tarde.
21. Dado de exemplo com nome brasileiro longo ("Maria Aparecida Gonçalves da Silva"). Texto longo revela o cartão que estoura e o botão que quebra em duas linhas; "Test User" esconde os dois.

### Biblioteca certa por pedido

22. Nomeie a biblioteca dentro do pedido. Pedido sem nome volta com opção que ninguém no time conhece, e trocar depois de publicado custa caro.
23. Lista reordenável: dnd-kit (6 kB, funciona pelo teclado; atenção acima de 1.000 itens). Quadro estilo Trello/Jira: Pragmatic drag-and-drop.
24. Upload grande: Uppy 6 (resumível por TUS e S3 multipart; extrato de 40 MB não volta ao começo a cada queda). Foto de perfil: o campo de arquivo nativo.
25. Paleta de comandos, aviso e gaveta: cmdk, Sonner e Vaul (o trio padrão das telas com shadcn). A paleta compensa com mais de uma dúzia de destinos; com cinco ou seis, um menu simples ou `<dialog>` resolve. Atalho Ctrl K, filtro por palavra parcial ("fat" acha Faturamento do mês e Fatura em atraso), setas, Enter e Esc.
26. Tour de primeiro acesso: driver.js (cerca de 5 kB). Com lógica condicional: Shepherd.js (licença dupla AGPL e comercial). Lista que muda: auto-animate (uma linha).
27. Editor de texto é a decisão mais cara (trocar depois reescreve o conteúdo salvo). TipTap sobre ProseMirror para CMS e colaboração (melhor com Yjs); Lexical para rede social e mobile com muito texto; Plate ou BlockNote para blocos estilo Notion; CodeMirror 6 (a partir de 50 kB) para código; Monaco (2 a 5 MB) só para IDE completa. Ao salvar com TipTap, anote a versão das extensões que reabrirão o conteúdo.
28. Texto da tela: nomear pelo que a pessoa entende ("gerenciar avisos", não "configurar webhook"); botão diz o que acontece ("Salvar alterações", nunca "Enviar"); a ação mantém o nome no fluxo inteiro (Publicar gera aviso "Publicado"); erro explica o que houve e como resolver, sem pedir desculpa; sentence case.

### Busca, filtro e card (Booking, LATAM, Mercado Livre)

29. Ordem da busca: intenção primeiro (destino, datas, pessoas), filtro depois. A caixa de busca é o elemento de maior peso visual da página de resultados. Na Booking aparecem dezenas de filtros e cada pessoa usa dois ou três: o valor está na combinação recalculada na hora.
30. Estado de busca no endereço: filtro, aba e página vivem na URL (biblioteca nuqs, ou leitura e escrita manual dos parâmetros). Teste de 10 segundos: marcar um filtro, apertar F5, o filtro continua. Fora do endereço ficam só os estados passageiros (menu aberto, texto sendo digitado).
31. Link filtrado é página que o buscador e o assistente de IA abrem e citam; a recepção manda o link pelo WhatsApp e ele abre a mesma lista.
32. Rolagem infinita sem endereço próprio esconde a página 2 do buscador e apaga o rodapé. Use paginação com número no endereço ou botão "Carregar mais" com URL.
33. Calendário de preços (LATAM): cada dia mostra a tarifa estimada; o mais barato vem marcado por texto e por cor; dia sem voo vira botão desativado com o texto "Sem voo"; rodapé declara a base ("tarifa estimada por adulto, atualizada a cada 24 horas"). Preço por data aparece antes de pedir cadastro.
34. Matriz de tarifas: a mesma passagem em 4 níveis (Basic, Light, Plus, Top). Cada célula diz Incluído, Pago à parte ou Não incluído, e a restrição da tarifa barata aparece na tela de escolha, nunca só no pagamento. Taxa revelada no último passo é prática que gera reclamação.
35. Cinco etapas de decisão da LATAM: busca, calendário de preços, lista de voos, tarifa, assento. A sequência varia por rota.
36. Token de cor em três camadas (Mercado Livre): camada 1 valor bruto (`--azul-500: #3483fa`); camada 2 paleta com cargo (`--cor-acao: var(--azul-500)`), e o tema escuro redefine só essa camada; camada 3 token do componente (`.botao-primario { background: var(--cor-acao) }`). Nenhum componente escreve `#` seguido de seis caracteres.
37. Cada cor tem cargo fixo: amarelo chama atenção no cabeçalho, azul assina todo botão e link clicável, verde marca benefício conquistado (frete grátis). No pedido ao agente, diga o cargo antes do valor.
38. Tailwind só enxerga classe escrita por inteiro: nunca monte `bg-${cor}-500` por concatenação (some no build). Use mapa de variantes com nomes completos ou variável de estilo.
39. Card de produto na ordem da objeção do comprador: imagem grande; marca com selo; nota com estrela; preço cheio riscado ao lado do atual; parcelamento; linha de entrega. Preço resolve "é caro?", parcelamento resolve "cabe?", entrega resolve "demora?". A hierarquia vem de tamanho e peso da letra: preço grande fala mais alto que moldura.
40. Borda, selo, numeração e divisória só entram quando dizem algo sobre o conteúdo. Numerar seções 01, 02, 03 só com sequência real; selo de frete grátis só com frete grátis.
41. Alvos de toque do card (coração de favoritar, botão de comprar): coração de 16 px colado no preço é toque errado garantido. Use alvo de 44 px para o dedo acertar de primeira.
42. Distribuidora de bebidas para bares: o vermelho da marca vira o token `--cor-acao`; o card mostra preço por caixa, quantidade mínima e prazo de entrega, nessa ordem, com botão "Adicionar 12 unidades" em alvo grande.

### Urgência, escassez e padrões enganosos

43. A tela da Booking dispara cinco gatilhos juntos: escassez, prova social, atividade ao vivo, aversão à perda e preço de referência. Revise o conjunto na tela montada, não um por um.
44. Todo número de aviso tem um campo do sistema por trás. "Resta 1 quarto" só renderiza quando `quartos_restantes` vier da API real e for menor ou igual a 3; senão renderiza `null`. Para LATAM, `assentosRestantes` menor ou igual a 4. O texto concorda em número ("Resta 1 assento", "Restam 3 assentos").
45. Teste do F5: recarregue qualquer selo de urgência. Se o cronômetro voltar ao início ou o estoque mudar sozinho, o número nasceu no código e sai hoje. A FTC cita o contador que reinicia a cada recarga como prova de urgência falsa. A pesquisa Dark Patterns at Scale contou 157 cronômetros enganosos em 140 lojas.
46. Três perguntas por selo: de onde vem o número; sobrevive a um F5; você explicaria o mecanismo a um regulador. Cada padrão enganoso tem uma gêmea verdadeira com o mesmo efeito: troque o relógio inventado por prazo gravado no servidor.
47. Adicional no pagamento (seguro, garantia) nasce desmarcado. Preço riscado só com preço anterior que existiu, com a data em que vigorou. Prova social só com contagem auditável.
48. Erro de pagamento explica o que falhou e como resolver, na voz da interface. "Tente mais tarde" sem motivo devolve o carrinho cheio para a concorrência. Resultado vazio convida a agir: "nenhum quarto livre de 12 a 14 de março; veja 10 a 12 ou tire o filtro de piscina".
49. Barra de progresso de fidelidade (LATAM Pass): saldo e meta vêm do backend, sem multiplicador "para parecer mais perto". Ao atingir a meta mostre o estado de conquista, nunca barra parada em 99%. Tiers de exemplo do regulamento 2025: Gold 12.000, Platinum 35.000, Black 100.000, Black Signature 200.000 pontos qualificáveis; em produção os limiares vêm da API.
50. Teste A/B mínimo do rótulo do botão: variante atribuída por hash do id do usuário módulo número de variantes (estável, sem aleatório por render), registro de exposição e de conversão com o id da variante, sem cookie de terceiros.

### i18n e metadados (capítulo 16, resumo)

51. Zero texto solto no código: toda frase, inclusive a de aviso e de estado, vem do catálogo do idioma ativo (`t('autocomplete.opcoes', { n })`). Nunca monte frase juntando pedaços (a ordem das palavras muda por idioma); a chave leva a frase inteira com variável e plural no formato ICU: `{total, plural, one {# mensagem} other {# mensagens}}`.
52. Data, número, moeda e plural pela API `Intl` (`Intl.NumberFormat`, `Intl.PluralRules`). Real sai R$ 1.234,56; o iene não tem casa decimal; árabe tem 6 categorias de plural, russo 4, polonês 3. Margem e alinhamento em propriedades lógicas (`margin-inline-start`, `text-align: start`) espelham o layout em árabe e hebraico sozinhos.
53. Biblioteca por onde a mensagem é resolvida: next-intl em Next.js com App Router (prefixo de idioma no endereço, funciona no servidor); Paraglide JS (build, cada chave vira função, TanStack Start, SvelteKit e Astro, suporte oficial desde janeiro de 2026) quando cada kB conta na borda de rede; Lingui (build, ICU); react-i18next só em base legada que já o usa. Redirecionamento da raiz para o idioma padrão.
54. Metadados: `generateMetadata` na rota preenche título, descrição e URL oficial (rel=canonical). Escolha uma URL preferida e mantenha links internos, redirecionamentos e `rel=canonical` coerentes. JSON-LD (schema.org) descreve só o que a página mostra. Abra cada seção com a pergunta real como título e responda na primeira frase (cápsula de resposta), em texto que se sustenta sozinho fora da página.

## Stack e bibliotecas

| Pacote npm | Versão e data citadas | Para que serve | Quando usar |
|---|---|---|---|
| `zod` | v4 (edição set/2026) | Schema único de validação, tipos por inferência | Padrão; formulário, resposta de API, planilha importada |
| `zod/mini` | Zod Mini 3,94 kB | Zod com árvore de dependência enxuta | Formulário em rede lenta quando quer API do Zod |
| `valibot` | 1,37 kB (set/2026) | Validação por funções encaixáveis (`v.pipe`) | Cada kB pesa; meça o pacote real |
| `arktype` | set/2026 | Validação com desempenho alto | Só quando validação é gargalo medido |
| `react-hook-form` + `@hookform/resolvers` | set/2026 | Valores, validação e envio sem re-render por tecla | Todo formulário React |
| `@tanstack/react-form` | set/2026 | Formulário em etapas e campos dependentes | Fluxo multietapa |
| `@tanstack/react-query` | v5 | Cache local, mostrar antigo e conferir novo | Dado buscado no navegador |
| `swr` | set/2026 | Mesmo papel, mais leve | Alternativa ao TanStack Query |
| `msw` | set/2026 | Interceptador de rede em dev e teste | Provar os quatro estados sem API |
| `cmdk` | 1.1.1 (22/09/2026) | Paleta de comandos com filtro e teclado | Mais de 12 destinos; Ctrl K |
| `sonner` | set/2026 | Aviso passageiro de canto | Feedback de ação |
| `vaul` | set/2026 | Gaveta inferior no celular | Filtro e ação em mobile |
| `@dnd-kit/core` | 6 kB (set/2026) | Lista reordenável com teclado | Reordenar; atenção acima de 1.000 itens |
| `@atlaskit/pragmatic-drag-and-drop` | set/2026 | Quadro com colunas, colisão própria | Escala Trello ou Jira |
| `@uppy/core` | Uppy 6 (set/2026) | Upload resumível (TUS, S3 multipart) | Arquivo grande ou várias origens |
| `driver.js` | cerca de 5 kB | Tour de primeiro acesso | Onboarding simples |
| `shepherd.js` | AGPL e comercial | Tour com lógica condicional | Fluxo condicional, licença conferida |
| `@formkit/auto-animate` | set/2026 | Anima lista que muda, uma linha | Lista dinâmica |
| `@tiptap/core` + `@tiptap/starter-kit` | set/2026 | Editor rico sobre ProseMirror | CMS e colaboração com Yjs |
| `yjs` | set/2026 | Fusão de edição simultânea | Dois autores no mesmo documento |
| `lexical` | set/2026 | Editor de desempenho em escala | Rede social, mensageria, React Native |
| `platejs` / `@blocknote/core` | set/2026 | Editor de blocos estilo Notion | Arrastar de blocos pronto |
| `@codemirror/view` | CodeMirror 6, a partir de 50 kB | Editor de código leve | Código na tela |
| `monaco-editor` | 2 a 5 MB | IDE completa no navegador | Só quem programa a tarde toda |
| `nuqs` | set/2026 | Filtro, aba e paginação no endereço | Toda lista com filtro |
| `tailwindcss` | v4 | Estilo utilitário e tokens `@theme` | Base de estilo; nunca classe por concatenação |
| `next-intl` | set/2026 | i18n no Next.js App Router | Projeto Next.js |
| `@inlang/paraglide-js` | suporte oficial desde jan/2026 | i18n compilado no build | Borda de rede, TanStack Start, SvelteKit, Astro |
| `@lingui/core` | set/2026 | i18n ICU compilado | Equipe que já usa ICU |
| `react-i18next` / `i18next` | set/2026 | i18n em execução | Base legada |

## Receitas

Schema único para as duas pontas (Zod).

```ts
// cadastro.schema.ts
import { z } from "zod";

export const cadastro = z.object({
  nome: z.string().min(2, "Informe o nome completo"),
  email: z.string().email("Informe um e-mail válido"),
  senha: z.string().min(8, "Mínimo de 8 caracteres"),
  telefone: z.string().regex(/^\d{10,11}$/, "Só dígitos, 10 ou 11"),
  termos: z.literal(true, { errorMap: () => ({ message: "Aceite os termos" }) }),
});
export type Cadastro = z.infer<typeof cadastro>;
```

Formulário React com react-hook-form lendo o schema e botão ocupado.

```tsx
const { register, handleSubmit, formState: { errors, isSubmitting } } =
  useForm<Cadastro>({ resolver: zodResolver(cadastro), mode: "onTouched" });

<form onSubmit={handleSubmit(enviar)}>
  <label htmlFor="email">E-mail</label>
  <input id="email" {...register("email")} />
  {errors.email && <p role="alert">{errors.email.message}</p>}
  <button disabled={isSubmitting}>{isSubmitting ? "Enviando…" : "Criar conta"}</button>
</form>
```

Mesma regra no servidor (Server Action): a barreira que vale.

```ts
"use server";
import { cadastro } from "./cadastro.schema";
export async function criarConta(dados: unknown) {
  const r = cadastro.safeParse(dados);
  if (!r.success) return { ok: false, erros: r.error.flatten().fieldErrors };
  // regra de negócio aqui: e-mail já existe? plano permitido?
  return { ok: true };
}
```

Valibot, versão enxuta do mesmo campo.

```ts
import * as v from "valibot";
const Pedido = v.object({
  email: v.pipe(v.string(), v.email()),
  quantidade: v.pipe(v.number(), v.integer(), v.minValue(1)),
});
const r = v.safeParse(Pedido, dados); // r.success, r.output, r.issues
```

CSS nativo de estado de campo, sem JavaScript.

```css
input:user-invalid { border-color: var(--erro); outline: 2px solid color-mix(in oklch, var(--erro) 40%, transparent); }
input:user-valid   { border-color: var(--ok); }
textarea { field-sizing: content; min-height: 3lh; }
input[type="checkbox"], input[type="radio"] { accent-color: var(--cor-acao); }
```

Lista com os quatro estados (TanStack Query v5 e Zod).

```tsx
function ListaPedidos() {
  const q = useQuery({ queryKey: ["pedidos"], queryFn: buscarPedidos, retry: 2 });
  if (q.isPending) return <Esqueleto linhas={3} />;           // carregando
  if (q.isError)   return <Erro msg={q.error.message} onRetry={() => q.refetch()} />; // erro
  if (!q.data.length) return <Vazio texto="Nenhum pedido ainda" acao="Criar o primeiro pedido" />; // vazio
  return <ul>{q.data.map(p => <li key={p.id}>{p.cliente}</li>)}</ul>; // cheio, key do id
}
```

MSW forçando atraso, erro e vazio no desenvolvimento.

```ts
import { http, HttpResponse, delay } from "msw";
export const handlers = [
  http.get("/api/pedidos", async () => { await delay(10_000); return HttpResponse.json([]); }), // 10 s
  // trocar por: HttpResponse.json({ erro: "falha" }, { status: 500 })  -> estado de erro
  // trocar por: HttpResponse.json([])                                   -> estado vazio
];
```

Estado de filtro no endereço com nuqs.

```tsx
import { useQueryState, parseAsInteger, parseAsArrayOf, parseAsString } from "nuqs";
const [pagina, setPagina] = useQueryState("p", parseAsInteger.withDefault(1));
const [comodidades, setComodidades] = useQueryState("c", parseAsArrayOf(parseAsString).withDefault([]));
```

Tokens em três camadas (Mercado Livre).

```css
:root { --azul-500: #3483fa; }                    /* camada 1: valor bruto */
:root { --cor-acao: var(--azul-500); }            /* camada 2: cargo da cor */
[data-theme="dark"] { --cor-acao: #7cb4ff; }      /* só a camada do meio muda */
.botao-primario { background: var(--cor-acao); color: #fff; }  /* camada 3: componente */
.link { color: var(--cor-acao); }
```

Selo de escassez que só existe com dado real (Booking).

```tsx
// Nunca hardcode número de escassez; se o dado não confirmar, não renderize.
export function ScarcityBadge({ quartosRestantes }: { quartosRestantes?: number }) {
  if (quartosRestantes == null || quartosRestantes > 3) return null;
  const txt = quartosRestantes === 1 ? "Resta 1 quarto nesta tarifa" : `Restam ${quartosRestantes} quartos nesta tarifa`;
  return <span data-origem="api.quartos_restantes" style={{ color: "var(--alert)" }}>{txt}</span>;
}
```

Atribuição estável de variante A/B por hash.

```ts
function useVariant(expId: string, userId: string, n = 2) {
  let h = 0; for (const c of expId + userId) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % n; // 0 = "Ver disponibilidade", 1 = "Reservar agora"
}
```

Formatação por idioma sem montar à mão.

```ts
new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(1234.56); // R$ 1.234,56
new Intl.PluralRules("ar").select(3); // categoria do plural no idioma
```

Frase i18n com plural ICU.

```json
{ "inbox": "Você tem {total, plural, one {# mensagem} other {# mensagens}}" }
```

## Prompts prontos

Formulário de cadastro com regra única e quatro estados.

```text
Crie FormCadastro em React 19 + TypeScript + Tailwind v4 com visual exuberante: painel em duas colunas, título em escala tipográfica grande (clamp de 2.5rem a 5rem), campos com borda luminosa animada (transform e opacity) no foco, cor de ação saturada via token.
Validação: react-hook-form + @hookform/resolvers/zod com schema Zod v4 em cadastro.schema.ts; o tipo sai de z.infer. Campos: nome (min 2), email, senha (min 8, colar permitido), telefone (10 a 11 dígitos), termos obrigatório. mode: onTouched.
Estados: botão "Enviando…" ocupado em isSubmitting, sucesso e erro de servidor, dado digitado preservado após erro. Use :user-invalid e :user-valid, field-sizing e accent-color.
Reaplique o MESMO schema numa Server Action e comente onde. Prove: reenviar por fora da tela um telefone de 2 dígitos deve ser recusado pelo servidor.
```

Lista com os quatro estados e MSW.

```text
Crie ListaPedidos (React 19 + TanStack Query v5 + Zod) tratando EXPLICITAMENTE: carregando (esqueleto com a forma do conteúdo, 3 linhas, pulso), erro (mensagem específica + botão "Tentar de novo", timeout 8 s, retry 2x), vazio ("Nenhum pedido ainda" + primeiro passo) e cheio (key do id). Valide a resposta com Zod.
Monte handlers MSW ligados só em dev e teste para forçar: atraso de 10 s, erro 500 e lista vazia. Dado de exemplo com nome longo ("Maria Aparecida Gonçalves da Silva"). Visual denso, números grandes, cor saturada, profundidade com sombra em camadas. Entregue um teste que percorre os três caminhos.
```

Busca, filtro e card ao estilo Booking e Mercado Livre.

```text
Crie SearchBox (destino, datas, pessoas; maior peso visual da página, acento amarelo via token) e FacetNav (faixa de preço, estrelas, comodidades, nota mínima, com contagem "Wi-Fi grátis (128)", sticky no desktop e gaveta Vaul no mobile). Todo estado de filtro, aba e página vive no endereço com nuqs; F5 mantém a lista filtrada e o link colado abre a mesma lista.
Crie PropertyCard na ordem da objeção: foto 4:3, nome, localização, comodidades, nota "8,4 Excelente" (vírgula pt-BR), preço cheio riscado ao lado do atual, parcelamento, linha de entrega, CTA "Ver disponibilidade em [nome]". Cores só por var(--cor-acao) em três camadas de token (bruto, cargo, componente), nenhum hex no JSX. Selo de escassez só com quartos_restantes <= 3 vindo da API, senão null. Paginação com número no endereço, sem rolagem infinita.
```

Matriz de tarifas e calendário de preços (LATAM).

```text
Crie PriceCalendar (tarifa estimada por dia, menor tarifa marcada por texto e cor, dia sem voo desativado "Sem voo", rodapé "Tarifa estimada por adulto, atualizada a cada 24 horas", Intl.NumberFormat pt-BR) e FareMatrix (4 famílias Basic, Light, Plus, Top; cada célula Incluído, Pago à parte ou Não incluído; a restrição da tarifa barata visível na tela de escolha, antes do pagamento). Preços vêm de prop alimentada por API ou mock. Toda frase sai do catálogo i18n do idioma ativo, com plural ICU.
Visual: gradiente de marca saturado, números de preço grandes em fonte display, coluna Top em destaque com profundidade.
```

## Anti-padrões

- Regra de campo escrita duas vezes (cliente e servidor) que um dia discordam; ou só a barreira do cliente, aceitando telefone de 2 dígitos por fora da tela.
- Campo que bloqueia colar senha; formulário que abre todo vermelho (`:invalid` puro); botão sem estado ocupado que gera três cadastros.
- Tela que desenha só o estado cheio; spinner girando sem fim; "Tente mais tarde" sem motivo; página em branco no vazio.
- Dado de exemplo curto ("Test User") que esconde estouro de cartão e quebra de botão.
- Biblioteca sem nome no pedido (o agente escolhe uma que ninguém conhece); editor de texto trocado depois de publicado (reescreve o conteúdo salvo); Monaco onde CodeMirror serviria.
- Filtro, aba e página só na tela: o F5 apaga a escolha e o link filtrado não existe. Rolagem infinita sem endereço.
- Cor escrita direto no componente (`#` mais seis caracteres); classe Tailwind montada por concatenação (some no build).
- Card mudo com tudo no mesmo peso; kit de cartões idênticos com mesma sombra cinza e degradê decorativo; borda, selo e numeração sem significado.
- Relógio de oferta criado no carregamento que reinicia a cada F5; número de estoque ou "pessoas vendo agora" digitado no código; preço cheio inventado; caixa de seguro pré-marcada; taxa revelada só no último passo; restrição da tarifa barata escondida até o checkout.
- Barra de fidelidade com multiplicador para parecer perto da meta; barra parada em 99%.
- Texto solto fora do catálogo de idioma, frase montada por concatenação, preço montado à mão em vez de `Intl`.
- Teste A/B com variante sorteada a cada render (o botão pisca e o dado vira ruído).
- Botão "Enviar" genérico; ação com nome diferente no fim do fluxo.

## Referências

- https://github.com/react-hook-form/react-hook-form
- https://zod.dev/
- https://valibot.dev/
- https://tiptap.dev/docs/editor/getting-started/overview
- https://github.com/dip/cmdk (cmdk 1.1.1, consulta em 22/09/2026)
- https://sharp.pixelplumbing.com e https://svgo.dev (imagens de card e galeria)
- FTC, "Bringing Dark Patterns to Light" (2022); Comissão Europeia, IP/19/6812 (2019); Mathur et al., "Dark Patterns at Scale"; Comissão Europeia e BEUC (procedimento contra a Temu); Senacon (2025-2026); Nielsen Norman Group (2024)
- Skill frontend-design: https://github.com/anthropics/skills/blob/41bbe19/skills/frontend-design/SKILL.md
- Códigos práticos do curso: formularios-validacao.txt, use-case-booking.txt, use-case-latam.txt, use-case-apple.txt (pedidos de Apple e Temu), i18n-localizacao.txt
