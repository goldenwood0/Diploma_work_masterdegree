import { useId } from 'react';
import { styles, themes, useAppearance } from '../app/appearance';
import { useLanguage } from '../i18n/LanguageProvider';

const focus = 'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary';

/** Style and brightness choice. Each preview is drawn with the real tokens of its style. */
export default function AppearancePicker({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();
  const { style, theme, resolvedTheme, setStyle, setTheme } = useAppearance();
  const id = useId();
  return <div className="space-y-5">
    <fieldset>
      <legend className="mb-2 font-medium">{t('Стиль')}</legend>
      <div className={`grid grid-cols-2 gap-3 ${compact ? '' : 'tablet:grid-cols-4'}`}>
        {styles.map(item => <label key={item.id}
          className={`cursor-pointer overflow-hidden rounded-xl border-2 ${focus} ${style === item.id ? 'border-primary' : 'border-border hover:border-muted-foreground'}`}>
          <input type="radio" name={`${id}-style`} value={item.id} checked={style === item.id} onChange={() => setStyle(item.id)} className="sr-only" />
          <span aria-hidden="true" data-style={item.id} data-theme={resolvedTheme} className="block bg-background p-2">
            <span className="hero-pattern flex h-14 items-center justify-between rounded-lg bg-primary px-3 text-primary-foreground">
              <span lang="zh-CN" className="sc-text text-2xl font-bold">字</span>
              <span className="size-4 rounded-full bg-accent" />
            </span>
          </span>
          <span className={`flex min-h-11 items-center px-3 text-sm ${style === item.id ? 'bg-secondary font-bold' : 'font-medium'}`}>{t(item.label)}</span>
        </label>)}
      </div>
    </fieldset>
    <fieldset>
      <legend className="mb-2 font-medium">{t('Яркость')}</legend>
      <div className="flex flex-wrap gap-2">
        {themes.map(item => <label key={item.id}
          className={`flex min-h-11 cursor-pointer items-center rounded-xl border px-3 text-sm ${focus} ${theme === item.id ? 'border-primary bg-primary font-bold text-primary-foreground' : 'border-border font-medium hover:bg-secondary'}`}>
          <input type="radio" name={`${id}-theme`} value={item.id} checked={theme === item.id} onChange={() => setTheme(item.id)} className="sr-only" />
          {t(item.label)}
        </label>)}
      </div>
    </fieldset>
    <p className="text-sm text-muted-foreground">{t('Оформление применяется сразу и запоминается в этом браузере.')}</p>
  </div>;
}
