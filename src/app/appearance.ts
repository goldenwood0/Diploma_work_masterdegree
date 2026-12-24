import { useSyncExternalStore } from 'react';

// public/theme.js owns the saved choice and applies it; the page only reads it and asks for changes.
export const styles = [
  { id: 'jade', label: 'Нефрит' },
  { id: 'ink', label: 'Тушь' },
  { id: 'indigo', label: 'Индиго' },
  { id: 'sakura', label: 'Сакура' },
] as const;
export const themes = [
  { id: 'system', label: 'Как на устройстве' },
  { id: 'light', label: 'Светлая' },
  { id: 'dark', label: 'Тёмная' },
] as const;

// Every text font has the Kazakh letters and pinyin tone marks (ә, қ, ǎ, ǚ): not all popular fonts do.
export const fonts = [
  { id: 'style', label: 'Как в стиле' },
  { id: 'plain', label: 'Простой' },
  { id: 'clear', label: 'Чёткий' },
  { id: 'book', label: 'Книжный' },
  { id: 'casual', label: 'Дружелюбный' },
] as const;
// Each choice is a pair of fonts, one for Chinese and one for Japanese: many characters differ in shape.
export const hanziFonts = [
  { id: 'style', label: 'Как в стиле' },
  { id: 'print', label: 'Печатный' },
  { id: 'book', label: 'Книжный' },
  { id: 'brush', label: 'Рукописный' },
] as const;
export const sizes = [
  { id: '100', label: 'Обычный' },
  { id: '115', label: 'Крупнее' },
  { id: '130', label: 'Крупный' },
  { id: '150', label: 'Очень крупный' },
] as const;

function subscribe(listener: () => void) {
  window.addEventListener('zhpath-theme-applied', listener);
  return () => window.removeEventListener('zhpath-theme-applied', listener);
}
type Setting = 'style' | 'theme' | 'font' | 'hanzi' | 'size' | 'contrast' | 'reading' | 'simple' | 'speech' | 'rate';
const defaults: Record<Setting, string> = { style: 'jade', theme: 'system', font: 'style', hanzi: 'style', size: '100',
  contrast: 'off', reading: 'off', simple: 'off', speech: 'off', rate: '1' };

/** One saved choice and its setter. `theme` is the preference: light, dark or system. */
export function useSetting(name: Setting) {
  const value = useSyncExternalStore(subscribe, () =>
    document.documentElement.dataset[name === 'theme' ? 'themePreference' : name] || defaults[name]);
  const set = (id: string) => { window.dispatchEvent(new CustomEvent(`zhpath-${name}-change`, { detail: id })); };
  return [value, set] as const;
}
/** What is on screen now: light or dark. */
export const useResolvedTheme = () => useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme || 'light');
/** The "Simple screen" mode: one thing at a time, without secondary information. */
export const useSimple = () => useSetting('simple')[0] === 'on';
