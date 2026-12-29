// One rule of the course. Example: [Korean, ru, kk, en]; the romanization is added here.
import { l } from '../lesson-kit.mjs';
import { romanize } from '../../src/app/hangul.ts';

export const rule = (id, group, form, title, text, ...examples) => ({ id, group, form, title: l(...title), text: l(...text), examples: examples.map(([hanzi, ...translation]) => ({ hanzi, pinyin: romanize(hanzi), translation: l(...translation) })) });
