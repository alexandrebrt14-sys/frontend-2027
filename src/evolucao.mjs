// Evolution from a link: diagnoses a page or portal captured in the browser (src/adaptadores/site.mjs),
// scores eleven areas, profiles the site, synthesizes the findings by common cause and builds the fixed
// plan of five sequential, incremental waves for vibecoding (Codex or Claude Code), plus a final round
// that covers the gaps left after review. Pure: no browser, no network, no disk writes ("Conselheiro não
// executa"). Every number here is a target to push the site toward more power, never a gate.
export * from './evolucao/diagnostico.mjs';
export * from './evolucao/plano.mjs';
export * from './evolucao/prompt.mjs';
export * from './evolucao/comparacao.mjs';
