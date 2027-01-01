import { z } from "zod"

export const topics = ["greetings", "introductions", "courtesy", "numbers", "countries", "age", "family", "dates", "food", "shopping", "places", "time", "study", "hobbies", "weather", "transport", "home", "people", "health"] as const
export const skills = ["vocabulary", "grammar", "reading", "listening", "writing"] as const

export function accuracySummary(results: unknown[]) {
  const topicAccuracy = topics.map(key => ({ key, correct: 0, total: 0 }))
  const skillAccuracy = skills.map(key => ({ key, correct: 0, total: 0 }))
  let unclassifiedTopics = 0, unclassifiedSkills = 0
  const schema = z.object({ items: z.array(z.object({ correct: z.boolean(), question: z.object({ topic: z.unknown().optional(), skill: z.unknown().optional() }) })) })
  for (const value of results) {
    const parsed = schema.safeParse(value)
    if (!parsed.success) continue
    for (const item of parsed.data.items) {
      const topic = topicAccuracy.find(row => row.key === item.question.topic)
      const skill = skillAccuracy.find(row => row.key === item.question.skill)
      if (topic) { topic.total++; if (item.correct) topic.correct++ }
      else unclassifiedTopics++
      if (skill) { skill.total++; if (item.correct) skill.correct++ }
      else unclassifiedSkills++
    }
  }
  return { topicAccuracy, skillAccuracy, unclassifiedTopics, unclassifiedSkills }
}

export const exerciseKinds = [
  "choice",
  "match",
  "order",
  "gap",
  "input",
  "dictation",
] as const
const resultSchema = z.object({
  items: z.array(
    z.object({
      question: z.object({ kind: z.enum(exerciseKinds) }),
      correct: z.boolean(),
    }),
  ),
})

export function localDay(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date)
  const value = (type: string) =>
    parts.find((part) => part.type === type)!.value
  return `${value("year")}-${value("month")}-${value("day")}`
}

// Arithmetic on calendar labels, not elapsed 24-hour periods in a DST timezone.
export function shiftDay(day: string, offset: number) {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + offset)
  return date.toISOString().slice(0, 10)
}

// A missed day is forgiven when the day before it was studied and no other miss was forgiven less than this many days ago.
export const spareDayEvery = 7

// Days are read from the oldest to the newest, so a forgiven day never changes its status later.
// A forgiven day keeps the streak but does not add to it.
export function activitySummary(days: string[], today: string) {
  const sorted = [...new Set(days.filter((day) => day <= today))].sort()
  const active = new Set(sorted)
  const spared = new Set<string>()
  let lastSpared = ""
  let streak = 0
  let previous = ""
  const canSpare = (day: string) => !lastSpared || shiftDay(lastSpared, spareDayEvery) <= day
  // Moves to `day`; returns whether the streak is still alive there.
  const reach = (day: string) => {
    if (!previous) return false
    const missed = shiftDay(previous, 1)
    if (day <= missed) return true
    if (day !== shiftDay(missed, 1) || !canSpare(missed)) return false
    lastSpared = missed
    spared.add(missed)
    return true
  }
  for (const day of sorted) {
    streak = reach(day) ? streak + 1 : 1
    previous = day
  }
  // Today is not missed until it ends.
  if (!reach(today)) streak = 0
  const activeToday = active.has(today)
  return {
    streak,
    activeToday,
    spareDay: streak > 0 && canSpare(activeToday ? shiftDay(today, 1) : today),
    week: Array.from({ length: 7 }, (_, i) => {
      const date = shiftDay(today, i - 6)
      return { date, active: active.has(date), spared: spared.has(date) }
    }),
  }
}

export function exerciseSummary(results: unknown[]) {
  const totals = new Map(
    exerciseKinds.map((kind) => [kind, { kind, total: 0, incorrect: 0 }]),
  )
  for (const result of results) {
    const parsed = resultSchema.safeParse(result)
    if (!parsed.success) continue
    for (const item of parsed.data.items) {
      const entry = totals.get(item.question.kind)!
      entry.total++
      if (!item.correct) entry.incorrect++
    }
  }
  const assessedQuestions = [...totals.values()].reduce(
    (sum, entry) => sum + entry.total,
    0,
  )
  const weakAreas = [...totals.values()]
    .filter((entry) => entry.incorrect > 0)
    .sort(
      (a, b) =>
        b.incorrect / b.total - a.incorrect / a.total ||
        b.incorrect - a.incorrect ||
        a.kind.localeCompare(b.kind),
    )
  return { assessedQuestions, weakAreas }
}

// Points (XP): best score per quiz × 10, +20 once a quiz is passed, +1 per remembered card ("again" gives none).
// Retakes cannot farm points: only the best attempt of each quiz counts. Level every 100 XP.
export const xpRules = { perCorrect: 10, perPassedQuiz: 20, perReview: 1, perLevel: 100 } as const
export function xpSummary(quizzes: Array<{ best: number; passed: boolean }>, reviews: number) {
  const xp = quizzes.reduce((sum, q) => sum + Math.max(0, q.best) * xpRules.perCorrect + (q.passed ? xpRules.perPassedQuiz : 0), 0)
    + Math.max(0, reviews) * xpRules.perReview
  const level = Math.floor(xp / xpRules.perLevel) + 1
  return { xp, level, levelXp: xp % xpRules.perLevel, nextLevelXp: xpRules.perLevel }
}
