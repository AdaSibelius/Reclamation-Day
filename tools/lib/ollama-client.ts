export const OLLAMA_ENDPOINT =
  process.env.OLLAMA_ENDPOINT ?? 'http://localhost:11434/v1/chat/completions';

export const TIER1_CRITIC = 'lfm2.5:24b';
export const TIER2_SCOUT = 'gemma4:12b-extended';
export const TIER3_BULK = 'hermes3:8b';

export interface OllamaRequest {
  model: string;
  system: string;
  prompt: string;
  mock?: boolean;
  timeoutMs?: number;
  jsonMode?: boolean;
}

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string } }>;
}

/**
 * Invokes the local OpenAI-compatible Ollama endpoint.
 * Enforces the Anti-Rescue Invariant: throws explicit errors on failure rather than falling back.
 */
export async function callOllama(req: OllamaRequest): Promise<string> {
  if (req.mock) {
    return `[MOCK:${req.model}] Deterministic stub response for prompt (${req.prompt.length} chars).`;
  }

  const timeoutMs = req.timeoutMs ?? 240_000;
  let res: Response;
  try {
    res = await fetch(OLLAMA_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: req.model,
        temperature: 0.2,
        ...(req.jsonMode ? { response_format: { type: 'json_object' } } : {}),
        messages: [
          { role: 'system', content: req.system },
          { role: 'user', content: req.prompt },
        ],
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(
      `Ollama request failed (${OLLAMA_ENDPOINT}, model=${req.model}). Ensure local Ollama is running and invoked with BypassSandbox: true. Detail: ${detail}`,
    );
  }

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Ollama HTTP ${res.status} for model=${req.model}: ${body}`);
  }

  const data = (await res.json()) as ChatCompletionResponse;
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error(`Ollama returned empty completion for model=${req.model}.`);
  }
  return content;
}
