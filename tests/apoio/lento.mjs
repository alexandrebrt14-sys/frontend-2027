// Marks a test that starts real processes, git or servers: `npm run test:rapido` skips it.
export const lento = process.env.FRONTEND2027_RAPIDO ? { skip: 'suíte completa: npm test' } : {};
