// Shared helpers for lesson generators (HSK 2 and later). Each generator describes lessons with these
// and calls writeModule, which validates every lesson with the server's schema before writing JSON.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { draftSchema } from '../dist-server/content.schema.js';

export const l = (ru, kk, en) => ({ ru, kk, en });
const same = text => l(text, text, text);
export const word = (hanzi, pinyin, ru, kk, en) => ({ hanzi, pinyin, translation: l(ru, kk, en) });
export const vocabulary = words => ({ kind: 'vocabulary', content: { title: l('Новые слова', 'Жаңа сөздер', 'New words'), words } });
export const reading = (title, text, hanzi, pinyin, translation) => ({ kind: 'reading', content: { title, text, hanzi, pinyin, translation } });
export const goal = (text, hanzi, pinyin, translation) => reading(l('Цель и порядок работы', 'Мақсат және жұмыс реті', 'Goal and sequence'), text, hanzi, pinyin, translation);
export const dialogue = (hanzi, pinyin, translation) => reading(l('Диалог', 'Диалог', 'Dialogue'),
  l('Прочитайте диалог по ролям вслух, затем замените слова своими.', 'Диалогты рөлге бөліп дауыстап оқыңыз, содан кейін сөздерді өзіңізше ауыстырыңыз.', 'Read the dialogue aloud in roles, then swap in your own words.'),
  hanzi, pinyin, translation);
const opt = (id, text) => ({ id, text: typeof text === 'string' ? same(text) : text });
export const choice = (id, topic, skill, prompt, options, correct, explanation) => ({ id, kind: 'choice', topic, skill, prompt, options: options.map(([key, text]) => opt(key, text)), correct, explanation });
// Pairs are listed in the correct order; the right column is shown rotated by one.
export const match = (id, topic, prompt, pairs, explanation) => {
  const left = pairs.map(([text], i) => opt(`l${i}`, text));
  const right = pairs.map(([, text], i) => opt(`r${i}`, text));
  return { id, kind: 'match', topic, skill: 'vocabulary', prompt, left, right: [...right.slice(1), right[0]], correct: pairs.map((_, i) => `r${i}`), explanation };
};
// Words are given in the correct order; the learner sees them reversed.
export const order = (id, topic, prompt, words, explanation) => ({ id, kind: 'order', topic, skill: 'grammar', prompt,
  options: words.map((w, i) => opt(`w${i}`, w)).reverse(), correct: words.map((_, i) => `w${i}`), explanation });
export const input = (id, topic, prompt, accepted, explanation) => ({ id, kind: 'input', topic, skill: 'writing', prompt, accepted, explanation });
export const gap = (id, topic, prompt, accepted, explanation) => ({ id, kind: 'gap', topic, skill: 'grammar', prompt, accepted, explanation });
export const quiz = questions => ({ kind: 'lesson', passPercent: 80, questions });
export const matchPrompt = l('Сопоставьте слова и переводы.', 'Сөздер мен аудармаларды сәйкестендіріңіз.', 'Match the words and translations.');

export async function writeModule(file, unitId, lessons) {
  const checked = lessons.map(({ slug, draft }) => ({ slug, draft: draftSchema.parse(draft) }));
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify({ status: 'DRAFT_REQUIRES_HUMAN_REVIEW', publish: false, unitId, lessons: checked }, null, 2) + '\n');
  console.log(checked.map(x => `${x.slug}: ${x.draft.blocks.length} blocks, ${x.draft.quiz?.questions.length ?? 0} questions`).join('\n'));
}

// Compact form for HSK 3 and later: a lesson is its words, grammar, dialogue and six exercises.
// `match` and `input` exercises are built from the lesson's own words. Texts are [ru, kk, en];
// phrases are [hanzi, pinyin, [ru, kk, en]].
export function lesson({ slug, topic, title, goal: [goalText, goalPhrase], words, grammar: [grammarTitle, grammarText, example], talk, quiz: q }) {
  const list = words.map(w => word(...w));
  const find = hanzi => {
    const found = list.find(w => w.hanzi === hanzi);
    if (!found) throw new Error(`${slug}: ${hanzi} is not a word of the lesson`);
    return found;
  };
  const phrase = ([hanzi, pinyin, translation]) => [hanzi, pinyin, l(...translation)];
  const text = value => typeof value === 'string' ? value : l(...value);
  const options = list => list.map((value, i) => [`o${i}`, text(value)]);
  const each = (items, render) => l(...['ru', 'kk', 'en'].map(lang => items.map(w => render(w, lang)).join('; ') + '.'));
  const id = name => `${slug.replace(/^hsk\d-/, '')}-${name}`;
  const pairs = q.match.map(find);
  const typed = find(q.input);
  return { slug, draft: { title: l(...title), minutes: 15, blocks: [
    goal(l(...goalText), ...phrase(goalPhrase)),
    vocabulary(list),
    reading(l(...grammarTitle), l(...grammarText), ...phrase(example)),
    dialogue(...phrase(talk)),
  ], quiz: quiz([
    match(id('match'), topic, matchPrompt, pairs.map(w => [w.hanzi, w.translation]), each(pairs, (w, lang) => `${w.hanzi} — ${w.translation[lang]}`)),
    choice(id('grammar'), topic, 'grammar', l(...q.choice[0]), options(q.choice[1]), `o${q.choice[2]}`, l(...q.choice[3])),
    order(id('order'), topic, l(...q.order[0]), q.order[1], l(...q.order[2])),
    gap(id('gap'), topic, l(...q.gap[0]), q.gap[1], l(...q.gap[2])),
    input(id('input'), topic, l(`Напишите иероглифами: «${typed.translation.ru}».`, `Иероглифпен жазыңыз: «${typed.translation.kk}».`, `Write in Chinese characters: “${typed.translation.en}”.`),
      [typed.hanzi, ...(q.also ?? [])], each([typed], (w, lang) => `${w.hanzi} (${w.pinyin}) — ${w.translation[lang]}`)),
    choice(id('reading'), topic, 'reading', l(...q.reading[0]), options(q.reading[1]), `o${q.reading[2]}`, l(...q.reading[3])),
  ]) } };
}

// Module test: two exercises from each of the module's five lessons, all kinds covered.
const testPicks = [['grammar', 'order'], ['gap', 'reading'], ['match', 'grammar'], ['order', 'gap'], ['reading', 'input']];
// `slug` is the start of the test's address; HSK 3.0 lessons pass their own to stay apart from the 2015 modules.
export function moduleTest(level, number, range, topics, lessons, slug = `hsk${level}`) {
  if (lessons.length !== testPicks.length) throw new Error('A module has five lessons');
  const questions = lessons.flatMap((x, i) => testPicks[i].map(name => structuredClone(x.draft.quiz.questions.find(q => q.id.endsWith(`-${name}`)))));
  return { slug: `${slug}-module${number}-test`, draft: {
    title: l(`Итоговый тест: HSK ${level}, модуль ${number}`, `Қорытынды тест: HSK ${level}, ${number}-модуль`, `Final quiz: HSK ${level}, module ${number}`), minutes: 15,
    blocks: [reading(l('Перед тестом', 'Тест алдында', 'Before the quiz'),
      l(`В тесте 10 заданий по урокам ${range} раздела HSK ${level}: ${topics[0]}. Для зачёта нужно 8 верных ответов (80%). Это тест учебного модуля, не экзамен HSK ${level}.`,
        `Тестте HSK ${level} бөлімінің ${range} сабақтары бойынша 10 тапсырма бар: ${topics[1]}. Өту үшін 8 дұрыс жауап (80%) қажет. Бұл HSK ${level} емтиханы емес, оқу модулінің тесті.`,
        `The quiz has 10 questions on lessons ${range} of the HSK ${level} section: ${topics[2]}. You need 8 correct answers (80%) to pass. This is a module quiz, not an HSK ${level} exam.`),
      '加油！', 'Jiāyóu!', l('Удачи!', 'Сәттілік!', 'Good luck!'))],
    quiz: { kind: 'module', passPercent: 80, questions },
  } };
}
