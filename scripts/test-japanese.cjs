// Japanese lessons: every text answer can be typed in romaji, readings follow the rule from scripts/ja-kit.mjs,
// and every character that learners write has Japanese stroke data.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const ts = require('typescript');
function load(file, modules = {}) {
  const scope = { exports: {}, require: name => { const key = Object.keys(modules).find(k => name.endsWith(k)); if (key) return modules[key]; throw new Error(name); } };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText.replaceAll('import.meta.env.BASE_URL', '"/"'), scope);
  return scope.exports;
}
const { toKana } = load('src/app/kana.ts');
const { strokeSchema, hasStrokes } = load('src/api/strokes.ts', { zod: require('zod'), 'strokeManifest.json': require('../src/api/strokeManifest.json'), 'strokeManifestJa.json': require('../src/api/strokeManifestJa.json'), 'strokeManifestKo.json': require('../src/api/strokeManifestKo.json') });

for (const [romaji, kana] of [['gakkou', 'がっこう'], ['konnichiwa', 'こんにちわ'], ['onna', 'おんな'], ['hon', 'ほん'], ["kin'en", 'きんえん'], ['matcha', 'まっちゃ'], ['zasshi', 'ざっし'], ['Tōkyō', 'とうきょう'], ['jisho', 'じしょ'], ['tsuzuku', 'つずく']])
  assert.equal(toKana(romaji).kana, kana, romaji);
for (const [romaji, kana] of [['ko-hi-', 'コーヒー'], ['kōhī', 'コーヒー'], ['pa-thi-', 'パーティー'], ['beddo', 'ベッド'], ['sofa', 'ソファ']])
  assert.equal(toKana(romaji, true).kana, kana, romaji);
assert.deepEqual({ ...toKana('kak') }, { kana: 'か', rest: 'k' });
assert.equal(toKana('学').rest, '学');

// Pieces the helper can add to an answer one at a time.
const vowels = ['a', 'i', 'u', 'e', 'o'], pieces = new Set(['ー', 'ん', 'ン']);
for (const c of ['', ...'kstnhmyrwgzdbpfj', 'sh', 'ch', 'ts', 'th', 'dh', 'ky', 'ny', 'hy', 'my', 'ry', 'gy', 'by', 'py']) for (const v of vowels)
  for (const text of [c + v, c && c[0] + c + v]) for (const katakana of [false, true]) { const { kana, rest } = toKana(text, katakana); if (kana && !rest) pieces.add(kana); }
const typeable = text => { const plain = text.normalize('NFKC').replace(/[\s\p{P}]/gu, m => m === 'ー' ? m : ''); return (function split(rest) { return !rest || [...pieces].some(p => rest.startsWith(p) && split(rest.slice(p.length))); })(plain); };

const files = ['hiragana', 'katakana', 'sounds', 'n5-module1', 'n5-module2', 'n5-module3', 'n5-words', 'n5-exam', 'n4-module1', 'n4-module2', 'n4-module3', 'n4-words', 'n4-exam', 'n3-module1', 'n3-module2', 'n3-module3', 'n3-words', 'n3-exam', 'n2-module1', 'n2-module2', 'n2-module3', 'n2-words', 'n2-exam', 'n1-module1', 'n1-module2', 'n1-module3', 'n1-words', 'n1-exam'].map(name => JSON.parse(fs.readFileSync(`docs/ja-content/${name}.json`, 'utf8')));
let answers = 0, words = 0; const characters = new Set();
const audio = new Set(), slugs = new Set(); let listening = 0;
for (const { lessons } of files) for (const { slug, draft } of lessons) {
  slugs.add(slug);
  for (const item of [...draft.quiz.questions, ...draft.blocks.map(block => block.content)]) if (item.audioUrl) { audio.add(item.audioUrl); if (item.skill === 'listening') listening++; assert.ok(fs.existsSync(`public${item.audioUrl}`), `${slug}: no recording ${item.audioUrl}, run scripts/ja-audio.py`); }
  for (const q of draft.quiz.questions) if (q.kind === 'choice') assert.equal(new Set(q.options.map(o => o.text.ru)).size, q.options.length, `${slug}: repeated options in ${q.id}`);
  for (const q of draft.quiz.questions) if (Array.isArray(q.accepted)) { answers++; assert.ok(q.accepted.some(typeable), `${slug}: ${q.accepted.join(' / ')} cannot be typed in romaji`); }
  for (const block of draft.blocks) for (const word of block.content.words ?? []) {
    words++;
    const script = /\p{Script=Han}/u.test(word.hanzi) ? /^[\p{Script=Hiragana}\p{Script=Katakana}ー\s〜]+$/u : /^[\p{Script=Latin}\p{M}\s'’.~-]+$/u;
    assert.match(word.pinyin, script, `${slug}: reading of ${word.hanzi}`);
    for (const c of word.hanzi) if (/[\p{Script=Han}ぁ-ヺー]/u.test(c)) characters.add(c);
  }
}
for (const c of characters) assert.ok(hasStrokes(c, 'ja'), `Missing Japanese strokes: ${c}`);
const strokes = c => strokeSchema.parse(JSON.parse(fs.readFileSync(`public/strokes/ja/${c.codePointAt(0).toString(16)}.json`, 'utf8'))).strokes.length;
for (const c of require('../src/api/strokeManifestJa.json').characters) strokes(c);
// Kana whose strokes cross themselves come in pieces from the source and must be whole here.
for (const [c, n] of [['あ', 3], ['お', 3], ['ぬ', 2], ['の', 1], ['め', 2], ['ね', 2], ['む', 3], ['が', 5], ['ぱ', 4], ['そ', 1], ['ー', 1], ['ツ', 3], ['学', 8], ['車', 7]]) assert.equal(strokes(c), n, `Stroke count of ${c}`);
const { rules, groups } = JSON.parse(fs.readFileSync('src/content/rules/ja.json', 'utf8'));
for (const rule of rules) { assert.ok(slugs.has(rule.lesson), `Rule ${rule.id} has no lesson`); assert.ok(groups.some(g => g.id === rule.group)); }
assert.equal(new Set(rules.map(rule => rule.id)).size, rules.length);
// Kana table: a recording for every syllable, romaji as the learner types it, and rows of signs in lessons split one by one.
const { kanaTable, kanaRows, toKatakana } = load('src/app/kanaTable.ts', { 'kana.json': require('../src/content/kana.json'), './speech': {} });
const cells = Object.values(kanaTable).flat(2).filter(Boolean);
for (const [sign, romaji] of cells) assert.ok(fs.existsSync(`public/audio/ja/kana/${romaji}.mp3`), `No recording of ${sign}`);
for (const [sign, romaji] of Object.values(kanaTable.basic).flat().filter(Boolean)) if (sign !== 'を') assert.equal(toKana(romaji).kana, sign);
assert.equal(kanaTable.basic.flat().filter(Boolean).length, 46); assert.equal(toKatakana('きゃ'), 'キャ');
const read = (hanzi, pinyin) => JSON.stringify(kanaRows(hanzi, pinyin));
assert.equal(read('あいうえお', 'a i u e o'), JSON.stringify([[['あ', 'a'], ['い', 'i'], ['う', 'u'], ['え', 'e'], ['お', 'o']]]));
for (const [word, reading] of [['おばさん', 'obasan'], ['アンナ', 'anna'], ['ケーキ', 'kēki']]) assert.equal(read(word, reading), 'null');
let rows = 0;
for (const { lessons } of files) for (const { slug, draft } of lessons) for (const { kind, content } of draft.blocks)
  if (kind === 'reading' && /^[ぁ-ヿ\s]+$/.test(content.hanzi) && content.pinyin.trim().includes(' ')) { rows++; assert.ok(kanaRows(content.hanzi, content.pinyin), `${slug}: signs and readings differ`); }
console.log(`${cells.length} syllables with sound, ${rows} kana blocks shown sign by sign.`);
console.log(`${rules.length} rules, ${listening} listening tasks, ${audio.size} recordings.`);
console.log(`Japanese: ${words} words, ${answers} typed answers, stroke data for ${characters.size} characters checked.`);
