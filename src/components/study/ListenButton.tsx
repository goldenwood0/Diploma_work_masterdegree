import { Volume2 } from 'lucide-react';
import { speak, useVoice } from '../../app/speech';
import { useLanguage } from '../../i18n/LanguageProvider';

export default function ListenButton({ text, language, large = false }: { text: string; language: string; large?: boolean }) {
  const { t } = useLanguage();
  const ready = useVoice(language);
  if (!ready) return large ? <p className="text-center">{t('На этом устройстве нет голоса для этого языка. Выберите другой режим.')}</p> : null;
  return <button type="button" onClick={() => speak(text, language)} className={`inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-primary hover:bg-secondary ${large ? 'px-8 py-6 text-lg' : ''}`}>
    <Volume2 size={large ? 32 : 20} aria-hidden="true" />{t('Послушать')}
  </button>;
}
