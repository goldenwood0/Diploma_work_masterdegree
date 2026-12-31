// Pinyin lessons (docs/zh-content): no characters before the last lesson, and every letter, syllable and listening task has a native recording.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const voices = read('src/content/voices/zh.json');
const isHan = /\p{Script=Han}/u;
const spoken = new Map(Object.entries(voices).filter(([key]) => [...key.split('|')[0]].length === 1).map(([key, file]) => [key.split('|')[1], file]));
const files = new Set(Object.values(voices));
const { lessons, unitId } = read('docs/zh-content/pinyin.json');
assert.equal(unitId, 'zh-pinyin'); assert.equal(lessons.at(-1).slug, 'zh-pinyin-test');
assert.match(fs.readFileSync('server/alphabet.ts', 'utf8'), /'zh-pinyin-test'/);
let sounds = 0;
const heard = syllable => { sounds++; assert.ok(spoken.has(syllable), `No recording of ${syllable}`); assert.ok(fs.existsSync(`public/audio/words/zh/${spoken.get(syllable)}.mp3`), syllable); };
for (const { slug, draft } of lessons) {
  for (const { kind, content } of draft.blocks) {
    if (kind === 'vocabulary') for (const word of content.words) { assert.ok(!isHan.test(word.hanzi), `${slug}: ${word.hanzi}`); heard(word.pinyin); }
    else if (!isHan.test(content.hanzi)) { assert.equal(content.hanzi, content.pinyin); content.hanzi.split(/\s/).forEach(heard); }
    else assert.ok(['zh-pinyin-rules', 'zh-pinyin-test'].includes(slug), `${slug}: characters too early`);
  }
  for (const q of draft.quiz.questions) {
    if (q.options) for (const lang of ['ru', 'kk', 'en']) assert.equal(new Set(q.options.map(o => o.text[lang])).size, q.options.length, q.id);
    if (q.skill !== 'listening') continue;
    const file = q.audioUrl.match(/^\/audio\/words\/zh\/([0-9a-f]{12})\.mp3$/)[1], answer = q.options.find(o => o.id === q.correct).text.ru;
    assert.ok(files.has(file)); assert.equal(spoken.has(answer), true, answer);
    assert.ok(Object.entries(voices).some(([key, name]) => name === file && key.split('|')[1] === answer), `${q.id}: the recording is not ${answer}`);
  }
}
// Korean lessons on letters show no words before the letters.
for (const { slug, draft } of read('docs/ko-content/hangul.json').lessons.slice(0, 5)) assert.equal(draft.blocks.findIndex(b => b.content.title.ru === 'Новые слова'), draft.blocks.length - 1, slug);
console.log(`${lessons.length} pinyin lessons, ${sounds} sounds checked.`);
