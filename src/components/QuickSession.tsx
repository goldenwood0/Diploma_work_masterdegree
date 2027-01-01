import { useEffect, useState } from "react"
import { BookOpen, MessageCircle, Puzzle, RefreshCw } from "lucide-react"
import { useLanguage } from "../i18n/LanguageProvider"
import { tutorStatus } from "../api/tutor"
import { shortSession } from "../app/studySession"

// Small alternatives to the main action: on a day without energy the learner picks any one of them.
export default function QuickSession({
  ready,
  totalCards,
  lesson,
  onTalk,
}: {
  ready: number
  totalCards: number
  lesson: { slug: string; title: string } | null
  onTalk: () => void
}) {
  const { t } = useLanguage()
  const [talk, setTalk] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    tutorStatus(controller.signal)
      .then((status) => { if (!controller.signal.aborted) setTalk(status.provider === "live") })
      .catch(() => {})
    return () => controller.abort()
  }, [])
  const options = [
    // The game offers four different words or more.
    totalCards >= 4 && { icon: Puzzle, title: t("Игра: найдите пары"), text: t("Соедините слова с их значением."), href: "#/reviews?start=game" },
    ready > 0 && { icon: RefreshCw, title: `${t("Карточки")}: ${Math.min(ready, shortSession)}`, text: t("Только часть очереди, остальное подождёт."), href: "#/reviews?start=short" },
    talk && { icon: MessageCircle, title: t("Разговор с помощником"), text: t("Три коротких ответа на изучаемом языке."), onClick: onTalk },
    lesson && { icon: BookOpen, title: t("Один шаг урока"), text: lesson.title, href: `#/lessons/${lesson.slug}` },
  ].filter((option) => !!option)
  // A single option would only repeat the main action above.
  if (options.length < 2) return null
  const tile = "flex h-full w-full items-start gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
  return (
    <section aria-labelledby="quick-title" className="space-y-4">
      <div>
        <h2 id="quick-title" className="text-2xl font-bold text-dark-green">{t("Занятие на 5 минут")}</h2>
        <p className="mt-1 text-muted-foreground">{t("Нет настроения на целый урок? Выберите что-нибудь одно — день засчитается в серию.")}</p>
      </div>
      <ul className={`grid gap-3 tablet:grid-cols-2 ${options.length > 2 ? "desktop:grid-cols-4" : ""}`}>
        {options.map(({ icon: Icon, title, text, href, onClick }) => {
          const content = <>
            <Icon aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
            <span className="min-w-0">
              <span className="block font-bold text-dark-green">{title}</span>
              <span className="block text-sm text-muted-foreground">{text}</span>
            </span>
          </>
          return <li key={title}>{href ? <a href={href} className={tile}>{content}</a> : <button type="button" onClick={onClick} className={tile}>{content}</button>}</li>
        })}
      </ul>
    </section>
  )
}
