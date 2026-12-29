import { z } from 'zod';
import { toCourseLanguage } from './course-language.js';
import { isOffensiveName } from './names.js';
import { isKnown, wordSchema } from './review.service.js';

export const avatars = ['panda', 'dragon', 'tiger', 'fox', 'cat', 'rabbit', 'monkey', 'owl'] as const;
// Ready-made scenes drawn by the browser (src/app/cardScenes.ts); an own picture cannot be uploaded.
export const backgrounds = ['classic', 'dawn', 'night', 'sakura', 'waves', 'lanterns', 'bamboo', 'steppe'] as const;
// The browser crops and re-encodes the photo, so location and camera data never reach the server.
export const maxPhotoBytes = 60_000;
export const jpegPrefix = 'data:image/jpeg;base64,';
const photo = z.string().max(jpegPrefix.length + Math.ceil(maxPhotoBytes / 3) * 4).refine(value => {
  if (!value.startsWith(jpegPrefix)) return false;
  const encoded = value.slice(jpegPrefix.length);
  const bytes = Buffer.from(encoded, 'base64');
  return bytes.toString('base64') === encoded && bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
});
export const levelCardSchema = z.object({
  // The card leaves the site as a picture, so an email address is never accepted as a nickname.
  nickname: z.string().trim().min(1).max(24).refine(value => !/\p{C}/u.test(value) && !/\S+@\S+\.\S+/.test(value)),
  avatar: z.enum(avatars),
  photo: photo.nullable(),
  background: z.enum(backgrounds).optional(),
}).strict();

type SavedProfile = { nickname: string; avatar: string; photo: string | null; photoCheckedAt: Date | null; background: string };
export const ownProfile = ({ photoCheckedAt: _, ...profile }: SavedProfile) => profile;
// Cards saved before the checks existed: other people do not see a rude nickname or an unchecked photo.
export const hiddenParts = (saved: SavedProfile) => ({ nickname: isOffensiveName(saved.nickname), photo: !!saved.photo && !saved.photoCheckedAt });
export function publicProfile(saved: SavedProfile) {
  const hidden = hiddenParts(saved);
  return { ...ownProfile(saved), ...(hidden.nickname ? { nickname: '' } : {}), ...(hidden.photo ? { photo: null } : {}) };
}

// A word counts as known when the learner marked it, passed the word test,
// or the last review put it off for at least this many days.
export const knownIntervalDays = 4;

type Course = {
  id: string; language: string; title: unknown;
  levels: Array<{ number: number; units: Array<{ lessons: Array<{
    blocks: Array<{ content: unknown }>; progress: Array<{ completedAt: Date | null }>;
  }> }> }>;
};
type Card = { language: string; wordKey: string; interval: number; content: unknown };

// One row per curriculum: each language is a separate curriculum with its own words and lessons.
// Points and the level in points stay common to all languages (GET /learning/stats).
export function courseSummary(course: Course, cards: Card[]) {
  const levels = course.levels.map(level => ({ number: level.number, lessons: level.units.flatMap(unit => unit.lessons) })).filter(level => level.lessons.length);
  const lessons = levels.flatMap(level => level.lessons);
  const words = new Set<string>();
  // Level 0 teaches an alphabet (kana, Hangul): its cards are signs, not words.
  for (const block of levels.filter(level => level.number > 0).flatMap(level => level.lessons).flatMap(lesson => lesson.blocks)) {
    const parsed = z.object({ words: z.array(wordSchema) }).safeParse(block.content);
    if (parsed.success) for (const word of parsed.data.words) words.add(`${word.hanzi}|${word.pinyin}`);
  }
  const own = cards.filter(card => card.language === course.language && words.has(card.wordKey));
  const done = (lesson: (typeof lessons)[number]) => lesson.progress.some(progress => progress.completedAt);
  const reached = levels.filter(level => level.lessons.some(done)).at(-1) ?? levels[0];
  return {
    id: course.id, language: toCourseLanguage(course.language), title: course.title, courseLevel: reached?.number ?? null,
    knownWords: own.filter(card => isKnown(card.content) || card.interval >= knownIntervalDays).length, totalWords: words.size,
    completedLessons: lessons.filter(done).length, totalLessons: lessons.length,
  };
}
