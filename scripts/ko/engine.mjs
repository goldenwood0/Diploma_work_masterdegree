// Builds Korean lessons that train every skill: words, rules, a voiced dialogue (listening and speaking),
// a short text (reading) and tasks for grammar, reading, listening and writing.
// The reading of a Korean text is its romanization by pronunciation, made by src/app/hangul.ts.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pinyin } from 'pinyin-pro';
import { choice, goal as start, input, l, match, matchPrompt, order, quiz, reading, vocabulary } from '../lesson-kit.mjs';
import { pronounce, romanize } from '../../src/app/hangul.ts';
import { ruleById } from './rules.mjs';

export { l };
const same = text => l(text, text, text);
const langs = ['ru', 'kk', 'en'];

/** Every recording the lessons need: scripts/ko-audio.py voices the missing files. */
export const recordings = new Map();
export const credit = { author: 'Supertonic 3, Supertone Inc.', license: 'OpenRAIL-M', sourceUrl: 'https://github.com/supertone-inc/supertonic', licenseUrl: 'https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE' };
/** `lines`: [speaker, text][]; speaker B has another voice. */
export function record(lines) {
  const spokenLines = lines.map(([speaker, text]) => ({ speaker, text }));
  const file = createHash('sha1').update(JSON.stringify(['ko', ...spokenLines])).digest('hex').slice(0, 12);
  recordings.set(file, spokenLines);
  return `/audio/ko/${file}.mp3`;
}

// Words: scripts/ko/topik1-words.txt. A line is `Korean|ru|kk|en`, and for words made of Chinese roots
// `|Chinese word`, or `|!Chinese word=ru/kk/en` when the Chinese word means something else.
const cognate = text => {
  if (!text) return {};
  const [hanzi, meaning] = text.replace(/^!/, '').split('=');
  if (text.startsWith('!') !== Boolean(meaning)) throw new Error(`False friend without a meaning: ${text}`);
  return { cognate: { hanzi, pinyin: pinyin(hanzi, { toneSandhi: false }).replace(/ /g, ''), ...(meaning ? { meaning: l(...meaning.split('/')) } : {}) } };
};
export const word = (hanzi, ru, kk, en, chinese) => ({ hanzi, pinyin: romanize(hanzi), translation: l(ru, kk, en), ...cognate(chinese) });
export function readThemes(file) {
  const themes = [];
  for (const line of readFileSync(new URL(file, import.meta.url), 'utf8').split('\n')) {
    if (line.startsWith('## ')) { const [id, topic, ...title] = line.slice(3).split('|').map(x => x.trim()); themes.push({ id, topic, title: l(...title), words: [] }); continue; }
    if (!line.trim() || line.startsWith('#')) continue;
    const parts = line.split('|').map(x => x.trim());
    if (parts.length < 4 || parts.length > 5 || parts.some(x => !x) || !/^[가-힣 ]+$/.test(parts[0])) throw new Error(`Wrong line: ${line}`);
    themes.at(-1).words.push(word(...parts));
  }
  return themes;
}
export const themes = readThemes('./topik1-words.txt');
const wordByText = new Map();
for (const theme of themes) for (const item of theme.words) {
  if (wordByText.has(item.hanzi)) throw new Error(`Repeated word ${item.hanzi} in ${theme.id}`);
  wordByText.set(item.hanzi, item);
}
/** Words of a grammar lesson, taken from the same list so that both places share one card. */
export const pick = list => list.split(',').map(text => { const found = wordByText.get(text.trim()); if (!found) throw new Error(`Unknown word ${text}`); return found; });

// Blocks
export const ruleBlock = id => { const rule = ruleById(id), join = key => rule.examples.map(example => example[key]).join('\n');
  return reading(rule.title, Object.fromEntries(langs.map(lang => [lang, `${rule.form}\n\n${rule.text[lang]}`])), join('hanzi'), join('pinyin'),
    Object.fromEntries(langs.map(lang => [lang, rule.examples.map(e => e.translation[lang]).join('\n')]))); };
/** lines: [speaker, text, ru, kk, en][] */
export const spoken = (title, lines) => ({ kind: 'audio', content: { title,
  hanzi: lines.map(([who, text]) => (who ? `${who}: ${text}` : text)).join('\n'),
  pinyin: lines.map(([who, text]) => (who ? `${who}: ${romanize(text)}` : romanize(text))).join('\n'),
  translation: l(...[2, 3, 4].map(i => lines.map(line => (line[0] ? `${line[0]}: ${line[i]}` : line[i])).join('\n'))),
  audioUrl: record(lines), ...credit } });
const dialogueTitle = l('Диалог: слушайте и повторяйте', 'Диалог: тыңдап, қайталаңыз', 'Dialogue: listen and repeat');
const readingTitle = l('Чтение', 'Оқылым', 'Reading');
const readingText = l('Прочитайте текст без перевода, затем проверьте себя. В тесте будет вопрос по этому тексту.', 'Мәтінді аудармасыз оқып, содан кейін өзіңізді тексеріңіз. Тестте осы мәтін бойынша сұрақ болады.', 'Read the text without the translation, then check yourself. The test asks about it.');

// Tasks. Options without translations are Korean and the same in every language.
const options = list => list.map((text, i) => [`o${i}`, typeof text === 'string' ? same(text) : l(...text)]);
// The first option is written as the correct one; its place in the task depends on the task id, so it is stable but not always first.
const place = (id, list) => { const shift = createHash('sha1').update(id).digest()[0] % list.length; return [...list.slice(shift), ...list.slice(0, shift)]; };
export const pickOne = (id, topic, skill, prompt, list, explanation) => choice(id, topic, skill, l(...prompt), place(id, options(list)), 'o0', l(...explanation));
const wordNote = item => langs.map(lang => { const sound = pronounce(item.hanzi); return `${item.hanzi}${sound === item.hanzi ? '' : ` [${sound}]`} — ${item.translation[lang]}`; });

const makers = {
  /** Grammar: the first option fills ___ in the sentence. */
  fill(id, topic, [sentence, list, translation, rule]) {
    if (!sentence.includes('___')) throw new Error(`${id}: no gap`);
    const done = sentence.replace('___', list[0]), { title, form } = ruleById(rule);
    return pickOne(id, topic, 'grammar', ['Что подходит по смыслу', 'Мағынасы бойынша қайсысы сәйкес келеді', 'Which one fits'].map((text, i) => `${text}: «${translation[i]}»?\n${sentence}`), list,
      langs.map((lang, i) => `${done}\n${translation[i]}\n${title[lang]}: ${form}`));
  },
  /** Sentence building; the parts are separated by spaces. */
  build(id, topic, [translation, sentence, rule]) {
    const { title, form } = ruleById(rule);
    return order(id, topic, l(`Соберите предложение: «${translation[0]}»`, `Сөйлем құрастырыңыз: «${translation[1]}»`, `Build the sentence: “${translation[2]}”`), sentence.split(' '),
      l(...langs.map(lang => `${sentence}\n${title[lang]}: ${form}`)));
  },
  ask: (id, topic, [prompt, list, quote]) => pickOne(id, topic, 'reading', prompt, list, [quote, quote, quote]),
  pick: (id, topic, [prompt, list, note]) => pickOne(id, topic, 'reading', prompt, list, note),
  /** Listening: the text appears only in the explanation after the answer. */
  listen: (id, topic, [lines, question, list]) => {
    const all = typeof lines === 'string' ? [['', lines]] : lines, text = all.map(([who, line]) => (who ? `${who}: ${line}` : line)).join('\n');
    return { ...pickOne(id, topic, 'listening', question, list, [text, text, text]), audioUrl: record(all) };
  },
  write: (id, topic, [prompt, ...accepted]) => ({ ...input(id, topic, l(`Напишите по-корейски: «${prompt[0]}».`, `Корейше жазыңыз: «${prompt[1]}».`, `Write in Korean: “${prompt[2]}”.`), accepted, same(accepted[0])) }),
  /** Write a word of the lesson. */
  word: (id, topic, [index], words) => { const item = words[index]; return input(id, topic, l(`Напишите хангылем: «${item.translation.ru}».`, `Хангылмен жазыңыз: «${item.translation.kk}».`, `Write in Hangul: “${item.translation.en}”.`), [item.hanzi], l(...wordNote(item))); },
  dictation: (id, topic, [target], words) => { const item = typeof target === 'number' ? words[target] : word(target[0], ...target.slice(1)); return { id, topic, skill: 'listening', kind: 'dictation',
    prompt: l('Послушайте и запишите хангылем.', 'Тыңдап, хангылмен жазыңыз.', 'Listen and write in Hangul.'), accepted: [item.hanzi], explanation: l(...wordNote(item)), audioUrl: record([['', item.hanzi]]), ...credit }; },
  match: (id, topic, [from, to], words) => { const list = words.slice(from, to); return match(id, topic, matchPrompt, list.map(item => [item.hanzi, item.translation]), l(...langs.map(lang => list.map(item => `${item.hanzi} — ${item.translation[lang]}`).join(', ') + '.'))); },
  /** How is it pronounced? The first option is the right one, in brackets. */
  sound: (id, topic, [text, wrong, rule]) => { const right = `[${pronounce(text)}]`, { title } = ruleById(rule);
    if (wrong.some(option => `[${option}]` === right)) throw new Error(`${id}: ${right} is listed as wrong`);
    return pickOne(id, topic, 'reading', [`Как произносится ${text}?`, `${text} қалай айтылады?`, `How is ${text} pronounced?`], [right, ...wrong.map(option => `[${option}]`)], langs.map(lang => `${text} → ${right}\n${title[lang]}`)); },
};
export const makeTasks = (slug, topic, tasks, words = []) => tasks.map(([kind, ...rest], i) => makers[kind](`${slug.slice(3)}-${i + 1}`, topic, rest, words));

export const lessonOf = {}; // rule id → lesson slug, for links from the rules page
/** example: [Korean, ru, kk, en]; words: "a, b" from the list or word objects; dialogue lines: [speaker, Korean, ru, kk, en]. */
export function lesson(slug, topic, title, { goal, example, letters, words, rules = [], blocks = [], dialogue, text, minutes = 20 }, tasks) {
  for (const id of rules) lessonOf[id] ??= slug;
  const list = typeof words === 'string' ? pick(words) : words ?? [];
  return { slug, draft: { title: l(...title), minutes, blocks: [
    start(l(...goal), example[0], letters ?? romanize(example[0]), l(...example.slice(1))),
    // A lesson on letters (`letters` is their reading) shows the words only after everything needed to read them.
    ...(list.length && !letters ? [vocabulary(list)] : []),
    ...blocks, ...rules.map(ruleBlock),
    ...(list.length && letters ? [vocabulary(list)] : []),
    ...(dialogue ? [spoken(dialogueTitle, dialogue)] : []),
    ...(text ? [reading(readingTitle, readingText, text[0], romanize(text[0]), l(...text.slice(1)))] : []),
  ], quiz: quiz(makeTasks(slug, topic, tasks, list)) } };
}
/** A lesson of the main course: matching and dictation of its own words are added to the listed tasks. */
export const topik = (slug, topic, title, content, tasks) => lesson(slug, topic, title, content, [['match', 0, 5], ...tasks, ['word', 5], ['dictation', 6]]);
export const test = (slug, title, text, tasks, minutes = 15) => ({ slug, draft: { title: l(...title), minutes, blocks: [start(l(...text), '파이팅!', romanize('파이팅!'), l('Удачи!', 'Сәттілік!', 'Good luck!'))],
  quiz: { ...quiz(makeTasks(slug, 'study', tasks)), kind: 'module' } } });
