import type { Language } from '../../i18n/translate';

export type Text = Record<Language, string>;
/** `lang` is the language of the page behind the link. */
export type Source = { title: string; url: string; lang: 'en' | 'zh' | 'ja' };
/** `written` is in the studied language, `reading` is pinyin or romaji. */
export type Example = { written: string; reading: string; meaning: Text };
/** A word whose meaning depends on pitch; `contour` lists pitch levels from 1 (low) to 5 (high). */
export type PitchWord = Example & { name: Text; hint: Text; contour: number[] };

export type LanguageIntro<Key extends string = string> = {
  title: Text;
  lead: Text;
  sources: Record<Key, Source>;
  why: { title: Text; text: Text; sources?: NoInfer<Key>[] }[];
  history: { when: Text; text: Text; sources: NoInfer<Key>[] }[];
  /** What a beginner has to know before the first lesson. */
  pitch: { title: Text; text: Text; words: PitchWord[]; notes: Text[]; sources: NoInfer<Key>[] };
  features: { title: Text; text: Text; examples: Example[]; sources?: NoInfer<Key>[] }[];
};

/** Checks that every `sources` entry refers to a declared source. */
export const defineIntro = <Key extends string>(intro: LanguageIntro<Key>): LanguageIntro => intro;
