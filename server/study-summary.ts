import { Prisma } from '@prisma/client';
import type { Database } from './database.js';

// Queries behind the streak and the points, shared by the statistics page and the level cards.
export function studyDays(db: Database, userId: string, timezone: string, now: Date) {
  const canonical = new Intl.DateTimeFormat('en', { timeZone: timezone }).resolvedOptions().timeZone;
  // Intl accepts numeric offsets; use an interval to avoid PostgreSQL's
  // opposite POSIX sign convention for textual timezone offsets.
  const offset = /^([+-])(\d{2}):(\d{2})$/.exec(canonical);
  const zone = offset
    ? Prisma.sql`(${(Number(offset[2]) * 60 + Number(offset[3])) * (offset[1] === '-' ? -1 : 1)} * INTERVAL '1 minute')`
    : Prisma.sql`${canonical}::text`;
  return db.$queryRaw<Array<{ day: string }>>`
    SELECT DISTINCT to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE (${zone}), 'YYYY-MM-DD') AS day
    FROM (
      SELECT "createdAt" FROM "StudyActivity" WHERE "userId" = ${userId} AND "createdAt" <= ${now}
      UNION ALL
      SELECT "createdAt" FROM "QuizAttempt" WHERE "userId" = ${userId} AND "createdAt" <= ${now}
      UNION ALL
      SELECT "createdAt" FROM "ReviewEvent" WHERE "userId" = ${userId} AND "createdAt" <= ${now}
    ) AS activity`;
}

// Points: best attempt of each quiz on any version, plus whether it was ever passed.
export function quizBest(db: Database, userId: string) {
  return db.$queryRaw<Array<{ best: number; passed: boolean }>>`
    SELECT MAX(score)::int AS best, BOOL_OR(passed) AS passed FROM "QuizAttempt" WHERE "userId" = ${userId} GROUP BY "quizId"`;
}
export function scoredReviews(db: Database, userId: string) {
  return db.reviewEvent.count({ where: { userId, rating: { not: 'again' } } });
}
