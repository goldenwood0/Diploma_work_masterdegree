import { useEffect, useState } from 'react';
import images from './images.json';

type Text = { ru: string; kk: string; en: string };
export type Memory = { image?: string; parts?: { text: string; meaning: Text; image?: string }[]; hint?: Text };
export type Picture = { src: string; kind: 'photo' | 'drawing'; author?: string; source?: string };

// One file per language (zh.json, ja.json…), found by its name. Keys are words, images are concepts shared by all languages.
const files = import.meta.glob<Record<string, Memory>>(['./*.json', '!./images.json'], { import: 'default' });
const loaded = new Map<string, Promise<Record<string, Memory>>>();
function load(language: string) {
  let words = loaded.get(language);
  if (!words) {
    // Pictures and hints help, but a card works without them.
    words = files[`./${language}.json`]?.().catch(() => { loaded.delete(language); return {}; }) ?? Promise.resolve({});
    loaded.set(language, words);
  }
  return words;
}
const none: Record<string, Memory> = {};
export function useMemory(language: string): Record<string, Memory> {
  const [state, setState] = useState({ language, words: none });
  useEffect(() => {
    let active = true;
    void load(language).then(words => { if (active) setState({ language, words }); });
    return () => { active = false; };
  }, [language]);
  return state.language === language ? state.words : none;
}
export function pictureOf(memory?: { image?: string }): Picture | undefined {
  const image = memory?.image && (images as Record<string, Omit<Picture, 'src'>>)[memory.image];
  return image ? { ...image, src: `${import.meta.env.BASE_URL}words/${memory.image}.webp` } : undefined;
}
