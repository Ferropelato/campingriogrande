-- CreateEnum
CREATE TYPE "ReservationSource" AS ENUM ('ADMIN', 'WEB');

-- DropForeignKey
ALTER TABLE "Reservation" DROP CONSTRAINT "Reservation_createdById_fkey";

-- AlterTable
ALTER TABLE "Reservation" ADD COLUMN     "source" "ReservationSource" NOT NULL DEFAULT 'ADMIN',
ALTER COLUMN "createdById" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

