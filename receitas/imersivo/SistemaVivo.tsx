// Componente React do sistema vivo: monta a cena do frontend-2027 num elemento e desmonta sem deixar nada vivo.
'use client';
// Gere o módulo com `node src/cli.mjs sistema-vivo --modulo src/sistema-vivo/sistema-vivo.mjs [--espec x.json]`
// e copie este arquivo para o lado dele. O CSS entra uma vez, escopado em .sistema-vivo por @scope, sem tocar
// html, body nem as classes do app. PixiJS (frota acima de 3.000 robôs) e Three.js (gêmeo 3D) vêm do app:
//   <SistemaVivo espec={espec} pixi={await import('pixi.js')} three={() => import('three')} />
// Sem pixi, a frota fica no Canvas 2D (até 2.000 robôs medidos lisos); sem three, o gêmeo mostra o pôster.
import { useEffect, useMemo, useRef } from 'react';
import { cssSistemaVivoEscopado, marcacao, montarSistemaVivo, type EspecSistemaVivo, type ParteDaCena } from './sistema-vivo.mjs';

let estiloPronto = false;
function garantirEstilo() {
  if (estiloPronto || typeof document === 'undefined') return;
  const folha = new CSSStyleSheet();
  folha.replaceSync(cssSistemaVivoEscopado);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, folha];
  estiloPronto = true;
}

type Vivo = ReturnType<typeof montarSistemaVivo>;

export interface SistemaVivoProps {
  espec?: EspecSistemaVivo;
  partes?: ParteDaCena[];
  pixi?: unknown;
  three?: () => Promise<unknown>;
  className?: string;
  aoMontar?: (vivo: Vivo) => void;
}

export function SistemaVivo({ espec, partes, pixi, three, className, aoMontar }: SistemaVivoProps) {
  const ref = useRef<HTMLDivElement>(null);
  // The markup only changes with the spec or the parts; the runtime remounts with it.
  const html = useMemo(() => marcacao(espec, { partes }), [espec, partes]);
  useEffect(() => {
    if (!ref.current) return undefined;
    garantirEstilo();
    const vivo = montarSistemaVivo(ref.current, { espec, pixi, three });
    aoMontar?.(vivo);
    return () => vivo.destruir();
  }, [html, espec, pixi, three, aoMontar]);
  return <div ref={ref} className={`sistema-vivo ${className ?? ''}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
