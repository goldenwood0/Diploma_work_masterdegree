// Every text answer of the lessons must be typeable with the built-in pinyin helper.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const ts = require('typescript');
const index = JSON.parse(fs.readFileSync('src/api/pinyinIndex.json', 'utf8'));
const source = ts.transpileModule(fs.readFileSync('src/app/pinyinSearch.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText;
const scope = { exports: {}, require: name => { if (name.endsWith('pinyinIndex.json')) return index; throw new Error(name); } };
vm.runInNewContext(source, scope);
const { pinyinKey, searchPinyin } = scope.exports;

assert.equal(pinyinKey('Nǐ hǎo!'), 'nihao');
assert.equal(pinyinKey('nǚ’ér'), 'nuer');
assert.equal(pinyinKey('nver'), 'nuer');
assert.equal(searchPinyin('').length, 0);
assert.equal(searchPinyin('ni hao')[0].hanzi, '你好');
assert.equal(searchPinyin('nǐhǎo')[0].hanzi, '你好');
assert.ok(searchPinyin('shi').length <= 8);
assert.ok(searchPinyin('zai').map(e => e.hanzi).slice(0, 2).includes('在'), 'exact matches come first');

const accepted = [];
function walk(node) {
  if (Array.isArray(node)) return node.forEach(walk);
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node.accepted)) accepted.push(...node.accepted);
  Object.values(node).forEach(walk);
}
const files = ['hsk1', 'hsk2', 'hsk3', 'hsk4', 'hsk5', 'hsk6'].flatMap(level => fs.readdirSync(`docs/${level}-content`).filter(name => /^module\d+\.json$/.test(name)).map(name => `docs/${level}-content/${name}`));
for (const file of ['docs/hsk1-audit/proposed-content.json', ...files]) walk(JSON.parse(fs.readFileSync(file, 'utf8')));
for (const match of fs.readFileSync('server/seed-quizzes.ts', 'utf8').matchAll(/accepted: \[([^\]]*)\]/g)) accepted.push(...[...match[1].matchAll(/'([^']+)'/g)].map(m => m[1]));
const hanziAnswers = [...new Set(accepted.filter(a => /^\p{Script=Han}+$/u.test(a)))];
assert.ok(hanziAnswers.length > 10);
const words = new Set(index.map(e => e.hanzi));
for (const answer of hanziAnswers) {
  // Answer is typeable when it can be split into helper words.
  const ok = (function split(rest) { return !rest || [...words].some(w => rest.startsWith(w) && split(rest.slice(w.length))); })(answer);
  assert.ok(ok, `Answer ${answer} cannot be typed with the pinyin helper`);
}
console.log(`Pinyin helper: ${index.length} words; all ${hanziAnswers.length} character answers are typeable.`);
