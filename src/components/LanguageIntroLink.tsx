import { ArrowRight, Compass } from 'lucide-react';
import { useCourse, type CourseLanguage } from '../app/course';
import { useLanguage } from '../i18n/LanguageProvider';

const texts: Record<CourseLanguage, [title: string, text: string]> = {
  zh: ['Введение в китайский язык', 'Зачем его учить, четыре тона и краткая история.'],
  ja: ['Введение в японский язык', 'Зачем его учить, три вида письма и краткая история.'],
  ko: ['Введение в корейский язык', 'Зачем его учить, азбука хангыль и краткая история.'],
};

export default function LanguageIntroLink() {
  const { t } = useLanguage();
  const { language } = useCourse();
  return <a href="#/intro" className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 hover:border-primary">
    <Compass className="shrink-0 text-primary" aria-hidden="true" />
    <span className="min-w-0 flex-1">
      <span className="block text-lg font-bold text-dark-green">{t(texts[language][0])}</span>
      <span className="block text-muted-foreground">{t(texts[language][1])}</span>
    </span>
    <ArrowRight size={20} className="shrink-0 text-primary" aria-hidden="true" />
  </a>;
}
