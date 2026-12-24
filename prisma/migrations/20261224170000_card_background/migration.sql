-- AlterTable
ALTER TABLE "LevelCard" ADD COLUMN     "background" TEXT NOT NULL DEFAULT 'classic',
ADD COLUMN     "photoCheckedAt" TIMESTAMP(3);
