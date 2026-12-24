import { z } from 'zod';
import { request } from './client';
const intervals = z.object({ again: z.number(), hard: z.number(), good: z.number(), easy: z.number() });
// `language` is the word's language; cards saved before the second language are Chinese.
const card = z.object({ id: z.string(), language: z.string().default('zh'), next: intervals.optional(), content: z.object({ hanzi: z.string(), pinyin: z.string(), translation: z.object({ ru: z.string(), kk: z.string(), en: z.string() }), cognate: z.object({ hanzi: z.string(), pinyin: z.string(), meaning: z.object({ ru: z.string(), kk: z.string(), en: z.string() }).optional() }).optional() }), favorite: z.boolean(), note: z.string(), dueAt: z.string(), interval: z.number(), repetitions: z.number(), version: z.number() });
const schema = z.object({ cards: z.array(card), queue: z.array(z.string()), newLimit: z.number(), remainingNew: z.number(), reviewedToday: z.number(), timezone: z.string(), serverNow: z.string(), history: z.array(z.object({ id: z.string(), cardId: z.string(), rating: z.string(), createdAt: z.string(), result: z.object({ dueAt: z.string(), interval: z.number(), version: z.number() }) })) });
export type ReviewData = z.infer<typeof schema>;
export type Card = z.infer<typeof card>;
export type Rating = keyof z.infer<typeof intervals>;
export async function loadReviews(signal: AbortSignal) {
  await request('/reviews/sync', { method: 'POST', signal });
  return schema.parse(await request('/reviews', { signal }));
}
export async function editCard(id: string, data: { favorite?: boolean; note?: string }) { await request(`/reviews/${encodeURIComponent(id)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); }
export async function rateCard(id: string, data: { version: number; rating: string; requestId: string }, signal: AbortSignal) { return z.object({ dueAt: z.string(), interval: z.number(), version: z.number(), repetitions: z.number().optional(), next: intervals.optional() }).parse(await request(`/reviews/${encodeURIComponent(id)}/rate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal })); }

const count = z.number().int().nonnegative();
const summarySchema = z.object({ ready: count, dueReviews: count, availableNew: count, deferredNew: count, remainingNew: count, newLimit: count, reviewedToday: count, totalCards: count, nextReviewAt: z.iso.datetime().nullable(), timezone: z.string(), serverNow: z.iso.datetime() });
export type ReviewSummary = z.infer<typeof summarySchema>;
export async function loadReviewSummary(signal: AbortSignal) {
  await request('/reviews/sync', { method: 'POST', signal });
  return summarySchema.parse(await request('/reviews/summary', { signal }));
}
