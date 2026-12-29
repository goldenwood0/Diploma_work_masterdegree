// https://youglish.com/api/doc/js-api: YouTube fragments in which the word is said, with captions.
type Widget = { fetch: (query: string, language: string, accent?: string) => void; close?: () => void };
type Options = { width?: number; components?: number; autoStart?: number; events?: Record<string, (event: { totalResult?: number; code?: number }) => void> };
declare global { interface Window { YG?: { Widget: new (id: string, options: Options) => Widget }; onYouglishAPIReady?: () => void } }

const courses: Record<string, [language: string, accent?: string]> = { zh: ['chinese', 'cn'], ja: ['japanese'], ko: ['korean'] };
export const hasVideos = (language: string) => language in courses;
// Course words may carry marks that nobody says: 〜人, 除了……以外.
export const videoQuery = (word: string) => word.split(/…+|\.{3}/)[0].replace(/[〜~（(].*?[）)]|[〜~]/g, '').trim();

let ready: Promise<void> | undefined;
// The script is loaded on the first click only, so a page without videos sends nothing to other sites.
function api() {
  ready ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => { ready = undefined; script.remove(); reject(new Error('YouGlish is unavailable')); };
    const timer = setTimeout(fail, 15000);
    window.onYouglishAPIReady = () => { clearTimeout(timer); resolve(); };
    script.onerror = () => { clearTimeout(timer); fail(); };
    script.src = 'https://youglish.com/public/emb/widget.js'; script.async = true;
    document.head.append(script);
  });
  return ready;
}
export async function showVideos(id: string, word: string, language: string, on: { found: (total: number) => void; failed: () => void }) {
  await api();
  if (!window.YG || !document.getElementById(id)) return;
  const [name, accent] = courses[language];
  // Captions 8, speed 16, control buttons 64.
  const widget = new window.YG.Widget(id, { width: document.getElementById(id)!.clientWidth, components: 8 + 16 + 64, autoStart: 1, events: { onFetchDone: event => on.found(event.totalResult ?? 0), onError: on.failed } });
  widget.fetch(videoQuery(word), name, accent);
}
