-- AlterTable
ALTER TABLE "Lodging" ADD COLUMN     "basePriceCents" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "SeasonalRate" (
    "id" TEXT NOT NULL,
    "lodgingType" "LodgingType" NOT NULL,
    "label" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "priceCents" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SeasonalRate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SeasonalRate_lodgingType_startDate_endDate_idx" ON "SeasonalRate"("lodgingType", "startDate", "endDate");

