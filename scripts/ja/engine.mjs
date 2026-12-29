// Builds Japanese lessons that train every skill: words, rules, a voiced dialogue (listening and speaking),
// a short text (reading) and tasks for grammar, reading, listening and writing.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { choice, l, match, matchPrompt, order, reading } from '../lesson-kit.mjs';
import { checkReading, toRomaji } from '../ja-kit.mjs';
import { ruleById } from './rules.mjs';

const same = text => l(text, text, text);
const hasKanji = text => /\p{Script=Han}/u.test(text);

/** Every recording the lessons need: scripts/ja-audio.py voices the missing files. */
export const recordings = new Map();
const credit = { author: 'HTS Voice “Mei”, Nagoya Institute of Technology · Open JTalk', license: 'CC BY 3.0', sourceUrl: 'https://github.com/tsukumijima/pyopenjtalk-plus', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/' };
/** `lines`: [speaker, text, reading][]; speaker B gets a lower voice. */
export function record(lines) {
  const file = createHash('sha1').update(JSON.stringify(lines)).digest('hex').slice(0, 12);
  recordings.set(file, lines.map(([speaker, text, reading]) => ({ speaker, text, reading })));
  return `/audio/ja/${file}.mp3`;
}

// Words: scripts/ja/n5-words.txt, n4-words.txt, n3-words.txt, n2-words.txt, n1-words.txt
export const themes = [];
for (const level of ['n5', 'n4', 'n3', 'n2', 'n1']) for (const line of readFileSync(new URL(`./${level}-words.txt`, import.meta.url), 'utf8').split('\n')) {
  if (line.startsWith('## ')) { const [id, topic, ...title] = line.slice(3).split('|').map(x => x.trim()); themes.push({ level, id, topic, title: l(...title), words: [] }); continue; }
  if (!line.trim() || line.startsWith('#')) continue;
  const [japanese, ...translation] = line.split('|').map(x => x.trim());
  const [hanzi, kana] = japanese.split(' ');
  if (hasKanji(hanzi) !== Boolean(kana)) throw new Error(`Reading expected only for kanji: ${line}`);
  const pinyin = kana ?? toRomaji(hanzi);
  checkReading(hanzi, pinyin);
  themes.at(-1).words.push({ hanzi, pinyin, translation: l(...translation) });
}
const wordByText = new Map(themes.flatMap(theme => theme.words.map(word => [word.hanzi, word])));
/** Words of a grammar lesson, taken from the same list so that both places share one card. */
export const pick = list => list.split(' ').map(text => { const word = wordByText.get(text); if (!word) throw new Error(`Unknown word ${text}`); return word; });

// Blocks
export const ruleBlock = id => { const rule = ruleById(id), [first, ...more] = rule.examples;
  const text = Object.fromEntries(['ru', 'kk', 'en'].map(lang => [lang, `${rule.form}\n\n${rule.text[lang]}`]));
  const join = key => [first, ...more].map(example => example[key]).join('\n');
  // A phrase in kana only next to one with kanji still has to follow the reading rule, so such examples stay apart.
  const examples = [first, ...more].every(e => hasKanji(e.hanzi) === hasKanji(first.hanzi));
  return reading(rule.title, text, examples ? join('hanzi') : first.hanzi, examples ? join('pinyin') : first.pinyin,
    Object.fromEntries(['ru', 'kk', 'en'].map(lang => [lang, (examples ? [first, ...more] : [first]).map(e => e.translation[lang]).join('\n')]))); };
/** lines: [speaker, text, reading, ru, kk, en][] */
export const spoken = (title, lines) => ({ kind: 'audio', content: { title,
  hanzi: lines.map(([who, text]) => (who ? `${who}：${text}` : text)).join('\n'),
  pinyin: lines.map(([who, , kana]) => (who ? `${who}：${kana}` : kana)).join('\n'),
  translation: l(...[3, 4, 5].map(i => lines.map(line => (line[0] ? `${line[0]}: ${line[i]}` : line[i])).join('\n'))),
  audioUrl: record(lines.map(line => line.slice(0, 3))), ...credit } });
export const dialogueTitle = l('Диалог: слушайте и повторяйте', 'Диалог: тыңдап, қайталаңыз', 'Dialogue: listen and repeat');
export const readingTitle = l('Чтение', 'Оқылым', 'Reading');

// Tasks. Options without translations are Japanese and the same in every language.
const options = list => list.map((text, i) => [`o${i}`, typeof text === 'string' ? same(text) : Array.isArray(text) ? l(...text) : text]);
// The first option is written as the correct one; its place in the task depends on the task id, so it is stable but not always first.
const place = (id, list) => { const shift = createHash('sha1').update(id).digest()[0] % list.length; return [...list.slice(shift), ...list.slice(0, shift)]; };
export const pickOne = (id, topic, skill, prompt, list, explanation) => choice(id, topic, skill, prompt, place(id, options(list)), 'o0', explanation);
/** Grammar: the first option fills ___ in the sentence. */
export const fill = (id, topic, sentence, list, translation, rule) => {
  const done = sentence.replace('___', list[0]), { title, form } = ruleById(rule);
  return pickOne(id, topic, 'grammar', l(...[['Что подходит по смыслу', 0], ['Мағынасы бойынша қайсысы сәйкес келеді', 1], ['Which one fits', 2]].map(([text, i]) => `${text}: «${translation[i]}»?\n${sentence}`)), list,
    l(...['ru', 'kk', 'en'].map((lang, i) => `${done}\n${translation[i]}\n${title[lang]}: ${form}`)));
};
/** Sentence building, as in the JLPT task with a star. */
export const build = (id, topic, translation, parts, rule) => { const { title, form } = ruleById(rule);
  return order(id, topic, l(`Соберите предложение «${translation[0]}»`, `«${translation[1]}» сөйлемін құрастырыңыз`, `Build the sentence “${translation[2]}”`), parts,
    l(...['ru', 'kk', 'en'].map(lang => `${parts.join('')}\n${title[lang]}: ${form}`))); };
/** Listening: the text appears only in the explanation after the answer. */
export const listen = (id, topic, lines, question, list) => ({ ...pickOne(id, topic, 'listening', l(...question), list,
  l(...['ru', 'kk', 'en'].map(() => lines.map(([who, text]) => (who ? `${who}：${text}` : text)).join('\n')))), audioUrl: record(lines) });
export const dictation = (id, topic, word) => ({ id, topic, skill: 'listening', kind: 'dictation',
  prompt: l('Послушайте и запишите слово каной.', 'Тыңдап, сөзді канамен жазыңыз.', 'Listen and write the word in kana.'),
  accepted: hasKanji(word.hanzi) ? [word.pinyin, word.hanzi] : [word.hanzi],
  explanation: l(...['ru', 'kk', 'en'].map(lang => `${word.hanzi}${hasKanji(word.hanzi) ? ` ${word.pinyin}` : ''} — ${word.translation[lang]}`)), audioUrl: record([['', word.hanzi, word.pinyin]]), ...credit });
export const write = (id, topic, prompt, accepted) => ({ id, topic, skill: 'writing', kind: 'input',
  prompt: l(...[['Напишите по-японски', 0], ['Жапонша жазыңыз', 1], ['Write in Japanese', 2]].map(([text, i]) => `${text}: «${prompt[i]}».`)), accepted, explanation: same(accepted[0]) });
export const writeWord = (id, topic, word) => ({ id, topic, skill: 'writing', kind: 'input',
  prompt: l(`Напишите каной: «${word.translation.ru}».`, `Канамен жазыңыз: «${word.translation.kk}».`, `Write in kana: “${word.translation.en}”.`),
  accepted: hasKanji(word.hanzi) ? [word.pinyin, word.hanzi] : [word.hanzi],
  explanation: same(hasKanji(word.hanzi) ? `${word.hanzi} ${word.pinyin}` : `${word.hanzi} ${word.pinyin}`) });
export const matchWords = (id, topic, list) => match(id, topic, matchPrompt, list.map(word => [word.hanzi, word.translation]), l(...['ru', 'kk', 'en'].map(lang => list.map(word => `${word.hanzi} — ${word.translation[lang]}`).join(', ') + '.')));
