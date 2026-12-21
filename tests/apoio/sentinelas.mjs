// The served page of a fake runner: it carries every publication sentinel the fake agent was asked to
// write, read from the wave prompts. Not a test file.
export const sentinelas = (marcas = []) => ({
  marcas,
  ver(prompt) {
    const marca = prompt.match(/name="frontend-2027-wave" content="([^"]+)"/)?.[1];
    if (marca) marcas.push(marca);
  },
  buscar: async () => marcas.map((m) => `<meta name="frontend-2027-wave" content="${m}">`).join(' '),
});
