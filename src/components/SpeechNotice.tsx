import { useLanguage } from "../i18n/LanguageProvider"

export default function SpeechNotice() {
  const { t } = useLanguage()
  return (
    <p className="text-sm text-muted-foreground">
      {t(
        "Речь распознаёт браузер: звук может уходить на серверы его разработчика (Google или Apple). ZhPath запись не получает и не хранит. Оценка примерная: распознавание может исправить небольшую ошибку в тоне.",
      )}
    </p>
  )
}
