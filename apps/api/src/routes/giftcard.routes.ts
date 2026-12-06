import { Router } from "express";
import rateLimit from "express-rate-limit";
import { giftCardService } from "../services/giftcard.service";
import { authMiddleware, AuthRequest } from "../middlewares/auth.middleware";
import { AppError } from "../middlewares/error.middleware";

const router = Router();

// H5: chống dò mã gift card (oracle + first-come redeem) — 10 req/15p/IP.
// Mount trực tiếp trên route (thay vì app.use prefix) để test dùng header
// x-rate-limit-test vẫn chạy được (giống pattern global skip của repo).
const giftcardLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req: any) => process.env.NODE_ENV === "test" && req.headers["x-rate-limit-test"] !== "true",
  message: { success: false, error: "Tra cứu quá nhiều lần, vui lòng thử lại sau" },
});

// GET /api/gift-cards/amounts
router.get("/amounts", (_req, res) => {
  res.json({ success: true, data: giftCardService.getAmounts() });
});

// POST /api/gift-cards/purchase
router.post("/purchase", (_req, _res, next) => {
  next(new AppError("Gift card công khai đã được tắt. Vui lòng liên hệ cửa hàng.", 410));
});

// GET /api/gift-cards/check/:code
// H5: yêu cầu đăng nhập (trước đây public + oracle phân biệt 404/200);
// thẻ có chủ sai người vẫn 404 chung để chống enumerate (xem service.check).
router.get("/check/:code", authMiddleware, giftcardLimiter, async (req: AuthRequest, res, next) => {
  try {
    const data = await giftCardService.check(req.params.code, {
      id: req.user!.id,
      email: req.user!.email,
    });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// POST /api/gift-cards/redeem
router.post("/redeem", authMiddleware, giftcardLimiter, async (req: AuthRequest, res, next) => {
  try {
    const { code } = req.body;
    if (!code) throw new AppError("Thiếu mã thẻ", 400);
    const card = await giftCardService.redeem(code, req.user!.id, req.user!.email);
    res.json({ success: true, data: card });
  } catch (err) {
    next(err);
  }
});

// GET /api/gift-cards/my-cards
router.get("/my-cards", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const data = await giftCardService.myCards(req.user!.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export { router as giftCardRoutes };
