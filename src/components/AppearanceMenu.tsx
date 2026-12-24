import { Palette } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageProvider';
import AccessibilityLink from './AccessibilityLink';
import AppearancePicker from './AppearancePicker';

/** Header button with the style picker, so the look can be changed from any screen. */
export default function AppearanceMenu() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  return <div ref={root} className="tablet:relative">
    <button ref={button} type="button" aria-label={t('Оформление')} title={t('Оформление')} aria-expanded={open} onClick={() => setOpen(value => !value)}
      className={`flex size-11 items-center justify-center rounded-full text-foreground hover:bg-secondary ${open ? 'bg-secondary' : ''}`}>
      <Palette size={22} aria-hidden="true" />
    </button>
    {open && <div role="group" aria-label={t('Оформление')}
      className="absolute inset-x-4 top-full z-50 mt-2 max-h-[calc(100dvh-var(--app-header-height,0px)-var(--mobile-nav-height,0px)-1rem)] overflow-y-auto rounded-2xl border border-border bg-card p-4 shadow-lg tablet:left-auto tablet:right-0 tablet:w-96">
      <div className="mb-4" onClick={() => setOpen(false)}><AccessibilityLink /></div>
      <AppearancePicker compact />
    </div>}
  </div>;
}
