-- CreateEnum
CREATE TYPE "GuestKind" AS ENUM ('PERSONAL', 'GROUP', 'PAPER');

-- AlterTable
ALTER TABLE "Guest" ADD COLUMN     "attendance" "RsvpStatus",
ADD COLUMN     "kind" "GuestKind" NOT NULL DEFAULT 'PERSONAL',
ADD COLUMN     "parentId" TEXT,
ADD COLUMN     "pax" INTEGER,
ADD COLUMN     "respondedAt" TIMESTAMP(3),
ADD COLUMN     "selfAdded" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "Guest_parentId_idx" ON "Guest"("parentId");

-- AddForeignKey
ALTER TABLE "Guest" ADD CONSTRAINT "Guest_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Guest"("id") ON DELETE SET NULL ON UPDATE CASCADE;
