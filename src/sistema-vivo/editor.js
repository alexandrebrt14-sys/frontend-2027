// Editor of the scene, page only: a form becomes the spec JSON (especDoEditor), shown live, copied or saved,
// and "Aplicar na cena" destroys the running scene and mounts it again with the new system. Typed values only
// ever go to .value and .textContent.
/* global ESPEC_INICIAL, ICONES, PALETA, PALETA_CSS, LINKS_EXTRAS, montarRuntime, partesDaCena, criarIcones, especDoEditor, LIMITES_EDITOR */
(() => {
  const form = document.getElementById('editor');
  if (!form) return;
  const saida = document.getElementById('json-saida');
  const aviso = document.getElementById('editor-aviso');
  const nomesIcones = Object.keys(ICONES).sort();
  const svg = criarIcones(ICONES);
  const ferramentaDe = Object.fromEntries(ESPEC_INICIAL.ferramentas.map((f) => [f.id, f.nome]));
  const estado = {
    titulo: ESPEC_INICIAL.titulo,
    subtitulo: ESPEC_INICIAL.subtitulo,
    agentes: ESPEC_INICIAL.agentes,
    agentesMax: ESPEC_INICIAL.agentesMax,
    entradas: ESPEC_INICIAL.entradas.map((e) => ({ nome: e.nome, icone: e.icone })),
    ferramentas: ESPEC_INICIAL.ferramentas.map((f) => ({ nome: f.nome, icone: f.icone, peso: f.peso ?? 1, lenta: f.id === ESPEC_INICIAL.ferramentaLenta })),
    integracoes: ESPEC_INICIAL.integracoes.map((i) => ({ nome: i.nome, monograma: typeof i.logo === 'string' ? i.logo : i.logo?.monograma ?? '', ferramenta: ferramentaDe[i.ferramenta] ?? '' })),
    roadmap: ESPEC_INICIAL.roadmap.map((q) => ({ rotulo: q.rotulo, m1: q.marcos[0]?.nome ?? '', m2: q.marcos[1]?.nome ?? '' })),
  };
  const LISTAS = {
    entradas: { max: LIMITES_EDITOR.entradas, novo: () => ({ nome: '', icone: 'inbox' }), campos: [['nome', 'Nome', 'texto'], ['icone', 'Ícone', 'icone']] },
    ferramentas: { max: LIMITES_EDITOR.ferramentas, novo: () => ({ nome: '', icone: 'wrench', peso: 1, lenta: false }), campos: [['nome', 'Nome', 'texto'], ['icone', 'Ícone', 'icone'], ['peso', 'Peso', 'numero'], ['lenta', 'fica lenta no ato de falha', 'lenta']] },
    integracoes: { max: LIMITES_EDITOR.integracoes, novo: () => ({ nome: '', monograma: '', ferramenta: '' }), campos: [['nome', 'Nome', 'texto'], ['monograma', 'Monograma ou si:slug', 'texto'], ['ferramenta', 'Chamada por', 'ferramenta']] },
    roadmap: { max: LIMITES_EDITOR.trimestres, novo: () => ({ rotulo: '', m1: '', m2: '' }), campos: [['rotulo', 'Trimestre', 'texto'], ['m1', 'Marco 1', 'texto'], ['m2', 'Marco 2', 'texto']] },
  };

  const elemento = (tag, props = {}, filhos = []) => {
    const el = document.createElement(tag);
    Object.assign(el, props);
    el.append(...filhos);
    return el;
  };

  function campo(item, chave, rotulo, tipo, nomeLista) {
    if (tipo === 'lenta') {
      const r = elemento('input', { type: 'radio', name: 'ferramenta-lenta', checked: !!item.lenta });
      r.addEventListener('change', () => {
        for (const f of estado.ferramentas) f.lenta = false;
        item.lenta = true;
        atualizar();
      });
      return elemento('label', { className: 'opcao' }, [r, rotulo]);
    }
    const rotuloEl = elemento('label', { className: tipo === 'numero' ? 'estreito' : '' });
    let entrada;
    if (tipo === 'icone') {
      const previa = elemento('span', { className: 'previa' });
      previa.innerHTML = svg(item[chave]);
      entrada = elemento('select');
      entrada.setAttribute('aria-label', `${rotulo} (${nomeLista})`);
      for (const n of nomesIcones) entrada.append(elemento('option', { value: n, textContent: n, selected: n === item[chave] }));
      entrada.addEventListener('change', () => {
        previa.innerHTML = svg(entrada.value);
      });
      rotuloEl.append(previa);
    } else if (tipo === 'ferramenta') {
      entrada = elemento('select');
      entrada.setAttribute('aria-label', `${rotulo} (${nomeLista})`);
      entrada.append(elemento('option', { value: '', textContent: 'qualquer ferramenta' }));
      for (const f of estado.ferramentas) if (f.nome.trim()) entrada.append(elemento('option', { value: f.nome, textContent: f.nome, selected: f.nome === item[chave] }));
    } else {
      entrada = elemento('input', { type: tipo === 'numero' ? 'number' : 'text', value: item[chave] ?? '', placeholder: rotulo });
      if (tipo === 'numero') Object.assign(entrada, { min: 1, max: 5, step: 1 });
      entrada.setAttribute('aria-label', `${rotulo} (${nomeLista})`);
    }
    entrada.addEventListener(tipo === 'texto' || tipo === 'numero' ? 'input' : 'change', () => {
      item[chave] = tipo === 'numero' ? Number(entrada.value) : entrada.value;
      atualizar(chave === 'nome' && nomeLista === 'ferramentas');
    });
    rotuloEl.append(entrada);
    return rotuloEl;
  }

  function desenharLista(nome) {
    const caixa = form.querySelector(`[data-lista="${nome}"]`);
    const def = LISTAS[nome];
    caixa.replaceChildren(...estado[nome].map((item, k) => {
      const remover = elemento('button', { type: 'button', className: 'botao pequeno so-icone', title: 'Remover esta linha' });
      remover.setAttribute('aria-label', 'Remover esta linha');
      remover.innerHTML = svg('circle-x');
      remover.addEventListener('click', () => {
        estado[nome].splice(k, 1);
        desenharLista(nome);
        if (nome === 'ferramentas') desenharLista('integracoes');
        atualizar();
      });
      return elemento('div', { className: 'linha-ed' }, [...def.campos.map(([chave, rotulo, tipo]) => campo(item, chave, rotulo, tipo, nome)), remover]);
    }));
    const mais = form.querySelector(`[data-mais="${nome}"]`);
    if (mais) mais.disabled = estado[nome].length >= def.max;
  }

  const dados = () => ({
    ...estado,
    agentes: Number(form.elements.agentes.value),
    agentesMax: Number(form.elements.agentesMax.value),
    titulo: form.elements.titulo.value,
    subtitulo: form.elements.subtitulo.value,
    roadmap: estado.roadmap.map((q) => ({ rotulo: q.rotulo, marcos: [q.m1, q.m2] })),
  });
  let atual = ESPEC_INICIAL;
  function atualizar(redesenharIntegracoes = false) {
    const { espec, avisos } = especDoEditor(dados(), { base: ESPEC_INICIAL, icones: nomesIcones, tetoAgentes: 2000 });
    atual = espec;
    saida.textContent = JSON.stringify(espec, null, 2);
    aviso.textContent = avisos.join(' ');
    if (redesenharIntegracoes) desenharLista('integracoes');
  }

  // Remount: the running scene is destroyed (loop, observers, listeners, GPU contexts) and its parts are
  // rebuilt from the new spec, with fresh canvases.
  function aplicar(espec) {
    const vivo = window.__vivo;
    vivo?.destruir();
    const paraCena = { ...espec, integracoes: espec.integracoes.map((i) => (typeof i.logo === 'string' ? { ...i, logo: { monograma: i.nome.slice(0, 3).toUpperCase() } } : i)) };
    const partes = partesDaCena(paraCena, PALETA_CSS, svg, { linksExtras: LINKS_EXTRAS });
    const trocar = (seletor, html) => {
      const el = document.querySelector(seletor);
      if (el) el.outerHTML = html;
    };
    trocar('header.topo', partes.topo);
    trocar('.barra', partes.barra);
    trocar('.letreiro', partes.letreiro);
    trocar('#palco', partes.palco);
    trocar('#roteiro', partes.roteiro);
    trocar('#gemeo', partes.gemeo);
    document.title = paraCena.titulo;
    window.__vivo = montarRuntime(document, paraCena, ICONES, PALETA, {});
    document.getElementById('palco')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  for (const nome of Object.keys(LISTAS)) {
    desenharLista(nome);
    form.querySelector(`[data-mais="${nome}"]`)?.addEventListener('click', () => {
      if (estado[nome].length >= LISTAS[nome].max) return;
      estado[nome].push(LISTAS[nome].novo());
      desenharLista(nome);
      atualizar();
    });
  }
  for (const n of ['titulo', 'subtitulo', 'agentes', 'agentesMax']) form.elements[n].addEventListener('input', () => atualizar());
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    atualizar();
    aplicar(atual);
  });
  form.querySelector('[data-acao-editor="exemplo"]')?.addEventListener('click', () => aplicar(ESPEC_INICIAL));

  // Copy and save the JSON; inside the artifact viewer the downloads capability asks the viewer to confirm.
  const downloads = window.claude?.use ? Promise.resolve(window.claude.use('downloads')).catch(() => null) : Promise.resolve(null);
  document.getElementById('copiar-json')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(saida.textContent);
      aviso.textContent = 'JSON copiado. Cole num arquivo e gere a página ou o módulo com o comando ao lado.';
    } catch {
      aviso.textContent = 'A cópia foi recusada; selecione o texto do quadro e copie à mão.';
    }
  });
  document.getElementById('baixar-json')?.addEventListener('click', async () => {
    const nome = `${(atual.titulo || 'sistema-vivo').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'sistema-vivo'}.json`;
    const d = await downloads;
    if (d) {
      try {
        await d.save({ filename: nome, data: saida.textContent });
        aviso.textContent = `${nome} salvo.`;
      } catch (e) {
        aviso.textContent = e?.code === 'declined' ? 'Download recusado.' : 'Download indisponível aqui; use o botão de copiar.';
      }
      return;
    }
    const a = elemento('a', { href: URL.createObjectURL(new Blob([saida.textContent], { type: 'application/json' })), download: nome });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
  atualizar();
})();
