import HangulTable from '../components/HangulTable';
import { useLanguage } from '../i18n/LanguageProvider';

export default function Hangul() {
  const { t } = useLanguage();
  return <section className="mx-auto max-w-3xl space-y-6">
    <h1 className="text-3xl font-bold text-dark-green">{t('Таблица хангыля')}</h1>
    <HangulTable />
    <a href="#/courses" className="inline-flex min-h-11 items-center font-bold text-primary underline">{t('Курсы')}</a>
  </section>;
}
