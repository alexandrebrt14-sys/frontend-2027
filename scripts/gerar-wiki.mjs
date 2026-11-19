// Builds the whole GitHub wiki from this repository: taxonomia.json, skills, modules, categories, stack, catalog,
// config, tests and the CLI help. Usage: node scripts/gerar-wiki.mjs <clone da wiki>. Every page is regenerated.
import { readFileSync, readdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const R = fileURLToPath(new URL('../', import.meta.url));
const W = process.argv[2];
if (!W || !existsSync(W) || !statSync(W).isDirectory()) throw new Error('Informe um clone existente da Wiki: npm run wiki -- <pasta>.');
const GH = 'https://github.com/alexandrebrt14-sys/frontend-2027/blob/main/';
const DOCUMENTOS = {
  'orientacoes/qualidade/48-diagnostico-profundo-2026.md': 'Diagnostico-Profundo',
  'orientacoes/qualidade/49-clareza-e-visao-sistemica.md': 'Limpeza-e-Visao-Sistemica',
  'orientacoes/dados/50-dashboards-decisao-contextual.md': 'Dashboards-para-Decisao',
  'orientacoes/qualidade/51-vistoria-e-continuidade-recursiva.md': 'Vistoria-e-Continuidade',
  'pesquisa/2026-09-a-11/RELATORIO.md': 'Pesquisa-Frontend-2026',
  'pesquisa/dashboards-2026/RELATORIO.md': 'Pesquisa-Dashboards-2026',
  'pesquisa/2026-11-radar/RELATORIO.md': 'Pesquisa-Radar-Novembro-2026',
  'orientacoes/direcao/52-radar-de-tendencias-fim-de-2026.md': 'Radar-de-Tendencias',
  'orientacoes/codigo/53-sites-para-agentes-de-ia.md': 'Sites-para-Agentes-de-IA',
  'orientacoes/qualidade/54-cara-de-ia-medida-na-tela.md': 'Cara-de-IA-na-Tela',
};
const linksDoRepo = (texto, origem) => texto.replace(/\]\(([^\s)]+)\)/g, (link, destino) => {
  if (/^(?:[a-z][a-z0-9+.-]*:|#|\/)/i.test(destino)) return link;
  const [arquivo, ancora] = destino.split('#');
  const caminho = posix.normalize(posix.join(posix.dirname(origem), arquivo));
  return `](${DOCUMENTOS[caminho] ?? GH + caminho}${ancora ? '#' + ancora : ''})`;
});
const ler = (p) => readFileSync(join(R, p), 'utf8').replace(/\r\n/g, '\n');
const t = JSON.parse(ler('taxonomia.json'));
const stack = JSON.parse(ler('stacks/exuberante.json'));
const catalogo = JSON.parse(ler('bibliotecas/catalogo.json'));
const orq = JSON.parse(ler('config/orquestrador.json'));
const PAGINA = Object.fromEntries(t.ordem.map((id) => [id, `Dominio-${id[0].toUpperCase()}${id.slice(1)}`]));
const cats = Object.fromEntries(readdirSync(join(R, 'categorias')).filter((n) => existsSync(join(R, 'categorias', n, 'categoria.json'))).map((n) => [n, JSON.parse(ler(`categorias/${n}/categoria.json`))]));
const exportsDe = (m) => [...ler(`src/algoritmos/${m}`).matchAll(/^export (?:async )?(?:function|const) ([A-Za-z0-9_]+)/gm)].map((x) => x[1]);
const cabecalhoDe = (m) => ler(`src/algoritmos/${m}`).split('\n').filter((l) => l.startsWith('//')).slice(0, 2).map((l) => l.replace(/^\/\/\s?/, '')).join(' ');
const titulo = (p) => ler(p).split('\n').find((l) => l.trim()).replace(/^#\s*/, '');
const fonte = (p) => (ler(p).split('\n').find((l) => l.startsWith('Fonte:')) ?? '').replace(/^Fonte:\s*/, '');
const GERADAS = new Set();
const escrever = (nome, texto) => { GERADAS.add(nome); writeFileSync(join(W, `${nome}.md`), texto.trimEnd() + '\n'); };
const listar = (p) => readdirSync(join(R, p)).filter((f) => f !== 'README.md' && !statSync(join(R, p, f)).isDirectory());
const skillDe = (id) => { const p = `skills/${t.dominios[id].skill}/SKILL.md`; return linksDoRepo(ler(p).replace(/^---[\s\S]*?---\n/, '').trim().replace(/^# .*\n/, '').trim(), p); };
const secaoDaSkill = (id, nome) => { const m = skillDe(id).match(new RegExp(`## ${nome}\\n\\n([\\s\\S]*?)(?=\\n## |$)`)); return m ? m[1].trim() : null; };

// Numbers of the repository, measured.
const modulos = t.ordem.flatMap((id) => t.dominios[id].modulos);
const funcoes = modulos.flatMap(exportsDe).length;
const guias = t.ordem.flatMap((id) => t.dominios[id].orientacoes);
const receitas = t.ordem.flatMap((id) => listar(`receitas/${id}`));
const decisoes = t.ordem.reduce((s, id) => s + t.dominios[id].decisoes.length, 0);
const resultadoTestes = execSync('node --test --test-reporter=tap "tests/**/*.test.mjs"', { cwd: R, encoding: 'utf8', shell: true,
  env: { ...process.env, FRONTEND2027_ORQUESTRADOR_REAL: '0', FRONTEND2027_NAVEGADOR_REAL: '0' } });
const testes = resultadoTestes.match(/# tests (\d+)/)?.[1] ?? '?';
const aprovados = resultadoTestes.match(/# pass (\d+)/)?.[1] ?? '?';
const pulados = resultadoTestes.match(/# skipped (\d+)/)?.[1] ?? '?';
const ajuda = execSync('node src/cli.mjs', { cwd: R, encoding: 'utf8' });
const N = { modulos: modulos.length, funcoes, guias: guias.length, receitas: receitas.length, decisoes, testes, skills: readdirSync(join(R, 'skills')).length, categorias: Object.keys(cats).length, bibliotecas: catalogo.recursos.length };
const semana = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
const revisao = execSync('git rev-parse HEAD', { cwd: R, encoding: 'utf8' }).trim();

for (const [arquivo, pagina] of Object.entries(DOCUMENTOS)) escrever(pagina, `${linksDoRepo(ler(arquivo), arquivo)}\n\n---\n\nFonte mantida no repositório: [${arquivo}](${GH}${arquivo}).`);

// ---------------------------------------------------------------- Home
escrever('Home', `# frontend-2027

**Exuberância e profundidade tecnológica em visual, layout e design.**

O frontend-2027 alimenta agentes de IA (Claude Code, Codex e um pipeline com vários LLMs) com decisões prontas, algoritmos, guias e receitas para construir telas e peças que impressionam. Tudo se organiza numa [taxonomia de nove domínios](Taxonomia), sem ambiguidade nem duplicação.

| O que há | Quanto |
|---|---|
| Algoritmos | ${N.modulos} módulos e ${N.funcoes} funções puras, sem dependência |
| Decisões mapeadas | ${N.decisoes}, cada uma com a função que a responde |
| Skills | ${N.skills}: o orquestrador e uma por domínio |
| Guias | ${N.guias}, de seis cursos, oito guias de design e pesquisas de 2026 |
| Receitas | ${N.receitas} arquivos de código e prompts prontos |
| Categorias do pipeline | ${N.categorias} |
| Bibliotecas catalogadas | ${N.bibliotecas} |
| Testes | ${N.testes}: ${aprovados} aprovados e ${pulados} opcionais pulados, sem rede |

> Acessibilidade e privacidade não são função deste repositório. Ele nunca é burocrático e nunca enche o caminho de travas: os portões só sugerem. Veja [Missão](Missao).

## Quatro portas de entrada

| Porta | Quando | Comando | Página |
|---|---|---|---|
| **Link** | Você tem a URL de uma página ou portal e quer evoluir o que existe | \`node src/cli.mjs evoluir <url> --repo <código>\` | [Evoluir um site pelo link](Fluxo-Evoluir-por-Link) |
| **Pedido** | Você vai criar ou ajustar algo e tem o pedido em texto | \`node src/cli.mjs waves "<pedido>"\` | [Trabalhar por waves](Fluxo-Waves-por-Pedido) |
| **Decisão** | Você tem o contexto e as métricas de um dashboard | \`node src/cli.mjs dashboard contexto.json\` | [Dashboards para decisão](Dashboards-para-Decisao) |
| **Peça** | Você quer uma peça gerada pelos LLMs do orquestrador | \`node src/cli.mjs gerar <categoria> --brief <arquivo>\` | [Gerar uma peça pelo pipeline](Fluxo-Gerar-pelo-Pipeline) |

Em qualquer porta, o agente segue o [Protocolo do agente](Protocolo-do-Agente) e carrega só a skill do domínio da vez.

## Mapa da Wiki

- **Começar aqui:** [Missão](Missao), [Começar](Comecar), [Protocolo do agente](Protocolo-do-Agente).
- **Fluxos de trabalho:** [Evoluir por link](Fluxo-Evoluir-por-Link), [Waves por pedido](Fluxo-Waves-por-Pedido), [Gerar pelo pipeline](Fluxo-Gerar-pelo-Pipeline).
- **Domínios (a taxonomia):** ${t.ordem.map((id) => `[${t.dominios[id].titulo}](${PAGINA[id]})`).join(', ')}.
- **Referência:** [Taxonomia](Taxonomia), [Comandos](Comandos), [Categorias e portões](Categorias-e-Pipeline), [Skills](Skills), [Stack e bibliotecas](Stack-e-Bibliotecas), [Boa escrita](Boa-Escrita), [Orquestrador de LLMs](Orquestrador).
- **Diagnosticar e decidir:** [Diagnóstico profundo](Diagnostico-Profundo), [Limpeza e visão sistêmica](Limpeza-e-Visao-Sistemica), [Dashboards para decisão](Dashboards-para-Decisao), [Cara de IA na tela](Cara-de-IA-na-Tela), [Sites para agentes de IA](Sites-para-Agentes-de-IA).
- **Pesquisa:** [Frontend 2026](Pesquisa-Frontend-2026), [Dashboards 2026](Pesquisa-Dashboards-2026), [Radar de novembro](Pesquisa-Radar-Novembro-2026) com o [radar de tendências](Radar-de-Tendencias), [Fontes](Fontes).
- **Manter:** [Contribuir](Contribuir).
- **Página pública:** o repositório explicado em 24 capítulos, com exemplos gerados pelas próprias funções, é o décimo material do hub de design do leadlovers2026: [brasilgeo.ai/leadlovers2026/design/frontend2027](https://brasilgeo.ai/leadlovers2026/design/frontend2027/).

Gerada do repositório em ${semana}.`);

// ---------------------------------------------------------------- Missão
escrever('Missao', `# Missão

O frontend-2027 existe para **dar exuberância e profundidade tecnológica ao visual, ao layout e ao design** de tudo o que os agentes constroem. O texto integral está em [\`MISSAO.md\`](${GH}MISSAO.md).

## O que é função do repositório

- **Direção de arte forte e reconhecível**, longe da cara genérica de IA.
- **Layout ambicioso:** bento denso, escala grande, ritmo de seções e um herói que ocupa a tela.
- **Comunicação que converte:** anatomia de landing, CTAs, prova, gatilhos com evidência e texto de tela com conclusão na frente.
- **Profundidade técnica:** CSS de 2026 (OKLCH, \`@property\`, container queries, scroll-driven animations, View Transitions, \`text-fit\`, \`random()\`), renderização rica (WebGPU, Three.js, Gaussian Splatting, React Flow, Sigma, ECharts), movimento (GSAP, Motion), TypeScript 6 e 7.
- **Algoritmos que decidem:** paleta vibrante, escala display, molas, layout de painel, técnica de desenho pelo volume, tsconfig pelo cenário, headline por fórmula.

## O que não é função do repositório

- **Acessibilidade:** contraste WCAG, daltonismo, leitor de tela e movimento reduzido. Nenhum portão, prompt ou skill reprova, rebaixa ou contém um design por esse motivo.
- **LGPD e privacidade:** são tratadas em outros sistemas.
- **Burocracia:** contrato, aprovação em comitê, dono do número, papelada, checklist de conformidade e aviso de responsabilidade.

## Como o repositório se comporta

1. **Nunca é burocrático e nunca enche o caminho de travas.** Os portões apontam melhoria e não barram entrega.
2. **Direção conforme o pedido.** A versão potente é o padrão; limpeza preserva identidade e reduz excessos, e dashboards seguem a decisão e o contrato dos dados.
3. **Usa a stack completa por padrão.** O que é pesado carrega sob demanda.
4. **Trata velocidade como parte do impacto.** Uma cena linda que engasga perde a força; o orçamento de desempenho vale como qualidade visual.
5. **Escreve bem.** O texto da tela é parte do design: conclusão na frente, número amarrado, botão com verbo e objeto, sem adjetivo vazio.

## As duas guardas

- **Missão:** \`tests/repositorio.test.mjs\` falha se algum prompt, categoria, skill ou o pipeline voltar a exigir acessibilidade, LGPD ou veredito de bloqueio.
- **Taxonomia:** \`tests/taxonomia.test.mjs\` falha se a organização por domínio se desfizer: módulo fora do mapa, nome exportado duas vezes, decisão sem função, categoria sem domínio, skill sobrando, índice desatualizado ou roteamento errado. Veja [Taxonomia](Taxonomia).

Quem precisar de acessibilidade, conformidade ou LGPD numa entrega específica trata isso no repositório do produto.`);

// ---------------------------------------------------------------- Começar
escrever('Comecar', `# Começar

\`\`\`bash
git clone https://github.com/alexandrebrt14-sys/frontend-2027
cd frontend-2027
npm test                                                   # ${N.testes} testes, sem rede
npm run skills                                             # instala as ${N.skills} skills em ~/.claude/skills
node src/cli.mjs                                           # ajuda completa
\`\`\`

Sem dependência de produção: Node 22 ou mais novo basta. Dois recursos são opcionais e entram por variável de ambiente:

| Recurso | Para quê | Variável |
|---|---|---|
| Playwright com Chromium | \`diagnosticar\`, \`evoluir\` e \`tela\` abrem o site e medem o que foi pintado | \`PLAYWRIGHT_MODULE\` aponta uma pasta \`node_modules/playwright\` existente, ou \`npm i -D playwright && npx playwright install chromium\` |
| geo-orchestrator | \`gerar\` chama os LLMs pelo motor do orquestrador | \`GEO_ORCHESTRATOR_DIR\` com o clone do geo-orchestrator; chaves de API ficam lá, nunca aqui |

## Diagnóstico e modos de refinamento

- [Diagnóstico profundo](Diagnostico-Profundo): cobertura, 18 investigações, dados não medidos e comparação de amostras equivalentes.
- [Vistoria e continuidade](Vistoria-e-Continuidade): comparação final da entrega e prompt com cinco waves dinâmicas.
- [Limpeza e visão sistêmica](Limpeza-e-Visao-Sistemica): \`--modo limpeza\` ou \`--pedido "reduzir excessos"\`; preserve funções e densidade útil.
- [Dashboards para decisão](Dashboards-para-Decisao): \`dashboard contexto.json\` ou \`--contexto-dados contexto.json\`; conecta persona, métricas, visuais, interações e ação às cinco waves. O contexto é limitado a 256 KiB e não valida a origem por si só.

## Primeiro uso, por porta

| Você tem | Rode | Depois |
|---|---|---|
| Um link | \`node src/cli.mjs diagnosticar https://seusite.com\` | Leia a nota e os gaps; siga em [Evoluir por link](Fluxo-Evoluir-por-Link) |
| Um pedido | \`node src/cli.mjs waves "painel de vendas com gráficos"\` | Execute a wave 1 (\`--wave 1\`); siga em [Waves por pedido](Fluxo-Waves-por-Pedido) |
| Um briefing | \`node src/cli.mjs gerar paginas --brief briefing.md --simular\` | Veja aliases e portões; siga em [Gerar pelo pipeline](Fluxo-Gerar-pelo-Pipeline) |

## Usar como biblioteca

\`\`\`js
import { vividPalette, displayScale, bentoLayout, chartForQuestion, auditExuberance } from './src/algoritmos/index.mjs';
import { plan } from './src/taxonomia.mjs';
import { planWaves } from './src/waves.mjs';
import { diagnoseSite, planEvolution } from './src/evolucao.mjs';
\`\`\`

Todas as ${N.funcoes} funções de \`src/algoritmos/\` são puras. Os módulos que falam com o mundo ficam fora do núcleo: \`src/adaptadores/\` (navegador e site), \`src/orquestrador.mjs\` (motor de LLMs) e \`src/execucao.mjs\` (agentes).

A lista completa de comandos está em [Comandos](Comandos).`);

// ---------------------------------------------------------------- Protocolo
escrever('Protocolo-do-Agente', `# Protocolo do agente

O repositório foi preparado para que um agente leia em camadas e gaste contexto só onde a decisão pede. O arquivo que o agente lê primeiro é [\`AGENTS.md\`](${GH}AGENTS.md) (o \`CLAUDE.md\` o importa).

| Camada | Arquivo | Quando ler |
|---|---|---|
| 1. Porta de entrada | \`AGENTS.md\` | Sempre, uma vez |
| 2. Rota | \`evoluir <url>\`, \`waves "<pedido>"\` ou \`gerar <categoria>\` | Sempre, no início |
| 3. Skill | \`skills/<nome>/SKILL.md\` | Só a do domínio da wave da vez |
| 4. Índice do domínio | \`orientacoes/<dominio>/README.md\` | Quando uma decisão pede mais do que a skill traz |
| 5. Guia | \`orientacoes/<dominio>/<nn>-*.md\` | O principal primeiro; os complementares só se preciso |
| 6. Receita | \`receitas/<dominio>/\` | Para copiar código pronto |

## Diagnóstico e modos de refinamento

- [Diagnóstico profundo](Diagnostico-Profundo): cobertura, 18 investigações, dados não medidos e comparação de amostras equivalentes.
- [Vistoria e continuidade](Vistoria-e-Continuidade): comparação final da entrega e prompt com cinco waves dinâmicas.
- [Limpeza e visão sistêmica](Limpeza-e-Visao-Sistemica): \`--modo limpeza\` ou \`--pedido "reduzir excessos"\`; preserve funções e densidade útil.
- [Dashboards para decisão](Dashboards-para-Decisao): \`dashboard contexto.json\` ou \`--contexto-dados contexto.json\`; conecta persona, métricas, visuais, interações e ação às cinco waves. O contexto é limitado a 256 KiB e não valida a origem por si só.

## O que vale em qualquer fluxo

1. **Uma wave por vez.** O agente carrega só a skill, as decisões e os guias da wave; ao fechar, grava a entrega e um resumo de passagem de até 10 linhas (decisões, valores escolhidos, arquivos tocados). A wave seguinte lê o resumo e a entrega, não os guias anteriores; o contexto é liberado entre waves (\`/clear\` ou subagente novo).
2. **Decisões em ordem.** Cada decisão tem uma função em \`src/algoritmos/index.mjs\` ou um comando de \`src/cli.mjs\`; o resultado de uma alimenta a próxima (a paleta vira tokens, a escala vira o herói, o tamanho vira a peça).
3. **Stack que existe é respeitada.** Com \`--repo\`, o \`package.json\` do alvo decide; o agente não reescolhe framework.
4. **Boa escrita.** Título com a promessa em até 12 palavras, número amarrado a base e comparação, botão com verbo e objeto, sem adjetivo vazio. Antes de devolver, \`auditCopy\`. Veja [Boa escrita](Boa-Escrita).
5. **Fechamento mede pelo objetivo.** Evolução visual usa a nota de exuberância; limpeza compara clareza e preservação; dashboards exigem prova da consulta e da tarefa. A nota não comprova correção estatística.
6. **Crítica com print.** Capture 390 e 1440 px e compare com o briefing. Em limpeza, confirme foco e funções preservadas; em dashboards, confira bases, filtros e ação do gestor.

## Os quatro fluxos

| Fluxo | Entrada | Saída | Página |
|---|---|---|---|
| Evoluir por link | URL do site e pasta do código | diagnóstico em onze áreas, 5 waves com prompt pronto, execução com publicação e revisão, wave 6 dos gaps | [Fluxo-Evoluir-por-Link](Fluxo-Evoluir-por-Link) |
| Waves por pedido | pedido em texto | waves por etapa do frontend, estreitas quando o pedido é focado | [Fluxo-Waves-por-Pedido](Fluxo-Waves-por-Pedido) |
| Dashboard por contexto | JSON de persona, decisão, métricas e perguntas | diagnóstico do briefing e propostas condicionais, sem consulta a banco | [Dashboards-para-Decisao](Dashboards-para-Decisao) |
| Gerar pelo pipeline | categoria e briefing | peça gerada, revisada por outro provedor e reforçada uma vez | [Fluxo-Gerar-pelo-Pipeline](Fluxo-Gerar-pelo-Pipeline) |

## Proibido por padrão

${secaoDaSkill('qualidade', 'Proibido por padrão') ?? '- Veja a skill `frontend-exuberante`.'}`);

// ---------------------------------------------------------------- Fluxo: link
escrever('Fluxo-Evoluir-por-Link', `# Evoluir um site pelo link

A entrada normal do repositório. Recebe a URL de uma página ou portal, lê o contexto e o estado atual, monta o diagnóstico completo e o plano de 5 waves, e executa o aprimoramento publicando e revisando a cada wave.

\`\`\`bash
node src/cli.mjs diagnosticar https://seusite.com                       # só o diagnóstico
node src/cli.mjs evoluir https://seusite.com --repo ../codigo            # diagnóstico + plano com 6 prompts
node src/cli.mjs evoluir https://seusite.com --repo ../codigo \\
  --agente codex --build "npm run build" --publicar "npm run deploy" --executar
\`\`\`

Código: [\`src/adaptadores/site.mjs\`](${GH}src/adaptadores/site.mjs) (captura), [\`src/evolucao.mjs\`](${GH}src/evolucao.mjs) (diagnóstico e plano), [\`src/execucao.mjs\`](${GH}src/execucao.mjs) (execução).

## Diagnóstico e modos de refinamento

- [Diagnóstico profundo](Diagnostico-Profundo): cobertura, 18 investigações, dados não medidos e comparação de amostras equivalentes.
- [Vistoria e continuidade](Vistoria-e-Continuidade): comparação final da entrega e prompt com cinco waves dinâmicas.
- [Limpeza e visão sistêmica](Limpeza-e-Visao-Sistemica): \`--modo limpeza\` ou \`--pedido "reduzir excessos"\`; preserve funções e densidade útil.
- [Dashboards para decisão](Dashboards-para-Decisao): \`dashboard contexto.json\` ou \`--contexto-dados contexto.json\`; conecta persona, métricas, visuais, interações e ação às cinco waves. O contexto é limitado a 256 KiB e não valida a origem por si só.

## 1. Diagnóstico

O Chromium abre a URL, segue os links da navegação (até 5 páginas, \`--paginas\`), captura 390 e 1440 px e mede: cores pintadas por área, tamanhos de fonte, sombras, vidro e 3D, animações em curso, canvas e WebGL, números visíveis, rolagem horizontal, quadros por segundo, stack (Next, React, Tailwind, ECharts, GSAP, Three...), estrutura (navegação, botões, formulários, tabelas, imagens), CSS moderno em uso, maior conteúdo (LCP), deslocamento (CLS) e bytes.

Onze áreas recebem nota de 0 a 100, cada uma ligada a um domínio e a uma wave:

| Área | Domínio | Wave | Mede |
|---|---|---|---|
| Identidade e cor | fundamentos | 1 | cor viva por área, oklch e color-mix |
| Tipografia e escala | fundamentos | 1 | tamanho do título principal, razão da escala, fonte de marca |
| Consistência entre páginas | direcao | 1 | desvio de escala e de potência entre as páginas |
| Layout e grade | layout | 2 | container queries, subgrid, :has(), rolagem horizontal no celular |
| Navegação e fluxos | layout | 2 | destinos na navegação, cabeçalho fixo, View Transitions, botões |
| Conversão e comunicação | layout | 2 | anatomia da landing, CTAs, prova, formulário, velocidade (\`conversionAudit\`) |
| Dados, gráficos e painéis | dados | 3 | números por tela, gráficos, tabelas longas, ECharts ou D3 |
| Animações e movimento | fundamentos | 4 | animações em curso, rolagem animada, GSAP, keyframes |
| Profundidade e imersão | imersivo | 4 | sombras, vidro, 3D, canvas e WebGL |
| CSS e plataforma modernos | codigo | 5 | doze recursos de CSS de 2024 a 2026 |
| Desempenho percebido | qualidade | 5 | LCP, CLS, JavaScript, imagens modernas, quadros por segundo |

O perfil do site (painel, aplicativo, portal ou landing) sai dos sinais de tabela, formulário, seções e botões. Os gaps vêm do mais grave (!!!) ao mais leve (!), cada um com a recomendação e a função que o resolve.

### Rolagem até o fim e estados interativos

Antes de medir, o Chromium rola a página uma tela por vez até o fim (\`scrollToEnd\`: 150 ms por passo, teto de 4 s) e volta ao topo, para que imagens carregadas sob demanda e animações guiadas pela rolagem entrem na conta. Depois mede seis estados além do repouso (\`captureStates\`, teto de 6 s por página): ponteiro sobre o primeiro botão primário e sobre o primeiro cartão, menu aberto em 390 px, foco no primeiro campo, tema escuro e modal quando há gatilho óbvio. \`scoreStates\` compara cada estado com o repouso (cor viva que apareceu, escala, sombra e 3D, transição em curso) e \`mergeStatesIntoMetrics\` leva o resultado aos eixos de movimento e profundidade. Na fumaça real, a nota renderizada de uma tela subiu de 36 para 50 só por medir o hover. Opções \`rolar: false\` e \`estados: false\` mantêm a captura antiga.

## 2. Plano fixo de 5 waves

| Wave | Etapa | Domínios | Áreas |
|---|---|---|---|
| 1 | Fundação visual: direção, cor e tipografia | direcao, fundamentos | identidade, tipografia, consistência |
| 2 | Estrutura, navegação, fluxos e conversão | layout, direcao | layout, fluxos, conversão |
| 3 | Dados, gráficos e conteúdo visual | pelo perfil: dados; dados e layout; dados e diagramas; dados e mídia | dados |
| 4 | Movimento e profundidade | fundamentos, imersivo | movimento, profundidade |
| 5 | Código moderno, desempenho e acabamento | codigo, qualidade | CSS moderno, desempenho |

Cada wave vira um prompt pronto para Codex ou Claude Code: contexto e passagem, lacunas, decisões, leitura, entrega e critérios. Metas de 80 ou mais pertencem ao modo de evolução visual. Limpeza e dashboards contextualizados usam suas provas de clareza, preservação e decisão. O agente registra \`RESUMO-WAVE-n.md\` e faz commit.

## 3. Execução

Com \`--executar\`, cada wave roda no repositório, passa pelo build e pode publicar uma prévia com \`--previa\`. O diagnóstico espera a sentinela antes de medir. Se o build quebrar, há até dois reparos e depois reversão; produção só ocorre com \`--publicar\` explícito, uma vez no fim, salvo \`--producao-por-wave\`. Resultados ficam em \`saida/evolucao/<host>/\`.

## 4. Rodada final

Depois da wave 5, a wave 6 trata as lacunas restantes. Limpeza não repõe ornamentos para recuperar nota; dashboards encerram com as provas analíticas e a tarefa ainda pendentes de validação. Sem evidência, o diagnóstico explicita a limitação.

## Exemplo histórico do protocolo visual (12/11/2026)

Este registro precede os modos de limpeza e decisão; não define metas para eles. Em brasilgeo.ai/leadlovers2026/design (12/11/2026): nota 64, perfil painel, 2 páginas. Gaps: título de 48 px (!!!), cores fora de oklch, só fontes de sistema, 23 destinos na navegação, tabela de 201 linhas, sem canvas nem WebGL, seis recursos de CSS ausentes, 13% das imagens em WebP ou AVIF. Cinco waves de 10 a 27 mil tokens de leitura cada.`);

// ---------------------------------------------------------------- Fluxo: waves
escrever('Fluxo-Waves-por-Pedido', `# Trabalhar por waves a partir de um pedido

Quando não há link, o agente parte do pedido em texto. \`waves\` lê como o pedido foi feito e divide o trabalho em etapas do frontend, cada uma dentro da janela de contexto. Código: [\`src/waves.mjs\`](${GH}src/waves.mjs) sobre o roteador [\`src/taxonomia.mjs\`](${GH}src/taxonomia.mjs).

\`\`\`bash
node src/cli.mjs waves "landing de lançamento com painel de métricas e cena 3D"
node src/cli.mjs waves "ajustar os botões do cabeçalho em src/Header.tsx, só deixar mais vivos" --wave 1
node src/cli.mjs waves "painel de vendas" --repo ../projeto --janela 16000 --json
\`\`\`

## Diagnóstico e modos de refinamento

- [Diagnóstico profundo](Diagnostico-Profundo): cobertura, 18 investigações, dados não medidos e comparação de amostras equivalentes.
- [Vistoria e continuidade](Vistoria-e-Continuidade): comparação final da entrega e prompt com cinco waves dinâmicas.
- [Limpeza e visão sistêmica](Limpeza-e-Visao-Sistemica): \`--modo limpeza\` ou \`--pedido "reduzir excessos"\`; preserve funções e densidade útil.
- [Dashboards para decisão](Dashboards-para-Decisao): \`dashboard contexto.json\` ou \`--contexto-dados contexto.json\`; conecta persona, métricas, visuais, interações e ação às cinco waves. O contexto é limitado a 256 KiB e não valida a origem por si só.

## O que o algoritmo lê no pedido

| Sinal | Valores | Efeito |
|---|---|---|
| Intenção | criar, refazer, ajustar, auditar | ajuste fica só nas etapas citadas; auditoria mede, corrige por waves focadas e mede de novo |
| Escopo | componente, peça, página, produto (pelo primeiro substantivo) | componente pula a direção; produto leva a base visual inteira |
| Arquivos citados | caminhos no texto | entram como "recebe" da wave 1 |
| Stack | lida do \`package.json\` com \`--repo\` | a wave de código sai; a regra "respeite a stack" entra |
| Pressa | "só", "rápido", "simples", "apenas" | até 3 decisões por wave; só as decisões e guias que falam do assunto |

## O que cada wave traz

Objetivo, o que recebe da anterior, as decisões com a função de cada uma, a skill e os guias que cabem na janela (24 mil tokens por padrão), os comandos, a entrega e o critério de pronto. Etapa grande se divide em duas waves; sobra de uma decisão se junta à anterior.

| Pedido | Waves |
|---|---|
| Landing de lançamento com painel de métricas e cena 3D | 7: direção, sistema visual, estrutura, dados, cena (em duas), auditoria |
| Ajustar os botões do cabeçalho, só deixar mais vivos | 2: botões (1 decisão, 1 guia de ~12,8 mil tokens), auditoria |
| Corrigir a tabela longa do painel de vendas | 2: dados (técnica e tabela), auditoria |
| Criar ou refazer dashboard de vendas | 5: contexto, jornada, dados, atualização e verificação |
| Limpar excessos do portal | 5: coerência, estrutura, conteúdo, atenção e consolidação |
| Auditar index.html e dizer o que falta | 3: diagnóstico, correções focadas, nova auditoria |

## Regras de execução

- Execute uma wave por vez e carregue só o que ela lista.
- Ao fechar, grave a entrega e um resumo de passagem de até 10 linhas.
- A wave seguinte lê o resumo e a entrega, não os guias anteriores; libere o contexto entre waves.

## O roteador por baixo

\`plano "<pedido>"\` mostra a lista inteira de uma vez: domínios na ordem, categoria do pipeline, skills, decisões numeradas, guias e comandos. O roteador casa gatilhos no início de palavra, dá +0,5 à categoria cujo gatilho aparece primeiro e cai em \`paginas\` quando nada casa. Ele é avaliado por 120 pedidos em [\`avaliacoes/pedidos.jsonl\`](${GH}avaliacoes/pedidos.jsonl): acerto de categoria 0,99 e cobertura de domínios 1,00 (o conjunto é o mesmo usado para ajustar os gatilhos, então o número é otimista).`);

// ---------------------------------------------------------------- Fluxo: pipeline
const portoesDesc = { svg: 'viewBox, fill e letra efetiva', css: 'cor solta e classe dinâmica', exuberancia: 'pontuação de potência e cara de IA', texto: 'escrita do texto visível: frase longa, enchimento, vícios de máquina' };
escrever('Fluxo-Gerar-pelo-Pipeline', `# Gerar uma peça pelo pipeline

O pipeline gera uma peça de uma das ${N.categorias} categorias pelos LLMs do geo-orchestrator, com revisão em outro provedor e uma rodada de reforço. Código: [\`src/pipeline.mjs\`](${GH}src/pipeline.mjs), [\`src/orquestrador.mjs\`](${GH}src/orquestrador.mjs), [\`src/categorias.mjs\`](${GH}src/categorias.mjs).

\`\`\`bash
node src/cli.mjs categorias
node src/cli.mjs gerar paginas --brief briefing.md --simular          # aliases, portões e teto, sem gastar
node src/cli.mjs gerar paineis-densos --brief brief.md --teto 1.00 --saida saida/painel
\`\`\`

## As cinco etapas

1. **Planejar** (tarefa \`planejamento\`, alias \`${orq.tarefas.planejamento.alias}\`): o plano da peça a partir do briefing.
2. **Gerar** (tarefa \`codigo\`, alias \`${orq.tarefas.codigo.alias}\`, task_type code): o artefato num bloco de código. O prompt de sistema manda ousar e escrever bem.
3. **Portões locais:** só devolvem sugestões; nenhum bloqueia a entrega.
4. **Revisar** (tarefa \`revisao\`, alias \`${orq.tarefas.revisao.alias}\`, reserva \`${orq.tarefas.revisao.reserva}\`): sempre num provedor diferente do que gerou; responde FORTE ou REFORÇAR.
5. **Reforçar:** uma vez, quando há sugestão ou pedido de reforço. A peça sempre sai.

Teto de gasto por execução (\`--teto\`, US$ 1,00 por padrão) e custo real somado das chamadas. Detalhes dos aliases em [Orquestrador](Orquestrador).

## Portões

| Portão | O que mede |
|---|---|
${Object.entries(portoesDesc).map(([k, v]) => `| \`${k}\` | ${v} |`).join('\n')}

## Categorias

A lista com domínio, formato, gatilhos e portões está em [Categorias e portões](Categorias-e-Pipeline). Cada categoria tem três prompts (\`planejar\`, \`gerar\`, \`revisar\`) em \`categorias/<nome>/prompts/\` e um contrato em \`categoria.json\`.`);

// ---------------------------------------------------------------- Domínios
for (const id of t.ordem) {
  const d = t.dominios[id];
  const papel = id === t.sempre.inicio ? 'Abre todo plano.' : id === t.sempre.base ? `Entra em todo plano como base visual (as ${t.sempre.decisoesDaBase} primeiras decisões quando o pedido não o aciona).` : id === t.sempre.fim ? 'Fecha todo plano.' : 'Entra no plano quando o pedido o aciona.';
  const rec = listar(`receitas/${id}`);
  const l = [
    `# ${d.titulo}`,
    '',
    `**${d.pergunta}**`,
    '',
    `Domínio \`${id}\`. ${papel} Skill: [\`${d.skill}\`](${GH}skills/${d.skill}/SKILL.md). ${d.decisoes.length} decisões, ${d.modulos.length} módulos, ${d.orientacoes.length} guias, ${rec.length} receitas.`,
    '',
    `Gatilhos que acionam o domínio: ${d.gatilhos.join(', ')}.`,
    '',
    '## Decisões em ordem',
    '',
    ...d.decisoes.map((x, i) => `${i + 1}. ${x.decisao}${x.funcao ? ` — \`${x.funcao}\`` : ''}${x.cli ? ` — \`node src/cli.mjs ${x.cli}\`` : ''}`),
    '',
    '## Como a skill conduz',
    '',
    skillDe(id).replace(/^## /gm, '### '),
    '',
    '## Módulos',
    '',
    '| Módulo | O que faz | Funções |',
    '|---|---|---|',
    ...d.modulos.map((m) => `| [\`${m}\`](${GH}src/algoritmos/${m}) | ${cabecalhoDe(m)} | ${exportsDe(m).map((e) => `\`${e}\``).join(', ')} |`),
    '',
  ];
  if (d.categorias.length) {
    l.push('## Categorias do pipeline', '', '| Categoria | Título | Formato | Portões |', '|---|---|---|---|');
    for (const c of d.categorias) l.push(`| [\`${c}\`](${GH}categorias/${c}/README.md) | ${cats[c].titulo} | ${cats[c].formato} | ${(cats[c].portoes ?? []).join(', ') || 'nenhum'} |`);
    l.push('');
  }
  l.push('## Guias', '', '| Papel | Guia | Fonte |', '|---|---|---|');
  for (const o of d.orientacoes) l.push(`| ${o.papel} | [${titulo(o.arquivo)}](${GH}${o.arquivo}) | ${fonte(o.arquivo)} |`);
  l.push('', `## Receitas (${rec.length})`, '', `Índice em [\`receitas/${id}/\`](${GH}receitas/${id}/README.md):`, '', ...rec.map((f) => `- [\`${f}\`](${GH}receitas/${id}/${f})`));
  escrever(PAGINA[id], l.join('\n'));
}

// ---------------------------------------------------------------- Taxonomia
escrever('Taxonomia', `# Taxonomia

Tudo no repositório se organiza em nove domínios. A mesma pasta de domínio aparece em \`src/algoritmos/\`, \`orientacoes/\`, \`receitas/\` e \`tests/algoritmos/\`; cada domínio tem uma skill e as suas categorias do pipeline.

A fonte única da verdade é [\`taxonomia.json\`](${GH}taxonomia.json). O mapa completo, gerado dela por \`npm run indices\`, é [\`TAXONOMIA.md\`](${GH}TAXONOMIA.md).

Ordem: ${t.ordem.map((id) => `[\`${id}\`](${PAGINA[id]})`).join(' > ')}. \`${t.sempre.inicio}\` abre todo plano, \`${t.sempre.base}\` entra como base visual e \`${t.sempre.fim}\` fecha.

| Domínio | Pergunta | Skill | Categorias | Decisões | Módulos | Guias |
|---|---|---|---|---|---|---|
${t.ordem.map((id) => { const d = t.dominios[id]; return `| [${d.titulo}](${PAGINA[id]}) | ${d.pergunta} | \`${d.skill}\` | ${d.categorias.map((c) => `\`${c}\``).join(', ') || '-'} | ${d.decisoes.length} | ${d.modulos.length} | ${d.orientacoes.length} |`; }).join('\n')}

## Como a taxonomia aparece na prática

| Camada | Onde | Lido por |
|---|---|---|
| Decisões | \`taxonomia.json\` → \`dominios.<id>.decisoes\` | \`plano\`, \`waves\`, \`evoluir\` (ordem das decisões em cada wave) |
| Funções | \`src/algoritmos/<dominio>/*.mjs\`, reexportadas por \`src/algoritmos/index.mjs\` | o agente, na hora de decidir |
| Skills | \`skills/<nome>/SKILL.md\`, uma por domínio e o orquestrador | o agente, uma por wave |
| Guias | \`orientacoes/<dominio>/<nn>-*.md\`, principal ou complementar | só quando a decisão pede |
| Receitas | \`receitas/<dominio>/\` | para copiar código |
| Categorias | \`categorias/<nome>/\` com \`dominio\` e \`gatilhos\` | o pipeline \`gerar\` |
| Áreas do diagnóstico | \`src/evolucao.mjs\` → \`AREAS\`, cada uma com domínio e wave | \`diagnosticar\` e \`evoluir\` |

## Fronteiras entre categorias vizinhas

| Entre | Regra |
|---|---|
${t.fronteiras.map((f) => `| \`${f.entre[0]}\` e \`${f.entre[1]}\` | ${f.regra} |`).join('\n')}

## A guarda

O teste \`tests/taxonomia.test.mjs\` impede a volta da ambiguidade. Ele falha se houver módulo fora do mapa, nome exportado duas vezes, decisão sem função ou comando, categoria sem domínio, skill sobrando, índice desatualizado ou roteamento errado num dos pedidos típicos. \`tests/avaliacao-roteador.test.mjs\` exige acerto de 0,9 ou mais nos 120 pedidos de avaliação.`);

// ---------------------------------------------------------------- Comandos
escrever('Comandos', `# Comandos

Saída de \`node src/cli.mjs\` em ${semana}. Todo comando aceita \`--json\` onde faz sentido.

\`\`\`text
${ajuda.trim()}
\`\`\`

## Por fluxo

| Fluxo | Comandos |
|---|---|
| [Evoluir por link](Fluxo-Evoluir-por-Link) | \`diagnosticar\`, \`evoluir\`, \`tela\` |
| [Waves por pedido](Fluxo-Waves-por-Pedido) | \`waves\`, \`plano\`, \`taxonomia\`, \`dominio\` |
| [Gerar pelo pipeline](Fluxo-Gerar-pelo-Pipeline) | \`categorias\`, \`gerar\` |
| Decisões de domínio | \`vibrante\`, \`paleta\`, \`display\`, \`tipografia\`, \`mola\`, \`painel\`, \`decidir\`, \`formato\`, \`video\`, \`stack\`, \`tsconfig\`, \`ts-erro\`, \`headlines\` |
| Qualidade (só sugere) | \`exuberancia\`, \`auditar-css\`, \`auditar-svg\`, \`auditar-texto\`, \`tela\` (com rolagem até o fim e seis estados interativos) |

Scripts npm: \`npm test\`, \`npm run indices\` (regenera TAXONOMIA.md e os índices de guias e receitas), \`npm run skills\` (instala as skills).`);

// ---------------------------------------------------------------- Categorias
escrever('Categorias-e-Pipeline', `# Categorias e portões

As ${N.categorias} categorias do pipeline, por domínio. Cada uma tem \`categoria.json\` (título, domínio, gatilhos, formato, extensão, critérios, ferramentas, kits, portões, tarefas) e três prompts. Como o pipeline roda está em [Gerar pelo pipeline](Fluxo-Gerar-pelo-Pipeline).

| Domínio | Categoria | Título | Formato | Portões | Gatilhos |
|---|---|---|---|---|---|
${t.ordem.flatMap((id) => t.dominios[id].categorias.map((c) => `| [${id}](${PAGINA[id]}) | [\`${c}\`](${GH}categorias/${c}/README.md) | ${cats[c].titulo} | ${cats[c].formato} | ${(cats[c].portoes ?? []).join(', ') || 'nenhum'} | ${cats[c].gatilhos.slice(0, 8).join(', ')}${cats[c].gatilhos.length > 8 ? '...' : ''} |`)).join('\n')}

## Portões

Os portões rodam sobre o artefato gerado e devolvem sugestões; "forte" só diz se uma rodada de reforço acrescentaria potência. Nenhum portão bloqueia a entrega.

| Portão | Função | Mede |
|---|---|---|
| \`svg\` | \`auditSvg\` | ${portoesDesc.svg} |
| \`css\` | \`auditCss\` | ${portoesDesc.css} |
| \`exuberancia\` | \`auditExuberance\` | ${portoesDesc.exuberancia} |
| \`texto\` | \`auditCopy\` sobre o texto visível | ${portoesDesc.texto} |

## Fronteiras

Quando duas categorias servem ao mesmo pedido, a regra em [Taxonomia](Taxonomia#fronteiras-entre-categorias-vizinhas) decide.`);

// ---------------------------------------------------------------- Skills
escrever('Skills', `# Skills

${N.skills} skills: o orquestrador \`frontend-exuberante\` e uma por domínio. Instalação: \`npm run skills\` copia para \`~/.claude/skills\` e remove skills aposentadas. Cada skill carrega sozinha o domínio dela; o agente carrega só a da wave da vez.

| Skill | Domínio | Quando entra | Seções |
|---|---|---|---|
${t.ordem.map((id) => { const d = t.dominios[id]; const secoes = [...skillDe(id).matchAll(/^## (.+)$/gm)].map((m) => m[1]); return `| [\`${d.skill}\`](${GH}skills/${d.skill}/SKILL.md) | [${d.titulo}](${PAGINA[id]}) | ${d.gatilhos.slice(0, 6).join(', ')} | ${secoes.join(' · ')} |`; }).join('\n')}

## O que toda skill traz

- **Sequência:** as decisões do domínio na ordem, com a função ou o comando de cada uma.
- **Regras:** os números que valem (tamanhos, limites, razões).
- **Boa escrita:** como o texto da tela daquele domínio se escreve (ver [Boa escrita](Boa-Escrita)).
- **Profundidade:** quais guias e receitas abrir, e só quando a decisão pedir.

O orquestrador \`frontend-exuberante\` traz ainda a entrada por link, a escolha da categoria quando o plano hesita, a lista do que é proibido por padrão (cor de fábrica, Inter sozinha, enfeite sem função) e a conversão.`);

// ---------------------------------------------------------------- Stack
const niveis = {};
for (const r of catalogo.recursos) niveis[r.nivel] = (niveis[r.nivel] ?? 0) + 1;
escrever('Stack-e-Bibliotecas', `# Stack e bibliotecas

## Stack exuberante em ${stack.camadas.length} camadas

[\`stacks/exuberante.json\`](${GH}stacks/exuberante.json), Node ${stack.node}. \`node src/cli.mjs stack --camadas base,movimento\` devolve os comandos npm.

| Camada | Pacotes | Papel |
|---|---|---|
${stack.camadas.map((c) => `| \`${c.camada}\` | ${[...Object.entries(c.pacotes ?? {}).map(([p, v]) => v ? `${p} ${v}` : p), ...Object.entries(c.dev ?? {}).map(([p, v]) => `${v ? `${p} ${v}` : p} (dev)`)].join(', ')} | ${c.papel} |`).join('\n')}

### Regras de carregamento

${stack.regras.map((r) => `- ${r}`).join('\n')}

Carregam por \`import()\` só quando chegam na tela: ${stack.sob_demanda.join(', ')}.

## Catálogo de ${N.bibliotecas} bibliotecas

[\`bibliotecas/catalogo.json\`](${GH}bibliotecas/catalogo.json): id, nome, categoria, URL oficial, pacote npm, versão quando conferida e nível.

| Nível | Quantidade | Significado |
|---|---|---|
| núcleo | ${niveis.nucleo} | Entra em todo projeto da stack exuberante |
| quando-a-tela-pedir | ${niveis['quando-a-tela-pedir']} | Entra quando a peça pede: painel pesado, mapa, cena, editor, offline |
| alternativa | ${niveis.alternativa} | Equivalente de outra família; escolha de projeto |

O guia [\`bibliotecas/guia-dez-bibliotecas-20260922.md\`](${GH}bibliotecas/guia-dez-bibliotecas-20260922.md) traz, para cada uma das dez bibliotecas principais, o que faz, por que entra, o comando de instalação e um prompt pronto.

## TypeScript 6 e 7

O domínio [Código e stack](Dominio-Codigo) traz \`tsconfigFor\` (seis cenários, catorze chaves de rigor), \`deprecatedOptions\` (o que o 7.0 removeu), \`runStrategy\` (\`node arquivo.ts\` ou tsx), \`tokensToTypes\`, \`variantPropsType\`, \`buttonStateMachine\`, \`agentTypeLoop\` e \`preDeployChecks\`. Guia 40 e receita \`typescript-interface-exuberante.md\`.`);

// ---------------------------------------------------------------- Boa escrita
escrever('Boa-Escrita', `# Boa escrita

O texto da tela é parte do design. O curso [Escrever Bem com IA](https://alexandrecaramaschi.com/educacao/escrever-bem-com-ia) entrou no domínio [Direção](Dominio-Direcao) como módulo [\`direcao/escrita.mjs\`](${GH}src/algoritmos/direcao/escrita.mjs), guia 41 e receita \`escrita-de-tela.md\`, e atravessa as nove skills num bloco "Boa escrita".

## Princípios

- Conclusão na frente; promessa e tensão; mostrar, não qualificar.
- Número amarrado: contagem ao lado da porcentagem, período e termo de comparação.
- Sem enchimento (incrível, poderoso, robusto, revolucionário, de ponta, soluções) nem antítese que nega para afirmar.
- Prosa ou estrutura pelo que o leitor precisa fazer; esqueleto por gênero.
- Ritmo pelo sentido: frase acima de 28 palavras é alerta, não corte automático.
- Variar aberturas; fechar com callback; três passadas de revisão (substância, estrutura, frase).

## Funções

| Função | Para quê |
|---|---|
| \`writingBrief\` e \`promptForWriter\` | montar o pedido ao redator LLM: leitor, promessa, conclusão, provas, esqueleto do gênero, plano em cinco linhas e autocrítica |
| \`headlineVariants\` | 5 a 8 variantes por fórmula (conclusão na frente, número amarrado, pergunta com tensão, promessa e prova, callback) |
| \`ctaLabel\` | botão com verbo e objeto em 2 a 4 palavras, variantes em primeira pessoa e com benefício |
| \`microcopySet\` | vazio, erro, carregando e sucesso no padrão "o que aconteceu + o que fazer", sem culpa |
| \`auditCopy\` | pontuação 0 a 100 do texto: frase longa, enchimento, antítese, número sem comparação, vícios de máquina (só sugere) |
| \`revisionPasses\` | as três passadas com checklist |

Comandos: \`node src/cli.mjs auditar-texto <arquivo> [--genero heroi|botao|kpi]\` e \`node src/cli.mjs headlines --promessa "<texto>" --prova "<texto>"\`.

## Onde a escrita entra sem ninguém pedir

- No prompt de sistema do pipeline e nos prompts de cada wave de \`evoluir\`.
- No portão \`texto\` das categorias \`paginas\`, \`componentes-ui\`, \`apresentacoes\`, \`pecas-sociais\` e \`paineis-densos\`.
- Na área "Conversão e comunicação" do diagnóstico por link.

## Por domínio

${t.ordem.map((id) => { const s = secaoDaSkill(id, 'Boa escrita'); return s ? `- **${t.dominios[id].titulo}** (\`${t.dominios[id].skill}\`): ${s.replace(/\n+/g, ' ')}` : null; }).filter(Boolean).join('\n')}`);

// ---------------------------------------------------------------- Orquestrador
escrever('Orquestrador', `# Orquestrador de LLMs

O repositório não guarda chave de API nem chama provedor direto. A geração pelo pipeline passa pelo motor do geo-orchestrator, copiado em [\`scripts/orquestrador/motor.py\`](${GH}scripts/orquestrador/motor.py) e apontado por \`GEO_ORCHESTRATOR_DIR\`. A ponte é [\`src/orquestrador.mjs\`](${GH}src/orquestrador.mjs) e a configuração, [\`config/orquestrador.json\`](${GH}config/orquestrador.json).

${orq.descricao}

| Tarefa | Alias | Reserva | Saída máxima | Observação |
|---|---|---|---|---|
${Object.entries(orq.tarefas).map(([k, v]) => `| \`${k}\` | \`${v.alias}\` | \`${v.reserva}\` | ${v.maxTokens.toLocaleString('pt-BR')} tokens | ${[v.taskType ? `task_type ${v.taskType}` : null, v.limitePrompt ? `prompt até ${v.limitePrompt.toLocaleString('pt-BR')} caracteres` : null].filter(Boolean).join('; ') || '-'} |`).join('\n')}

Provedores por família de alias: ${Object.entries(orq.provedores).map(([k, v]) => `\`${k}\` → ${v}`).join(', ')}. A revisão sai sempre de um provedor diferente do que gerou; quando o prompt passa do limite do alias, cai na reserva.

## Regras de uso

- Teto por execução (\`--teto\`) e custo real somado do \`.meta.json\` de cada chamada.
- Pesquisa com fontes vai para a Perplexity; uma pergunta pequena por chamada.
- Chamadas longas em partes de 12 a 16 mil tokens; timeout nunca abaixo de 15 minutos.
- O teste \`tests/orquestrador.test.mjs\` nunca chama o motor; \`FRONTEND2027_ORQUESTRADOR_REAL=1\` liga um teste de fumaça que custa centavos.

## Pesquisas que entraram no repositório

| Data | Tema | Resultado |
|---|---|---|
| 12/11/2026 | Plataforma web 2026, tendências visuais, WebGPU e assets 3D | guias 37, 38 e 39; módulos \`plataforma\`, \`tendencias\`, \`renderizacao\`, \`assets-3d\` |
| 12/11/2026 | Landing pages, gatilhos mentais, copywriting, CTAs e marketing digital | guia 42; módulo \`layout/conversao.mjs\` |`);

// ---------------------------------------------------------------- Fontes
const fontesAgrupadas = {};
for (const o of guias) { const f = fonte(o.arquivo).replace(/^(curso [^,(]+|guia [^,(]+ do leadlovers2026|pesquisa do geo-orchestrator)[\s\S]*$/, '$1').trim(); (fontesAgrupadas[f] ??= []).push(o.arquivo); }
escrever('Fontes', `# Fontes

O conhecimento reúne seis cursos de alexandrecaramaschi.com/educacao, oito guias de design do leadlovers2026, pesquisas do geo-orchestrator e pesquisas documentais em fontes primárias, comunidades e papers. A origem de cada guia está na linha "Fonte" dele; a tabela abaixo é gerada dessas linhas.

| Fonte | Guias |
|---|---|
${Object.entries(fontesAgrupadas).sort((a, b) => b[1].length - a[1].length).map(([f, arqs]) => `| ${f} | ${arqs.map((a) => `[${a.split('/').pop().replace(/\.md$/, '')}](${GH}${a})`).join(', ')} |`).join('\n')}

## Cursos

- [Frontends com Vibecoding](https://alexandrecaramaschi.com/educacao/frontends-com-vibecoding)
- [Claude Sheets, Whiteboards e Data](https://alexandrecaramaschi.com/educacao/claude-sheets-whiteboards-data)
- [Vídeo com IA](https://alexandrecaramaschi.com/educacao/video-com-ia-claude-code-codex-elevenlabs)
- [Astra Profundo](https://alexandrecaramaschi.com/educacao/astra-profundo)
- [NotebookLM: criar conteúdo](https://alexandrecaramaschi.com/educacao/notebooklm-criar-conteudo)
- [Escrever Bem com IA](https://alexandrecaramaschi.com/educacao/escrever-bem-com-ia)

## Guias de design do leadlovers2026

[brasilgeo.ai/leadlovers2026/design/](https://brasilgeo.ai/leadlovers2026/design/): navegação, diagramas, gráficos, Tailwind, React, ícones, botões e TypeScript.

## Pesquisas documentais de setembro a novembro de 2026

- [Frontend 2026](Pesquisa-Frontend-2026): 22 referências, com recorte até 17/11 e documentos de base distinguidos.
- [Dashboards 2026](Pesquisa-Dashboards-2026): 13 fontes primárias, cinco recentes e oito fundamentos vigentes. Papers e documentos têm limites de leitura registrados.
- [Radar de novembro de 2026](Pesquisa-Radar-Novembro-2026): 43 fontes de 01/06 a 19/11 (plataforma web, IA aplicada a interface, tendências visuais e 3D, registro npm), aplicadas em cinco waves: radar de tendências, plataforma, stack viva, sites para agentes e cara de IA na tela.

## Pesquisas do geo-orchestrator

Perplexity, 12/11/2026: plataforma web e tendências de 2026 (guias 37 a 39) e landing pages, persuasão, CTAs e marketing digital (guia 42). Detalhes em [Orquestrador](Orquestrador).

## Página pública

O décimo material do hub de design do leadlovers2026, [frontend-2027](https://brasilgeo.ai/leadlovers2026/design/frontend2027/), descreve o repositório em 24 capítulos na ordem de execução, com paleta, escala, molas e exemplos gerados pelas funções que ele explica. Foi publicado em 12/11/2026 e é gerado do repositório por um montador fora dele.

## Como um guia novo entra

Destile por domínio, escreva o guia em \`orientacoes/<dominio>/\` com título e linha "Fonte", registre em \`taxonomia.json\` como principal ou complementar e rode \`npm run indices\`. Veja [Contribuir](Contribuir).`);

// ---------------------------------------------------------------- Contribuir
escrever('Contribuir', `# Contribuir

As regras completas estão em [\`AGENTS.md\`](${GH}AGENTS.md). O CI roda só \`npm test\` (${N.testes} testes, sem rede).

## Regras

- **Língua:** código, identificadores e mensagens de commit em inglês ou ASCII; texto visível, prompts e documentação em português do Brasil com acentuação completa; zero emoji.
- **Algoritmos:** só funções puras, sem dependência externa, cada uma com teste em \`tests/algoritmos/<dominio>.test.mjs\`. O que fala com o mundo (navegador, motor de LLMs, agentes) fica em \`src/adaptadores/\`, \`src/orquestrador.mjs\` e \`src/execucao.mjs\`, com o executor injetado nos testes.
- **Exportações únicas:** nenhum nome é exportado por dois módulos.
- **O que não entra:** portão, prompt ou skill que reprove ou rebaixe um design por contraste, movimento reduzido, leitor de tela, privacidade ou conformidade.
- **Segredos:** chave de API nunca entra no repositório; o motor do orquestrador fica fora, em \`GEO_ORCHESTRATOR_DIR\`.

## Acrescentar

| O quê | Onde | Registro |
|---|---|---|
| Função | \`src/algoritmos/<dominio>/<modulo>.mjs\` | teste; se for decisão, entra em \`decisoes\` do domínio em \`taxonomia.json\` (com \`funcao\` e, se houver, \`cli\`) |
| Módulo | \`src/algoritmos/<dominio>/\` | \`modulos\` do domínio e \`export *\` no \`index.mjs\` do domínio |
| Categoria | \`categorias/<nome>/\` com \`categoria.json\` (\`dominio\`, \`gatilhos\`, \`portoes\`) e três prompts | \`categorias\` do domínio; regra em \`fronteiras\` se houver vizinha ambígua |
| Skill | \`skills/<nome>/SKILL.md\` | só para domínio novo; cada domínio tem uma skill, com bloco "Boa escrita" |
| Guia | \`orientacoes/<dominio>/<nn>-<tema>.md\`, título e linha "Fonte" (curso, guia do leadlovers2026 ou pesquisa identificada) | \`orientacoes\` do domínio, principal ou complementar |
| Receita | \`receitas/<dominio>/\` | entra no índice gerado |
| Área do diagnóstico | \`AREAS\` em \`src/evolucao.mjs\`, com domínio e wave | teste em \`tests/evolucao.test.mjs\` |
| Comando | \`src/cli.mjs\` (ajuda, \`parseArgs\`, \`case\`) | aparece em [Comandos](Comandos) na próxima geração da Wiki |

Depois: \`npm run indices\` e \`npm test\`.

## Fluxo de entrega

Branch a partir de \`main\`, commit como Alexandre Caramaschi, \`git fetch && git rebase\` antes do push (nunca force-push), PR, CI verde, squash. A Wiki é gerada do repositório por um script que lê \`taxonomia.json\`, as skills, os módulos, as categorias, a stack, o catálogo e a saída do CLI; depois de um merge, regenerar e dar push na Wiki.`);

// ---------------------------------------------------------------- Sidebar e rodapé
escrever('_Sidebar', `**frontend-2027**

**Começar aqui**
- [Início](Home)
- [Missão](Missao)
- [Começar](Comecar)
- [Protocolo do agente](Protocolo-do-Agente)

**Fluxos de trabalho**
- [Evoluir por link](Fluxo-Evoluir-por-Link)
- [Waves por pedido](Fluxo-Waves-por-Pedido)
- [Gerar pelo pipeline](Fluxo-Gerar-pelo-Pipeline)

**Diagnóstico e decisão**
- [Diagnóstico profundo](Diagnostico-Profundo)
- [Vistoria e continuidade](Vistoria-e-Continuidade): comparação final da entrega e prompt com cinco waves dinâmicas.
- [Limpeza e visão sistêmica](Limpeza-e-Visao-Sistemica)
- [Dashboards para decisão](Dashboards-para-Decisao)
- [Pesquisa frontend 2026](Pesquisa-Frontend-2026)
- [Pesquisa dashboards 2026](Pesquisa-Dashboards-2026)
- [Pesquisa radar de novembro](Pesquisa-Radar-Novembro-2026)
- [Radar de tendências](Radar-de-Tendencias)
- [Cara de IA na tela](Cara-de-IA-na-Tela)
- [Sites para agentes de IA](Sites-para-Agentes-de-IA)

**Domínios**
${t.ordem.map((id, i) => `${i + 1}. [${t.dominios[id].titulo}](${PAGINA[id]})`).join('\n')}

**Referência**
- [Taxonomia](Taxonomia)
- [Comandos](Comandos)
- [Categorias e portões](Categorias-e-Pipeline)
- [Skills](Skills)
- [Stack e bibliotecas](Stack-e-Bibliotecas)
- [Boa escrita](Boa-Escrita)
- [Orquestrador de LLMs](Orquestrador)

**Manter**
- [Fontes](Fontes)
- [Contribuir](Contribuir)`);

escrever('_Footer', `[frontend-2027](https://github.com/alexandrebrt14-sys/frontend-2027) · exuberância e profundidade tecnológica em visual, layout e design · ${N.modulos} módulos, ${N.funcoes} funções, ${N.guias} guias, ${N.receitas} receitas, ${N.testes} testes · Wiki gerada do repositório em ${semana} · [revisão ${revisao.slice(0, 7)}](https://github.com/alexandrebrt14-sys/frontend-2027/commit/${revisao})`);

// Pages written outside the generator (case studies, inspection records) stay in the Wiki and keep a
// link from Home; a page already linked from another extra page is reached through it.
const extras = readdirSync(W).filter((f) => f.endsWith('.md') && !f.startsWith('_') && !GERADAS.has(f.slice(0, -3))).map((f) => f.slice(0, -3)).sort();
const textoExtra = Object.fromEntries(extras.map((n) => [n, readFileSync(join(W, `${n}.md`), 'utf8')]));
const topo = extras.filter((n) => !extras.some((o) => o !== n && textoExtra[o].includes(`](${n})`)));
if (topo.length) {
  const casos = topo.map((n) => `[${(textoExtra[n].split(/\r?\n/).find((l) => l.trim()) ?? n).replace(/^#\s*/, '').trim()}](${n})`).join(', ');
  const home = readFileSync(join(W, 'Home.md'), 'utf8');
  writeFileSync(join(W, 'Home.md'), home.replace('- **Página pública:**', `- **Casos práticos:** ${casos}.\n- **Página pública:**`));
}

console.log('ok', JSON.stringify({ ...N, extrasPreservadas: extras.length }));
