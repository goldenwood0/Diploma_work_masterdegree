-- Two HSK word lists: the learner picks one. A unit without a program is taught in both.
-- Existing learners get the current exam (HSK 3.0): it shows every lesson they had, and their progress stays.
ALTER TABLE "UserSettings" ADD COLUMN "hskProgram" TEXT NOT NULL DEFAULT 'hsk3';
ALTER TABLE "CourseUnit" ADD COLUMN "program" TEXT;
