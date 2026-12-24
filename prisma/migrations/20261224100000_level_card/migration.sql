-- CreateTable
CREATE TABLE "LevelCard" (
    "userId" TEXT NOT NULL,
    "nickname" TEXT NOT NULL,
    "avatar" TEXT NOT NULL,
    "photo" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LevelCard_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "LevelCard" ADD CONSTRAINT "LevelCard_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
