-- CreateTable
CREATE TABLE "SiteInfo" (
    "id" TEXT NOT NULL,
    "facilities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "allowed" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "prohibited" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "bring" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteInfo_pkey" PRIMARY KEY ("id")
);

