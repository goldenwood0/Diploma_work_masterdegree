import type { Database } from './database.js';
import { TutorBudgetError } from './tutor-budget.js';

// Same contract as TutorBudget, but the total lives in PostgreSQL and survives restarts.
// Any database error stops the paid request: no ledger, no spending.
export class DatabaseTutorBudget {
  constructor(private db: Pick<Database, 'tutorLedger'>, private options: { id: string; reserveCents: number; limitCents: number }) {}
  async reserve() {
    const { id, reserveCents, limitCents } = this.options;
    let updated;
    try {
      await this.db.tutorLedger.createMany({ data: { id }, skipDuplicates: true });
      // One conditional UPDATE: parallel requests cannot pass the limit together.
      updated = await this.db.tutorLedger.updateMany({ where: { id, reservedCents: { lte: limitCents - reserveCents } }, data: { reservedCents: { increment: reserveCents } } });
    } catch { throw new TutorBudgetError('Budget unavailable'); }
    if (updated.count !== 1) throw new TutorBudgetError('Budget exhausted');
  }
  // Return the unused part of one reservation (never more than was reserved).
  async release(cents: number) {
    const back = Math.min(Math.max(0, Math.floor(cents)), this.options.reserveCents);
    if (back > 0) await this.db.tutorLedger.updateMany({ where: { id: this.options.id, reservedCents: { gte: back } }, data: { reservedCents: { decrement: back } } });
  }
  async record(usage: { inputTokens: number; outputTokens: number }) {
    await this.db.tutorLedger.updateMany({ where: { id: this.options.id }, data: { inputTokens: { increment: usage.inputTokens }, outputTokens: { increment: usage.outputTokens }, answers: { increment: 1 } } });
  }
}
