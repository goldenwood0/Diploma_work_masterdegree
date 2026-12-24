// Typed romaji → kana, so learners can answer without a Japanese keyboard.
const table: Record<string, string> = {};
const add = (prefix: string, kana: string, vowels = 'aiueo') => [...kana].forEach((c, i) => { if (c !== '-') table[prefix + vowels[i]] = c; });
add('', 'あいうえお'); add('k', 'かきくけこ'); add('s', 'さしすせそ'); add('t', 'たちつてと'); add('n', 'なにぬねの');
add('h', 'はひふへほ'); add('m', 'まみむめも'); add('y', 'や-ゆ-よ'); add('r', 'らりるれろ'); add('w', 'わ---を');
add('g', 'がぎぐげご'); add('z', 'ざじずぜぞ'); add('d', 'だぢづでど'); add('b', 'ばびぶべぼ'); add('p', 'ぱぴぷぺぽ');
Object.assign(table, { shi: 'し', chi: 'ち', tsu: 'つ', fu: 'ふ', ji: 'じ', fa: 'ふぁ', fi: 'ふぃ', fe: 'ふぇ', fo: 'ふぉ', thi: 'てぃ', dhi: 'でぃ', che: 'ちぇ', she: 'しぇ', je: 'じぇ', '-': 'ー' });
for (const [prefix, kana] of Object.entries({ ky: 'き', sy: 'し', ty: 'ち', ny: 'に', hy: 'ひ', my: 'み', ry: 'り', gy: 'ぎ', zy: 'じ', by: 'び', py: 'ぴ', sh: 'し', ch: 'ち', j: 'じ', jy: 'じ' }))
  for (const [vowel, small] of [['a', 'ゃ'], ['u', 'ゅ'], ['o', 'ょ']]) table[prefix + vowel] = kana + small;
const macrons: Record<string, string> = { ā: 'aa', ī: 'ii', ū: 'uu', ē: 'ei', ō: 'ou' };
const long: Record<string, string> = { ā: 'a-', ī: 'i-', ū: 'u-', ē: 'e-', ō: 'o-' };

/** "gakkou" → がっこう, "ko-hi-" with katakana → コーヒー. `rest` is what cannot be read as kana (yet). */
export function toKana(romaji: string, katakana = false): { kana: string; rest: string } {
  const text = romaji.normalize('NFC').toLowerCase().replace(/[āīūēō]/g, c => (katakana ? long : macrons)[c]).replace(/[\s’]/g, c => c === '’' ? "'" : '');
  let kana = '', i = 0;
  while (i < text.length) {
    const size = [3, 2, 1].find(n => table[text.slice(i, i + n)] && i + n <= text.length);
    if (size) { kana += table[text.slice(i, i + size)]; i += size; continue; }
    if (text[i] === 'n') { kana += 'ん'; i += text[i + 1] === "'" || (text[i + 1] === 'n' && !/[aiueoy]/.test(text[i + 2] ?? '')) ? 2 : 1; continue; }
    if (/[bcdfghjkmprstwyz]/.test(text[i]) && (text[i] === text[i + 1] || text.startsWith('tch', i))) { kana += 'っ'; i++; continue; }
    break;
  }
  if (katakana) kana = kana.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
  return { kana, rest: text.slice(i) };
}
