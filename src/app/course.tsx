import { createContext, useContext, type ReactNode } from 'react';

// Languages a learner can study. To add one: extend this table, server/course-language.ts and levelLabel.
// Lesson words keep one shape for every language: `hanzi` is the written form, `pinyin` its reading
// (pinyin for Chinese; kana for words with kanji and romaji for kana in Japanese; romanized sound for Korean).
export type CourseLanguage = 'zh' | 'ja' | 'ko';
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
  ko: { language: 'ko', glyph: '한', name: 'Корейский', lang: 'ko-KR', exam: 'TOPIK' },
};
export const courseLanguages = Object.keys(courses) as CourseLanguage[];

/** Level name to pass through t(): zh 0 is pinyin, 1–6 are HSK 1–6; ja 0 is kana, 1–5 are JLPT N5–N1; ko 0 is Hangul, 1–6 are TOPIK 1–6. */
export function levelLabel(language: CourseLanguage, number: number) {
  if (language === 'zh') return number === 0 ? 'Пиньинь' : `HSK ${number}`;
  if (language === 'ko') return number === 0 ? 'Хангыль' : `TOPIK ${number}`;
  return number === 0 ? 'Кана' : `JLPT N${6 - number}`;
}

/** Pinyin lessons teach letters and syllables: they have no HSK level. */
export const isPinyinSign = (language: string, written: string) => language === 'zh' && !/\p{Script=Han}/u.test(written);

/** `lang` of a reading: kana is Japanese text, pinyin, romaji and Korean romanization are Latin transcription. */
export const readingLang = (language: string, reading: string) =>
  language === 'zh' ? 'zh-Latn' : language === 'ko' ? 'ko-Latn' : /[ぁ-ヺ]/.test(reading) ? 'ja-JP' : 'ja-Latn';

const Context = createContext<Course>(courses.zh);
/** The learner's current course; a lesson page provides the language of the opened lesson. */
export function CourseProvider({ language, children }: { language: CourseLanguage; children: ReactNode }) {
  return <Context.Provider value={courses[language]}>{children}</Context.Provider>;
}
export const useCourse = () => useContext(Context);
