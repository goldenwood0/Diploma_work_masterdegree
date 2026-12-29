const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const { pinyin } = require('pinyin-pro');
function load(file, modules = {}) {
  const scope = { exports: {}, require: name => modules[name] };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, scope);
  return scope.exports;
}
const { assess, canCheck, kanaConverter, numberToHangul, numberToHanzi, splitPhrases } = load('src/app/pronunciation.ts', { './hangul': load('src/app/hangul.ts') });
const SpeechChecker = load('src/app/speechChecker.ts').default;
const toPinyin = text => pinyin(text, { toneType: 'num', type: 'array', v: true });
const toKana = kanaConverter(JSON.parse(fs.readFileSync('src/api/jaReadings.json', 'utf8')));
const zh = (text, ...heard) => assess({ text, lang: 'zh-CN' }, heard, { toPinyin });
const ja = (text, reading, ...heard) => assess({ text, reading, lang: 'ja-JP' }, heard, { toKana });
const ko = (text, ...heard) => assess({ text, lang: 'ko-KR' }, heard, {});
const statuses = result => result.marks.map(mark => mark.status).join(' ');

test('Chinese is compared by sound: punctuation, homophones and erhua do not matter', () => {
  for (const [text, heard] of [['你好！', '你好'], ['他是谁？', '她是谁'], ['你去哪儿？', '你去哪'], ['我会说一点儿汉语。', '我会说一点汉语']])
    assert.equal(zh(text, heard).verdict, 'correct', text);
  assert.equal(zh('我有一个女儿。', '我有一个女').verdict, 'close');
});

test('Korean is compared by sound: spacing, numbers and spelling of the same sound do not matter', () => {
  for (const [text, heard] of [['안녕하세요?', '안녕하세요'], ['같이 가요.', '가치 가요'], ['저는 학생이에요.', '저는학생이에요'], ['지금 세 시 삼십 분이에요.', '지금 3시 30분이에요'], ['커피 두 잔 주세요.', '커피 2잔 주세요'], ['만 오천 원이에요.', '15,000원이에요'], ['네가 왜 웃어?', '내가 왜 웃어']])
    assert.equal(ko(text, heard).verdict, 'correct', text);
  const wrong = ko('물 주세요.', '불 주세요');
  assert.equal(wrong.verdict, 'close'); assert.equal(statuses(wrong), 'miss ok ok ok');
  assert.equal(ko('감사합니다.', '어디예요').verdict, 'wrong');
  for (const [value, native, text] of [[0, false, '영'], [15, false, '십오'], [2026, false, '이천이십육'], [10000, false, '만'], [23500, false, '이만삼천오백'], [20, true, '스무'], [21, true, '스물한'], [12, true, '열두']]) assert.equal(numberToHangul(value, native), text);
  assert.equal(canCheck('한국', 'ko-KR'), true); assert.equal(canCheck('ㅏ', 'ko-KR'), false); assert.equal(canCheck('아 어 오', 'ko-KR'), false);
  assert.deepEqual([...splitPhrases('A: 몇 시예요?\nB: 세 시예요. 가요.')].map(p => p.text), ['몇 시예요?', '세 시예요.', '가요.']);
});

test('a wrong tone is reported separately from a wrong sound', () => {
  const tone = zh('买', '卖');
  assert.equal(tone.verdict, 'close'); assert.equal(statuses(tone), 'tone');
  assert.equal(tone.marks[0].expected, 'mai3'); assert.equal(tone.marks[0].heard, 'mai4');
  assert.equal(zh('茶', '书').verdict, 'wrong');
  assert.equal(statuses(zh('我想喝茶', '我想喝水')), 'ok ok ok miss');
});

test('later guesses rescue a wrong word but not a wrong tone', () => {
  assert.equal(zh('买', '卖', '买').verdict, 'close');
  assert.equal(zh('茶', '擦', '茶').verdict, 'correct');
});

test('missing, extra and foreign words are not accepted as correct', () => {
  assert.equal(statuses(zh('我是中国人', '我中国人')), 'ok miss ok ok ok');
  assert.equal(zh('我', '我们').verdict, 'wrong');
  const foreign = zh('你好', 'hello');
  assert.equal(foreign.verdict, 'wrong'); assert.equal(foreign.heard, 'hello');
  assert.equal(zh('你好'), null); assert.equal(zh('你好', ' '), null);
});

test('digits from the recognizer match numbers written in characters', () => {
  for (const [text, heard] of [['二十五', '25'], ['现在中午十二点。', '现在中午12:00'], ['两点', '2点'], ['五块', '¥5'], ['现在七点半', '现在7:30'], ['今天十一月二十三号', '今天11月23号'], ['二零二六年', '2026年']])
    assert.equal(zh(text, heard).verdict, 'correct', text);
  assert.equal(numberToHanzi(105, 'zh-CN'), '一百零五'); assert.equal(numberToHanzi(1010, 'zh-CN'), '一千零一十');
  assert.equal(numberToHanzi(110, 'zh-CN'), '一百一十'); assert.equal(numberToHanzi(0, 'zh-CN'), '零');
  assert.equal(numberToHanzi(110, 'ja-JP'), '百十');
});

test('Japanese accepts the spelling or the kana reading and ignores romaji readings', () => {
  assert.equal(ja('猫', 'ねこ', 'ねこ').verdict, 'correct');
  assert.equal(ja('猫', 'ねこ', 'ネコ').verdict, 'correct');
  assert.equal(ja('ねこ', 'neko', '猫', 'ねこ').verdict, 'correct');
  assert.equal(ja('コーヒー', undefined, 'コーヒー').verdict, 'correct');
  assert.equal(ja('百十円', undefined, '110円').verdict, 'correct');
  assert.equal(ja('犬', 'いぬ', 'ねこ').verdict, 'wrong');
  assert.equal(ja('おはようございます', undefined, 'おはよう').verdict, 'wrong');
});

test('kana words are accepted when the recognizer writes them in kanji', () => {
  const kana = JSON.parse(fs.readFileSync('docs/ja-content/hiragana.json', 'utf8'));
  assert.ok(kana.lessons.length);
  for (const [text, heard] of [['ねこ', '猫'], ['えき', '駅'], ['くつ', '靴'], ['ともだち', '友達'], ['こんにちは。', '今日は'], ['がっこう', '学校'], ['おばあさん', 'お婆さん']])
    assert.equal(ja(text, undefined, heard).verdict, 'correct', text);
  assert.equal(ja('えき', 'eki', '猫').verdict, 'wrong');
  assert.equal(ja('みず', undefined, 'みづ').verdict, 'correct');
  assert.equal(ja('三百五十円です。', undefined, '350円です').verdict, 'correct');
  assert.equal(ja('千二百円です。', undefined, '1,200円です').verdict, 'correct');
  assert.equal(ja('今、七時半です。', undefined, '今7時30分です').verdict, 'correct');
  assert.equal(ja('水を飲みます。', 'みずを のみます。', '水を飲みます').verdict, 'correct');
});

test('lone kana signs are not checked', () => {
  for (const text of ['あ', 'きゃ', 'シ ツ', 'が ぎ ぐ げ ご']) assert.equal(canCheck(text, 'ja-JP'), false, text);
  for (const text of ['あいうえお', 'ねこ', '私', '一', 'きって']) assert.equal(canCheck(text, 'ja-JP'), true, text);
  assert.equal(canCheck('八', 'zh-CN'), true);
});

test('phrase splitting keeps readings in step', () => {
  assert.deepEqual([...splitPhrases('A：你多大了？\nB：我十九岁。你呢？\nA：你多大了？').map(p => p.text)], ['你多大了？', '我十九岁。', '你呢？']);
  const pairs = splitPhrases('A：犬です。\nB：はい。', 'A：いぬです。\nB：はい。');
  assert.equal(pairs[0].reading, 'いぬです。'); assert.equal(splitPhrases('犬です。', 'inu desu')[0].reading, undefined);
});

function fixture() {
  const timers = new Map(); let id = 0; const made = [];
  const env = {
    create: () => { const r = { started: 0, stopped: 0, aborted: 0, start() { this.started++; }, stop() { this.stopped++; }, abort() { this.aborted++; } }; made.push(r); return r; },
    later: callback => { timers.set(++id, callback); return id; }, cancel: timer => timers.delete(timer),
  };
  const states = [];
  return { env, made, states, timers, checker: new SpeechChecker(env, state => states.push(state)), expire: () => [...timers.values()].forEach(run => run()) };
}

test('an attempt listens in the requested language and returns every guess', () => {
  const f = fixture(); f.checker.start('ja-JP'); f.checker.start('ja-JP');
  assert.equal(f.made.length, 1); assert.equal(f.made[0].lang, 'ja-JP'); assert.equal(f.checker.state.status, 'listening');
  f.made[0].onspeechend(); assert.equal(f.checker.state.status, 'processing'); assert.equal(f.made[0].stopped, 1);
  f.made[0].onresult({ results: [[{ transcript: ' 猫 ' }, { transcript: 'ねこ' }]] });
  assert.equal(f.checker.state.status, 'done'); assert.deepEqual([...f.checker.state.alternatives], ['猫', 'ねこ']);
  assert.equal(f.timers.size, 0); assert.equal(f.made[0].onend, null);
});

test('service errors, silence and a missing service are told apart and allow a retry', () => {
  for (const [code, expected] of [['not-allowed', 'permission'], ['audio-capture', 'device'], ['no-speech', 'silence'], ['network', 'service'], ['language-not-supported', 'language'], ['bad-grammar', 'failed']]) {
    const f = fixture(); f.checker.start('zh-CN'); f.made[0].onerror({ error: code });
    assert.equal(f.checker.state.error, expected);
    f.checker.start('zh-CN'); assert.equal(f.checker.state.status, 'listening'); f.checker.dispose();
  }
  const quiet = fixture(); quiet.checker.start('zh-CN'); quiet.made[0].onend(); assert.equal(quiet.checker.state.error, 'silence');
  const none = fixture(); none.env.create = null; none.checker.start('zh-CN'); assert.equal(none.checker.state.error, 'unsupported');
});

test('a service that never answers is stopped by the time limits', () => {
  const f = fixture(); f.checker.start('zh-CN');
  f.expire(); assert.equal(f.checker.state.status, 'processing');
  f.expire(); assert.equal(f.checker.state.error, 'service'); assert.equal(f.made[0].aborted, 1); assert.equal(f.timers.size, 0);
});

test('starting another word stops the previous one, and disposal is silent', () => {
  const a = fixture(), b = fixture();
  a.checker.start('zh-CN'); b.checker.start('zh-CN');
  assert.equal(a.checker.state.status, 'idle'); assert.equal(a.made[0].aborted, 1); assert.equal(b.checker.state.status, 'listening');
  const count = b.states.length; b.checker.dispose();
  assert.equal(b.states.length, count); assert.equal(b.made[0].aborted, 1); assert.equal(b.timers.size, 0);
});
