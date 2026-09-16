-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cognitoSub" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "displayName" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Review" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "targetType" TEXT NOT NULL,
    "universityId" TEXT NOT NULL,
    "programId" TEXT,
    "userId" TEXT,
    "authorName" TEXT NOT NULL DEFAULT 'Anonymous',
    "studentStatus" TEXT NOT NULL,
    "overallRating" INTEGER NOT NULL,
    "academicsRating" INTEGER NOT NULL,
    "campusLifeRating" INTEGER NOT NULL,
    "careerSupportRating" INTEGER NOT NULL,
    "valueRating" INTEGER NOT NULL,
    "comment" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Review_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "University" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Review_programId_fkey" FOREIGN KEY ("programId") REFERENCES "Program" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Review_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Review" ("academicsRating", "authorName", "campusLifeRating", "careerSupportRating", "comment", "createdAt", "id", "overallRating", "programId", "studentStatus", "targetType", "universityId", "valueRating") SELECT "academicsRating", "authorName", "campusLifeRating", "careerSupportRating", "comment", "createdAt", "id", "overallRating", "programId", "studentStatus", "targetType", "universityId", "valueRating" FROM "Review";
DROP TABLE "Review";
ALTER TABLE "new_Review" RENAME TO "Review";
CREATE INDEX "Review_universityId_idx" ON "Review"("universityId");
CREATE INDEX "Review_programId_idx" ON "Review"("programId");
CREATE INDEX "Review_userId_idx" ON "Review"("userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "User_cognitoSub_key" ON "User"("cognitoSub");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
