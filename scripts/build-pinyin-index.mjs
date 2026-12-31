// Builds src/api/pinyinIndex.json: words of the lessons with toneless pinyin keys.
// The quiz uses it as a tiny built-in "pinyin keyboard" for learners without a Chinese layout.
// Run: node scripts/build-pinyin-index.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const sources = ['docs/hsk1-audit/proposed-content.json', ...['hsk1', 'hsk2', 'hsk3', 'hsk4', 'hsk5', 'hsk6', 'hsk30'].flatMap(level => readdirSync(`docs/${level}-content`)
  .filter(name => /^module\d+\.json$/.test(name)).sort().map(name => `docs/${level}-content/${name}`))];
const onlyHanzi = /^\p{Script=Han}+$/u;
export const pinyinKey = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ü/g, 'u').replace(/v/g, 'u').replace(/[^a-z]/g, '');

const pairs = [];
function walk(node) {
  if (Array.isArray(node)) return node.forEach(walk);
  if (!node || typeof node !== 'object') return;
  if (typeof node.hanzi === 'string' && typeof node.pinyin === 'string') pairs.push([node.hanzi, node.pinyin]);
  Object.values(node).forEach(walk);
}
for (const file of sources) walk(JSON.parse(readFileSync(file, 'utf8')));
// Seed lessons: w("你好", "nǐ hǎo", …) and hanzi: "…", pinyin: "…".
const seed = readFileSync('server/seed.ts', 'utf8');
for (const match of seed.matchAll(/"(\p{Script=Han}+)",\s*"([a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü' ]+)"/gu)) pairs.push([match[1], match[2]]);
for (const match of seed.matchAll(/hanzi:\s*"(\p{Script=Han}+)",\s*pinyin:\s*"([^"]+)"/gu)) pairs.push([match[1], match[2]]);

// Quiz answers that appear in tasks but not as separate vocabulary entries.
pairs.push(['没', 'méi'], ['哪里', 'nǎlǐ'], ['客气', 'kèqi']);

const index = new Map();
for (const [hanzi, pinyin] of pairs) {
  const word = hanzi.trim();
  // A character with two readings (长 cháng/zhǎng, 还 hái/huán) gets an entry for each.
  const id = `${word}|${pinyinKey(pinyin)}`;
  if (!onlyHanzi.test(word) || index.has(id)) continue;
  index.set(id, { hanzi: word, pinyin: pinyin.trim().replace(/[!?.,！？。，]/g, '') });
}
const entries = [...index.values()].map(({ hanzi, pinyin }) => ({ hanzi, pinyin, key: pinyinKey(pinyin) }))
  .filter(entry => entry.key).sort((a, b) => a.key.localeCompare(b.key) || a.hanzi.length - b.hanzi.length);
writeFileSync('src/api/pinyinIndex.json', JSON.stringify(entries, null, 1) + '\n');
console.log(`${entries.length} words written to src/api/pinyinIndex.json`);
