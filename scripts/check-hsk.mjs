// Checks a level plan (docs/hskN-content/README.md) and its finished modules without a database:
// - each new word of the level (2015 list) is planned in exactly one lesson;
// - a finished lesson teaches exactly its planned words;
// - Chinese texts use only characters the learner has met (lower levels, earlier lessons, this lesson).
// Usage: node scripts/check-hsk.mjs 3
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const level = Number(process.argv[2] ?? 2);
const dir = `docs/hsk${level}-content`;
const read = file => JSON.parse(readFileSync(file, 'utf8'));
const levels = read('src/api/hsk2015.json');
const ofLevel = n => Object.keys(levels).filter(w => levels[w] === n);
// 得（助词） → 得; 因为……所以…… → 因为, 所以.
const forms = word => word.replace(/（.*?）/g, '').split('……').filter(Boolean);

const plan = readFileSync(`${dir}/README.md`, 'utf8').split('\n')
  .map(line => line.match(/^\| \d+ \| \d+ \|.*?`(hsk\d-[a-z0-9-]+)` \|.*\| ([^|]+) \|$/)).filter(Boolean)
  .map(([, slug, words]) => ({ slug, words: words.trim().split(' ') }));
const planned = plan.flatMap(x => x.words);
const expected = ofLevel(level);
assert.deepEqual(planned.filter((w, i) => planned.indexOf(w) !== i), [], 'planned twice');
assert.deepEqual(expected.filter(w => !planned.includes(w)), [], 'missing from the plan');
assert.deepEqual(planned.filter(w => !expected.includes(w)), [], 'not words of this level');

const lessons = Array.from({ length: 60 }, (_, i) => `${dir}/module${i + 1}.json`).filter(existsSync).flatMap(f => read(f).lessons);
const known = new Set(Array.from({ length: level - 1 }, (_, i) => ofLevel(i + 1)).flat().flatMap(forms).join('') + '们加油');
const chinese = value => typeof value === 'string' ? value : Object.values(value ?? {}).map(chinese).join('');
for (const { slug, draft } of lessons) {
  const entry = plan.find(x => x.slug === slug);
  const taught = draft.blocks.filter(b => b.kind === 'vocabulary').flatMap(b => b.content.words.map(w => w.hanzi));
  if (entry) assert.deepEqual(taught, entry.words.flatMap(forms), `${slug}: words differ from the plan`);
  for (const char of taught.join('')) known.add(char);
  const unknown = new Set(chinese(draft).match(/\p{Script=Han}/gu).filter(char => !known.has(char)));
  assert.equal(unknown.size, 0, `${slug}: unfamiliar characters ${[...unknown].join(' ')}`);
}
console.log(`HSK ${level}: ${planned.length} words planned in ${plan.length} lessons; ${lessons.length} finished lessons checked.`);
