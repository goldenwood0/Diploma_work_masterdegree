// Lesson and test builders shared by every Japanese module.
import { goal as start, l, quiz, reading, vocabulary } from '../lesson-kit.mjs';
import { checkReading } from '../ja-kit.mjs';
import { build, dialogueTitle, dictation, fill, listen, matchWords, pick, pickOne, readingTitle, ruleBlock, spoken, write, writeWord } from './engine.mjs';

export const lessonOf = {}; // rule id → lesson slug, for links from the rules page
export function lesson(slug, topic, title, { goal, example, words, rules: ruleIds, dialogue, text, minutes = 20 }, tasks) {
  for (const id of ruleIds) lessonOf[id] ??= slug;
  for (const [, japanese, kana] of [['', example[0], example[1]], ...dialogue, ...(text ? [['', text[0], text[1]]] : [])]) if (/\p{Script=Han}/u.test(japanese)) checkReading(japanese, kana);
  const list = words ? pick(words) : [];
  return { slug, draft: { title: l(...title), minutes, blocks: [
    start(l(...goal), example[0], example[1], l(...example.slice(2))),
    ...(words ? [vocabulary(list)] : []),
    ...ruleIds.map(ruleBlock),
    spoken(dialogueTitle, dialogue),
    ...(text ? [reading(readingTitle, l('Прочитайте текст без перевода, затем проверьте себя. В тесте будет вопрос по этому тексту.', 'Мәтінді аудармасыз оқып, содан кейін өзіңізді тексеріңіз. Тестте осы мәтін бойынша сұрақ болады.', 'Read the text without the translation, then check yourself. The test asks about it.'), text[0], text[1], l(...text.slice(2)))] : []),
  ], quiz: quiz(tasks(list, topic)) } };
}
export const test = (slug, title, text, example, minutes, questions) => ({ slug, draft: { title: l(...title), minutes, blocks: [start(l(...text), example[0], example[1], l(...example.slice(2)))], quiz: { ...quiz(questions), kind: 'module' } } });
export const about = (id, topic, prompt, options, note) => pickOne(id, topic, 'reading', l(...prompt), options, l(...note));

// N4 and later: tasks are listed as data. ['fill', sentence, options, translation, rule], ['build', translation, parts, rule],
// ['ask', prompt, options, quote] about a text, ['listen', lines, question, options], ['write', phrase, accepted], ['word', index]
// (write a lesson word in kana), ['pick', prompt, options, note[ru, kk, en]].
const makers = {
  fill: (id, topic, [sentence, list, translation, rule]) => fill(id, topic, sentence, list, translation, rule),
  build: (id, topic, [translation, parts, rule]) => build(id, topic, translation, parts, rule),
  ask: (id, topic, [prompt, list, quote]) => about(id, topic, prompt, list, [quote, quote, quote]),
  pick: (id, topic, [prompt, list, note]) => about(id, topic, prompt, list, note),
  listen: (id, topic, [lines, question, list]) => { for (const [, text, kana] of lines) if (/\p{Script=Han}/u.test(text)) checkReading(text, kana); return listen(id, topic, lines, question, list); },
  write: (id, topic, [prompt, accepted]) => write(id, topic, prompt, accepted),
  word: (id, topic, [index], words) => writeWord(id, topic, words[index]),
};
export const makeTasks = (slug, topic, tasks, words) => tasks.map(([kind, ...rest], i) => makers[kind](`${slug.slice(3)}-${i + 1}`, topic, rest, words));
/** A lesson of words, rules, dialogue and text; matching and dictation of its own words are added to the listed tasks. */
export const n4 = (slug, topic, title, content, tasks) => lesson(slug, topic, title, content, (words, t) => [
  matchWords(`${slug.slice(3)}-m`, t, words.slice(0, 5)), ...makeTasks(slug, t, tasks, words), dictation(`${slug.slice(3)}-d`, t, words[5]),
]);
n4.test = (slug, title, text, tasks) => test(slug, title, text, ['頑張ってください。', 'がんばってください。', 'Удачи!', 'Сәттілік!', 'Good luck!'], 15, makeTasks(slug, 'study', tasks, []));
