-- AlterTable
ALTER TABLE "roster_members" ADD COLUMN     "deactivatedAt" TIMESTAMP(3),
ADD COLUMN     "deactivationReason" TEXT,
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex
CREATE INDEX "roster_members_eventId_isActive_idx" ON "roster_members"("eventId", "isActive");
