import { z } from 'zod';

// Languages a course can teach. Lesson words keep one shape for every language:
// `hanzi` is the written form and `pinyin` its reading (pinyin, kana/romaji for Japanese, romanization for Korean).
export const courseLanguage = z.enum(['zh', 'ja', 'ko']);
export type CourseLanguage = z.infer<typeof courseLanguage>;
export const toCourseLanguage = (value: unknown): CourseLanguage => courseLanguage.safeParse(value).data ?? 'zh';

// zh: levels 1–6 are HSK 1–6. ja: level 0 is kana, levels 1–5 are JLPT N5–N1.
// ko: level 0 is Hangul, levels 1–6 are TOPIK 1–6.
// Keep in step with levelLabel in src/app/course.tsx.
export function levelName(language: CourseLanguage, number: number) {
  // Level 0 of Chinese is pinyin and tones.
  if (language === 'zh') return number === 0 ? 'Pinyin' : `HSK ${number}`;
  if (language === 'ko') return number === 0 ? 'Hangul' : `TOPIK ${number}`;
  return number === 0 ? 'Kana' : `JLPT N${6 - number}`;
}
