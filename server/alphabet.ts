import type { Prisma } from '@prisma/client';

// A beginner first learns to read: lessons with words (level 1 and above) stay closed until the tests on the letters
// (level 0) are passed. The tests themselves are always open, so a learner who already reads takes them at once.
// A test that is not published yet closes nothing.
export const alphabetTests = ['zh-pinyin-test', 'ja-hiragana-test', 'ja-katakana-test', 'ko-hangul-test'];
export const isAlphabetTest = (slug: string) => alphabetTests.includes(slug);

type Db = Pick<Prisma.TransactionClient, 'lesson' | 'lessonProgress'>;
type Level = { number: number; curriculumId: string };

/** True while the words of the course are closed for this learner. */
export async function wordsClosed(db: Db, userId: string, level: Level) {
  if (level.number === 0) return false;
  const tests = await db.lesson.findMany({ where: { slug: { in: alphabetTests }, published: true, blocks: { some: {} }, unit: { level: { curriculumId: level.curriculumId } } }, select: { id: true } });
  if (!tests.length) return false;
  const passed = await db.lessonProgress.count({ where: { userId, lessonId: { in: tests.map(test => test.id) }, completedAt: { not: null } } });
  if (passed === tests.length) return false;
  // Whoever started the words before this rule keeps them open.
  return !await db.lessonProgress.findFirst({ where: { userId, lesson: { unit: { level: { curriculumId: level.curriculumId, number: { gt: 0 } } } } }, select: { lessonId: true } });
}

type CatalogLesson = { id: string; slug: string; title: Prisma.JsonValue };
type CatalogLevel = { number: number; units: Array<{ lessons: CatalogLesson[] }> };
/** The same rule for a loaded course: tests still to pass, or none when the words are open. */
export function testsToPass(levels: CatalogLevel[], progress: Map<string, { completedAt: Date | null }>) {
  const lessons = (list: CatalogLevel[]) => list.flatMap(level => level.units.flatMap(unit => unit.lessons));
  if (lessons(levels.filter(level => level.number > 0)).some(lesson => progress.has(lesson.id))) return [];
  return lessons(levels.filter(level => level.number === 0)).filter(lesson => isAlphabetTest(lesson.slug) && !progress.get(lesson.id)?.completedAt);
}
