import { Flame } from "lucide-react"
import type { LearningStats } from "../api/stats"
import { useLanguage } from "../i18n/LanguageProvider"

// The streak on the home page: what it is now and whether one missed day is safe.
export default function StreakNote({ stats }: { stats: LearningStats }) {
  const { t } = useLanguage()
  return (
    <div className="space-y-1 border-t border-border pt-3">
      <p className="flex items-center gap-2 text-lg font-bold text-dark-green">
        <Flame aria-hidden="true" className={stats.activeToday ? "text-primary" : "text-muted-foreground"} />
        {t("Дней в серии")}: <span className="tabular-nums">{stats.streak}</span>
      </p>
      <p className="text-sm text-muted-foreground">
        {t(stats.activeToday
          ? "Сегодня занятие засчитано."
          : stats.streak ? "Позанимайтесь сегодня, чтобы продолжить серию." : "Любое короткое занятие начнёт новую серию.")}
        {stats.streak > 0 && ` ${t(stats.spareDay ? "Один день можно пропустить: серия сохранится." : "Запасной день уже использован: следующий пропуск начнёт серию заново.")}`}
      </p>
    </div>
  )
}
