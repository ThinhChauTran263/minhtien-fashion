import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/database";
import { AppError } from "../../middlewares/error.middleware";
import { requireRole } from "../../middlewares/auth.middleware";
import {
  showcaseService,
  VALID_AMBIENT_EFFECTS,
  VALID_THEME_KEYS,
} from "../../services/showcase.service";
import { campaignStreamService } from "../../services/campaign-stream.service";
import { studioPipelineService } from "../../services/studio-pipeline.service";

const router = Router();

// GET /api/admin/showcase/overview - Complete admin CMS payload
router.get("/overview", async (_req, res, next) => {
  try {
    await showcaseService.ensureDefaultsSeeded();
    const [rackSlots, runwayLooks, fabrics, campaigns, campaignState, products, audioPlaylists] =
      await Promise.all([
        prisma.showcaseRackSlot.findMany({
          orderBy: [{ order: "asc" }, { createdAt: "asc" }],
          include: {
            product: {
              select: { id: true, slug: true, name: true, thumbnail: true, basePrice: true, salePrice: true, material: true },
            },
          },
        }),
        prisma.showcaseRunwayLook.findMany({
          orderBy: [{ order: "asc" }, { createdAt: "asc" }],
          include: {
            piece1Product: { select: { id: true, slug: true, name: true, thumbnail: true, basePrice: true, salePrice: true } },
            piece2Product: { select: { id: true, slug: true, name: true, thumbnail: true, basePrice: true, salePrice: true } },
          },
        }),
        prisma.fabricSpecimen.findMany({
          orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        }),
        prisma.seasonalCampaign.findMany({
          orderBy: [{ priority: "desc" }, { slug: "asc" }],
        }),
        showcaseService.resolveActiveCampaign(),
        prisma.product.findMany({
          where: { isActive: true, deletedAt: null },
          orderBy: { name: "asc" },
          select: { id: true, slug: true, name: true, thumbnail: true, basePrice: true, salePrice: true, material: true },
        }),
        showcaseService.getAudioPlaylists(),
      ]);

    res.json({
      success: true,
      data: {
        rackSlots,
        runwayLooks,
        fabrics,
        campaigns,
        audioPlaylists,
        activeCampaign: campaignState.campaign,
        campaignMode: campaignState.mode,
        campaignOverrideSlug: campaignState.overrideSlug,
        campaignResolvedBy: campaignState.resolvedBy,
        studio: studioPipelineService.getStudioStatus(),
        products,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ================= RACK SLOTS CRUD =================
const rackSchema = z.object({
  productId: z.string().min(1),
  order: z.coerce.number().int().min(0).default(0),
  lookCode: z.string().min(1).max(20),
  watermark: z.string().min(1).max(24),
  cutoutSrc: z.string().optional().nullable(),
  angledCutoutSrc: z.string().optional().nullable(),
  backAngledSrc: z.string().optional().nullable(),
  turntableFrames: z.record(z.string()).optional().nullable(),
  fabricSpec: z.string().max(160).optional().nullable(),
  fabricMacro: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

router.post("/rack", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const data = rackSchema.parse(req.body);
    await showcaseService.assertProductExists(data.productId);
    const created = await prisma.showcaseRackSlot.create({
      data: {
        ...data,
        turntableFrames: data.turntableFrames ?? undefined,
      },
      include: {
        product: { select: { id: true, slug: true, name: true, thumbnail: true } },
      },
    });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    next(err);
  }
});

router.patch("/rack/:id", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const data = rackSchema.partial().parse(req.body);
    if (data.productId) await showcaseService.assertProductExists(data.productId);
    const updated = await prisma.showcaseRackSlot.update({
      where: { id: req.params.id },
      data: {
        ...data,
        turntableFrames: data.turntableFrames === null ? undefined : data.turntableFrames,
      },
      include: {
        product: { select: { id: true, slug: true, name: true, thumbnail: true } },
      },
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    if ((err as any)?.code === "P2025") return next(new AppError("Slot không tồn tại", 404));
    next(err);
  }
});

router.delete("/rack/:id", requireRole("ADMIN"), async (req, res, next) => {
  try {
    await prisma.showcaseRackSlot.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "Đã xoá vị trí trên sào" });
  } catch (err) {
    if ((err as any)?.code === "P2025") return next(new AppError("Slot không tồn tại", 404));
    next(err);
  }
});

// ================= RUNWAY LOOKS CRUD =================
const runwaySchema = z.object({
  order: z.coerce.number().int().min(0).default(0),
  lookNumber: z.string().min(1).max(10),
  subtitleVi: z.string().min(1).max(120),
  subtitleEn: z.string().min(1).max(120),
  modelSrc: z.string().min(1),
  piece1ProductId: z.string().min(1),
  piece2ProductId: z.string().optional().nullable(),
  piece1StudioBg: z.string().optional().nullable(),
  piece2StudioBg: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

router.post("/runway", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const data = runwaySchema.parse(req.body);
    await showcaseService.assertProductExists(data.piece1ProductId);
    if (data.piece2ProductId) await showcaseService.assertProductExists(data.piece2ProductId);
    const created = await prisma.showcaseRunwayLook.create({
      data: {
        ...data,
        piece2ProductId: data.piece2ProductId || null,
      },
      include: {
        piece1Product: { select: { id: true, slug: true, name: true, thumbnail: true } },
        piece2Product: { select: { id: true, slug: true, name: true, thumbnail: true } },
      },
    });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    next(err);
  }
});

router.patch("/runway/:id", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const data = runwaySchema.partial().parse(req.body);
    if (data.piece1ProductId) await showcaseService.assertProductExists(data.piece1ProductId);
    if (data.piece2ProductId) await showcaseService.assertProductExists(data.piece2ProductId);
    const updated = await prisma.showcaseRunwayLook.update({
      where: { id: req.params.id },
      data: {
        ...data,
        ...(data.piece2ProductId === "" ? { piece2ProductId: null } : {}),
      },
      include: {
        piece1Product: { select: { id: true, slug: true, name: true, thumbnail: true } },
        piece2Product: { select: { id: true, slug: true, name: true, thumbnail: true } },
      },
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    if ((err as any)?.code === "P2025") return next(new AppError("Look không tồn tại", 404));
    next(err);
  }
});

router.delete("/runway/:id", requireRole("ADMIN"), async (req, res, next) => {
  try {
    await prisma.showcaseRunwayLook.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "Đã xoá Look sàn diễn" });
  } catch (err) {
    if ((err as any)?.code === "P2025") return next(new AppError("Look không tồn tại", 404));
    next(err);
  }
});

// ================= FABRIC SPECIMENS CRUD =================
const fabricSchema = z.object({
  slug: z.string().min(2).max(50),
  order: z.coerce.number().int().min(0).default(0),
  nameVi: z.string().min(1).max(120),
  nameEn: z.string().min(1).max(120),
  gsm: z.string().min(1).max(30),
  specVi: z.string().min(1).max(240),
  specEn: z.string().min(1).max(240),
  descriptionVi: z.string().min(1).max(1000),
  descriptionEn: z.string().min(1).max(1000),
  weaveLabelVi: z.string().min(1).max(60),
  weaveLabelEn: z.string().min(1).max(60),
  image: z.string().min(1),
  weaveDensity: z.coerce.number().int().min(1).max(100).default(85),
  breathability: z.coerce.number().int().min(1).max(100).default(85),
  structure: z.coerce.number().int().min(1).max(100).default(85),
  isActive: z.boolean().default(true),
});

router.post("/fabrics", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const data = fabricSchema.parse(req.body);
    const created = await prisma.fabricSpecimen.create({ data });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    if ((err as any)?.code === "P2002") return next(new AppError("Slug chất liệu đã tồn tại", 400));
    next(err);
  }
});

router.patch("/fabrics/:id", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const data = fabricSchema.omit({ slug: true }).partial().parse(req.body);
    const updated = await prisma.fabricSpecimen.update({
      where: { id: req.params.id },
      data,
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    if ((err as any)?.code === "P2025") return next(new AppError("Chất liệu không tồn tại", 404));
    next(err);
  }
});

router.delete("/fabrics/:id", requireRole("ADMIN"), async (req, res, next) => {
  try {
    await prisma.fabricSpecimen.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "Đã xoá mẫu chất liệu" });
  } catch (err) {
    if ((err as any)?.code === "P2025") return next(new AppError("Chất liệu không tồn tại", 404));
    next(err);
  }
});

// ================= SEASONAL & HOLIDAY CAMPAIGNS CRUD =================
const campaignSchema = z.object({
  slug: z.string().min(2).max(60),
  themeKey: z.enum(VALID_THEME_KEYS).default("classic"),
  nameVi: z.string().min(1).max(120),
  nameEn: z.string().min(1).max(120),
  ribbonTextVi: z.string().max(240).optional().nullable(),
  ribbonTextEn: z.string().max(240).optional().nullable(),
  ribbonLink: z.string().max(200).optional().nullable(),
  curtainSubVi: z.string().max(160).optional().nullable(),
  curtainSubEn: z.string().max(160).optional().nullable(),
  heroOverlineVi: z.string().max(160).optional().nullable(),
  heroOverlineEn: z.string().max(160).optional().nullable(),
  heroBadgeVi: z.string().max(80).optional().nullable(),
  heroBadgeEn: z.string().max(80).optional().nullable(),
  heroImageDesktop: z.string().optional().nullable(),
  heroImageMobile: z.string().optional().nullable(),
  voucherCode: z.string().max(30).optional().nullable(),
  ambientEffect: z.enum(VALID_AMBIENT_EFFECTS).default("none"),
  startsAt: z.string().optional().nullable().transform((s) => (s ? new Date(s) : null)),
  endsAt: z.string().optional().nullable().transform((s) => (s ? new Date(s) : null)),
  priority: z.coerce.number().int().min(0).max(999).default(10),
  isActive: z.boolean().default(true),
});

router.post("/campaigns", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const data = campaignSchema.parse(req.body);
    const created = await prisma.seasonalCampaign.create({ data });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    if ((err as any)?.code === "P2002") return next(new AppError("Slug chiến dịch đã tồn tại", 400));
    next(err);
  }
});

router.patch("/campaigns/:id", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const data = campaignSchema.omit({ slug: true }).partial().parse(req.body);
    const updated = await prisma.seasonalCampaign.update({
      where: { id: req.params.id },
      data,
    });
    void campaignStreamService.broadcastCurrent();
    res.json({ success: true, data: updated });
  } catch (err) {
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    if ((err as any)?.code === "P2025") return next(new AppError("Chiến dịch không tồn tại", 404));
    next(err);
  }
});

router.delete("/campaigns/:id", requireRole("ADMIN"), async (req, res, next) => {
  try {
    await prisma.seasonalCampaign.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "Đã xoá chiến dịch" });
  } catch (err) {
    if ((err as any)?.code === "P2025") return next(new AppError("Chiến dịch không tồn tại", 404));
    next(err);
  }
});

router.post("/campaigns/mode", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const schema = z.object({
      mode: z.enum(["AUTO", "MANUAL"]),
      overrideSlug: z.string().optional(),
    });
    const parsed = schema.parse(req.body);
    await showcaseService.setCampaignMode(parsed.mode, parsed.overrideSlug);
    const resolved = await showcaseService.resolveActiveCampaign();
    campaignStreamService.broadcast(resolved);
    res.json({ success: true, data: resolved });
  } catch (err) {
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    next(err);
  }
});

// PUT /api/admin/showcase/campaigns/:themeKey/audio - Lưu playlist nhạc tự tải lên cho từng giao diện
const audioPlaylistSchema = z.object({
  mode: z.enum(["append", "prepend", "replace"]).default("append"),
  tracks: z
    .array(
      z.object({
        id: z.string().min(1).max(64),
        title: z.string().min(1).max(120),
        url: z
          .string()
          .regex(/^\/(uploads\/audio|media\/audio)\/[a-zA-Z0-9._-]+$/, "URL file nhạc không hợp lệ"),
        filename: z.string().max(160).optional(),
        size: z.number().int().nonnegative().optional(),
        uploadedAt: z.string().optional(),
      })
    )
    .max(15),
});

router.put("/campaigns/:themeKey/audio", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const themeKey = req.params.themeKey as (typeof VALID_THEME_KEYS)[number];
    if (!VALID_THEME_KEYS.includes(themeKey)) {
      throw new AppError("Chủ đề giao diện không hợp lệ", 400);
    }
    const parsed = audioPlaylistSchema.parse(req.body);
    const saved = await showcaseService.setThemeAudioPlaylist(themeKey, parsed);
    void campaignStreamService.broadcastCurrent();
    res.json({ success: true, data: saved });
  } catch (err) {
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    next(err);
  }
});

router.post("/seed-defaults", requireRole("ADMIN"), async (_req, res, next) => {
  try {
    await showcaseService.ensureDefaultsSeeded(true);
    void campaignStreamService.broadcastCurrent();
    res.json({ success: true, message: "Đã khôi phục preset mặc định" });
  } catch (err) {
    next(err);
  }
});

// ================= STUDIO PIPELINE (CUTOUT & AI VIRTUAL TRY-ON) =================
router.get("/studio/status", (_req, res) => {
  res.json({ success: true, data: studioPipelineService.getStudioStatus() });
});

router.post("/studio/cutout", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const { imageUrl } = z.object({ imageUrl: z.string().min(1) }).parse(req.body);
    const result = await studioPipelineService.generateStudioCutout(imageUrl);
    res.json({ success: true, data: result });
  } catch (err) {
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    next(err);
  }
});

router.post("/studio/try-on", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const body = z
      .object({
        garmentImageUrl: z.string().min(1),
        modelPoseId: z.string().min(1),
        category: z.enum(["tops", "bottoms", "one-pieces"]).optional(),
      })
      .parse(req.body);
    const result = await studioPipelineService.generateVirtualTryOn(body);
    res.json({ success: true, data: result });
  } catch (err) {
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    next(err);
  }
});

export { router as adminShowcaseRoutes };
