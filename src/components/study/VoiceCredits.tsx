import { useLanguage } from '../../i18n/LanguageProvider';

export default function VoiceCredits() {
  const { t } = useLanguage();
  const link = (href: string, text: string) => <a className="underline" href={href} target="_blank" rel="noreferrer">{text}</a>;
  return <details className="text-sm text-muted-foreground"><summary className="cursor-pointer py-2.5">{t('Авторы записей голоса')}</summary>
    <p>{t('Китайский')}: {link('https://github.com/hugolpz/audio-cmn', 'Audio-CMN')} (2015), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez, {link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0')}.</p>
    <p>{t('Японский')}: {link('https://kanjialive.com', 'Kanji alive')}, {link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}.</p>
    <p>{t('Корейский')}: {link('https://github.com/supertone-inc/supertonic', 'Supertonic 3')}, Supertone Inc., {link('https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE', 'OpenRAIL-M')}. {t('Синтезированный голос')}.</p>
    <p>{t('Записи обрезаны по краям, громкость выровнена.')}</p>
  </details>;
}
