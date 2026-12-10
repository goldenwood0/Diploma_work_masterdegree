import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, unlink, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CLAUDE_MODEL, CLAUDE_RESERVE_CENTS, ClaudeTutorProvider, claudeCents } from './tutor-claude.js';
import { createTutorProvider } from './tutor-openai.js';
import { TutorBudget, TutorBudgetError } from './tutor-budget.js';
import { tutorInstructions, type TutorEnvelope } from './tutor-provider.js';

const envelope: TutorEnvelope = { system: tutorInstructions, data: { level: 1, language: 'ru', mode: 'explain', material: '你好', errors: [], text: '', history: [] }, maxOutputTokens: 1200 };
const message = (over: Record<string, unknown> = {}) => ({
  id: 'msg_test', type: 'message', role: 'assistant', model: CLAUDE_MODEL, stop_reason: 'end_turn', stop_sequence: null,
  content: [{ type: 'text', text: '你好 (nǐ hǎo) — здравствуйте.' }],
  usage: { input_tokens: 1000, output_tokens: 200, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 }, ...over,
});
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

test('Claude transport contract: fixed model, server key, thinking off, fallback on, lesson data as user content', async () => {
  let reserved = 0; let reservedBeforeCall = -1;
  const calls: Array<{ url: string; headers: Headers; body: any }> = [];
  // Assert after the call: an assertion thrown inside the transport would be hidden as 'Provider unavailable'.
  const transport: typeof fetch = async (url, options) => {
    reservedBeforeCall = reserved;
    calls.push({ url: String(url), headers: new Headers(options?.headers), body: JSON.parse(options?.body as string) });
    return reply(message());
  };
  const provider = new ClaudeTutorProvider('TEST-NOT-A-KEY', { reserve: async () => { reserved++; } }, transport);
  const result = await provider.generate(envelope, new AbortController().signal);
  assert.equal(calls.length, 1); assert.equal(reservedBeforeCall, 1);
  const [{ url, headers, body }] = calls;
  assert.equal(url, 'https://api.anthropic.com/v1/messages');
  // The SDK sends the key either as x-api-key or as a bearer token, depending on its version.
  assert.ok(headers.get('x-api-key') === 'TEST-NOT-A-KEY' || headers.get('authorization') === 'Bearer TEST-NOT-A-KEY');
  assert.match(headers.get('anthropic-beta') ?? '', /server-side-fallback-2026-07-01/);
  assert.equal(body.model, 'claude-sonnet-5-5'); assert.equal(body.max_tokens, 1200);
  assert.deepEqual(body.thinking, { type: 'between_tools' }); assert.equal(body.fallbacks, 'default');
  assert.equal(body.system, tutorInstructions); assert.equal(body.tools, undefined);
  assert.equal(body.messages.length, 1); assert.equal(body.messages[0].role, 'user');
  assert.deepEqual(JSON.parse(body.messages[0].content), envelope.data);
  assert.deepEqual(result, { text: '你好 (nǐ hǎo) — здравствуйте.', usage: { inputTokens: 1000, outputTokens: 200 } });
});

test('Claude error, refusal, cut-off answer and empty or oversized text fail without leaking the provider body', async () => {
  const bad = [
    () => reply({ type: 'error', error: { type: 'authentication_error', message: 'PRIVATE_SERVER_ERROR' } }, 401),
    () => reply(message({ stop_reason: 'refusal', content: [] })),
    () => reply(message({ stop_reason: 'max_tokens' })),
    () => reply(message({ content: [] })),
    () => reply(message({ content: [{ type: 'text', text: 'x'.repeat(6001) }] })),
  ];
  for (const factory of bad) {
    const provider = new ClaudeTutorProvider('TEST-NOT-A-KEY', { reserve: async () => {} }, async () => factory());
    await assert.rejects(provider.generate(envelope, new AbortController().signal), e => !String(e).includes('PRIVATE_SERVER_ERROR'));
  }
});

test('budget denial, pre-cancel and oversized request do not call Claude', async () => {
  let called = false;
  const provider = new ClaudeTutorProvider('TEST-NOT-A-KEY', { reserve: async () => { throw new TutorBudgetError(); } }, async () => { called = true; return reply(message()); });
  await assert.rejects(provider.generate(envelope, new AbortController().signal), TutorBudgetError);
  const c = new AbortController(); c.abort(); await assert.rejects(provider.generate(envelope, c.signal));
  await assert.rejects(provider.generate({ ...envelope, data: { ...envelope.data, material: '你'.repeat(25000) } }, new AbortController().signal));
  assert.equal(called, false);
});

test('usage is recorded and the unused reservation given back, also when the answer is refused', async () => {
  for (const payload of [message(), message({ stop_reason: 'refusal', content: [] })]) {
    const records: unknown[] = []; const released: number[] = [];
    const provider = new ClaudeTutorProvider('TEST-NOT-A-KEY', { reserve: async () => {}, record: async usage => { records.push(usage); }, release: async cents => { released.push(cents); } }, async () => reply(payload));
    if (payload.stop_reason === 'end_turn') await provider.generate(envelope, new AbortController().signal);
    else await assert.rejects(provider.generate(envelope, new AbortController().signal));
    assert.deepEqual(records, [{ inputTokens: 1000, outputTokens: 200 }]);
    // 1000 input tokens = 0.2 cents, 200 output tokens = 0.2 cents: 1 cent kept, the rest given back.
    assert.deepEqual(released, [CLAUDE_RESERVE_CENTS - 1]);
  }
});

test('worst-case attempt fits the reservation', () => {
  assert.ok(claudeCents({ inputTokens: 23500, outputTokens: 1200 }) <= CLAUDE_RESERVE_CENTS);
});

test('Claude budget ledger reserves the worst case, gives back the unused part and stops at $5', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'zhpath-claude-budget-')); const path = join(dir, 'budget.json');
  const budget = () => new TutorBudget(path, { model: CLAUDE_MODEL, reserveCents: CLAUDE_RESERVE_CENTS });
  try {
    await budget().reserve(); await budget().release(5);
    assert.equal(JSON.parse(await readFile(path, 'utf8')).reservedCents, 1);
    await budget().release(100);
    assert.equal(JSON.parse(await readFile(path, 'utf8')).reservedCents, 0);
    await budget().record({ inputTokens: 10, outputTokens: 2 });
    assert.equal(JSON.parse(await readFile(`${path}.usage.jsonl`, 'utf8')).model, CLAUDE_MODEL);
    for (let i = 0; i < Math.floor(500 / CLAUDE_RESERVE_CENTS); i++) await budget().reserve();
    await assert.rejects(budget().reserve(), TutorBudgetError);
  } finally {
    for (const file of [path, `${path}.lock`, `${path}.next`, `${path}.usage.jsonl`]) await unlink(file).catch(e => { if (e.code !== 'ENOENT') throw e; });
    await rmdir(dir);
  }
});

test('Claude tutor needs the explicit switch, the provider choice and the server key', () => {
  const names = ['ZHPATH_TUTOR_ENABLED', 'ZHPATH_TUTOR_PROVIDER', 'ANTHROPIC_API_KEY'] as const;
  const saved = names.map(name => process.env[name]);
  try {
    process.env.ZHPATH_TUTOR_PROVIDER = 'claude'; process.env.ANTHROPIC_API_KEY = 'TEST-NOT-A-KEY';
    delete process.env.ZHPATH_TUTOR_ENABLED; assert.equal(createTutorProvider().kind, 'unconfigured');
    process.env.ZHPATH_TUTOR_ENABLED = 'true'; assert.ok(createTutorProvider() instanceof ClaudeTutorProvider);
    delete process.env.ANTHROPIC_API_KEY; assert.equal(createTutorProvider().kind, 'unconfigured');
  } finally {
    names.forEach((name, i) => { if (saved[i] === undefined) delete process.env[name]; else process.env[name] = saved[i]; });
  }
});
