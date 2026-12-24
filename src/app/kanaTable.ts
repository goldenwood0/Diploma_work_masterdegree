import data from '../content/kana.json';
import { speak } from './speech';

/** A sign with its romaji: あ, a. */
export type KanaCell = [string, string];
export type KanaSection = keyof typeof data;
export const kanaTable = data as unknown as Record<KanaSection, (KanaCell | null)[][]>;
export const toKatakana = (text: string) => text.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));

const syllables = new Map(Object.values(kanaTable).flat(2).flatMap(cell => cell ? [cell, [toKatakana(cell[0]), cell[1]] as KanaCell] : []));
/** True for one syllable of the table in either script: か, カ, きゃ. */
export const isSyllable = (text: string) => syllables.has(text);

/**
 * Rows of separate signs with a reading for each: "あいうえお" + "a i u e o". Null when the text is not
 * a list of syllables (a word, a sentence), so that it is shown as usual. A comma starts a new row.
 */
export function kanaRows(text: string, reading: string): KanaCell[][] | null {
  const signs = text.replace(/\s/g, '').match(/[ぁ-ゖァ-ヺ][ぁぃぅぇぉゃゅょァィゥェォャュョ]?/g) ?? [];
  const rows = reading.split(/[\n,]/).map(row => row.trim().split(/\s+/).filter(Boolean));
  if (signs.length < 2 || signs.join('') !== text.replace(/\s/g, '') || rows.flat().length !== signs.length) return null;
  let next = 0;
  const cells = rows.map(row => row.map(romaji => [signs[next++], romaji] as KanaCell));
  return cells.flat().every(([sign, romaji]) => syllables.get(sign) === romaji) ? cells : null;
}

let player: HTMLAudioElement | undefined;
/** Plays the recorded syllable; hiragana and katakana share one file. */
export function playSyllable(sign: string) {
  const romaji = syllables.get(sign);
  if (!romaji) return;
  player ??= new Audio();
  player.src = `${import.meta.env.BASE_URL}audio/ja/kana/${romaji}.mp3`;
  // A newer tap interrupts the previous sound; a missing file falls back to the voice of the device.
  player.play().catch(error => { if (error?.name !== 'AbortError') speak(sign, 'ja'); });
}
