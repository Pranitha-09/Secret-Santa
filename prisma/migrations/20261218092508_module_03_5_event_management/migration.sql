-- CreateEnum
CREATE TYPE "EventLifecycleStatus" AS ENUM ('DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "EventRegistrationStatus" AS ENUM ('NOT_OPEN', 'OPEN', 'CLOSED');

-- CreateEnum
CREATE TYPE "EventMatchingStatus" AS ENUM ('NOT_GENERATED', 'GENERATED');

-- CreateEnum
CREATE TYPE "GiftBudgetType" AS ENUM ('FLEXIBLE', 'FIXED');

-- AlterTable
ALTER TABLE "events" ADD COLUMN     "budgetType" "GiftBudgetType" NOT NULL DEFAULT 'FLEXIBLE',
ADD COLUMN     "edition" TEXT,
ADD COLUMN     "eventDate" TIMESTAMP(3),
ADD COLUMN     "lifecycleStatus" "EventLifecycleStatus" NOT NULL DEFAULT 'DRAFT',
ADD COLUMN     "matchingStatus" "EventMatchingStatus" NOT NULL DEFAULT 'NOT_GENERATED',
ADD COLUMN     "maximumBudget" DECIMAL(10,2),
ADD COLUMN     "minimumBudget" DECIMAL(10,2),
ADD COLUMN     "registrationStatus" "EventRegistrationStatus" NOT NULL DEFAULT 'NOT_OPEN',
ALTER COLUMN "registrationCloseAt" DROP NOT NULL;
