import { z } from 'zod';
import { request } from './client';

export const avatars = ['panda', 'dragon', 'tiger', 'fox', 'cat', 'rabbit', 'monkey', 'owl'] as const;
export const backgrounds = ['classic', 'dawn', 'night', 'sakura', 'waves', 'lanterns', 'bamboo', 'steppe'] as const;
const count = z.number().int().nonnegative();
const profileSchema = z.object({ nickname: z.string(), avatar: z.enum(avatars), photo: z.string().startsWith('data:image/jpeg;base64,').nullable(), background: z.enum(backgrounds) });
// Parts of the own card that other people do not see until they are changed or checked.
const hiddenSchema = z.object({ nickname: z.boolean(), photo: z.boolean() });
const ownProfileSchema = z.object({ profile: profileSchema.nullable(), hidden: hiddenSchema.nullable() });
const cardSchema = z.object({
  profile: profileSchema.nullable(),
  courses: z.array(z.object({
    id: z.string(), language: z.enum(['zh', 'ja', 'ko']), title: z.object({ ru: z.string(), kk: z.string(), en: z.string() }), courseLevel: count.nullable(),
    knownWords: count, totalWords: count, completedLessons: count, totalLessons: count,
  })),
  points: z.object({ xp: count, level: z.number().int().positive(), levelXp: count, nextLevelXp: z.number().int().positive() }),
  streak: count,
  date: z.iso.date(),
});
const linkSchema = z.object({ shareToken: z.string().nullable() });
const comparisonSchema = z.object({ mine: cardSchema, theirs: cardSchema, relation: z.enum(['self', 'friend', 'none']) });
const friendsSchema = z.object({ me: cardSchema, friends: z.array(cardSchema.extend({ id: z.string() })) });
export type CardProfile = z.infer<typeof profileSchema>;
export type OwnProfile = z.infer<typeof ownProfileSchema>;
export type LevelCardData = z.infer<typeof cardSchema>;
export type CardComparison = z.infer<typeof comparisonSchema>;
export type CardFriends = z.infer<typeof friendsSchema>;

const json = (method: string, body: unknown) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export async function getLevelCard(signal: AbortSignal) {
  return cardSchema.extend(linkSchema.shape).parse(await request('/learning/card', { signal }));
}
export async function saveLevelCard(profile: CardProfile) {
  return ownProfileSchema.parse(await request('/learning/card', json('PUT', profile)));
}
export async function getOwnProfile(signal: AbortSignal) {
  return ownProfileSchema.parse(await request('/learning/card/profile', { signal }));
}
export async function setCardLink(on: boolean) {
  return linkSchema.parse(await request('/learning/card/link', { method: on ? 'POST' : 'DELETE' })).shareToken;
}
export async function getSharedCard(token: string, signal: AbortSignal) {
  return cardSchema.parse(await request(`/cards/${encodeURIComponent(token)}`, { signal }));
}
export async function compareCards(token: string, signal: AbortSignal) {
  return comparisonSchema.parse(await request(`/learning/card/compare/${encodeURIComponent(token)}`, { signal }));
}
export async function getCardFriends(signal: AbortSignal) {
  return friendsSchema.parse(await request('/learning/card/friends', { signal }));
}
export async function addCardFriend(token: string) {
  await request('/learning/card/friends', json('POST', { token }));
}
export async function removeCardFriend(id: string) {
  await request(`/learning/card/friends/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
