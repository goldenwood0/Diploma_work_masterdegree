// Helpers for the Japanese lesson generators: reading rules, links between kanji and Chinese characters,
// and the tasks shared by many lessons.
import { choice, input, l, match, order, vocabulary } from './lesson-kit.mjs';

const kanaOnly = /^[\p{Script=Hiragana}\p{Script=Katakana}ー\s、。・？！…A-Z：「」\n〜]+$/u;
const latinOnly = /^[\p{Script=Latin}\p{M}\s'’.,?!:~-]+$/u;
/** Words with kanji are read in kana, words written in kana are read in romaji. */
export function checkReading(text, reading) {
  const ok = /\p{Script=Han}/u.test(text) ? kanaOnly.test(reading) : latinOnly.test(reading);
  if (!ok) throw new Error(`Wrong reading script: ${text} — ${reading}`);
}
/** The same word in Chinese; `meaning` only for false friends, where the Chinese word means something else. */
export const zh = (hanzi, pinyin, meaning) => ({ hanzi, pinyin, ...(meaning ? { meaning } : {}) });
export const w = (hanzi, pinyin, ru, kk, en, cognate) => {
  checkReading(hanzi, pinyin);
  return { hanzi, pinyin, translation: l(ru, kk, en), ...(cognate ? { cognate } : {}) };
};
export const words = (...list) => vocabulary(list);
export const signs = list => ({ kind: 'vocabulary', content: { title: l('Новые знаки', 'Жаңа таңбалар', 'New characters'), words: list } });
export const wordsBlock = (...list) => ({ kind: 'vocabulary', content: { title: l('Слова с этими знаками', 'Осы таңбалары бар сөздер', 'Words with these characters'), words: list } });

// Kana sounds in Cyrillic by the Polivanov system.
const vowels = { a: 'а', i: 'и', u: 'у', e: 'э', o: 'о' };
const rows = { '': '', k: 'к', s: 'с', t: 'т', n: 'н', h: 'х', m: 'м', r: 'р', g: 'г', z: 'дз', d: 'д', b: 'б', p: 'п' };
const special = { shi: 'си', chi: 'ти', tsu: 'цу', fu: 'фу', ji: 'дзи', ya: 'я', yu: 'ю', yo: 'ё', wa: 'ва', n: 'н' };
export const cyrillic = romaji => special[romaji] ?? rows[romaji.slice(0, -1)] + vowels[romaji.at(-1)];
/** One kana sign; `origin` is the Chinese character it was drawn from. */
export const sign = (kana, romaji, origin) => {
  const from = origin ? [`, от иероглифа ${origin}`, `, ${origin} иероглифінен`, `, from the character ${origin}`] : ['', '', ''];
  return { hanzi: kana, pinyin: romaji, translation: l(`звук «${cyrillic(romaji)}»${from[0]}`, `«${cyrillic(romaji)}» дыбысы${from[1]}`, `sound “${romaji}”${from[2]}`) };
};

// Tasks.
export const soundTask = (id, kana, romaji, wrong) => choice(id, undefined, 'reading',
  l(`Как читается ${kana}?`, `${kana} қалай оқылады?`, `How is ${kana} read?`),
  [romaji, ...wrong].sort().map(x => [x.replace(/[^a-z]/g, '') || 'x', x]), romaji.replace(/[^a-z]/g, ''),
  l(`${kana} читается ${romaji}.`, `${kana} — ${romaji} деп оқылады.`, `${kana} is read ${romaji}.`));
export const kanaTask = (id, romaji, kana, wrong) => choice(id, undefined, 'writing',
  l(`Какой знак читается ${romaji}?`, `Қай таңба ${romaji} деп оқылады?`, `Which character is read ${romaji}?`),
  [kana, ...wrong].sort().map((x, i) => [`k${i}`, x]), `k${[kana, ...wrong].sort().indexOf(kana)}`,
  l(`${romaji} — это ${kana}.`, `${romaji} — бұл ${kana}.`, `${romaji} is ${kana}.`));
export const soundsMatch = (id, pairs) => ({ ...match(id, undefined, l('Сопоставьте знаки и чтение.', 'Таңбалар мен оқылуын сәйкестендіріңіз.', 'Match the characters and readings.'), pairs,
  l(...['ru', 'kk', 'en'].map(() => pairs.map(([a, b]) => `${a} — ${b}`).join(', ') + '.'))), skill: 'reading' });
/** Write a word in kana. `accepted` starts with the answer shown to the learner. */
export const writeTask = (id, topic, meaning, accepted, reading, script = 'hiragana') => input(id, topic,
  script === 'katakana'
    ? l(`Напишите катаканой слово «${meaning.ru}» (${reading}).`, `«${meaning.kk}» сөзін катаканамен жазыңыз (${reading}).`, `Write “${meaning.en}” (${reading}) in katakana.`)
    : l(`Напишите хираганой слово «${meaning.ru}» (${reading}).`, `«${meaning.kk}» сөзін хираганамен жазыңыз (${reading}).`, `Write “${meaning.en}” (${reading}) in hiragana.`),
  accepted, l(`«${meaning.ru}» — ${accepted[0]} (${reading}).`, `«${meaning.kk}» — ${accepted[0]} (${reading}).`, `“${meaning.en}” is ${accepted[0]} (${reading}).`));
export const buildTask = (id, topic, meaning, parts, explanation) => order(id, topic,
  l(`Соберите предложение «${meaning.ru}».`, `«${meaning.kk}» сөйлемін құрастырыңыз.`, `Build the sentence “${meaning.en}”.`), parts, explanation);
export const meaningTask = (id, topic, word, options, correct, explanation) => choice(id, topic, 'vocabulary',
  l(`Что значит ${word}?`, `${word} нені білдіреді?`, `What does ${word} mean?`), options, correct, explanation);

// Kana → romaji for words written in kana (Hepburn, long vowels with a macron).
const base = {};
for (const [prefix, kana] of Object.entries({ '': 'あいうえお', k: 'かきくけこ', s: 'さしすせそ', t: 'たちつてと', n: 'なにぬねの', h: 'はひふへほ', m: 'まみむめも', r: 'らりるれろ', g: 'がぎぐげご', z: 'ざじずぜぞ', d: 'だぢづでど', b: 'ばびぶべぼ', p: 'ぱぴぷぺぽ' }))
  [...kana].forEach((c, i) => { base[c] = prefix + 'aiueo'[i]; });
Object.assign(base, { し: 'shi', ち: 'chi', つ: 'tsu', ふ: 'fu', じ: 'ji', ぢ: 'ji', づ: 'zu', や: 'ya', ゆ: 'yu', よ: 'yo', わ: 'wa', を: 'o', ん: 'n' });
export function toRomaji(text) {
  const kana = text.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  let out = '', double = false;
  for (let i = 0; i < kana.length; i++) {
    const c = kana[i], small = { ゃ: 'a', ゅ: 'u', ょ: 'o' }[kana[i + 1]], vowel = { ぁ: 'a', ぃ: 'i', ぇ: 'e', ぉ: 'o' }[kana[i + 1]];
    if (c === 'っ') { double = true; continue; }
    if (c === 'ー') { out = out.slice(0, -1) + { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' }[out.at(-1)]; continue; }
    if (c === '〜') { out += '~'; continue; }
    let syllable = base[c]; if (!syllable) throw new Error(`No romaji for ${c} in ${text}`);
    if (small) { syllable = /(sh|ch|j)i$/.test(syllable) ? syllable.slice(0, -1) + small : syllable.slice(0, -1) + 'y' + small; i++; }
    else if (vowel) { syllable = syllable.slice(0, -1) + vowel; i++; }
    if (double) { syllable = (syllable.startsWith('ch') ? 't' : syllable[0]) + syllable; double = false; }
    out += syllable;
  }
  if (/^(では|それでは)$/.test(text)) return out.replace('deha', 'dewa');
  return out.replace(/ou/g, 'ō').replace(/oo/g, 'ō').replace(/uu/g, 'ū').replace(/aa/g, 'ā');
}
