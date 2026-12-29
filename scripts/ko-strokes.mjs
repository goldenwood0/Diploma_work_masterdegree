// Draws the stroke order of the letters and syllables of the Korean lessons into public/strokes/ko, in the same format
// as the Chinese and Japanese files (y grows upwards, the glyph lives in 0…1024 × −124…900).
// The letters are our own line drawings in the standard stroke order: top to bottom, left to right, the circle counterclockwise.
// Usage: node scripts/ko-strokes.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { split, INITIALS, VOWELS, isHangul } from '../src/app/hangul.ts';

// Every letter fills a box 0…1 × 0…1, y grows downwards. A stroke is a list of corners; 'O' is a circle in a box.
const line = (...numbers) => Array.from({ length: numbers.length / 2 }, (_, i) => [numbers[i * 2], numbers[i * 2 + 1]]);
const circle = (left = 0, top = 0, right = 1, bottom = 1) => ({ circle: [left, top, right, bottom] });
const letters = {
  ㄱ: [line(0, 0, 1, 0, .88, 1)], ㄴ: [line(0, 0, 0, 1, 1, 1)], ㄷ: [line(0, 0, 1, 0), line(0, 0, 0, 1, 1, 1)],
  ㄹ: [line(0, 0, 1, 0, 1, .5), line(0, .5, 1, .5), line(0, .5, 0, 1, 1, 1)],
  ㅁ: [line(0, 0, 0, 1), line(0, 0, 1, 0, 1, 1), line(0, 1, 1, 1)],
  ㅂ: [line(0, 0, 0, 1), line(1, 0, 1, 1), line(0, .5, 1, .5), line(0, 1, 1, 1)],
  ㅅ: [line(.5, 0, .42, .5, 0, 1), line(.47, .4, 1, 1)], ㅇ: [circle()],
  ㅈ: [line(0, 0, .95, 0, .5, .5, 0, 1), line(.53, .5, 1, 1)],
  ㅊ: [line(.35, 0, .65, 0), line(0, .25, .95, .25, .5, .62, 0, 1), line(.53, .62, 1, 1)],
  ㅋ: [line(0, 0, 1, 0, .88, 1), line(0, .48, .94, .48)], ㅌ: [line(0, 0, 1, 0), line(0, .5, 1, .5), line(0, 0, 0, 1, 1, 1)],
  ㅍ: [line(0, 0, 1, 0), line(.3, 0, .3, 1), line(.7, 0, .7, 1), line(0, 1, 1, 1)],
  ㅎ: [line(.35, 0, .65, 0), line(0, .22, 1, .22), circle(.18, .42, .82, 1)],
  ㅣ: [line(.5, 0, .5, 1)], ㅡ: [line(0, .5, 1, .5)],
  ㅏ: [line(.3, 0, .3, 1), line(.3, .45, 1, .45)], ㅑ: [line(.3, 0, .3, 1), line(.3, .32, 1, .32), line(.3, .6, 1, .6)],
  ㅓ: [line(0, .45, .7, .45), line(.7, 0, .7, 1)], ㅕ: [line(0, .32, .7, .32), line(0, .6, .7, .6), line(.7, 0, .7, 1)],
  ㅗ: [line(.5, 0, .5, 1), line(0, 1, 1, 1)], ㅛ: [line(.33, 0, .33, 1), line(.67, 0, .67, 1), line(0, 1, 1, 1)],
  ㅜ: [line(0, 0, 1, 0), line(.5, 0, .5, 1)], ㅠ: [line(0, 0, 1, 0), line(.33, 0, .33, 1), line(.67, 0, .67, 1)],
  ㅐ: [line(.1, .03, .1, .97), line(.1, .48, .9, .48), line(.9, 0, .9, 1)], ㅒ: [line(.1, .03, .1, .97), line(.1, .34, .9, .34), line(.1, .62, .9, .62), line(.9, 0, .9, 1)],
  ㅔ: [line(0, .45, .5, .45), line(.5, .03, .5, .97), line(.95, 0, .95, 1)], ㅖ: [line(0, .32, .5, .32), line(0, .6, .5, .6), line(.5, .03, .5, .97), line(.95, 0, .95, 1)],
};
const pairs = { ㄲ: 'ㄱㄱ', ㄸ: 'ㄷㄷ', ㅃ: 'ㅂㅂ', ㅆ: 'ㅅㅅ', ㅉ: 'ㅈㅈ', ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ' };
const mixed = { ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅐ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅔ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ' };
const flat = 'ㅗㅛㅜㅠㅡ', wide = 'ㅐㅒㅔㅖ';

// Boxes are [left, top, right, bottom] with y growing downwards, 0…900.
const place = (letter, [left, top, right, bottom]) => {
  if (pairs[letter]) { const gap = (right - left) * .16, middle = (left + right) / 2;
    return [...place(pairs[letter][0], [left, top, middle - gap / 2, bottom]), ...place(pairs[letter][1], [middle + gap / 2, top, right, bottom])]; }
  const x = value => left + value * (right - left), y = value => top + value * (bottom - top);
  return letters[letter].map(stroke => stroke.circle ? { circle: [x(stroke.circle[0]), y(stroke.circle[1]), x(stroke.circle[2]), y(stroke.circle[3])] } : stroke.map(([a, b]) => [x(a), y(b)]));
};
function strokesOf(char) {
  if (!isHangul(char)) {
    if (mixed[char]) return [...place(mixed[char][0], [150, 330, 600, 610]), ...place(mixed[char][1], [wide.includes(mixed[char][1]) ? 640 : 670, 130, 880, 790])];
    if (flat.includes(char)) return place(char, char === 'ㅡ' ? [140, 330, 884, 590] : [140, 290, 884, 610]);
    if (VOWELS.includes(char)) return place(char, wide.includes(char) ? [320, 110, 720, 790] : [360, 110, 680, 790]);
    return place(char, pairs[char] ? [120, 240, 904, 680] : [252, 200, 772, 700]);
  }
  const [initial, vowel, final] = split(char), low = final ? 480 : 790, parts = [];
  if (mixed[vowel]) {
    const [under, side] = mixed[vowel], broad = wide.includes(side);
    parts.push(...place(initial, final ? [170, 90, 540, 270] : [160, 120, 550, 400]), ...place(under, final ? [110, 330, 610, 460] : [100, 480, 620, 690]), ...place(side, [broad ? 660 : 690, 60, broad ? 930 : 900, final ? 530 : 830]));
  } else if (flat.includes(vowel)) {
    parts.push(...place(initial, final ? [260, 60, 764, 270] : [250, 90, 774, 420]), ...place(vowel, final ? [110, 340, 914, 470] : [110, 510, 914, 750]));
  } else {
    const broad = wide.includes(vowel);
    parts.push(...place(initial, final ? [130, 110, broad ? 480 : 520, 440] : [130, 190, broad ? 480 : 520, 650]), ...place(vowel, [broad ? 600 : 640, 60, broad ? 910 : 900, final ? 530 : 830]));
  }
  if (final) parts.push(...place(final, pairs[final] ? [170, 610, 870, 830] : [270, 610, 790, 830]));
  return parts;
}

const half = 30, r = value => Math.round(value * 10) / 10;
const flip = ([x, y]) => [x, 840 - y]; // to y growing upwards, centred on the writing pad
/** Outline: a bar for each segment and a round joint at each corner, all turned the same way, so that they merge when filled. */
function outline(stroke) {
  const ring = (cx, cy, rx, ry, sweep) => `M${r(cx - rx)} ${r(cy)}A${r(rx)} ${r(ry)} 0 1 ${sweep} ${r(cx + rx)} ${r(cy)}A${r(rx)} ${r(ry)} 0 1 ${sweep} ${r(cx - rx)} ${r(cy)}Z`;
  if (stroke.circle) { const [left, top, right, bottom] = stroke.circle, [cx, cy] = flip([(left + right) / 2, (top + bottom) / 2]), rx = (right - left) / 2, ry = (bottom - top) / 2;
    return ring(cx, cy, rx + half, ry + half, 0) + ring(cx, cy, rx - half, ry - half, 1); }
  const points = stroke.map(flip);
  return points.map(([x, y]) => ring(x, y, half, half, 1)).join('') + points.slice(1).map(([bx, by], i) => { const [ax, ay] = points[i], size = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / size * half, ny = (bx - ax) / size * half;
    return `M${r(ax - nx)} ${r(ay - ny)}L${r(bx - nx)} ${r(by - ny)}L${r(bx + nx)} ${r(by + ny)}L${r(ax + nx)} ${r(ay + ny)}Z`; }).join('');
}
function median(stroke) {
  if (stroke.circle) { const [left, top, right, bottom] = stroke.circle; // from the top, counterclockwise
    return Array.from({ length: 25 }, (_, i) => { const angle = i / 24 * 2 * Math.PI; return flip([(left + right) / 2 - Math.sin(angle) * (right - left) / 2, (top + bottom) / 2 - Math.cos(angle) * (bottom - top) / 2]).map(Math.round); }); }
  const points = stroke.map(flip);
  return points.slice(1).reduce((list, [bx, by], i) => { const [ax, ay] = points[i], steps = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 60));
    return [...list, ...Array.from({ length: steps }, (_, n) => [ax + (bx - ax) * (n + 1) / steps, ay + (by - ay) * (n + 1) / steps].map(Math.round))]; }, [points[0].map(Math.round)]);
}

const wanted = new Set([...INITIALS, ...VOWELS]);
for (const name of ['hangul', 'sounds', 'topik1-module1', 'topik1-module2', 'topik1-module3', 'topik1-words'])
  for (const { draft } of JSON.parse(readFileSync(`docs/ko-content/${name}.json`, 'utf8')).lessons)
    for (const block of draft.blocks) for (const word of block.content.words ?? []) for (const c of word.hanzi) if (/\p{Script=Hangul}/u.test(c)) wanted.add(c);
mkdirSync('public/strokes/ko', { recursive: true });
for (const char of wanted) { const strokes = strokesOf(char);
  writeFileSync(`public/strokes/ko/${char.codePointAt(0).toString(16)}.json`, JSON.stringify({ strokes: strokes.map(outline), medians: strokes.map(median) })); }
writeFileSync('src/api/strokeManifestKo.json', JSON.stringify({ source: 'scripts/ko-strokes.mjs', characters: [...wanted].sort().join('') }, null, 2) + '\n');
console.log(`${wanted.size} characters written to public/strokes/ko`);
