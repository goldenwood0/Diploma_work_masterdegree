import { createContext, useContext, type ReactNode } from 'react';

// Languages a learner can study. To add one: extend this table, server/course-language.ts and levelLabel.
// Lesson words keep one shape for every language: `hanzi` is the written form, `pinyin` its reading
// (pinyin for Chinese; kana for words with kanji and romaji for kana in Japanese).
export type CourseLanguage = 'zh' | 'ja';
type Course = {
  language: CourseLanguage;
  /** Sign in the logo and the switch. */
  glyph: string;
  /** Translation key of the language name. */
  name: string;
  /** BCP 47 tag for `lang` attributes, speech synthesis and recognition. */
  lang: string;
  /** Exam used for the course levels. */
  exam: string;
};
export const courses: Record<CourseLanguage, Course> = {
  zh: { language: 'zh', glyph: '中', name: 'Китайский', lang: 'zh-CN', exam: 'HSK' },
  ja: { language: 'ja', glyph: 'あ', name: 'Японский', lang: 'ja-JP', exam: 'JLPT' },
};
export const courseLanguages = Object.keys(courses) as CourseLanguage[];

/** Level name to pass through t(): zh 1–6 are HSK 1–6; ja 0 is kana, 1–5 are JLPT N5–N1. */
export function levelLabel(language: CourseLanguage, number: number) {
  if (language === 'zh') return `HSK ${number}`;
  return number === 0 ? 'Кана' : `JLPT N${6 - number}`;
}

/** `lang` of a reading: kana is Japanese text, pinyin and romaji are Latin transcription. */
export const readingLang = (language: string, reading: string) =>
  language === 'zh' ? 'zh-Latn' : /[ぁ-ヺ]/.test(reading) ? 'ja-JP' : 'ja-Latn';

const Context = createContext<Course>(courses.zh);
/** The learner's current course; a lesson page provides the language of the opened lesson. */
export function CourseProvider({ language, children }: { language: CourseLanguage; children: ReactNode }) {
  return <Context.Provider value={courses[language]}>{children}</Context.Provider>;
}
export const useCourse = () => useContext(Context);
