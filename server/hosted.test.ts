import 'reflect-metadata';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import supertest from 'supertest';
import type { INestApplication } from '@nestjs/common';
import { createApp } from './app.js';
import { Database } from './database.js';
import { claimDailyTutorRequest } from './hosted.js';
import { TutorBudgetError } from './tutor-budget.js';
import { DatabaseTutorBudget } from './tutor-ledger.js';

let app: INestApplication;
let db: Database;
const invite = 'Test+Invite/Code2026==';
const previous = process.env.ZHPATH_HOSTED;
before(async () => { process.env.ZHPATH_HOSTED = 'true'; process.env.ZHPATH_INVITE_CODE = invite; app = await createApp(); db = app.get(Database); });
after(async () => {
  if (previous === undefined) delete process.env.ZHPATH_HOSTED; else process.env.ZHPATH_HOSTED = previous;
  delete process.env.ZHPATH_INVITE_CODE;
  await app.close();
});

const post = (path: string, body: object) => supertest(app.getHttpServer()).post(`/api/auth/${path}`).set('Origin', process.env.APP_ORIGIN!).set('X-ZhPath-Request', '1').send(body);

test('the hosted site registers only invited people and never needs mail', async () => {
  const email = `test-${randomUUID()}@example.test`;
  const person = { email, password: 'Test-only-password-2026!', name: 'Test' };
  try {
    await post('register', person).expect(403);
    await post('register', { ...person, invite: 'wrong-code-wrong-code' }).expect(403);
    await post('forgot-password', { email }).expect(403);
    await post('resend-verification', { email }).expect(403);
    assert.equal(await db.user.count({ where: { email } }), 0);
    // "+" becomes a space in a link: the code still works.
    const created = await post('register', { ...person, invite: invite.replace('+', ' ') }).expect(201);
    assert.equal(created.body.ready, true);
    await post('register', { ...person, invite }).expect(409);
    const user = (await post('login', { email, password: person.password }).expect(200)).body.user;
    assert.equal(user.role, 'STUDENT');
    delete process.env.ZHPATH_INVITE_CODE;
    await post('register', { ...person, email: `x${email}`, invite }).expect(403);
  } finally { process.env.ZHPATH_INVITE_CODE = invite; await db.user.deleteMany({ where: { email: { endsWith: email } } }); }
});

test('the daily AI limit is per account, survives restarts and starts again the next day', async () => {
  const id = randomUUID(); const other = randomUUID(); const day = new Date('2026-12-24T10:00:00Z');
  process.env.ZHPATH_TUTOR_DAILY_LIMIT = '2';
  try {
    const results = await Promise.allSettled(Array.from({ length: 5 }, () => claimDailyTutorRequest(db, id, day)));
    assert.equal(results.filter(r => r.status === 'fulfilled').length, 2);
    await claimDailyTutorRequest(db, other, day);
    await claimDailyTutorRequest(db, id, new Date('2026-12-25T10:00:00Z'));
  } finally { delete process.env.ZHPATH_TUTOR_DAILY_LIMIT; await db.tutorLedger.deleteMany({ where: { OR: [{ id: { endsWith: id } }, { id: { endsWith: other } }] } }); }
});

test('the database ledger survives restarts and parallel requests cannot exceed its limit', async () => {
  const id = `test-${randomUUID()}`;
  const budget = () => new DatabaseTutorBudget(db, { id, reserveCents: 6, limitCents: 20 });
  try {
    const results = await Promise.allSettled(Array.from({ length: 10 }, () => budget().reserve()));
    assert.equal(results.filter(r => r.status === 'fulfilled').length, 3);
    for (const r of results) if (r.status === 'rejected') assert.ok(r.reason instanceof TutorBudgetError);
    await budget().record({ inputTokens: 1000, outputTokens: 200 }); await budget().release(5);
    assert.deepEqual(await db.tutorLedger.findUnique({ where: { id } }), { id, reservedCents: 13, inputTokens: 1000, outputTokens: 200, answers: 1 });
    await budget().reserve(); await assert.rejects(budget().reserve(), TutorBudgetError);
  } finally { await db.tutorLedger.deleteMany({ where: { id } }); }
});

test('without a ledger no paid request is allowed', async () => {
  const broken = { tutorLedger: { createMany: async () => { throw new Error('PRIVATE_DATABASE_ERROR'); } } } as never;
  await assert.rejects(new DatabaseTutorBudget(broken, { id: 'x', reserveCents: 6, limitCents: 20 }).reserve(), TutorBudgetError);
});
