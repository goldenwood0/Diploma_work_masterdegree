import { useState } from 'react';
import { saveLearningLanguage, type Account } from '../api/auth';
import { courseLanguages, courses, useCourse } from '../app/course';
import { useLanguage } from '../i18n/LanguageProvider';

// Switches the language being learned. Progress, cards and the dictionary are kept for each language.
export default function CourseSwitch({ onSwitched }: { onSwitched: (account: Account) => void }) {
  const { t } = useLanguage();
  const { language } = useCourse();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function change(next: typeof language) {
    if (busy || next === language) return;
    setBusy(true); setFailed(false);
    try { onSwitched(await saveLearningLanguage(next)); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  }
  return <div role="group" aria-label={t('Изучаемый язык')} className="relative flex shrink-0 rounded-xl border border-border bg-background">
    {courseLanguages.map(code => <button key={code} type="button" disabled={busy} aria-pressed={code === language}
      aria-label={t(courses[code].name)} title={t(courses[code].name)} onClick={() => void change(code)}
      className={`sc-text flex h-11 min-w-9 items-center justify-center rounded-xl px-1.5 tablet:min-w-10 tablet:px-2 text-lg font-bold transition-colors ${code === language ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-secondary'}`}>
      <span lang={courses[code].lang} aria-hidden="true">{courses[code].glyph}</span>
    </button>)}
    {failed && <p role="alert" className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-border bg-card p-3 text-sm shadow-lg">{t('Не удалось сменить язык. Попробуйте ещё раз.')}</p>}
  </div>;
}
