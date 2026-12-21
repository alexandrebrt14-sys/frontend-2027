// Helpers shared by more than one module of src/evolucao/. Not re-exported by src/evolucao.mjs.
import { AREAS } from './diagnostico.mjs';

const tituloDaArea = (a) => (a.area === 'repositorio' ? 'Repositório' : AREAS[a.area]?.titulo ?? a.area);
export const virgula = (n) => String(n).replace('.', ',');
const textoGanho = (n) => (n > 0 ? `até +${virgula(n)} na nota geral` : 'não move a nota, prova pela observação');
export const linhaAchado = (a, prefixo = '- ') => `${prefixo}[${'!'.repeat(a.severidade)}] **${tituloDaArea(a)}:** ${a.gap}${a.recomendacao ? `. ${a.recomendacao}` : ''}${a.funcoes?.length ? ` (${a.funcoes.map((f) => `\`${f}\``).join(', ')})` : ''}${a.ganhoGeral != null ? ` · ${textoGanho(a.ganhoGeral)}` : ''}${a.ocorrencias > 1 ? ` · ${a.ocorrencias} ocorrências${a.paginas?.length ? ` em ${a.paginas.join(', ')}` : ''}` : ''}`;
export const linhaPasso = (p) => `${p.ordem}. [wave ${p.wave}] ${p.passo}${p.funcao ? ` — \`${p.funcao}\`` : ''} · resolve ${p.lacunas} lacuna(s), gravidade ${p.gravidade}, cerca de ${p.esforco} h (estimativa)${p.ganhoGeral > 0 ? `, até +${virgula(p.ganhoGeral)} na nota geral` : ''}`;
export const nomeDaStack = (mapa) => {
  const s = mapa?.stack ?? {};
  return [s.framework && `${s.framework.nome} ${s.framework.versao ?? ''}`.trim(), s.estilo && `${s.estilo.nome} ${s.estilo.versao ?? ''}`.trim()].filter(Boolean);
};

export function linhaAssinaturaMedida({ larguras, presentes }) {
  const recorte = `na rota de entrada em ${larguras.join(' e ')} px`;
  return presentes.length
    ? `- Em pelo menos uma das larguras medidas ${recorte}, apareceram sinais compatíveis com ${presentes.join(', ')}.`
    : `- A medição ${recorte} não detectou técnicas do catálogo.`;
}
