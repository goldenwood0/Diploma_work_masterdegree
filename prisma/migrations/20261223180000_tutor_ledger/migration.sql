CREATE TABLE "TutorLedger" (
  "id" TEXT NOT NULL,
  "reservedCents" INTEGER NOT NULL DEFAULT 0,
  "inputTokens" INTEGER NOT NULL DEFAULT 0,
  "outputTokens" INTEGER NOT NULL DEFAULT 0,
  "answers" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "TutorLedger_pkey" PRIMARY KEY ("id")
);
