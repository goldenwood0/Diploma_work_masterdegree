import 'reflect-metadata';
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import supertest from 'supertest';
import type { INestApplication } from '@nestjs/common';
import { createApp } from './app.js';
import { Database } from './database.js';
import { hashPassword } from './passwords.js';

let app: INestApplication; let db: Database;
const origin = process.env.APP_ORIGIN!;
const password = 'Test-only-password-2026!'; const invite = 'Test+Invite/Code2026==';
const domain = `${randomUUID()}.example.test`;
const realFetch = globalThis.fetch;
// What the fake Google answers; `claims` overrides single fields of the id token.
let google = { calls: 0, status: 200, claims: {} as Record<string, unknown> };
let sent = new URLSearchParams();

before(async () => {
  process.env.GOOGLE_CLIENT_ID = 'test-client'; process.env.GOOGLE_CLIENT_SECRET = 'test-secret';
  app = await createApp(); db = app.get(Database);
  globalThis.fetch = async (url, init) => {
    assert.equal(String(url), 'https://oauth2.googleapis.com/token');
    google.calls++; sent = init!.body as URLSearchParams;
    const payload = Buffer.from(JSON.stringify(google.claims)).toString('base64url');
    return Response.json(google.status === 200 ? { id_token: `x.${payload}.x` } : { error: 'invalid_client' }, { status: google.status });
  };
});
beforeEach(() => { google = { calls: 0, status: 200, claims: {} }; });
after(async () => {
  globalThis.fetch = realFetch;
  delete process.env.GOOGLE_CLIENT_ID; delete process.env.GOOGLE_CLIENT_SECRET;
  await db.user.deleteMany({ where: { email: { endsWith: domain } } });
  await app.close();
});

const api = () => supertest(app.getHttpServer());
const post = (path: string, body: object = {}, cookie = '') => api().post(`/api/auth/${path}`).set('Origin', origin).set('X-ZhPath-Request', '1').set('Cookie', cookie).send(body);
const cookies = (response: { headers: Record<string, unknown> }) => (response.headers['set-cookie'] as unknown as string[] ?? []);
const cookieOf = (response: { headers: Record<string, unknown> }, name: string) => cookies(response).find(c => c.startsWith(`${name}=`) && !c.startsWith(`${name}=;`))?.split(';')[0];
const person = () => ({ sub: randomUUID(), email: `${randomUUID()}@${domain}`, name: 'Айгерим' });
async function begin(path = 'google/start', body: object = {}, session = '') {
  const response = await post(path, body, session).expect(200);
  return { url: new URL(response.body.url), flow: cookieOf(response, 'zhpath_google')! };
}
async function finish({ url, flow }: Awaited<ReturnType<typeof begin>>, who: object, change: Record<string, unknown> = {}) {
  google.claims = { iss: 'https://accounts.google.com', aud: 'test-client', exp: Date.now() / 1000 + 600, nonce: url.searchParams.get('nonce'), email_verified: true, ...who, ...change };
  const response = await api().get('/api/auth/google/callback').query({ code: 'code', state: url.searchParams.get('state')! }).set('Cookie', flow).expect(302);
  return { to: response.headers.location.replace(origin, ''), session: cookieOf(response, 'zhpath_session'), response };
}
const passwordUser = (email = `${randomUUID()}@${domain}`) => hashPassword(password).then(passwordHash => db.user.create({ data: { email, name: 'Old', passwordHash, emailVerifiedAt: new Date() } }));
const signIn = async (email: string) => cookieOf(await post('login', { email, password }).expect(200), 'zhpath_session')!;

test('the first Google sign-in creates one student account, the next ones open it', async () => {
  const who = person();
  const start = await begin('google/start', { uiLanguage: 'kk' });
  assert.equal(start.url.searchParams.get('redirect_uri'), `${origin}/api/auth/google/callback`);
  const first = await finish(start, who);
  assert.equal(createHash('sha256').update(sent.get('code_verifier')!).digest('base64url'), start.url.searchParams.get('code_challenge'));
  assert.equal(first.to, '/#/');
  assert.match(cookies(first.response).find(c => c.startsWith('zhpath_session='))!, /HttpOnly.*SameSite=Strict/);
  const { user } = (await api().get('/api/auth/me').set('Cookie', first.session!).expect(200)).body;
  assert.deepEqual([user.email, user.googleEmail, user.name, user.role, user.settings.uiLanguage], [who.email, who.email, who.name, 'STUDENT', 'kk']);
  assert.equal(user.googleId, undefined); assert.equal(user.passwordHash, undefined);
  // The Google address may change, the id does not.
  const again = await finish(await begin(), { ...who, email: `new-${who.email}` });
  assert.equal((await api().get('/api/auth/me').set('Cookie', again.session!)).body.user.id, user.id);
  await post('login', { email: who.email, password }).expect(401);
  await post('google/unlink', {}, again.session).expect(400);
});

test('an existing account is never opened by a matching address, only after connecting Google', async () => {
  const old = await passwordUser(); const who = { ...person(), email: old.email };
  const refused = await finish(await begin(), who);
  assert.equal(refused.to, '/#/login?google=exists'); assert.equal(refused.session, undefined);
  const session = await signIn(old.email);
  await post('google/link').expect(401);
  assert.equal((await finish(await begin('google/link', {}, session), who)).to, '/#/profile?google=linked');
  const opened = await finish(await begin(), who);
  assert.equal((await api().get('/api/auth/me').set('Cookie', opened.session!)).body.user.id, old.id);
  await signIn(old.email); // The password still works.
  const other = await passwordUser(); const otherSession = await signIn(other.email);
  assert.equal((await finish(await begin('google/link', {}, otherSession), who)).to, '/#/profile?google=taken');
  assert.equal((await post('google/unlink', {}, session).expect(200)).body.user.googleEmail, null);
  assert.equal((await finish(await begin(), who)).to, '/#/login?google=exists');
});

test('connecting stops when the session has ended', async () => {
  const old = await passwordUser(); const session = await signIn(old.email);
  const start = await begin('google/link', {}, session);
  await post('logout', {}, session).expect(200);
  assert.equal((await finish(start, person())).to, '/#/profile?google=expired');
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: old.id } })).googleId, null);
});

test('foreign, forged and refused answers do not sign anyone in', async () => {
  const start = await begin(); const callback = '/api/auth/google/callback';
  const state = start.url.searchParams.get('state')!;
  const to = async (query: object, cookie: string) => (await api().get(callback).query(query).set('Cookie', cookie).expect(302)).headers.location;
  assert.match(await to({ code: 'c', state }, ''), /login\?google=expired$/);
  assert.match(await to({ code: 'c', state: 'other' }, start.flow), /expired$/);
  const [payload, signature] = start.flow.split('=')[1].split('.');
  const forged = { ...JSON.parse(Buffer.from(payload, 'base64url').toString()), link: { userId: 'x', sessionId: 'y' } };
  assert.match(await to({ code: 'c', state }, `zhpath_google=${Buffer.from(JSON.stringify(forged)).toString('base64url')}.${signature}`), /expired$/);
  assert.match(await to({ error: 'access_denied', state }, start.flow), /cancelled$/);
  assert.equal(google.calls, 0);
  const who = person();
  for (const change of [{ aud: 'other' }, { nonce: 'other' }, { iss: 'https://evil.example' }, { exp: 1 }, { email_verified: false }]) {
    const result = await finish(await begin(), who, change);
    assert.equal(result.to, '/#/login?google=failed'); assert.equal(result.session, undefined);
  }
  google.status = 401;
  assert.equal((await finish(await begin(), who)).to, '/#/login?google=failed');
  assert.equal(await db.user.count({ where: { email: who.email } }), 0);
  await api().post('/api/auth/google/start').send({}).expect(403);
});

test('the hosted site creates Google accounts only by invite', async () => {
  const previous = process.env.ZHPATH_HOSTED;
  process.env.ZHPATH_HOSTED = 'true'; process.env.ZHPATH_INVITE_CODE = invite;
  try {
    const who = person();
    assert.equal((await finish(await begin(), who)).to, '/#/login?google=invite');
    await post('google/start', { invite: 'wrong-code-wrong-code' }).expect(403);
    assert.equal((await finish(await begin('google/start', { invite }), who)).to, '/#/');
    assert.equal((await finish(await begin(), who)).to, '/#/');
  } finally {
    if (previous === undefined) delete process.env.ZHPATH_HOSTED; else process.env.ZHPATH_HOSTED = previous;
    delete process.env.ZHPATH_INVITE_CODE;
  }
});

test('without keys the button is off', async () => {
  assert.equal((await api().get('/api/auth/providers')).body.google, true);
  delete process.env.GOOGLE_CLIENT_SECRET;
  try {
    assert.equal((await api().get('/api/auth/providers')).body.google, false);
    await post('google/start').expect(404);
  } finally { process.env.GOOGLE_CLIENT_SECRET = 'test-secret'; }
});
