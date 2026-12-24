// Checks the HSK 2 plan and finished modules without a database:
// - each of the 150 HSK 2 (2015) words is planned in exactly one lesson;
// - a finished lesson teaches exactly its planned words;
// - Chinese texts use only characters the learner has met (HSK 1, earlier HSK 2 lessons, this lesson).
// Usage: node scripts/check-hsk2.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = file => JSON.parse(readFileSync(file, 'utf8'));
const levels = read('src/api/hsk2015.json');
const ofLevel = n => Object.keys(levels).filter(w => levels[w] === n);
// 得（助词） → 得; 因为……所以…… → 因为, 所以.
const forms = word => word.replace(/（.*?）/g, '').split('……').filter(Boolean);

const plan = readFileSync('docs/hsk2-content/README.md', 'utf8').split('\n')
  .map(line => line.match(/^\| \d+ \| \d \|.*?`(hsk2-[a-z0-9-]+)` \|.*\| ([^|]+) \|$/)).filter(Boolean)
  .map(([, slug, words]) => ({ slug, words: words.trim().split(' ') }));
const planned = plan.flatMap(x => x.words);
const expected = ofLevel(2);
assert.deepEqual(planned.filter((w, i) => planned.indexOf(w) !== i), [], 'planned twice');
assert.deepEqual(expected.filter(w => !planned.includes(w)), [], 'missing from the plan');
assert.deepEqual(planned.filter(w => !expected.includes(w)), [], 'not HSK 2 words');

const lessons = [1, 2, 3].map(n => `docs/hsk2-content/module${n}.json`).filter(existsSync).flatMap(f => read(f).lessons);
const known = new Set(ofLevel(1).flatMap(forms).join('') + '们加油');
const chinese = value => typeof value === 'string' ? value : Object.values(value ?? {}).map(chinese).join('');
for (const { slug, draft } of lessons) {
  const entry = plan.find(x => x.slug === slug);
  const taught = draft.blocks.filter(b => b.kind === 'vocabulary').flatMap(b => b.content.words.map(w => w.hanzi));
  if (entry) assert.deepEqual(taught, entry.words.flatMap(forms), `${slug}: words differ from the plan`);
  for (const char of taught.join('')) known.add(char);
  const unknown = new Set(chinese(draft).match(/\p{Script=Han}/gu).filter(char => !known.has(char)));
  assert.equal(unknown.size, 0, `${slug}: unfamiliar characters ${[...unknown].join(' ')}`);
}
console.log(`HSK 2: ${planned.length} words planned in ${plan.length} lessons; ${lessons.length} finished lessons checked.`);
