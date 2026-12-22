import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadPlaywright, MEDIR } from '../src/adaptadores/navegador.mjs';

const PAGINA = `<style>
  body{margin:0} div{width:300px;height:80px} .palco{position:relative}
  .enfeite{position:absolute;inset:0;box-shadow:0 0 20px red} .tampa{position:absolute;inset:-30px;width:auto;height:auto;background:#fff}
  .solta{box-shadow:0 0 9px blue} .veu{position:absolute;inset:0;width:auto;height:auto;pointer-events:none}
  .parado{transform:none!important} .cartao:hover{animation:pulo 1s} @keyframes pulo{to{opacity:.5}}
</style>
<div class="palco"><div class="enfeite"></div><div class="tampa"></div></div>
<div style="height:60px"></div>
<div class="palco"><div class="solta"></div><div class="veu"></div></div>
<div class="parado">a</div><div class="some">b</div><div class="cartao">c</div>
<script>let n = 0; setInterval(() => { n++; for (const s of ['.parado', '.some']) document.querySelector(s).style.transform = 'translateX(' + n + 'px)'; if (n > 3) document.querySelector('.some').style.display = 'none'; }, 60)</script>`;

test('navegador: coberto não conta, movimento é o aplicado e animação de hover vale metade', { skip: process.env.FRONTEND2027_NAVEGADOR_REAL !== '1' }, async () => {
  const { chromium } = await loadPlaywright();
  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage({ viewport: { width: 800, height: 900 } });
    await pagina.setContent(PAGINA);
    const m = await pagina.evaluate(MEDIR);
    assert.equal(m.visto.ocultos.sombras, 1);
    assert.ok(m.visto.sombras > 0, 'um véu transparente não cobre');
    assert.equal(m.amostraDeMovimento.mudaram, 0);
    assert.ok(m.visto.animacoesEmEstado > 0 && m.visto.animacoesEmEstado <= 0.5);
    assert.equal(await pagina.evaluate(() => document.adoptedStyleSheets.length), 0);

    // First sweep over the budget, then a veil during the motion window: the covered move does not count.
    await pagina.setContent(`<div id="m" style="width:100px;height:100px;transform:translateX(0px)">m</div>${'<i style="position:absolute;left:300px;top:300px;width:20px;height:20px"></i>'.repeat(1600)}
      <script>let n = 0; setInterval(() => { document.getElementById('m').style.transform = 'translateX(' + (++n % 9) + 'px)'; }, 30)</script>`);
    await pagina.evaluate(() => { setTimeout(() => document.body.insertAdjacentHTML('beforeend', '<div style="position:fixed;left:0;top:0;width:200px;height:200px;background:#fff"></div>'), 100); });
    const cheia = await pagina.evaluate(MEDIR);
    assert.ok(cheia.visto.conferencia.naoConferidos > 0);
    assert.deepEqual(cheia.amostraDeMovimento, { observados: 1, mudaram: 0 });
  } finally {
    await navegador.close();
  }
});
