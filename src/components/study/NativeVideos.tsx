import { useEffect, useId, useRef, useState } from 'react';
import { Clapperboard } from 'lucide-react';
import { hasVideos, showVideos } from '../../app/youglish';
import { stopSound } from '../../app/speech';
import { useLanguage } from '../../i18n/LanguageProvider';

// Native speakers saying the word in real videos. Captions are in the language of the video; the translation of the word is ours.
export default function NativeVideos({ word, reading, meaning, language }: { word: string; reading: string; meaning: string; language: string }) {
  const { t } = useLanguage();
  const id = `videos-${useId().replace(/\W/g, '')}`;
  const [state, setState] = useState<'closed' | 'loading' | 'ready' | 'empty' | 'error'>('closed');
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  // A blocked YouTube gives no event at all.
  useEffect(() => {
    if (state !== 'loading') return;
    const timer = setTimeout(() => setState('error'), 25000);
    return () => clearTimeout(timer);
  }, [state]);
  const set = (next: typeof state) => { if (mounted.current) setState(next); };
  if (!hasVideos(language)) return null;
  function open() {
    stopSound(); setState('loading');
    showVideos(id, word, language, { found: total => set(total ? 'ready' : 'empty'), failed: () => set('error') }).catch(() => set('error'));
  }
  return <section className="min-w-0 space-y-3 rounded-2xl border border-border p-4">
    {(state === 'closed' || state === 'error') && <button type="button" onClick={open} className="inline-flex min-h-11 items-center gap-2 font-medium text-primary"><Clapperboard size={20} aria-hidden="true" />{t(state === 'error' ? 'Повторить' : 'Видео: как это слово говорят носители')}</button>}
    {state === 'closed' && <p className="text-xs text-muted-foreground">{t('Видео загрузится с сайтов YouGlish и YouTube.')}</p>}
    {state === 'loading' && <p role="status" className="sr-only">{t('Загрузка…')}</p>}
    {state === 'empty' && <p role="status">{t('Видео с этим словом не нашлось.')}</p>}
    {state === 'error' && <p role="alert">{t('Видео сейчас недоступно. Проверьте соединение.')}</p>}
    {(state === 'loading' || state === 'ready') && <p className="text-lg"><strong>{word}</strong> · {reading} · {meaning}</p>}
    {/* YouGlish replaces the inner element, so React must not own it. */}
    {(state === 'loading' || state === 'ready') && <div ref={node => { if (node && !node.firstChild) { const target = document.createElement('div'); target.id = id; node.append(target); } }} className="native-videos min-h-52 overflow-hidden rounded-xl bg-white text-black" />}
  </section>;
}
