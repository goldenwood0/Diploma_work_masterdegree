import { hangulTable, letterRows, playHangul, type HangulCell, type HangulSection } from '../app/hangulTable';
import KanaGrid from './KanaGrid';
import { useLanguage } from '../i18n/LanguageProvider';

const sections: [HangulSection, string][] = [['plain', 'Простые согласные'], ['aspirated', 'Придыхательные: с сильным выдохом'], ['tense', 'Напряжённые: без выдоха'],
  ['y', 'Гласные со звуком «й»'], ['compound', 'Составные гласные'], ['finals', 'Семь звуков в конце слога']];

/** Letters and syllables of Hangul, with sound. */
export default function HangulTable() {
  const { t } = useLanguage();
  const grid = (rows: HangulCell[][]) => <KanaGrid rows={rows} lang="ko-KR" play={playHangul} />;
  return <div className="space-y-6">
    <p>{t('Нажмите на букву или слог, чтобы услышать. Согласная звучит вместе с гласной ㅏ.')} <span className="text-sm text-muted-foreground">{t('Синтезированный голос')}</span></p>
    <section className="space-y-3"><h3 className="text-xl font-bold">{t('Согласные буквы')}</h3>{grid(letterRows.consonants)}</section>
    <section className="space-y-3"><h3 className="text-xl font-bold">{t('Гласные буквы')}</h3>{grid(letterRows.vowels)}</section>
    {sections.map(([id, title]) => <section key={id} className="space-y-3">
      <h3 className="text-xl font-bold">{t(title)}</h3>{grid(hangulTable[id])}
    </section>)}
  </div>;
}
