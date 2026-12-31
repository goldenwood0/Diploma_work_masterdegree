import { useEffect, useState } from 'react';

type Word = { hanzi: string; pinyin: string };
// One file per language, "word|reading" → recording: native speakers (scripts/import-word-audio.py),
// for Korean a synthesised voice (scripts/ko-audio.py).
const files = import.meta.glob<Record<string, string>>('./*.json', { import: 'default' });
const loaded = new Map<string, Promise<Record<string, string>>>();
function load(language: string) {
  let words = loaded.get(language);
  if (!words) {
    // Without the list the voice of the device is used.
    words = files[`./${language}.json`]?.().catch(() => { loaded.delete(language); return {}; }) ?? Promise.resolve({});
    loaded.set(language, words);
  }
  return words;
}
const isHan = /\p{Script=Han}/u;
/** A pinyin letter or syllable (b, tāng) sounds like a one-character word with the same reading. */
export const syllableKey = (words: Record<string, string>, syllable: string) =>
  Object.keys(words).find(key => { const [written, reading] = key.split('|'); return reading === syllable && [...written].length === 1; });
const none: Record<string, string> = {};
export function useRecordings(language: string): (word: Word) => string | undefined {
  const [state, setState] = useState({ language, words: none });
  useEffect(() => {
    let active = true;
    void load(language).then(words => { if (active) setState({ language, words }); });
    return () => { active = false; };
  }, [language]);
  const words = state.language === language ? state.words : none;
  return word => {
    const name = words[`${word.hanzi}|${word.pinyin}`] ?? (language === 'zh' && !isHan.test(word.hanzi) ? words[syllableKey(words, word.pinyin) ?? ''] : undefined);
    return name && `${import.meta.env.BASE_URL}audio/words/${language}/${name}.mp3`;
  };
}
