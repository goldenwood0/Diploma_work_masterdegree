import { z } from "zod"
import { request } from "./client"

const count = z.number().int().nonnegative()
const accuracy = z.object({ key: z.string(), correct: count, total: count }).refine(row => row.correct <= row.total)
const statsSchema = z.object({
  timezone: z.string(),
  serverNow: z.iso.datetime(),
  since: z.iso.datetime(),
  streak: count,
  activeToday: z.boolean(),
  // One missed day can still be forgiven.
  spareDay: z.boolean(),
  week: z
    .array(z.object({ date: z.iso.date(), active: z.boolean(), spared: z.boolean() }))
    .length(7),
  assessedQuestions: count,
  topicAccuracy: z.array(accuracy),
  skillAccuracy: z.array(accuracy),
  unclassifiedTopics: count,
  unclassifiedSkills: count,
  studyTime: z.object({ todayMs: count, weekMs: count, totalMs: count }),
  points: z.object({ xp: count, level: z.number().int().positive(), levelXp: count, nextLevelXp: z.number().int().positive() }),
  mistakeLessonIds: z.array(z.string()),
  weakAreas: z.array(
    z
      .object({
        kind: z.enum(["choice", "match", "order", "gap", "input", "dictation"]),
        total: z.number().int().positive(),
        incorrect: z.number().int().positive(),
      })
      .refine((area) => area.incorrect <= area.total),
  ),
})
export type LearningStats = z.infer<typeof statsSchema>
// Counts today as a study day after practice that stores no answers.
export async function recordPractice() {
  await request("/learning/practice", { method: "POST" })
}
export async function getStats(signal: AbortSignal) {
  return statsSchema.parse(await request("/learning/stats", { signal }))
}
