// State of one evolution run on disk: run id, atomic estado.json, one-process lock and the marks
// around side effects that let a resumed run know what really happened.
import { mkdirSync, readFileSync, writeFileSync, renameSync, unlinkSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ALFABETO = 'abcdefghijklmnopqrstuvwxyz0123456789';

export function novaCorrida(agora = new Date(), aleatorio = Math.random) {
  const d = (n, t = 2) => String(n).padStart(t, '0');
  const data = `${d(agora.getFullYear(), 4)}${d(agora.getMonth() + 1)}${d(agora.getDate())}`;
  const hora = `${d(agora.getHours())}${d(agora.getMinutes())}${d(agora.getSeconds())}`;
  const sufixo = Array.from({ length: 4 }, () => ALFABETO[Math.floor(aleatorio() * ALFABETO.length) % ALFABETO.length]).join('');
  return `${data}-${hora}-${sufixo}`;
}

function lerJson(arquivo) {
  try {
    const v = JSON.parse(readFileSync(arquivo, 'utf8'));
    return v && typeof v === 'object' ? v : null;
  } catch { return null; }
}

// Windows may refuse the rename for a few milliseconds while an indexer or antivirus holds the target.
function renomear(de, para) {
  for (let tentativa = 0; ; tentativa++) {
    try { renameSync(de, para); return; } catch (e) {
      if (tentativa >= 20 || !['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
    }
  }
}

export function abrirEstado(pasta) {
  const arquivo = join(pasta, 'estado.json');
  return {
    arquivo,
    ler: () => lerJson(arquivo),
    gravar(estado) {
      mkdirSync(pasta, { recursive: true });
      const temporario = `${arquivo}.tmp`;
      writeFileSync(temporario, `${JSON.stringify(estado, null, 2)}\n`);
      renomear(temporario, arquivo);
      return estado;
    },
  };
}

export function pidVivo(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}

export function travar(pasta, { pid = process.pid, agora = () => new Date(), vivo = pidVivo } = {}) {
  mkdirSync(pasta, { recursive: true });
  const arquivo = join(pasta, 'corrida.lock');
  const conteudo = () => JSON.stringify({ pid, desde: agora().toISOString() });
  let assumida = null;
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    try {
      writeFileSync(arquivo, conteudo(), { flag: 'wx' });
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      const dono = lerJson(arquivo);
      // Created a moment ago and still unreadable: another process is between the exclusive create and the
      // write. Unreadable is not evidence of abandonment while the file is that young.
      if (!dono) {
        let idade = Infinity;
        try { idade = agora().getTime() - statSync(arquivo).mtimeMs; } catch { /* gone meanwhile: try again */ }
        // Absolute value: the file system stamp may sit a few ms ahead of the clock.
        if (Math.abs(idade) < 5000) return { ok: false, dono: { pid: null, desde: null } };
      }
      if (dono && dono.pid !== pid && vivo(dono.pid)) return { ok: false, dono: { pid: dono.pid, desde: dono.desde ?? null } };
      if (dono?.pid !== pid) assumida = { pid: dono?.pid ?? null, desde: dono?.desde ?? null };
      // Taking over a dead owner's lock: rename it to a name of our own first. Only one process wins the
      // rename, so two runs that find the same stale lock can never both delete it and both create one.
      const morta = `${arquivo}.morta.${pid}.${tentativa}`;
      try { renameSync(arquivo, morta); } catch (erro) { if (erro.code !== 'ENOENT') throw erro; continue; }
      try { unlinkSync(morta); } catch { /* nothing depends on it */ }
      continue;
    }
    return {
      ok: true,
      assumida,
      liberar() {
        if (lerJson(arquivo)?.pid !== pid) return;
        try { unlinkSync(arquivo); } catch { /* already gone */ }
      },
    };
  }
  const dono = lerJson(arquivo);
  return { ok: false, dono: { pid: dono?.pid ?? null, desde: dono?.desde ?? null } };
}

const chaveDoEfeito = (wave, efeito) => `${wave}:${efeito}`;

// 'antes' starts a new attempt (clears the previous 'depois'); 'depois' closes the current one.
export function marcarEfeito(estado, { wave, efeito, fase, dados = {}, agora = () => new Date() }) {
  if (fase !== 'antes' && fase !== 'depois') throw new Error(`Fase de efeito desconhecida: ${fase} (use antes ou depois).`);
  const chave = chaveDoEfeito(wave, efeito);
  const atual = fase === 'antes' ? {} : estado?.efeitos?.[chave] ?? {};
  const momento = agora().toISOString();
  const marca = {
    ...atual,
    ...dados,
    antes: fase === 'antes' ? momento : atual.antes ?? null,
    depois: fase === 'depois' ? momento : null,
  };
  return { ...estado, efeitos: { ...estado?.efeitos, [chave]: marca } };
}

export function efeitoPendente(estado, wave, efeito) {
  const marca = estado?.efeitos?.[chaveDoEfeito(wave, efeito)];
  if (marca?.depois) return 'concluido';
  return marca?.antes ? 'incerto' : 'nao-iniciado';
}
