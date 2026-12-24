import { useCourse } from "../app/course"
import { useLanguage } from "../i18n/LanguageProvider"

export default function SpeechNotice() {
  const { t } = useLanguage()
  const course = useCourse()
  return (
    <p className="text-sm text-muted-foreground">
      {t(
        course.language === "ja"
          ? "Речь распознаёт браузер: звук может уходить на серверы его разработчика (Google или Apple). ZhPath запись не получает и не хранит. Оценка примерная: распознавание может не заметить небольшую ошибку."
          : "Речь распознаёт браузер: звук может уходить на серверы его разработчика (Google или Apple). ZhPath запись не получает и не хранит. Оценка примерная: распознавание может исправить небольшую ошибку в тоне.",
      )}
    </p>
  )
}
