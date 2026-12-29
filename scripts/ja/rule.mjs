// One rule of the course. Example: [Japanese, reading, ru, kk, en]. Sentences with kanji are read in kana,
// sentences in kana in romaji.
import { l } from '../lesson-kit.mjs';

export const rule = (id, group, form, title, text, ...examples) => ({ id, group, form, title: l(...title), text: l(...text), examples: examples.map(([hanzi, pinyin, ...translation]) => ({ hanzi, pinyin, translation: l(...translation) })) });
