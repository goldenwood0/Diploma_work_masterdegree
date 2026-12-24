import { useState } from 'react';
import { kanaTable, toKatakana, type KanaSection } from '../app/kanaTable';
import KanaGrid from './KanaGrid';
import { useLanguage } from '../i18n/LanguageProvider';

const sections: [KanaSection, string][] = [['basic', 'Основные знаки'], ['voiced', 'Звонкие и ряд «па»'], ['combined', 'Сочетания с маленькими ゃ, ゅ, ょ']];

/** All of hiragana and katakana, with sound. */
export default function KanaTable({ initialKatakana = false }: { initialKatakana?: boolean }) {
  const { t } = useLanguage();
  const [katakana, setKatakana] = useState(initialKatakana);
  const shown: [KanaSection, string][] = katakana ? [...sections, ['loan', 'Для заимствованных слов']] : sections;
  return <div className="space-y-6">
    <div role="group" aria-label={t('Азбука')} className="flex flex-wrap gap-2">{([[false, 'Хирагана', 'あ'], [true, 'Катакана', 'ア']] as const).map(([value, label, sample]) =>
      <button key={label} type="button" aria-pressed={katakana === value} onClick={() => setKatakana(value)}
        className={`min-h-11 rounded-xl border px-4 ${katakana === value ? 'border-primary bg-primary font-bold text-primary-foreground' : 'border-border bg-card hover:bg-secondary'}`}><span lang="ja-JP">{sample}</span> {t(label)}</button>)}</div>
    <p>{t('Один знак — один слог, чтение подписано под ним. Нажмите на знак, чтобы услышать его.')} <span className="text-sm text-muted-foreground">{t('Синтезированный голос')}</span></p>
    {shown.map(([id, title]) => <section key={`${id}-${katakana}`} className="space-y-3">
      <h3 className="text-xl font-bold">{t(title)}</h3>
      <KanaGrid rows={kanaTable[id]} katakana={katakana ? toKatakana : undefined} />
    </section>)}
  </div>;
}
