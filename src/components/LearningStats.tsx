import { Flame, CheckCircle2, Circle, Shield } from "lucide-react"
import { type LearningStats as Stats } from "../api/stats"
import { useLanguage } from "../i18n/LanguageProvider"
import AccuracyStats from "./AccuracyStats"

const kindNames = {
  choice: "Выбор ответа",
  match: "Сопоставление пар",
  order: "Порядок слов",
  gap: "Заполнение пропуска",
  input: "Свободный ввод",
  dictation: "Диктант",
}

export default function LearningStats({ data }: { data: Stats }) {
  const { t, language } = useLanguage()
  const duration = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    return `${Math.floor(seconds / 3600)}:${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`
  }
  const dateLabel = (date: string) =>
    new Intl.DateTimeFormat(language, {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`))
  return (
    <div className="space-y-6">
      <AccuracyStats data={data} />
      <section className="bg-card border border-border rounded-2xl p-6 space-y-4" aria-labelledby="study-time-title">
        <h2 id="study-time-title" className="text-xl font-semibold">{t("Время занятий")}</h2>
        <dl className="grid sm:grid-cols-3 gap-4">
          <div><dt>{t("Сегодня")}</dt><dd className="text-2xl font-semibold tabular-nums">{duration(data.studyTime.todayMs)}</dd></div>
          <div><dt>{t("За семь дней")}</dt><dd className="text-2xl font-semibold tabular-nums">{duration(data.studyTime.weekMs)}</dd></div>
          <div><dt>{t("За всё время")}</dt><dd className="text-2xl font-semibold tabular-nums">{duration(data.studyTime.totalMs)}</dd></div>
        </dl>
        <p className="text-sm text-muted-foreground">{t("Часы:минуты:секунды. Учитываются уроки, словарь и повторения в активной вкладке; после минуты без действий — пауза.")}</p>
        <p className="text-sm text-muted-foreground">{t("Учёт начат с подключения таймера. Ранние занятия не восстановлены; при потере связи часть времени может не сохраниться.")}</p>
      </section>
      <section
        className="bg-card border border-border rounded-2xl p-6 space-y-4"
        aria-labelledby="study-streak-title"
      >
        <h2
          id="study-streak-title"
          className="text-xl font-semibold flex items-center gap-2"
        >
          <Flame aria-hidden="true" className="text-primary" />
          {t("Серия учебных дней")}
        </h2>
        <p>
          {t("Дней в серии")}: <strong className="text-3xl">{data.streak}</strong>
        </p>
        <p>
          {t(
            data.activeToday
              ? "Сегодня занятие засчитано."
              : "Пройдите блок, отправьте тест или повторите карточку сегодня.",
          )}
        </p>
        <ul className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {data.week.map((day) => (
            <li
              key={day.date}
              className="rounded-xl bg-secondary p-2 text-center text-sm"
            >
              {day.active ? (
                <CheckCircle2
                  aria-hidden="true"
                  className="mx-auto mb-2 text-primary"
                />
              ) : day.spared ? (
                <Shield
                  aria-hidden="true"
                  className="mx-auto mb-2 text-primary"
                />
              ) : (
                <Circle
                  aria-hidden="true"
                  className="mx-auto mb-2 text-muted-foreground"
                />
              )}
              <time dateTime={day.date}>{dateLabel(day.date)}</time>
              <span className="sr-only">
                {" "}
                · {t(day.active ? "Было занятие" : day.spared ? "Пропуск, серия сохранена" : "Без занятия")}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          {t("Один пропуск за семь дней не обнуляет серию: такой день отмечен щитом и в счёт не входит. Два пропуска подряд начинают серию заново.")}
        </p>
        <p className="text-sm text-muted-foreground">
          {t(
            "Ранние занятия могут учитываться не полностью: раньше сохранялось только последнее прохождение блока.",
          )}
        </p>
      </section>
      <section
        className="bg-card border border-border rounded-2xl p-6 space-y-4"
        aria-labelledby="weak-areas-title"
      >
        <h2 id="weak-areas-title" className="text-xl font-semibold">
          {t("Трудности по типам заданий")}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t(
            "Последняя попытка каждого актуального опубликованного теста за 30 дней. Пересдача заменяет прежний результат.",
          )}
        </p>
        {!data.assessedQuestions ? (
          <p>{t("Пока недостаточно данных. Пройдите тест урока.")}</p>
        ) : (
          <>
            <p>
              {t("Учтено ответов")}: {data.assessedQuestions}
            </p>
            {data.weakAreas.length === 0 ? (
              <p>{t("В учтённых попытках ошибок нет.")}</p>
            ) : (
              <ul className="space-y-3">
                {data.weakAreas.map((area) => (
                  <li
                    key={area.kind}
                    className="flex flex-wrap justify-between gap-2 border-b border-border pb-3"
                  >
                    <span className="font-medium">
                      {t(kindNames[area.kind])}
                    </span>
                    <span>
                      {t("Ошибок")}: {area.incorrect} / {area.total} (
                      {Math.round((area.incorrect / area.total) * 100)}%)
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-sm text-muted-foreground">
              {t(
                "Повторите задания с ошибками в уроке. Это ориентир для практики, а не оценка уровня языка.",
              )}
            </p>
          </>
        )}
      </section>
    </div>
  )
}
