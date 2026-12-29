import { ChevronDown, Search, Sparkles } from 'lucide-react';
import { forwardRef, useEffect, useRef, useState, type FormEvent } from 'react';
import { useLanguage } from '../i18n/LanguageProvider';
import AccessibilityLink from './AccessibilityLink';
import ReadAloud from './ReadAloud';
import AppearanceMenu from './AppearanceMenu';
import { useCourse } from '../app/course';
import type { Account } from '../api/auth';
import type { CardProfile } from '../api/levelCard';
import CardAvatar from './CardAvatar';
import CourseSwitch from './CourseSwitch';
import type { Screen } from '../app/routes';

type Page = 'dashboard' | 'catalog' | 'reviews' | 'dictionary';

const pages: { screen: Page; label: string }[] = [
  { screen: 'dashboard', label: 'Главная' },
  { screen: 'catalog', label: 'Курсы' },
  { screen: 'reviews', label: 'Повторение' },
  { screen: 'dictionary', label: 'Словарь' },
];

// Header from the ПР6 "Navigation / Header" component: 4 links + search on desktop (≥1200),
// 2 links + "More" on tablet (768–1199), logo on phones. Below 1024 search is an icon that opens the course list.
const AppHeader = forwardRef<HTMLElement, {
  name: string;
  avatar: CardProfile | null;
  current: Screen | 'not-found';
  aiOpen: boolean;
  onNavigate: (screen: Screen) => void;
  onOpenAi: () => void;
  onSwitched: (account: Account) => void;
}>(function AppHeader({ name, avatar, current, aiOpen, onNavigate, onOpenAi, onSwitched }, ref) {
  const { t } = useLanguage();
  const course = useCourse();
  const [query, setQuery] = useState('');
  const isActive = (screen: Page) => current === screen || (screen === 'catalog' && (current === 'lesson' || current === 'intro'));
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() ?? '').join('') || 'Z';

  function search(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    window.location.hash = q ? `/courses?q=${encodeURIComponent(q)}` : '/courses';
  }

  const link = (page: (typeof pages)[number], extra = '') => (
    <button key={page.screen} type="button" aria-current={isActive(page.screen) ? 'page' : undefined}
      onClick={() => onNavigate(page.screen)}
      className={`min-h-11 shrink-0 rounded-xl px-2.5 text-base desktop:px-3 transition-colors ${isActive(page.screen) ? 'bg-secondary font-bold text-dark-green' : 'font-medium text-foreground hover:bg-secondary'} ${extra}`}>
      {t(page.label)}
    </button>
  );

  return (
    <header ref={ref} className="app-header sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-md">
      <div className="page-container flex h-16 items-center gap-3 tablet:h-[72px] desktop:gap-6">
        <button type="button" className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg" onClick={() => onNavigate('dashboard')}>
          <span aria-hidden="true" lang={course.lang} className="sc-text flex size-9 items-center justify-center rounded-lg bg-primary text-xl font-bold text-primary-foreground">{course.glyph}</span>
          <span className="text-xl font-bold tracking-tight text-dark-green max-[26rem]:hidden tablet:max-[56rem]:hidden">ZhPath</span><span className="sr-only">{t('Главная')}</span>
        </button>

        <nav aria-label={t('Основная навигация')} className="hidden items-center gap-1 tablet:flex">
          <div className="hidden items-center gap-1 desktop:flex">{pages.map(page => link(page))}</div>
          <div className="flex items-center gap-1 desktop:hidden">
            {link(pages[1])}
            {link(pages[2])}
            <MoreMenu items={[pages[0], pages[3]]} isActive={isActive} onNavigate={onNavigate} />
          </div>
        </nav>

        <form role="search" onSubmit={search} className="header-search ml-auto hidden min-w-0 flex-1 lg:flex desktop:max-w-xl">
          <label className="search-field flex min-h-11 w-full min-w-0 items-center gap-2 rounded-xl border border-border bg-background px-3 focus-within:border-primary">
            <Search size={20} aria-hidden="true" className="shrink-0 text-muted-foreground" />
            <span className="sr-only">{t('Поиск уроков')}</span>
            <input type="search" value={query} maxLength={200} onChange={event => setQuery(event.target.value)}
              placeholder={t('Поиск уроков')} className="min-w-0 flex-1 bg-transparent py-2 outline-none placeholder:text-muted-foreground" />
          </label>
        </form>

        <div className="header-tools flex shrink-0 items-center gap-1 tablet:gap-2">
          <CourseSwitch onSwitched={onSwitched} />
          <button type="button" aria-label={t('Поиск уроков')} onClick={() => { window.location.hash = '/courses?focus=search'; }}
            className="header-search flex size-11 items-center justify-center rounded-full text-foreground hover:bg-secondary lg:hidden">
            <Search size={24} aria-hidden="true" />
          </button>
          <AccessibilityLink icon current={current === 'accessibility'} />
          <AppearanceMenu />
          <button type="button" aria-label={t('Открыть ИИ-помощника')} title={t('Открыть ИИ-помощника')} aria-haspopup="dialog" aria-expanded={aiOpen} onClick={onOpenAi}
            className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground transition-colors hover:bg-accent/85">
            <Sparkles size={22} aria-hidden="true" />
          </button>
          <button type="button" aria-label={t('Профиль')} title={t('Профиль')} aria-current={current === 'profile' ? 'page' : undefined} onClick={() => onNavigate('profile')}
            className={`hidden size-11 items-center justify-center rounded-full text-sm font-bold text-dark-green tablet:flex ${current === 'profile' ? 'bg-primary text-primary-foreground' : 'bg-secondary hover:bg-border'}`}>
            {avatar ? <CardAvatar profile={avatar} className={`text-2xl ${current === 'profile' ? 'size-9' : 'size-11'}`} /> : initials}
          </button>
        </div>
      </div>
      <ReadAloud />
    </header>
  );
});

export default AppHeader;

function MoreMenu({ items, isActive, onNavigate }: {
  items: { screen: Page; label: string }[];
  isActive: (screen: Page) => boolean;
  onNavigate: (screen: Screen) => void;
}) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [open]);
  const active = items.some(item => isActive(item.screen));
  return (
    <div ref={root} className="relative">
      <button type="button" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(value => !value)}
        className={`flex min-h-11 items-center gap-1 rounded-xl px-2.5 text-base transition-colors hover:bg-secondary ${active ? 'bg-secondary font-bold text-dark-green' : 'font-medium'}`}>
        {t('Ещё')}<ChevronDown size={18} aria-hidden="true" />
      </button>
      {open && (
        <ul className="absolute left-0 top-full z-50 mt-2 min-w-48 rounded-xl border border-border bg-card p-1 shadow-lg">
          {items.map(item => (
            <li key={item.screen}>
              <button type="button" aria-current={isActive(item.screen) ? 'page' : undefined}
                onClick={() => { setOpen(false); onNavigate(item.screen); }}
                className={`flex min-h-11 w-full items-center rounded-lg px-3 text-left hover:bg-secondary ${isActive(item.screen) ? 'font-bold text-dark-green' : ''}`}>
                {t(item.label)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
