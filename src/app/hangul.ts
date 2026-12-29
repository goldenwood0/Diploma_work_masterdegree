// Korean spelling and sound: letters ⇄ syllables, standard pronunciation (표준 발음법) and romanization.
// Also imported by scripts/ko, so it must stay free of other imports.
export const INITIALS = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
export const VOWELS = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
const FINALS = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const double: Record<string, string> = { ㅗㅏ: 'ㅘ', ㅗㅐ: 'ㅙ', ㅗㅣ: 'ㅚ', ㅜㅓ: 'ㅝ', ㅜㅔ: 'ㅞ', ㅜㅣ: 'ㅟ', ㅡㅣ: 'ㅢ',
  ㄱㅅ: 'ㄳ', ㄴㅈ: 'ㄵ', ㄴㅎ: 'ㄶ', ㄹㄱ: 'ㄺ', ㄹㅁ: 'ㄻ', ㄹㅂ: 'ㄼ', ㄹㅅ: 'ㄽ', ㄹㅌ: 'ㄾ', ㄹㅍ: 'ㄿ', ㄹㅎ: 'ㅀ', ㅂㅅ: 'ㅄ' };
const halves = Object.fromEntries(Object.entries(double).map(([pair, letter]) => [letter, [...pair]]));

type Syllable = [initial: string, vowel: string, final: string];
export const isHangul = (char: string) => /^[가-힣]$/.test(char);
export function split(char: string): Syllable {
  const code = char.charCodeAt(0) - 0xac00;
  return [INITIALS[Math.floor(code / 588)], VOWELS[Math.floor(code / 28) % 21], FINALS[code % 28]];
}
export const compose = (initial: string, vowel: string, final = '') =>
  String.fromCharCode(0xac00 + (INITIALS.indexOf(initial) * 21 + VOWELS.indexOf(vowel)) * 28 + FINALS.indexOf(final));

/** Adds one typed letter to the text the way a Korean keyboard does: 하 + ㄴ → 한, 한 + ㅏ → 하나. */
export function typeLetter(text: string, letter: string): string {
  const last = text.at(-1) ?? '', rest = text.slice(0, -1), vowel = VOWELS.includes(letter);
  if (isHangul(last)) {
    const [i, v, f] = split(last);
    if (vowel) {
      if (!f) return double[v + letter] ? rest + compose(i, double[v + letter]) : text + letter;
      const [stay, move] = halves[f] ?? ['', f];
      return rest + compose(i, v, stay) + compose(move, letter);
    }
    const final = f ? double[f + letter] : letter;
    return final && FINALS.includes(final) ? rest + compose(i, v, final) : text + letter;
  }
  if (vowel && INITIALS.includes(last)) return rest + compose(last, letter);
  if (vowel && double[last + letter]) return rest + double[last + letter];
  return text + letter;
}
/** Removes the last letter, not the whole syllable: 한 → 하 → ㅎ. */
export function eraseLetter(text: string): string {
  const last = text.at(-1) ?? '', rest = text.slice(0, -1);
  if (!isHangul(last)) return rest;
  const [i, v, f] = split(last);
  if (f) return rest + compose(i, v, halves[f]?.[0] ?? '');
  return rest + (halves[v] ? compose(i, halves[v][0]) : i);
}
/** Keys of the standard Korean layout (두벌식) on a Latin keyboard. */
const keys: Record<string, string> = { q: 'ㅂ', w: 'ㅈ', e: 'ㄷ', r: 'ㄱ', t: 'ㅅ', y: 'ㅛ', u: 'ㅕ', i: 'ㅑ', o: 'ㅐ', p: 'ㅔ', a: 'ㅁ', s: 'ㄴ', d: 'ㅇ', f: 'ㄹ', g: 'ㅎ',
  h: 'ㅗ', j: 'ㅓ', k: 'ㅏ', l: 'ㅣ', z: 'ㅋ', x: 'ㅌ', c: 'ㅊ', v: 'ㅍ', b: 'ㅠ', n: 'ㅜ', m: 'ㅡ', Q: 'ㅃ', W: 'ㅉ', E: 'ㄸ', R: 'ㄲ', T: 'ㅆ', O: 'ㅒ', P: 'ㅖ' };
export const keyLetter = (key: string): string | undefined => keys[key] ?? keys[key.toLowerCase()];
export const keyboard = [[...'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ'], [...'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ'], [...'ㅋㅌㅊㅍㅠㅜㅡ']];
/** With Shift. */
export const shifted: Record<string, string> = { ㅂ: 'ㅃ', ㅈ: 'ㅉ', ㄷ: 'ㄸ', ㄱ: 'ㄲ', ㅅ: 'ㅆ', ㅐ: 'ㅒ', ㅔ: 'ㅖ' };

// Words whose sound cannot be derived from spelling: an extra ㄴ or a tense consonant between two parts of a word.
const special: Record<string, string> = { 꽃잎: '꼰닙', 십육: '심뉵', 서울역: '서울력', 지하철역: '지하철력', 한국요리: '한국뇨리', 한자: '한짜', 여권: '여꿘', 인기: '인끼', 문법: '문뻡',
  갈비집: '갈비찝', 비빔밥: '비빔빱', 물고기: '물꼬기', 술집: '술찝', 손가락: '손까락', 발가락: '발까락', 용돈: '용똔', 아침밥: '아침빱', 눈사람: '눈싸람', 글자: '글짜', 숫자: '수짜', 일주일: '일쭈일', 출장: '출짱',
  열심히: '열씸히', 결정: '결쩡', 할게: '할께', 갈게: '갈께', 줄게: '줄께', 볼게: '볼께', 올게: '올께', 을게: '을께', 맛없: '마덦', 몇월: '며둴', 밟다: '밥따', 밟는: '밤는' };
const tense: Record<string, string> = { ㄱ: 'ㄲ', ㄷ: 'ㄸ', ㅂ: 'ㅃ', ㅅ: 'ㅆ', ㅈ: 'ㅉ' };
const aspirated: Record<string, string> = { ㄱ: 'ㅋ', ㄷ: 'ㅌ', ㅂ: 'ㅍ', ㅈ: 'ㅊ' };
const closing: Record<string, string> = { ㄲ: 'ㄱ', ㅋ: 'ㄱ', ㅅ: 'ㄷ', ㅆ: 'ㄷ', ㅈ: 'ㄷ', ㅊ: 'ㄷ', ㅌ: 'ㄷ', ㅎ: 'ㄷ', ㅍ: 'ㅂ', ㄳ: 'ㄱ', ㄵ: 'ㄴ', ㄶ: 'ㄴ', ㄺ: 'ㄱ', ㄻ: 'ㅁ', ㄼ: 'ㄹ', ㄽ: 'ㄹ', ㄾ: 'ㄹ', ㄿ: 'ㅂ', ㅀ: 'ㄹ', ㅄ: 'ㅂ' };
const nasal: Record<string, string> = { ㄱ: 'ㅇ', ㄷ: 'ㄴ', ㅂ: 'ㅁ' };

function wordSound(word: string): string {
  for (const [from, to] of Object.entries(special)) word = word.split(from).join(to);
  const s = [...word].map(split);
  for (let n = 0; n < s.length; n++) {
    const a = s[n], b = s[n + 1];
    let final = a[2];
    if (b) {
      const [first, second] = halves[final] ?? ['', final];
      if (second === 'ㅎ' && aspirated[b[0]]) { b[0] = aspirated[b[0]]; final = first; }
      else if (second === 'ㅎ' && b[0] === 'ㅅ') { b[0] = 'ㅆ'; final = first; }
      else if (second === 'ㅎ' && b[0] === 'ㅇ') { final = ''; if (first) b[0] = first; }
      else if (second === 'ㅎ' && b[0] === 'ㄴ') final = first || 'ㄴ';
      else if (b[0] === 'ㅎ' && final && final !== 'ㅎ') {
        const last = final === 'ㄵ' || final === 'ㅈ' ? 'ㅈ' : closing[second] ?? second;
        if (last === 'ㄷ' && b[1] === 'ㅣ') { b[0] = 'ㅊ'; final = first; }
        else if (aspirated[last]) { b[0] = aspirated[last]; final = first; }
      } else if (b[0] === 'ㅇ' && final && final !== 'ㅇ') {
        if (b[1] === 'ㅣ' && (second === 'ㄷ' || second === 'ㅌ')) { b[0] = second === 'ㄷ' ? 'ㅈ' : 'ㅊ'; final = first; }
        else { b[0] = first && second === 'ㅅ' ? 'ㅆ' : second; final = first; }
      } else if (final) {
        if (final === 'ㄺ' && b[0] === 'ㄱ') { final = 'ㄹ'; b[0] = 'ㄲ'; }
        const stop = closing[final] ?? final;
        if (nasal[stop] || /[ㄵㄼㄾㄻ]/.test(final)) b[0] = tense[b[0]] ?? b[0];
        final = stop;
        if (nasal[final] && b[0] === 'ㄹ') b[0] = 'ㄴ';
        if (nasal[final] && /[ㄴㅁ]/.test(b[0])) final = nasal[final];
        if (/[ㅁㅇ]/.test(final) && b[0] === 'ㄹ') b[0] = 'ㄴ';
        if ((final === 'ㄴ' && b[0] === 'ㄹ') || (final === 'ㄹ' && b[0] === 'ㄴ')) { final = 'ㄹ'; b[0] = 'ㄹ'; }
      }
      if (final === 'ㄹ' && b[0] === 'ㄴ') b[0] = 'ㄹ';
    }
    a[2] = closing[final] ?? final;
  }
  return s.map(([i, v, f]) => compose(i, v === 'ㅢ' && i !== 'ㅇ' ? 'ㅣ' : v, f)).join('');
}
/** 못 is said together with the next word: 못 먹어요 [몬 머거요], 못 가요 [몯 까요]. */
const words = /(?<![가-힣])못 [가-힣]+|[가-힣]+/g;
function phraseSound(phrase: string): string {
  if (!phrase.includes(' ')) return wordSound(phrase);
  const next = phrase.slice(2), sound = /^[이야여요유일입읽잊]/.test(next) ? `몬${wordSound(next)}` : wordSound(`몯${next}`);
  return `${sound[0]} ${sound.slice(1)}`;
}
/** 국물 → 궁물, 같이 → 가치. Everything except syllables stays as it is. */
export const pronounce = (text: string) => text.replace(words, phraseSound)
  // After -(으)ㄹ: 갈 거예요 [갈 꺼예요], 할 수 있어요 [할 쑤 이써요].
  .replace(/([가-힣]) (?:거(?=[예야])|수(?= [이업]))/g, (whole, before: string) => split(before)[2] === 'ㄹ' ? whole.replace('거', '꺼').replace('수', '쑤') : whole);

const latinInitial = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const latinVowel = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
const latinFinal: Record<string, string> = { ㄱ: 'k', ㄴ: 'n', ㄷ: 't', ㄹ: 'l', ㅁ: 'm', ㅂ: 'p', ㅇ: 'ng' };
/**
 * Latin transcription of the pronunciation (Revised Romanization letters): 합니다 → hamnida, 신라 → silla.
 * A consonant that only becomes tense between syllables is written plain, as the standard asks: 학교 → hakgyo.
 */
export function romanize(text: string): string {
  return text.replace(words, phrase => {
    const plain = [...phrase.replace(' ', '')].map(split), sound = [...phraseSound(phrase).replace(' ', '')].map(split);
    return sound.map(([i, v, f], n) => {
      const before = sound[n - 1]?.[2];
      // 학교 [학꾜] → g, 없어요 [업써요] → s, but 있어요 → ss: there the letter itself is double.
      const fromCluster = plain[n][0] === 'ㅇ' && i === 'ㅆ' && plain[n - 1]?.[2] !== 'ㅆ';
      const initial = tense[plain[n][0]] === i ? plain[n][0] : fromCluster ? 'ㅅ' : i;
      return (before === 'ㄹ' && initial === 'ㄹ' ? 'l' : latinInitial[INITIALS.indexOf(initial)]) + latinVowel[VOWELS.indexOf(v)] + (latinFinal[f] ?? '') + (n === 0 && phrase.includes(' ') ? ' ' : '');
    }).join('');
  });
}
/** The way a word sounds in Hangul when spelling alone would mislead: 국물 → [궁물]. Linked syllables (음악) count too. */
export const soundNote = (text: string): string | null => { const sound = pronounce(text); return sound === text ? null : `[${sound}]`; };
