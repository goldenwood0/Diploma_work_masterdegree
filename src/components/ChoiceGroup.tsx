import { useId, type ReactNode } from 'react';
import { useLanguage } from '../i18n/LanguageProvider';

/** Radio buttons that look like a row of buttons. */
export default function ChoiceGroup<T extends { id: string; label: string }>({ legend, items, value, onChange, sample }: {
  legend: string; items: readonly T[]; value: string; onChange: (id: string) => void; sample?: (item: T) => ReactNode;
}) {
  const { t } = useLanguage();
  const name = useId();
  return <fieldset>
    <legend className="mb-2 font-medium">{t(legend)}</legend>
    <div className="flex flex-wrap gap-2">
      {items.map(item => <label key={item.id}
        className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-1 text-sm has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary ${value === item.id ? 'border-primary bg-primary font-bold text-primary-foreground' : 'border-border font-medium hover:bg-secondary'}`}>
        <input type="radio" name={name} value={item.id} checked={value === item.id} onChange={() => onChange(item.id)} className="sr-only" />
        {sample?.(item)}{t(item.label)}
      </label>)}
    </div>
  </fieldset>;
}
