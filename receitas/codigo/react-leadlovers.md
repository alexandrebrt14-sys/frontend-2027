# Receitas de React do leadlovers2026
Fonte: guia React do leadlovers2026, brasilgeo.ai/leadlovers2026/design/react/ (2026), blocos do guia e das oficinas, literais. Regras e números em `orientacoes/codigo/33-react-leadlovers.md`.

Os blocos 1 a 11 vêm do guia sem alteração; os blocos 12 a 14 são trechos literais das oficinas (JavaScript nativo e CSS); o bloco 15 é um exemplo mínimo montado a partir do nome `variantes[variante]` citado no guia. Os ramos de menos movimento que aparecem em alguns blocos podem ser removidos sem afetar o resto do código.

## 1. Formulário com react-hook-form, Zod e validação no primeiro blur

Formulário a partir de 3 campos; `onTouched` valida no primeiro blur e depois a cada mudança, sem o custo do `onChange`.

```tsx
const { register, handleSubmit, formState: { errors, isSubmitting } } =
  useForm<Cadastro>({ resolver: zodResolver(cadastroSchema), mode: "onTouched" });
```

## 2. Espera que respeita o AbortSignal e fonte em partes

Transporte local de ensino que entrega um trecho por vez e para no abort; em produção, troque por `fetch(url, { signal })` lido em stream.

```js
// esperar-cancelavel.js
// Espera que respeita um AbortSignal e um transporte local de ensino.
// Em produção, troque localResponse por fetch(url, { signal }) e leia
// o corpo com response.body.getReader() para receber em partes.

export function esperar(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const aoAbortar = () => {
      clearTimeout(cronometro);
      signal.removeEventListener("abort", aoAbortar);
      reject(signal.reason); // DOMException "AbortError" por padrão
    };
    const cronometro = setTimeout(() => {
      signal.removeEventListener("abort", aoAbortar);
      resolve();
    }, ms);
    signal.addEventListener("abort", aoAbortar, { once: true });
  });
}

// Gerador assíncrono: entrega um trecho por vez e para no abort.
export async function* respostaLocal(assunto, falhar, signal) {
  const trechos = [
    `Briefing hipotético: ${assunto}.\n`,
    "Objetivo: revisar a clareza do formulário da campanha.\n",
    "Verificação: preencher pelo teclado e corrigir um campo inválido.\n",
    "Entrega: registrar o resultado local e o próximo ajuste."
  ];
  for (let i = 0; i < trechos.length; i += 1) {
    await esperar(650, signal);
    if (falhar && i === 2) throw new Error("Falha didática após dois trechos.");
    yield trechos[i];
  }
}
```

## 3. Gancho useOperacaoCancelavel: serial, controlador e limpeza

Um pedido ativo por vez; resposta de serial antigo é descartada antes de tocar o estado e o texto parcial fica.

```js
// useOperacaoCancelavel.js
// Um pedido ativo por vez, identificado por serial. Resposta de serial
// antigo é descartada antes de tocar o estado; o texto parcial fica.
import { useEffect, useRef, useState } from "react";

const INICIAL = { fase: "inicial", texto: "", recebidos: 0, serial: 0, erro: "" };

export function useOperacaoCancelavel(fonte) {
  const [vista, setVista] = useState(INICIAL);
  const ativo = useRef(null);   // { serial, controlador }
  const serial = useRef(0);
  const ultimoPedido = useRef(null);

  // Limpeza do Effect: sair da tela aborta o que estiver esperando.
  useEffect(() => () => { ativo.current?.controlador.abort(); ativo.current = null; }, []);

  async function executar(pedido) {
    ativo.current?.controlador.abort();           // cancela o anterior
    const tarefa = { serial: ++serial.current, controlador: new AbortController() };
    ativo.current = tarefa;
    ultimoPedido.current = pedido;
    setVista({ ...INICIAL, fase: "enviando", serial: tarefa.serial });
    try {
      for await (const trecho of fonte(pedido, tarefa.controlador.signal)) {
        if (ativo.current !== tarefa) return;      // serial antigo: descarta
        setVista((v) => ({ ...v, fase: "recebendo", texto: v.texto + trecho, recebidos: v.recebidos + 1 }));
      }
      if (ativo.current === tarefa) setVista((v) => ({ ...v, fase: "concluido" }));
    } catch (erro) {
      if (ativo.current !== tarefa) return;
      const cancelado = tarefa.controlador.signal.aborted;
      setVista((v) => ({ ...v, fase: cancelado ? "cancelado" : "falhou", erro: cancelado ? "" : String(erro.message || erro) }));
    } finally {
      if (ativo.current === tarefa) ativo.current = null;
    }
  }

  const cancelar = () => ativo.current?.controlador.abort();
  const repetir = () => { if (!ativo.current && ultimoPedido.current) executar(ultimoPedido.current); };
  const restaurar = () => {
    const anterior = ativo.current; ativo.current = null; // some antes de abortar
    anterior?.controlador.abort();
    ultimoPedido.current = null;
    setVista(INICIAL);
  };
  const pendente = vista.fase === "enviando" || vista.fase === "recebendo";
  return { vista, pendente, executar, cancelar, repetir, restaurar };
}
```

## 4. Componente OperacaoCancelavel

Tela da operação cancelável: seis fases, uma mensagem por fase, botões que se habilitam conforme a pendência.

```jsx
// OperacaoCancelavel.jsx  (no App Router do Next.js, comece com "use client";)
import { useState } from "react";
import { respostaLocal } from "./esperar-cancelavel";
import { useOperacaoCancelavel } from "./useOperacaoCancelavel";

const MENSAGENS = {
  inicial: "Estado inicial. Preencha o assunto e inicie a simulação.",
  enviando: "Enviando na simulação local.",
  recebendo: "Recebendo texto local. Você pode cancelar.",
  concluido: "Concluída localmente. Nenhum dado foi enviado.",
  cancelado: "Cancelada. O texto parcial foi preservado.",
  falhou: "A operação falhou. O texto parcial foi preservado."
};

export default function OperacaoCancelavel() {
  const [assunto, setAssunto] = useState("Campanha da escola Horizonte");
  const [falhar, setFalhar] = useState(false);
  const op = useOperacaoCancelavel((pedido, signal) => respostaLocal(pedido.assunto, pedido.falhar, signal));

  function enviar(evento) {
    evento.preventDefault();
    if (op.pendente || !assunto.trim()) return;
    op.executar({ assunto: assunto.trim(), falhar });
  }
  const rotulo = op.vista.serial ? `Operação ${op.vista.serial}: ` : "";
  const detalhe = op.vista.fase === "falhou" ? ` ${op.vista.erro}` : "";

  return (
    <section aria-label="Operação local cancelável">
      <form onSubmit={enviar}>
        <label>Assunto do briefing
          <input required maxLength={120} value={assunto} readOnly={op.pendente}
            onChange={(e) => setAssunto(e.target.value)} />
        </label>
        <label><input type="checkbox" checked={falhar} disabled={op.pendente}
          onChange={(e) => setFalhar(e.target.checked)} /> Simular falha após dois trechos</label>
        <button disabled={op.pendente}>Iniciar simulação</button>
        <button type="button" disabled={!op.pendente} onClick={op.cancelar}>Cancelar operação</button>
        <button type="button" disabled={op.pendente || op.vista.serial === 0} onClick={op.repetir}>Repetir o mesmo pedido</button>
        <button type="button" onClick={op.restaurar}>Restaurar exemplo</button>
      </form>
      {/* Uma mensagem por fase; o leitor de tela recebe só a mudança de estado. */}
      <p role="status">{rotulo}{MENSAGENS[op.vista.fase]}{detalhe}</p>
      <p>{op.vista.recebidos} de 4 trechos recebidos.</p>
      <pre role="region" aria-label="Texto recebido" aria-busy={op.pendente}>{op.vista.texto || "O texto de exemplo aparecerá aqui."}</pre>
    </section>
  );
}
```

## 5. Gancho useFlip (FLIP com Web Animations API)

Mede antes, deixa o React pintar a nova ordem, desloca de volta e anima até zero em 180 ms; cancela ao desmontar.

```js
// useFlip.js
// FLIP com a Web Animations API: First (mede antes), Last (React pinta a
// nova ordem), Invert (desloca de volta), Play (anima até zero).
// Cada animação é cancelada ao desmontar ou quando a preferência muda.
import { useEffect, useLayoutEffect, useRef } from "react";

export function useFlip(dependencia, { duracao = 180 } = {}) {
  const nos = useRef(new Map());          // id -> elemento
  const posicoes = useRef(new Map());     // id -> top medido no ciclo anterior
  const animacoes = useRef(new Set());
  const reduzido = useRef(false);

  // Registrador de ref: use em <li ref={registrar(item.id)}>.
  const registrar = (id) => (no) => { if (no) nos.current.set(id, no); else nos.current.delete(id); };
  const cancelarTudo = () => { animacoes.current.forEach((a) => a.cancel()); animacoes.current.clear(); };

  useEffect(() => {
    const consulta = matchMedia("(prefers-reduced-motion: reduce)");
    const ler = () => { reduzido.current = consulta.matches || document.documentElement.dataset.llxMotion === "reduce"; cancelarTudo(); };
    ler();
    consulta.addEventListener("change", ler);
    return () => { consulta.removeEventListener("change", ler); cancelarTudo(); };
  }, []);

  // Roda depois que o DOM foi reordenado e antes de o navegador pintar.
  useLayoutEffect(() => {
    cancelarTudo();
    const atuais = new Map();
    nos.current.forEach((no, id) => {
      const topo = no.getBoundingClientRect().top;
      const anterior = posicoes.current.get(id);
      atuais.set(id, topo);
      const delta = anterior === undefined ? 0 : anterior - topo;
      if (!reduzido.current && delta && typeof no.animate === "function") {
        const animacao = no.animate(
          [{ transform: `translateY(${delta}px)` }, { transform: "translateY(0)" }],
          { duration: duracao, easing: "ease-out" }
        );
        animacoes.current.add(animacao);
        animacao.onfinish = animacao.oncancel = () => animacoes.current.delete(animacao);
      }
    });
    posicoes.current = atuais;
  }, [dependencia, duracao]);

  return { registrar, nos };
}
```

## 6. Lista com identidade: foco por id, desfazer e FLIP

`key` pelo id, foco preso ao id, desfazer que restaura item e posição com o rascunho.

```jsx
// ListaComIdentidade.jsx  (no App Router do Next.js, comece com "use client";)
import { useLayoutEffect, useRef, useState } from "react";
import { useFlip } from "./useFlip";

const INICIAIS = [
  { id: "briefing", titulo: "Revisar proposta da escola" },
  { id: "formulario", titulo: "Conferir formulário da campanha" },
  { id: "material", titulo: "Preparar material da aula" }
];

export default function ListaComIdentidade() {
  const [itens, setItens] = useState(INICIAIS);
  const [removido, setRemovido] = useState(null);   // { item, posicao }
  const [aviso, setAviso] = useState("Edite uma tarefa e mude sua posição.");
  const { registrar, nos } = useFlip(itens);
  const focoId = useRef(null);                       // id que recebe foco após pintar
  const botaoDesfazer = useRef(null);

  // Foco preso ao id, nunca ao índice: o mesmo nó recebe o foco após mover.
  useLayoutEffect(() => {
    if (focoId.current === "desfazer") botaoDesfazer.current?.focus();
    else if (focoId.current) nos.current.get(focoId.current)?.querySelector("input")?.focus({ preventScroll: true });
    focoId.current = null;
  }, [itens, nos]);

  function mover(id, direcao) {
    const proximo = [...itens];
    const i = proximo.findIndex((it) => it.id === id);
    const destino = i + direcao;
    if (destino < 0 || destino >= proximo.length) return;
    [proximo[i], proximo[destino]] = [proximo[destino], proximo[i]];
    focoId.current = id;
    setItens(proximo);
    setAviso(`${id} movido para a posição ${destino + 1}.`);
  }
  function remover(id) {
    const i = itens.findIndex((it) => it.id === id);
    setRemovido({ item: itens[i], posicao: i });      // guarda o rascunho junto
    const restantes = itens.filter((it) => it.id !== id);
    focoId.current = "desfazer";
    setItens(restantes);
    setAviso(`${id} removido. Desfazer recupera o texto.`);
  }
  function desfazer() {
    if (!removido) return;
    const proximo = [...itens];
    proximo.splice(Math.min(removido.posicao, proximo.length), 0, removido.item);
    focoId.current = removido.item.id;
    setItens(proximo); setRemovido(null);
    setAviso(`${removido.item.id} restaurado com o rascunho.`);
  }
  const editar = (id, titulo) => setItens((atual) => atual.map((it) => (it.id === id ? { ...it, titulo } : it)));

  return (
    <section aria-label="Lista com identidade">
      <button ref={botaoDesfazer} disabled={!removido} onClick={desfazer}>Desfazer última exclusão</button>
      <p role="status">{aviso}</p>
      {!itens.length && <p>Lista vazia. Desfaça a última exclusão.</p>}
      <ul>
        {itens.map((item, i) => (
          <li key={item.id} ref={registrar(item.id)}>
            <label>Tarefa {item.id}
              <input value={item.titulo} maxLength={100} onChange={(e) => editar(item.id, e.target.value)} />
            </label>
            <button disabled={i === 0} onClick={() => mover(item.id, -1)} aria-label={`Subir ${item.id}`}>Subir</button>
            <button disabled={i === itens.length - 1} onClick={() => mover(item.id, 1)} aria-label={`Descer ${item.id}`}>Descer</button>
            <button onClick={() => remover(item.id)} aria-label={`Excluir ${item.id}`}>Excluir</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

## 7. Reordenar com View Transitions

Alternativa ao FLIP manual: nome único por item, foto antes e depois feita pelo navegador, com `flushSync` no React 19.

```js
// reordenar-com-view-transitions.js
// Alternativa ao FLIP manual: a View Transitions API tira a foto "antes",
// aplica a mudança de DOM e anima cada elemento nomeado até a posição "depois".
// Funciona em HTML puro, Astro ou dentro de flushSync no React.

export function reordenarAnimado(lista, novaOrdem, { reduzido = false } = {}) {
  const nos = new Map([...lista.children].map((no) => [no.dataset.itemId, no]));
  const aplicar = () => { for (const id of novaOrdem) lista.append(nos.get(id)); };

  // Sem suporte ou com menos movimento pedido: só reordena.
  if (reduzido || typeof document.startViewTransition !== "function") { aplicar(); return Promise.resolve(); }

  // Cada item precisa de um view-transition-name único e estável (o id).
  nos.forEach((no, id) => { no.style.viewTransitionName = `item-${id}`; });
  const transicao = document.startViewTransition(aplicar);
  return transicao.finished.finally(() => {
    nos.forEach((no) => { no.style.viewTransitionName = ""; });
  });
}

/* CSS mínimo que acompanha (um arquivo .css do projeto):
::view-transition-group(*) { animation-duration: 180ms; animation-timing-function: ease-out; }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none; }
}
*/

// Em React 19, envolva o setState em flushSync dentro do callback para que a
// foto "depois" seja tirada com o DOM já atualizado:
//   document.startViewTransition(() => flushSync(() => setItens(proximo)));
```

## 8. Revelação na rolagem com GSAP, ScrollTrigger e useGSAP

`useGSAP` desfaz tudo na desmontagem (inclusive no ciclo duplo do StrictMode) e `scrub` fica entre 0,5 e 1 s.

```jsx
"use client";
// RevelacaoNaRolagem.jsx
// Revelação presa à rolagem com GSAP + ScrollTrigger. O useGSAP desfaz tudo
// o que foi criado no escopo quando o componente desmonta, inclusive no
// ciclo duplo do StrictMode. gsap.matchMedia registra a animação só para
// quem não pediu menos movimento; os demais recebem a versão parada.
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function RevelacaoNaRolagem({ children, atraso = 0.5 }) {
  const raiz = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Os cartões sobem e aparecem conforme a pessoa rola; scrub entre
      // 0,5 e 1 s mantém o movimento preso ao gesto com chegada macia.
      gsap.from(".cartao", {
        y: 48,
        opacity: 0,
        stagger: 0.1,
        scrollTrigger: {
          trigger: raiz.current,
          start: "top 80%",
          end: "bottom 60%",
          scrub: Math.min(1, Math.max(0.5, atraso))
        }
      });
    });
    // Nada a devolver: o useGSAP reverte os tweens e o ScrollTrigger sozinho.
  }, { scope: raiz, dependencies: [atraso] });

  return <section ref={raiz}>{children}</section>;
}
```

## 9. Gancho useRolagemSuave: scrub nativo sem GSAP

Interpolação exponencial com `tau = atraso/3`, laço só enquanto falta caminho, parado fora da tela e limpeza espelho do efeito.

```js
// useRolagemSuave.js
// O mecanismo da demonstração desta página em forma de gancho, sem GSAP:
// ouvinte de rolagem mede o alvo, um laço de requestAnimationFrame
// interpola a posição com atraso e tudo é removido na função de limpeza.
import { useEffect, useRef } from "react";

export function useRolagemSuave({ faixa, alvo, atraso = 0.5 }) {
  const quadro = useRef(0);
  const estado = useRef({ alvoX: 0, atualX: 0, ultimo: 0 });

  useEffect(() => {
    const f = faixa.current, el = alvo.current;
    if (!f || !el) return;
    const consulta = matchMedia("(prefers-reduced-motion: reduce)");
    const reduz = () => consulta.matches || document.documentElement.dataset.llxMotion === "reduce";
    let visivel = true;
    const s = estado.current;

    const medir = () => {
      const curso = f.scrollHeight - f.clientHeight;
      const progresso = curso > 0 ? f.scrollTop / curso : 0;
      s.alvoX = progresso * (f.clientWidth - el.offsetWidth);
    };
    const passo = (agora) => {
      quadro.current = 0;
      const dt = s.ultimo ? Math.min(0.1, (agora - s.ultimo) / 1000) : 1 / 60;
      s.ultimo = agora;
      const efetivo = reduz() ? 0 : atraso;
      // Interpolação exponencial: ~95 % do caminho no tempo escolhido (tau = atraso/3).
      s.atualX = efetivo === 0 ? s.alvoX : s.atualX + (s.alvoX - s.atualX) * (1 - Math.exp(-dt / (efetivo / 3)));
      if (Math.abs(s.alvoX - s.atualX) < 0.5) { s.atualX = s.alvoX; s.ultimo = 0; }
      el.style.transform = `translateX(${s.atualX.toFixed(2)}px)`;
      if (s.ultimo && visivel) quadro.current = requestAnimationFrame(passo); // continua só se falta caminho
    };
    const iniciar = () => { if (!quadro.current && visivel) quadro.current = requestAnimationFrame(passo); };
    const aoRolar = () => { medir(); iniciar(); };

    f.addEventListener("scroll", aoRolar, { passive: true });
    const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) iniciar(); else { cancelAnimationFrame(quadro.current); quadro.current = 0; } });
    io.observe(f);
    const ro = new ResizeObserver(() => { medir(); iniciar(); });
    ro.observe(f);
    consulta.addEventListener("change", iniciar);
    medir(); s.atualX = s.alvoX; passo(performance.now());

    // Limpeza: espelho exato do que foi criado acima. Sem ela, o StrictMode
    // deixa dois ouvintes e dois laços presos à mesma faixa.
    return () => {
      f.removeEventListener("scroll", aoRolar);
      io.disconnect();
      ro.disconnect();
      consulta.removeEventListener("change", iniciar);
      cancelAnimationFrame(quadro.current);
      quadro.current = 0;
    };
  }, [faixa, alvo, atraso]);
}
```

## 10. CSS da revelação presa à rolagem

Versão sem JavaScript com `animation-timeline: view()` e `animation-range: entry 0% entry 60%`; o estado inicial só nasce quando há animação.

```css
/* revelacao.css
 * Versão parada e versão só em CSS da revelação presa à rolagem.
 * 1) Quem pediu menos movimento vê o conteúdo já no lugar, sem deslizar.
 * 2) Onde há suporte a animation-timeline (Chrome e Edge, 2024 em diante),
 *    a revelação roda sem JavaScript e sem laço: o navegador liga a
 *    animação ao progresso do elemento na janela (view()).
 */

/* Estado de partida só vale quando movimento é permitido. */
@media (prefers-reduced-motion: no-preference) {
  .cartao {
    opacity: 0;
    transform: translateY(48px);
    will-change: auto; /* sem camada própria: o cartão se move uma vez */
  }
}

/* Revelação dirigida pela rolagem, sem JavaScript, onde houver suporte. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .cartao {
      animation: revelar linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 60%; /* do primeiro pixel até 60 % da entrada */
    }
  }
}
@keyframes revelar {
  from { opacity: 0; transform: translateY(48px); }
  to { opacity: 1; transform: none; }
}

/* Versão parada: preferência do sistema ou interruptor do portal. */
@media (prefers-reduced-motion: reduce) {
  .cartao { opacity: 1; transform: none; animation: none; }
}
html[data-llx-motion="reduce"] .cartao { opacity: 1; transform: none; animation: none; }
```

## 11. PortalDenso: cmdk, motion e driver.js

Paleta Ctrl+K, mapa com `IntersectionObserver`, abas com View Transitions e tour de quatro passos num componente `use client`.

```jsx
"use client";
import { useEffect, useRef, useState, startTransition } from "react";
import { Command } from "cmdk";
import { useReducedMotion } from "motion/react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";

const SECOES = [
  { id: "plano", titulo: "Plano de trabalho" },
  { id: "plataformas", titulo: "Plataformas" },
  { id: "temas", titulo: "Temas" },
  { id: "medicao", titulo: "Medição" }
];

function trocarComTransicao(atualizar, menosMovimento) {
  if (!menosMovimento && typeof document.startViewTransition === "function") {
    document.startViewTransition(() => startTransition(atualizar));
  } else {
    atualizar();
  }
}

export default function PortalDenso({ children }) {
  const menosMovimento = useReducedMotion();
  const [aba, setAba] = useState("visao");
  const [paletaAberta, setPaletaAberta] = useState(false);
  const [secaoAtual, setSecaoAtual] = useState(SECOES[0].id);
  const palco = useRef(null);
  const botaoPaleta = useRef(null);

  useEffect(() => {
    const vigia = new IntersectionObserver((entradas) => {
      const visivel = entradas.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visivel) setSecaoAtual(visivel.target.id);
    }, { root: palco.current, threshold: [0.25, 0.5, 0.75] });
    palco.current?.querySelectorAll("[data-secao]").forEach((s) => vigia.observe(s));
    return () => vigia.disconnect();
  }, []);

  useEffect(() => {
    const atalho = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPaletaAberta(true); }
    };
    document.addEventListener("keydown", atalho);
    return () => document.removeEventListener("keydown", atalho);
  }, []);

  function irPara(id) {
    setPaletaAberta(false);
    const alvo = document.getElementById(id);
    alvo?.scrollIntoView({ behavior: menosMovimento ? "auto" : "smooth", block: "start" });
    alvo?.querySelector("h2, h3")?.focus();
  }

  function iniciarTour() {
    driver({
      showProgress: true,
      steps: [
        { element: "#botao-paleta", popover: { title: "1 de 4: uma busca para tudo", description: "Ctrl e K abrem a paleta." } },
        { element: "#mapa", popover: { title: "2 de 4: onde você está", description: "A seção em leitura fica marcada." } },
        { element: "#abas", popover: { title: "3 de 4: catálogo", description: "A tabela abre em lotes de dez." } },
        { element: "#secao-medicao", popover: { title: "4 de 4: números com etapa", description: "Cada número diz a etapa do funil." } }
      ],
      onDestroyed: () => botaoPaleta.current?.focus()
    }).drive();
  }

  return (
    <div className="portal">
      <div role="toolbar" aria-label="Ações do portal">
        <button id="botao-paleta" ref={botaoPaleta} type="button" onClick={() => setPaletaAberta(true)}>Buscar seção ou ação (Ctrl K)</button>
        <button type="button" onClick={iniciarTour}>Tour de quatro passos</button>
      </div>
      <nav id="mapa" aria-label="Mapa da página">
        <ol>{SECOES.map((s) => (
          <li key={s.id}><a href={`#${s.id}`} aria-current={s.id === secaoAtual ? "location" : undefined} onClick={(e) => { e.preventDefault(); irPara(s.id); }}>{s.titulo}</a></li>
        ))}</ol>
      </nav>
      <div id="abas" role="tablist">
        {["visao", "catalogo"].map((id) => (
          <button key={id} role="tab" aria-selected={aba === id} onClick={() => trocarComTransicao(() => setAba(id), menosMovimento)}>{id === "visao" ? "Visão geral" : "Catálogo"}</button>
        ))}
      </div>
      <div ref={palco} className="palco">{children(aba)}</div>
      <Command.Dialog open={paletaAberta} onOpenChange={(aberta) => { setPaletaAberta(aberta); if (!aberta) botaoPaleta.current?.focus(); }} label="Paleta de comandos">
        <Command.Input placeholder="Digite uma seção ou uma ação" />
        <Command.List>
          <Command.Empty>Nada encontrado. Tente outra palavra.</Command.Empty>
          <Command.Group heading="Seções">
            {SECOES.map((s) => <Command.Item key={s.id} onSelect={() => irPara(s.id)}>Ir para: {s.titulo}</Command.Item>)}
          </Command.Group>
          <Command.Group heading="Ações">
            <Command.Item onSelect={() => { setPaletaAberta(false); trocarComTransicao(() => setAba("catalogo"), menosMovimento); }}>Abrir o catálogo</Command.Item>
            <Command.Item onSelect={() => { setPaletaAberta(false); iniciarTour(); }}>Iniciar o tour</Command.Item>
          </Command.Group>
        </Command.List>
      </Command.Dialog>
    </div>
  );
}
```

## 12. Dica ancorada: popover nativo, anchor positioning e plano B

CSS da dica colada ao botão (caixa abaixo, inverte quando falta espaço) e o JavaScript que posiciona quando o navegador tem popover e não tem anchor.

```css
/* Dica ancorada: popover nativo com anchor positioning; a posição vem do CSS. */
.ll-react-workshop .llpd [data-llpd-dica-ancora] { anchor-name: --llpd-dica; }
.ll-react-workshop .llpd-popover { position-anchor: --llpd-dica; position-area: block-end; margin: .5rem 0 0; max-width: 20rem; padding: .75rem .9rem; border: 1px solid var(--workshop-line); border-radius: 10px; background: var(--workshop-bg); color: var(--workshop-ink); box-shadow: 0 10px 30px rgba(0, 0, 0, .18); position-try-fallbacks: flip-block; }
.ll-react-workshop .llpd-popover p { margin: 0; }
```

```js
// 5. Dica ancorada: popover nativo; sem anchor positioning, o JavaScript posiciona.
const dica = raiz.querySelector("[data-llpd-dica]");
const ancora = raiz.querySelector("[data-llpd-dica-ancora]");
if (dica && ancora) {
  if (!suporte.popover) {
    dica.hidden = true;
    ancora.setAttribute("aria-expanded", "false");
    ancora.addEventListener("click", () => {
      const aberto = dica.hidden;
      dica.hidden = !aberto;
      ancora.setAttribute("aria-expanded", String(aberto));
      dica.classList.add("llpd-popover--simulado");
    });
  } else if (!suporte.anchor) {
    dica.addEventListener("toggle", (e) => {
      if (e.newState !== "open") return;
      const r = ancora.getBoundingClientRect();
      dica.style.position = "fixed";
      dica.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - dica.offsetWidth - 8))}px`;
      dica.style.top = `${r.bottom + 8}px`;
      dica.style.margin = "0";
    });
  }
}
```

## 13. Medição de suporte nativo

Cinco testes de recurso; a página usa o resultado para escolher o caminho e mostrar em medidores qual entrou.

```js
const suporte = {
  viewTransition: typeof document.startViewTransition === "function",
  scrollTimeline: CSS.supports("animation-timeline: view()"),
  popover: Object.prototype.hasOwnProperty.call(HTMLElement.prototype, "popover"),
  anchor: CSS.supports("anchor-name: --a") && CSS.supports("position-anchor: --a"),
  dialog: typeof HTMLDialogElement === "function" && "showModal" in HTMLDialogElement.prototype
};
```

## 14. Filtro sem acento, mapa de leitura, revelação alternativa e tabela em lotes

Pedaços da oficina do portal denso: busca que ignora acento, seção visível pelo maior `intersectionRatio`, barra de progresso, tabela de 40 linhas ordenada e filtrada, com lotes de 10.

```js
const simples = (t) => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("pt-BR");
```

```js
const palco = raiz.querySelector("[data-llpd-palco]");
const secoes = Array.from(raiz.querySelectorAll("[data-llpd-secao]"));
const linksMapa = Array.from(raiz.querySelectorAll("[data-llpd-mapa-link]"));
const leitura = raiz.querySelector("[data-llpd-leitura]");
const progresso = raiz.querySelector("[data-llpd-progresso]");
function marcar(secao) {
  const i = secoes.indexOf(secao);
  linksMapa.forEach((l, j) => { if (j === i) l.setAttribute("aria-current", "location"); else l.removeAttribute("aria-current"); });
  if (leitura) leitura.textContent = `Seção ${i + 1} de ${secoes.length}: ${secao.querySelector("h4")?.textContent.trim() ?? ""}`;
}
if (palco && secoes.length) {
  const vigia = new IntersectionObserver((entradas) => {
    const visivel = entradas.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visivel) marcar(visivel.target);
  }, { root: palco, threshold: [0.25, 0.5, 0.75] });
  secoes.forEach((s) => vigia.observe(s));
  palco.addEventListener("scroll", () => {
    if (!progresso) return;
    const total = palco.scrollHeight - palco.clientHeight;
    progresso.style.width = `${total > 0 ? Math.round((palco.scrollTop / total) * 100) : 0}%`;
  }, { passive: true });
  marcar(secoes[0]);
}
```

CSS da revelação da oficina (nativo, com alternativa por classe `is-visivel`).

```css
/* Revelação na rolagem: CSS nativo quando houver animation-timeline; classe is-visivel no restante. */
.ll-react-workshop .llpd-revela { opacity: 1; }
@supports (animation-timeline: view()) {
  .ll-react-workshop .llpd:not(.llpd-sem-movimento) .llpd-revela { animation: llpd-surgir linear both; animation-timeline: view(); animation-range: entry 0% entry 40%; }
}
@supports not (animation-timeline: view()) {
  .ll-react-workshop .llpd:not(.llpd-sem-movimento) .llpd-revela { opacity: 0; transform: translateY(12px); transition: opacity .35s ease-out, transform .35s ease-out; }
  .ll-react-workshop .llpd:not(.llpd-sem-movimento) .llpd-revela.is-visivel { opacity: 1; transform: none; }
}
@keyframes llpd-surgir { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
```

```js
let ordem = { chave: "cliente", asc: true };
let limite = 10;
function desenharTabela() {
  const termo = simples((filtro?.value || "").trim());
  const vistas = linhas.filter((l) => !termo || simples(Object.values(l).join(" ")).includes(termo))
    .sort((a, b) => {
      const x = a[ordem.chave], y = b[ordem.chave];
      const r = typeof x === "number" ? x - y : String(x).localeCompare(String(y), "pt-BR");
      return ordem.asc ? r : -r;
    });
  corpo.innerHTML = "";
  vistas.slice(0, limite).forEach((l) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<th scope="row">${l.cliente}</th><td>${l.ramo}</td><td>${l.etapa}</td><td class="llpd-num">${l.leads}</td><td class="llpd-num">${l.resposta}%</td>`;
    corpo.appendChild(tr);
  });
  if (contagem) contagem.textContent = `Mostrando ${Math.min(limite, vistas.length)} de ${vistas.length} linhas${termo ? ` (filtro: "${termo}")` : ""}. Dados de exercício.`;
  if (mais) mais.hidden = vistas.length <= limite;
  tabela.querySelectorAll("th[data-chave]").forEach((th) => th.setAttribute("aria-sort", th.dataset.chave === ordem.chave ? (ordem.asc ? "ascending" : "descending") : "none"));
}

mais?.addEventListener("click", () => {
  const antes = limite;
  limite += 10;
  desenharTabela();
  const primeiraNova = corpo.querySelectorAll("tr")[antes]?.querySelector("th");
  if (primeiraNova) { primeiraNova.setAttribute("tabindex", "-1"); primeiraNova.focus(); }
});
```

## 15. Mapa estático de variantes para o Tailwind

Exemplo mínimo derivado do guia: o Tailwind só gera classes que enxerga como string completa no código-fonte, então a variante entra por objeto com as classes inteiras.

```jsx
const variantes = {
  primario: "bg-blue-600 text-white",
  suave: "bg-blue-100 text-blue-900",
  perigo: "bg-red-600 text-white"
};

export function Botao({ variante = "primario", children }) {
  return <button className={`rounded px-4 py-2 ${variantes[variante]}`}>{children}</button>;
}
```
