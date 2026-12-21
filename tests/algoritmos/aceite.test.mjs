import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acceptanceCriteria, checkAcceptance, auditSummary } from '../../src/algoritmos/qualidade/aceite.mjs';

const diag = (navegacao) => ({ clareza: { amostras: [{ pagina: 'https://exemplo.com/', rota: '/', largura: 390, tema: 'claro', navegacao }] } });

test('destino que some reprova o critério de função; área sem nota fica sem resposta', () => {
  const antes = diag([{ rotulo: 'Sobre', destino: 'https://exemplo.com/sobre' }]);
  const criterios = acceptanceCriteria(antes, { metasPorArea: [{ area: 'identidade', titulo: 'Identidade e cor', meta: 80 }] });
  assert.equal(criterios[0].texto, 'o destino /sobre continua alcançável a partir de /');
  const r = checkAcceptance(criterios, antes, diag([]), { areas: [{ area: 'identidade', antes: 40, depois: null, delta: null }] });
  assert.deepEqual(r.itens.map((i) => i.passou), [false, null]);
  assert.deepEqual(r.perdidas, ['destino /sobre em /']);
  assert.equal(r.todosPassaram, false);
});

test('arquivo afirmado e ausente do registro sai sem prova', () => {
  const r = auditSummary({ arquivos: ['app/page.tsx (agente)', 'app/menu.tsx'], valores: ['gap 24px'], decisoes: ['bento de doze colunas'] },
    { arquivosDaWave: ['app/page.tsx'], diffTexto: '+  gap: 24px;' });
  assert.deepEqual(r.linhas.map((l) => l.comprovada), [true, false, null, true]);
  assert.equal(r.linhas[1].motivo, 'afirmado sem prova no registro');
  assert.equal(r.semProva, 1);
  // Unavailable evidence is not empty evidence.
  assert.equal(auditSummary({ arquivos: ['app/menu.tsx'] }, { arquivosDaWave: null, diffTexto: null }).linhas[0].comprovada, null);
  // A listed file does not prove a value that only shows up in a removed line.
  const v = auditSummary({ decisoes: ['app/page.tsx: espaçamento 48px'] }, { arquivosDaWave: ['app/page.tsx'], diffTexto: '-  gap: 48px;\n+  gap: 24px;' });
  assert.equal(v.linhas[0].motivo, 'arquivo no registro, valor citado ausente do que foi acrescentado');
});
