import { useId } from 'react';
import { hskPrograms, type HskProgram } from '../app/course';
import { useLanguage } from '../i18n/LanguageProvider';

/** Which HSK word list the Chinese course follows. */
export default function HskProgramPicker({ value, onChange, disabled = false, autoFocus = false }: {
  value: HskProgram; onChange: (value: HskProgram) => void; disabled?: boolean; autoFocus?: boolean;
}) {
  const { t } = useLanguage();
  const id = useId();
  return <fieldset aria-describedby={`${id}-note`} disabled={disabled} className="space-y-3 disabled:opacity-60">
    <legend className="font-bold text-dark-green">{t('Программа HSK')}</legend>
    <div className="grid gap-3 tablet:grid-cols-2">
      {hskPrograms.map(program => <label key={program.id}
        className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary ${value === program.id ? 'border-primary bg-secondary' : 'border-border bg-card hover:bg-secondary'}`}>
        <input type="radio" name={id} value={program.id} checked={value === program.id} onChange={() => onChange(program.id)}
          autoFocus={autoFocus && value === program.id} aria-describedby={`${id}-${program.id}`} className="mt-1 size-5 shrink-0 accent-[var(--color-primary)] outline-none" />
        <span className="min-w-0 space-y-1">
          <span className="flex flex-wrap items-center gap-2 font-bold text-dark-green">{program.name}
            {program.recommended && <span className="rounded-lg bg-accent px-2 py-0.5 text-sm text-accent-foreground">{t('Рекомендуем')}</span>}</span>
          <span id={`${id}-${program.id}`} className="block text-sm font-normal text-muted-foreground">{t(program.about)}</span>
        </span>
      </label>)}
    </div>
    <p id={`${id}-note`} className="text-sm text-muted-foreground">{t('Каталог и словарь показывают слова выбранной программы. Пройденные уроки и карточки повторения остаются при вас, программу можно сменить в любой момент.')}</p>
  </fieldset>;
}
