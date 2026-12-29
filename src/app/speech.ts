import { useEffect, useState } from 'react';
// Word pronunciation by the voices of the device. Add a language here to support its cards.
const tags: Record<string, string> = { zh: 'zh-CN', ja: 'ja-JP', ko: 'ko-KR' };
export const languageTag = (language: string) => tags[language] ?? language;
export function pickVoice<T extends { lang: string }>(voices: T[], language: string): T | undefined {
  const tag = languageTag(language).toLowerCase();
  const normal = (voice: T) => voice.lang.replace('_', '-').toLowerCase();
  // Cantonese (zh-HK) reads the same characters differently, so it is never a fallback for Mandarin.
  return voices.find(voice => normal(voice) === tag) ?? voices.find(voice => normal(voice).startsWith(language) && !normal(voice).endsWith('-hk'));
}
const synth = () => typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined;
let recorded: HTMLAudioElement | undefined;
export function stopSound() { recorded?.pause(); recorded = undefined; synth()?.cancel(); }
// A native speaker when there is a recording, otherwise (or when the file does not load) the voice of the device.
export function play(text: string, language: string, recording?: string) {
  stopSound();
  if (!recording) return speak(text, language);
  const sound = recorded = new Audio(recording);
  // A newer sound stops this one, and the browser may forbid sound before the first tap: neither is a reason for the robot.
  sound.play().catch((error: unknown) => { if (recorded === sound && !(error instanceof DOMException && ['AbortError', 'NotAllowedError'].includes(error.name))) speak(text, language); });
}
export function speak(text: string, language: string) {
  const engine = synth(); const voice = engine && pickVoice(engine.getVoices(), language);
  if (!engine || !voice) return;
  engine.cancel();
  const phrase = new SpeechSynthesisUtterance(text);
  phrase.voice = voice; phrase.lang = voice.lang; phrase.rate = 0.85;
  engine.speak(phrase);
}
// Browsers load voices later than the page, so the answer can change from false to true.
export function useVoice(language: string): boolean {
  const [ready, setReady] = useState(() => !!pickVoice(synth()?.getVoices() ?? [], language));
  useEffect(() => {
    const engine = synth(); if (!engine) return;
    const update = () => setReady(!!pickVoice(engine.getVoices(), language));
    update(); engine.addEventListener('voiceschanged', update);
    return () => { engine.removeEventListener('voiceschanged', update); engine.cancel(); };
  }, [language]);
  return ready;
}
