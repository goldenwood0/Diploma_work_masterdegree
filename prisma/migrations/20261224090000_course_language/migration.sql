-- Second course language. Existing courses, cards and learners keep Chinese through the default.
ALTER TABLE "Curriculum" ADD COLUMN "language" TEXT NOT NULL DEFAULT 'zh';
ALTER TABLE "UserSettings" ADD COLUMN "learningLanguage" TEXT NOT NULL DEFAULT 'zh';
ALTER TABLE "ReviewCard" ADD COLUMN "language" TEXT NOT NULL DEFAULT 'zh';

DROP INDEX "ReviewCard_userId_dueAt_idx";
CREATE INDEX "ReviewCard_userId_language_dueAt_idx" ON "ReviewCard"("userId", "language", "dueAt");
