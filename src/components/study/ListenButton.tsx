import { Volume2 } from 'lucide-react';
import { play, useVoice } from '../../app/speech';
import { useLanguage } from '../../i18n/LanguageProvider';

// `recording` is a native speaker, except for Korean, where the file is synthesised (scripts/ko-audio.py).
// Without it the device reads the word. The label says which voice it is.
export default function ListenButton({ text, language, recording, large = false }: { text: string; language: string; recording?: string; large?: boolean }) {
  const { t } = useLanguage();
  const ready = useVoice(language);
  if (!ready && !recording) return large ? <p className="text-center">{t('На этом устройстве нет голоса для этого языка. Выберите другой режим.')}</p> : null;
  return <button type="button" onClick={() => play(text, language, recording)} className={`inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-primary hover:bg-secondary ${large ? 'px-8 py-6 text-lg' : ''}`}>
    <Volume2 size={large ? 32 : 20} aria-hidden="true" />{t(recording && !recording.includes('/words/ko/') ? 'Голос носителя' : 'Голос робота')}
  </button>;
}
