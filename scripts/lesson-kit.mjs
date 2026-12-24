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
