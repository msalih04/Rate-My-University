-- DropIndex
DROP INDEX "User_email_key";

-- AlterTable
ALTER TABLE "Review" ADD COLUMN "dedupeKey" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Review_dedupeKey_key" ON "Review"("dedupeKey");
