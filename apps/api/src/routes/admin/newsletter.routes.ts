import { Router } from "express";
import { prisma } from "../../config/database";
import { AppError } from "../../middlewares/error.middleware";

const router = Router();

// GET /api/admin/newsletter
router.get("/", async (req, res, next) => {
  try {
    // F26: NaN/âm trước đây → skip NaN → Prisma 500. Sai → 400.
    const rawPage = Number(req.query.page ?? 1);
    const rawLimit = Number(req.query.limit ?? 50);
    if (!Number.isFinite(rawPage) || !Number.isInteger(rawPage) || rawPage < 1) {
      throw new AppError("Tham số page không hợp lệ", 400);
    }
    if (!Number.isFinite(rawLimit) || !Number.isInteger(rawLimit) || rawLimit < 1) {
      throw new AppError("Tham số limit không hợp lệ", 400);
    }
    const page = rawPage;
    const limit = Math.min(rawLimit, 100);
    const [items, total] = await Promise.all([
      prisma.newsletter.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.newsletter.count(),
    ]);
    res.json({
      success: true,
      data: { items, total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/newsletter/export - CSV
router.get("/export", async (_req, res, next) => {
  try {
    const items = await prisma.newsletter.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    });
    const csv = ["email,subscribed_at"]
      .concat(items.map((i) => `${i.email},${i.createdAt.toISOString()}`))
      .join("\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="newsletter-subscribers.csv"`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

export { router as adminNewsletterRoutes };