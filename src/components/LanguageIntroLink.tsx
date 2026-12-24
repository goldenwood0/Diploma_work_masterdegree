import { ArrowRight, Compass } from 'lucide-react';
import { useCourse } from '../app/course';
import { useLanguage } from '../i18n/LanguageProvider';

export default function LanguageIntroLink() {
  const { t } = useLanguage();
  const { language } = useCourse();
  return <a href="#/intro" className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 hover:border-primary">
    <Compass className="shrink-0 text-primary" aria-hidden="true" />
    <span className="min-w-0 flex-1">
      <span className="block text-lg font-bold text-dark-green">{t(language === 'zh' ? 'Введение в китайский язык' : 'Введение в японский язык')}</span>
      <span className="block text-muted-foreground">{t(language === 'zh' ? 'Зачем его учить, четыре тона и краткая история.' : 'Зачем его учить, три вида письма и краткая история.')}</span>
    </span>
    <ArrowRight size={20} className="shrink-0 text-primary" aria-hidden="true" />
  </a>;
}
