// Imports stroke order for kana and the kanji of the Japanese lessons from AnimCJK into public/strokes/ja.
// Japanese glyphs and stroke order differ from the Chinese ones, so they are stored separately.
// Download graphicsJaKana.txt, graphicsJa.txt and svgsJaKana/ + svgsJa/ files of the needed characters from
// https://github.com/parsimonhi/animCJK (the script lists missing SVG files), then run:
//   node scripts/import-ja-strokes.mjs <download folder>
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const folder = process.argv[2];
if (!folder) throw new Error('Usage: node scripts/import-ja-strokes.mjs <AnimCJK folder>');
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => String.fromCodePoint(from + i));
const wanted = new Set([...range(0x3041, 0x3093), ...range(0x30a1, 0x30f3), 'ー'].filter(c => !'ゎゐゑヮヰヱ'.includes(c)));
for (const name of ['n5-module1', 'n5-module2', 'n5-module3', 'n5-words', 'sounds', 'n4-module1', 'n4-module2', 'n4-module3', 'n4-words', 'n3-module1', 'n3-module2', 'n3-module3', 'n3-words', 'n2-module1', 'n2-module2', 'n2-module3', 'n2-words', 'n1-module1', 'n1-module2', 'n1-module3', 'n1-words'])
  for (const { draft } of JSON.parse(readFileSync(`docs/ja-content/${name}.json`, 'utf8')).lessons)
    for (const block of draft.blocks) for (const word of block.content.words ?? []) for (const c of word.hanzi) if (/\p{Script=Han}/u.test(c)) wanted.add(c);

const source = new Map();
for (const file of ['graphicsJaKana.txt', 'graphicsJa.txt'])
  for (const line of readFileSync(join(folder, file), 'utf8').split('\n')) if (line.trim()) { const data = JSON.parse(line); source.set(data.character, data); }

const missing = [];
mkdirSync('public/strokes/ja', { recursive: true });
for (const character of wanted) {
  const data = source.get(character); const code = character.codePointAt(0);
  const svg = join(folder, /\p{Script=Han}/u.test(character) ? 'svgsJa' : 'svgsJaKana', `${code}.svg`);
  if (!data || !existsSync(svg)) { missing.push(svg); continue; }
  // A stroke that crosses itself is stored in pieces (d3a, d3b): join them back into one stroke.
  // The first piece's median runs along the whole stroke.
  const numbers = [...readFileSync(svg, 'utf8').matchAll(/<path id="z\d+d(\d+)[a-z]?"/g)].map(m => Number(m[1]));
  if (numbers.length !== data.strokes.length) throw new Error(`${character}: ${numbers.length} parts in SVG, ${data.strokes.length} in graphics`);
  const strokes = [], medians = [];
  numbers.forEach((n, i) => {
    if (strokes[n - 1]) strokes[n - 1] += ` ${data.strokes[i]}`;
    else { strokes[n - 1] = data.strokes[i]; medians[n - 1] = data.medians[i]; }
  });
  writeFileSync(`public/strokes/ja/${code.toString(16)}.json`, JSON.stringify({ strokes, medians }));
}
if (missing.length) throw new Error(`Missing files:\n${missing.join('\n')}`);
writeFileSync('src/api/strokeManifestJa.json', JSON.stringify({ source: 'https://github.com/parsimonhi/animCJK', characters: [...wanted].join('') }, null, 2) + '\n');
console.log(`${wanted.size} characters written to public/strokes/ja`);
