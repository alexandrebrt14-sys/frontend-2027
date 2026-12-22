import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INSPECIONAR } from '../src/adaptadores/site.mjs';
import { loadPlaywright } from '../src/adaptadores/navegador.mjs';

test('inventário real limita escopo, exclui ocultos e mede união de camadas sem ler valores', { skip: process.env.FRONTEND2027_NAVEGADOR_REAL !== '1', timeout: 30000 }, async () => {
  const { chromium } = await loadPlaywright(process.env);
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 400, height: 800 } });
    await page.setContent(`<!doctype html><html lang="pt-BR" data-theme="claro"><style>
      body{margin:0} .fixo{position:fixed;left:0;width:400px;height:200px;background:white;pointer-events:none}
      #um{top:0} #dois{top:50px} .oculto{display:none} .invisivel{opacity:0}
      @keyframes pulsar{to{transform:translateX(2px)}} .loop{display:inline-block;animation:pulsar 60s infinite}
      main{margin-top:270px} button{background:blue;color:white}
    </style><header><nav aria-label="Principal"><a href="https://exemplo.com/relatorios">Relatórios</a></nav></header>
    <div id="um" class="fixo"><div class="fixo" style="top:0">Filho</div></div><div id="dois" class="fixo"></div>
    <div class="oculto fixo">Oculto</div><div class="invisivel"><button class="primary">Oculto por ancestral</button></div>
    <main><section id="hero"><h1>Relatório</h1><a class="btn-primary" href="https://exemplo.com/comprar">Comprar</a>
    <button data-component="acao" data-variant="primary">Consultar</button><span class="loop">A</span><span class="loop">B</span><span class="loop">C</span></section>
    <form id="busca"><input name="consulta" value="segredo-fixture"></form><table id="dados"><tr><td>42</td></tr></table></main></html>`);
    const i = await page.evaluate(INSPECIONAR);
    assert.equal(i.sistema.versao, 1);
    assert.equal(i.sistema.truncado, false);
    assert.equal(i.sistema.camadas.quantidade, 2);
    assert.equal(i.sistema.camadas.fracaoViewport, 0.3125);
    assert.equal(i.sistema.movimentos.continuos, 3);
    assert.equal(i.sistema.acoes.filter((a) => a.primaria).length, 2);
    assert.equal(i.sistema.componentes[0].papel, 'acao');
    assert.ok(i.sistema.funcoes.includes('campo:consulta'));
    assert.doesNotMatch(JSON.stringify(i.sistema), /segredo-fixture|Oculto por ancestral/);
    // The same button repeated is one function: the inventory has no cut and no false growth.
    await page.evaluate(() => { for (let n = 0; n < 170; n++) { const b = document.createElement('button'); b.textContent = 'Consultar'; document.body.append(b); } });
    const repetidos = await page.evaluate(INSPECIONAR);
    assert.ok(repetidos.sistema.acoes.length <= i.sistema.acoes.length + 1, 'the same button in another region is at most one more entry');
    assert.equal(repetidos.sistema.cortado, undefined);
    // Past the ceiling of distinct functions the list says it was cut and how many there were.
    await page.evaluate(() => { for (let n = 0; n < 2100; n++) { const b = document.createElement('button'); b.textContent = `Abrir item ${n}`; document.body.append(b); } });
    const cortado = await page.evaluate(INSPECIONAR);
    assert.equal(cortado.sistema.acoes.length, 2000);
    assert.equal(cortado.sistema.cortado, true);
    assert.ok(cortado.sistema.totais.acoes > 2000);
  } finally { await browser.close(); }
});

test('link dentro de SVG não derruba a inspeção', { skip: process.env.FRONTEND2027_NAVEGADOR_REAL !== '1', timeout: 30000 }, async () => {
  const { chromium } = await loadPlaywright(process.env);
  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage();
    await pagina.setContent('<base href="https://exemplo.com/"><header><nav><svg width="40" height="40"><a href="/mapa"><rect width="40" height="40"/></a></svg></nav></header>');
    const i = await pagina.evaluate(INSPECIONAR);
    assert.equal(i.falhasDeInspecao, undefined);
    assert.deepEqual(i.sistema.navegacao.map((n) => n.destino), ['https://exemplo.com/mapa']);
  } finally { await navegador.close(); }
});
