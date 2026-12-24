import { Accessibility } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageProvider';

/** Way to the accessibility page: an icon in the header, a button with text everywhere else. */
export default function AccessibilityLink({ icon = false, current = false }: { icon?: boolean; current?: boolean }) {
  const { t } = useLanguage();
  const label = t('Специальные возможности');
  return <a href="#/accessibility" aria-label={icon ? label : undefined} title={icon ? label : undefined} aria-current={current ? 'page' : undefined}
    className={icon
      ? `hidden size-11 items-center justify-center rounded-full text-foreground hover:bg-secondary tablet:flex ${current ? 'bg-secondary' : ''}`
      : 'flex min-h-11 w-fit items-center gap-2 rounded-xl border border-border px-4 font-medium text-primary hover:bg-secondary'}>
    <Accessibility size={22} aria-hidden="true" />{!icon && label}
  </a>;
}
