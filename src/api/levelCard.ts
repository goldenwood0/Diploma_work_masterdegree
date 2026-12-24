import { z } from 'zod';
import { request } from './client';

export const avatars = ['panda', 'dragon', 'tiger', 'fox', 'cat', 'rabbit', 'monkey', 'owl'] as const;
const count = z.number().int().nonnegative();
const profileSchema = z.object({ nickname: z.string(), avatar: z.enum(avatars), photo: z.string().startsWith('data:image/jpeg;base64,').nullable() });
const cardSchema = z.object({
  profile: profileSchema.nullable(),
  courses: z.array(z.object({
    id: z.string(), language: z.enum(['zh', 'ja']), title: z.object({ ru: z.string(), kk: z.string(), en: z.string() }), courseLevel: count.nullable(),
    knownWords: count, totalWords: count, completedLessons: count, totalLessons: count,
  })),
});
export type CardProfile = z.infer<typeof profileSchema>;
export type LevelCardData = z.infer<typeof cardSchema>;

export async function getLevelCard(signal: AbortSignal) {
  return cardSchema.parse(await request('/learning/card', { signal }));
}
export async function saveLevelCard(profile: CardProfile) {
  return z.object({ profile: profileSchema }).parse(await request('/learning/card', {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profile),
  })).profile;
}
