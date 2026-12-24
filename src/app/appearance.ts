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

function subscribe(listener: () => void) {
  window.addEventListener('zhpath-theme-applied', listener);
  return () => window.removeEventListener('zhpath-theme-applied', listener);
}
const read = (name: 'style' | 'theme' | 'themePreference', fallback: string) => () =>
  document.documentElement.dataset[name] || fallback;
const readStyle = read('style', 'jade');
const readTheme = read('themePreference', 'system');
const readResolved = read('theme', 'light');

export function useAppearance() {
  return {
    style: useSyncExternalStore(subscribe, readStyle),
    theme: useSyncExternalStore(subscribe, readTheme),
    /** What is on screen now: light or dark. */
    resolvedTheme: useSyncExternalStore(subscribe, readResolved),
    setStyle: (id: string) => window.dispatchEvent(new CustomEvent('zhpath-style-change', { detail: id })),
    setTheme: (id: string) => window.dispatchEvent(new CustomEvent('zhpath-theme-change', { detail: id })),
  };
}
