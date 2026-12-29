// Task types of the JLPT vocabulary part and the builder of an exam practice, shared by N4 and higher levels.
import { makeTasks, test } from './lesson.mjs';

export const exam = (slug, title, text, example, tasks) => test(slug, title, text, example, 15, makeTasks(slug, 'study', tasks, []));
export const same = text => [text, text, text];
// Task types of the vocabulary part.
export const read = (sentence, word, right, wrong) => ['pick', [`Как читается ${word}?\n${sentence}`, `${word} қалай оқылады?\n${sentence}`, `How is ${word} read?\n${sentence}`], [right, ...wrong], same(`${word} — ${right}`)];
export const spell = (sentence, word, right, wrong) => ['pick', [`Как пишется ${word}?\n${sentence}`, `${word} қалай жазылады?\n${sentence}`, `How is ${word} written?\n${sentence}`], [right, ...wrong], same(`${word} — ${right}`)];
export const fits = (sentence, right, wrong, translation) => ['pick', [`Какое слово подходит?\n${sentence}`, `Қай сөз сәйкес келеді?\n${sentence}`, `Which word fits?\n${sentence}`], [right, ...wrong], translation.map(text => `${sentence.replace('___', right)}\n${text}`)];
export const sameMeaning = (sentence, right, wrong, note) => ['pick', [`Что значит то же самое?\n${sentence}`, `Мағынасы бірдей сөйлем қайсы?\n${sentence}`, `Which has the same meaning?\n${sentence}`], [right, ...wrong], note];
export const usage = (word, right, wrong, note) => ['pick', [`В каком предложении слово 「${word}」 употреблено правильно?`, `「${word}」 сөзі қай сөйлемде дұрыс қолданылған?`, `In which sentence is 「${word}」 used correctly?`], [right, ...wrong], note];
