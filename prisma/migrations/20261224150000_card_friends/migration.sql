-- AlterTable
ALTER TABLE "LevelCard" ADD COLUMN "shareToken" TEXT;

-- CreateTable
CREATE TABLE "CardFriendship" (
    "id" TEXT NOT NULL,
    "firstId" TEXT NOT NULL,
    "secondId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CardFriendship_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LevelCard_shareToken_key" ON "LevelCard"("shareToken");

-- CreateIndex
CREATE INDEX "CardFriendship_secondId_idx" ON "CardFriendship"("secondId");

-- CreateIndex
CREATE UNIQUE INDEX "CardFriendship_firstId_secondId_key" ON "CardFriendship"("firstId", "secondId");

-- AddForeignKey
ALTER TABLE "CardFriendship" ADD CONSTRAINT "CardFriendship_firstId_fkey" FOREIGN KEY ("firstId") REFERENCES "LevelCard"("userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CardFriendship" ADD CONSTRAINT "CardFriendship_secondId_fkey" FOREIGN KEY ("secondId") REFERENCES "LevelCard"("userId") ON DELETE CASCADE ON UPDATE CASCADE;
