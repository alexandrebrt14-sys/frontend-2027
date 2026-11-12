// Section surfaces (fundamentos/superficies.mjs): deterministic by seed, limits per boldness, never two
// inverted in a row, mesh only on the hero at boldness 3, CSS with the four tokens and no raw hex.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RITMO_SUPERFICIES, SUPERFICIES, sectionSurfaces, sectionSurfacesCss, vividPalette } from '../../src/algoritmos/index.mjs';

const paleta = vividPalette({ matiz: 285, esquema: 'triade', fundo: 'claro' });
const tipos = (r) => r.plano.map((p) => p.superficie);
const contar = (r, s) => tipos(r).filter((t) => t === s).length;
const HEX = /#[0-9a-f]{3,8}\b/i;

test('superfícies: a mesma semente devolve o mesmo plano e sementes diferentes variam o ritmo', () => {
  const a = sectionSurfaces({ paleta, secoes: 12, ousadia: 2, semente: 7 });
  const b = sectionSurfaces({ paleta, secoes: 12, ousadia: 2, semente: 7 });
  assert.deepEqual(a.plano, b.plano);
  assert.equal(a.css, b.css);
  assert.equal(a.plano.length, 12);
  for (const p of a.plano) for (const k of ['secao', 'superficie', 'fundo', 'tinta', 'acento', 'borda', 'motivo']) assert.ok(p[k], `${p.secao}.${k}`);
  const ritmos = new Set(Array.from({ length: 12 }, (_, s) => tipos(sectionSurfaces({ paleta, secoes: 12, ousadia: 2, semente: s })).join(',')));
  assert.ok(ritmos.size > 1, 'a semente decide onde a alternância começa');
});

test('superfícies: limites por ousadia (1 só base e tingida; 2 inverte a cada 4; 3 malha no herói e inverte a cada 3)', () => {
  assert.deepEqual(Object.keys(RITMO_SUPERFICIES), ['1', '2', '3']);
  for (const semente of [0, 1, 7, 42, 2026]) {
    const o1 = sectionSurfaces({ paleta, secoes: 12, ousadia: 1, semente });
    assert.ok(tipos(o1).every((t) => t === 'base' || t === 'tingida'), `ousadia 1, semente ${semente}: ${tipos(o1)}`);
    assert.match(o1.plano.find((p) => p.superficie === 'tingida').fundo, /^color-mix\(in oklch, oklch\([^)]+\) 8%, oklch\(/);
    const o2 = sectionSurfaces({ paleta, secoes: 12, ousadia: 2, semente });
    assert.ok(contar(o2, 'invertida') >= 2 && contar(o2, 'invertida') <= 3, `ousadia 2, semente ${semente}: ${contar(o2, 'invertida')} invertidas`);
    assert.equal(contar(o2, 'malha'), 0);
    assert.match(o2.plano.find((p) => p.superficie === 'tingida').fundo, / 16%, /);
    const o3 = sectionSurfaces({ paleta, secoes: 12, ousadia: 3, semente });
    assert.ok(contar(o3, 'invertida') >= 3 && contar(o3, 'invertida') <= 4, `ousadia 3, semente ${semente}: ${contar(o3, 'invertida')} invertidas`);
    assert.equal(tipos(o3)[0], 'malha');
    assert.equal(contar(o3, 'malha'), 1);
    assert.match(o3.plano.find((p) => p.superficie === 'tingida').fundo, / 24%, /);
    assert.deepEqual(o3.contagem, { base: contar(o3, 'base'), tingida: contar(o3, 'tingida'), invertida: contar(o3, 'invertida'), malha: 1 });
  }
  assert.equal(sectionSurfaces({ paleta, secoes: 6, ousadia: 9 }).ousadia, 3);
  assert.equal(sectionSurfaces({ paleta, secoes: 6, ousadia: 0 }).ousadia, 1);
});

test('superfícies: nunca duas invertidas seguidas, a última nunca inverte e vizinhas nunca repetem a superfície', () => {
  for (let semente = 0; semente < 40; semente++) {
    for (const ousadia of [1, 2, 3]) {
      for (const n of [1, 2, 3, 4, 5, 8, 12, 20]) {
        const t = tipos(sectionSurfaces({ paleta, secoes: n, ousadia, semente }));
        assert.equal(t.length, n);
        assert.notEqual(t.at(-1), 'invertida', `ousadia ${ousadia}, semente ${semente}, ${n} seções: última invertida`);
        for (let i = 1; i < n; i++) assert.notEqual(t[i], t[i - 1], `ousadia ${ousadia}, semente ${semente}, ${n} seções: ${t[i]} repetida em ${i}`);
      }
    }
  }
  const demovida = Array.from({ length: 8 }, (_, s) => sectionSurfaces({ paleta, secoes: 5, ousadia: 2, semente: s })).flatMap((r) => r.plano).find((p) => /nunca inverte/.test(p.motivo));
  assert.ok(demovida, 'a última seção que bateria o ritmo da invertida fica base ou tingida e diz por quê');
});

test('superfícies: malha só no herói, só na ousadia 3 e só com herói', () => {
  for (const semente of [0, 3, 9]) {
    assert.equal(contar(sectionSurfaces({ paleta, secoes: 8, ousadia: 3, semente, heroi: false }), 'malha'), 0);
    assert.equal(contar(sectionSurfaces({ paleta, secoes: 8, ousadia: 2, semente }), 'malha'), 0);
    const com = sectionSurfaces({ paleta, secoes: 8, ousadia: 3, semente });
    assert.equal(tipos(com)[0], 'malha');
    assert.ok(tipos(com).slice(1).every((t) => t !== 'malha'));
    assert.match(com.plano[0].fundo, /^radial-gradient\(at \d+% \d+%, color-mix\(in oklch, oklch\([^)]+\) 60%, oklch\([^)]+\)\) 0px, transparent 60%\)/);
    assert.notEqual(tipos(sectionSurfaces({ paleta, secoes: 8, ousadia: 2, semente }))[0], 'invertida', 'o herói nunca inverte');
  }
});

test('superfícies: CSS com os quatro tokens por superfície, transição só em fundo e cor, sem hex cru', () => {
  const r = sectionSurfaces({ paleta, secoes: 12, ousadia: 3, semente: 7 });
  for (const s of SUPERFICIES) assert.match(r.css, new RegExp(`^\\[data-superficie="${s}"\\] \\{$`, 'm'), s);
  for (const t of ['fundo', 'tinta', 'acento', 'borda']) assert.equal((r.css.match(new RegExp(`--superficie-${t}: `, 'g')) ?? []).length, 4, t);
  assert.match(r.css, /^\[data-superficie\] \{\n  background-color: var\(--superficie-fundo\);\n  color: var\(--superficie-tinta\);\n  transition: background-color 320ms ease, color 320ms ease;\n\}$/m);
  assert.match(r.css, /^\[data-superficie="malha"\] \{ background: var\(--superficie-fundo\); \}$/m);
  assert.doesNotMatch(r.css, HEX);
  assert.doesNotMatch(JSON.stringify(r.plano), HEX);
  assert.ok(r.plano.every((p) => /^(oklch\(|color-mix\(in oklch, |radial-gradient\()/.test(p.fundo) && /^oklch\(/.test(p.tinta)));
  const inv = r.plano.find((p) => p.superficie === 'invertida');
  assert.ok(inv.fundo.startsWith('color-mix(in oklch, ') && inv.fundo.endsWith(`, ${paleta.neutros[950].css})`), 'invertida no tema claro é o quase-preto tingido pela marca');
  assert.equal(inv.tinta, paleta.neutros[50].css);
  const so2 = sectionSurfacesCss(sectionSurfaces({ paleta, secoes: 4, ousadia: 1 }).plano, { seletor: '[data-fundo]' });
  assert.match(so2, /\[data-fundo="tingida"\] \{/);
  assert.doesNotMatch(so2, /invertida|malha/);
  assert.match(sectionSurfacesCss(r.plano, { seletor: '.secao' }), /^\.secao\[data-superficie="base"\] \{$/m);
  assert.equal(sectionSurfacesCss([]), '');
});

test('superfícies: forma curta da paleta, tema escuro, seções nomeadas e erros', () => {
  const r = sectionSurfaces({ paleta: { acento: 'oklch(0.6 0.25 285)', acento2: 'oklch(0.65 0.2 45)', neutro: 285 }, secoes: ['heroi', 'a', 'b', 'c', 'd', 'e', 'f', 'rodape'], ousadia: 2, semente: 3, tema: 'escuro' });
  assert.deepEqual(r.plano.map((p) => p.secao), ['heroi', 'a', 'b', 'c', 'd', 'e', 'f', 'rodape']);
  assert.equal(r.tema, 'escuro');
  const inv = r.plano.find((p) => p.superficie === 'invertida');
  assert.match(inv.fundo, /^color-mix\(in oklch, oklch\(0\.6 0\.25 285\) 32%, oklch\(0\.97 0\.012 285\)\)$/, 'invertida no tema escuro é quase-branca tingida pela marca');
  assert.match(inv.tinta, /^oklch\(0\.23 0\.012 285\)$/);
  assert.match(inv.motivo, /clara sobre página escura/);
  assert.match(r.plano.find((p) => p.superficie === 'base').fundo, /^oklch\(0\.23 /);
  const texto = sectionSurfaces({ paleta: { acento: 'oklch(0.6 0.25 285)', neutro: 'oklch(0.98 0.01 80)' }, secoes: [{ id: 'x' }, { titulo: 'y' }, {}], ousadia: 1 });
  assert.deepEqual(texto.plano.map((p) => p.secao), ['x', 'y', 'secao-3']);
  assert.equal(texto.plano[0].tinta, 'color-mix(in oklch, oklch(0.98 0.01 80) 10%, black)');
  assert.throws(() => sectionSurfaces({ paleta: {}, secoes: 3 }), /acento/);
  assert.throws(() => sectionSurfaces({ paleta, secoes: 'tres' }), /lista/);
  assert.deepEqual(sectionSurfaces({ paleta, secoes: 0 }), { plano: [], css: '', tema: 'claro', ousadia: 2, semente: 0, contagem: { base: 0, tingida: 0, invertida: 0, malha: 0 } });
});
