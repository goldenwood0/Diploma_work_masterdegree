import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ClaudePhotoCheck, PHOTO_RESERVE_CENTS, createPhotoCheck, photoRules } from './photo-check.js';

const reply = (text: string, over: Record<string, unknown> = {}, status = 200) => new Response(JSON.stringify({
  id: 'msg_test', type: 'message', role: 'assistant', model: 'claude-sonnet-5-5', stop_reason: 'end_turn', stop_sequence: null,
  content: [{ type: 'text', text }], usage: { input_tokens: 700, output_tokens: 12, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 }, ...over,
}), { status, headers: { 'content-type': 'application/json' } });
const allow = '{"verdict":"allow"}';

function setup(answer: () => Response, reserve: () => Promise<void> = async () => {}) {
  const log: string[] = []; const calls: Array<{ url: string; body: any }> = [];
  const check = new ClaudePhotoCheck('TEST-NOT-A-KEY', {
    reserve: async () => { await reserve(); log.push('reserve'); }, record: async () => { log.push('record'); }, release: async cents => { log.push(`release ${cents}`); },
  }, async (url, options) => { log.push('call'); calls.push({ url: String(url), body: JSON.parse(options?.body as string) }); return answer(); });
  return { check, log, calls };
}

test('the picture goes to Claude as an image with fixed rules, and the unused money is returned', async () => {
  const { check, log, calls } = setup(() => reply(allow));
  assert.equal(await check.allows('/9j/AA=='), true);
  assert.equal(calls.length, 1); assert.match(calls[0].url, /^https:\/\/api\.anthropic\.com\/v1\/messages/);
  assert.equal(calls[0].body.system, photoRules);
  assert.deepEqual(calls[0].body.messages[0].content[0], { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: '/9j/AA==' } });
  assert.deepEqual(log, ['reserve', 'call', 'record', `release ${PHOTO_RESERVE_CENTS - 1}`]);
  assert.equal(await setup(() => reply('{"verdict":"reject"}')).check.allows('/9j/AA=='), false);
});

test('no clear answer never counts as permission', async () => {
  for (const answer of [
    () => reply('allow'), () => reply('{"verdict":"maybe"}'), () => reply('{"verdict":"allow","note":"x"}'), () => reply(''),
    () => reply(allow, { stop_reason: 'max_tokens' }), () => reply(allow, { stop_reason: 'refusal' }),
    () => reply('PRIVATE_SERVER_ERROR', {}, 500),
  ]) await assert.rejects(setup(answer).check.allows('/9j/AA=='), error => !String(error).includes('PRIVATE_SERVER_ERROR'));
  const empty = setup(() => reply(allow), async () => { throw new Error('Budget exhausted'); });
  await assert.rejects(empty.check.allows('/9j/AA==')); assert.equal(empty.calls.length, 0);
});

test('the check needs the switch, Claude as the provider and the server key', () => {
  const names = ['ZHPATH_TUTOR_ENABLED', 'ZHPATH_TUTOR_PROVIDER', 'ANTHROPIC_API_KEY'] as const;
  const saved = names.map(name => process.env[name]);
  try {
    process.env.ZHPATH_TUTOR_ENABLED = 'true'; process.env.ZHPATH_TUTOR_PROVIDER = 'claude'; process.env.ANTHROPIC_API_KEY = 'TEST-NOT-A-KEY';
    assert.equal(createPhotoCheck().available, true);
    process.env.ZHPATH_TUTOR_PROVIDER = 'ollama'; assert.equal(createPhotoCheck().available, false);
    process.env.ZHPATH_TUTOR_PROVIDER = 'claude'; delete process.env.ANTHROPIC_API_KEY; assert.equal(createPhotoCheck().available, false);
  } finally {
    names.forEach((name, i) => { if (saved[i] === undefined) delete process.env[name]; else process.env[name] = saved[i]; });
  }
});
