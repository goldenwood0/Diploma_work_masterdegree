import { z } from 'zod';

// Languages a course can teach. Lesson words keep one shape for every language:
// `hanzi` is the written form and `pinyin` its reading (pinyin, kana/romaji for Japanese, romanization for Korean).
export const courseLanguage = z.enum(['zh', 'ja', 'ko']);
export type CourseLanguage = z.infer<typeof courseLanguage>;
export const toCourseLanguage = (value: unknown): CourseLanguage => courseLanguage.safeParse(value).data ?? 'zh';

// Word lists of the Chinese course. A unit with a program is shown only to learners of that program;
// units without one belong to both. Keep in step with hskPrograms in src/app/course.tsx.
export const hskProgram = z.enum(['hsk3', 'hsk2015']);
export type HskProgram = z.infer<typeof hskProgram>;
export const toHskProgram = (value: unknown): HskProgram => hskProgram.safeParse(value).data ?? 'hsk3';
/** Prisma filter for the units of the learner's program. */
export const unitsOf = (program: HskProgram) => ({ OR: [{ program: null }, { program }] });

// zh: levels 1–6 are HSK 1–6. ja: level 0 is kana, levels 1–5 are JLPT N5–N1.
// ko: level 0 is Hangul, levels 1–6 are TOPIK 1–6.
// Keep in step with levelLabel in src/app/course.tsx.
export function levelName(language: CourseLanguage, number: number) {
  if (language === 'zh') return `HSK ${number}`;
  if (language === 'ko') return number === 0 ? 'Hangul' : `TOPIK ${number}`;
  return number === 0 ? 'Kana' : `JLPT N${6 - number}`;
}
