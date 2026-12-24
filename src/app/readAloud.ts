import { useEffect, useRef, useState } from 'react';
import { pickVoice } from './speech';

export type Part = { text: string; lang: string };
export type Block = { element: HTMLElement; parts: Part[] };

const LIMIT = 180;
/** Browsers stop long phrases halfway, so text is spoken sentence by sentence. */
export function splitText(text: string): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  const pieces: string[] = [];
  for (const sentence of clean.match(/[^.!?…。！？]+[.!?…。！？]*\s*/g) ?? []) {
    let rest = sentence.trim();
    while (rest.length > LIMIT) {
      const space = rest.lastIndexOf(' ', LIMIT);
      const end = space > 0 ? space : LIMIT;
      pieces.push(rest.slice(0, end)); rest = rest.slice(end).trim();
    }
    if (/[\p{L}\p{N}]/u.test(rest)) pieces.push(rest);
  }
  return pieces;
}
/** Joins neighbours in one language and drops what must not be spoken: transcription (zh-Latn) repeats the word before it. */
export function joinParts(parts: Part[]): Part[] {
  const result: Part[] = [];
  for (const part of parts) {
    if (/-latn/i.test(part.lang)) continue;
    const last = result.at(-1);
    if (last?.lang === part.lang) last.text += part.text; else result.push({ ...part });
  }
  return result.filter(part => /[\p{L}\p{N}]/u.test(part.text));
}

const blocks = 'h1,h2,h3,h4,p,li,dt,dd,legend,label,button,a,summary,figcaption,td,th,article,section,div';
const skipped = '[aria-hidden="true"],.sr-only,select,textarea,input,option,svg,audio,video,canvas,script,style,[data-no-read]';
/** Visible text of the page in reading order. */
export function collect(root: HTMLElement): Block[] {
  const result: Block[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (!parent || parent.closest(skipped) || !parent.checkVisibility({ visibilityProperty: true })) continue;
    // A link or button inside a sentence belongs to the sentence.
    let element = parent.closest<HTMLElement>(blocks) ?? root;
    if (element.matches('a,button') && element.parentElement?.matches('p,li')) element = element.parentElement;
    const part = { text: node.textContent ?? '', lang: parent.closest('[lang]')?.getAttribute('lang') ?? 'ru' };
    const last = result.at(-1);
    if (last?.element === element) last.parts.push(part); else result.push({ element, parts: [part] });
  }
  return result.map(block => ({ ...block, parts: joinParts(block.parts) })).filter(block => block.parts.length);
}

export type ReaderState = 'idle' | 'playing' | 'paused';
/** Reads the page with the voices of the device and marks the block being read. */
export function useReadAloud(rate: number, language: string) {
  const [state, setState] = useState<ReaderState>('idle');
  // A new number makes answers of cancelled phrases harmless.
  const run = useRef(0);
  const list = useRef<Block[]>([]);
  const index = useRef(0);
  const speed = useRef(rate);
  speed.current = rate;

  const unmark = () => document.querySelectorAll('[data-reading-now]').forEach(element => element.removeAttribute('data-reading-now'));
  function halt() { run.current++; window.speechSynthesis?.cancel(); }
  function stop() { halt(); unmark(); index.current = 0; list.current = []; setState('idle'); }
  function pause() { halt(); setState('paused'); }

  function say(position: number) {
    const engine = window.speechSynthesis;
    halt(); unmark();
    const id = run.current;
    const block = list.current[position];
    // The page has changed (next step, another page): what is left no longer exists.
    if (!block?.element.isConnected) { stop(); return; }
    index.current = position;
    setState('playing');
    block.element.setAttribute('data-reading-now', '');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    block.element.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    const phrases = block.parts.flatMap(part => splitText(part.text).map(text => ({ text, lang: part.lang })));
    const next = (n: number) => {
      if (id !== run.current) return;
      const phrase = phrases[n];
      if (!phrase) { say(position + 1); return; }
      const voice = pickVoice(engine.getVoices(), phrase.lang.split('-')[0]);
      if (!voice) { next(n + 1); return; }
      const utterance = new SpeechSynthesisUtterance(phrase.text);
      utterance.voice = voice; utterance.lang = voice.lang; utterance.rate = speed.current;
      utterance.onend = () => next(n + 1);
      // Another sound of the page (a word, the microphone) took over: wait for the learner.
      utterance.onerror = () => { if (id === run.current) pause(); };
      engine.speak(utterance);
    };
    next(0);
  }
  function play() {
    if (state === 'paused' && list.current[index.current]?.element.isConnected) { say(index.current); return; }
    const root = document.querySelector<HTMLElement>('main');
    if (!root) return;
    list.current = collect(root);
    const selection = window.getSelection();
    const from = selection && !selection.isCollapsed ? list.current.findIndex(block => block.element.contains(selection.anchorNode)) : -1;
    if (list.current.length) say(Math.max(0, from));
  }
  const move = (step: number) => say(Math.min(Math.max(0, index.current + step), list.current.length - 1));

  useEffect(() => {
    window.addEventListener('hashchange', stop);
    return () => { window.removeEventListener('hashchange', stop); halt(); unmark(); };
  }, []);
  useEffect(stop, [language]);
  return { state, play, pause, stop, move };
}
