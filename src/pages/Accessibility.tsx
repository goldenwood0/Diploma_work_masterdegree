import AccessibilityPicker from '../components/AccessibilityPicker';
import { TextSettings } from '../components/AppearancePicker';
import { useLanguage } from '../i18n/LanguageProvider';

/** Open to everyone, also before signing in: the modes may be needed to sign in at all. */
export default function Accessibility() {
  const { t } = useLanguage();
  return <div className="mx-auto max-w-3xl space-y-6">
    <header className="space-y-2">
      <h1 className="text-3xl font-bold text-dark-green">{t('Специальные возможности')}</h1>
      <p className="text-lg">{t('Включите то, что вам удобно. Можно включить несколько режимов сразу.')}</p>
    </header>
    <section aria-labelledby="modes-title" className="space-y-4 rounded-2xl border border-border bg-card p-5 tablet:p-6">
      <h2 id="modes-title" className="text-xl font-bold">{t('Режимы')}</h2>
      <AccessibilityPicker />
    </section>
    <section aria-labelledby="text-title" className="space-y-5 rounded-2xl border border-border bg-card p-5 tablet:p-6">
      <h2 id="text-title" className="text-xl font-bold">{t('Текст')}</h2>
      <TextSettings />
    </section>
    <section aria-labelledby="keyboard-title" className="space-y-3 rounded-2xl border border-border bg-card p-5 tablet:p-6">
      <h2 id="keyboard-title" className="text-xl font-bold">{t('Клавиатура и экранный диктор')}</h2>
      <p>{t('Сайт рассчитан на работу без мыши и с программами экранного доступа, например NVDA, VoiceOver и TalkBack. Включать для этого ничего не нужно.')}</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>{t('Tab — следующая кнопка или ссылка, Shift + Tab — предыдущая.')}</li>
        <li>{t('Enter или пробел — нажать.')}</li>
        <li>{t('Первая кнопка на каждой странице ведёт сразу к содержанию.')}</li>
        <li>{t('В карточках: пробел — показать ответ, цифры — оценить.')}</li>
      </ul>
      <p>{t('Письмо по чертам требует мыши, пальца или стилуса. Его можно пропустить: на прохождение урока оно не влияет.')}</p>
    </section>
    <p className="text-muted-foreground">{t('Настройки применяются сразу и запоминаются в этом браузере.')}</p>
  </div>;
}
