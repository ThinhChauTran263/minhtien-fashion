import { Router } from "express";
import rateLimit from "express-rate-limit";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "../config/database";
import { shippingService } from "../services/shipping.service";
import { AppError } from "../middlewares/error.middleware";
import { logger } from "../config/logger";

const router = Router();

// GET /api/shipping/provinces
router.get("/provinces", async (_req, res, next) => {
  try {
    const data = await shippingService.getProvinces();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// GET /api/shipping/districts?provinceId=
router.get("/districts", async (req, res, next) => {
  try {
    // F26: NaN/âm/0 trước đây chỉ check falsy (NaN lọt) → Prisma 500; giờ 400 rõ ràng.
    const provinceId = Number(req.query.provinceId);
    if (!Number.isInteger(provinceId) || provinceId <= 0) {
      throw new AppError("provinceId không hợp lệ", 400);
    }
    const data = await shippingService.getDistricts(provinceId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// GET /api/shipping/wards?districtId=
router.get("/wards", async (req, res, next) => {
  try {
    const districtId = Number(req.query.districtId);
    if (!Number.isInteger(districtId) || districtId <= 0) {
      throw new AppError("districtId không hợp lệ", 400);
    }
    const data = await shippingService.getWards(districtId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

const calcSchema = z.object({
  toDistrictId: z.number().int().positive().max(100000).optional(),
  toWardCode: z.string().max(20).optional(),
  weight: z.number().int().min(50).max(50000).optional(),
  orderValue: z.number().int().min(0).max(1000000000).optional(),
});

// POST /api/shipping/calculate-fee
router.post("/calculate-fee", async (req, res, next) => {
  try {
    const data = calcSchema.parse(req.body);
    const result = await shippingService.calculateFee(data);
    res.json({ success: true, data: result });
  } catch (err) {
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    next(err);
  }
});

// C1: chống fake webhook đổi trạng thái đơn hàng loạt (GHN không ký webhook
// nên bắt buộc shared secret do mình cấu hình GHN_WEBHOOK_SECRET).
const GHN_WEBHOOK_SECRET = process.env.GHN_WEBHOOK_SECRET ?? "";
const GHN_WEBHOOK_MAX_SKEW_MS = 5 * 60 * 1000; // chống replay: TimeStamp lệch > 5 phút → reject

function assertWebhookAuth(req: { query: any; headers: any; body: any }) {
  if (!GHN_WEBHOOK_SECRET) {
    throw new AppError("GHN webhook chưa được cấu hình", 503);
  }
  const provided = String(
    req.query.secret ?? req.query.token ?? req.headers["x-ghn-secret"] ?? ""
  );
  if (!provided) throw new AppError("Unauthorized", 401);
  const a = Buffer.from(provided);
  const b = Buffer.from(GHN_WEBHOOK_SECRET);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new AppError("Unauthorized", 401);
  }
  // Chống replay: GHN gửi TimeStamp (ms). Lệch quá 5 phút → nghi replay.
  const ts = Number(req.body?.TimeStamp ?? req.body?.Timestamp ?? NaN);
  if (Number.isFinite(ts) && Math.abs(Date.now() - ts) > GHN_WEBHOOK_MAX_SKEW_MS) {
    throw new AppError("Webhook đã hết hạn", 401);
  }
}

// Chống spam webhook hàng loạt (attacker giữ secret cũng không flood).
const ghnWebhookLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: "Quá nhiều request, vui lòng thử lại sau" },
});

// POST /api/shipping/ghn-webhook - GHN callback khi đổi trạng thái
// C1: (a) bắt GHN_WEBHOOK_SECRET (query ?secret= / ?token= / header x-ghn-secret),
// so sánh timingSafeEqual, thiếu/sai → 401 (không để lộ đơn tồn tại hay không).
// (b) KHÔNG tin ClientOrderCode từ client — chỉ tra theo ghnOrderCode đã lưu.
// (c) Webhook KHÔNG BAO GIỜ set paymentStatus=PAID (chỉ IPN VNPay/MoMo được làm);
// deliver đơn online chưa PAID chỉ set status, báo cáo doanh thu (lọc PAID) giữ đúng.
// Đơn COD giao thành công vẫn mark PAID vì tiền thu hộ đã về (đúng như admin bấm DELIVERED).
router.post("/ghn-webhook", ghnWebhookLimiter, async (req, res, next) => {
  try {
    assertWebhookAuth(req);

    // C1b: GHN không ký webhook nên ClientOrderCode là input của attacker —
    // chỉ tra theo OrderCode (ghnOrderCode đã lưu khi tạo đơn GHN).
    const { OrderCode, Status } = req.body;
    if (typeof OrderCode !== "string" || !OrderCode || typeof Status !== "string" || !Status) {
      return res.json({ message: "missing data" });
    }

    const order = await prisma.order.findFirst({ where: { ghnOrderCode: OrderCode } });

    // C1: luôn trả giống nhau để không lộ đơn nào tồn tại (chống enumerate).
    if (!order) {
      logger.warn("[GHN webhook] unknown OrderCode", { orderCode: OrderCode });
      return res.json({ message: "ok" });
    }

    // Map GHN status → app status
    const statusMap: Record<string, string> = {
      delivered: "DELIVERED",
      delivering: "SHIPPING",
      picked: "SHIPPING",
      cancel: "CANCELLED",
      return: "CANCELLED",
    };
    const newStatus = statusMap[Status];
    if (newStatus && newStatus !== order.status) {
      const updateData: any = { status: newStatus };
      if (newStatus === "DELIVERED") {
        updateData.deliveredAt = new Date();
        // C1c: webhook không được set PAID cho đơn online chưa trả tiền.
        // Chỉ đơn COD (tiền mặt thu hộ khi giao) mới mark PAID tại đây —
        // khớp hành vi admin bấm DELIVERED trong admin/orders.routes.ts.
        if (order.paymentMethod === "COD" && order.paymentStatus !== "PAID") {
          updateData.paymentStatus = "PAID";
          updateData.paidAt = new Date();
        }
      }
      await prisma.order.update({ where: { id: order.id }, data: updateData });
    }

    res.json({ message: "ok" });
  } catch (err) {
    logger.error("[GHN webhook]", err);
    next(err);
  }
});

export { router as shippingRoutes };
