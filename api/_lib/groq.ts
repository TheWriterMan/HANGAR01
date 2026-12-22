/**
 * The spam check for the form endpoints: one prompt to a model on Groq, which
 * answers with a JSON verdict. Needs `GROQ_API_KEY`.
 */

// OpenAI's open policy-checking model first, Qwen if it fails. Both answer in under half a second.
const MODELS = ['openai/gpt-oss-safeguard-20b', 'qwen/qwen3.8-27b'];

export type VerdictKind = 'legit' | 'spam' | 'unsure';

async function ask(model: string, prompt: string): Promise<string> {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    // Groq's free tier counts the answer cap against a 2,000-token-a-minute budget,
    // so keep it small; the reply is one short JSON object.
    body: JSON.stringify({
      model,
      temperature: 0,
      max_completion_tokens: 700,
      ...(model.startsWith('openai/') && { reasoning_effort: 'low' }),
      messages: [{ role: 'user', content: prompt }],
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`${model}: ${res.status} ${await res.text()}`);
  const json = await res.json();
  return String(json.choices?.[0]?.message?.content ?? '').replace(/<think>[\s\S]*?<\/think>/g, '');
}

/**
 * Asks each model in turn until one answers, and returns its JSON reply with
 * `verdict` forced to one of the three kinds ("unsure" when it is anything else).
 */
export async function checkWithModel(
  prompt: string,
): Promise<Record<string, unknown> & { verdict: VerdictKind }> {
  let text = '';
  for (const model of MODELS) {
    try {
      text = await ask(model, prompt);
      break;
    } catch (error) {
      console.error(error);
    }
  }
  if (!text) throw new Error('No verification model answered.');
  const match = text.match(/\{[\s\S]*\}/);
  const parsed: Record<string, unknown> = match ? JSON.parse(match[0]) : {};
  const verdict = ['legit', 'spam', 'unsure'].includes(parsed.verdict as string)
    ? (parsed.verdict as VerdictKind)
    : 'unsure';
  return { ...parsed, verdict };
}
