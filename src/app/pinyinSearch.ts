import index from '../api/pinyinIndex.json';

export type PinyinEntry = { hanzi: string; pinyin: string; key: string };
const entries = index as PinyinEntry[];

/** Toneless pinyin key: "Nǐ hǎo!" → "nihao"; ü may be typed as v or u. */
export function pinyinKey(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ü/g, 'u').replace(/v/g, 'u').replace(/[^a-z]/g, '');
}

/** Words of the HSK 1 module for typed pinyin: exact matches first, then words that start with it. */
export function searchPinyin(query: string, limit = 8): PinyinEntry[] {
  const key = pinyinKey(query);
  if (!key) return [];
  const exact = entries.filter(entry => entry.key === key);
  const prefix = entries.filter(entry => entry.key !== key && entry.key.startsWith(key));
  return [...exact, ...prefix].slice(0, limit);
}
