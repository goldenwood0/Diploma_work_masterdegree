import { test } from "node:test"
import assert from "node:assert/strict"
import { activitySummary, localDay, exerciseSummary, accuracySummary } from "./analytics.js"
import * as analytics from "./analytics.js"

test("streak handles duplicates, yesterday grace, gaps, future dates and year boundaries", () => {
  assert.equal(activitySummary([], "2026-01-01").streak, 0)
  const days = ["2025-12-30", "2025-12-31", "2025-12-31", "2026-01-02"]
  assert.equal(activitySummary(days, "2026-01-01").streak, 2)
  assert.equal(activitySummary(days, "2026-01-04").streak, 0)
  const summary = activitySummary([...days, "2026-01-01"], "2026-01-01")
  assert.equal(summary.streak, 3)
  assert.equal(summary.activeToday, true)
  assert.equal(summary.week.length, 7)
  assert.equal(summary.week.at(-1)?.date, "2026-01-01")
})

test("one missed day in seven keeps the streak without adding to it", () => {
  const on = (...numbers: number[]) => numbers.map((day) => `2026-03-${String(day).padStart(2, "0")}`)
  const at = (days: string[], day: number) => activitySummary(days, on(day)[0])
  // Yesterday was missed: the streak waits for today and the spare day is used.
  const waiting = at(on(1, 2, 3), 5)
  assert.equal(waiting.streak, 3); assert.equal(waiting.activeToday, false); assert.equal(waiting.spareDay, false)
  assert.deepEqual(waiting.week.filter((day) => day.spared).map((day) => day.date), on(4))
  assert.equal(at(on(1, 2, 3), 4).spareDay, true)
  // Two missed days in a row end it.
  assert.equal(at(on(1, 2, 3), 6).streak, 0); assert.equal(at(on(1, 2, 3, 6), 6).streak, 1)
  assert.equal(at(on(1, 2, 3, 5), 5).streak, 4)
  // A second miss is forgiven only seven days after the first one.
  assert.equal(at(on(1, 2, 3, 5, 6, 7, 8, 9, 11), 11).streak, 1)
  assert.equal(at(on(1, 2, 3, 5, 6, 7, 8, 9, 10, 12), 12).streak, 10)
  assert.equal(at(on(1, 2, 3, 5, 6, 7, 8, 9), 9).spareDay, false)
  assert.equal(at(on(1, 2, 3, 5, 6, 7, 8, 9, 10), 10).spareDay, true)
  assert.equal(activitySummary([], "2026-03-01").spareDay, false)
})

test("local study dates respect midnight, leap days and both DST transitions", () => {
  assert.equal(
    localDay(new Date("2026-09-14T19:01:00Z"), "Asia/Qyzylorda"),
    "2026-09-15",
  )
  assert.equal(localDay(new Date("2026-09-14T19:01:00Z"), "UTC"), "2026-09-14")
  const days = [
    "2026-03-07T17:00:00Z",
    "2026-03-08T16:00:00Z",
    "2026-03-09T16:00:00Z",
  ].map((date) => localDay(new Date(date), "America/New_York"))
  assert.equal(activitySummary(days, "2026-03-09").streak, 3)
  const fall = ["2026-11-01T05:30:00Z", "2026-11-01T06:30:00Z"].map((date) =>
    localDay(new Date(date), "America/New_York"),
  )
  assert.equal(activitySummary(fall, "2026-11-01").streak, 1)
  assert.equal(
    activitySummary(["2024-02-28", "2024-02-29", "2024-03-01"], "2024-03-01")
      .streak,
    3,
  )
})

test("exercise statistics distinguish no data, no errors and ordered error rates", () => {
  assert.deepEqual(exerciseSummary([]), { assessedQuestions: 0, weakAreas: [] })
  const item = (kind: string, correct: boolean) => ({
    question: { kind },
    correct,
  })
  assert.deepEqual(exerciseSummary([{ items: [item("choice", true)] }]), {
    assessedQuestions: 1,
    weakAreas: [],
  })
  const summary = exerciseSummary([
    {
      items: [
        item("choice", false),
        item("choice", true),
        item("dictation", false),
      ],
    },
    { invalid: true },
  ])
  assert.equal(summary.assessedQuestions, 3)
  assert.deepEqual(
    summary.weakAreas.map((area) => area.kind),
    ["dictation", "choice"],
  )
})

test('accuracy keeps unclassified answers separate and never infers skills from exercise types', () => {
  const empty = accuracySummary([]);
  assert.ok(empty.topicAccuracy.every(row => row.total === 0));
  assert.ok(empty.skillAccuracy.every(row => row.total === 0));
  const summary = accuracySummary([{ items: [
    { question: { kind: 'dictation' }, correct: false },
    { question: { topic: 'greetings', skill: 'vocabulary' }, correct: true },
    { question: { topic: 'greetings', skill: 'listening' }, correct: false },
    { question: { topic: 'unknown', skill: 'writing' }, correct: true },
  ] }]);
  assert.deepEqual(summary.topicAccuracy[0], { key: 'greetings', correct: 1, total: 2 });
  assert.deepEqual(summary.skillAccuracy.find(row => row.key === 'listening'), { key: 'listening', correct: 0, total: 1 });
  assert.equal(summary.unclassifiedTopics, 2); assert.equal(summary.unclassifiedSkills, 1);
});

test("xp counts the best attempt per quiz, a pass bonus once and reviews; levels every 100", () => {
  const { xpSummary } = analytics
  assert.deepEqual(xpSummary([], 0), { xp: 0, level: 1, levelXp: 0, nextLevelXp: 100 })
  // 6/6 passed (60 + 20) + 1/2 failed (10) + 15 reviews = 105 -> level 2, 5 XP into it.
  assert.deepEqual(xpSummary([{ best: 6, passed: true }, { best: 1, passed: false }], 15), { xp: 105, level: 2, levelXp: 5, nextLevelXp: 100 })
  assert.equal(xpSummary([{ best: -3, passed: false }], -1).xp, 0)
})
