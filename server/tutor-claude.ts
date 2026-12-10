import Anthropic from '@anthropic-ai/sdk';
import type { TutorBudget } from './tutor-budget.js';
import type { TutorEnvelope, TutorProvider } from './tutor-provider.js';

// Claude (Anthropic API). The key stays on the server: ANTHROPIC_API_KEY in .env, never VITE_*.
export const CLAUDE_MODEL = 'claude-sonnet-5-5';
// Standard Claude Sonnet 5.5 prices: $2 per 1M input tokens, $10 per 1M output tokens
// (checked 2026-12-10). Review this and CLAUDE_RESERVE_CENTS if the model or prices change.
const CENTS_PER_INPUT_TOKEN = 2 / 10_000;
const CENTS_PER_OUTPUT_TOKEN = 10 / 10_000;
// Worst case of one attempt: <=70 KB of input (at most ~23k tokens, 4.7 cents) and
// <=1200 output tokens (1.2 cents). The unused part is given back after the answer.
export const CLAUDE_RESERVE_CENTS = 6;

export function claudeCents(usage: { inputTokens: number; outputTokens: number }) {
  return usage.inputTokens * CENTS_PER_INPUT_TOKEN + usage.outputTokens * CENTS_PER_OUTPUT_TOKEN;
}

export class ClaudeTutorProvider implements TutorProvider {
  readonly kind = 'live' as const;
  readonly timeoutMs = 30000;
  private client: Anthropic;
  constructor(key: string, private budget: Pick<TutorBudget, 'reserve'> & Partial<Pick<TutorBudget, 'record' | 'release'>>, transport: typeof fetch = fetch) {
    // No automatic retries: every attempt is paid for and reserved in the budget.
    // Fixed address: an ANTHROPIC_BASE_URL in the environment must not redirect lesson data or the key.
    this.client = new Anthropic({ apiKey: key, baseURL: 'https://api.anthropic.com', maxRetries: 0, fetch: transport });
  }
  async generate(input: TutorEnvelope, signal: AbortSignal) {
    const data = JSON.stringify(input.data);
    if (Buffer.byteLength(input.system + data, 'utf8') > 70000 || signal.aborted) throw new Error('Input unavailable');
    await this.budget.reserve();
    if (signal.aborted) throw new Error('Cancelled');
    let response;
    try {
      response = await this.client.beta.messages.create({
        model: CLAUDE_MODEL, max_tokens: input.maxOutputTokens,
        // A short tutoring answer needs no hidden reasoning: faster and cheaper.
        thinking: { type: 'between_tools' }, output_config: { effort: 'medium' },
        // If Claude declines on a safety check, the API retries the same request on another model.
        betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
        system: input.system,
        messages: [{ role: 'user', content: data }],
      }, { signal });
    } catch {
      // Never pass provider error bodies or headers on.
      throw new Error('Provider unavailable');
    }
    const usage = {
      inputTokens: response.usage.input_tokens + (response.usage.cache_creation_input_tokens ?? 0) + (response.usage.cache_read_input_tokens ?? 0),
      outputTokens: response.usage.output_tokens,
    };
    // A refusal or a cut-off answer is still billed: record usage before checking the answer.
    await this.budget.record?.(usage);
    await this.budget.release?.(CLAUDE_RESERVE_CENTS - Math.ceil(claudeCents(usage)));
    // 'max_tokens' means the answer was cut off; 'refusal' means every model declined.
    if (response.stop_reason !== 'end_turn') throw new Error('Invalid response');
    const text = response.content.flatMap(block => block.type === 'text' ? [block.text] : []).join('\n').trim();
    if (!text || text.length > 6000) throw new Error('Invalid response');
    return { text, usage };
  }
}
