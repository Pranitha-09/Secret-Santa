-- CreateTable
CREATE TABLE "student_accounts" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "rosterMemberId" TEXT NOT NULL,
    "registrationId" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "student_accounts_rosterMemberId_key" ON "student_accounts"("rosterMemberId");

-- CreateIndex
CREATE UNIQUE INDEX "student_accounts_registrationId_key" ON "student_accounts"("registrationId");

-- CreateIndex
CREATE INDEX "student_accounts_eventId_idx" ON "student_accounts"("eventId");

-- CreateIndex
CREATE INDEX "student_accounts_rosterMemberId_idx" ON "student_accounts"("rosterMemberId");

-- CreateIndex
CREATE INDEX "student_accounts_registrationId_idx" ON "student_accounts"("registrationId");

-- AddForeignKey
ALTER TABLE "student_accounts" ADD CONSTRAINT "student_accounts_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_accounts" ADD CONSTRAINT "student_accounts_rosterMemberId_fkey" FOREIGN KEY ("rosterMemberId") REFERENCES "roster_members"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_accounts" ADD CONSTRAINT "student_accounts_registrationId_fkey" FOREIGN KEY ("registrationId") REFERENCES "registrations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
