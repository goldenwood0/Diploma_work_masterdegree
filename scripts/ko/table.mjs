// The table of syllables (#/hangul). Every cell has a recording: public/audio/ko/syllables/<code point>.mp3.
import { compose } from '../../src/app/hangul.ts';

const rows = (consonants, vowels) => [...consonants].map(consonant => [...vowels].map(vowel => compose(consonant, vowel)));
const basic = 'ㅏㅓㅗㅜㅡㅣ', y = 'ㅑㅕㅛㅠ', compound = 'ㅐㅔㅒㅖㅘㅝㅚㅙㅞㅟㅢ';
export const hangulTable = {
  consonants: 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉ', vowels: basic + y + compound,
  plain: rows('ㅇㄱㄴㄷㄹㅁㅂㅅㅈㅎ', basic), aspirated: rows('ㅋㅌㅍㅊ', basic), tense: rows('ㄲㄸㅃㅆㅉ', basic),
  y: rows('ㅇㄱㄴㄹㅁㅂㅎ', y), compound: [[...'ㅐㅔㅒㅖ'].map(v => compose('ㅇ', v)), [...'ㅘㅝㅚㅙ'].map(v => compose('ㅇ', v)), [...'ㅞㅟㅢ'].map(v => compose('ㅇ', v))],
  finals: [[...'악안앋알'], [...'암압앙']],
};
