import { z } from 'zod';
import type { Prisma } from '@prisma/client';
export const wordSchema = z.object({ hanzi: z.string(), pinyin: z.string(), translation: z.object({ ru: z.string(), kk: z.string(), en: z.string() }) });
export function isKnown(content: unknown): boolean {
  const knowledge = z.object({ knowledge: z.object({ status: z.enum(['known', 'learning']) }) }).safeParse(content);
  if (knowledge.success) return knowledge.data.knowledge.status === 'known';
  return z.object({ selfReportedKnown: z.literal(true) }).safeParse(content).success;
}
export async function publishedWords(db: Prisma.TransactionClient) {
  const lessons = await db.lesson.findMany({ where: { published: true }, include: { blocks: { where: { kind: 'vocabulary' }, orderBy: { position: 'asc' } } }, orderBy: { id: 'asc' } });
  const words = new Map<string, z.infer<typeof wordSchema>>();
  for (const lesson of lessons) for (const block of lesson.blocks) {
    const parsed = z.object({ words: z.array(wordSchema) }).safeParse(block.content);
    if (parsed.success) for (const word of parsed.data.words) words.set(`${word.hanzi}|${word.pinyin}`, word);
  }
  return words;
}
export const ratingSchema = z.enum(['again', 'hard', 'good', 'easy']);
type Rating = z.infer<typeof ratingSchema>;
// Every better answer gives a longer interval, so the four buttons never promise the same day.
function nextInterval(interval: number, rating: Rating) {
  if (rating === 'again') return 0;
  return Math.min(365, rating === 'hard' ? Math.max(1, Math.round(interval * 1.2)) : rating === 'good' ? Math.max(2, interval * 2) : Math.max(4, interval * 3));
}
export function schedule(interval: number, repetitions: number, rating: Rating, now: Date) {
  const days = nextInterval(interval, rating);
  return { interval: days, repetitions: rating === 'again' ? 0 : repetitions + 1, dueAt: new Date(now.getTime() + (days ? days * 86400000 : 600000)) };
}
// Days shown on the rating buttons; 0 means "in ten minutes".
export const nextIntervals = (interval: number) => ({ again: 0, hard: nextInterval(interval, 'hard'), good: nextInterval(interval, 'good'), easy: nextInterval(interval, 'easy') });
// A forgotten card comes back in the same session, as Anki's "learn ahead" does, instead of after ten idle minutes.
export const canRate = (card: { version: number; interval: number; dueAt: Date }, now: Date) => card.dueAt <= now || (card.version > 0 && card.interval === 0);
export async function collectWords(db: Prisma.TransactionClient, userId: string) {
  const lessons = await db.lesson.findMany({ where: { published: true, progress: { some: { userId, completedAt: { not: null } } } }, include: { blocks: { where: { kind: 'vocabulary' } }, progress: { where: { userId }, select: { revision: true } } } });
  for (const lesson of lessons) {
    // A completion of an older revision must not import newly published words.
    if (!lesson.progress.some(progress => progress.revision === lesson.revision)) continue;
    for (const block of lesson.blocks) {
      const content = z.object({ words: z.array(wordSchema) }).safeParse(block.content);
      if (!content.success) continue;
      for (const word of content.data.words) await db.reviewCard.upsert({ where: { userId_wordKey: { userId, wordKey: `${word.hanzi}|${word.pinyin}` } }, update: {}, create: { userId, wordKey: `${word.hanzi}|${word.pinyin}`, content: word } });
    }
  }
}
