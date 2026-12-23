import 'reflect-metadata';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import supertest from 'supertest';
import type { INestApplication } from '@nestjs/common';
import { createApp } from './app.js';
import { Database } from './database.js';
import { TutorBudgetError } from './tutor-budget.js';
import { DatabaseTutorBudget } from './tutor-ledger.js';

let app: INestApplication;
let db: Database;
const previous = process.env.ZHPATH_HOSTED;
before(async () => { process.env.ZHPATH_HOSTED = 'true'; app = await createApp(); db = app.get(Database); });
after(async () => {
  if (previous === undefined) delete process.env.ZHPATH_HOSTED; else process.env.ZHPATH_HOSTED = previous;
  await app.close();
});

test('the hosted site does not accept registrations or send account emails', async () => {
  const email = `test-${randomUUID()}@example.test`;
  const post = (path: string, body: object) => supertest(app.getHttpServer()).post(`/api/auth/${path}`).set('Origin', process.env.APP_ORIGIN!).set('X-ZhPath-Request', '1').send(body);
  await post('register', { email, password: 'Test-only-password-2026!', name: 'Test' }).expect(403);
  await post('forgot-password', { email }).expect(403);
  await post('resend-verification', { email }).expect(403);
  assert.equal(await db.user.count({ where: { email } }), 0);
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
