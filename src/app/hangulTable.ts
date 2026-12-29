import data from '../content/hangul.json';
import { INITIALS, VOWELS, compose, isHangul, romanize } from './hangul';
import { speak } from './speech';

/** A sign with its reading: 가, ga. */
export type HangulCell = [string, string];
export type HangulSection = 'plain' | 'aspirated' | 'tense' | 'y' | 'compound' | 'finals';
const { consonants, vowels, ...sections } = data;
const cell = (sign: string): HangulCell => [sign, romanize(sign)];
export const hangulTable = Object.fromEntries(Object.entries(sections).map(([id, rows]) => [id, rows.map(row => row.map(cell))])) as Record<HangulSection, HangulCell[][]>;

/** The syllable in which a separate letter is heard: ㅏ → 아, ㄱ → 가, ㅇ → 앙. */
export const letterSyllable = (letter: string) => VOWELS.includes(letter) ? compose('ㅇ', letter) : letter === 'ㅇ' ? '앙' : compose(letter, 'ㅏ');
const chunks = (letters: string) => { const list = [...letters], rows: HangulCell[][] = []; while (list.length) rows.push(list.splice(0, 5).map(letter => [letter, cell(letterSyllable(letter))[1]])); return rows; };
export const letterRows = { consonants: chunks(consonants), vowels: chunks(vowels) };

const recorded = new Set(Object.values(sections).flat(2));
const syllableOf = (sign: string) => INITIALS.includes(sign) || VOWELS.includes(sign) ? letterSyllable(sign) : sign;
export const isRecordedSign = (sign: string) => sign.length === 1 && recorded.has(syllableOf(sign));

/**
 * Rows of separate syllables with a reading for each: "아 어 오" + "a eo o". Null when the text is not
 * a list of recorded syllables, so that it is shown as usual. A new line starts a new row.
 */
export function hangulRows(text: string, reading: string): HangulCell[][] | null {
  const split = (value: string) => value.split('\n').map(row => row.trim().split(/\s+/).filter(Boolean));
  const signs = split(text), readings = split(reading);
  if (signs.flat().length < 3 || signs.flat().length !== readings.flat().length || !signs.flat().every(isRecordedSign)) return null;
  let next = 0; const names = readings.flat();
  return signs.map(row => row.map(sign => [sign, names[next++]] as HangulCell));
}

let player: HTMLAudioElement | undefined;
export function playHangul(sign: string) {
  const syllable = syllableOf(sign);
  if (!isHangul(syllable)) return;
  player ??= new Audio();
  player.src = `${import.meta.env.BASE_URL}audio/ko/syllables/${syllable.charCodeAt(0).toString(16)}.mp3`;
  // A newer tap interrupts the previous sound; a missing file falls back to the voice of the device.
  player.play().catch(error => { if (error?.name !== 'AbortError') speak(syllable, 'ko'); });
}
