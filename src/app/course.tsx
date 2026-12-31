import { createContext, useContext, useMemo, type ReactNode } from 'react';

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

/** Level name to pass through t(): zh 1–6 are HSK 1–6; ja 0 is kana, 1–5 are JLPT N5–N1; ko 0 is Hangul, 1–6 are TOPIK 1–6. */
export function levelLabel(language: CourseLanguage, number: number) {
  if (language === 'zh') return `HSK ${number}`;
  if (language === 'ko') return number === 0 ? 'Хангыль' : `TOPIK ${number}`;
  return number === 0 ? 'Кана' : `JLPT N${6 - number}`;
}

/** `lang` of a reading: kana is Japanese text, pinyin, romaji and Korean romanization are Latin transcription. */
export const readingLang = (language: string, reading: string) =>
  language === 'zh' ? 'zh-Latn' : language === 'ko' ? 'ko-Latn' : /[ぁ-ヺ]/.test(reading) ? 'ja-JP' : 'ja-Latn';

// Word lists of the Chinese course (server/course-language.ts). Lessons of one program are hidden in the other.
export type HskProgram = 'hsk3' | 'hsk2015';
export const hskPrograms: readonly { id: HskProgram; name: string; about: string; recommended: boolean }[] = [
  { id: 'hsk3', name: 'HSK 3.0', recommended: true, about: 'Новая программа: экзамен идёт по ней с декабря 2026 года. Уровень 1 полный, 300 слов. На уровнях 2–6 пока уроки по списку 2015 года.' },
  { id: 'hsk2015', name: 'HSK 2015', recommended: false, about: 'Прежняя программа, 5000 слов. Подойдёт, если вы занимаетесь по старым учебникам.' },
];

const Context = createContext<Course & { program: HskProgram }>({ ...courses.zh, program: 'hsk3' });
/** The learner's current course; a lesson page provides the language of the opened lesson. */
export function CourseProvider({ language, program, children }: { language: CourseLanguage; program?: HskProgram; children: ReactNode }) {
  const outer = useContext(Context).program;
  const value = useMemo(() => ({ ...courses[language], program: program ?? outer }), [language, program, outer]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useCourse = () => useContext(Context);
