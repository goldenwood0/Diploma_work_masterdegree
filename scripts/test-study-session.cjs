const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const assert = require('node:assert/strict');
function load(file, deps = {}) {
  const scope = { exports: {}, require: id => deps[id] };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, scope);
  return scope.exports;
}
const { advance, frontOf, choicesFor, pairsFor, startOf } = load('src/app/studySession.ts');
const { pickVoice } = load('src/app/speech.ts', { react: {} });
const plain = value => JSON.parse(JSON.stringify(value));

// A forgotten card returns after three others, or last when fewer are left; a remembered one leaves.
assert.deepEqual(plain(advance(['a', 'b', 'c', 'd', 'e'], 'a', true)), ['b', 'c', 'd', 'a', 'e']);
assert.deepEqual(plain(advance(['a', 'b'], 'a', true)), ['b', 'a']);
assert.deepEqual(plain(advance(['a'], 'a', true)), ['a']);
assert.deepEqual(plain(advance(['a', 'b'], 'a', false)), ['b']);

// Links from the home page open a game or a short session; any other address opens the usual queue.
assert.deepEqual(['#/reviews?start=game', '#/reviews?start=short', '#/reviews', '#/reviews?start=other', ''].map(startOf), ['game', 'short', null, null, null]);

const make = (id, hanzi, ru, extra = {}) => ({ id, language: 'zh', repetitions: 0, content: { hanzi, pinyin: '', translation: { ru } }, ...extra });
const all = { choice: true, audio: true }; const nothing = { choice: false, audio: false };
assert.deepEqual([0, 1, 2, 3, 4].map(repetitions => frontOf(make('1', '你', 'ты', { repetitions }), 'mixed', all)), ['word', 'choice', 'meaning', 'audio', 'word']);
assert.deepEqual([1, 3].map(repetitions => frontOf(make('1', '你', 'ты', { repetitions }), 'mixed', nothing)), ['word', 'word']);
assert.equal(frontOf(make('1', '你', 'ты'), 'choice', nothing), 'word');
assert.equal(frontOf(make('1', '你', 'ты'), 'audio', nothing), 'audio', 'A mode chosen by the learner explains itself');

// Same translation, same spelling and another language never become a second right or an impossible answer.
const deck = [make('1', '他', 'он'), make('2', '她', 'она'), make('3', '狗', 'собака'), make('4', '犬', 'собака'), make('5', '猫', 'кошка'), make('6', '他', 'он (копия)'), make('7', '水', 'вода', { language: 'ja' }), make('8', '茶', 'чай')];
for (let run = 0; run < 200; run++) {
  const options = choicesFor(deck[2], deck, 'ru');
  assert.equal(options.length, 4); assert.ok(options.includes(deck[2]));
  assert.equal(new Set(options.map(card => card.content.translation.ru)).size, 4);
  assert.ok(options.every(card => card.language === 'zh'));
  const { words, meanings } = pairsFor([deck[2]], deck, 'ru');
  assert.ok(words.includes(deck[2])); assert.equal(words.length, 5);
  assert.deepEqual(words.map(card => card.id).sort(), meanings.map(card => card.id).sort());
}
assert.equal(choicesFor(deck[0], deck.slice(0, 3), 'ru').length, 0);

const voices = [{ lang: 'ru-RU' }, { lang: 'zh-HK' }, { lang: 'zh_TW' }, { lang: 'zh_CN' }, { lang: 'ja-JP' }];
assert.equal(pickVoice(voices, 'zh').lang, 'zh_CN');
assert.equal(pickVoice(voices, 'ja').lang, 'ja-JP');
assert.equal(pickVoice(voices.slice(0, 2), 'zh'), undefined);

// Content: every language file points to existing pictures, photos keep their attribution, texts exist in three languages.
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const folder = 'src/content/memory/'; const images = read(`${folder}images.json`);
const complete = text => ['ru', 'kk', 'en'].every(language => text[language]?.trim());
for (const [name, image] of Object.entries(images)) {
  assert.ok(fs.existsSync(`public/words/${name}.webp`), `No picture file: ${name}`);
  assert.ok(image.kind === 'drawing' || (image.kind === 'photo' && image.author && image.source.startsWith('https://')), `No attribution: ${name}`);
}
for (const file of fs.readdirSync('public/words').filter(name => name.endsWith('.webp'))) assert.ok(images[file.slice(0, -5)], `Unlisted picture: ${file}`);
let count = 0;
for (const file of fs.readdirSync(folder).filter(name => /^[a-z]{2}\.json$/.test(name))) for (const [word, memory] of Object.entries(read(folder + file))) {
  count++;
  if (memory.image) assert.ok(images[memory.image], `${file}: ${word} uses unknown picture ${memory.image}`);
  if (memory.hint) assert.ok(complete(memory.hint), `${file}: ${word} hint`);
  for (const part of memory.parts ?? []) assert.ok((!part.image || images[part.image]) && part.text && complete(part.meaning), `${file}: ${word} parts`);
}
const zh = read(`${folder}zh.json`);
for (const file of ['docs/hsk1-audit/proposed-content.json', 'docs/hsk1-content/module2.json', 'docs/hsk1-content/module3.json']) for (const lesson of read(file).lessons) for (const block of lesson.draft.blocks) if (block.kind === 'vocabulary') for (const word of block.content.words) assert.ok(zh[word.hanzi]?.hint && zh[word.hanzi].image, `HSK 1 word without a hint or picture: ${word.hanzi}`);

// Recordings of words (native speakers, synthesised for Korean): every listed file exists, every file is listed, and 切る and 着る are different words.
for (const language of ['zh', 'ja', 'ko']) {
  const voices = read(`src/content/voices/${language}.json`); const folder = `public/audio/words/${language}/`;
  for (const [word, name] of Object.entries(voices)) assert.ok(fs.existsSync(`${folder}${name}.mp3`), `No recording: ${word}`);
  const listed = new Set(Object.values(voices)); for (const file of fs.readdirSync(folder)) assert.ok(listed.has(file.slice(0, -4)), `Unlisted recording: ${file}`);
}
const ja = read('src/content/voices/ja.json'); assert.ok(ja['着る|きる'] && ja['切る|きる'] && ja['着る|きる'] !== ja['切る|きる']);
const { videoQuery } = load('src/app/youglish.ts');
assert.deepEqual(['着る', '〜人', '~kurai', '除了……以外'].map(videoQuery), ['着る', '人', 'kurai', '除了']);

console.log(`Study session order, card fronts, answer options, voices, ${count} memory entries and ${Object.keys(images).length} pictures checked.`);
