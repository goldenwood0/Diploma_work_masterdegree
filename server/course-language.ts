import { z } from 'zod';

// Languages a course can teach. Lesson words keep one shape for every language:
// `hanzi` is the written form and `pinyin` its reading (pinyin, or kana/romaji for Japanese).
export const courseLanguage = z.enum(['zh', 'ja']);
export type CourseLanguage = z.infer<typeof courseLanguage>;
export const toCourseLanguage = (value: unknown): CourseLanguage => courseLanguage.safeParse(value).data ?? 'zh';

// zh: levels 1–6 are HSK 1–6. ja: level 0 is kana, levels 1–5 are JLPT N5–N1.
// Keep in step with levelLabel in src/app/course.tsx.
export function levelName(language: CourseLanguage, number: number) {
  if (language === 'zh') return `HSK ${number}`;
  return number === 0 ? 'Kana' : `JLPT N${6 - number}`;
}
