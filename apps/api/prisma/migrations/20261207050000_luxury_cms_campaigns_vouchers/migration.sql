-- AlterTable Voucher: add human-friendly title & public visibility toggle
ALTER TABLE "Voucher" ADD COLUMN IF NOT EXISTS "title" TEXT;
ALTER TABLE "Voucher" ADD COLUMN IF NOT EXISTS "isPublic" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable ShowcaseRackSlot
CREATE TABLE IF NOT EXISTS "ShowcaseRackSlot" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "lookCode" TEXT NOT NULL,
    "watermark" TEXT NOT NULL,
    "cutoutSrc" TEXT,
    "angledCutoutSrc" TEXT,
    "backAngledSrc" TEXT,
    "turntableFrames" JSONB,
    "fabricSpec" TEXT,
    "fabricMacro" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShowcaseRackSlot_pkey" PRIMARY KEY ("id")
);

-- CreateTable ShowcaseRunwayLook
CREATE TABLE IF NOT EXISTS "ShowcaseRunwayLook" (
    "id" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "lookNumber" TEXT NOT NULL,
    "subtitleVi" TEXT NOT NULL,
    "subtitleEn" TEXT NOT NULL,
    "modelSrc" TEXT NOT NULL,
    "piece1ProductId" TEXT NOT NULL,
    "piece2ProductId" TEXT,
    "piece1StudioBg" TEXT,
    "piece2StudioBg" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShowcaseRunwayLook_pkey" PRIMARY KEY ("id")
);

-- CreateTable FabricSpecimen
CREATE TABLE IF NOT EXISTS "FabricSpecimen" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "nameVi" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "gsm" TEXT NOT NULL,
    "specVi" TEXT NOT NULL,
    "specEn" TEXT NOT NULL,
    "descriptionVi" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "weaveLabelVi" TEXT NOT NULL,
    "weaveLabelEn" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "weaveDensity" INTEGER NOT NULL DEFAULT 85,
    "breathability" INTEGER NOT NULL DEFAULT 85,
    "structure" INTEGER NOT NULL DEFAULT 85,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FabricSpecimen_pkey" PRIMARY KEY ("id")
);

-- CreateTable SeasonalCampaign
CREATE TABLE IF NOT EXISTS "SeasonalCampaign" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "themeKey" TEXT NOT NULL DEFAULT 'classic',
    "nameVi" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "ribbonTextVi" TEXT,
    "ribbonTextEn" TEXT,
    "ribbonLink" TEXT,
    "curtainSubVi" TEXT,
    "curtainSubEn" TEXT,
    "heroOverlineVi" TEXT,
    "heroOverlineEn" TEXT,
    "heroBadgeVi" TEXT,
    "heroBadgeEn" TEXT,
    "heroImageDesktop" TEXT,
    "heroImageMobile" TEXT,
    "voucherCode" TEXT,
    "ambientEffect" TEXT NOT NULL DEFAULT 'none',
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "priority" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SeasonalCampaign_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "ShowcaseRackSlot_isActive_order_idx" ON "ShowcaseRackSlot"("isActive", "order");
CREATE INDEX IF NOT EXISTS "ShowcaseRunwayLook_isActive_order_idx" ON "ShowcaseRunwayLook"("isActive", "order");
CREATE UNIQUE INDEX IF NOT EXISTS "FabricSpecimen_slug_key" ON "FabricSpecimen"("slug");
CREATE INDEX IF NOT EXISTS "FabricSpecimen_isActive_order_idx" ON "FabricSpecimen"("isActive", "order");
CREATE UNIQUE INDEX IF NOT EXISTS "SeasonalCampaign_slug_key" ON "SeasonalCampaign"("slug");
CREATE INDEX IF NOT EXISTS "SeasonalCampaign_isActive_priority_idx" ON "SeasonalCampaign"("isActive", "priority");

-- AddForeignKey
DO $$ BEGIN
  ALTER TABLE "ShowcaseRackSlot" ADD CONSTRAINT "ShowcaseRackSlot_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "ShowcaseRunwayLook" ADD CONSTRAINT "ShowcaseRunwayLook_piece1ProductId_fkey" FOREIGN KEY ("piece1ProductId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "ShowcaseRunwayLook" ADD CONSTRAINT "ShowcaseRunwayLook_piece2ProductId_fkey" FOREIGN KEY ("piece2ProductId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
