// Digital twin of the living system: the same simulation drives robots in a 3D warehouse (Three.js 0.187,
// InstancedMesh). Three.js comes from the network only after the button; before it, an SVG poster stands in.
// Runs inside the page function, next to the runtime (show, ESPEC, PALETA, COR_ESTADO, ACENTO, FERRAMENTAS).
/* global OPCOES, ABORTAR, observar, show, ESPEC, PALETA, COR_ESTADO, ACENTO, FERRAMENTAS, INDICE_FERRAMENTA, NOME_FERRAMENTA, fmt, clamp, $ */

const gemeo = { ativo: false, carregando: false, visivel: false };
const caixaGemeo = $('#gemeo-palco');
const botaoGemeo = $('#gemeo-abrir');
const avisoGemeo = $('#gemeo-aviso');
if (caixaGemeo) observar(new IntersectionObserver(([e]) => { gemeo.visivel = e.isIntersecting; }, { rootMargin: '80px' })).observe(caixaGemeo);
// The page resolves 'three' through its import map; an app hands its own loader in (OPCOES.three), so a
// bundler never has to resolve a module the app did not install.
const ESPECIFICADOR_THREE = 'three';
const carregarThree = OPCOES.three ?? (() => import(/* @vite-ignore */ ESPECIFICADOR_THREE));

botaoGemeo?.addEventListener('click', async () => {
  if (gemeo.ativo || gemeo.carregando) return;
  gemeo.carregando = true;
  botaoGemeo.disabled = true;
  avisoGemeo.textContent = 'Baixando o Three.js 0.187 (cerca de 196 kB comprimidos)...';
  try {
    const THREE = await carregarThree();
    if (parado) return;
    montarGemeo(THREE);
    gemeo.ativo = true;
    caixaGemeo.classList.add('aberto');
    avisoGemeo.textContent = '';
    botaoGemeo.hidden = true;
  } catch (e) {
    avisoGemeo.textContent = `Sem o Three.js (${e.message}). O pôster fica no lugar; a cena 2D acima não depende da rede.`;
    botaoGemeo.disabled = false;
  } finally {
    gemeo.carregando = false;
  }
});

function montarGemeo(THREE) {
  const cv = document.createElement('canvas');
  cv.className = 'gemeo-canvas';
  caixaGemeo.append(cv);
  const rotulos = document.createElement('div');
  rotulos.className = 'gemeo-rotulos';
  caixaGemeo.append(rotulos);
  const leitura = document.createElement('div');
  leitura.className = 'gemeo-leitura';
  caixaGemeo.append(leitura);

  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const cena = new THREE.Scene();
  const fundo = new THREE.Color(PALETA.fundo);
  cena.background = fundo;
  cena.fog = new THREE.Fog(fundo, 70, 140);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 300);
  const cor = (h) => new THREE.Color(h);

  // Light: sky and floor bounce, plus one key light that casts shadows in the showcase tier.
  cena.add(new THREE.HemisphereLight(cor('#cfeaff'), cor('#1a2c3d'), 1.8));
  const sol = new THREE.DirectionalLight(cor('#ffffff'), 2.8);
  sol.position.set(-24, 40, 26);
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -40, right: 40, top: 30, bottom: -30, near: 5, far: 120 });
  cena.add(sol);

  // Floor, grid and lanes.
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(76, 50), new THREE.MeshStandardMaterial({ color: cor('#14283a'), roughness: 0.9 }));
  chao.rotation.x = -Math.PI / 2;
  chao.receiveShadow = true;
  cena.add(chao);
  const grade = new THREE.GridHelper(76, 38, cor('#3c6482'), cor('#1d3549'));
  grade.position.y = 0.01;
  cena.add(grade);
  const faixa = (x0, z0, x1, z1, c) => {
    const L = Math.hypot(x1 - x0, z1 - z0);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.35), new THREE.MeshBasicMaterial({ color: cor(c), transparent: true, opacity: 0.35 }));
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = -Math.atan2(z1 - z0, x1 - x0);
    m.position.set((x0 + x1) / 2, 0.02, (z0 + z1) / 2);
    cena.add(m);
  };

  // Places: docks (inputs), orchestrator tower, parking (fleet), racks (tools), verification gate.
  const DOCAS = ESPEC.entradas.map((e, k) => ({ ...e, x: -32, z: -13.5 + (27 / Math.max(1, ESPEC.entradas.length - 1)) * k }));
  const TORRE = { x: -20, z: 0 };
  const PORTAL = { x: 4, z: 19 };
  const ESTANTES = FERRAMENTAS.map((f, k) => ({ ...f, x: 30, z: -17 + (34 / Math.max(1, FERRAMENTAS.length - 1)) * k }));
  const PATIO = { x0: -12, x1: 18, z0: -16, z1: 13 };
  for (const d of DOCAS) {
    const doca = new THREE.Mesh(new THREE.BoxGeometry(4, 0.5, 4.6), new THREE.MeshStandardMaterial({ color: cor('#1a2c3d'), roughness: 0.6 }));
    doca.position.set(d.x, 0.25, d.z);
    doca.receiveShadow = true;
    cena.add(doca);
    const luz = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 4.6), new THREE.MeshBasicMaterial({ color: cor(ACENTO.entrada) }));
    luz.position.set(d.x + 2, 0.55, d.z);
    cena.add(luz);
    faixa(d.x + 2, d.z, TORRE.x - 2.5, TORRE.z, ACENTO.entrada);
  }
  const torre = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.3, 7.5, 32), new THREE.MeshStandardMaterial({ color: cor('#1b2b3c'), metalness: 0.5, roughness: 0.35 }));
  torre.position.set(TORRE.x, 3.75, TORRE.z);
  torre.castShadow = true;
  cena.add(torre);
  const anel = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.12, 12, 64), new THREE.MeshBasicMaterial({ color: cor(ACENTO.entrada) }));
  anel.rotation.x = Math.PI / 2;
  anel.position.set(TORRE.x, 5.2, TORRE.z);
  cena.add(anel);
  const anel2 = anel.clone();
  anel2.position.y = 2.6;
  anel2.scale.setScalar(1.25);
  cena.add(anel2);
  faixa(TORRE.x + 2.5, TORRE.z, PATIO.x0, TORRE.z, ACENTO.entrada);
  const portal = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.32, 16, 48, Math.PI), new THREE.MeshStandardMaterial({ color: cor(ACENTO.verificacao), emissive: cor(ACENTO.verificacao), emissiveIntensity: 0.9, roughness: 0.4 }));
  portal.position.set(PORTAL.x, 0, PORTAL.z);
  portal.castShadow = true;
  cena.add(portal);
  const corTinta = (h, k) => cor(h).lerp(cor('#ffffff'), k);
  const estantes = ESTANTES.map((t, k) => {
    const g = new THREE.Group();
    const madeira = new THREE.MeshStandardMaterial({ color: cor('#223548'), roughness: 0.7, metalness: 0.2 });
    for (const y of [0.1, 1.5, 2.9, 4.3]) {
      const prat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 4.2), madeira);
      prat.position.set(0, y, 0);
      prat.castShadow = true;
      prat.receiveShadow = true;
      g.add(prat);
    }
    for (const [px, pz] of [[-1.25, -2], [1.25, -2], [-1.25, 2], [1.25, 2]]) {
      const pe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.5, 0.14), madeira);
      pe.position.set(px, 2.2, pz);
      g.add(pe);
    }
    const caixas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), new THREE.MeshStandardMaterial({ roughness: 0.6 }), 18);
    const d = new THREE.Object3D();
    let i = 0;
    for (let nivel = 0; nivel < 3; nivel++) for (let j = 0; j < 6; j++) {
      d.position.set(-0.6 + (j % 2) * 1.2, 0.5 + nivel * 1.4, -1.5 + Math.floor(j / 2) * 1.5);
      d.updateMatrix();
      caixas.setMatrixAt(i, d.matrix);
      caixas.setColorAt(i, corTinta(ACENTO.chamada, 0.15 + 0.4 * ((i * 0.618) % 1)).lerp(cor('#3a2a35'), 0.5));
      i++;
    }
    caixas.castShadow = true;
    g.add(caixas);
    const faixaLuz = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 4.2), new THREE.MeshBasicMaterial({ color: cor(ACENTO.chamada) }));
    faixaLuz.position.set(-1.35, 4.5, 0);
    g.add(faixaLuz);
    g.position.set(t.x, 0, t.z);
    cena.add(g);
    faixa(PATIO.x1, t.z, t.x - 1.6, t.z, ACENTO.chamada);
    return { ...t, faixaLuz, k };
  });
  faixa(PATIO.x1 - 4, PATIO.z1, PORTAL.x + 3, PORTAL.z - 0.5, ACENTO.verificacao);

  // Robots: body, visor and carried box are three InstancedMesh; one draw call each for the whole fleet.
  const MAX = Math.max(ESPEC.agentesMax, ESPEC.agentes);
  const corpo = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.72, 0.9).translate(0, 0.46, 0), new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.35 }), MAX);
  const visor = new THREE.InstancedMesh(new THREE.BoxGeometry(0.66, 0.2, 0.08).translate(0, 0.6, 0.47), new THREE.MeshBasicMaterial(), MAX);
  const carga = new THREE.InstancedMesh(new THREE.BoxGeometry(0.46, 0.46, 0.46).translate(0, 1.08, 0), new THREE.MeshStandardMaterial({ color: cor('#e9c98f'), roughness: 0.8 }), MAX);
  corpo.castShadow = true;
  carga.castShadow = true;
  for (const m of [corpo, visor, carga]) {
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    cena.add(m);
  }
  const escuro = cor('#2a3d50');
  const coresEstado = Object.fromEntries(Object.entries(COR_ESTADO).map(([k, h]) => [k, cor(h)]));
  const coresCorpo = Object.fromEntries(Object.entries(coresEstado).map(([k, c]) => [k, escuro.clone().lerp(c, 0.5)]));
  const robos = [];
  const casa = (i, n) => {
    const cols = Math.max(1, Math.round(Math.sqrt((n * (PATIO.x1 - PATIO.x0)) / (PATIO.z1 - PATIO.z0))));
    const linhas = Math.ceil(n / cols);
    const dx = (PATIO.x1 - PATIO.x0) / cols;
    const dz = (PATIO.z1 - PATIO.z0) / Math.max(1, linhas);
    return { x: PATIO.x0 + dx * ((i % cols) + 0.5), z: PATIO.z0 + dz * (Math.floor(i / cols) + 0.5), passo: Math.min(dx, dz) };
  };
  const vaga = (base, i, raio) => {
    const a = i * 2.39996;
    const r = raio * Math.sqrt(((i * 0.618) % 1) * 0.9 + 0.1);
    return { x: base.x + Math.cos(a) * r, z: base.z + Math.sin(a) * r };
  };
  const alvoDe = (ag, i, n) => {
    if (ag.estado === 'ferramenta' || ag.estado === 'aguardando') {
      const e = ESTANTES[INDICE_FERRAMENTA[ag.ferramenta] ?? 0];
      return vaga({ x: e.x - 4.2, z: e.z }, i, 2.6);
    }
    if (ag.estado === 'verificando' || ag.estado === 'reprovado') return vaga({ x: PORTAL.x, z: PORTAL.z - 4 }, i, 3.4);
    return casa(i, n);
  };

  // Arrivals: glowing cubes from a dock to the tower, sampled like the 2D packets.
  const MAXP = 240;
  const pacotes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: cor(ACENTO.entrada) }), MAXP);
  pacotes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  pacotes.frustumCulled = false;
  cena.add(pacotes);
  const voos = [];

  // Labels in HTML, placed by projecting their 3D anchors every frame.
  const ancoras = [
    ...DOCAS.map((d) => ({ texto: d.nome, p: new THREE.Vector3(d.x, 1.4, d.z) })),
    { texto: ESPEC.nucleo.nome, p: new THREE.Vector3(TORRE.x, 8.6, TORRE.z), vivo: () => `${ESPEC.nucleo.nome}: fila ${fmt.format(show.sim.fila.length)}` },
    ...estantes.map((e) => ({ texto: e.nome, p: new THREE.Vector3(e.x, 5.4, e.z), vivo: () => `${e.nome}: ${fmt.format(show.sim.agentes.filter((a) => a.estado === 'aguardando' && a.ferramenta === e.id).length)}` })),
    { texto: 'Verificação', p: new THREE.Vector3(PORTAL.x, 4.2, PORTAL.z), vivo: () => `Verificação: ${fmt.format(show.sim.contadores.reprovacoes)} reprovadas` },
  ];
  for (const a of ancoras) {
    a.el = document.createElement('span');
    a.el.textContent = a.texto;
    rotulos.append(a.el);
  }

  // Camera: slow orbit, drag to turn, wheel to approach; horizontal drag only on touch, so the page still scrolls.
  const orbita = { az: -0.5, polar: 0.96, raio: 66, ocioso: 0 };
  let arrasto = null;
  cv.addEventListener('pointerdown', (e) => { arrasto = { x: e.clientX, y: e.clientY, toque: e.pointerType === 'touch' }; orbita.ocioso = 0; });
  addEventListener('pointerup', () => { arrasto = null; }, { signal: ABORTAR.signal });
  addEventListener('pointermove', (e) => {
    if (!arrasto) return;
    orbita.az -= (e.clientX - arrasto.x) * 0.006;
    if (!arrasto.toque) orbita.polar = clamp(orbita.polar - (e.clientY - arrasto.y) * 0.004, 0.35, 1.35);
    arrasto.x = e.clientX;
    arrasto.y = e.clientY;
    orbita.ocioso = 0;
  }, { signal: ABORTAR.signal });
  cv.addEventListener('wheel', (e) => { e.preventDefault(); orbita.raio = clamp(orbita.raio * (1 + Math.sign(e.deltaY) * 0.08), 34, 120); orbita.ocioso = 0; }, { passive: false });

  // Tiers: base (no shadows, dpr up to 1.5) and showcase (shadows, dpr up to 2) after 2 s above 57 fps.
  let tier = 'base';
  let acima = 0;
  const aplicarTier = () => {
    const vitrine = tier === 'vitrine';
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, vitrine ? 2 : 1.5));
    renderer.shadowMap.enabled = vitrine;
    sol.castShadow = vitrine;
    cena.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
  };
  aplicarTier();
  let ultimaLeitura = 0;
  const d = new THREE.Object3D();
  const v = new THREE.Vector3();
  let tempo = 0;

  gemeo.destruir = () => {
    renderer.dispose();
    renderer.forceContextLoss();
  };

  gemeo.desenhar = (dt) => {
    if (!gemeo.visivel) return;
    tempo += dt;
    const r = caixaGemeo.getBoundingClientRect();
    const pr = renderer.getPixelRatio();
    if (cv.width !== Math.round(r.width * pr) || cv.height !== Math.round(r.height * pr)) {
      renderer.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
    }
    orbita.ocioso += dt;
    if (orbita.ocioso > 3 && !arrasto) orbita.az += dt * 0.05;
    camera.position.set(Math.sin(orbita.az) * Math.sin(orbita.polar) * orbita.raio, Math.cos(orbita.polar) * orbita.raio, Math.cos(orbita.az) * Math.sin(orbita.polar) * orbita.raio + 1);
    camera.lookAt(0, 0, 1);
    anel.rotation.z += dt * 0.8;
    anel2.rotation.z -= dt * 0.5;

    // fleet
    const ags = show.sim.agentes;
    const n = ags.length;
    while (robos.length < n) {
      const c = casa(robos.length, n);
      robos.push({ x: c.x, z: c.z, rot: 0 });
    }
    const vmax = 14 * Math.min(2, show.velocidade) * dt;
    const escala = clamp(casa(0, n).passo * 0.7, 0.32, 1.25);
    for (let i = 0; i < n; i++) {
      const ag = ags[i];
      const rb = robos[i];
      const alvo = alvoDe(ag, i, n);
      const dx = alvo.x - rb.x;
      const dz = alvo.z - rb.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.02) {
        const passo = Math.min(dist, vmax);
        rb.x += (dx / dist) * passo;
        rb.z += (dz / dist) * passo;
        rb.rot = Math.atan2(dx, dz);
      }
      const tremor = ag.estado === 'reprovado' ? Math.sin(tempo * 60 + i) * 0.06 : 0;
      const salto = ag.estado === 'planejando' ? Math.abs(Math.sin(tempo * 6 + i)) * 0.18 : 0;
      d.position.set(rb.x + tremor, salto, rb.z);
      d.rotation.set(0, rb.rot, 0);
      d.scale.setScalar(escala);
      d.updateMatrix();
      corpo.setMatrixAt(i, d.matrix);
      visor.setMatrixAt(i, d.matrix);
      // The box rides from the rack to the gate and back home, until the robot parks.
      const leva = ag.estado === 'verificando' || ag.estado === 'reprovado' || ag.estado === 'concluido' || (ag.estado === 'livre' && rb.levando && dist > 0.5);
      rb.levando = leva;
      if (!leva) d.scale.setScalar(0.0001);
      d.updateMatrix();
      carga.setMatrixAt(i, d.matrix);
      corpo.setColorAt(i, coresCorpo[ag.estado]);
      visor.setColorAt(i, coresEstado[ag.estado]);
    }
    for (const m of [corpo, visor, carga]) {
      m.count = n;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }

    // arrivals
    for (const e of show.sim.eventos) {
      if (e.tipo !== 'chegada' || voos.length >= MAXP) continue;
      if (((e.tarefa * 2654435761) >>> 0) / 4294967296 > Math.min(1, 40 / Math.max(1, show.sim.opcoes.lambda * 60))) continue;
      const dk = DOCAS[e.tarefa % DOCAS.length];
      voos.push({ x0: dk.x + 2, z0: dk.z, t: 0 });
    }
    let k = 0;
    for (let j = voos.length - 1; j >= 0; j--) {
      const p = voos[j];
      p.t += dt / 1.4;
      if (p.t >= 1) { voos.splice(j, 1); continue; }
      const u = p.t * p.t * (3 - 2 * p.t);
      d.position.set(p.x0 + (TORRE.x - p.x0) * u, 0.6 + Math.sin(u * Math.PI) * 1.4, p.z0 + (TORRE.z - p.z0) * u);
      d.rotation.set(tempo * 2, tempo * 3, 0);
      d.scale.setScalar(1);
      d.updateMatrix();
      pacotes.setMatrixAt(k++, d.matrix);
    }
    pacotes.count = k;
    pacotes.instanceMatrix.needsUpdate = true;

    // racks glow with the waiting load; the gate flashes red on a rejection
    for (const e of estantes) {
      const espera = ags.reduce((s, a) => s + (a.estado === 'aguardando' && a.ferramenta === e.id ? 1 : 0), 0);
      e.faixaLuz.material.color.set(ESPEC.ferramentaLenta === e.id && show.atos.atos[show.ato]?.id === 'falhar' ? ACENTO.erro : ACENTO.chamada).multiplyScalar(0.5 + Math.min(1.5, espera / Math.max(3, n / 30)));
    }
    if (show.sim.eventos.some((e) => e.para === 'reprovado')) portal.userData.flash = 1;
    portal.userData.flash = Math.max(0, (portal.userData.flash ?? 0) - dt * 2.5);
    portal.material.emissive.set(ACENTO.verificacao).lerp(cor(ACENTO.erro), portal.userData.flash);

    renderer.render(cena, camera);

    // labels
    const meiaL = r.width / 2;
    const meiaA = r.height / 2;
    const atualizarTexto = tempo - ultimaLeitura > 0.25;
    // Labels nearer the camera win; one that would cover a placed label fades out until the orbit frees it.
    const postos = [];
    for (const a of ancoras) {
      v.copy(a.p).project(camera);
      a.sx = v.x * meiaL + meiaL;
      a.sy = -v.y * meiaA + meiaA;
      a.sz = v.z;
      if (atualizarTexto) {
        if (a.vivo) a.el.textContent = a.vivo();
        a.larg = a.el.offsetWidth;
      }
    }
    for (const a of [...ancoras].sort((p, q) => p.sz - q.sz)) {
      const fora = a.sz > 1 || a.sx < 0 || a.sx > r.width || a.sy < 0 || a.sy > r.height;
      const choca = postos.some((p) => Math.abs(p.x - a.sx) < (p.w + (a.larg ?? 80)) / 2 + 4 && Math.abs(p.y - a.sy) < 24);
      a.el.style.transform = `translate(${a.sx.toFixed(1)}px, ${a.sy.toFixed(1)}px) translate(-50%, -100%)`;
      a.el.style.opacity = fora ? '0' : choca ? '0.12' : '1';
      if (!fora && !choca) postos.push({ x: a.sx, y: a.sy, w: a.larg ?? 80 });
    }
    if (atualizarTexto) {
      ultimaLeitura = tempo;
      leitura.textContent = `Three.js 0.187, tier ${tier}: ${fmt.format(n)} robôs em 3 InstancedMesh, ${fmt.format(renderer.info.render.calls)} chamadas de desenho, ${fmt.format(Math.round(renderer.info.render.triangles / 1000))} mil triângulos, ${Math.round(show.medidor.fps ?? 0)} quadros por segundo`;
    }

    // tier upgrade by measured frame
    if (tier === 'base') {
      acima = (show.medidor.fps ?? 0) >= 57 ? acima + dt : 0;
      if (acima > 2) {
        tier = 'vitrine';
        aplicarTier();
      }
    } else if ((show.medidor.fps ?? 60) < 45) {
      tier = 'base';
      acima = 0;
      aplicarTier();
    }
  };
}
