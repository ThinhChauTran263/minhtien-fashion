import { Router } from "express";
import { loyaltyService } from "../services/loyalty.service";
import { authMiddleware, AuthRequest } from "../middlewares/auth.middleware";

const router = Router();

// Tất cả routes cần đăng nhập
router.use(authMiddleware);

// GET /api/loyalty/balance
router.get("/balance", async (req: AuthRequest, res, next) => {
  try {
    const points = await loyaltyService.getBalance(req.user!.id);
    res.json({
      success: true,
      data: {
        points,
        discountValue: loyaltyService.pointsToDiscount(points),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/loyalty/history
router.get("/history", async (req: AuthRequest, res, next) => {
  try {
    // F26: clamp page/limit (NaN/âm/limit khủng → giới hạn, không Prisma 500/full scan).
    const rawPage = req.query.page ? Number(req.query.page) : 1;
    const rawLimit = req.query.limit ? Number(req.query.limit) : 20;
    const page = Number.isFinite(rawPage) ? Math.max(1, Math.floor(rawPage)) : 1;
    const limit = Number.isFinite(rawLimit) ? Math.min(100, Math.max(1, Math.floor(rawLimit))) : 20;
    const data = await loyaltyService.getHistory(req.user!.id, page, limit);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export { router as loyaltyRoutes };
