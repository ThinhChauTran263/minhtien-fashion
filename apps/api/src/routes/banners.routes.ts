import { Router } from "express";
import { prisma } from "../config/database";
import { AppError } from "../middlewares/error.middleware";

const router = Router();

// F26: position là enum có giới hạn (khớp seed: home_hero/home_secondary/
// collection) — sai → 400 thay vì query vô nghĩa.
const VALID_POSITIONS = ["home_hero", "home_secondary", "collection"];

// GET /api/banners?position=home-hero
router.get("/", async (req, res, next) => {
  try {
    const position = req.query.position as string | undefined;
    if (position && !VALID_POSITIONS.includes(position)) {
      throw new AppError("Vị trí banner không hợp lệ", 400);
    }
    const now = new Date();
    const banners = await prisma.banner.findMany({
      where: {
        isActive: true,
        ...(position && { position }),
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ expiresAt: null }, { expiresAt: { gte: now } }] },
        ],
      },
      orderBy: { order: "asc" },
    });
    res.json({ success: true, data: banners });
  } catch (err) {
    next(err);
  }
});

export { router as bannerRoutes };
