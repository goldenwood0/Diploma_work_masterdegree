// Words of TOPIK 1 by theme: the tasks are built from the list itself.
import { quiz } from '../lesson-kit.mjs';
import { l, makeTasks, pickOne, record, themes } from './engine.mjs';

const langs = ['ru', 'kk', 'en'];
const at = (list, seed, count) => Array.from({ length: count }, (_, i) => list[(seed + i * 5) % list.length]);
const unique = (list, key) => list.filter((x, i) => list.findIndex(y => key(y) === key(x)) === i);
export const themeLessons = themes.map(({ id, topic, title, words }) => {
  const slug = `ko-t1-words-${id}`, half = Math.ceil(words.length / 2);
  const part = number => l(`${title.ru}: часть ${number}`, `${title.kk}: ${number}-бөлім`, `${title.en}: part ${number}`);
  const others = index => unique([words[index % words.length], ...words.slice(index + 1), ...words], w => w.translation.ru).slice(0, 4);
  const hear = (key, index) => ({ ...pickOne(`${slug.slice(3)}-${key}`, topic, 'listening', ['Что значит слово, которое вы услышали?', 'Естіген сөзіңіз нені білдіреді?', 'What does the word you heard mean?'],
    others(index).map(w => langs.map(lang => w.translation[lang])), langs.map(lang => `${others(index)[0].hanzi} — ${others(index)[0].translation[lang]}`)), audioUrl: record([['', words[index % words.length].hanzi]]) });
  const read = (key, index) => { const list = others(index), word = list[0];
    return { ...pickOne(`${slug.slice(3)}-${key}`, topic, 'reading', langs.map((lang, i) => [`Как по-корейски «${word.translation.ru}»?`, `«${word.translation.kk}» корейше қалай?`, `What is “${word.translation.en}” in Korean?`][i]), list.map(w => w.hanzi), langs.map(lang => `${word.hanzi} — ${word.translation[lang]}`)) }; };
  const pairs = seed => at(words, seed, 5);
  const [match1] = makeTasks(`${slug}-m1`, topic, [['match', 0, 5]], pairs(0)), [match2] = makeTasks(`${slug}-m2`, topic, [['match', 0, 5]], pairs(2));
  const [dictation, write] = makeTasks(`${slug}-w`, topic, [['dictation', 6 % words.length], ['word', 10 % words.length]], words);
  return { slug, draft: { title, minutes: 10, blocks: [
    { kind: 'vocabulary', content: { title: part(1), words: words.slice(0, half) } }, { kind: 'vocabulary', content: { title: part(2), words: words.slice(half) } },
  ], quiz: quiz([match1, match2, hear('l1', 1), hear('l2', 8), read('r1', 3), read('r2', words.length - 2), dictation, write]) } };
});
