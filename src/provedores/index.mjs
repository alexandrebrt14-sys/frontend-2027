// Common provider interface: generate({ modelo, sistema, mensagens, maxTokens, chave, fetchImpl })
// returns { texto, tokensEntrada, tokensSaida }. Messages use { papel: 'user'|'assistant', conteudo }.

async function postJson(fetchImpl, url, headers, body) {
  const resp = await fetchImpl(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  const texto = await resp.text();
  if (!resp.ok) {
    const erro = new Error(`HTTP ${resp.status} em ${new URL(url).host}: ${texto.slice(0, 300)}`);
    erro.status = resp.status;
    throw erro;
  }
  return JSON.parse(texto);
}

const toOpenAi = (sistema, mensagens) => [
  ...(sistema ? [{ role: 'system', content: sistema }] : []),
  ...mensagens.map((m) => ({ role: m.papel, content: m.conteudo })),
];

function openAiCompatible(baseUrl, { tokenParam = 'max_tokens' } = {}) {
  return async ({ modelo, sistema, mensagens, maxTokens = 4096, chave, fetchImpl = fetch }) => {
    const dados = await postJson(fetchImpl, `${baseUrl}/chat/completions`, { authorization: `Bearer ${chave}` }, {
      model: modelo,
      messages: toOpenAi(sistema, mensagens),
      [tokenParam]: maxTokens,
    });
    return {
      texto: dados.choices?.[0]?.message?.content ?? '',
      tokensEntrada: dados.usage?.prompt_tokens ?? 0,
      tokensSaida: dados.usage?.completion_tokens ?? 0,
    };
  };
}

async function anthropic({ modelo, sistema, mensagens, maxTokens = 4096, chave, fetchImpl = fetch }) {
  const dados = await postJson(
    fetchImpl,
    'https://api.anthropic.com/v1/messages',
    { 'x-api-key': chave, 'anthropic-version': '2023-06-01' },
    {
      model: modelo,
      max_tokens: maxTokens,
      ...(sistema ? { system: sistema } : {}),
      messages: mensagens.map((m) => ({ role: m.papel, content: m.conteudo })),
    },
  );
  return {
    texto: (dados.content || []).filter((b) => b.type === 'text').map((b) => b.text).join(''),
    tokensEntrada: dados.usage?.input_tokens ?? 0,
    tokensSaida: dados.usage?.output_tokens ?? 0,
  };
}

async function google({ modelo, sistema, mensagens, maxTokens = 4096, chave, fetchImpl = fetch }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`;
  const dados = await postJson(fetchImpl, url, { 'x-goog-api-key': chave }, {
    ...(sistema ? { systemInstruction: { parts: [{ text: sistema }] } } : {}),
    contents: mensagens.map((m) => ({ role: m.papel === 'assistant' ? 'model' : 'user', parts: [{ text: m.conteudo }] })),
    generationConfig: { maxOutputTokens: maxTokens },
  });
  return {
    texto: (dados.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join(''),
    tokensEntrada: dados.usageMetadata?.promptTokenCount ?? 0,
    tokensSaida: dados.usageMetadata?.candidatesTokenCount ?? 0,
  };
}

export const PROVEDORES = {
  anthropic: { gerar: anthropic, variaveis: ['ANTHROPIC_API_KEY'] },
  openai: { gerar: openAiCompatible('https://api.openai.com/v1', { tokenParam: 'max_completion_tokens' }), variaveis: ['OPENAI_API_KEY'] },
  google: { gerar: google, variaveis: ['GOOGLE_AI_API_KEY', 'GEMINI_API_KEY', 'GOOGLE_API_KEY'] },
  groq: { gerar: openAiCompatible('https://api.groq.com/openai/v1'), variaveis: ['GROQ_API_KEY'] },
  perplexity: { gerar: openAiCompatible('https://api.perplexity.ai'), variaveis: ['PERPLEXITY_API_KEY'] },
};

export function keyFor(provedor, env = process.env) {
  const def = PROVEDORES[provedor];
  if (!def) throw new Error(`Provedor desconhecido: ${provedor}`);
  for (const nome of def.variaveis) if (env[nome]) return env[nome];
  return null;
}
