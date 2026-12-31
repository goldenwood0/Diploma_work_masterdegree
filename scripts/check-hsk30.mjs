// Checks the HSK 3.0 level 1 lessons (docs/hsk30-content) without a database:
// - together with the 2015 HSK 1 lessons they teach every word of HSK 3.0 level 1;
// - they do not repeat a word: neither of the HSK 1 lessons nor of each other;
// - a word that a later 2015 lesson also teaches has the same pinyin, so it stays one card;
// - Chinese texts use only characters the learner has met.
// Usage: node scripts/check-hsk30.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = file => JSON.parse(readFileSync(file, 'utf8'));
const level1 = read('src/api/hsk30.json')[1].split(' ');
const taughtIn = lessons => lessons.flatMap(x => x.draft.blocks.filter(b => b.kind === 'vocabulary').flatMap(b => b.content.words));
const modules = (dir, count = 60) => Array.from({ length: count }, (_, i) => `docs/${dir}/module${i + 1}.json`).filter(existsSync).flatMap(file => read(file).lessons);

const base = taughtIn([...read('docs/hsk1-audit/proposed-content.json').lessons, ...modules('hsk1-content')]).map(w => w.hanzi);
const lessons = modules('hsk30-content');
const added = taughtIn(lessons);
const names = added.map(w => w.hanzi);
assert.deepEqual(names.filter((w, i) => names.indexOf(w) !== i || base.includes(w)), [], 'taught twice');
assert.deepEqual(names.filter(w => !level1.includes(w)), [], 'not words of HSK 3.0 level 1');
assert.deepEqual(level1.filter(w => !names.includes(w) && !base.includes(w)), [], 'HSK 3.0 level 1 words without a lesson');

const later = taughtIn([2, 3, 4, 5, 6].flatMap(level => modules(`hsk${level}-content`)));
for (const word of added) {
  const same = later.filter(w => w.hanzi === word.hanzi);
  assert.ok(!same.length || same.some(w => w.pinyin === word.pinyin), `${word.hanzi}: ${word.pinyin} differs from ${same.map(w => w.pinyin)}`);
}

const chinese = value => typeof value === 'string' ? value : Object.values(value ?? {}).map(chinese).join('');
const known = new Set(base.join(''));
for (const { slug, draft } of lessons) {
  for (const char of taughtIn([{ draft }]).map(w => w.hanzi).join('')) known.add(char);
  const unknown = new Set((chinese(draft).match(/\p{Script=Han}/gu) ?? []).filter(char => !known.has(char)));
  // 加油 is the wish at the start of every module test.
  for (const char of '加油') unknown.delete(char);
  assert.equal(unknown.size, 0, `${slug}: unfamiliar characters ${[...unknown].join(' ')}`);
}
console.log(`HSK 3.0 level 1: ${level1.length} words, ${names.length} added in ${lessons.length} lessons and tests.`);
