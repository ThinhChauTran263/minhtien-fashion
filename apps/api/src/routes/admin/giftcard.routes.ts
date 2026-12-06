import { Router } from "express";
import { z } from "zod";
import { giftCardService } from "../../services/giftcard.service";
import { AuthRequest, requireRole } from "../../middlewares/auth.middleware";
import { AppError } from "../../middlewares/error.middleware";

const router = Router();

// F26: parse + clamp pagination ngay tại route — NaN/âm/limit khủng không bao
// giờ chạm Prisma (trước đây limit=9999999 → full table scan, page=abc → 500).
function parsePage(raw: unknown): number {
  const n = Number(raw ?? 1);
  return Number.isFinite(n) ? Math.max(1, Math.floor(n)) : 1;
}

function parseLimit(raw: unknown): number {
  const n = Number(raw ?? 20);
  return Number.isFinite(n) ? Math.min(100, Math.max(1, Math.floor(n))) : 20;
}

const sourceSchema = z.enum([
  "ADMIN_GRANT",
  "COMPENSATION",
  "CUSTOMER_SERVICE",
  "PURCHASE",
  "REFUND",
  "PROMOTION",
]);

const createSchema = z.object({
  amount: z.number().int().positive().max(10_000_000, "Mệnh giá tối đa 10.000.000đ"),
  beneficiaryUserId: z.string().min(1).optional(),
  recipientEmail: z.string().email().optional().or(z.literal("")),
  recipientName: z.string().max(100).optional(),
  message: z.string().max(500).optional(),
  startsAt: z.string().datetime().optional().nullable(),
  expiresAt: z.string().datetime().optional(),
  source: sourceSchema.default("ADMIN_GRANT"),
  internalNote: z.string().trim().max(500).optional(),
  note: z.string().trim().max(500).optional(),
  reason: z.string().trim().max(500).optional(),
  sendEmail: z.boolean().default(false),
}).refine((d) => Boolean((d.internalNote ?? d.note ?? d.reason ?? "").trim()), {
  message: "Vui lòng nhập ghi chú hoặc lý do cấp thẻ quà tặng",
});

// GET /api/admin/gift-cards
router.get("/", async (req, res, next) => {
  try {
    // F26/F31: validate + clamp pagination, whitelist status (tránh Prisma 500
    // vì NaN/limit khủng/enum lạ; service đã fix AND nhưng route vẫn phải chặn input xấu).
    const validStatuses = ["active", "used", "expired", "cancelled"];
    const status = req.query.status as string | undefined;
    if (status && !validStatuses.includes(status)) {
      throw new AppError("Trạng thái không hợp lệ", 400);
    }
    const data = await giftCardService.listAll({
      status,
      q: typeof req.query.q === "string" ? req.query.q.slice(0, 100) : undefined,
      // F26: NaN/âm/limit khủng → 400/clamp ngay tại route (service cũng clamp,
      // đây là defense-in-depth để không bao giờ full table scan).
      page: parsePage(req.query.page),
      limit: parseLimit(req.query.limit),
    });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/gift-cards - chỉ ADMIN (C8: chống staff tự in tiền).
router.post("/", requireRole("ADMIN"), async (req: AuthRequest, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    // F25: code random 72-bit vẫn có thể đụng độ khi race → retry tối đa 3 lần
    // thay vì để Prisma P2002 thành 500 (code là unique duy nhất trong payload).
    const payload = {
      amount: data.amount,
      beneficiaryUserId: data.beneficiaryUserId || undefined,
      recipientEmail: data.recipientEmail || undefined,
      recipientName: data.recipientName,
      message: data.message,
      startsAt: data.startsAt ? new Date(data.startsAt) : null,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
      source: data.source,
      internalNote: (data.internalNote ?? data.note ?? data.reason ?? "").trim(),
      sendEmail: data.sendEmail,
      createdByAdminId: req.user?.id,
    };
    let card: Awaited<ReturnType<typeof giftCardService.createAdmin>> | undefined;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        card = await giftCardService.createAdmin(payload);
        break;
      } catch (err: any) {
        // F25/P2002: đụng code random (kể cả race) → thử lại; hết 3 lần thì 400
        // retry được thay vì 500 (error middleware không map Prisma code).
        if (err?.code !== "P2002") throw err;
        if (attempt === 2) throw new AppError("Không tạo được mã thẻ duy nhất, vui lòng thử lại", 400);
      }
    }
    res.status(201).json({ success: true, data: card });
  } catch (err) {
    if (err instanceof z.ZodError) return next(new AppError(err.errors[0].message, 400));
    next(err);
  }
});

// GET /api/admin/gift-cards/:id/transactions
router.get("/:id/transactions", async (req, res, next) => {
  try {
    const data = await giftCardService.getTransactions(req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/gift-cards/:id/deactivate - chỉ ADMIN.
router.patch("/:id/deactivate", requireRole("ADMIN"), async (req: AuthRequest, res, next) => {
  try {
    const card = await giftCardService.cancel(req.params.id, {
      adminId: req.user?.id,
      reason: req.body?.reason,
    });
    res.json({ success: true, data: card });
  } catch (err) {
    next(err);
  }
});

export { router as adminGiftCardRoutes };
