// Korean lessons: letters join into syllables, sounds follow the rules, every typed answer can be typed on the on-screen
// keyboard, and every recording, stroke file and rule link exists.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const ts = require('typescript');
function load(file, modules = {}) {
  const scope = { exports: {}, require: name => { const key = Object.keys(modules).find(k => name.endsWith(k)); if (key) return modules[key]; throw new Error(name); } };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText.replaceAll('import.meta.env.BASE_URL', '"/"'), scope);
  return scope.exports;
}
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hangul = load('src/app/hangul.ts');
const { INITIALS, VOWELS, compose, eraseLetter, isHangul, keyLetter, keyboard, pronounce, romanize, shifted, soundNote, split, typeLetter } = hangul;

// Typing: 두벌식 letters join into syllables, a final moves to the next syllable before a vowel.
const type = letters => [...letters].reduce(typeLetter, '');
for (const [letters, text] of [['ㅎㅏㄴㄱㅜㄱ', '한국'], ['ㅎㅏㄴㅏ', '하나'], ['ㄷㅏㄹㄱㅣ', '달기'], ['ㅇㅓㅂㅅㅇㅓㅇㅛ', '없어요'], ['ㅇㅗㅐ', '왜'], ['ㄲㅗㅊ', '꽃'], ['ㅇㅡㅣㅅㅏ', '의사'], ['ㅇㅣㅆㅇㅓㅇㅛ', '있어요'], ['ㅂㅏㅃㅏ', '바빠'], ['ㄱㅏㅂㅅㅣ', '갑시']]) assert.equal(type(letters), text, letters);
assert.equal([...'gksrnr'].map(keyLetter).reduce(typeLetter, ''), '한국');
const erased = []; for (let text = '닭'; text; text = eraseLetter(text)) erased.push(text); assert.deepEqual(erased, ['닭', '달', '다', 'ㄷ']);
assert.equal(eraseLetter('와'), '오'); assert.equal(eraseLetter('a '), 'a');
for (let code = 0xac00; code <= 0xd7a3; code += 7) { const char = String.fromCharCode(code); assert.equal(compose(...split(char)), char); }

// Pronunciation: one or more words for every sound rule of the course.
const sounds = { 옷: '옫', 꽃: '꼳', 부엌: '부억', 음악: '으막', 읽어요: '일거요', 앉아요: '안자요', 영어: '영어', 학교: '학꾜', 식당: '식땅', 국물: '궁물', 십만: '심만', 감사합니다: '감사함니다', 신라: '실라', 설날: '설랄',
  종로: '종노', 심리: '심니', 축하: '추카', 좋다: '조타', 좋아요: '조아요', 많아요: '마나요', 괜찮아요: '괜차나요', 같이: '가치', 굳이: '구지', 꽃잎: '꼰닙', 희망: '히망', 할게요: '할께요', 없어요: '업써요', 없다: '업따', 닭: '닥', 여덟: '여덜', 못해요: '모태요', 입학: '이팍' };
for (const [text, sound] of Object.entries(sounds)) assert.equal(pronounce(text), sound, text);
for (const [text, latin] of [['한국', 'hanguk'], ['안녕하세요', 'annyeonghaseyo'], ['감사합니다', 'gamsahamnida'], ['한글', 'hangeul'], ['독립문', 'dongnimmun'], ['왕십리', 'wangsimni'], ['신라', 'silla'], ['학교', 'hakgyo']]) assert.equal(romanize(text), latin, text);
assert.equal(soundNote('국물'), '[궁물]'); assert.equal(soundNote('나무'), null);

// Lessons.
const names = ['hangul', 'sounds', 'topik1-module1', 'topik1-module2', 'topik1-module3', 'topik1-words', 'topik1-exam'];
const files = names.map(name => read(`docs/ko-content/${name}.json`));
const letters = new Set([...keyboard.flat(), ...Object.values(shifted)]);
const parts = char => { if (!isHangul(char)) return [char]; return split(char).filter(Boolean).flatMap(letter => letters.has(letter) ? [letter] : split2(letter)); };
const pairs = { ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅐ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅔ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ', ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ' };
const split2 = letter => [...pairs[letter]];
const typeable = text => type([...text.replace(/\p{P}/gu, '')].flatMap(parts).join('')) === text.replace(/\p{P}/gu, '');
const slugs = new Set(), audio = new Set(), characters = new Set(), words = new Map(); let answers = 0, listening = 0;
for (const { lessons } of files) for (const { slug, draft } of lessons) {
  assert.ok(!slugs.has(slug), `Repeated lesson ${slug}`); slugs.add(slug);
  for (const item of [...draft.quiz.questions, ...draft.blocks.map(block => block.content)]) if (item.audioUrl) { audio.add(item.audioUrl); if (item.skill === 'listening') listening++; assert.ok(fs.existsSync(`public${item.audioUrl}`), `${slug}: no recording ${item.audioUrl}, run scripts/ko-audio.py`); }
  for (const q of draft.quiz.questions) {
    if (q.kind === 'choice') for (const lang of ['ru', 'kk', 'en']) assert.equal(new Set(q.options.map(o => o.text[lang])).size, q.options.length, `${slug}: repeated options in ${q.id}`);
    if (Array.isArray(q.accepted)) for (const answer of q.accepted) { answers++; assert.ok(typeable(answer), `${slug}: ${answer} cannot be typed`); }
  }
  for (const { content } of draft.blocks) for (const word of content.words ?? []) {
    words.set(`${word.hanzi}|${word.pinyin}`, word);
    assert.match(word.pinyin, /^[a-z\s',-]+$/, `${slug}: reading of ${word.hanzi}`);
    for (const c of word.hanzi) if (/\p{Script=Hangul}/u.test(c)) characters.add(c);
  }
}
const topik = files.slice(2).flatMap(file => file.lessons).flatMap(lesson => lesson.draft.blocks).flatMap(block => block.content.words ?? []);
for (const word of topik) assert.equal(word.pinyin, romanize(word.hanzi), word.hanzi);

// Word recordings, strokes, rules, the table of syllables.
const voices = read('src/content/voices/ko.json');
for (const [key, word] of words) assert.ok(voices[key], `No recording of ${word.hanzi}, run scripts/ko-audio.py`);
const { strokeSchema, hasStrokes } = load('src/api/strokes.ts', { zod: require('zod'), 'strokeManifest.json': read('src/api/strokeManifest.json'), 'strokeManifestJa.json': read('src/api/strokeManifestJa.json'), 'strokeManifestKo.json': read('src/api/strokeManifestKo.json') });
const strokes = c => strokeSchema.parse(read(`public/strokes/ko/${c.codePointAt(0).toString(16)}.json`)).strokes.length;
for (const c of characters) assert.ok(hasStrokes(c, 'ko') && strokes(c), `Missing strokes: ${c}, run scripts/ko-strokes.mjs`);
for (const [c, n] of [['ㄱ', 1], ['ㄹ', 3], ['ㅂ', 4], ['ㅎ', 3], ['ㅐ', 3], ['ㅠ', 3], ['한', 6], ['국', 4]]) assert.equal(strokes(c), n, `Stroke count of ${c}`);
const { rules, groups } = read('src/content/rules/ko.json');
for (const rule of rules) { assert.ok(slugs.has(rule.lesson), `Rule ${rule.id} has no lesson`); assert.ok(groups.some(g => g.id === rule.group)); }
assert.equal(new Set(rules.map(rule => rule.id)).size, rules.length);
const { hangulTable, letterRows, hangulRows, letterSyllable } = load('src/app/hangulTable.ts', { 'hangul.json': read('src/content/hangul.json'), './hangul': hangul, './speech': {} });
const cells = [...Object.values(hangulTable).flat(2), ...Object.values(letterRows).flat(2).map(([letter]) => [letterSyllable(letter)])];
for (const [sign] of cells) assert.ok(fs.existsSync(`public/audio/ko/syllables/${sign.charCodeAt(0).toString(16)}.mp3`), `No recording of ${sign}`);
assert.equal(letterRows.consonants.flat().length, INITIALS.length); assert.equal(letterRows.vowels.flat().length, VOWELS.length);
assert.equal(JSON.stringify(hangulRows('아 어 오', 'a eo o')), JSON.stringify([[['아', 'a'], ['어', 'eo'], ['오', 'o']]]));
assert.equal(hangulRows('저는 학생이에요.', 'jeoneun haksaengieyo.'), null);
console.log(`Korean: ${slugs.size} lessons, ${words.size} words, ${answers} typed answers, ${listening} listening tasks, ${audio.size} recordings, ${rules.length} rules, strokes for ${characters.size} signs checked.`);
