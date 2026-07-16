export async function sendToClaude({ apiKey, systemPrompt, messages }) {
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) {
    headers['x-api-key'] = apiKey;
    headers['anthropic-version'] = '2023-06-01';
    headers['anthropic-dangerous-direct-browser-access'] = 'true';
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1000,
      system: systemPrompt,
      messages,
    }),
  });

  const data = await response.json();
  if (data && data.error) {
    throw new Error(data.error.message || 'API error');
  }

  const text = data?.content?.map((b) => (b.type === 'text' ? b.text : '')).join('\n').trim();
  if (!text) throw new Error('Empty response');
  return text;
}
