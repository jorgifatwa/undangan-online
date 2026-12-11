-- AlterTable
ALTER TABLE "Guest" ADD COLUMN     "addedAtDesk" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Invitation" ADD COLUMN     "checkinPinFailAt" TIMESTAMP(3),
ADD COLUMN     "checkinPinFails" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "checkinPinHash" TEXT,
ADD COLUMN     "checkinPinVersion" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "redirectUrl" TEXT;

